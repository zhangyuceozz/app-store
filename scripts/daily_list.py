#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""每日自动上架脚本（GitHub Actions 云端运行）

流程：抓 GitHub 热榜 -> 校验安装包与真实截图/图标 -> 生成中文文案 ->
      通过 GitHub OIDC 调用站点 Worker 发布到 KV（立即生效）-> 回写仓库文件。
"""

import base64
import concurrent.futures
import datetime
import html
import io
import json
import os
import pathlib
import re
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
TMP = pathlib.Path(tempfile.mkdtemp(prefix="autolist-"))
GH_TOKEN = (os.environ.get("GH_API_TOKEN") or os.environ.get("GITHUB_TOKEN") or "").strip()
SITE_DOMAINS = ["https://zzamdh.cc.cd"]  # 三个项目共用同一个 KV 命名空间，发布一次即可全站生效
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36"}
DRY_RUN = "--dry-run" in sys.argv
TZ_CN = datetime.timezone(datetime.timedelta(hours=8))
TODAY = datetime.datetime.now(TZ_CN)
DATE_STR = TODAY.strftime("%Y-%m-%d")
NOTICE_KEY = "up-notice-" + TODAY.strftime("%Y%m%d")


def log(*a):
    print(*a, flush=True)


def http(url, method="GET", headers=None, data=None, timeout=45, retries=4, read_limit=None):
    hdrs = dict(UA)
    if headers:
        hdrs.update(headers)
    last = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                if read_limit:
                    body = r.read(read_limit)
                else:
                    body = r.read()
                return r.status, dict(r.headers), body
        except urllib.error.HTTPError as e:
            body = b""
            try:
                body = e.read()
            except Exception:
                pass
            if e.code in (429, 500, 502, 503, 504) and attempt + 1 < retries:
                time.sleep(2 + attempt * 2)
                last = e
                continue
            return e.code, dict(e.headers or {}), body
        except Exception as e:
            last = e
            time.sleep(2 + attempt * 2)
    raise RuntimeError("request failed %s: %s" % (url, last))


def gh_api(path):
    headers = {"Accept": "application/vnd.github+json"}
    if GH_TOKEN:
        headers["Authorization"] = "Bearer " + GH_TOKEN
    status, _, body = http("https://api.github.com" + path, headers=headers, timeout=45, retries=4)
    if status != 200:
        raise RuntimeError("GitHub API %s -> %s %s" % (path, status, body[:160]))
    return json.loads(body.decode("utf-8", "ignore"))


def fetch_bytes(url, timeout=60, retries=3):
    headers = {}
    if GH_TOKEN and "api.github.com" in url:
        headers["Authorization"] = "Bearer " + GH_TOKEN
    status, _, body = http(url, headers=headers, timeout=timeout, retries=retries)
    if status != 200:
        raise RuntimeError("download %s -> %s" % (url, status))
    return body


def raw_url(repo, branch, path):
    return "https://raw.githubusercontent.com/%s/%s/%s" % (repo, branch, urllib.parse.quote(path))


def cdn_url(repo, branch, path):
    return "https://cdn.jsdelivr.net/gh/%s@%s/%s" % (repo, branch, path)


def download_repo_file(repo, branch, path, timeout=60, retries=3):
    last = None
    for url in (raw_url(repo, branch, path), cdn_url(repo, branch, path), raw_url(repo, branch, path)):
        try:
            return fetch_bytes(url, timeout=timeout, retries=retries)
        except Exception as e:
            last = e
            time.sleep(1)
    raise RuntimeError("download failed %s: %s" % (path, last))


def slugify(text):
    s = re.sub(r"[^a-z0-9]+", "-", str(text).lower()).strip("-")
    if not s:
        s = "app"
    if not re.match(r"^[a-z0-9]", s):
        s = "a" + s
    return s[:48].strip("-")


def fmt_size(n):
    mb = float(n) / 1048576.0
    if mb >= 100:
        return "%d MB" % round(mb)
    if mb >= 10:
        return "%.1f MB" % mb
    if mb >= 1:
        return "%.1f MB" % mb
    kb = float(n) / 1024.0
    return "%d KB" % round(kb)


# ---------------- 读取现有站点数据 ----------------
def load_site_files():
    apps_text = (ROOT / "apps.js").read_text(encoding="utf-8")
    worker_text = (ROOT / "_worker.js").read_text(encoding="utf-8")
    index_text = (ROOT / "index.html").read_text(encoding="utf-8")
    return apps_text, worker_text, index_text


def existing_static_ids(apps_text):
    return set(re.findall(r'"?(?:id)"?\s*:\s*"([^"]+)"', apps_text))


def existing_map_keys(worker_text):
    start = worker_text.find("const MAP = {")
    if start == -1:
        return set()
    end = worker_text.find("\n};", start)
    block = worker_text[start:end if end != -1 else len(worker_text)]
    keys = set(re.findall(r'"([^"]+)"\s*:\s*"([^"]*)"', block))
    return {k for k, _ in keys}


def existing_dynamic_apps():
    for domain in SITE_DOMAINS:
        for attempt in range(3):
            try:
                status, _, body = http(domain + "/api/dyn-apps?t=%d" % int(time.time()), timeout=25, retries=2)
                if status == 200:
                    data = json.loads(body.decode("utf-8", "ignore"))
                    return [a for a in (data.get("apps") or []) if isinstance(a, dict) and a.get("id")]
            except Exception as e:
                log("fetch dyn apps failed", domain, e)
                time.sleep(2)
    return []


def existing_dynamic_ids():
    return {a["id"] for a in existing_dynamic_apps()}


# ---------------- 抓候选仓库 ----------------
def trending_repos(since):
    url = "https://github.com/trending?since=" + since
    page = None
    for attempt in range(3):
        try:
            status, _, body = http(url, timeout=35, retries=2)
            if status == 200:
                page = body.decode("utf-8", "ignore")
                break
        except Exception as e:
            log("trending retry", since, e)
        time.sleep(2)
    if not page:
        return []
    out = []
    for art in re.split(r"<article\b", page)[1:]:
        m = re.search(r'<h2[^>]*>.*?href="/([^"/]+)/([^"/]+)"', art, re.S)
        if not m:
            continue
        out.append(m.group(1) + "/" + m.group(2))
    return out


def search_repos(days=30):
    since = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=days)).strftime("%Y-%m-%d")
    queries = [
        "desktop app stars:>500 pushed:>%s" % since,
        "topic:desktop-app stars:>300 pushed:>%s" % since,
        "topic:tauri stars:>800 pushed:>%s" % since,
        "topic:macos-app stars:>300 pushed:>%s" % since,
        # 偏向普通人日常用得上的实用工具方向
        "topic:utilities stars:>200 pushed:>%s" % since,
        "topic:productivity stars:>300 pushed:>%s" % since,
    ]
    out = []
    for q in queries:
        try:
            data = gh_api("/search/repositories?q=" + urllib.parse.quote(q) + "&sort=stars&order=desc&per_page=10")
            for it in data.get("items") or []:
                out.append(it.get("full_name", ""))
        except Exception as e:
            log("search fail", q[:30], e)
    return [r for r in out if r]


# ---------------- 资产分类 ----------------
IGNORE_EXT = (
    ".sig", ".sha256", ".sha512", ".zsync", ".yml", ".yaml", ".json", ".txt", ".blockmap",
    ".asc", ".pem", ".deb", ".rpm", ".flatpak", ".flatpakref", ".pkg.tar.zst", ".apk",
    ".pdb", ".sbom", ".spdx", ".license", ".md", ".mjs", ".js", ".map",
)


def classify_assets(assets):
    win, mac = [], []
    for a in assets or []:
        name = str(a.get("name") or "")
        low = name.lower()
        size = int(a.get("size") or 0)
        url = str(a.get("browser_download_url") or "")
        if not name or not url or size <= 0 or size > 700 * 1024 * 1024:
            continue
        if any(low.endswith(ext) for ext in IGNORE_EXT):
            continue
        is_win_mark = re.search(r"(win|windows|msvc|mingw)", low)
        is_mac_mark = re.search(r"(mac|macos|darwin|osx|apple)", low)
        is_linux_mark = re.search(r"(linux|ubuntu|debian|fedora)", low)
        if low.endswith((".exe", ".msi", ".msix")):
            if is_mac_mark:
                continue
            if "arm64" in low or "aarch64" in low:
                win.append(("Windows (ARM64)", 30, a))
            else:
                win.append(("Windows (x64)", 10, a))
        elif low.endswith((".dmg", ".pkg")):
            if "arm64" in low or "aarch64" in low:
                mac.append(("macOS (Apple Silicon)", 10, a))
            elif "x64" in low or "x86_64" in low or "x86-64" in low or "intel" in low:
                mac.append(("macOS (Intel)", 20, a))
            elif "universal" in low:
                mac.append(("macOS (Universal)", 5, a))
            else:
                mac.append(("macOS", 15, a))
        elif low.endswith((".zip", ".tar.gz", ".tgz")):
            if is_mac_mark and not is_win_mark and not is_linux_mark:
                if "arm64" in low or "aarch64" in low or "apple-silicon" in low:
                    mac.append(("macOS (Apple Silicon)", 14, a))
                elif "x64" in low or "x86_64" in low or "amd64" in low or "intel" in low:
                    mac.append(("macOS (Intel)", 24, a))
                elif "universal" in low:
                    mac.append(("macOS (Universal)", 9, a))
                else:
                    mac.append(("macOS", 19, a))
            elif is_win_mark and not is_mac_mark and not is_linux_mark:
                if "arm64" in low or "aarch64" in low:
                    win.append(("Windows (ARM64)", 34, a))
                else:
                    win.append(("Windows (x64)", 14, a))
    def dedupe(items):
        seen = set()
        res = []
        for label, prio, a in sorted(items, key=lambda x: x[1]):
            if a["name"] in seen:
                continue
            seen.add(a["name"])
            res.append((label, prio, a))
        return res
    return dedupe(win), dedupe(mac)


ASSET_OK_CACHE = {}


def asset_reachable(url):
    if url in ASSET_OK_CACHE:
        return ASSET_OK_CACHE[url]
    ok = False
    try:
        hdrs = dict(UA)
        hdrs["Range"] = "bytes=0-0"
        req = urllib.request.Request(url, headers=hdrs, method="GET")
        with urllib.request.urlopen(req, timeout=30) as r:
            st = getattr(r, "status", 200)
            r.read(8)
            ok = st in (200, 206)
    except urllib.error.HTTPError as e:
        ok = e.code in (200, 206)
    except Exception as e:
        log("asset check failed", url.split("/")[-1], e)
        ok = False
    ASSET_OK_CACHE[url] = ok
    return ok


def pick_downloads(win, mac):
    out = []
    for label, _, a in win[:3]:
        out.append((label, a))
    for label, _, a in mac[:3]:
        out.append((label, a))
    seen = set()
    seen_labels = set()
    res = []
    for label, a in out:
        if a["name"] in seen or label in seen_labels:
            continue
        seen.add(a["name"])
        seen_labels.add(label)
        res.append((label, a))
        if len(res) >= 4:
            break
    return res


# ---------------- 视觉素材 ----------------
def is_good_image_bytes(data, min_w=64, min_h=64):
    try:
        im = Image.open(io.BytesIO(data))
        im.load()
        w, h = im.size
        return w >= min_w and h >= min_h, (w, h)
    except Exception:
        return False, (0, 0)


def build_icon_webp(data):
    try:
        im = Image.open(io.BytesIO(data))
        if im.format == "ICO":
            try:
                sizes = sorted(im.ico.sizes())
                best = max(sizes)[0] if sizes else im.width
                im.size = (best, best)
                im.load()
            except Exception:
                pass
        im = im.convert("RGBA")
        if im.width < 32 or im.height < 32:
            return None
        side = min(im.width, im.height)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
        canvas = canvas.resize((256, 256), Image.LANCZOS)
        buf = io.BytesIO()
        canvas.save(buf, "WEBP", quality=92, method=6)
        return buf.getvalue()
    except Exception:
        return None


def build_preview_webp(data):
    try:
        im = Image.open(io.BytesIO(data))
        n = getattr(im, "n_frames", 1)
        if n and n > 1:
            try:
                im.seek(int(n * 0.4))
            except Exception:
                im.seek(0)
        im = im.convert("RGB")
        w, h = im.size
        if w < 800 or h < 400:
            return None
        aspect = float(w) / float(h)
        if aspect < 1.1 or aspect > 2.7:
            return None
        if w > 1600:
            nh = int(round(h * 1600.0 / w))
            im = im.resize((1600, nh), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=88, method=6)
        return buf.getvalue()
    except Exception:
        return None


def find_icon(repo, branch, blobs):
    cands = []
    for x in blobs:
        p = x.get("path", "")
        low = p.lower()
        size = int(x.get("size") or 0)
        if not low.endswith((".png", ".ico", ".webp", ".jpg", ".jpeg", ".svg")):
            continue
        if not re.search(r"(icon|logo|appicon|brand)", low):
            continue
        if re.search(r"(languages?|sponsor|supporter|badge|shield|flag|fixture|test|sample|16x16|24x24|32x32|48x48|64x64|128x128|256x256|favicon)", low) and not re.search(r"(icns|1024|512)", low):
            # 保留大图标，过滤小图标与语言图标
            if not (low.endswith("icon.ico") or re.search(r"(appicon|logo\.png|icon\.png)", low)):
                continue
        score = 0
        if low.endswith(".png"):
            score += 5
        elif low.endswith(".ico"):
            score += 4
        elif low.endswith((".webp", ".jpg", ".jpeg")):
            score += 2
        elif low.endswith(".svg"):
            score -= 3
        if re.search(r"(appicon|app-icon|product|stable|1024|512|256|icon\.png|icon\.ico|logo\.png)", low):
            score += 6
        if "resources/icons/" in low:
            score += 4
        if size > 200000:
            score += 1
        if size > 4000000 or size < 1000:
            score -= 3
        if x.get("size", 0) == 0:
            continue
        cands.append((score, p))
    cands.sort(key=lambda t: -t[0])
    for _, p in cands[:8]:
        try:
            data = download_repo_file(repo, branch, p)
            if p.lower().endswith(".svg"):
                try:
                    import cairosvg  # type: ignore
                    png = cairosvg.svg2png(bytestring=data, output_width=256, output_height=256)
                    data = png
                except Exception:
                    continue
            webp = build_icon_webp(data)
            if webp and 800 <= len(webp) <= 200000:
                log("  icon:", p)
                return webp
        except Exception as e:
            log("  icon fail", p, e)
    return None


def find_preview(repo, branch, blobs, readme_text):
    cands = []
    for x in blobs:
        p = x.get("path", "")
        low = p.lower()
        size = int(x.get("size") or 0)
        if not low.endswith((".png", ".jpg", ".jpeg", ".webp", ".gif")):
            continue
        if size < 15000 or size > 12 * 1024 * 1024:
            continue
        if re.search(r"(badge|shield|sponsor|supporter|avatar|favicon|logo|icon|language|flag|contrib\.rocks|star-history|starchart|social|banner|og\.png|opengraph)", low):
            continue
        if re.search(r"(fixture|test|snapshot|expected|baseline)", low):
            continue
        score = 0
        if re.search(r"(screenshot|screen-shot|screen_shot)", low):
            score += 8
        if re.search(r"(app-demo|demo-|demo_|-demo)", low):
            score += 6
        if re.search(r"(preview|overview|ui|interface)", low):
            score += 4
        if re.search(r"(main|home|light|dark|window)", low):
            score += 2
        if re.search(r"(promo|launch|poster|youtube|thumbnail|video|feature|animated|hero)", low):
            score -= 4
        if low.endswith(".gif"):
            score -= 1
        if "docs/" in low or "screenshots/" in low:
            score += 2
        cands.append((score, p))
    cands.sort(key=lambda t: -t[0])
    tried = 0
    for _, p in cands:
        if tried >= 8:
            break
        tried += 1
        try:
            data = download_repo_file(repo, branch, p)
            webp = build_preview_webp(data)
            if webp and len(webp) >= 8000:
                log("  preview:", p)
                return webp
        except Exception as e:
            log("  preview fail", p, e)
    # README 图片兜底
    for m in re.findall(r'!\[[^\]]*\]\(([^)]+)\)|<img[^>]+src="([^"]+)"', readme_text or ""):
        url = (m[0] or m[1] or "").strip()
        if not url or url.startswith("data:"):
            continue
        if url.startswith("//"):
            url = "https:" + url
        elif url.startswith("/"):
            url = "https://github.com" + url
        elif not url.startswith("http"):
            url = raw_url(repo, branch, url.lstrip("./"))
        low = url.lower()
        if any(b in low for b in ("shields.io", "badge", "star-history", "contrib.rocks", "trendshift", "upstar", "opengraph", "avatars.githubusercontent", "simpleicons", "codecov")):
            continue
        if not re.search(r"\.(png|jpe?g|webp|gif)(\?|$)", low):
            continue
        try:
            data = fetch_bytes(url, timeout=60, retries=2)
            webp = build_preview_webp(data)
            if webp and len(webp) >= 8000:
                log("  preview(readme):", url)
                return webp
        except Exception:
            pass
    return None


# ---------------- 文案生成 ----------------
DEFAULT_CATEGORIES = ["桌面美化", "系统工具", "实用工具", "开发工具", "设计创意", "效率办公", "网络通信", "多媒体", "游戏"]


def load_categories(index_text):
    m = re.search(r'var CATEGORIES\s*=\s*\[([^\]]+)\]', index_text)
    if m:
        cats = re.findall(r'"([^"]+)"', m.group(1))
        if cats:
            return cats
    return DEFAULT_CATEGORIES


def guess_category(text):
    t = text.lower()
    rules = [
        ("开发工具", r"(code|ide|editor|developer|programming|git|terminal|cli|agent|compiler|debug|api)"),
        ("系统工具", r"(task manager|system monitor|cleaner|uninstall|system utility|driver|disk|process)"),
        ("网络通信", r"(chat|messenger|remote|ssh|vpn|network|torrent|download|mail|team|communication)"),
        ("多媒体", r"(video|audio|music|player|image|photo|stream|recorder|podcast|subtitle)"),
        ("设计创意", r"(design|draw|paint|figma|illustrat|3d|animation|ui|font)"),
        ("效率办公", r"(note|office|meeting|calendar|todo|task|markdown|document|pdf|spreadsheet|productiv)"),
        ("游戏", r"(game|emulator|minecraft|mod manager)"),
        ("桌面美化", r"(wallpaper|theme|dock|desktop|icon pack|widget)"),
    ]
    for cat, pat in rules:
        if re.search(pat, t):
            return cat
    return "实用工具"


def llm_copy(meta, readme_text, cats):
    if not GH_TOKEN:
        return None
    prompt = (
        "仓库：%s\nStar：%s，开源协议：%s，最新版本：%s\n"
        "GitHub 简介：%s\n语言：%s\n下载：%s\n\n"
        "README 节选：\n%s\n\n"
        "请为中文应用商店写上架信息，只输出一个 JSON 对象，不要代码块，字段：\n"
        '{"name":"应用展示名(<=20字)","category":"从这些分类里选一个：%s","tagline":"一句话卖点(<=40字)",'
        '"description":"中文介绍(150-260字，真实、通俗、突出亮点与关键数据)","install":["安装步骤3-4条"],"usage":["使用技巧3-4条"]}\n'
        "要求：不能编造 README 里没有的功能；安装步骤要结合上面的下载文件；每条不超过 60 字。"
    ) % (
        meta["repo"], meta["stars"], meta["license"], meta["tag"],
        meta["desc"], meta["language"], meta["download_summary"],
        (readme_text or "")[:6000], cats,
    )
    for model in ("openai/gpt-4o-mini", "openai/gpt-4.1-mini"):
        try:
            body = json.dumps({
                "model": model,
                "messages": [
                    {"role": "system", "content": "你是应用商店的资深中文编辑，只输出合法 JSON，不要 markdown 代码块。"},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.4,
                "max_tokens": 1400,
            }).encode("utf-8")
            status, _, resp = http(
                "https://models.github.ai/inference/chat/completions",
                method="POST",
                headers={"Authorization": "Bearer " + GH_TOKEN, "Content-Type": "application/json"},
                data=body, timeout=60, retries=2,
            )
            if status != 200:
                log("  llm", model, "status", status, resp[:120])
                continue
            data = json.loads(resp.decode("utf-8", "ignore"))
            content = data["choices"][0]["message"]["content"]
            content = re.sub(r"^```(?:json)?\s*|\s*```$", "", content.strip())
            obj = json.loads(content)
            if not isinstance(obj, dict):
                continue
            name = str(obj.get("name") or "").strip()[:40]
            tagline = str(obj.get("tagline") or "").strip()[:80]
            desc = str(obj.get("description") or "").strip()[:900]
            cat = str(obj.get("category") or "").strip()
            install = [str(s).strip()[:160] for s in (obj.get("install") or []) if str(s).strip()][:5]
            usage = [str(s).strip()[:160] for s in (obj.get("usage") or []) if str(s).strip()][:5]
            if cat not in cats:
                cat = guess_category(name + " " + desc)
            if name and tagline and desc and len(install) >= 2 and len(usage) >= 2:
                log("  copy by", model)
                return {"name": name, "category": cat, "tagline": tagline, "description": desc, "install": install, "usage": usage}
        except Exception as e:
            log("  llm fail", model, e)
    return None


def guess_display_name(readme_text, repo_name):
    # 以仓库名美化为准（README 的一级标题可能是文档小节名，容易误判）
    words = [w for w in re.split(r"[-_\s]+", repo_name) if w]
    return " ".join((w[:1].upper() + w[1:]) if w.islower() else w for w in words)[:28] or repo_name


def fallback_copy(meta, cats):
    name = meta["name"]
    desc_src = meta["desc"] or ""
    has_cjk = bool(re.search(r"[\u4e00-\u9fff]", desc_src))
    category = guess_category(meta["repo"] + " " + desc_src)
    if category not in cats:
        category = cats[-1] if cats else "实用工具"
    if has_cjk:
        tagline = desc_src[:60]
    else:
        tagline = "%s：%s，%.1fk+ Stars 的开源应用" % (name, category, meta["stars"] / 1000.0)
    desc = ("%s 是 %s 开源的%s应用，采用 %s 协议，在 GitHub 已获得 %s Stars。%s "
            "最新版本为 %s，提供 %s 下载。") % (
        name, meta["owner"], category, meta["license"], meta["stars"],
        desc_src[:220], meta["tag"], meta["download_summary"],
    )
    install = []
    for label, a in meta["chosen"][:3]:
        install.append("%s：下载 %s（%s）安装或解压运行。" % (label, a["name"], fmt_size(a["size"])))
    if not install:
        install = ["从下方下载对应系统的安装包后安装。"]
    install.append("首次打开如遇系统安全提示，按官方说明允许运行。")
    usage = [
        "打开 %s 后按界面引导完成初始设置。" % name,
        "详细功能与使用说明可参考项目 README。",
        "遇到问题可到项目 GitHub Issues 反馈。",
    ]
    return {"name": name, "category": category, "tagline": tagline, "description": desc, "install": install, "usage": usage}


# ---------------- 选品规则 ----------------
# 定位：人人都用得上的大众实用工具商店。
# 1) 命中 ADVANCED_PATTERNS 的方向（AI/大模型/智能体、剪辑与专业创作、开发部署运维、游戏/金融投机等非大众向）直接跳过；
# 2) 仓库必须命中 UTILITY_GROUPS 中的大众实用类别（得分 > 0）才可上架，得分高者优先，同组同义词只计一次分。
ADVANCED_PATTERNS = tuple(re.compile(p) for p in (
    # AI / 大模型 / 智能体
    r"\bai\b", r"a\.i\.", r"artificial intelligence", r"\bagents?\b", r"\bllms?\b", r"\bgpt\b",
    r"openai", r"chatbot", r"\bprompt\b", r"fine[- ]?tun\w*", r"inference", r"diffusion",
    r"machine learning", r"deep learning", r"\bneural\b", r"voice clon\w*", r"text-to-\w+",
    r"image generat\w*", r"copilot", r"\brag\b", r"\bmcp\b", r"\btransformer\b",
    r"\bai[- ](?:studio|deploy|model|workflow|assistant|chat|writer|code|agent)\b",
    # 视频 / 音频剪辑与专业创作
    r"video[- ]edit\w*", r"剪辑", r"剪映", r"non[- ]linear editing", r"\bnle\b",
    r"\b(?:after effects|premiere|davinci)\b", r"motion graphic\w*", r"\bvfx\b",
    r"compositing", r"\baudio[- ]edit\w*", r"\bdaw\b", r"live stream\w*",
    # 开发 / 部署 / 运维
    r"deploy\w*", r"devops", r"kubernetes", r"\bk8s\b", r"docker",
    r"\bcontainer (?:runtime|engine|orchestrat\w*)", r"self[- ]host\w*", r"homelab",
    r"\bweb server\b", r"\bhttp server\b", r"\bnas\b", r"\bapi\b", r"\bsdk\b", r"\bide\b",
    r"code editor", r"programming", r"developer", r"\bgit\b", r"compiler\w*", r"debugger",
    r"\bterminal\b", r"\bcli\b", r"command[- ]line", r"\bsql\b", r"redis", r"nginx",
    r"reverse proxy", r"observability", r"benchmark\w*", r"emulator", r"虚拟机",
    r"virtual machine", r"\bhypervisor\b",
    # 非大众向：游戏、金融投机
    r"\b(?:games?|minecraft|roguelike|gacha)\b", r"\bcrypto\w*\b", r"\bbitcoin\b",
    r"\bblockchain\b", r"\btrading\b", r"\bstock (?:market|analysis|trading|screener|quant)\b",
))

UTILITY_GROUPS = (
    # 高频刚需：下载传输、截图OCR、卸载清理与系统维护
    (6, (r"download", r"下载", r"torrent", r"file transfer", r"file sharing", r"share files",
         r"文件传输", r"文件互传", r"文件共享", r"局域网")),
    (6, (r"screenshot", r"截图", r"\bocr\b", r"文字识别")),
    (6, (r"uninstall", r"卸载", r"cleaner", r"清理", r"junk file", r"system monitor",
         r"系统监控", r"driver", r"驱动", r"disk", r"磁盘")),
    (6, (r"antivirus", r"杀毒", r"firewall", r"防火墙", r"malware", r"\bsecurity\b",
         r"安全", r"\bprivacy\b", r"隐私")),
    # 日常文件处理与系统优化
    (5, (r"\bpdf\b", r"compressor", r"压缩", r"converter", r"转换", r"archive", r"解压",
         r"\bzip\b", r"formatter", r"格式化", r"file (?:manager|search|explorer)",
         r"search files", r"find files", r"locate files", r"文件管理", r"文件搜索", r"文件查找")),
    (5, (r"optimizer", r"optimiz\w*", r"优化", r"tweak\w*", r"debloat\w*", r"registry",
         r"注册表", r"startup", r"开机启动", r"task manager", r"任务管理器")),
    # 上网通讯与日常办公
    (5, (r"\bbrowser\b", r"浏览器", r"translat\w*", r"翻译", r"dictionar\w*", r"词典")),
    (4, (r"\bchat\w*", r"聊天", r"\bmail\b", r"邮箱", r"messenger", r"\boffice\b", r"文档",
         r"\bdocument\w*", r"spreadsheet", r"表格", r"markdown", r"calendar", r"日历")),
    # 网络、桌面外观、效率小工具
    (5, (r"remote desktop", r"远程控制", r"远程", r"\bvpn\b", r"proxy", r"代理")),
    (5, (r"wallpaper", r"壁纸", r"launcher", r"启动器", r"\btheme", r"主题", r"\bdock\b", r"icon pack")),
    (5, (r"password", r"密码", r"\bbackup\b", r"备份", r"\bencrypt\w*", r"加密",
         r"activator", r"激活", r"\bcrack\w*", r"破解", r"keygen", r"\bpatch\b", r"\bunlock\w*")),
    (4, (r"reader", r"阅读", r"\bplayer\b", r"播放器", r"music", r"音乐", r"ebook", r"电子书")),
    (4, (r"\bnotes?\b", r"笔记", r"\btodo\b", r"待办", r"timer", r"计时", r"clipboard", r"剪贴板",
         r"hotkey", r"快捷键", r"keyboard", r"键盘", r"mouse", r"鼠标", r"rename", r"重命名",
         r"duplicate", r"重复文件", r"mount", r"挂载", r"recorder", r"录屏", r"screen record\w*",
         r"input method", r"输入法", r"calculator", r"计算器", r"camera", r"摄像头")),
)


def is_advanced_excluded(text):
    t = (text or "").lower()
    return any(p.search(t) for p in ADVANCED_PATTERNS)


def utility_score(text):
    t = (text or "").lower()
    return sum(weight for weight, patterns in UTILITY_GROUPS if any(re.search(p, t) for p in patterns))


# ---------------- 候选评估 ----------------
def evaluate_repo(repo_full):
    try:
        info = gh_api("/repos/" + repo_full)
    except Exception as e:
        log("repo skip", repo_full, e)
        return None
    if info.get("archived") or info.get("disabled") or info.get("fork"):
        return None
    desc_low = str(info.get("description") or "").lower()
    repo_low = repo_full.lower()
    # 排除框架 / 库 / 运行时等非桌面软件（开发/部署类关键词由 ADVANCED_PATTERNS 统一处理）
    BAD_WORDS = (
        "framework", "library", "static site generator", "programming language", "runtime",
        "toolkit", "cross-platform desktop apps", "package manager", "hacking", "red team",
        "with one command", "tui",
    )
    if any(w in desc_low for w in BAD_WORDS) or any(w in repo_low for w in ("chromedriver", "geckodriver")):
        return None
    # 选品：排除 AI / 剪辑 / 开发部署等普通人用不到的方向
    if is_advanced_excluded(repo_low + " " + desc_low):
        log("skip advanced:", repo_full)
        return None
    # 只上人人都用得上大众实用工具：必须命中大众实用类别，否则跳过
    score = utility_score(repo_low + " " + desc_low)
    if score <= 0:
        log("skip non-utility:", repo_full)
        return None
    stars = int(info.get("stargazers_count") or 0)
    if stars < 200:
        return None
    pushed = str(info.get("pushed_at") or "")
    try:
        pushed_dt = datetime.datetime.strptime(pushed[:10], "%Y-%m-%d").replace(tzinfo=datetime.timezone.utc)
        if (datetime.datetime.now(datetime.timezone.utc) - pushed_dt).days > 120:
            return None
    except Exception:
        pass
    branch = info.get("default_branch") or "main"
    try:
        rels = gh_api("/repos/%s/releases?per_page=6" % repo_full)
    except Exception as e:
        log("releases fail", repo_full, e)
        return None
    rel = None
    for r in rels:
        if r.get("draft"):
            continue
        if not r.get("assets"):
            continue
        if not r.get("prerelease"):
            rel = r
            break
        if rel is None:
            rel = r
    if rel is None:
        return None
    win, mac = classify_assets(rel.get("assets"))
    if not win and not mac:
        return None
    dl = pick_downloads(win, mac)
    if not dl:
        return None
    # 必须至少有一个真正的图形安装包（exe / msi / dmg），纯 zip/命令行工具不算
    if not any(str(a.get("name") or "").lower().endswith((".exe", ".msi", ".msix", ".dmg")) for _, a in dl):
        return None
    return {
        "repo": repo_full,
        "owner": repo_full.split("/")[0],
        "repo_name": repo_full.split("/")[1],
        "name": repo_full.split("/")[1],
        "stars": stars,
        "license": (info.get("license") or {}).get("spdx_id") or "开源协议",
        "desc": html.unescape(str(info.get("description") or "")).strip(),
        "language": info.get("language") or "",
        "branch": branch,
        "tag": rel.get("tag_name") or "",
        "published_at": rel.get("published_at") or "",
        "win": win,
        "mac": mac,
        "chosen": dl,
        "has_win": bool(win),
        "has_mac": bool(mac),
        "score": score,
    }


def finalize_candidate(meta, existing_ids, existing_keys, cats, index_text):
    repo = meta["repo"]
    branch = meta["branch"]
    slug = slugify(meta["repo_name"])
    app_id = slug
    n = 2
    while app_id in existing_ids:
        app_id = "%s-%d" % (slug, n)
        n += 1
    if not re.match(r"^[a-z0-9][a-z0-9-]{1,62}$", app_id):
        return None

    # 校验下载链接可达
    chosen = []
    for label, a in meta["chosen"]:
        if asset_reachable(a["browser_download_url"]):
            chosen.append((label, a))
    if not chosen:
        log("  assets unreachable", repo)
        return None
    meta["chosen"] = chosen
    meta["download_summary"] = "、".join("%s %s (%s)" % (lab, a["name"], fmt_size(a["size"])) for lab, a in chosen)

    try:
        readme_json = gh_api("/repos/%s/readme" % repo)
        readme_text = base64.b64decode(readme_json.get("content") or "").decode("utf-8", "ignore")
    except Exception:
        readme_text = ""
        try:
            readme_text = download_repo_file(repo, branch, "README.md").decode("utf-8", "ignore")
        except Exception:
            pass
    if not readme_text:
        log("  no readme", repo)
        return None

    # 找图标、截图
    try:
        tree = gh_api("/repos/%s/git/trees/%s?recursive=1" % (repo, branch))
        blobs = [x for x in (tree.get("tree") or []) if x.get("type") == "blob"]
    except Exception as e:
        log("  tree fail", repo, e)
        return None
    icon_webp = find_icon(repo, branch, blobs)
    if not icon_webp:
        log("  no icon", repo)
        return None
    preview_webp = find_preview(repo, branch, blobs, readme_text)
    if not preview_webp:
        log("  no preview", repo)
        return None

    meta["name"] = guess_display_name(readme_text, meta["repo_name"])
    copy = llm_copy(meta, readme_text, cats) or fallback_copy(meta, cats)
    name = copy["name"] or meta["name"]

    downloads = []
    map_entries = {}
    for label, a in chosen:
        key = re.sub(r"[^A-Za-z0-9._+\- ]+", "_", a["name"]).strip() or (app_id + ".bin")
        if key in existing_keys or key in map_entries:
            key = re.sub(r"[^A-Za-z0-9._+\- ]+", "_", "%s-%s" % (app_id, a["name"]))
        upstream = a["browser_download_url"]
        if upstream.startswith("https://github.com/"):
            upstream = upstream[len("https://github.com"):]
        map_entries[key] = upstream
        existing_keys.add(key)
        downloads.append({
            "platform": label,
            "file": "/dl/apps/%s/download/%s" % (app_id, key),
            "size": fmt_size(a["size"]),
        })

    app = {
        "id": app_id,
        "name": name,
        "category": copy["category"],
        "date": DATE_STR,
        "tagline": copy["tagline"],
        "description": copy["description"],
        "icon": "apps/%s/icon.webp" % app_id,
        "preview": "apps/%s/preview.webp" % app_id,
        "downloads": downloads,
        "install": copy["install"],
        "usage": copy["usage"],
    }
    meta["app"] = app
    meta["map"] = map_entries
    meta["icon_webp"] = icon_webp
    meta["preview_webp"] = preview_webp
    meta["blobs"] = blobs
    existing_ids.add(app_id)
    return meta


def download_all_repo_images(meta, dest_root):
    dest = dest_root / meta["app"]["name"].replace("/", "_").replace("\\", "_")
    imgs = [x for x in meta.get("blobs") or [] if re.search(r"\.(png|jpe?g|webp|gif|svg|ico|icns|avif|bmp)$", x.get("path", ""), re.I)]
    if not imgs:
        return 0, []
    dest.mkdir(parents=True, exist_ok=True)
    repo, branch = meta["repo"], meta["branch"]

    def dl(item):
        p = item["path"]
        out = dest / pathlib.Path(*p.split("/"))
        out.parent.mkdir(parents=True, exist_ok=True)
        try:
            data = download_repo_file(repo, branch, p, timeout=120, retries=2)
            out.write_bytes(data)
            return None
        except Exception as e:
            return (p, str(e))

    fails = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        for res in ex.map(dl, imgs):
            if res:
                fails.append(res)
    return len(imgs) - len(fails), fails


# ---------------- 回写仓库静态文件 ----------------
def update_repo_files(selected):
    apps_text, worker_text, index_text = load_site_files()
    apps_json_blocks = []
    for m in selected:
        s = json.dumps(m["app"], ensure_ascii=False, indent=2)
        s = "\n".join("  " + line for line in s.splitlines())
        apps_json_blocks.append(s)
    idx = apps_text.rfind("];")
    if idx != -1 and apps_json_blocks:
        head = apps_text[:idx].rstrip().rstrip(",").rstrip()
        apps_text = head + ",\n" + ",\n".join(apps_json_blocks) + "\n];" + apps_text[idx + 2:]

    map_lines = []
    for m in selected:
        map_lines.append("  // %s %s（云端自动上架 %s）" % (m["app"]["name"], m["tag"], DATE_STR))
        for k, v in m["map"].items():
            map_lines.append("  %s: %s," % (json.dumps(k, ensure_ascii=False), json.dumps(v, ensure_ascii=False)))
    start = worker_text.find("const MAP = {")
    if start != -1 and map_lines:
        end = worker_text.find("\n};", start)
        if end != -1:
            worker_text = worker_text[:end].rstrip() + "\n" + "\n".join(map_lines) + worker_text[end:]

    items = [{"id": m["app"]["id"], "name": m["app"]["name"]} for m in selected]
    index_text = re.sub(r'var UP_NOTICE_KEY = "[^"]*";', 'var UP_NOTICE_KEY = "%s";' % NOTICE_KEY, index_text, count=1)
    index_text = re.sub(
        r'var DEFAULT_NOTICE_ITEMS = \[[^\]]*\];',
        'var DEFAULT_NOTICE_ITEMS = %s;' % json.dumps(items, ensure_ascii=False),
        index_text, count=1,
    )
    (ROOT / "apps.js").write_text(apps_text, encoding="utf-8")
    (ROOT / "_worker.js").write_text(worker_text, encoding="utf-8")
    (ROOT / "index.html").write_text(index_text, encoding="utf-8")
    for m in selected:
        d = ROOT / "apps" / m["app"]["id"]
        d.mkdir(parents=True, exist_ok=True)
        (d / "icon.webp").write_bytes(m["icon_webp"])
        (d / "preview.webp").write_bytes(m["preview_webp"])


# ---------------- 发布到线上 KV ----------------
def publish_to_sites(selected):
    url = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_URL", "")
    rtok = os.environ.get("ACTIONS_ID_TOKEN_REQUEST_TOKEN", "")
    if not url or not rtok:
        log("不在 GitHub Actions 中，跳过线上发布")
        return False
    status, _, body = http(url + "&audience=appstore-autopublish", headers={"Authorization": "bearer " + rtok}, timeout=30, retries=3)
    if status != 200:
        log("获取 OIDC token 失败", status, body[:200])
        return False
    jwt = json.loads(body.decode("utf-8", "ignore"))["value"]

    payload = {
        "apps": [m["app"] for m in selected],
        "map": {},
        "images": [],
        "notice": {"key": NOTICE_KEY, "items": [{"id": m["app"]["id"], "name": m["app"]["name"]} for m in selected]},
    }
    for m in selected:
        payload["map"].update(m["map"])
        payload["images"].append({"id": m["app"]["id"], "kind": "icon", "b64": base64.b64encode(m["icon_webp"]).decode("ascii")})
        payload["images"].append({"id": m["app"]["id"], "kind": "preview", "b64": base64.b64encode(m["preview_webp"]).decode("ascii")})

    raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    want_ids = [m["app"]["id"] for m in selected]
    ok_all = True
    for domain in SITE_DOMAINS:
        published = False
        for attempt in range(3):
            try:
                st, _, resp = http(
                    domain + "/api/auto-publish", method="POST",
                    headers={"Authorization": "Bearer " + jwt, "Content-Type": "application/json"},
                    data=raw, timeout=60, retries=2,
                )
                log("publish", domain, "attempt", attempt + 1, st, resp[:200].decode("utf-8", "ignore"))
                if st == 200:
                    # 发布后校验线上确实能看到新应用
                    time.sleep(1.5)
                    vst, _, vbody = http(domain + "/api/dyn-apps?t=%d" % int(time.time()), timeout=25, retries=2)
                    if vst == 200:
                        live_ids = {a.get("id") for a in (json.loads(vbody.decode("utf-8", "ignore")).get("apps") or [])}
                        if all(i in live_ids for i in want_ids):
                            published = True
                            break
                        log("校验未全部出现，重试发布", want_ids, live_ids)
                    else:
                        log("校验接口状态异常", vst)
            except Exception as e:
                log("publish fail", domain, "attempt", attempt + 1, e)
            time.sleep(3)
        if not published:
            ok_all = False
    return ok_all


def main():
    apps_text, worker_text, index_text = load_site_files()
    cats = load_categories(index_text)
    dyn_apps = existing_dynamic_apps()
    existing_ids = existing_static_ids(apps_text) | {a["id"] for a in dyn_apps}
    existing_keys = existing_map_keys(worker_text)
    today_done = sum(1 for a in dyn_apps if a.get("date") == DATE_STR)
    need_count = max(0, 2 - today_done)
    log("已上架应用数:", len(existing_ids), "今日:", DATE_STR, "今日云端已上架:", today_done)
    if need_count == 0:
        log("今天已自动上架满 2 个，跳过本次运行（幂等保护）")
        return

    # 候选池 = 热榜（日/周）+ GitHub 搜索，保证每天都有足够可选应用
    candidates = []
    for r in trending_repos("daily") + trending_repos("weekly") + search_repos():
        if r not in candidates:
            candidates.append(r)
    metas = []
    for repo in candidates:
        if len(metas) >= 16:
            break
        if slugify(repo.split("/")[-1]) in existing_ids:
            continue
        if any(m["repo"] == repo for m in metas):
            continue
        m = evaluate_repo(repo)
        if m:
            log("候选:", repo, m["stars"], "win" if m["has_win"] else "", "mac" if m["has_mac"] else "")
            metas.append(m)
    # 兜底：若候选不足 2 个或缺少某平台，再补充可用仓库
    if len(metas) < 2 or not any(m["has_win"] for m in metas) or not any(m["has_mac"] for m in metas):
        for repo in candidates:
            if len(metas) >= 28:
                break
            if any(m["repo"] == repo for m in metas) or slugify(repo.split("/")[-1]) in existing_ids:
                continue
            m = evaluate_repo(repo)
            if m:
                log("兜底候选:", repo, m["stars"], "win" if m["has_win"] else "", "mac" if m["has_mac"] else "")
                metas.append(m)

    # 选品：实用工具优先，分数高的排前面再进入上架流程
    metas.sort(key=lambda m: -m.get("score", 0))
    selected = []
    need_win, need_mac = True, True
    tried = set()
    # 两轮：先按平台需求选，再兜底
    for round_idx in range(2):
        for m in metas:
            if len(selected) >= need_count:
                break
            if m["repo"] in tried:
                continue
            if round_idx == 0:
                if not selected:
                    if not m["has_win"]:
                        continue
                else:
                    if need_win and not m["has_win"]:
                        continue
                    if need_mac and not m["has_mac"]:
                        continue
            else:
                if not selected and not (m["has_win"] or m["has_mac"]):
                    continue
                if selected and not m["has_win"] and not m["has_mac"]:
                    continue
            tried.add(m["repo"])
            log("尝试上架:", m["repo"])
            res = finalize_candidate(m, existing_ids, existing_keys, cats, index_text)
            if not res:
                continue
            selected.append(res)
            if res["has_win"]:
                need_win = False
            if res["has_mac"]:
                need_mac = False
            log("  OK ->", res["app"]["id"], res["app"]["name"], res["app"]["category"])
        if len(selected) >= need_count or (selected and not need_win and not need_mac):
            break
        if not selected and round_idx == 0:
            # 允许只找到单平台时继续尝试
            continue

    if not selected:
        log("今天没有找到合适的新应用，直接结束")
        return

    summary = []
    for m in selected:
        a = m["app"]
        summary.append({"id": a["id"], "name": a["name"], "category": a["category"], "tagline": a["tagline"], "downloads": [d["platform"] for d in a["downloads"]]})
    log("今日上架:", json.dumps(summary, ensure_ascii=False))
    if DRY_RUN:
        log("dry-run，不写入、不发布")
        for m in selected:
            log(json.dumps(m["app"], ensure_ascii=False, indent=2))
        return

    # 先发布到线上 KV（主路径）
    pub_ok = publish_to_sites(selected)
    # 再回写仓库文件（用于备份/未来重新部署）
    update_repo_files(selected)

    # 下载仓库全部图片作为 Actions Artifact（本地桌面无法从云端写入）
    img_root = pathlib.Path("desktop-images")
    stats = []
    for m in selected:
        try:
            ok, fails = download_all_repo_images(m, img_root)
            stats.append({"repo": m["repo"], "ok": ok, "fail": len(fails)})
            log("仓库图片下载:", m["repo"], "成功", ok, "失败", len(fails))
            for p, e in fails[:5]:
                log("  fail", p, e)
        except Exception as e:
            log("仓库图片下载失败", m["repo"], e)
            stats.append({"repo": m["repo"], "error": str(e)})
    (pathlib.Path("autolist-result.json")).write_text(json.dumps({
        "date": DATE_STR, "apps": summary, "publish_ok": pub_ok, "images": stats,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    log("完成。publish_ok =", pub_ok)


if __name__ == "__main__":
    main()
