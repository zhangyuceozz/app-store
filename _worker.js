// 下载反代（Pages 高级模式）：/dl/apps/... -> 各应用官方 GitHub Release
// 访客从本站域名下载安装包，绕开 GitHub 直链在国内的可达性问题；边缘缓存 24h
// 上架新应用：下载文件放进 apps/<id>/download/，并在 MAP 加一行「文件名 -> 官方 Release 直链」
// 注意：GitHub Release 资产会 302 → release-assets.githubusercontent.com，必须走 mirror 或 redirect: follow
const MIRRORS = [
  "https://ghproxy.net",
  "https://gh-proxy.com",
  "https://gh.monlor.com",
];

const MAP = {
  "BongoCat_1.1.0_x86-setup.exe": "/ayangweb/BongoCat/releases/download/v1.1.0/BongoCat_1.1.0_x86-setup.exe",
  "BongoCat-2.3.0-aarch64.dmg": "/ayangweb/BongoCat/releases/download/v2.3.0/BongoCat-2.3.0-aarch64.dmg",
  "BongoCat-2.3.1-x64.dmg": "/ayangweb/BongoCat/releases/download/v2.3.1/BongoCat-2.3.1-x64.dmg",
  "Winhance.Installer.exe": "/memstechtips/Winhance/releases/download/v26.06.12/Winhance.Installer.exe",
  "Mineradio-2.2.0-Setup.exe": "/XxHuberrr/Mineradio-paused/releases/download/v2.2.0/Mineradio-2.2.0-Setup.exe",
  "pdfcraft-0.10.1-windows-x64.msi": "/storytold/pdfcraft/releases/download/v0.10.1/pdfcraft-0.10.1-windows-x64.msi",
  "pdfcraft-0.10.1-macos-universal.dmg": "/storytold/pdfcraft/releases/download/v0.10.1/pdfcraft-0.10.1-macos-universal.dmg",
  // yt-dlp 2026.08.19
  "yt-dlp.exe": "/yt-dlp/yt-dlp/releases/download/2026.08.19/yt-dlp.exe",
  "yt-dlp_arm64.exe": "/yt-dlp/yt-dlp/releases/download/2026.08.19/yt-dlp_arm64.exe",
  "yt-dlp_linux": "/yt-dlp/yt-dlp/releases/download/2026.08.19/yt-dlp_linux",
  "yt-dlp.tar.gz": "/yt-dlp/yt-dlp/releases/download/2026.08.19/yt-dlp.tar.gz",
  // Lively Wallpaper v2.2.1.0
  "lively_setup_x86_full_v2210.exe": "/lively-community/lively/releases/download/v2.2.1.0/lively_setup_x86_full_v2210.exe",
  // LinkSwift（油猴脚本，网盘直链下载助手）
  "LinkSwift.user.js": "https://raw.githubusercontent.com/hmjz100/LinkSwift/dev/%EF%BC%88%E6%94%B9%EF%BC%89%E7%BD%91%E7%9B%98%E7%9B%B4%E9%93%BE%E4%B8%8B%E8%BD%BD%E5%8A%A9%E6%89%8B.user.js",
  // ReadAny v1.3.6（AI 电子书阅读器）
  "ReadAny_1.3.6_x64-setup.exe": "/codedogQBY/ReadAny/releases/download/v1.3.6/ReadAny_1.3.6_x64-setup.exe",
  "ReadAny_1.3.6_aarch64.dmg": "/codedogQBY/ReadAny/releases/download/v1.3.6/ReadAny_1.3.6_aarch64.dmg",
  "ReadAny_1.3.6_x64.dmg": "/codedogQBY/ReadAny/releases/download/v1.3.6/ReadAny_1.3.6_x64.dmg",
  "ReadAny_1.3.6_amd64.AppImage": "/codedogQBY/ReadAny/releases/download/v1.3.6/ReadAny_1.3.6_amd64.AppImage",
  "ReadAny-1.3.6.apk": "/codedogQBY/ReadAny/releases/download/v1.3.6/ReadAny-1.3.6.apk",
  // iPhone-use v0.6.1（让 AI 代理控制真实 iPhone 的 macOS CLI）
  "iphone-use-0.6.1-macos-arm64.tar.gz": "/hughlee824/iphone-use/releases/download/v0.6.1/iphone-use-0.6.1-macos-arm64.tar.gz",
  // PlainApp v3.3.25（开源 AirDroid 替代，Android 本地网络管理）
  "PlainApp-3.3.25-64bit-Recommended.apk": "/plainhub/plain-app/releases/download/v3.3.25/PlainApp-3.3.25-64bit-Recommended.apk",
  "PlainApp-3.3.25-Old-32bit.apk": "/plainhub/plain-app/releases/download/v3.3.25/PlainApp-3.3.25-Old-32bit.apk",
  // Moli Browser v1.1.20（Rust 写的 AI agent headless browser，Win/Mac 三平台）
  "moli-x86_64-pc-windows-msvc.zip": "/lexmount/moli/releases/download/v1.1.20/moli-x86_64-pc-windows-msvc.zip",
  "moli-aarch64-pc-windows-msvc.zip": "/lexmount/moli/releases/download/v1.1.20/moli-aarch64-pc-windows-msvc.zip",
  "moli-x86_64-apple-darwin.tar.gz": "/lexmount/moli/releases/download/v1.1.20/moli-x86_64-apple-darwin.tar.gz",
  "moli-aarch64-apple-darwin.tar.gz": "/lexmount/moli/releases/download/v1.1.20/moli-aarch64-apple-darwin.tar.gz",
  // ArtCraft AI Studio v0.41.0（storytold，开源 AI 图像视频工作台）
  "ArtCraft_0.41.0_x64-setup.exe": "/storytold/artcraft/releases/download/artcraft-v0.41.0/ArtCraft_0.41.0_x64-setup.exe",
  "ArtCraft_0.41.0_x64_en-US.msi": "/storytold/artcraft/releases/download/artcraft-v0.41.0/ArtCraft_0.41.0_x64_en-US.msi",
  "ArtCraft_0.41.0_universal.dmg": "/storytold/artcraft/releases/download/artcraft-v0.41.0/ArtCraft_0.41.0_universal.dmg",
  // How To Live Better（eternity4719，中文人生指南，EPUB/PDF/HTML/Anki）
  "HowToLiveBetter.epub": "/eternity4719/HowToLiveBetter/releases/download/epub-latest/HowToLiveBetter.epub",
  "HowToLiveBetter.pdf": "/eternity4719/HowToLiveBetter/releases/download/epub-latest/HowToLiveBetter.pdf",
  "HowToLiveBetter.html": "/eternity4719/HowToLiveBetter/releases/download/epub-latest/HowToLiveBetter.html",
  "HowToLiveBetter.apkg": "/eternity4719/HowToLiveBetter/releases/download/epub-latest/HowToLiveBetter.apkg",
  // PowerToys v0.102.3001（Microsoft 官方 Windows 增强包，仅 Windows）
  "PowerToysSetup-0.102.3001.0-x64.exe": "/microsoft/PowerToys/releases/download/v0.102.3001/PowerToysSetup-0.102.3001.0-x64.exe",
  "PowerToysSetup-0.102.3001.0-arm64.exe": "/microsoft/PowerToys/releases/download/v0.102.3001/PowerToysSetup-0.102.3001.0-arm64.exe",
  // Agent Desktop v1.1.0（Vercel Labs，AI Agent 桌面控制，全平台）
  "agent-desktop-v1.1.0-x86_64-pc-windows-msvc.tar.gz": "/vercel-labs/agent-desktop/releases/download/v1.1.0/agent-desktop-v1.1.0-x86_64-pc-windows-msvc.tar.gz",
  "agent-desktop-v1.1.0-aarch64-pc-windows-msvc.tar.gz": "/vercel-labs/agent-desktop/releases/download/v1.1.0/agent-desktop-v1.1.0-aarch64-pc-windows-msvc.tar.gz",
  "agent-desktop-v1.1.0-x86_64-apple-darwin.tar.gz": "/vercel-labs/agent-desktop/releases/download/v1.1.0/agent-desktop-v1.1.0-x86_64-apple-darwin.tar.gz",
  "agent-desktop-v1.1.0-aarch64-apple-darwin.tar.gz": "/vercel-labs/agent-desktop/releases/download/v1.1.0/agent-desktop-v1.1.0-aarch64-apple-darwin.tar.gz",
  "agent-desktop-v1.1.0-x86_64-unknown-linux-gnu.tar.gz": "/vercel-labs/agent-desktop/releases/download/v1.1.0/agent-desktop-v1.1.0-x86_64-unknown-linux-gnu.tar.gz",
  "agent-desktop-v1.1.0-aarch64-unknown-linux-gnu.tar.gz": "/vercel-labs/agent-desktop/releases/download/v1.1.0/agent-desktop-v1.1.0-aarch64-unknown-linux-gnu.tar.gz",
  // VoiceStudio v0.5.7（debpalash，本地语音克隆+视频配音，全平台）
  "VoiceStudio-0.5.7-win-x64.exe": "/debpalash/VoiceStudio/releases/download/v0.5.7/VoiceStudio-0.5.7-win-x64.exe",
  "VoiceStudio-0.5.7-win-arm64.exe": "/debpalash/VoiceStudio/releases/download/v0.5.7/VoiceStudio-0.5.7-win-arm64.exe",
  "VoiceStudio-0.5.7-mac-arm64.dmg": "/debpalash/VoiceStudio/releases/download/v0.5.7/VoiceStudio-0.5.7-mac-arm64.dmg",
  "VoiceStudio-0.5.7-mac-x64.dmg": "/debpalash/VoiceStudio/releases/download/v0.5.7/VoiceStudio-0.5.7-mac-x64.dmg",
  "VoiceStudio-0.5.7-linux-x64.AppImage": "/debpalash/VoiceStudio/releases/download/v0.5.7/VoiceStudio-0.5.7-linux-x64.AppImage",
  // Zed v1.27.0（zed-industries，Rust 高性能多人协同代码编辑器）
  "Zed-x86_64.exe": "/zed-industries/zed/releases/download/v1.27.0/Zed-x86_64.exe",
  "Zed-aarch64.exe": "/zed-industries/zed/releases/download/v1.27.0/Zed-aarch64.exe",
  "Zed-x86_64.dmg": "/zed-industries/zed/releases/download/v1.27.0/Zed-x86_64.dmg",
  "Zed-aarch64.dmg": "/zed-industries/zed/releases/download/v1.27.0/Zed-aarch64.dmg",
  // Craft Anything v0.5.0（storytold，逆向工程+创作工作台，Rust）
  "craft-anything-0.5.0-windows-x64.msi": "/storytold/craft-anything/releases/download/v0.5.0/craft-anything-0.5.0-windows-x64.msi",
  "craft-anything-0.5.0-windows-arm64.msi": "/storytold/craft-anything/releases/download/v0.5.0/craft-anything-0.5.0-windows-arm64.msi",
  "craft-anything-0.5.0-macos-universal.dmg": "/storytold/craft-anything/releases/download/v0.5.0/craft-anything-0.5.0-macos-universal.dmg",
  // Prism v1.2.4（FortoGraphy，下载管理器，Rust+Tauri，2026-11-09）
  "Prism_1.2.4_x64-setup.exe": "/FortoGraphy/prism-download-manager/releases/download/v1.2.4/Prism_1.2.4_x64-setup.exe",
  "Prism_1.2.4_aarch64.dmg": "/FortoGraphy/prism-download-manager/releases/download/v1.2.4/Prism_1.2.4_aarch64.dmg",
  "Prism_1.2.4_x64.dmg": "/FortoGraphy/prism-download-manager/releases/download/v1.2.4/Prism_1.2.4_x64.dmg",
  // MisterDownloadManager v0.5.2（anefzaoui，纯 Rust 下载管理器，2026-11-11）
  "MisterDownloadManager-0.5.2-setup.exe": "/anefzaoui/misterdownloadmanager/releases/download/v0.5.2/MisterDownloadManager-0.5.2-setup.exe",
  "MisterDownloadManager-0.5.2-macos-arm64-experimental.dmg": "/anefzaoui/misterdownloadmanager/releases/download/v0.5.2/MisterDownloadManager-0.5.2-macos-arm64-experimental.dmg",
  "MisterDownloadManager-0.5.2-macos-x86_64-experimental.dmg": "/anefzaoui/misterdownloadmanager/releases/download/v0.5.2/MisterDownloadManager-0.5.2-macos-x86_64-experimental.dmg",
  // dsh-our-free-model v2.8.3（Ebony-Vinyl，免费 AI 模型桌面客户端，2026-11-12）
  "Our.Free.Model_2.8.3_x64-setup.exe": "/Ebony-Vinyl/dsh-our-free-model/releases/download/v2.8.3/Our.Free.Model_2.8.3_x64-setup.exe",
  "Our.Free.Model_2.8.3_aarch64.dmg": "/Ebony-Vinyl/dsh-our-free-model/releases/download/v2.8.3/Our.Free.Model_2.8.3_aarch64.dmg",
  // CompressO v4.2.0（codeforreal1，FFmpeg 跨平台媒体压缩，2026-11-16）
  "CompressO_4.2.0_x64.exe": "/codeforreal1/compressO/releases/download/v4.2.0/CompressO_4.2.0_x64.exe",
  "CompressO_4.2.0_aarch64.dmg": "/codeforreal1/compressO/releases/download/v4.2.0/CompressO_4.2.0_aarch64.dmg",
  "CompressO_4.2.0_x64.dmg": "/codeforreal1/compressO/releases/download/v4.2.0/CompressO_4.2.0_x64.dmg",
  // Zen Browser v1.24.1b（zen-browser，Firefox 内核极简垂直标签浏览器，2026-11-18）
  "zen.installer.exe": "/zen-browser/desktop/releases/download/1.24.1b/zen.installer.exe",
  "zen.installer-arm64.exe": "/zen-browser/desktop/releases/download/1.24.1b/zen.installer-arm64.exe",
  "zen.macos.dmg": "/zen-browser/desktop/releases/download/1.24.1b/zen.macos.dmg",
  // Oink v0.3.7（oinkvm，跨设备键鼠/剪贴板/拖拽/音频共享，2026-11-20）
  "Oink-0.3.7-windows-x64.msi": "/oinkvm/oink/releases/download/v0.3.7/Oink-0.3.7-windows-x64.msi",
  "Oink-0.3.7-macos-x64.dmg": "/oinkvm/oink/releases/download/v0.3.7/Oink-0.3.7-macos-x64.dmg",
  "Oink-0.3.7-macos-arm64.dmg": "/oinkvm/oink/releases/download/v0.3.7/Oink-0.3.7-macos-arm64.dmg",
  // SoloMD v5.3.3（zhitongblog，开源 Markdown 编辑器，比 Typora/Obsidian 小 3-7 倍，2026-11-22）
  "SoloMD_5.3.3_x64_en-US.msi": "/zhitongblog/solomd/releases/download/v5.3.3/SoloMD_5.3.3_x64_en-US.msi",
  "SoloMD_5.3.3_arm64_en-US.msi": "/zhitongblog/solomd/releases/download/v5.3.3/SoloMD_5.3.3_arm64_en-US.msi",
  "SoloMD_5.3.3_universal.dmg": "/zhitongblog/solomd/releases/download/v5.3.3/SoloMD_5.3.3_universal.dmg",
  // OpenClaw v2026.11（开源个人 AI Agent，GitHub fastest growing，2026-11-24）
  "OpenClawCompanion-Setup-x64.exe": "/openclaw/openclaw-windows-node/releases/download/v2026.11.3/OpenClawCompanion-Setup-x64.exe",
  "OpenClawCompanion-Setup-arm64.exe": "/openclaw/openclaw-windows-node/releases/download/v2026.11.3/OpenClawCompanion-Setup-arm64.exe",
  "OpenClaw-2026.11.6-arm64.dmg": "/openclaw/openclaw/releases/download/v2026.11.6/OpenClaw-2026.11.6-arm64.dmg",
  "OpenClaw-2026.11.6-x86_64.dmg": "/openclaw/openclaw/releases/download/v2026.11.6/OpenClaw-2026.11.6-x86_64.dmg",
  // Yaak v2026.9.1（Insomnia 原作者做的 Postman 开源替代，GitHub Trending #1 本月，2026-12-01）
  "Yaak_2026.9.1_x64-setup.exe": "/mountain-loop/yaak/releases/download/v2026.9.1/Yaak_2026.9.1_x64-setup.exe",
  "Yaak_2026.9.1_arm64-setup.exe": "/mountain-loop/yaak/releases/download/v2026.9.1/Yaak_2026.9.1_arm64-setup.exe",
  "Yaak_2026.9.1_aarch64.dmg": "/mountain-loop/yaak/releases/download/v2026.9.1/Yaak_2026.9.1_aarch64.dmg",
  "Yaak_2026.9.1_x64.dmg": "/mountain-loop/yaak/releases/download/v2026.9.1/Yaak_2026.9.1_x64.dmg",
  // AeroSpace v0.21.3-Beta（macOS i3 平铺窗口管理器，6k Stars，2026-12-06）
  "AeroSpace-v0.21.3-Beta.zip": "/nikitabobko/AeroSpace/releases/download/v0.21.3-Beta/AeroSpace-v0.21.3-Beta.zip",
  // OpenWorker (openworker)
  "OpenWorker-windows-setup.exe": "/andrewyng/openworker/releases/download/v0.3.1/OpenWorker-windows-setup.exe",
  "OpenWorker-windows.msi": "/andrewyng/openworker/releases/download/v0.3.1/OpenWorker-windows.msi",
  "OpenWorker-macos-arm64.dmg": "/andrewyng/openworker/releases/download/v0.3.1/OpenWorker-macos-arm64.dmg",
  "OpenWorker-macos-x64.dmg": "/andrewyng/openworker/releases/download/v0.3.1/OpenWorker-macos-x64.dmg",
  // ApkStart (apkstart)
  "ApkStart-0.6.6-Setup.exe": "/RoutineMiku/apkstart/releases/download/v0.6.6/ApkStart-0.6.6-Setup.exe",
  // ApkStart (apkstart)
  "ApkStart-v0.6.6-win64-portable.zip": "/RoutineMiku/apkstart/releases/download/v0.6.6/ApkStart-v0.6.6-win64-portable.zip",
  // Pavise (pavise)
  "Pavise.exe": "/dulaiduwang003/Pavise-Game/releases/download/v3.3.2.0/Pavise.exe",
  // Pavise (pavise)
  "Pavise-3.3.2.0.zip": "/dulaiduwang003/Pavise-Game/releases/download/v3.3.2.0/Pavise-3.3.2.0.zip",
  // DeepSeek Bot (deepseekbot)
  "DS-Bot-win-x64.exe": "/Fei-Craft/DS-Bot/releases/download/v0.4.7/DS-Bot-win-x64.exe",
  // DeepSeek Bot (deepseekbot)
  "DS-Bot-mac-arm64.zip": "/Fei-Craft/DS-Bot/releases/download/v0.4.7/DS-Bot-mac-arm64.zip",
  // DeepSeek Bot (deepseekbot)
  "DS-Bot-mac-x64.zip": "/Fei-Craft/DS-Bot/releases/download/v0.4.7/DS-Bot-mac-x64.zip",
  // DeepSeek Bot (deepseekbot)
  "DS-Bot-linux-x86_64.AppImage": "/Fei-Craft/DS-Bot/releases/download/v0.4.7/DS-Bot-linux-x86_64.AppImage",
  // Piik (piik)
  "piik-app-windows-amd64.zip": "/TNTcraftHIM/Piik/releases/download/v2.9.0/piik-app-windows-amd64.zip",
  // Piik (piik)
  "piik-app-darwin-arm64.zip": "/TNTcraftHIM/Piik/releases/download/v2.9.0/piik-app-darwin-arm64.zip",
  // Piik (piik)
  "piik-app-darwin-amd64.zip": "/TNTcraftHIM/Piik/releases/download/v2.9.0/piik-app-darwin-amd64.zip",
  // Piik (piik)
  "piik-app-linux-amd64.zip": "/TNTcraftHIM/Piik/releases/download/v2.9.0/piik-app-linux-amd64.zip",
  // Path of Building 2 (PathOfBuildingCommunity) v0.24.0
  "PathOfBuildingCommunity-PoE2-Setup.exe": "/PathOfBuildingCommunity/PathOfBuilding-PoE2/releases/download/v0.24.0/PathOfBuildingCommunity-PoE2-Setup.exe",
  "PathOfBuildingCommunity-PoE2-Portable.zip": "/PathOfBuildingCommunity/PathOfBuilding-PoE2/releases/download/v0.24.0/PathOfBuildingCommunity-PoE2-Portable.zip",
  // GitHalo (chobitsX) v0.9.19
  "GitHalo-0.9.19-macos-arm64.dmg": "/chobitsX/githalo/releases/download/v0.9.19/GitHalo-0.9.19-macos-arm64.dmg",
  "GitHalo-0.9.19-macos-x86_64.dmg": "/chobitsX/githalo/releases/download/v0.9.19/GitHalo-0.9.19-macos-x86_64.dmg",
  "GitHalo-0.9.19-windows-x86_64-setup.exe": "/chobitsX/githalo/releases/download/v0.9.19/GitHalo-0.9.19-windows-x86_64-setup.exe",
  // TailRemote v2.3.2（LewisOrton，0.5MB 超轻远程桌面，P2P WebRTC）
  "TailRemote-2.3.2-windows-x64-setup.exe": "/LewisOrton/tailremote/releases/download/v2.3.2/TailRemote-2.3.2-windows-x64-setup.exe",
  "TailRemote-arm64.dmg": "/LewisOrton/tailremote/releases/download/v2.3.2/TailRemote-arm64.dmg",
  "tailremote-x86_64.pkg.tar.zst": "/LewisOrton/tailremote/releases/download/v2.3.2/tailremote-x86_64.pkg.tar.zst",
  // RSCode v1.151.0.4（rokartur，Rust 重写 VS Code，8k Stars）
  "RSCodeUserSetup-x64-1.151.0.4.exe": "/rokartur/rscode/releases/download/v1.151.0.4/RSCodeUserSetup-x64-1.151.0.4.exe",
  "RSCode-1.151.0.4-darwin-arm64.dmg": "/rokartur/rscode/releases/download/v1.151.0.4/RSCode-1.151.0.4-darwin-arm64.dmg",
  "RSCode-1.151.0.4-darwin-x64.dmg": "/rokartur/rscode/releases/download/v1.151.0.4/RSCode-1.151.0.4-darwin-x64.dmg",
  "RSCode-1.151.0.4-linux-x64.AppImage": "/rokartur/rscode/releases/download/v1.151.0.4/RSCode-1.151.0.4-linux-x64.AppImage",
};

async function fetchUpstream(upstreamPath) {
  const upstream = upstreamPath.startsWith("http")
    ? upstreamPath
    : "https://github.com" + upstreamPath;
  // 并行 race：所有 mirror + GitHub 直链同时发，谁先返回 ok 用谁
  // 最坏情况从 N×30s 降到 1×~3s（最快那个 mirror/GitHub 的 TTFB）
  const sources = [
    ...MIRRORS.map(m => m + "/" + upstream),
    upstream,
  ];

  // 手动实现 Promise.any（兼容 Cloudflare Workers runtime）
  // 每个 fetch 永远 resolve（返回 {ok, resp, err}），绝不 throw
  const raceOne = (url) =>
    fetch(url, {
      cf: { cacheEverything: true, cacheTtl: 172800 },
      headers: { "User-Agent": "ChovyStore/1.0" },
      redirect: "follow",
    }).then((resp) => {
      if (!resp.ok) return { ok: false, err: "HTTP " + resp.status };
      return { ok: true, resp };
    }).catch((e) => ({ ok: false, err: String(e) }));

  const promises = sources.map(raceOne);

  return new Promise((resolve) => {
    let remaining = promises.length;
    let settled = false;
    let firstErr = null;

    const done = () => {
      remaining--;
      if (settled) return;
      if (remaining <= 0) {
        settled = true;
        resolve(new Response("All sources failed: " + firstErr, { status: 502 }));
      }
    };

    promises.forEach((p) => {
      p.then((r) => {
        if (settled) return;
        if (r.ok) {
          settled = true;
          resolve(r.resp);
        } else {
          if (!firstErr) firstErr = r.err;
          done();
        }
      });
    });
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // /dl/ → 下载反代
    const dlMatch = url.pathname.match(/^\/dl(\/.*)$/);
    if (dlMatch) {
      const path = dlMatch[1]; // => /apps/...
      if (!path.startsWith("/apps/") || path.includes("..")) {
        return new Response("Not Found", { status: 404 });
      }
      const fname = path.split("/").pop();
      const upstreamPath = MAP[fname];
      if (!upstreamPath) {
        return new Response("Not Found", { status: 404 });
      }
      const resp = await fetchUpstream(upstreamPath);
      if (!resp.ok) {
        return resp;  // 透传 fetchUpstream 的错误（404/502/upstream status）
      }
      const headers = new Headers(resp.headers);
      headers.set("Content-Type", "application/octet-stream");
      headers.set("Content-Disposition", "attachment; filename=\"" + fname + "\"");
      return new Response(resp.body, { status: resp.status, headers });
    }

    // 其余请求走静态资产
    return env.ASSETS.fetch(request);
  }
};