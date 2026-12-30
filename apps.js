// ============================================================
//  应用商店 · 数据文件（上架新应用，只改这个文件）
//
//  上架流程（安装包走 GitHub Releases 托管）：
//    1. 安装包提交到 zhangyuceozz/app-store 仓库的 apps/<id>/download/ 目录
//    2. 复制下面 BongoCat 那一整块 { ... }，粘到 APPS 里
//    3. 改 id、name、category、date、tagline、description、icon、downloads
//    4. downloads 的 file 填 /dl/apps/<id>/download/<文件名>（本站反代直链）
//    5. 保存，刷新网页就能看到
//
//  分类说明（支持两级）：
//    category = 大分类（左侧分类树显示这个，比如「系统工具」）
//    sub      = 小分类（可选，进入大分类后按这个分组，比如「系统优化」「卸载工具」）
//  没放 icon.png 的应用会自动用「名字首字母」当图标。
// ============================================================

// 商店信息
window.SITE = {
  name: "应用商店",              // 商店名字（改这里）
  tagline: "免费的小工具",       // 商店一句话简介（改这里）
  subtitle: "精选实用软件 · 一键下载安装",  // 副标题（新加的）
  accent: "",                    // 黑白配色：强调色跟随主题文字色，由 CSS 变量控制
};

// ============================================================
//  分类列表（顶栏分类条固定显示这些，即使下面没应用也显示）
//  想加/删/改分类，直接改这个数组的顺序和名字即可
// ============================================================
window.CATEGORIES = [
  "系统工具",
  "实用工具",
  "开发工具",
  "设计创意",
  "效率办公",
  "网络通信",
  "多媒体",
  "桌面美化",
  "游戏",
  "安全防护",
];

// 应用列表
window.APPS = [
  {
    id: "powertoys",
    name: "PowerToys",
    category: "系统工具",
    date: "2026-11-01",
    tagline: "30+ 免费开源小工具，让 Windows 更好用",
    description: "PowerToys 是 Microsoft 官方开源的 Windows 增强工具包——30+ 个小工具，从命令选择器（Command Palette，Win+Alt+Space 搜一切）到 FancyZones（窗口布局管理）、Advanced Paste（AI 辅助粘贴，转 Markdown / JSON / 翻译）、Peek（空格预览文件）、Environment Variables（环境变量分组开关）、Hosts File Editor（直接编辑 hosts）、Text Extractor（Win+Shift+T 从屏幕任何地方 OCR 抓文字）、Keyboard Manager（改键位）、Mouse Utilities（鼠标锁定 / 隐藏指针）……MIT 协议，C# 写，x64 和 ARM64 都支持。",
    icon: "apps/powertoys/icon.webp",
    preview: "apps/powertoys/preview.webp",
    downloads: [
      { platform: "Windows (x64)",    file: "/dl/apps/powertoys/download/PowerToysSetup-0.102.3001.0-x64.exe", size: "—" },
      { platform: "Windows (ARM64)",  file: "/dl/apps/powertoys/download/PowerToysSetup-0.102.3001.0-arm64.exe", size: "—" },
    ],
    install: [
      "下载 PowerToysSetup-xxx-x64.exe 双击安装（需要 Windows 10 2004+ 或 Windows 11）。",
      "或 winget install --id Microsoft.PowerToys --source winget（自动保持最新）。",
      "首次打开会提示启用想要的工具，不用的可以关掉。",
    ],
    usage: [
      "Win + Alt + Space：命令选择器，搜应用、文件、命令。",
      "Win + Shift + `：FancyZones 布局编辑器，拖拽窗口自动吸附。",
      "Win + Shift + V：Advanced Paste，转纯文字/Markdown/JSON/AI 翻译。",
      "Win + Shift + T：Text Extractor，屏幕任何地方 OCR 抓文字。",
      "文件管理器里按 Space：Peek 快速预览，不用打开任何应用。",
    ],
  },
  {
    id: "moli",
    name: "Moli Browser",
    category: "开发工具",
    date: "2026-11-01",
    tagline: "为 AI Agent 设计的轻量无头浏览器",
    description: "Moli 是 Lexmount 用 Rust 写的独立无头浏览器内核——不是 Chromium 包装器，是纯 Rust 实现：html5ever 解析 HTML、rusty_v8 跑 JS、Servo/Stylo 处理 CSS、Taffy+Parley 做布局。专为 AI 代理设计：按需布局（需要时才做重排）、低资源占用、支持 CDP / WebDriver Classic / WebDriver BiDi 三套协议。v1.1.20 已经很稳，AI 代理可以用它来抓取网页内容、自动填表、搜索信息、操作 DOM。Apache-2.0 / MIT 双协议，Win/Mac/Linux 三平台。",
    icon: "apps/moli/icon.webp",
    preview: "apps/moli/preview.webp",
    downloads: [
      { platform: "Windows (x64)",    file: "/dl/apps/moli/download/moli-x86_64-pc-windows-msvc.zip", size: "—" },
      { platform: "Windows (ARM64)",  file: "/dl/apps/moli/download/moli-aarch64-pc-windows-msvc.zip", size: "—" },
      { platform: "macOS (Intel)",    file: "/dl/apps/moli/download/moli-x86_64-apple-darwin.tar.gz", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/moli/download/moli-aarch64-apple-darwin.tar.gz", size: "—" },
    ],
    install: [
      "下载 zip / tar.gz 解压后把 moli 可执行文件放进 PATH。",
      "或用安装脚本：Windows `powershell -c \"irm https://lexmount.com/moli-installer.ps1 | iex\"`，Mac/Linux `curl -fsSL https://lexmount.com/moli-installer.sh | bash`。",
      "验证：`moli --version` 应该输出版本号。",
    ],
    usage: [
      "CLI 模式：`moli fetch https://example.com` 抓取页面 HTML。",
      "CDP 模式：`moli --cdp-port 9222` 启动 CDP 服务，Playwright / Puppeteer 可以连。",
      "WebDriver 模式：`moli webdriver --port 4444`。",
      "AI 代理常用法：让代理调 moli 的 CDP 接口来自动化浏览器操作。",
      "默认不做完整布局和渲染，需要时加 `--render` 开启。",
    ],
  },
  {
    id: "artcraft",
    name: "ArtCraft AI Studio",
    category: "设计创意",
    date: "2026-11-01",
    tagline: "可控的 AI 创作：2D/3D 合成、视频生成",
    description: "ArtCraft 是 storytold（Brandon Thomas）的开源 AI 创作桌面应用——给艺术家「控制感」而不只是文字提示。桌面端 macOS/Windows，也有浏览器版 app.getartcraft.com。内置 Seedance 2.5、GPT Image 2、Sora 2 Pro、Kling 3.0 Pro、Flux Pro 等主流模型。特色功能：Image to Location（把虚拟演员放进真实环境）、3D Compositing（场景建图层）、Image to 3D Mesh、Character Posing（3D 摆姿势）、Background Removal。MIT 或 Apache-2.0 双协议，免费无订阅。注意：AI 模型调用需要在 ArtCraft 内登录模型提供商（或用自己的 API key）。",
    icon: "apps/artcraft/icon.webp?v=2",
    preview: "apps/artcraft/preview.webp",
    downloads: [
      { platform: "Windows (x64, 安装包)", file: "/dl/apps/artcraft/download/ArtCraft_0.41.0_x64-setup.exe", size: "—" },
      { platform: "Windows (x64, MSI)",  file: "/dl/apps/artcraft/download/ArtCraft_0.41.0_x64_en-US.msi", size: "—" },
      { platform: "macOS (Universal)",    file: "/dl/apps/artcraft/download/ArtCraft_0.41.0_universal.dmg", size: "—" },
    ],
    install: [
      "Windows：下载 exe 或 msi 双击安装。macOS：下载 dmg 拖进 Applications。",
      "第一次打开会提示登录（可用 GitHub 账号），然后选择要用的 AI 模型（Seedance 2.5 / GPT Image 2 / Sora 2 Pro / 其他）。",
      "或用浏览器版 app.getartcraft.com 无需安装。",
    ],
    usage: [
      "Studio 模式：2D 合成 / 3D 合成 / 人物摆姿势 / 背景抠图。",
      "Image to 3D Mesh：上传图生成 3D 模型，用于场景布置。",
      "Seedance 2.5：视频生成，可控制镜头运动。",
      "所有工作文件本地保存，不经过 ArtCraft 服务器。",
      "付费项是 AI 模型 credits（$8/月起），也可以用自己的 API key。",
    ],
  },
  {
    id: "howtolivebetter",
    name: "How To Live Better",
    category: "实用工具",
    date: "2026-11-01",
    tagline: "长寿防病、省钱理财、法律红线、恋爱婚育、出国",
    description: "HowToLiveBetter 是 eternity4719 开源的中文人生指南项目——68k+⭐，用 Python + AI 生成，内容覆盖：长寿与防病、急救知识、省钱理财与法律红线、失业与工伤、医保社保、恋爱与婚育、怀孕与育儿、创业与合规、出国指南……不是鸡汤，是干货清单，按主题分章节，有具体数字和操作步骤。输出格式多：EPUB（手机/平板读）、PDF、离线 HTML（浏览器双击打开就行）、Anki 卡片（知识条目做成记忆卡片）。MIT 协议，完全免费。",
    icon: "apps/howtolivebetter/icon.svg",
    preview: "apps/howtolivebetter/preview.webp",
    downloads: [
      { platform: "EPUB（推荐，手机/平板）", file: "/dl/apps/howtolivebetter/download/HowToLiveBetter.epub", size: "—" },
      { platform: "PDF（打印/分享）",      file: "/dl/apps/howtolivebetter/download/HowToLiveBetter.pdf", size: "—" },
      { platform: "离线 HTML（浏览器双击）", file: "/dl/apps/howtolivebetter/download/HowToLiveBetter.html", size: "—" },
      { platform: "Anki 卡片（记忆）",     file: "/dl/apps/howtolivebetter/download/HowToLiveBetter.apkg", size: "—" },
    ],
    install: [
      "EPUB：手机装 Apple Books / Google Play Books，电脑装 Calibre，拖进去就能读。",
      "PDF：任何 PDF 阅读器。",
      "HTML：下载后双击 HowToLiveBetter.html 浏览器打开（完全离线）。",
      "Anki：装 Anki，双击 apkg 文件导入卡组。",
    ],
    usage: [
      "目录结构：按主题分章，搜索关键词找具体条目。",
      "定期 GitHub release 自动更新，关注版本号刷新内容。",
      "项目用 AI 辅助生成，社区校对，欢迎 PR 补充。",
    ],
  },
  {
    id: "plainapp",
    name: "PlainApp",
    category: "网络通信",
    date: "2026-11-01",
    tagline: "开源 AirDroid 替代：浏览器管理 Android，全程本地网络",
    description: "PlainApp 是一个开源的 AirDroid 替代方案——装上 Android App，在同一 Wi-Fi 的浏览器里直接管理手机：文件浏览/上传/下载、短信收发、联系人查看、WebRTC 屏幕镜像、通知镜像、RSS 阅读器、Markdown 笔记。全程本地网络，数据不经过任何第三方服务器，不用注册账号，无文件大小限制。端到端加密（XChaCha20-Poly1305 + Ed25519 签名 + ECDH 密钥交换），AGPL-3.0 开源，Android 9.0+。",
    icon: "apps/plainapp/icon.webp",
    preview: "apps/plainapp/preview.webp",
    downloads: [
      { platform: "Android (64-bit, 推荐)", file: "/dl/apps/plainapp/download/PlainApp-3.3.25-64bit-Recommended.apk", size: "—" },
      { platform: "Android (旧 32-bit)",      file: "/dl/apps/plainapp/download/PlainApp-3.3.25-Old-32bit.apk", size: "—" },
    ],
    install: [
      "下载 APK 装到 Android 9.0+ 手机。",
      "手机和电脑连同一个 Wi-Fi（或电脑连手机热点）。",
      "打开 PlainApp，点「Start」，记下显示的地址（比如 http://192.168.1.234:8080）。",
      "电脑浏览器打开这个地址就能管理手机了。",
    ],
    usage: [
      "Files：浏览/上传/下载/删除手机文件，无大小限制。",
      "SMS：收发短信、查看通话记录（需要授予 SMS 权限）。",
      "Screen Mirror：WebRTC 实时投屏到浏览器。",
      "Notifications：手机通知镜像到浏览器。",
      "RSS / Notes：内置 RSS 阅读器和 Markdown 笔记。",
      "全部流量在本地网络，离开 Wi-Fi 自动停。",
    ],
  },
  {
    id: "iphone-use",
    name: "iPhone-use",
    category: "开发工具",
    date: "2026-11-01",
    tagline: "让 Claude Code / Codex 等 AI 代理操作你的真实 iPhone",
    description: "iPhone-use 是一个开源 macOS CLI，让 Claude Code、Codex、Cursor、TRAE 等 AI 代码代理**看得到、摸得到**你的真实 iPhone。CLI 运行在 Mac 上，iPhone 插 USB + 信任 + 开发者模式 + 解锁。AI 代理发命令：截屏、点按钮、滑动、输入文字，iPhone-use 用 Apple 原生 HID/XCTest 执行动作，返回新截图让代理检查结果。支持标准模式（HID，无需 Xcode 签名）和 Runner 模式（XCTest，可操作 accessibility 元素）。MIT 协议，Swift 6 原生，不依赖 Node/Python/WebDriverAgent。",
    icon: "apps/iphone-use/icon.webp?v=2",
    preview: "apps/iphone-use/preview.webp",
    downloads: [
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/iphone-use/download/iphone-use-0.6.1-macos-arm64.tar.gz", size: "—" },
    ],
    install: [
      "前置：Apple Silicon Mac、macOS 27 / Xcode 27、iPhone（iOS 27，USB 连接，已信任，开发者模式已开，保持解锁）。",
      "Homebrew 安装：brew install hughlee824/tap/iphone-use",
      "或手动下载 tar.gz 解压后把 iphone-use 放进 PATH。",
      "第一次用：iphone-use devices → 复制 UDID → iphone-use connect --device $UDID --mode standard",
      "然后在 Claude Code / Codex 里 invoke /iphone-use:iphone-use skill，给它第一个任务。",
    ],
    usage: [
      "先 iphone-use connect 连接设备，会话期间 AI 代理可以反复 observe + act。",
      "两个模式：standard（HID，无需签名，先装这个）和 runner（XCTest，有 accessibility 元素引用）。",
      "常用命令：observe（截屏）、tap（点）、swipe（滑）、text（输文字）、press（按键）。",
      "跑完 iphone-use disconnect 释放会话；空闲超时也会自动释放。",
    ],
  },
  {
    id: "readany",
    name: "ReadAny",
    category: "效率办公",
    date: "2026-11-01",
    tagline: "带 AI 聊天和语义搜索的本地优先电子书阅读器",
    description: "ReadAny 是一款本地优先的跨平台 AI 电子书阅读器。支持 EPUB、PDF、MOBI、AZW、FB2、CBZ、TXT 等几乎所有电子书格式。内置 AI RAG 聊天（问任何一本里的问题）、语义搜索（按意思而非关键词找内容）、高亮笔记自动整理、TTS 朗读、WebDAV 跨设备同步。桌面端（Win/macOS/Linux）+ 移动端（iOS/Android）全平台可用，数据本地存储不上传，隐私完全自主。",
    icon: "apps/readany/icon.webp",
    preview: "apps/readany/preview.webp",
    downloads: [
      { platform: "Windows (x64)",              file: "/dl/apps/readany/download/ReadAny_1.3.6_x64-setup.exe", size: "—" },
      { platform: "macOS (Apple Silicon)",      file: "/dl/apps/readany/download/ReadAny_1.3.6_aarch64.dmg", size: "—" },
      { platform: "macOS (Intel)",               file: "/dl/apps/readany/download/ReadAny_1.3.6_x64.dmg", size: "—" },
      { platform: "Linux (AppImage)",           file: "/dl/apps/readany/download/ReadAny_1.3.6_amd64.AppImage", size: "—" },
      { platform: "Android (APK)",               file: "/dl/apps/readany/download/ReadAny-1.3.6.apk", size: "—" },
    ],
    install: [
      "Windows：双击 setup.exe 安装。",
      "macOS：双击 .dmg 把 ReadAny 拖进「应用程序」。",
      "Linux：chmod +x AppImage 后直接运行。",
      "Android：下载 APK 安装即可。",
      "iOS：TestFlight 链接在 README 里（需要 iOS 设备扫码加入）。",
    ],
    usage: [
      "首次打开后选「本地」模式，点「导入书籍」把 EPUB/PDF 拖进去。",
      "等索引完成后，顶部搜索框可以按意思搜（比如「作者讨论自由意志的段落」），AI 会返回语义匹配结果。",
      "右侧「AI 聊天」面板可以直接问关于这本书的任何问题（需要填自己的 LLM API Key，本地不调用任何云端）。",
      "高亮、笔记自动聚合，支持 WebDAV 同步到多设备。",
    ],
  },
  {
    id: "bongocat",
    name: "BongoCat",                        // 应用名
    category: "桌面美化",                    // 大分类（分类条显示这个）
    date: "2026-10-15",                      // 上架日期（YYYY-MM-DD），用于「最近上架」排序
    tagline: "会打鼓的小猫",                 // 一句话简介（卡片上显示）
    description: "BongoCat 是一只住在你桌面的小猫，会跟着键盘和鼠标一起敲鼓。",  // 详细介绍（点开后显示）
    icon: "apps/bongocat/icon.webp",
    preview: "apps/bongocat/preview.webp",
    downloads: [                             // 下载项：几个平台就写几行，格式照抄
      { platform: "Windows",               file: "/dl/apps/bongocat/download/BongoCat_1.1.0_x86-setup.exe", size: "4.9 MB" },
      { platform: "macOS（Apple 芯片）",    file: "/dl/apps/bongocat/download/BongoCat-2.3.0-aarch64.dmg", size: "10.3 MB" },
      { platform: "macOS（Intel）",         file: "/dl/apps/bongocat/download/BongoCat-2.3.1-x64.dmg", size: "11.6 MB" },
    ],
    install: [                               // 安装说明（可选，不要就整段删掉）
      "Windows：双击安装包，若提示「已保护你的电脑」点「更多信息」→「仍要运行」。",
      "macOS：双击 .dmg 把 BongoCat 拖进「应用程序」；首次打开若提示「无法验证开发者」右键点图标选「打开」。",
    ],
    usage: [                                 // 使用说明（怎么用，可选，不要就整段删掉）
      "启动后，小猫会出现在屏幕底部，开始打鼓。",
      "敲键盘、点鼠标，小猫会跟着你的输入一起敲鼓——你敲多快，它就打多快。",
      "想调整位置、大小或退出，试试右键小猫，或点系统托盘 / 菜单栏里的 BongoCat 图标。",
    ],
  },

  {
    id: "winhance",
    name: "Winhance",
    category: "系统工具",
    date: "2026-10-18",
    tagline: "Windows 系统优化与定制",
    description: "Winhance 是一个 C# 开源应用，用于清理、优化和定制你的 Windows 体验。软件管理、系统优化、界面定制、自定义 ISO 制作——一站式搞定。",
    icon: "apps/winhance/icon.webp",
    preview: "apps/winhance/preview.webp",
    downloads: [
      { platform: "Windows", file: "/dl/apps/winhance/download/Winhance.Installer.exe", size: "61.5 MB" },
    ],
    install: [
      "双击 Winhance.Installer.exe，按提示选择安装版或便携版。",
      "若 SmartScreen 提示未识别的应用，点「更多信息」→「仍要运行」即可。",
      "安装完成后会自动启动 Winhance。",
    ],
    usage: [
      "启动后可以看到四个主要板块：软件与应用、优化、定制、高级工具。",
      "软件与应用：卸载不需要的 Windows 自带应用，或通过 WinGet 安装常用软件。",
      "优化：一键开启隐私保护、游戏性能、电源计划等系统设置。",
      "定制：主题色、任务栏、开始菜单、资源管理器的外观和行为都可以改。",
      "高级工具：从零制作自定义 Windows ISO，或生成无人值守安装文件。",
    ],
  },

  {
    id: "mineradio",
    name: "Mineradio",
    category: "多媒体",
    date: "2026-10-20",
    tagline: "沉浸式音乐播放器",
    description: "Mineradio 是一款以电影镜头、粒子视觉和歌词舞台为核心的沉浸式音乐播放器。支持多格式音频、内嵌与外置歌词、本地封面、迷你播放器和桌面歌词，把听歌变成一场视觉演出。",
    icon: "apps/mineradio/icon.webp",
    preview: "apps/mineradio/preview.webp",
    downloads: [
      { platform: "Windows", file: "/dl/apps/mineradio/download/Mineradio-2.2.0-Setup.exe", size: "111.4 MB" },
    ],
    install: [
      "双击 Mineradio-2.2.0-Setup.exe，按提示完成安装。",
      "若 SmartScreen 提示「已保护你的电脑」，点「更多信息」→「仍要运行」。",
    ],
    usage: [
      "启动后添加本地音乐或登录音乐账号即可开始播放。",
      "播放界面内置多种粒子视觉预设与歌词舞台效果，可在设置中切换。",
      "支持外置歌词、桌面歌词与迷你播放器；手势操作可在设置里按习惯调整。",
    ],
  },

  {
    id: "pdfcraft",
    name: "PdfCraft",
    category: "实用工具",
    date: "2026-10-21",
    tagline: "纯 Rust 打造的开源 PDF 阅读编辑器",
    description: "PdfCraft 是一个用纯 Rust 从零编写的开源 PDF 阅读器与编辑器。轻快、干净、不臃肿——打开就能读，标注、编辑、导出一步到位。",
    icon: "apps/pdfcraft/icon.webp",
    preview: "apps/pdfcraft/preview.webp",
    downloads: [
      { platform: "Windows", file: "/dl/apps/pdfcraft/download/pdfcraft-0.10.1-windows-x64.msi", size: "68.8 MB" },
      { platform: "macOS（Intel / Apple 芯片）", file: "/dl/apps/pdfcraft/download/pdfcraft-0.10.1-macos-universal.dmg", size: "90.9 MB" },
    ],
    install: [
      "Windows：双击 .msi 安装包，按提示完成安装。",
      "macOS：双击 .dmg 把 PdfCraft 拖进「应用程序」；通用包同时支持 Intel 和 Apple 芯片，无需挑版本。",
    ],
    usage: [
      "打开任意 PDF 即可流畅阅读，支持缩放、翻页与导航。",
      "阅读之余可直接标注、编辑与导出，一个应用搞定 PDF 日常操作。",
      "纯 Rust 原生内核，没有网页套壳，内存占用低、大文件也顺手。",
    ],
  },

  {
    id: "linkswift",
    name: "LinkSwift",
    category: "实用工具",
    date: "2026-10-31",
    tagline: "一键解析 8 大网盘直链，油猴脚本",
    description: "LinkSwift 是一个油猴（Tampermonkey）脚本，在网盘网页上一键提取直链下载地址。支持百度网盘、阿里云盘、中国移动云盘、天翼云盘、迅雷云盘、夸克网盘、UC网盘、123云盘共 8 大平台。解析完成后可一键推送给 Aria2、Motrix、IDM 等下载器，自动精简网盘界面、支持自定义主题色。GitHub 35k+⭐，AGPL-3.0 开源。",
    icon: "apps/linkswift/icon.svg",
    preview: "apps/linkswift/preview.webp",
    downloads: [
      { platform: "油猴脚本（全浏览器通用）", file: "/dl/apps/linkswift/download/LinkSwift.user.js", size: "783 KB" },
    ],
    install: [
      "第一步：浏览器里先装 Tampermonkey 扩展（Chrome/Edge/Firefox 扩展商店搜 Tampermonkey）。",
      "第二步：下载 LinkSwift.user.js，在 Tampermonkey 图标菜单里点「添加新脚本」，把文件内容粘贴进去保存；或直接在油猴扩展页拖入 .user.js 文件。",
      "第三步：打开任意支持的网盘（百度网盘/阿里云盘等），脚本自动在页面上显示「直链」按钮，点击即可提取下载地址。",
    ],
    usage: [
      "脚本安装后访问网盘页面自动生效，不需要手动启动。",
      "选中网盘里的文件，点页面上出现的「直链」按钮，复制直链或一键推送给 Aria2/Motrix。",
      "脚本设置里可选主题色、默认下载器、自动复制等。",
      "如果网盘页面没出按钮，检查 Tampermonkey 扩展是否启用、脚本是否在匹配列表里。",
    ],
  },

  {
    id: "lively",
    name: "Lively Wallpaper",
    category: "桌面美化",
    date: "2026-10-24",
    tagline: "免费开源的 Windows 动态壁纸",
    description: "Lively Wallpaper 是一款免费开源的 Windows 动态壁纸引擎。支持视频、GIF、HTML 网页、GLSL 着色器、YouTube 链接等多种壁纸格式，多显示器支持，游戏自动暂停，资源占用低。2023 微软商店应用大奖得主。",
    icon: "apps/lively/icon.webp",
    preview: "apps/lively/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/lively/download/lively_setup_x86_full_v2210.exe", size: "208.0 MB" },
    ],
    install: [
      "双击 lively_setup_x86_full_v2210.exe，按提示完成安装。",
      "若 SmartScreen 提示「已保护你的电脑」，点「更多信息」→「仍要运行」。",
      "首次启动若提示缺少 WebView2 Runtime（用于 HTML/网页壁纸），按提示安装即可。",
    ],
    usage: [
      "启动后内置壁纸库会自动展示——流体模拟、粒子效果、交互式可视化，点一下就上桌面。",
      "也可以把本地视频、GIF、HTML 文件或 YouTube 链接拖进窗口，一秒变成动态壁纸。",
      "支持多显示器：每张屏幕独立壁纸、横跨所有屏幕、或网格布局。",
      "玩游戏或全屏应用时自动暂停壁纸播放，CPU/GPU 占用降为零。",
      "系统托盘图标可随时暂停/恢复，设置里能调播放质量、性能配置和暂停规则。",
    ],
  },
  {
    id: "yt-dlp",
    name: "yt-dlp",
    category: "实用工具",
    date: "2026-10-23",
    tagline: "全能视频下载命令行工具",
    description: "yt-dlp 是一个功能强大的命令行视频下载工具，支持 YouTube、Bilibili、Twitter、TikTok、Vimeo 等数千个网站的视频和音频下载。基于 Python，开源免费，持续更新。",
    icon: "apps/yt-dlp/icon.webp",
    preview: "apps/yt-dlp/preview.webp",
    downloads: [
      { platform: "Windows (x64)",  file: "/dl/apps/yt-dlp/download/yt-dlp.exe",          size: "17.0 MB" },
      { platform: "Windows (ARM64)", file: "/dl/apps/yt-dlp/download/yt-dlp_arm64.exe",   size: "20.2 MB" },
      { platform: "Linux (x64)",    file: "/dl/apps/yt-dlp/download/yt-dlp_linux",          size: "38.6 MB" },
      { platform: "源码包",          file: "/dl/apps/yt-dlp/download/yt-dlp.tar.gz",       size: "5.7 MB" },
    ],
    install: [
      "Windows：下载 .exe 后直接双击或放入 PATH 目录即可命令行使用。",
      "macOS：brew install yt-dlp（推荐），或 pip install yt-dlp。",
      "Linux：包管理器安装（apt/dnf/pacman 搜 yt-dlp），或 pip install yt-dlp。",
    ],
    usage: [
      "最简用法：yt-dlp <视频 URL>",
      "下载指定格式：yt-dlp -f bestvideo+bestaudio <URL>",
      "下载整个播放列表：yt-dlp <播放列表 URL>",
      "仅提取音频：yt-dlp -x --audio-format mp3 <URL>",
      "yt-dlp 是命令行工具，在终端/PowerShell 里运行。",
    ],
  },
  {
    id: "agent-desktop",
    name: "Agent Desktop",
    category: "开发工具",
    date: "2026-11-04",
    tagline: "让 AI Agent 直接操作你的桌面（Rust 原生）",
    description: "Agent Desktop 是 Vercel Labs 开源的 Rust 项目——给 Claude Code / Codex / Cursor / TRAE 等 Agent 一套真正的桌面控制力。不是基于像素识别（容易出错），而是通过操作系统原生的 Accessibility Tree（Windows UI Automation / macOS AXUIElement / Linux AT-SPI）拿到任何应用的真实 UI 结构，精准点击按钮、读取菜单、输入文字、截屏。底层是 Rust 写的桌面代理，Agent 通过 MCP 协议调用，动作可重试、有 ref 稳定引用。+4.2k⭐ 本周爆火，MIT 协议。",
    icon: "apps/agent-desktop/icon.webp",
    preview: "apps/agent-desktop/preview.webp",
    downloads: [
      { platform: "Windows (x64)",      file: "/dl/apps/agent-desktop/download/agent-desktop-v1.1.0-x86_64-pc-windows-msvc.tar.gz", size: "—" },
      { platform: "Windows (ARM64)",    file: "/dl/apps/agent-desktop/download/agent-desktop-v1.1.0-aarch64-pc-windows-msvc.tar.gz", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/agent-desktop/download/agent-desktop-v1.1.0-aarch64-apple-darwin.tar.gz", size: "—" },
      { platform: "macOS (Intel)",      file: "/dl/apps/agent-desktop/download/agent-desktop-v1.1.0-x86_64-apple-darwin.tar.gz", size: "—" },
      { platform: "Linux (x64)",        file: "/dl/apps/agent-desktop/download/agent-desktop-v1.1.0-x86_64-unknown-linux-gnu.tar.gz", size: "—" },
      { platform: "Linux (ARM64)",      file: "/dl/apps/agent-desktop/download/agent-desktop-v1.1.0-aarch64-unknown-linux-gnu.tar.gz", size: "—" },
    ],
    install: [
      "解压 tar.gz，里面有 agent-desktop 可执行文件。",
      "Windows：PowerShell 里 tar -xzf xxx.tar.gz → 双击 agent-desktop.exe 或放入 PATH。",
      "macOS/Linux：tar -xzf → chmod +x agent-desktop → ./agent-desktop。",
      "需要 Rust ≥ 1.77 编译（源码方式），或直接用 release 预编译。",
    ],
    usage: [
      "Agent Desktop 跑在本机，Agent 通过 MCP 协议连接。",
      "让你的代理装上 MCP server 后说：「打开 VS Code，在 settings.json 里加一行配置」→ Agent Desktop 自动完成。",
      "所有动作基于 OS Accessibility API，精准度比纯像素截图高得多。",
    ],
  },
  {
    id: "voicestudio",
    name: "VoiceStudio",
    category: "多媒体",
    date: "2026-11-04",
    tagline: "开源 ElevenLabs 替代——本地语音克隆 + 视频配音",
    description: "VoiceStudio 是开源的全本地语音 AI 工作台——语音克隆（30 秒录音就能克隆任何人的声音）、AI 语音设计（选性别/年龄/语速/情绪从零生成新声音）、视频配音（自动识别画面里谁在说话、替换音轨）、听写转录（646 种语言）、TTS 朗读。完全本地跑，数据不外传，646 种语言支持，+10k⭐ 本周 GitHub 爆火。Electron + Python，跨平台：Windows / macOS / Linux / Android / iOS。AGPL-3.0。",
    icon: "apps/voicestudio/icon.webp",
    preview: "apps/voicestudio/preview.webp",
    downloads: [
      { platform: "Windows (x64)",        file: "/dl/apps/voicestudio/download/VoiceStudio-0.5.7-win-x64.exe", size: "—" },
      { platform: "Windows (ARM64)",      file: "/dl/apps/voicestudio/download/VoiceStudio-0.5.7-win-arm64.exe", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/voicestudio/download/VoiceStudio-0.5.7-mac-arm64.dmg", size: "—" },
      { platform: "macOS (Intel)",        file: "/dl/apps/voicestudio/download/VoiceStudio-0.5.7-mac-x64.dmg", size: "—" },
      { platform: "Linux (AppImage)",     file: "/dl/apps/voicestudio/download/VoiceStudio-0.5.7-linux-x64.AppImage", size: "—" },
    ],
    install: [
      "Windows：下载 .exe 双击安装器，一步步点「下一步」。",
      "macOS：下载 .dmg → 拖进 Applications。首次打开如被 Gatekeeper 拦截，右键 → 打开。",
      "Linux：chmod +x VoiceStudio-xxx.AppImage → 双击运行（AppImage 免安装）。",
      "首次启动需要下载 AI 模型（几百 MB），建议在「设置」里选「最小模型」先跑起来。",
    ],
    usage: [
      "语音克隆：录 30 秒你自己的声音 → AI 学完就能用「你的声音」说任何文本。",
      "视频配音：导入 mp4 → 自动识别画面里说话的人 → 替换成克隆声音的新音轨。",
      "TTS 朗读：输入中文/英文文本 → 选声音 → 导出 mp3。",
      "全部本地处理，录音不上传服务器，隐私 100% 自己掌控。",
    ],
  },
  {
    id: "zed",
    name: "Zed",
    category: "开发工具",
    date: "2026-11-04",
    tagline: "Rust 写的高性能多人协同代码编辑器",
    description: "Zed 是用 Rust 从零重写的下一代代码编辑器，由 Atom 和 Tree-sitter 创始人主导。专为速度打造：多线程利用多核 CPU，直接调用 GPU 渲染，打开超大项目也瞬间流畅。内置 Agent 面板（AI 并行编辑文件、导航代码、跑命令）、实时多人协作（屏幕共享、光标同步）、Vim 模式、LSP 补全、Markdown 预览。跨 macOS / Windows / Linux 三端，完全免费开源（GPL-3.0）。",
    icon: "apps/zed/icon.webp",
    preview: "apps/zed/preview.webp",
    downloads: [
      { platform: "Windows (x64)",         file: "/dl/apps/zed/download/Zed-x86_64.exe",          size: "62 MB" },
      { platform: "Windows (ARM64)",       file: "/dl/apps/zed/download/Zed-aarch64.exe",         size: "55 MB" },
      { platform: "macOS (Intel)",         file: "/dl/apps/zed/download/Zed-x86_64.dmg",          size: "92 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/zed/download/Zed-aarch64.dmg",         size: "84 MB" },
    ],
    install: [
      "Windows：双击 .exe 安装（需要 Windows 10 2004+ 或 Windows 11），或 winget install ZedIndustries.Zed。",
      "macOS：双击 .dmg 把 Zed 拖进「应用程序」，首次打开右键 → 打开（Gatekeeper 提示）。",
      "Linux：curl -f https://zed.dev/install.sh | sh（或 apt install zed / pacman -S zed）。",
    ],
    usage: [
      "首次启动会自动导入 VS Code / JetBrains 的键位习惯（可跳过）。",
      "内置 AI Agent 面板（Cmd+Shift+O / Ctrl+Shift+O），可以并行发多个 agent 任务。",
      "多人协作：右上角 Share Project → 生成分享链接 → 邀请他人实时编辑。",
      "设置里开启 Vim 模式、Relative Line Numbers、Lazy Git 等常见偏好。",
    ],
  },
  {
    id: "craft-anything",
    name: "Craft Anything",
    category: "开发工具",
    date: "2026-11-08",
    tagline: "逆向+创作，看懂任何软件然后自己做",
    description: "Craft Anything 由 storytold（PdfCraft/ArtCraft 作者）开源，Rust 写的桌面工作台。核心想法：给它任意软件（二进制、源码、网页），它先帮你看透内部原理，再引导你做出自己的版本。底层用 LLVM、Ghidra、Tree-sitter 等工具链做静态分析，结合 AI 模型生成可读的解释文档和代码脚手架。适合想学习软件内部原理、或者想复刻某个工具的开发者。v0.5.0 刚发布，20.4k⭐。",
    icon: "apps/craft-anything/icon.webp",
    preview: "apps/craft-anything/preview.webp",
    downloads: [
      { platform: "Windows (x64)",         file: "/dl/apps/craft-anything/download/craft-anything-0.5.0-windows-x64.msi",          size: "57 MB" },
      { platform: "Windows (ARM64)",       file: "/dl/apps/craft-anything/download/craft-anything-0.5.0-windows-arm64.msi",         size: "54 MB" },
      { platform: "macOS (Intel / Apple Silicon)", file: "/dl/apps/craft-anything/download/craft-anything-0.5.0-macos-universal.dmg",  size: "133 MB" },
    ],
    install: [
      "Windows：双击 .msi 安装，安装后开始菜单找 Craft Anything。",
      "macOS：双击 .dmg 把 Craft Anything 拖进「应用程序」。",
    ],
    usage: [
      "首页点「Load Target」导入想研究的二进制或源码目录。",
      "左侧会显示反编译结构，右侧 AI 面板可以问问题、让它生成复刻脚手架。",
      "底层依赖 Ghidra（反汇编）和 Tree-sitter（代码解析），首次启动会自动拉取。",
    ],
  },
  {
    id: "prism",
    name: "Prism",
    category: "实用工具",
    date: "2026-11-09",
    tagline: "分块加速下载管理器，内置 yt-dlp 和 BT",
    description: "Prism 是 FortoGraphy（PrismDL）开源的下载管理器，Rust + Tauri 写的，主打替代 IDM。32 连接分块加速下载，断点续传（进度落盘后校验 ETag/Last-Modified 不拼接损坏文件），内置 yt-dlp 下 YouTube/8K 视频/MP3，内置 BitTorrent + Magnet，浏览器扩展（Chrome/Firefox）一键拦截下载链接，队列定时速度限制，剪贴板监控，sha256 校验。MIT 协议，v1.2.4 刚更新。",
    icon: "apps/prism/icon.webp",
    preview: "apps/prism/preview.webp",
    downloads: [
      { platform: "Windows (x64)",         file: "/dl/apps/prism/download/Prism_1.2.4_x64-setup.exe",   size: "12 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/prism/download/Prism_1.2.4_aarch64.dmg",     size: "17 MB" },
      { platform: "macOS (Intel)",         file: "/dl/apps/prism/download/Prism_1.2.4_x64.dmg",         size: "18 MB" },
    ],
    install: [
      "Windows：双击 .exe 安装，可选注册浏览器扩展（首次启动会提示）。",
      "macOS：双击 .dmg 把 Prism 拖进「应用程序」，首次打开右键 → 打开。",
    ],
    usage: [
      "拖 URL 进窗口或点 + 添加下载任务，支持批量、整站抓取、剪贴板监控。",
      "YouTube 视频：浏览器扩展弹按钮 → 选质量（最高 8K）/MP3 → 自动用内置 yt-dlp 下载。",
      "设置里开启「开机自启 + 后台静默下载」，队列里可以设速度限制和定时。",
    ],
  },
  {
    id: "misterdownloadmanager",
    name: "Mister Download Manager",
    category: "实用工具",
    date: "2026-11-11",
    tagline: "纯 Rust 写的跨平台下载管理器",
    description: "Mister Download Manager 是 anefzaoui 开源的纯 Rust 下载管理器——clean-room 从零写的，不用 Chromium、不用 Electron，打开就是个小窗口。多连接分块加速、断点续传、队列管理、速度限制、BT + Magnet、浏览器扩展（Chrome/Firefox）一键抓链、剪贴板监控、下载完成校验。v0.5.2 昨天刚发，Trending #5，+2.2k⭐。GPL-3.0，跨 Win/Mac/Linux 三平台。",
    icon: "apps/misterdownloadmanager/icon.webp",
    preview: "apps/misterdownloadmanager/preview.webp",
    downloads: [
      { platform: "Windows (x64)",         file: "/dl/apps/misterdownloadmanager/download/MisterDownloadManager-0.5.2-setup.exe", size: "16 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/misterdownloadmanager/download/MisterDownloadManager-0.5.2-macos-arm64-experimental.dmg", size: "15 MB" },
      { platform: "macOS (Intel)",         file: "/dl/apps/misterdownloadmanager/download/MisterDownloadManager-0.5.2-macos-x86_64-experimental.dmg", size: "17 MB" },
    ],
    install: [
      "Windows：双击 MisterDownloadManager-0.5.2-setup.exe 安装。",
      "macOS：双击 .dmg 把 Mister Download Manager 拖进「应用程序」。首次打开如提示 Gatekeeper，右键 → 打开。",
      "浏览器扩展：首次启动会提示装 Chrome / Firefox 扩展，点确认就行。",
    ],
    usage: [
      "主窗口点 + 或拖 URL 进去就能加下载任务，支持批量、队列、速度限制。",
      "浏览器里点下载链接，扩展会自动弹选项拦截到 MDM。",
      "设置里开启剪贴板监控，复制 URL 自动加任务。",
      "BT / Magnet：直接把磁力链接拖进窗口。",
      "断点续传：中断的任务点继续就行，MDM 会校验已下载块的 hash 再续传。",
    ],
  },
  {
    id: "dsh-our-free-model",
    name: "Our Free Model",
    category: "效率办公",
    date: "2026-11-12",
    tagline: "免 API Key 免登录的免费 AI 桌面客户端",
    description: "Our Free Model（dsh-our-free-model）是 Ebony-Vinyl 开源的 AI 桌面客户端——不用登录、不用注册、不用填 API Key，装上就能用 DeepSeek V4.1 Flash、Kimi K3 等前沿模型，完全免费不限量。70k⭐，Trending #4，v2.8.3 刚更新（修复 Claude TUI 交互模式 45 秒互等问题）。JavaScript 写的，跨 Win/Mac 桌面端。",
    icon: "apps/dsh-our-free-model/icon.svg",
    preview: "apps/dsh-our-free-model/preview.svg",
    downloads: [
      { platform: "Windows (x64)",         file: "/dl/apps/dsh-our-free-model/download/Our.Free.Model_2.8.3_x64-setup.exe", size: "25 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/dsh-our-free-model/download/Our.Free.Model_2.8.3_aarch64.dmg", size: "—" },
    ],
    install: [
      "Windows：双击 Our.Free.Model_2.8.3_x64-setup.exe 安装。",
      "macOS：双击 .dmg 把 Our Free Model 拖进「应用程序」。首次打开右键 → 打开。",
      "**无需配置 API Key、无需登录账号——打开即用。**",
    ],
    usage: [
      "打开应用直接和 AI 对话，不需要任何配置。",
      "支持 Claude TUI 交互模式（v2.8.3 刚修复了 45 秒互等 bug）。",
      "内置 DeepSeek V4.1 Flash、Kimi K3 等多个前沿模型，可在设置里切换。",
      "适合日常问答、代码生成、文档写作、翻译等场景。",
    ],
  },
  {
    id: "compresso",
    name: "CompressO",
    category: "多媒体",
    date: "2026-11-16",
    tagline: "FFmpeg 驱动的跨平台视频 / 图片 / 音频压缩神器",
    description: "CompressO（发音像 Espresso）是 codeforreal1 开源的跨平台媒体压缩工具——视频、图片、音频一键压到很小体积，本地离线，零网络请求。Tauri + React 写的，FFmpeg / pngquant / jpegoptim / gifski 做后端，4941⭐，v4.2.0 刚更新（修复 Windows 拖拽图片崩溃）。支持批量压缩、裁剪 / 分割、字幕嵌入、元数据修改、CLI 命令行、MCP Server 供 AI Agent 调用。AGPL-3.0，跨 Win / Mac / Linux。",
    icon: "apps/compresso/icon.webp",
    preview: "apps/compresso/preview.webp",
    downloads: [
      { platform: "Windows (x64)",         file: "/dl/apps/compresso/download/CompressO_4.2.0_x64.exe", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/compresso/download/CompressO_4.2.0_aarch64.dmg", size: "—" },
      { platform: "macOS (Intel)",         file: "/dl/apps/compresso/download/CompressO_4.2.0_x64.dmg", size: "—" },
    ],
    install: [
      "Windows：双击 CompressO_4.2.0_x64.exe 安装。",
      "macOS：双击 .dmg 把 CompressO 拖进「应用程序」。如提示 Gatekeeper，终端执行 xattr -cr /Applications/CompressO.app 即可。",
    ],
    usage: [
      "主窗口拖入视频 / 图片 / 音频文件，选好输出格式和压缩强度，点 Compress 就行。",
      "支持批量压缩、裁剪 / 分割视频、字幕嵌入、元数据修改。",
      "设置里可以开启 CLI 命令行工具，压缩任务也能通过终端命令执行。",
      "内置 MCP Server，Claude 等 AI Agent 可直接调用 compress / list_presets 工具。",
      "完全离线，不发送任何网络请求。",
    ],
  },
  {
    id: "zen-browser",
    name: "Zen Browser",
    category: "网络通信",
    date: "2026-11-18",
    tagline: "Firefox 内核的极简垂直标签浏览器，让专注回归",
    description: "Zen Browser 是社区驱动的开源极简浏览器——基于 Firefox (Gecko) 内核，但去掉了所有干扰：自动隐藏的垂直标签栏、Workspaces 工作区分组（每个工作区独立标签+历史）、Glance 侧栏速览（Ctrl+E 弹出预览面板）、Space 多身份配置（一个浏览器多套登录）、Zen Mods 主题定制（磨砂玻璃 / 动态纹理 / 圆角改直角）。MPL-2.0 协议，Win/Mac/Linux 三平台，当前跟随 Firefox 159，111k+⭐。",
    icon: "apps/zen-browser/icon.webp",
    preview: "apps/zen-browser/preview.webp",
    downloads: [
      { platform: "Windows (x64)",        file: "/dl/apps/zen-browser/download/zen.installer.exe", size: "—" },
      { platform: "Windows (ARM64)",      file: "/dl/apps/zen-browser/download/zen.installer-arm64.exe", size: "—" },
      { platform: "macOS (Universal)",     file: "/dl/apps/zen-browser/download/zen.macos.dmg", size: "—" },
    ],
    install: [
      "Windows：双击 zen.installer.exe 安装，无需管理员权限。",
      "macOS：双击 .dmg 把 Zen Browser 拖进「应用程序」。首次打开如提示 Gatekeeper，右键应用 → 打开即可。",
      "安装后首次启动会引导导入 Chrome / Edge / Firefox 的书签、密码和历史。",
    ],
    usage: [
      "左侧垂直标签栏默认自动隐藏，鼠标移到最左边滑出——省屏幕空间。",
      "Ctrl+Space：打开命令面板，搜标签、历史、书签、工作区。",
      "Ctrl+E：弹出 Glance 侧栏速览面板，快速查看链接预览、翻译、摘要。",
      "Ctrl+Shift+数字键：切换 Workspace 工作区，每个工作区独立一套标签组。",
      "设置 → Zen Mods：改主题纹理（磨砂/颗粒/动态）、圆角大小、标签密度。",
      "内置跟踪保护严格模式 + 总览面板（Ctrl+Shift+D）一键查看本站被拦了多少跟踪器。",
    ],
  },
  {
    id: "oink",
    name: "Oink",
    category: "效率办公",
    date: "2026-11-20",
    tagline: "跨 Mac/PC 共享键鼠、剪贴板、拖拽和音频，像一台电脑一样用",
    description: "Oink 是开源跨设备协同工具——把多台 Mac 和 PC 拼成一张共享桌面：键盘鼠标无缝穿越、剪贴板实时同步、拖拽文件直接传、音频也能跨设备共享。零配置，不用注册账号，同局域网自动发现。Rust 写的，MIT 协议，当前 v0.3.7 刚发布，13.1k+⭐。名字来自「一头猪指挥一群猪」的隐喻。",
    icon: "apps/oink/icon.webp",
    preview: "apps/oink/preview.webp",
    downloads: [
      { platform: "Windows (x64)",        file: "/dl/apps/oink/download/Oink-0.3.7-windows-x64.msi", size: "—" },
      { platform: "macOS (Intel)",         file: "/dl/apps/oink/download/Oink-0.3.7-macos-x64.dmg", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/oink/download/Oink-0.3.7-macos-arm64.dmg", size: "—" },
    ],
    install: [
      "Windows：双击 .msi 安装包，按向导下一步即可。",
      "macOS：双击 .dmg 把 Oink 拖进「应用程序」。如提示 Gatekeeper，右键 → 打开。",
      "所有设备安装同一版本，同局域网下自动互相发现，无需配对。",
    ],
    usage: [
      "两台设备都开 Oink，确认互相出现在列表里。",
      "鼠标移到屏幕边缘，就会飞到另一台设备的屏幕上。",
      "Ctrl+C 在 A 复制，Ctrl+V 在 B 直接粘贴——剪贴板自动同步。",
      "文件拖拽：A 的文件管理器直接拖到 B 的桌面，瞬间传完。",
      "音频共享：一台设备的声音可以从另一台的音响出来。",
      "右键系统托盘图标 → 可以指定某台设备作为主鼠/主键盘。",
    ],
  },
  {
    id: "solomd",
    name: "SoloMD",
    category: "效率办公",
    date: "2026-11-22",
    tagline: "开源 Markdown 编辑器，比 Typora/Obsidian 小 3-7 倍，内置本地 AI 和 MCP Server",
    description: "SoloMD 是极简开源 Markdown 编辑器——纯所见即所得、9 种格式一键导出、5 端加密同步（Mac/Win/Linux/iOS/Android）、Wiki 链接、本地 RAG 语义搜索、20+ AI 服务商接入、内置 16 工具 MCP Server。~14-30MB 安装包，比 Typora 和 Obsidian 小 3-7 倍，MIT 协议，Tauri 2 + Rust + Vue 3 技术栈，v5.3.3 刚发布，1.7k+⭐。",
    icon: "apps/solomd/icon.webp",
    preview: "apps/solomd/preview.webp",
    downloads: [
      { platform: "Windows (x64)",        file: "/dl/apps/solomd/download/SoloMD_5.3.3_x64_en-US.msi", size: "—" },
      { platform: "Windows (ARM64)",      file: "/dl/apps/solomd/download/SoloMD_5.3.3_arm64_en-US.msi", size: "—" },
      { platform: "macOS (Universal)",     file: "/dl/apps/solomd/download/SoloMD_5.3.3_universal.dmg", size: "—" },
    ],
    install: [
      "Windows：双击 .msi 安装包，按向导下一步即可。",
      "macOS：双击 .dmg 把 SoloMD 拖进「应用程序」。如提示 Gatekeeper，右键 → 打开。",
      "无需注册账号，启动即开即用。",
    ],
    usage: [
      "纯 WYSIWYG：所见即所得，选中文字后右侧浮出格式工具条。",
      "Live / Source / Split / Preview：四种模式一键切换。",
      "导出 PDF/Word/EPUB/HTML/LaTeX：内置 9 种格式，无需 Pandoc。",
      "Vault 加密同步：跨 Mac/Win/Linux/iOS/Android 五端加密同步。",
      "本地 AI：自动发现 Ollama / LM Studio / vLLM 本地模型。",
      "MCP Server：16 工具让 AI Agent 直接操作 Markdown 文件。",
    ],
  },
  {
    id: "yaak",
    name: "Yaak",
    category: "开发工具",
    date: "2026-12-01",
    tagline: "Insomnia 原作者做的 Postman 开源替代：REST/GraphQL/gRPC/WebSocket 一把梭",
    description: "Yaak 是 Insomnia 原作者 Gregory Schier 用 Rust + Tauri + React 重写的桌面 API 客户端——一套搞定 REST、GraphQL、gRPC、WebSocket、SSE 五种协议。可直接导入 Postman / Insomnia / Bruno / OpenAPI / Swagger / curl，零迁移成本。离线优先：所有请求、密钥、Token 存本地系统钥匙串，零遥测、零账号。MIT 协议开源，16.4k⭐，GitHub Trending 本月第一。内置 Git 协作、加密 secrets、模板函数插件、CLI 和 MCP Server（让 AI Agent 也能调你的 API）。",
    icon: "apps/yaak/icon.webp",
    preview: "apps/yaak/preview.webp",
    downloads: [
      { platform: "Windows (x64)",     file: "/dl/apps/yaak/download/Yaak_2026.9.1_x64-setup.exe",   size: "—" },
      { platform: "Windows (ARM64)",   file: "/dl/apps/yaak/download/Yaak_2026.9.1_arm64-setup.exe", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/yaak/download/Yaak_2026.9.1_aarch64.dmg", size: "—" },
      { platform: "macOS (Intel)",     file: "/dl/apps/yaak/download/Yaak_2026.9.1_x64.dmg",         size: "—" },
    ],
    install: [
      "Windows：双击 Yaak_2026.9.1_x64-setup.exe 安装。",
      "macOS：双击 .dmg 把 Yaak 拖进「应用程序」。首次打开如被 Gatekeeper 拦截，右键 → 打开。",
      "Linux：用 AppImage（官网下载）或 apt / pacman / dnf 包管理器。",
      "brew 党：brew install --cask yaak（macOS 最快）。",
    ],
    usage: [
      "无需注册账号，打开就能创建 Workspace 和 Request。",
      "支持 REST、GraphQL、gRPC、WebSocket、SSE 五种协议，不用在多工具间切。",
      "导入旧项目：File → Import，选 Postman / Insomnia / OpenAPI / curl 文件一键搬过来。",
      "环境变量 + 密钥加密存系统钥匙串，切换环境一键搞定。",
      "Git 协作：请求、文件夹、环境都存成 YAML，跟代码一起 commit review。",
      "AI 也能调 API：CLI 和 MCP Server 插件让 Claude Code / Cursor 直接用你的 Yaak 请求。",
    ],
  },
  {
    id: "openclaw",
    name: "OpenClaw",
    category: "开发工具",
    date: "2026-11-24",
    tagline: "开源个人 AI Agent：管邮箱、发邮件、值机，从 WhatsApp/Telegram 就能控制",
    description: "OpenClaw 是爆火的开源个人 AI Agent 框架——让 AI 帮你管邮箱、发邮件、管理日历、航班值机，所有操作从 WhatsApp、Telegram 或任何聊天 App 就能触发。OpenClaw 6 个月从零做到 3300+ 参会者的社区，GitHub fastest growing project，非盈利 501(c)(3) 基金会托管。桌面端支持 Win/Mac/Linux，也有 npm one-liner 安装。数据完全自己掌控，无订阅、无 hosted tier、无 token 限制。",
    icon: "apps/openclaw/icon.webp",
    preview: "apps/openclaw/preview.webp",
    downloads: [
      { platform: "Windows (x64)",     file: "/dl/apps/openclaw/download/OpenClawCompanion-Setup-x64.exe", size: "—" },
      { platform: "Windows (ARM64)",   file: "/dl/apps/openclaw/download/OpenClawCompanion-Setup-arm64.exe", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/openclaw/download/OpenClaw-2026.11.6-arm64.dmg", size: "—" },
      { platform: "macOS (Intel)",     file: "/dl/apps/openclaw/download/OpenClaw-2026.11.6-x86_64.dmg", size: "—" },
    ],
    install: [
      "Windows：双击 OpenClawCompanion-Setup-x64.exe 安装。",
      "macOS：双击 .dmg 把 OpenClaw 拖进「应用程序」。",
      "或一行命令：npm i -g openclaw && openclaw onboard（跨平台通用）。",
      "首次启动 openclaw onboard 引导配置，选择要连接的聊天 App（WhatsApp / Telegram）。",
    ],
    usage: [
      "从 WhatsApp / Telegram 给 OpenClaw 发消息就能触发任务：查邮箱、发邮件、日历、值机。",
      "数据完全本地，不经过任何第三方服务器。",
      "支持自己装插件扩展能力，或用社区插件库。",
    ],
  },
  {
    id: "aerospace",
    name: "AeroSpace",
    category: "桌面美化",
    date: "2026-12-06",
    tagline: "macOS 上的 i3 平铺窗口管理器，纯 Swift 写",
    description: "AeroSpace 把 i3 式的平铺窗口管理带到 macOS——tree 布局模型，workspace 切换不卡顿，多显示器完美支持，纯文本配置 dotfiles 友好。Swift 原生开发，不用关 SIP，CLI 全套（manpage + shell completion）。6k+ GitHub Stars，每天上榜 GitHub Trending。macOS 用户要窗口管理效率，这是目前最接近 i3 体验的方案。",
    icon: "apps/aerospace/icon.webp",
    preview: "apps/aerospace/preview.webp",
    downloads: [
      { platform: "macOS (Apple Silicon / Intel, zip)", file: "/dl/apps/aerospace/download/AeroSpace-v0.21.3-Beta.zip", size: "7.6 MB" },
    ],
    install: [
      "下载 AeroSpace-v0.21.3-Beta.zip，解压后把 AeroSpace.app 拖进「应用程序」。",
      "首次启动授予「辅助功能」和「屏幕录制」权限（macOS 窗口管理器刚需）。",
      "或 Homebrew：brew install --cask nikitabobko/tap/aerospace（自动更新）。",
    ],
    usage: [
      "Alt + Shift + 方向键：在 tree 里移动当前窗口。",
      "Alt + Shift + R：按某种布局（horizontal/vertical/tabs）重新排列。",
      "Alt + Shift + [1-9]：切换 workspace。",
      "配置文件：~/.config/aerospace/aerospace.toml，跟 i3 的 config 味道完全一样。",
      "Alt + Shift + ; 然后按字母：运行任意 AeroSpace 命令。",
    ],
  },
  {
    id: "apkstart",
    name: "ApkStart",
    category: "系统工具",
    date: "2026-12-07",
    tagline: "Windows 上双击 APK 直接装，像原生 App 跑",
    description: "ApkStart 让 Windows 上的 Android 应用像原生程序一样工作——双击 APK 直接安装，生成桌面/开始菜单快捷方式（用原始 Android 图标），每个 App 独立可调整窗口，自动横竖屏切换。内置 QEMU Android 运行时，按需启动、空闲自动关闭。共享文件夹双向同步，平板布局、自动更新、安装恢复工具全有。纯 Windows 体验，不需要管模拟器命令行。",
    icon: "apps/apkstart/icon.webp?v=2",
    preview: "apps/apkstart/preview.webp",
    downloads: [
      { platform: "Windows (x64) 安装包", file: "/dl/apps/apkstart/download/ApkStart-0.6.6-Setup.exe", size: "—" },
      { platform: "Windows (x64) 便携版", file: "/dl/apps/apkstart/download/ApkStart-v0.6.6-win64-portable.zip", size: "—" },
    ],
    install: [
      "下载 ApkStart-0.6.6-Setup.exe 双击安装，或 ApkStart-v0.6.6-win64-portable.zip 解压即运行。",
      "首次启动会自动下载 Android 运行时（首次约 1.4GB），之后按需启动。",
      "设置 → 关联 APK：让资源管理器里双击 APK 自动打开 ApkStart。",
    ],
    usage: [
      "资源管理器里双击任意 .apk → 自动弹出安装界面。",
      "安装完桌面会有快捷方式，图标是 App 自己的图标。",
      "窗口可以调大小、最大化、全屏，自动横竖屏。",
      "设置 → 共享文件夹：Android 里能直接访问 Windows 的 D:\ 等目录。",
    ],
  },
  {
    id: "pavise",
    name: "Pavise",
    category: "游戏",
    date: "2026-12-07",
    tagline: "让 Windows 游戏不掉帧的后台资源管理器",
    description: "Pavise 是开源 Windows 游戏资源管理器——打游戏时把浏览器/启动器等后台进程的 CPU 优先级调低，把游戏的渲染线程单独照顾，游戏想跑几个核就让它独占，GPU 调度、输入延迟、电源策略全部按游戏定制。退出游戏自动恢复一切。零注入、零遥测、GPL-3.0。中文文档齐全，官网 pavise.club。",
    icon: "apps/pavise/icon.webp",
    preview: "apps/pavise/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/pavise/download/Pavise.exe", size: "—" },
      { platform: "Windows (x64) 便携版", file: "/dl/apps/pavise/download/Pavise-3.3.2.0.zip", size: "—" },
    ],
    install: [
      "下载 Pavise.exe 直接运行（绿色免装，首次会请求管理员权限）。",
      "或 Pavise-3.3.2.0.zip 解压后把 Pavise.exe 放任意目录。",
      "首次启动在「游戏库」里点「添加游戏」选游戏本体（不是启动器）。",
    ],
    usage: [
      "「智能」模式：经常切出去聊天的选这个。",
      "「竞技」模式：一直全屏打的选这个，后台压得更狠。",
      "「白名单」里加 Discord/OBS/YY 这些要保持流畅的软件。",
      "启动 Pavise 守护 → 然后启动游戏，Pavise 自动接管。",
    ],
  },
  {
    id: "deepseekbot",
    name: "DeepSeek Bot",
    category: "效率办公",
    date: "2026-12-07",
    tagline: "开源 Grok Bot 替代，一组 AI Bot 帮你写代码做研究",
    description: "DeepSeek Bot（前 Tobs）是 DeepSeek Harness 的开源插件——创建多个 AI Bot，每个有自己的身份、人设和记忆，在群聊里 @ 谁谁回答，给任务谁去做。Slack/Discord/Lark/QQ/WeChat 全平台接入，Bot 记住你的偏好和项目上下文，会定时执行任务，会自己打开浏览器操作。MIT 协议，9.7k Stars。",
    icon: "apps/deepseekbot/icon.svg",
    preview: "apps/deepseekbot/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/deepseekbot/download/DS-Bot-win-x64.exe", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/deepseekbot/download/DS-Bot-mac-arm64.zip", size: "—" },
      { platform: "macOS (Intel)", file: "/dl/apps/deepseekbot/download/DS-Bot-mac-x64.zip", size: "—" },
      { platform: "Linux", file: "/dl/apps/deepseekbot/download/DS-Bot-linux-x86_64.AppImage", size: "—" },
    ],
    install: [
      "前置：装好 DeepSeek Harness（桌面版或 Web 版）。",
      "桌面版：Plugins → Add Plugin → 包名填 ds-bot → Install & Enable。",
      "Web 版：Node 22.19+ + pnpm，按 README 启动。",
      "Docker 部署：仓库有 docker-compose.yml。",
    ],
    usage: [
      "「@Chief 帮我创建一个研究员 Bot」→ 自动配置。",
      "群聊里 @ 三个 Bot 各自回答，Nova 读完前两个再补充。",
      "Bot 会自己打开浏览器搜资料、写代码、提交 PR。",
      "Usage 页面看每个 Bot 的 token 消耗。",
    ],
  },
  {
    id: "piik",
    name: "Piik",
    category: "网络通信",
    date: "2026-12-07",
    tagline: "P2P 屏幕共享，朋友开浏览器就能看，不用装东西",
    description: "Piik 是免费开源的 P2P 屏幕共享——你共享屏幕/窗口/浏览器标签/摄像头，朋友打开邀请链接在桌面或手机浏览器里就能看，不用注册不用装 App。最多 20 人同时观看，支持语音聊天、文字弹幕、表情互动。P2P 直连优先，可自托管 SFU 做中继 fallback。TypeScript 写，MIT 协议，1.5k Stars。",
    icon: "apps/piik/icon.webp",
    preview: "apps/piik/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/piik/download/piik-app-windows-amd64.zip", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/piik/download/piik-app-darwin-arm64.zip", size: "—" },
      { platform: "macOS (Intel)", file: "/dl/apps/piik/download/piik-app-darwin-amd64.zip", size: "—" },
      { platform: "Linux (x64)", file: "/dl/apps/piik/download/piik-app-linux-amd64.zip", size: "—" },
    ],
    install: [
      "下载对应平台的 piik-app-xxx.zip，解压运行。",
      "或自托管：把 piik-runtime.tar.gz 丢到 Linux x64 服务器，跑起来就是完整的 Server（Web UI + SFU）。",
    ],
    usage: [
      "打开 Piik App → Public invite → Open Piik → 创建房间。",
      "选共享内容：整个屏幕 / 某窗口 / 浏览器标签 / 摄像头。",
      "把邀请链接发给朋友，他们浏览器里打开就能看。",
      "语音默认关闭，要说话手动开麦。",
    ],
  },
  {
    id: "openworker",
    name: "OpenWorker",
    category: "效率办公",
    date: "2026-12-08",
    tagline: "吴恩达开源的 AI 同事桌面应用，跑在你自己的电脑上",
    description: "OpenWorker 是吴恩达（Andrew Ng）团队开源的 AI coworker 桌面应用——给它一句话需求，它去查资料、整理文件夹、审 PR、写报告，全程跑在你自己电脑上。支持云端模型（OpenAI/Claude/Gemini）和本地模型（Ollama/LM Studio/llama.cpp），你能精确控制它能访问哪些工具、哪些操作需要你点头。命令可选在 NVIDIA OpenShell 沙箱里跑，安全有保障。Windows 10/11 和 macOS 12+ 都有原生客户端，Tauri 写的、自动更新、Apple 签名 notarized。",
    icon: "apps/openworker/icon.webp",
    preview: "apps/openworker/preview.webp",
    downloads: [
      { platform: "Windows", file: "/dl/apps/openworker/download/OpenWorker-windows-setup.exe", size: "—" },
      { platform: "Windows MSI", file: "/dl/apps/openworker/download/OpenWorker-windows.msi", size: "—" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/openworker/download/OpenWorker-macos-arm64.dmg", size: "—" },
      { platform: "macOS (Intel)", file: "/dl/apps/openworker/download/OpenWorker-macos-x64.dmg", size: "—" },
    ],
    install: [
      "Windows：下载 setup.exe 双击安装，或 MSI 包部署到企业。",
      "macOS：下载 .dmg 拖到 Applications，首次打开需右键 → 打开（已签名 notarized）。",
      "首次启动 → Settings → Models：选云端模型（填 API Key）或本地模型（连 Ollama/LM Studio）。",
    ],
    usage: [
      "对话框直接说「帮我把这周的会议记录整理成 PDF」→ 它去文件夹找文件、总结、生成。",
      "「审一下 my-project 仓库最新的 PR」→ 它连 GitHub、读代码、写评审意见。",
      "工具权限在 Settings → Permissions 精确控制，敏感操作它会先问你。",
      "支持 Slack/GitHub/Notion/Google Drive 等连接器，跨工具调度。",
    ],
  },
  {
    id: "path-of-building-poe2",
    name: "Path of Building 2",
    category: "游戏",
    date: "2026-12-13",
    tagline: "流放之路 2 离线配装规划器，伤害防御全算清",
    description: "Path of Building 2 是流放之路 2（Path of Exile 2）社区维护的离线配装规划器。把技能、装备、天赋树全部放进一个界面里算：DPS、持续伤害、生命/魔力/护盾总量、光环与增益、怪物抗性都能一起算，还能看到每一点天赋点对你的具体影响。支持从游戏里复制装备直接粘贴、导入官网和 PoEPlanner 的天赋树链接、搜索交易站找提升最大的那件装备，也能生成分享码把 build 发给别人。纯本地运行，不联网也能用，自带自动更新。",
    icon: "apps/path-of-building-poe2/icon.webp",
    preview: "apps/path-of-building-poe2/preview.webp",
    downloads: [
      { platform: "Windows", file: "/dl/apps/path-of-building-poe2/download/PathOfBuildingCommunity-PoE2-Setup.exe", size: "356 MB" },
      { platform: "Windows 便携版", file: "/dl/apps/path-of-building-poe2/download/PathOfBuildingCommunity-PoE2-Portable.zip", size: "—" },
    ],
    install: [
      "Windows：下载 Setup.exe 双击安装，或下 Portable.zip 解压后直接运行。",
      "首次打开会自动检测游戏路径，装好后可在设置里开启自动更新。",
      "这是离线规划工具，不修改游戏文件，也不影响账号。",
    ],
    usage: [
      "天赋树：点节点规划路线，侧边栏实时显示这一点带来的属性变化。",
      "物品：在游戏里 Ctrl+C 复制装备，直接粘进 PoB 就能算收益。",
      "技能：把主动技能和辅助宝石连起来，逐组对比哪套伤害更高。",
      "规划好之后生成分享码，发给朋友或贴到社区求建议。",
    ],
  },
  {
    id: "githalo",
    name: "GitHalo",
    category: "开发工具",
    date: "2026-12-13",
    tagline: "Rust + GPUI 写的原生 Git 客户端，多仓库同步看板",
    description: "GitHalo 是用 Rust 和 GPUI 写的原生桌面 Git 客户端，专治「同时维护一堆仓库」这件事。它有多仓库分组同步看板，能异步扫描并发现嵌套的子仓库，支持拖拽导入项目、交互式 rebase、三方合并冲突解决、并排词级 diff、shelf 暂存和 git worktree 管理。因为不是 JVM 也不是 Electron，内存占用小很多，几万行的 diff 打开也不卡。macOS 提供官方签名并通过 Apple 公证的 DMG（Apple Silicon 和 Intel 都有），Windows 有 x64 原生安装包，Ubuntu 也有 deb。",
    icon: "apps/githalo/icon.webp",
    preview: "apps/githalo/preview.webp",
    downloads: [
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/githalo/download/GitHalo-0.9.19-macos-arm64.dmg", size: "—" },
      { platform: "macOS (Intel)", file: "/dl/apps/githalo/download/GitHalo-0.9.19-macos-x86_64.dmg", size: "—" },
      { platform: "Windows", file: "/dl/apps/githalo/download/GitHalo-0.9.19-windows-x86_64-setup.exe", size: "—" },
    ],
    install: [
      "macOS：下载对应芯片的 .dmg，拖进 Applications 即可（已签名、已公证）。",
      "Windows：下载 setup.exe 双击安装，支持应用内 SHA-256 校验更新。",
      "首次打开把项目文件夹拖进窗口，或点导入选择本地仓库。",
    ],
    usage: [
      "多仓库看板：一屏看到所有仓库的分支、领先/落后提交数和待推送状态。",
      "支持一次勾选多个仓库批量 fetch / pull / push，microservice 拆分项目很省事。",
      "冲突用三方合并界面解决，diff 支持并排词级对比。",
      "需要临时切分支又不想动工作区时，直接用 worktree 管理。",
    ],
  },
  {
    id: "localsend",
    name: "LocalSend",
    category: "网络通信",
    date: "2026-12-20",
    tagline: "开源版 AirDrop，不联网也能跨设备互传文件",
    description: "LocalSend 是免费开源的隔空投送（AirDrop）替代品——同一个局域网里的手机、电脑、平板之间直接互传文件、文字和文件夹，不用注册账号，不经过云端服务器，断网也能用。Windows / macOS / Linux / Android / iOS 全平台覆盖，传输走 HTTPS 加密，设备之间自动发现，也能手动输入 IP 直连。Flutter 写的，Apache-2.0 协议，10 万+ Stars。",
    icon: "apps/localsend/icon.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/localsend/download/LocalSend-1.19.1-windows-x86-64.exe", size: "19 MB" },
      { platform: "Windows 便携版", file: "/dl/apps/localsend/download/LocalSend-1.19.1-windows-x86-64.zip", size: "24.9 MB" },
      { platform: "macOS (Universal)", file: "/dl/apps/localsend/download/LocalSend-1.19.1.dmg", size: "50.5 MB" },
    ],
    install: [
      "Windows：下载 exe 双击安装，或下载便携版 zip 解压后运行。",
      "macOS：打开 dmg，把 LocalSend 拖进 Applications。",
      "手机端在应用商店搜索 LocalSend 安装（同名开源版）。",
      "首次打开如遇防火墙弹窗，请允许局域网访问，否则设备互相发现不了。",
    ],
    usage: [
      "两台设备连到同一个 Wi-Fi / 局域网，打开 LocalSend 会自动发现彼此。",
      "选好文件或文字点「发送」，在对方设备上点「接受」就开始传输。",
      "没发现设备时：在发送页手动输入对方设备显示的 IP 地址直连。",
      "传输记录里可以随时重发，也能临时改设备名方便对方辨认。",
    ],
  },
  {
    id: "umi-ocr",
    name: "Umi-OCR",
    category: "效率办公",
    date: "2026-12-20",
    tagline: "免费离线 OCR：截图识字、批量图片、PDF 都能识别",
    description: "Umi-OCR 是免费开源的离线文字识别软件——截屏识字、批量导入图片、PDF 文档识别一条龙，还能排除水印 / 页眉页脚、扫描或生成二维码。内置多国语言识别库，不需要联网也不上传图片，全部在本机离线跑完。界面基于 Qt 写得很轻量，MIT 协议，约 5 万 Stars。",
    icon: "apps/umi-ocr/icon.webp",
    preview: "apps/umi-ocr/preview.webp",
    downloads: [
      { platform: "Windows（Paddle 引擎版）", file: "/dl/apps/umi-ocr/download/Umi-OCR_Paddle_v2.1.5.7z.exe", size: "128.1 MB" },
      { platform: "Windows（Rapid 引擎版）", file: "/dl/apps/umi-ocr/download/Umi-OCR_Rapid_v2.1.5.7z.exe", size: "98.6 MB" },
    ],
    install: [
      "下载 .7z.exe 后双击运行，选一个目录解压即完成安装（绿色自解压，无安装器）。",
      "Paddle 版识别更准、体积稍大；Rapid 版体积小、启动和识别更快，按需选择。",
      "解压后运行 Umi-OCR.exe 即可，首次打开会按需初始化语言库。",
    ],
    usage: [
      "截图 OCR：点截图识别或按快捷键框选屏幕区域，文字立刻出现在右侧面板。",
      "批量图片 / PDF：拖入多张图片或 PDF，选好输出格式后一键识别全部页面。",
      "识别前可在「全局设置」切换语言库，或用忽略区域排除水印和页眉页脚。",
      "识别结果支持复制、导出 TXT / Markdown / Excel，也能扫描或生成二维码。",
    ],
  },
  {
    id: "koodo-reader",
    name: "Koodo Reader",
    category: "实用工具",
    date: "2026-12-20",
    tagline: "现代开源电子书阅读器，全平台 + 云盘同步备份",
    description: "Koodo Reader 是一款免费开源的现代电子书管理与阅读器——支持 EPUB、PDF、MOBI、AZW3、TXT、FB2、漫画 CBR / CBZ 等十几种格式，内置高亮笔记、书签、全文翻译、听书朗读、单页 / 双页模式和多种主题。书架可分类管理，阅读进度与笔记支持通过 Google Drive、Dropbox、OneDrive、WebDAV 等云盘同步备份。Windows / macOS / Linux / Android / iOS / 网页版全平台覆盖，AGPL-3.0 协议，2.9 万+ Stars。",
    icon: "apps/koodo-reader/icon.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/koodo-reader/download/Koodo-Reader-2.4.9-x64.exe", size: "113 MB" },
      { platform: "Windows 便携版", file: "/dl/apps/koodo-reader/download/Koodo-Reader-2.4.9-x64-Portable.exe", size: "112.6 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/koodo-reader/download/Koodo-Reader-2.4.9-arm64.dmg", size: "144.6 MB" },
      { platform: "macOS (Intel)", file: "/dl/apps/koodo-reader/download/Koodo-Reader-2.4.9-x64.dmg", size: "151.4 MB" },
    ],
    install: [
      "Windows：下载安装版双击安装，或下载便携版直接运行。",
      "macOS：打开 dmg，把 Koodo Reader 拖进 Applications（按芯片选 arm64 或 x64）。",
    ],
    usage: [
      "把本地电子书拖进书架，或点导入选择整个文件夹。",
      "阅读时选中文字可高亮、记笔记、翻译，设置里可切换单页 / 双页和主题。",
      "在设置 → 同步里绑定云盘，就能把书籍、进度和笔记备份到云端。",
    ],
  },
  {
    id: "flow-launcher",
    name: "Flow Launcher",
    category: "效率办公",
    date: "2026-12-20",
    tagline: "Windows 快速启动器：Alt+Space 搜文件、开程序、算数",
    description: "Flow Launcher 是免费开源、社区活跃的 Windows 启动器——按 Alt+Space 呼出搜索框，秒开程序、搜索文件和文件夹（可接入 Everything 索引）、做计算、查词典、翻译、执行命令，还能用社区插件扩展出剪贴板历史、浏览器书签、待办、天气等能力。WPF / C# 原生开发，内存占用低、响应快，主题可自定义，MIT 协议，1.6 万+ Stars。",
    icon: "apps/flow-launcher/icon.webp",
    downloads: [
      { platform: "Windows（安装版）", file: "/dl/apps/flow-launcher/download/Flow-Launcher-Setup.exe", size: "97.1 MB" },
      { platform: "Windows（便携版）", file: "/dl/apps/flow-launcher/download/Flow-Launcher-Portable.zip", size: "196.5 MB" },
    ],
    install: [
      "下载 Setup.exe 双击安装，或下载 Portable.zip 解压后运行 Flow.Launcher.exe。",
      "首次启动会引导设置热键和语言，并询问是否开机自启。",
      "建议在设置里开启 Everything 索引（需本机已装 Everything）以加速文件搜索。",
    ],
    usage: [
      "按 Alt+Space 呼出搜索框，输入程序名 / 文件名后回车即可打开。",
      "直接输入算式、单位换算或关键词，会显示计算、词典、翻译等即时结果。",
      "在插件商店里一键安装社区插件，按插件提示的前缀关键词调用对应功能。",
      "设置里可以改热键、换主题，并按需调整各插件的排序与开关。",
    ],
  },
  {
    id: "tailremote",
    name: "TailRemote",
    category: "网络通信",
    date: "2026-12-21",
    tagline: "0.5MB 原生远程桌面，浏览器直连，P2P WebRTC 最高 120fps",
    description: "TailRemote 是 Lewis Orton 开源的超轻远程桌面——整个 Windows/macOS 主机端只有 0.5MB。通过 Tailscale 或局域网建立 WebRTC P2P 连接，硬件编码 HEVC 最高 120fps、输入延迟 10ms。Viewer 端不需要装任何 App，打开任意浏览器里的邀请链接就能看。benchmark 实测横跨 9500km、240ms RTT 的国际链路下仍稳定 53fps，完胜 TeamViewer/AnyDesk/Chrome Remote Desktop。零账号、零中继服务器、端到端加密（TLS + DTLS-SRTP）。原生 Win32/AppKit/C++ 实现，不依赖 Electron/Chromium。",
    icon: "apps/tailremote/icon.webp",
    preview: "apps/tailremote/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/tailremote/download/TailRemote-2.3.2-windows-x64-setup.exe", size: "0.5 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/tailremote/download/TailRemote-arm64.dmg", size: "0.5 MB" },
      { platform: "Linux (x64, Omarchy)", file: "/dl/apps/tailremote/download/tailremote-x86_64.pkg.tar.zst", size: "—" },
    ],
    install: [
      "前置：装 Tailscale（免费 Personal 计划最多 100 设备），同账号登录主机和观看端。",
      "主机端：Windows 双击 setup.exe 安装；macOS 拖 .dmg 进 Applications，首次授予屏幕录制和辅助功能权限。",
      "打开 Tailscale Admin Console → DNS → 开启 MagicDNS + HTTPS。",
      "同局域网免 Tailscale 也能用：tailremote direct on 开启直连模式，浏览器输 http://<主机IP>:7444 即可。",
    ],
    usage: [
      "桌面端打开后自动显示 HTTPS URL 和 QR Code，手机/iPad 扫码浏览器直接打开。",
      "tailremote status：CLI 一键查看版本、分辨率、延迟、直连 vs DERP 中继。",
      "tailremote display add --width 1920 --height 1080 --hidpi：macOS 原生虚拟显示器，Windows 一键安装开源 VDD。",
      "Settings → Remote Unlock：支持远程唤醒睡眠、通过锁屏和 UAC 提升。",
    ],
  },
  {
    id: "rscode",
    name: "RSCode",
    category: "开发工具",
    date: "2026-12-21",
    tagline: "Rust 原生重写 VS Code，2.46s 启动，240MB 内存，兼容 VS Code 生态",
    description: "RSCode 是 rokartur 用 Rust + GPUI 从零重写的 VS Code——1:1 兼容 VS Code 1.151.0 的界面、快捷键、命令面板、主题和扩展 API。冷启动 2.46 秒（原版 6.2 秒），Peak 内存 240MB（原版 580MB），大文件打开瞬间响应。macOS 已签名并通过 Apple 公证，Windows Authenticode 签名，每月 27k+ 下载，8.8k+ GitHub Stars（过去 7 天涨了 3.9k）。MIT 协议，跨 Win/macOS/Linux 三平台，已有 659/683 个 VS Code 功能点完成实现。",
    icon: "apps/rscode/icon.webp",
    preview: "apps/rscode/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/rscode/download/RSCodeUserSetup-x64-1.151.0.4.exe", size: "105 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/rscode/download/RSCode-1.151.0.4-darwin-arm64.dmg", size: "—" },
      { platform: "macOS (Intel)", file: "/dl/apps/rscode/download/RSCode-1.151.0.4-darwin-x64.dmg", size: "—" },
      { platform: "Linux (x64, AppImage)", file: "/dl/apps/rscode/download/RSCode-1.151.0.4-linux-x64.AppImage", size: "—" },
    ],
    install: [
      "Windows：双击 RSCodeUserSetup-x64-xxx.exe，自动加入 PATH 和自更新。SmartScreen 首次启动会提示，右键 → 属性 → 解锁即可。",
      "macOS：拖 .dmg 进 Applications，已签名公证，无 Gatekeeper 问题。",
      "Linux：chmod +x AppImage 后直接运行；或 apt install ./xxx.deb / flatpak / snap。",
      "Homebrew 用户：brew install --cask rscode（macOS 最快）。",
    ],
    usage: [
      "首次启动自动导入 VS Code 的 settings.json、快捷键和扩展列表。",
      "命令面板 (Ctrl/Cmd+Shift+P) 完全兼容 VS Code。",
      "Ctrl/Cmd+Shift+O 内置 AI Agent 面板，多线程并行编辑。",
      "插件兼容 VSIX，直接装 VS Code 扩展商店的大部分插件。",
      "设置里可以导入 VS Code 主题、字体和工作区布局。",
    ],
  },
  {
    id: "anarlog",
    name: "Anarlog",
    category: "效率办公",
    date: "2026-12-22",
    tagline: "本地优先的开源 AI 会议笔记，不派机器人进会，数据存本机 SQLite",
    description: "Anarlog 是 fastrepl 开源的本地优先 AI 会议笔记应用，Granola 的开源替代（MIT 协议，12.8k+ GitHub Stars，Rust + GPUI 原生客户端）。它不往你的会议里派机器人——直接采集设备音频，在 Apple Silicon Mac 上可实时本地转录，Windows/Linux/Apple Silicon 也支持内置 Whisper 批量本地转录；笔记、转录和录音全部保存在本地 SQLite 和本地文件里，随时导出 Markdown。支持自带 API Key（BYOK）或连接 Ollama / LM Studio 等 OpenAI 兼容本地模型，不开账号也能本地录音和记笔记。月会纪要、待办自动生成，Windows / macOS / Linux 全平台。",
    icon: "apps/anarlog/icon.webp",
    preview: "apps/anarlog/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/anarlog/download/anarlog-windows-x86_64-setup.exe", size: "108 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/anarlog/download/anarlog-macos-aarch64.dmg", size: "180 MB" },
      { platform: "macOS (Intel)", file: "/dl/apps/anarlog/download/anarlog-macos-x86_64.dmg", size: "148 MB" },
      { platform: "Linux (x64, AppImage)", file: "/dl/apps/anarlog/download/anarlog-linux-x86_64.AppImage", size: "288 MB" },
    ],
    install: [
      "macOS 15+：下载对应架构的 .dmg 拖进 Applications（或 brew install --cask anarlog）。",
      "Windows x64：双击 anarlog-windows-x86_64-setup.exe 安装（Beta）。",
      "Linux：下载 AppImage 后 chmod +x 直接运行，或用 .deb 安装。",
      "首次打开选好转录模型：可填自己的 API Key，或连接 Ollama / LM Studio 本地模型。",
    ],
    usage: [
      "点录音开始，Anarlog 直接采集设备音频，会议参与者列表里不会出现任何机器人。",
      "开会时实时看 Transcript，结束后自动生成 Summary 和待办事项。",
      "所有笔记、转录存在本地 SQLite，录音是本地文件，随时导出 Markdown。",
      "Settings → Sync 可以关闭 CloudSync；完全离线也能录音和记笔记。",
    ],
  },
  {
    id: "jcode",
    name: "jcode",
    category: "开发工具",
    date: "2026-12-22",
    tagline: "Rust 写的超快编程 Agent，一个后台进程并行跑多个会话",
    description: "jcode 是 1jehuang 用 Rust 写的高性能编程 Agent（MIT 协议，23.5k+ GitHub Stars，YC S26）。它用一个共享后台进程并行跑多个 Agent 会话：每个额外会话只多占约 0.67 MiB 内存，10 个无头会话总共才 62 MiB；首次输入响应 19ms，比 Claude Code 快 183 倍（作者实测）。原生终端 TUI，支持图片/LaTeX/视频输入（可丢一段视频让它分析画面变化）、会话恢复、多模型/多账号切换、后台任务排队。一条命令安装，Windows / macOS / Linux 全平台都有二进制。",
    icon: "apps/jcode/icon.webp",
    preview: "apps/jcode/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/jcode/download/jcode-windows-x86_64.exe", size: "165 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/jcode/download/jcode-macos-aarch64.tar.gz", size: "62 MB" },
      { platform: "macOS (Intel)", file: "/dl/apps/jcode/download/jcode-macos-x86_64.tar.gz", size: "67 MB" },
      { platform: "Linux (x64)", file: "/dl/apps/jcode/download/jcode-linux-x86_64.tar.gz", size: "64 MB" },
    ],
    install: [
      "Windows：下载 jcode-windows-x86_64.exe 直接运行；或在 PowerShell 执行 irm https://jcode.sh/install.ps1 | iex。",
      "macOS / Linux：下载对应 tar.gz 解压后把 jcode 加入 PATH；或 curl -fsSL https://jcode.sh/install | bash。",
      "模型配置：支持自备 OpenAI / Anthropic 等 API Key，也可登录 ChatGPT 账号。",
      "在终端运行 jcode 即可开始对话。",
    ],
    usage: [
      "终端运行 jcode，像命令行版 coding agent 一样对话写代码、改项目。",
      "一次开多个会话并行跑不同任务，共享一个后台 daemon，内存占用极低。",
      "把图片或视频拖进终端，或 jcode run --video clip.mp4 '画面里改了什么？' 让它分析。",
      "会话里输入 /update 更新版本；退出后能恢复历史会话，还能切换 stable / prerelease 通道。",
    ],
  },
  {
    id: "argus",
    name: "Argus",
    category: "系统工具",
    date: "2026-12-23",
    tagline: "Rust 原生现代 Windows 任务管理器，毫秒级切换，历史回溯 30 天",
    description: "Argus 是 Ray-lea 用 Rust + GPUI 原生编写的现代 Windows 任务管理器（AGPL-3.0，32.9k+ GitHub Stars，本周热榜 +11.7k）。它比系统任务管理器快得多：页面切换与排序 28–52ms（系统 127–871ms），冷启动 739ms（系统 2970ms）。进程页支持按应用 / 进程树 / 列表 / 分布查看，多选批量结束、调优先级与 CPU 核心，并标出 32 位、未签名、未响应和疑似资源泄漏的程序；性能页显示每核心 CPU 频率、温度、功耗，内存、磁盘 SMART 与显卡详情；历史记录默认保留 30 天，点曲线上任意时刻回看当时最忙的进程；把文件拖进窗口就能查占用它的进程；还能按端口排查连接、管理服务与启动项、替换系统任务管理器。Mica 材质、14 种界面语言、无遥测无广告，本机 AI 客户端可通过 MCP 只读查询（默认关闭）。",
    icon: "apps/argus/icon.webp",
    preview: "apps/argus/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/argus/download/Argus_0.9.2_x64-setup.exe", size: "15 MB" },
      { platform: "Windows (ARM64)", file: "/dl/apps/argus/download/Argus_0.9.2_arm64-setup.exe", size: "13 MB" },
    ],
    install: [
      "系统要求：Windows 10 22H2（19045）及以上 / Windows 11，支持 DirectX 11。",
      "下载后双击 Argus_0.9.2_x64-setup.exe 安装；ARM64 设备选择 arm64 版。",
      "需要查看全部进程或 CPU 温度/磁盘 SMART 时，按提示以管理员身份重启即可。",
      "可在设置中接管系统任务管理器（响应 Ctrl+Shift+Esc）。",
    ],
    usage: [
      "进程页在按应用 / 进程树 / 列表 / 分布视图间切换，搜索、排序、结束进程树或批量调整优先级与 CPU 核心。",
      "把任意文件或文件夹拖进窗口，立刻看到占用它的进程并结束。",
      "连接页按端口号查找连接及所属进程，可直接断开；服务与启动项页管理后台服务和开机启动。",
      "历史页选时间范围后点曲线上任意时刻，查看当时最忙的进程。",
    ],
  },
  {
    id: "rusty-teams",
    name: "Rusty Teams",
    category: "效率办公",
    date: "2026-12-23",
    tagline: "Rust 原生微软 Teams 客户端，启动飞快、低内存，登录即用",
    description: "Rusty Teams 是 danieldaeschle 开源的微软 Teams 第三方原生客户端（MIT，3.8k+ GitHub Stars，本周热榜 +2.2k），用 Rust + GPUI 从零编写，不是网页套壳。Windows / macOS / Linux 全平台，直接用公司 Teams 账号登录，无需安装或注册机器人。支持聊天与频道、富文本 Markdown 快捷键、图片/文件/链接预览/GIF/贴纸/自适应卡片、草稿与定时发送、表情反应、@提及、离线全文搜索与 Ctrl+K 全局切换、活动通知、日历（Outlook）；通话与会议支持一对一/群组通话、屏幕共享、背景虚化、实时字幕（通话模块仍在完善中，重要会议建议保留官方客户端）。官方声明与微软无关。",
    icon: "apps/rusty-teams/icon.webp",
    preview: "apps/rusty-teams/preview.webp",
    downloads: [
      { platform: "Windows (x64)", file: "/dl/apps/rusty-teams/download/rusty-teams-0.11.0-windows-amd64.exe", size: "185 MB" },
      { platform: "Windows (ARM64)", file: "/dl/apps/rusty-teams/download/rusty-teams-0.11.0-windows-arm64.exe", size: "156 MB" },
      { platform: "macOS (Apple Silicon)", file: "/dl/apps/rusty-teams/download/rusty-teams-0.11.0-macos-arm64.zip", size: "75 MB" },
      { platform: "Linux (x64, AppImage)", file: "/dl/apps/rusty-teams/download/rusty-teams-0.11.0-linux-x86_64.AppImage", size: "89 MB" },
    ],
    install: [
      "Windows：下载并运行 rusty-teams-0.11.0-windows-amd64.exe 安装。",
      "macOS（Apple Silicon）：解压 rusty-teams-0.11.0-macos-arm64.zip，把 App 拖进 Applications。暂未公证，首次被拦截时去「系统设置 → 隐私与安全性 → 仍要打开」。",
      "Linux：chmod +x rusty-teams-0.11.0-linux-x86_64.AppImage 后直接运行（也可用 deb / flatpak 包）。",
      "直接登录你的公司 Teams 账号即可使用，无需额外注册。",
    ],
    usage: [
      "左侧切换聊天、频道和日历，Ctrl+K 快速跳到任意联系人或会话，支持离线全文搜索。",
      "输入框支持 Markdown 快捷键、@提及、引用回复、表情反应、贴纸、代码块和图片文件。",
      "按 Ctrl+Shift+Enter 可定时发送消息，草稿在应用重启后保留。",
      "按 Ctrl+. 查看全部 Teams 快捷键；可在设置里切换主题、通知和聊天文件夹。",
    ],
  },
  {
    "id": "open-code-review",
    "name": "Open Code Review",
    "category": "开发工具",
    "date": "2026-12-23",
    "tagline": "阿里巴巴开源的 AI 代码评审工具，流水线 + LLM 精准行级评论",
    "description": "Open Code Review 是阿里巴巴开源的代码评审工具（Apache-2.0，60k+ GitHub Stars），已在阿里大规模实战验证。采用混合架构：确定性流水线负责稳定检查，LLM Agent 负责语义级审查，输出精准到代码行的评论；内置多语言规则集（空指针、资源泄漏等常见问题），兼顾速度与安全。提供 Windows x64 / ARM64 可执行文件，开箱即用。",
    "icon": "apps/open-code-review/icon.webp?v=2",
    "preview": "apps/open-code-review/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/open-code-review/download/opencodereview-windows-amd64.exe",
        "size": "61.3 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/open-code-review/download/opencodereview-windows-arm64.exe",
        "size": "57.1 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 opencodereview-windows-amd64.exe（61.3 MB）安装或解压运行。",
      "Windows (ARM64)：下载 opencodereview-windows-arm64.exe（57.1 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Workspace mode 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "horizon",
    "name": "Horizon",
    "category": "游戏",
    "date": "2026-12-23",
    "tagline": "用 Rust 重写的 Minecraft 26.3 启动器，Win / Mac 原生流畅",
    "description": "Horizon 是 horizon-rust 用 Rust 重写的 Minecraft 26.3 启动器（15.8k+ GitHub Stars），原生性能出色。本次上架版本为 launcher 0.2.113，提供 Windows x64 安装包 / 免安装 zip，以及 macOS Apple Silicon 的 dmg / zip，选择对应系统的安装包下载安装即可。",
    "icon": "apps/horizon/icon.webp",
    "preview": "apps/horizon/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/horizon/download/horizon-launcher-setup.exe",
        "size": "87.5 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/horizon/download/horizon-launcher-setup-arm64.exe",
        "size": "73.8 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/horizon/download/horizon-launcher-macos-arm64.dmg",
        "size": "29.6 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/horizon/download/horizon-launcher-macos-x64.dmg",
        "size": "32.2 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 horizon-launcher-setup.exe（87.5 MB）安装或解压运行。",
      "Windows (ARM64)：下载 horizon-launcher-setup-arm64.exe（73.8 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 horizon-launcher-macos-arm64.dmg（29.6 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Horizon 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "rustyfiles",
    "name": "RustyFiles",
    "category": "系统工具",
    "date": "2026-12-24",
    "tagline": "Rust 编写的极速文件管理器，标签页、双窗格、压缩包即文件夹",
    "description": "RustyFiles 是 gelenmedya 用 Rust 从零编写的极速文件管理器（MIT，20k+ GitHub Stars），支持 Windows 与 macOS。它在界面线程之外处理列表、图标、缩略图与复制：打开含 10 万个文件的文件夹约 0.1 秒，复制 1 万个小文件比系统资源管理器快约 17 倍，解压 RAR 比官方 UnRAR 快约 10 倍。内置标签页、双窗格、批量重命名、撤销、即时名称搜索、像文件夹一样打开的压缩包和按 Space 快速预览；无账户、无广告、不向任何地方发送数据。",
    "icon": "apps/rustyfiles/icon.webp",
    "preview": "apps/rustyfiles/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/rustyfiles/download/rustyfiles-win-Setup.exe",
        "size": "52.9 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/rustyfiles/download/rustyfiles-win-arm64-Setup.exe",
        "size": "49.7 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/rustyfiles/download/rustyfiles-mac-arm64.dmg",
        "size": "20.4 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/rustyfiles/download/rustyfiles-mac.dmg",
        "size": "20.4 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 rustyfiles-win-Setup.exe（52.9 MB）双击安装；ARM64 设备选择 arm64 版。",
      "macOS：下载对应 dmg（Apple Silicon 选 mac-arm64，Intel 选 mac）打开后把 RustyFiles 拖进 Applications。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "标签页 + 双窗格：左右对照浏览、复制和移动文件。",
      "压缩包直接像文件夹一样打开，按 Space 快速预览文件。",
      "名称索引即时搜索，支持批量重命名与撤销。",
      "自研复制引擎在后台运行，大文件夹和网络共享也不卡界面。"
    ]
  },
  {
    "id": "readest",
    "name": "Readest",
    "category": "实用工具",
    "date": "2026-12-24",
    "tagline": "现代开源电子书阅读器，多格式支持、双栏对照与全文搜索",
    "description": "Readest 是 readest 开源的现代电子书阅读器（AGPL-3.0，27k+ GitHub Stars），用 Tauri 2 构建，支持 Windows、macOS、Linux、Android、iOS 与网页版。支持 EPUB、PDF、MOBI、AZW3、FB2、CBZ、TXT、HTML、Markdown 等格式，提供滚动/翻页两种阅读模式、全文搜索、划线高亮、书签与笔记、内置词典与维基百科查询、双栏平行阅读、字体与主题自定义，以及代码语法高亮。",
    "icon": "apps/readest/icon.webp",
    "preview": "apps/readest/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/readest/download/Readest_0.12.26_x64-portable.exe",
        "size": "94.2 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/readest/download/Readest_0.12.26_arm64-portable.exe",
        "size": "85.2 MB"
      },
      {
        "platform": "macOS (Universal)",
        "file": "/dl/apps/readest/download/Readest_0.12.26_universal.dmg",
        "size": "69.1 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 Readest_0.12.26_x64-portable.exe（94.2 MB）直接运行；ARM64 设备选择 arm64 版。",
      "macOS (Universal)：下载 Readest_0.12.26_universal.dmg（69.1 MB）打开后把 Readest 拖进 Applications。",
      "Windows 若无法启动，请确认系统已安装 Microsoft Edge WebView2 Runtime。"
    ],
    "usage": [
      "导入本地电子书后可在滚动与翻页两种阅读模式间切换。",
      "选中文字即可高亮、写笔记、查词典或打开维基百科。",
      "支持双栏平行阅读，两本书或文档左右对照。",
      "在设置里自定义字体、布局、主题配色和快捷键。"
    ]
  },
  {
    "id": "t3code",
    "name": "T3code",
    "category": "开发工具",
    "date": "2026-12-25",
    "tagline": "T3code：开发工具，110.8k+ Stars 的开源应用",
    "description": "T3code 是 pingdotgg 开源的开发工具应用，采用 MIT 协议，在 GitHub 已获得 110801 Stars。The best way to control Claude Code, Codex and more from any computer or phone 最新版本为 v0.1.18-nightly.20261224.6733，提供 Windows (x64) T3-Code-0.1.18-nightly.20261224.6733-x64.exe (417 MB)、Windows (ARM64) T3-Code-0.1.18-nightly.20261224.6733-arm64.exe (384 MB)、macOS (Apple Silicon) T3-Code-0.1.18-nightly.20261224.6733-arm64.dmg (245 MB)、macOS (Intel) T3-Code-0.1.18-nightly.20261224.6733-x64.dmg (241 MB) 下载。",
    "icon": "apps/t3code/icon.webp",
    "preview": "apps/t3code/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/t3code/download/T3-Code-0.1.18-nightly.20261224.6733-x64.exe",
        "size": "417 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/t3code/download/T3-Code-0.1.18-nightly.20261224.6733-arm64.exe",
        "size": "384 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/t3code/download/T3-Code-0.1.18-nightly.20261224.6733-arm64.dmg",
        "size": "245 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/t3code/download/T3-Code-0.1.18-nightly.20261224.6733-x64.dmg",
        "size": "241 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 T3-Code-0.1.18-nightly.20261224.6733-x64.exe（417 MB）安装或解压运行。",
      "Windows (ARM64)：下载 T3-Code-0.1.18-nightly.20261224.6733-arm64.exe（384 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 T3-Code-0.1.18-nightly.20261224.6733-arm64.dmg（245 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 T3code 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "spotube",
    "name": "Spotube",
    "category": "网络通信",
    "date": "2026-12-25",
    "tagline": "Spotube：网络通信，51.5k+ Stars 的开源应用",
    "description": "Spotube 是 team-spotube 开源的网络通信应用，采用 AGPL-3.0 协议，在 GitHub 已获得 51522 Stars。🎧 Open source music streaming app! Available for both desktop & mobile! 最新版本为 v6.2.0，提供 Windows (x64) Spotube-windows-x86_64-setup.exe (59.5 MB)、macOS Spotube-macos-apple-silicon.dmg (78.6 MB)、macOS (Intel) Spotube-macos-intel.dmg (92.9 MB) 下载。",
    "icon": "apps/spotube/icon.webp",
    "preview": "apps/spotube/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/spotube/download/Spotube-windows-x86_64-setup.exe",
        "size": "59.5 MB"
      },
      {
        "platform": "macOS",
        "file": "/dl/apps/spotube/download/Spotube-macos-apple-silicon.dmg",
        "size": "78.6 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/spotube/download/Spotube-macos-intel.dmg",
        "size": "92.9 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 Spotube-windows-x86_64-setup.exe（59.5 MB）安装或解压运行。",
      "macOS：下载 Spotube-macos-apple-silicon.dmg（78.6 MB）安装或解压运行。",
      "macOS (Intel)：下载 Spotube-macos-intel.dmg（92.9 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Spotube 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "arman-vpn-client",
    "name": "Arman Vpn Client",
    "category": "开发工具",
    "date": "2026-12-26",
    "tagline": "Arman Vpn Client：开发工具，2.4k+ Stars 的开源应用",
    "description": "Arman Vpn Client 是 armanlife 开源的开发工具应用，采用 GPL-3.0 协议，在 GitHub 已获得 2437 Stars。Unofficial Firefox VPN client for Android, Windows, macOS, and Linux. Works with your Mozilla account. 最新版本为 v1.0.24，提供 Windows (x64) Arman-VPN-Windows-Setup-x64.exe (22.4 MB)、macOS Arman-VPN-macOS.dmg (54.3 MB) 下载。",
    "icon": "apps/arman-vpn-client/icon.webp",
    "preview": "apps/arman-vpn-client/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/arman-vpn-client/download/Arman-VPN-Windows-Setup-x64.exe",
        "size": "22.4 MB"
      },
      {
        "platform": "macOS",
        "file": "/dl/apps/arman-vpn-client/download/Arman-VPN-macOS.dmg",
        "size": "54.3 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 Arman-VPN-Windows-Setup-x64.exe（22.4 MB）安装或解压运行。",
      "macOS：下载 Arman-VPN-macOS.dmg（54.3 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Arman Vpn Client 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "tdesktop",
    "name": "Tdesktop",
    "category": "桌面美化",
    "date": "2026-12-26",
    "tagline": "Tdesktop：桌面美化，34.0k+ Stars 的开源应用",
    "description": "Tdesktop 是 telegramdesktop 开源的桌面美化应用，采用 GPL-3.0 协议，在 GitHub 已获得 34035 Stars。Telegram Desktop messaging app 最新版本为 v7.5.4，提供 Windows (x64) td-setup-win-arm-7.5.4.exe (60.9 MB)、macOS td-setup-mac-7.5.4.dmg (186 MB) 下载。",
    "icon": "apps/tdesktop/icon.webp",
    "preview": "apps/tdesktop/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/tdesktop/download/td-setup-win-arm-7.5.4.exe",
        "size": "60.9 MB"
      },
      {
        "platform": "macOS",
        "file": "/dl/apps/tdesktop/download/td-setup-mac-7.5.4.dmg",
        "size": "186 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 td-setup-win-arm-7.5.4.exe（60.9 MB）安装或解压运行。",
      "macOS：下载 td-setup-mac-7.5.4.dmg（186 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Tdesktop 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "cc-switch",
    "name": "Cc Switch",
    "category": "开发工具",
    "date": "2026-12-27",
    "tagline": "Cc Switch：开发工具，164.3k+ Stars 的开源应用",
    "description": "Cc Switch 是 farion1231 开源的开发工具应用，采用 MIT 协议，在 GitHub 已获得 164251 Stars。A cross-platform desktop All-in-One assistant for Claude Code, Codex, OpenCode,DeepSeek Harness and more. Only official website: ccswitch.io 最新版本为 v4.0.63，提供 Windows (x64) CC-Switch-v4.0.63-Windows.msi (22.1 MB)、Windows (ARM64) CC-Switch-v4.0.63-Windows-arm64.msi (21.2 MB)、macOS CC-Switch-v4.0.63-macOS.dmg (44.1 MB) 下载。",
    "icon": "apps/cc-switch/icon.webp",
    "preview": "apps/cc-switch/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/cc-switch/download/CC-Switch-v4.0.63-Windows.msi",
        "size": "22.1 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/cc-switch/download/CC-Switch-v4.0.63-Windows-arm64.msi",
        "size": "21.2 MB"
      },
      {
        "platform": "macOS",
        "file": "/dl/apps/cc-switch/download/CC-Switch-v4.0.63-macOS.dmg",
        "size": "44.1 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 CC-Switch-v4.0.63-Windows.msi（22.1 MB）安装或解压运行。",
      "Windows (ARM64)：下载 CC-Switch-v4.0.63-Windows-arm64.msi（21.2 MB）安装或解压运行。",
      "macOS：下载 CC-Switch-v4.0.63-macOS.dmg（44.1 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Cc Switch 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "open-design",
    "name": "Open Design",
    "category": "开发工具",
    "date": "2026-12-27",
    "tagline": "Open Design：开发工具，113.6k+ Stars 的开源应用",
    "description": "Open Design 是 nexu-io 开源的开发工具应用，采用 Apache-2.0 协议，在 GitHub 已获得 113627 Stars。The 1st Collaborative AI Design Agent Workspace. Local-first and open source. Create motion, prototypes, websites, apps, dashboards, presentations, images, and videos with your team and AI agents. Share work, exchange fe 最新版本为 open-design-v0.27.4，提供 Windows (x64) open-design-0.27.4-win-x64-setup.exe (444 MB)、macOS (Apple Silicon) open-design-0.27.4-mac-arm64.dmg (412 MB)、macOS (Intel) open-design-0.27.4-mac-x64.dmg (431 MB) 下载。",
    "icon": "apps/open-design/icon.webp",
    "preview": "apps/open-design/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/open-design/download/open-design-0.27.4-win-x64-setup.exe",
        "size": "444 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/open-design/download/open-design-0.27.4-mac-arm64.dmg",
        "size": "412 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/open-design/download/open-design-0.27.4-mac-x64.dmg",
        "size": "431 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 open-design-0.27.4-win-x64-setup.exe（444 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 open-design-0.27.4-mac-arm64.dmg（412 MB）安装或解压运行。",
      "macOS (Intel)：下载 open-design-0.27.4-mac-x64.dmg（431 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Open Design 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "daily-stock-analysis",
    "name": "Daily Stock Analysis",
    "category": "实用工具",
    "date": "2026-12-28",
    "tagline": "LLM 驱动的多市场股票智能分析系统：多源行情、实时新闻、决策看板与自动推送，支持零成本定时运行。  LLM-power",
    "description": "Daily Stock Analysis 是 ZhuLinsen 开源的实用工具应用，采用 MIT 协议，在 GitHub 已获得 78874 Stars。LLM 驱动的多市场股票智能分析系统：多源行情、实时新闻、决策看板与自动推送，支持零成本定时运行。  LLM-powered multi-market stock analysis system with multi-source market data, real-time news, decision dashboard, automated notifications, and cost-free scheduled runs. 最新版本为 v3.37.0，提供 Windows (x64) daily-stock-analysis-windows-installer-v3.37.0.exe (189 MB)、macOS (Apple Silicon) daily-stock-analysis-macos-arm64-v3.37.0.dmg (224 MB)、macOS (Intel) daily-stock-analysis-macos-x64-v3.37.0.dmg (237 MB) 下载。",
    "icon": "apps/daily-stock-analysis/icon.webp",
    "preview": "apps/daily-stock-analysis/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/daily-stock-analysis/download/daily-stock-analysis-windows-installer-v3.37.0.exe",
        "size": "189 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/daily-stock-analysis/download/daily-stock-analysis-macos-arm64-v3.37.0.dmg",
        "size": "224 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/daily-stock-analysis/download/daily-stock-analysis-macos-x64-v3.37.0.dmg",
        "size": "237 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 daily-stock-analysis-windows-installer-v3.37.0.exe（189 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 daily-stock-analysis-macos-arm64-v3.37.0.dmg（224 MB）安装或解压运行。",
      "macOS (Intel)：下载 daily-stock-analysis-macos-x64-v3.37.0.dmg（237 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Daily Stock Analysis 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "pear-desktop",
    "name": "Pear Desktop",
    "category": "多媒体",
    "date": "2026-12-28",
    "tagline": "Pear Desktop：多媒体，34.3k+ Stars 的开源应用",
    "description": "Pear Desktop 是 pear-devs 开源的多媒体应用，采用 MIT 协议，在 GitHub 已获得 34310 Stars。Pear 🍐 is extension for music player 最新版本为 v3.12.1，提供 Windows (x64) YouTube-Music-3.12.1.exe (227 MB)、macOS (Apple Silicon) YouTube-Music-3.12.1-arm64.dmg (122 MB)、macOS YouTube-Music-3.12.1.dmg (125 MB) 下载。",
    "icon": "apps/pear-desktop/icon.webp",
    "preview": "apps/pear-desktop/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/pear-desktop/download/YouTube-Music-3.12.1.exe",
        "size": "227 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/pear-desktop/download/YouTube-Music-3.12.1-arm64.dmg",
        "size": "122 MB"
      },
      {
        "platform": "macOS",
        "file": "/dl/apps/pear-desktop/download/YouTube-Music-3.12.1.dmg",
        "size": "125 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 YouTube-Music-3.12.1.exe（227 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 YouTube-Music-3.12.1-arm64.dmg（122 MB）安装或解压运行。",
      "macOS：下载 YouTube-Music-3.12.1.dmg（125 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Pear Desktop 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "agent-wechat",
    "name": "Agent Wechat",
    "category": "开发工具",
    "date": "2026-12-29",
    "tagline": "Open source WeChat client alternative for desktop, CLI, API ",
    "description": "Agent Wechat 是 thisnick 开源的开发工具应用，采用 MIT 协议，在 GitHub 已获得 3441 Stars。Open source WeChat client alternative for desktop, CLI, API & AI agents (OpenClaw) · 开源微信客户端 最新版本为 v4.18.0，提供 Windows (x64) AgentWechat-v4.18.0-windows-x64-setup.exe (71.5 MB)、Windows (ARM64) AgentWechat-v4.18.0-windows-arm64-setup.exe (67.4 MB)、macOS (Apple Silicon) AgentWechat-v4.18.0-macos-arm64.dmg (89.3 MB) 下载。",
    "icon": "apps/agent-wechat/icon.webp",
    "preview": "apps/agent-wechat/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/agent-wechat/download/AgentWechat-v4.18.0-windows-x64-setup.exe",
        "size": "71.5 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/agent-wechat/download/AgentWechat-v4.18.0-windows-arm64-setup.exe",
        "size": "67.4 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/agent-wechat/download/AgentWechat-v4.18.0-macos-arm64.dmg",
        "size": "89.3 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 AgentWechat-v4.18.0-windows-x64-setup.exe（71.5 MB）安装或解压运行。",
      "Windows (ARM64)：下载 AgentWechat-v4.18.0-windows-arm64-setup.exe（67.4 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 AgentWechat-v4.18.0-macos-arm64.dmg（89.3 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Agent Wechat 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "yesplaymusic",
    "name": "YesPlayMusic",
    "category": "多媒体",
    "date": "2026-12-29",
    "tagline": "YesPlayMusic：多媒体，34.3k+ Stars 的开源应用",
    "description": "YesPlayMusic 是 qier222 开源的多媒体应用，采用 GPL-3.0 协议，在 GitHub 已获得 34262 Stars。All your music, in one refined player. An open-source desktop music player for macOS, Windows, and Linux — with plugin support. 最新版本为 v3.2.0，提供 Windows (x64) YesPlayMusic-3.2.0-windows-x64-setup.exe (17.9 MB)、Windows (ARM64) YesPlayMusic-3.2.0-windows-arm64-setup.exe (16.6 MB)、macOS YesPlayMusic-3.2.0-macos.dmg (19.0 MB)、macOS (Intel) YesPlayMusic-3.2.0-macos-x64.dmg (21.8 MB) 下载。",
    "icon": "apps/yesplaymusic/icon.webp",
    "preview": "apps/yesplaymusic/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/yesplaymusic/download/YesPlayMusic-3.2.0-windows-x64-setup.exe",
        "size": "17.9 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/yesplaymusic/download/YesPlayMusic-3.2.0-windows-arm64-setup.exe",
        "size": "16.6 MB"
      },
      {
        "platform": "macOS",
        "file": "/dl/apps/yesplaymusic/download/YesPlayMusic-3.2.0-macos.dmg",
        "size": "19.0 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/yesplaymusic/download/YesPlayMusic-3.2.0-macos-x64.dmg",
        "size": "21.8 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 YesPlayMusic-3.2.0-windows-x64-setup.exe（17.9 MB）安装或解压运行。",
      "Windows (ARM64)：下载 YesPlayMusic-3.2.0-windows-arm64-setup.exe（16.6 MB）安装或解压运行。",
      "macOS：下载 YesPlayMusic-3.2.0-macos.dmg（19.0 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 YesPlayMusic 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "jan",
    "name": "Jan",
    "category": "网络通信",
    "date": "2026-12-30",
    "tagline": "Jan：网络通信，46.9k+ Stars 的开源应用",
    "description": "Jan 是 janhq 开源的网络通信应用，采用 NOASSERTION 协议，在 GitHub 已获得 46949 Stars。Jan is an open source alternative to ChatGPT that runs 100% offline on your computer. 最新版本为 v0.8.8，提供 Windows (x64) Jan_0.8.8_x64-setup.exe (545 MB)、Windows (ARM64) Jan_0.8.8_arm64-setup.exe (320 MB)、macOS (Universal) Jan_0.8.8_universal.dmg (111 MB) 下载。",
    "icon": "apps/jan/icon.webp",
    "preview": "apps/jan/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/jan/download/Jan_0.8.8_x64-setup.exe",
        "size": "545 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/jan/download/Jan_0.8.8_arm64-setup.exe",
        "size": "320 MB"
      },
      {
        "platform": "macOS (Universal)",
        "file": "/dl/apps/jan/download/Jan_0.8.8_universal.dmg",
        "size": "111 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 Jan_0.8.8_x64-setup.exe（545 MB）安装或解压运行。",
      "Windows (ARM64)：下载 Jan_0.8.8_arm64-setup.exe（320 MB）安装或解压运行。",
      "macOS (Universal)：下载 Jan_0.8.8_universal.dmg（111 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Jan 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "monitorcontrol",
    "name": "MonitorControl",
    "category": "实用工具",
    "date": "2026-12-30",
    "tagline": "MonitorControl：实用工具，35.1k+ Stars 的开源应用",
    "description": "MonitorControl 是 MonitorControl 开源的实用工具应用，采用 MIT 协议，在 GitHub 已获得 35116 Stars。🖥 Control your display's brightness & volume on your Mac as if it was a native Apple Display. Use Apple Keyboard keys or custom shortcuts. Shows the native macOS OSDs. 最新版本为 v4.4.0，提供 macOS MonitorControl.4.4.0.dmg (19.4 MB) 下载。",
    "icon": "apps/monitorcontrol/icon.webp",
    "preview": "apps/monitorcontrol/preview.webp",
    "downloads": [
      {
        "platform": "macOS",
        "file": "/dl/apps/monitorcontrol/download/MonitorControl.4.4.0.dmg",
        "size": "19.4 MB"
      }
    ],
    "install": [
      "macOS：下载 MonitorControl.4.4.0.dmg（19.4 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 MonitorControl 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  },
  {
    "id": "metrolist",
    "name": "Metrolist",
    "category": "开发工具",
    "date": "2026-12-31",
    "tagline": "Metrolist：开发工具，16.9k+ Stars 的开源应用",
    "description": "Metrolist 是 MetrolistGroup 开源的开发工具应用，采用 GPL-3.0 协议，在 GitHub 已获得 16920 Stars。Material Design YouTube Music client for Android, iOS and desktop 最新版本为 v14.2.1，提供 Windows (x64) metrolist-installer-windows-x64-14.2.1.exe (34.7 MB)、Windows (ARM64) metrolist-installer-windows-arm64-14.2.1.exe (35.2 MB)、macOS (Apple Silicon) metrolist-desktop-macos-arm64-14.2.1.dmg (107 MB)、macOS (Intel) metrolist-desktop-macos-x64-14.2.1.dmg (110 MB) 下载。",
    "icon": "apps/metrolist/icon.webp",
    "preview": "apps/metrolist/preview.webp",
    "downloads": [
      {
        "platform": "Windows (x64)",
        "file": "/dl/apps/metrolist/download/metrolist-installer-windows-x64-14.2.1.exe",
        "size": "34.7 MB"
      },
      {
        "platform": "Windows (ARM64)",
        "file": "/dl/apps/metrolist/download/metrolist-installer-windows-arm64-14.2.1.exe",
        "size": "35.2 MB"
      },
      {
        "platform": "macOS (Apple Silicon)",
        "file": "/dl/apps/metrolist/download/metrolist-desktop-macos-arm64-14.2.1.dmg",
        "size": "107 MB"
      },
      {
        "platform": "macOS (Intel)",
        "file": "/dl/apps/metrolist/download/metrolist-desktop-macos-x64-14.2.1.dmg",
        "size": "110 MB"
      }
    ],
    "install": [
      "Windows (x64)：下载 metrolist-installer-windows-x64-14.2.1.exe（34.7 MB）安装或解压运行。",
      "Windows (ARM64)：下载 metrolist-installer-windows-arm64-14.2.1.exe（35.2 MB）安装或解压运行。",
      "macOS (Apple Silicon)：下载 metrolist-desktop-macos-arm64-14.2.1.dmg（107 MB）安装或解压运行。",
      "首次打开如遇系统安全提示，按官方说明允许运行。"
    ],
    "usage": [
      "打开 Metrolist 后按界面引导完成初始设置。",
      "详细功能与使用说明可参考项目 README。",
      "遇到问题可到项目 GitHub Issues 反馈。"
    ]
  }
];
