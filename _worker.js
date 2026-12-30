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
  // LocalSend (localsend) v1.19.1
  "LocalSend-1.19.1-windows-x86-64.exe": "/localsend/localsend/releases/download/v1.19.1/LocalSend-1.19.1-windows-x86-64.exe",
  "LocalSend-1.19.1-windows-x86-64.zip": "/localsend/localsend/releases/download/v1.19.1/LocalSend-1.19.1-windows-x86-64.zip",
  "LocalSend-1.19.1.dmg": "/localsend/localsend/releases/download/v1.19.1/LocalSend-1.19.1.dmg",
  // Umi-OCR (hiroi-sora) v2.1.5
  "Umi-OCR_Paddle_v2.1.5.7z.exe": "/hiroi-sora/Umi-OCR/releases/download/v2.1.5/Umi-OCR_Paddle_v2.1.5.7z.exe",
  "Umi-OCR_Rapid_v2.1.5.7z.exe": "/hiroi-sora/Umi-OCR/releases/download/v2.1.5/Umi-OCR_Rapid_v2.1.5.7z.exe",
  // Koodo Reader (koodo-reader) v2.4.9
  "Koodo-Reader-2.4.9-x64.exe": "/koodo-reader/koodo-reader/releases/download/v2.4.9/Koodo-Reader-2.4.9-x64.exe",
  "Koodo-Reader-2.4.9-x64-Portable.exe": "/koodo-reader/koodo-reader/releases/download/v2.4.9/Koodo-Reader-2.4.9-x64-Portable.exe",
  "Koodo-Reader-2.4.9-arm64.dmg": "/koodo-reader/koodo-reader/releases/download/v2.4.9/Koodo-Reader-2.4.9-arm64.dmg",
  "Koodo-Reader-2.4.9-x64.dmg": "/koodo-reader/koodo-reader/releases/download/v2.4.9/Koodo-Reader-2.4.9-x64.dmg",
  // Flow Launcher (Flow-Launcher) v2.1.4
  "Flow-Launcher-Setup.exe": "/Flow-Launcher/Flow.Launcher/releases/download/v2.1.4/Flow-Launcher-Setup.exe",
  "Flow-Launcher-Portable.zip": "/Flow-Launcher/Flow.Launcher/releases/download/v2.1.4/Flow-Launcher-Portable.zip",
  // TailRemote v2.3.2（LewisOrton，0.5MB 超轻远程桌面，P2P WebRTC）
  "TailRemote-2.3.2-windows-x64-setup.exe": "/LewisOrton/tailremote/releases/download/v2.3.2/TailRemote-2.3.2-windows-x64-setup.exe",
  "TailRemote-arm64.dmg": "/LewisOrton/tailremote/releases/download/v2.3.2/TailRemote-arm64.dmg",
  "tailremote-x86_64.pkg.tar.zst": "/LewisOrton/tailremote/releases/download/v2.3.2/tailremote-x86_64.pkg.tar.zst",
  // RSCode v1.151.0.4（rokartur，Rust 重写 VS Code，8k Stars）
  "RSCodeUserSetup-x64-1.151.0.4.exe": "/rokartur/rscode/releases/download/v1.151.0.4/RSCodeUserSetup-x64-1.151.0.4.exe",
  "RSCode-1.151.0.4-darwin-arm64.dmg": "/rokartur/rscode/releases/download/v1.151.0.4/RSCode-1.151.0.4-darwin-arm64.dmg",
  "RSCode-1.151.0.4-darwin-x64.dmg": "/rokartur/rscode/releases/download/v1.151.0.4/RSCode-1.151.0.4-darwin-x64.dmg",
  "RSCode-1.151.0.4-linux-x64.AppImage": "/rokartur/rscode/releases/download/v1.151.0.4/RSCode-1.151.0.4-linux-x64.AppImage",
  // Anarlog v2.0.20（fastrepl，本地优先开源 AI 会议笔记，MIT，12.8k Stars）
  "anarlog-windows-x86_64-setup.exe": "/fastrepl/anarlog/releases/download/desktop_v2.0.20/anarlog-windows-x86_64-setup.exe",
  "anarlog-macos-aarch64.dmg": "/fastrepl/anarlog/releases/download/desktop_v2.0.20/anarlog-macos-aarch64.dmg",
  "anarlog-macos-x86_64.dmg": "/fastrepl/anarlog/releases/download/desktop_v2.0.20/anarlog-macos-x86_64.dmg",
  "anarlog-linux-x86_64.AppImage": "/fastrepl/anarlog/releases/download/desktop_v2.0.20/anarlog-linux-x86_64.AppImage",
  // jcode v1.11.7（1jehuang，Rust 高性能编程 Agent，MIT，23.5k Stars）
  "jcode-windows-x86_64.exe": "/1jehuang/jcode/releases/download/v1.11.7/jcode-windows-x86_64.exe",
  "jcode-macos-aarch64.tar.gz": "/1jehuang/jcode/releases/download/v1.11.7/jcode-macos-aarch64.tar.gz",
  "jcode-macos-x86_64.tar.gz": "/1jehuang/jcode/releases/download/v1.11.7/jcode-macos-x86_64.tar.gz",
  "jcode-linux-x86_64.tar.gz": "/1jehuang/jcode/releases/download/v1.11.7/jcode-linux-x86_64.tar.gz",
  // Argus v0.9.2（Ray-lea，Rust + GPUI 现代 Windows 任务管理器，AGPL-3.0，32.9k Stars）
  "Argus_0.9.2_x64-setup.exe": "/Ray-lea/Argus/releases/download/v0.9.2/Argus_0.9.2_x64-setup.exe",
  "Argus_0.9.2_arm64-setup.exe": "/Ray-lea/Argus/releases/download/v0.9.2/Argus_0.9.2_arm64-setup.exe",
  // Rusty Teams v0.11.0（danieldaeschle，Rust 原生微软 Teams 客户端，MIT，3.8k Stars）
  "rusty-teams-0.11.0-windows-amd64.exe": "/danieldaeschle/rusty-teams/releases/download/v0.11.0/rusty-teams-0.11.0-windows-amd64.exe",
  "rusty-teams-0.11.0-windows-arm64.exe": "/danieldaeschle/rusty-teams/releases/download/v0.11.0/rusty-teams-0.11.0-windows-arm64.exe",
  "rusty-teams-0.11.0-macos-arm64.zip": "/danieldaeschle/rusty-teams/releases/download/v0.11.0/rusty-teams-0.11.0-macos-arm64.zip",
  "rusty-teams-0.11.0-linux-x86_64.AppImage": "/danieldaeschle/rusty-teams/releases/download/v0.11.0/rusty-teams-0.11.0-linux-x86_64.AppImage",
  // Open Code Review latest（云端自动上架 2026-12-23）
  "opencodereview-windows-amd64.exe": "/alibaba/open-code-review/releases/download/v1.15.0/opencodereview-windows-amd64.exe",
  "opencodereview-windows-arm64.exe": "/alibaba/open-code-review/releases/download/v1.15.0/opencodereview-windows-arm64.exe",
  // Horizon latest（云端自动上架 2026-12-23）
  // RustyFiles v1.3.3（云端自动上架 2026-12-24）
  "rustyfiles-win-Setup.exe": "/gelenmedya/rustyfiles/releases/download/v1.3.3/rustyfiles-win-Setup.exe",
  "rustyfiles-win-arm64-Setup.exe": "/gelenmedya/rustyfiles/releases/download/v1.3.3/rustyfiles-win-arm64-Setup.exe",
  "rustyfiles-mac-arm64.dmg": "/gelenmedya/rustyfiles/releases/download/v1.3.3/rustyfiles-mac-arm64.dmg",
  "rustyfiles-mac.dmg": "/gelenmedya/rustyfiles/releases/download/v1.3.3/rustyfiles-mac.dmg",
  // Readest v0.12.26（云端自动上架 2026-12-24）
  "Readest_0.12.26_x64-portable.exe": "/readest/readest/releases/download/v0.12.26/Readest_0.12.26_x64-portable.exe",
  "Readest_0.12.26_arm64-portable.exe": "/readest/readest/releases/download/v0.12.26/Readest_0.12.26_arm64-portable.exe",
  "Readest_0.12.26_universal.dmg": "/readest/readest/releases/download/v0.12.26/Readest_0.12.26_universal.dmg",
  // T3code v0.1.18-nightly.20261224.6733（云端自动上架 2026-12-25）
  "T3-Code-0.1.18-nightly.20261224.6733-x64.exe": "/pingdotgg/t3code/releases/download/v0.1.18-nightly.20261224.6733/T3-Code-0.1.18-nightly.20261224.6733-x64.exe",
  "T3-Code-0.1.18-nightly.20261224.6733-arm64.exe": "/pingdotgg/t3code/releases/download/v0.1.18-nightly.20261224.6733/T3-Code-0.1.18-nightly.20261224.6733-arm64.exe",
  "T3-Code-0.1.18-nightly.20261224.6733-arm64.dmg": "/pingdotgg/t3code/releases/download/v0.1.18-nightly.20261224.6733/T3-Code-0.1.18-nightly.20261224.6733-arm64.dmg",
  "T3-Code-0.1.18-nightly.20261224.6733-x64.dmg": "/pingdotgg/t3code/releases/download/v0.1.18-nightly.20261224.6733/T3-Code-0.1.18-nightly.20261224.6733-x64.dmg",
  // Spotube v6.2.0（云端自动上架 2026-12-25）
  "Spotube-windows-x86_64-setup.exe": "/team-spotube/spotube/releases/download/v6.2.0/Spotube-windows-x86_64-setup.exe",
  "Spotube-macos-apple-silicon.dmg": "/team-spotube/spotube/releases/download/v6.2.0/Spotube-macos-apple-silicon.dmg",
  "Spotube-macos-intel.dmg": "/team-spotube/spotube/releases/download/v6.2.0/Spotube-macos-intel.dmg",
  // Arman Vpn Client v1.0.24（云端自动上架 2026-12-26）
  "Arman-VPN-Windows-Setup-x64.exe": "/armanlife/arman-vpn-client/releases/download/v1.0.24/Arman-VPN-Windows-Setup-x64.exe",
  "Arman-VPN-macOS.dmg": "/armanlife/arman-vpn-client/releases/download/v1.0.24/Arman-VPN-macOS.dmg",
  // Tdesktop v7.5.4（云端自动上架 2026-12-26）
  "td-setup-win-arm-7.5.4.exe": "/telegramdesktop/tdesktop/releases/download/v7.5.4/td-setup-win-arm-7.5.4.exe",
  "td-setup-mac-7.5.4.dmg": "/telegramdesktop/tdesktop/releases/download/v7.5.4/td-setup-mac-7.5.4.dmg",
  // Cc Switch v4.0.63（云端自动上架 2026-12-27）
  "CC-Switch-v4.0.63-Windows.msi": "/farion1231/cc-switch/releases/download/v4.0.63/CC-Switch-v4.0.63-Windows.msi",
  "CC-Switch-v4.0.63-Windows-arm64.msi": "/farion1231/cc-switch/releases/download/v4.0.63/CC-Switch-v4.0.63-Windows-arm64.msi",
  "CC-Switch-v4.0.63-macOS.dmg": "/farion1231/cc-switch/releases/download/v4.0.63/CC-Switch-v4.0.63-macOS.dmg",
  // Open Design open-design-v0.27.4（云端自动上架 2026-12-27）
  "open-design-0.27.4-win-x64-setup.exe": "/nexu-io/open-design/releases/download/open-design-v0.27.4/open-design-0.27.4-win-x64-setup.exe",
  "open-design-0.27.4-mac-arm64.dmg": "/nexu-io/open-design/releases/download/open-design-v0.27.4/open-design-0.27.4-mac-arm64.dmg",
  "open-design-0.27.4-mac-x64.dmg": "/nexu-io/open-design/releases/download/open-design-v0.27.4/open-design-0.27.4-mac-x64.dmg",
  // Daily Stock Analysis v3.37.0（云端自动上架 2026-12-28）
  "daily-stock-analysis-windows-installer-v3.37.0.exe": "/ZhuLinsen/daily_stock_analysis/releases/download/v3.37.0/daily-stock-analysis-windows-installer-v3.37.0.exe",
  "daily-stock-analysis-macos-arm64-v3.37.0.dmg": "/ZhuLinsen/daily_stock_analysis/releases/download/v3.37.0/daily-stock-analysis-macos-arm64-v3.37.0.dmg",
  "daily-stock-analysis-macos-x64-v3.37.0.dmg": "/ZhuLinsen/daily_stock_analysis/releases/download/v3.37.0/daily-stock-analysis-macos-x64-v3.37.0.dmg",
  // Pear Desktop v3.12.1（云端自动上架 2026-12-28）
  "YouTube-Music-3.12.1.exe": "/pear-devs/pear-desktop/releases/download/v3.12.1/YouTube-Music-3.12.1.exe",
  "YouTube-Music-3.12.1-arm64.dmg": "/pear-devs/pear-desktop/releases/download/v3.12.1/YouTube-Music-3.12.1-arm64.dmg",
  "YouTube-Music-3.12.1.dmg": "/pear-devs/pear-desktop/releases/download/v3.12.1/YouTube-Music-3.12.1.dmg",
  // Agent Wechat v4.18.0（云端自动上架 2026-12-29）
  "AgentWechat-v4.18.0-windows-x64-setup.exe": "/thisnick/agent-wechat/releases/download/v4.18.0/AgentWechat-v4.18.0-windows-x64-setup.exe",
  "AgentWechat-v4.18.0-windows-arm64-setup.exe": "/thisnick/agent-wechat/releases/download/v4.18.0/AgentWechat-v4.18.0-windows-arm64-setup.exe",
  "AgentWechat-v4.18.0-macos-arm64.dmg": "/thisnick/agent-wechat/releases/download/v4.18.0/AgentWechat-v4.18.0-macos-arm64.dmg",
  // YesPlayMusic v3.2.0（云端自动上架 2026-12-29）
  "YesPlayMusic-3.2.0-windows-x64-setup.exe": "/qier222/YesPlayMusic/releases/download/v3.2.0/YesPlayMusic-3.2.0-windows-x64-setup.exe",
  "YesPlayMusic-3.2.0-windows-arm64-setup.exe": "/qier222/YesPlayMusic/releases/download/v3.2.0/YesPlayMusic-3.2.0-windows-arm64-setup.exe",
  "YesPlayMusic-3.2.0-macos.dmg": "/qier222/YesPlayMusic/releases/download/v3.2.0/YesPlayMusic-3.2.0-macos.dmg",
  "YesPlayMusic-3.2.0-macos-x64.dmg": "/qier222/YesPlayMusic/releases/download/v3.2.0/YesPlayMusic-3.2.0-macos-x64.dmg",
  // Jan v0.8.8（云端自动上架 2026-12-30）
  "Jan_0.8.8_x64-setup.exe": "/janhq/jan/releases/download/v0.8.8/Jan_0.8.8_x64-setup.exe",
  "Jan_0.8.8_arm64-setup.exe": "/janhq/jan/releases/download/v0.8.8/Jan_0.8.8_arm64-setup.exe",
  "Jan_0.8.8_universal.dmg": "/janhq/jan/releases/download/v0.8.8/Jan_0.8.8_universal.dmg",
  // MonitorControl v4.4.0（云端自动上架 2026-12-30）
  "MonitorControl.4.4.0.dmg": "/MonitorControl/MonitorControl/releases/download/v4.4.0/MonitorControl.4.4.0.dmg",
  // Metrolist v14.2.1（云端自动上架 2026-12-31）
  "metrolist-installer-windows-x64-14.2.1.exe": "/MetrolistGroup/Metrolist/releases/download/v14.2.1/metrolist-installer-windows-x64-14.2.1.exe",
  "metrolist-installer-windows-arm64-14.2.1.exe": "/MetrolistGroup/Metrolist/releases/download/v14.2.1/metrolist-installer-windows-arm64-14.2.1.exe",
  "metrolist-desktop-macos-arm64-14.2.1.dmg": "/MetrolistGroup/Metrolist/releases/download/v14.2.1/metrolist-desktop-macos-arm64-14.2.1.dmg",
  "metrolist-desktop-macos-x64-14.2.1.dmg": "/MetrolistGroup/Metrolist/releases/download/v14.2.1/metrolist-desktop-macos-x64-14.2.1.dmg",
};

// 把探测阶段已读出的前缀 chunks + 剩余流拼回一个完整响应
function buildProbeResponse(best) {
  const { resp, chunks, reader, complete } = best;
  const headers = new Headers(resp.headers);
  // 调试/排查用：标出这次实际选中的源（镜像域名），不影响下载
  if (best.via) headers.set("X-Dl-Via", best.via);
  let i = 0;
  let closed = false;
  const body = new ReadableStream({
    async pull(controller) {
      if (i < chunks.length) {
        controller.enqueue(chunks[i++]);
        if (i === chunks.length && complete) { closed = true; controller.close(); }
        return;
      }
      if (complete) {
        if (!closed) { closed = true; controller.close(); }
        return;
      }
      try {
        const { done, value } = await reader.read();
        if (done) { closed = true; controller.close(); }
        else controller.enqueue(value);
      } catch (e) {
        closed = true;
        try { controller.error(e); } catch (_) {}
      }
    },
    cancel(reason) {
      // 访客取消下载时同步取消上游读取，别继续占源站带宽
      try { reader.cancel(reason); } catch (_) {}
    },
  });
  return new Response(body, { status: resp.status, headers });
}

async function fetchUpstream(upstreamPath) {
  const upstream = upstreamPath.startsWith("http")
    ? upstreamPath
    : "https://github.com" + upstreamPath;
  // 并行探测：所有 mirror + GitHub 直链同时发请求，各试读前 96KB 比较「实际吞吐」，
  // 不再谁响应头先到就用谁（否则 TTFB 快但只有十几 KB/s 的慢源会一路慢到底）。
  // 第一个源出结果后再给其他源 800ms 竞速窗口，然后选吞吐最高的；
  // 落败的请求全部 AbortController.abort()，不再后台继续拉整份文件抢带宽。
  const sources = [
    ...MIRRORS.map(m => m + "/" + upstream),
    upstream,
  ];

  const PROBE_BYTES = 96 * 1024;
  const PROBE_DEADLINE = 10000;
  const GRACE_MS = 800;

  function probeSource(url, ctrl) {
    return new Promise((resolve) => {
      const t0 = Date.now();
      let timedOut = false;
      const timer = setTimeout(() => { timedOut = true; try { ctrl.abort(); } catch (_) {} }, PROBE_DEADLINE);

      (async () => {
        try {
          const resp = await fetch(url, {
            cf: { cacheEverything: true, cacheTtl: 172800 },
            headers: { "User-Agent": "ChovyStore/1.0" },
            redirect: "follow",
            signal: ctrl.signal,
          });
          if (!resp.ok || !resp.body) {
            clearTimeout(timer);
            if (resp.body) { try { resp.body.cancel(); } catch (_) {} }
            resolve({ ok: false, err: "HTTP " + resp.status });
            return;
          }
          const reader = resp.body.getReader();
          const chunks = [];
          let total = 0;
          let complete = false;
          try {
            while (total < PROBE_BYTES) {
              const { done, value } = await reader.read();
              if (done) { complete = true; break; }
              chunks.push(value);
              total += value.byteLength;
            }
          } catch (readErr) {
            // 探测超时被 abort（流已被中断，剩余部分读不了）→ 视为失败
            clearTimeout(timer);
            try { reader.cancel(); } catch (_) {}
            resolve({ ok: false, err: timedOut ? "probe timeout" : String(readErr) });
            return;
          }
          clearTimeout(timer);
          const speed = total / Math.max(1, Date.now() - t0); // bytes/ms
          resolve({ ok: true, speed, total, complete, chunks, reader, resp, via: new URL(url).host });
        } catch (e) {
          clearTimeout(timer);
          resolve({ ok: false, err: String(e) });
        }
      })();
    });
  }

  return new Promise((resolve) => {
    let resolved = false;
    let firstErr = null;
    let graceTimer = null;
    let allDeadline = null;
    const entries = [];

    const clearTimers = () => {
      if (graceTimer) { clearTimeout(graceTimer); graceTimer = null; }
      if (allDeadline) { clearTimeout(allDeadline); allDeadline = null; }
    };

    // 取消除 except 以外的所有候选：abort fetch + 取消已拿到的 body
    const abortAll = (except) => {
      for (const e of entries) {
        if (e === except) continue;
        try { e.ctrl.abort(); } catch (_) {}
        if (e.result && e.result.reader) { try { e.result.reader.cancel(); } catch (_) {} }
      }
    };

    const finalize = () => {
      if (resolved) return;
      const oks = entries.filter(e => e.result && e.result.ok);
      // 有源在探测窗口内已把整个文件读完的直接用它（不用等宽限窗口）
      let best = oks.find(e => e.result.complete) || null;
      if (!best) {
        for (const e of oks) if (!best || e.result.speed > best.result.speed) best = e;
      }
      if (!best) {
        if (entries.some(e => !e.settled)) return; // 还有源没出结果，继续等
        resolved = true;
        clearTimers();
        abortAll(null);
        resolve(new Response("All sources failed: " + firstErr, { status: 502 }));
        return;
      }
      resolved = true;
      clearTimers();
      abortAll(best);
      resolve(buildProbeResponse(best.result));
    };

    sources.forEach((url) => {
      const ctrl = new AbortController();
      const entry = { ctrl, result: null, settled: false };
      entries.push(entry);
      probeSource(url, ctrl).then((r) => {
        entry.result = r;
        entry.settled = true;
        if (resolved) { // 已选定其他源，丢弃这个
          try { ctrl.abort(); } catch (_) {}
          if (r.ok && r.reader) { try { r.reader.cancel(); } catch (_) {} }
          return;
        }
        if (r.ok && r.complete) { finalize(); return; }
        if (r.ok) {
          if (!graceTimer) graceTimer = setTimeout(finalize, GRACE_MS);
          return;
        }
        if (!firstErr) firstErr = r.err;
        finalize();
      });
    });

    // 兜底：保证最坏情况也能结束
    allDeadline = setTimeout(finalize, PROBE_DEADLINE + 1500);
  });
}

/* ============ 动态数据 API：下载量统计 / 用户反馈 ============ */

// 根据 Cloudflare 请求 Geo 信息推断大概地区（英文城市/省份转中文，未匹配则原样返回）
const AREA_CN = {
  beijing: "北京", shanghai: "上海", tianjin: "天津", chongqing: "重庆",
  guangzhou: "广州", shenzhen: "深圳", hangzhou: "杭州", nanjing: "南京",
  wuhan: "武汉", chengdu: "成都", "xi'an": "西安", xian: "西安",
  suzhou: "苏州", changsha: "长沙", zhengzhou: "郑州", qingdao: "青岛",
  shenyang: "沈阳", dalian: "大连", xiamen: "厦门", fuzhou: "福州",
  jinan: "济南", harbin: "哈尔滨", kunming: "昆明", hefei: "合肥",
  shijiazhuang: "石家庄", taiyuan: "太原", nanning: "南宁", nanchang: "南昌",
  guiyang: "贵阳", lanzhou: "兰州", haikou: "海口", yinchuan: "银川",
  xining: "西宁", urumqi: "乌鲁木齐", hohhot: "呼和浩特", changchun: "长春",
  foshan: "佛山", dongguan: "东莞", ningbo: "宁波", wuxi: "无锡",
  zhuhai: "珠海", wenzhou: "温州", changzhou: "常州", nantong: "南通",
  xuzhou: "徐州", yantai: "烟台", luoyang: "洛阳", shaoxing: "绍兴",
  jiaxing: "嘉兴", huizhou: "惠州", zhongshan: "中山", shantou: "汕头",
  zhanjiang: "湛江", quanzhou: "泉州", jinhua: "金华", guilin: "桂林",
  sanya: "三亚", langfang: "廊坊", baoding: "保定", tangshan: "唐山",
  wuhu: "芜湖", ganzhou: "赣州", hengyang: "衡阳", yiwu: "义乌",
  guangdong: "广东", jiangsu: "江苏", zhejiang: "浙江", shandong: "山东",
  henan: "河南", sichuan: "四川", hubei: "湖北", hunan: "湖南",
  fujian: "福建", anhui: "安徽", hebei: "河北", shaanxi: "陕西",
  shanxi: "山西", jiangxi: "江西", yunnan: "云南", guizhou: "贵州",
  guangxi: "广西", hainan: "海南", liaoning: "辽宁", jilin: "吉林",
  heilongjiang: "黑龙江", gansu: "甘肃", qinghai: "青海", ningxia: "宁夏",
  xinjiang: "新疆", tibet: "西藏", xizang: "西藏", "inner mongolia": "内蒙古",
  "hong kong": "香港", macau: "澳门", macao: "澳门", taiwan: "台湾",
  "beijing shi": "北京", "shanghai shi": "上海", "tianjin shi": "天津",
  "chongqing shi": "重庆", "guangdong sheng": "广东"
};
const COUNTRY_CN = {
  CN: "中国", HK: "香港", MO: "澳门", TW: "台湾", US: "美国", JP: "日本",
  SG: "新加坡", GB: "英国", KR: "韩国", DE: "德国", FR: "法国", CA: "加拿大",
  AU: "澳大利亚", RU: "俄罗斯"
};

function geoArea(cf) {
  const norm = (s) => String(s || "").trim().toLowerCase();
  const c = norm(cf.city);
  const r = norm(cf.region);
  const cc = String(cf.country || "").toUpperCase();
  if (c && AREA_CN[c]) return AREA_CN[c];
  if (r && AREA_CN[r]) return AREA_CN[r];
  if (cc && COUNTRY_CN[cc]) return COUNTRY_CN[cc];
  return cf.city || cf.region || cc || "";
}

// 行政区划码 → 省级名称（太平洋电脑网 IP 库返回的数字 cityCode 备用映射）
const ADCODE_PROV = {
  "11": "北京", "12": "天津", "13": "河北", "14": "山西", "15": "内蒙古",
  "21": "辽宁", "22": "吉林", "23": "黑龙江", "31": "上海", "32": "江苏",
  "33": "浙江", "34": "安徽", "35": "福建", "36": "江西", "37": "山东",
  "41": "河南", "42": "湖北", "43": "湖南", "44": "广东", "45": "广西",
  "46": "海南", "50": "重庆", "51": "四川", "52": "贵州", "53": "云南",
  "54": "西藏", "61": "陕西", "62": "甘肃", "63": "青海", "64": "宁夏",
  "65": "新疆"
};
const ADCODE_CITY = {
  "130100": "石家庄", "130200": "唐山", "130300": "秦皇岛", "130400": "邯郸", "130500": "邢台", "130600": "保定", "130700": "张家口", "130800": "承德", "130900": "沧州", "131000": "廊坊", "131100": "衡水",
  "140100": "太原", "140200": "大同", "140300": "阳泉", "140400": "长治", "140500": "晋城", "140600": "朔州", "140700": "晋中", "140800": "运城", "140900": "忻州", "141000": "临汾", "141100": "吕梁",
  "150100": "呼和浩特", "150200": "包头", "150300": "乌海", "150400": "赤峰", "150500": "通辽", "150600": "鄂尔多斯", "150700": "呼伦贝尔", "150800": "巴彦淖尔", "150900": "乌兰察布", "152200": "兴安盟", "152500": "锡林郭勒盟", "152900": "阿拉善盟",
  "210100": "沈阳", "210200": "大连", "210300": "鞍山", "210400": "抚顺", "210500": "本溪", "210600": "丹东", "210700": "锦州", "210800": "营口", "210900": "阜新", "211000": "辽阳", "211100": "盘锦", "211200": "铁岭", "211300": "朝阳", "211400": "葫芦岛",
  "220100": "长春", "220200": "吉林", "220300": "四平", "220400": "辽源", "220500": "通化", "220600": "白山", "220700": "松原", "220800": "白城", "222400": "延边",
  "230100": "哈尔滨", "230200": "齐齐哈尔", "230300": "鸡西", "230400": "鹤岗", "230500": "双鸭山", "230600": "大庆", "230700": "伊春", "230800": "佳木斯", "230900": "七台河", "231000": "牡丹江", "231100": "黑河", "231200": "绥化", "232700": "大兴安岭",
  "320100": "南京", "320200": "无锡", "320300": "徐州", "320400": "常州", "320500": "苏州", "320600": "南通", "320700": "连云港", "320800": "淮安", "320900": "盐城", "321000": "扬州", "321100": "镇江", "321200": "泰州", "321300": "宿迁",
  "330100": "杭州", "330200": "宁波", "330300": "温州", "330400": "嘉兴", "330500": "湖州", "330600": "绍兴", "330700": "金华", "330800": "衢州", "330900": "舟山", "331000": "台州", "331100": "丽水",
  "340100": "合肥", "340200": "芜湖", "340300": "蚌埠", "340400": "淮南", "340500": "马鞍山", "340600": "淮北", "340700": "铜陵", "340800": "安庆", "341000": "黄山", "341100": "滁州", "341200": "阜阳", "341300": "宿州", "341500": "六安", "341600": "亳州", "341700": "池州", "341800": "宣城",
  "350100": "福州", "350200": "厦门", "350300": "莆田", "350400": "三明", "350500": "泉州", "350600": "漳州", "350700": "南平", "350800": "龙岩", "350900": "宁德",
  "360100": "南昌", "360200": "景德镇", "360300": "萍乡", "360400": "九江", "360500": "新余", "360600": "鹰潭", "360700": "赣州", "360800": "吉安", "360900": "宜春", "361000": "抚州", "361100": "上饶",
  "370100": "济南", "370200": "青岛", "370300": "淄博", "370400": "枣庄", "370500": "东营", "370600": "烟台", "370700": "潍坊", "370800": "济宁", "370900": "泰安", "371000": "威海", "371100": "日照", "371300": "临沂", "371400": "德州", "371500": "聊城", "371600": "滨州", "371700": "菏泽",
  "410100": "郑州", "410200": "开封", "410300": "洛阳", "410400": "平顶山", "410500": "安阳", "410600": "鹤壁", "410700": "新乡", "410800": "焦作", "410900": "濮阳", "411000": "许昌", "411100": "漯河", "411200": "三门峡", "411300": "南阳", "411400": "商丘", "411500": "信阳", "411600": "周口", "411700": "驻马店",
  "420100": "武汉", "420200": "黄石", "420300": "十堰", "420500": "宜昌", "420600": "襄阳", "420700": "鄂州", "420800": "荆门", "420900": "孝感", "421000": "荆州", "421100": "黄冈", "421200": "咸宁", "421300": "随州", "422800": "恩施",
  "430100": "长沙", "430200": "株洲", "430300": "湘潭", "430400": "衡阳", "430500": "邵阳", "430600": "岳阳", "430700": "常德", "430800": "张家界", "430900": "益阳", "431000": "郴州", "431100": "永州", "431200": "怀化", "431300": "娄底", "433100": "湘西",
  "440100": "广州", "440200": "韶关", "440300": "深圳", "440400": "珠海", "440500": "汕头", "440600": "佛山", "440700": "江门", "440800": "湛江", "440900": "茂名", "441200": "肇庆", "441300": "惠州", "441400": "梅州", "441500": "汕尾", "441600": "河源", "441700": "阳江", "441800": "清远", "441900": "东莞", "442000": "中山", "445100": "潮州", "445200": "揭阳", "445300": "云浮",
  "450100": "南宁", "450200": "柳州", "450300": "桂林", "450400": "梧州", "450500": "北海", "450600": "防城港", "450700": "钦州", "450800": "贵港", "450900": "玉林", "451000": "百色", "451100": "贺州", "451200": "河池", "451300": "来宾", "451400": "崇左",
  "460100": "海口", "460200": "三亚", "460300": "三沙", "460400": "儋州",
  "510100": "成都", "510300": "自贡", "510400": "攀枝花", "510500": "泸州", "510600": "德阳", "510700": "绵阳", "510800": "广元", "510900": "遂宁", "511000": "内江", "511100": "乐山", "511300": "南充", "511400": "眉山", "511500": "宜宾", "511600": "广安", "511700": "达州", "511800": "雅安", "511900": "巴中", "512000": "资阳", "513200": "阿坝", "513300": "甘孜", "513400": "凉山",
  "520100": "贵阳", "520200": "六盘水", "520300": "遵义", "520400": "安顺", "520500": "毕节", "520600": "铜仁", "522300": "黔西南", "522600": "黔东南", "522700": "黔南",
  "530100": "昆明", "530300": "曲靖", "530400": "玉溪", "530500": "保山", "530600": "昭通", "530700": "丽江", "530800": "普洱", "530900": "临沧", "532300": "楚雄", "532500": "红河", "532600": "文山", "532800": "西双版纳", "532900": "大理", "533100": "德宏", "533300": "怒江", "533400": "迪庆",
  "540100": "拉萨", "540200": "日喀则", "540300": "昌都", "540400": "林芝", "540500": "山南", "540600": "那曲", "542500": "阿里",
  "610100": "西安", "610200": "铜川", "610300": "宝鸡", "610400": "咸阳", "610500": "渭南", "610600": "延安", "610700": "汉中", "610800": "榆林", "610900": "安康", "611000": "商洛",
  "620100": "兰州", "620200": "嘉峪关", "620300": "金昌", "620400": "白银", "620500": "天水", "620600": "武威", "620700": "张掖", "620800": "平凉", "620900": "酒泉", "621000": "庆阳", "621100": "定西", "621200": "陇南", "622900": "临夏", "623000": "甘南",
  "630100": "西宁", "630200": "海东", "632200": "海北", "632300": "黄南", "632500": "海南州", "632600": "果洛", "632700": "玉树", "632800": "海西",
  "640100": "银川", "640200": "石嘴山", "640300": "吴忠", "640400": "固原", "640500": "中卫",
  "650100": "乌鲁木齐", "650200": "克拉玛依", "650400": "吐鲁番", "650500": "哈密", "652300": "昌吉", "652700": "博尔塔拉", "652800": "巴音郭楞", "652900": "阿克苏", "653000": "克孜勒苏", "653100": "喀什", "653200": "和田", "654000": "伊犁", "654200": "塔城", "654300": "阿勒泰", "659000": "石河子"
};

function cleanCity(s) {
  return String(s || "").trim().replace(/市$/, "");
}
function cleanProv(s) {
  return String(s || "").trim().replace(/(壮族自治区|回族自治区|维吾尔自治区|特别行政区|自治区|省|市|区)$/, "");
}

async function fetchWithTimeout(url, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Mozilla/5.0 zzamdh-geo" } });
  } finally {
    clearTimeout(timer);
  }
}

// 多源查询访客大概地区（全国通用：优先定位到区县/地级市，失败逐级回退，结果缓存 KV 7 天）
async function lookupArea(env, ip, cf) {
  if (!ip) return geoArea(cf);
  const cacheKey = "geo2:" + ip;
  if (env && env.KV) {
    try {
      const cached = await env.KV.get(cacheKey);
      if (cached) return cached;
    } catch (e) {}
  }
  let area = "";

  // 1) VORE-API：国内 IPv4/IPv6 定位到区县级，中文返回（省/市/区县任意层级通用）
  try {
    const res = await fetchWithTimeout("https://api.vore.top/api/IPdata?ip=" + ip, 4500);
    if (res.ok) {
      const d = await res.json();
      if (d && d.code === 200 && d.adcode) {
        const city = cleanCity(d.adcode.c);
        const prov = cleanProv(d.adcode.p);
        let district = "";
        if (d.ipdata && d.ipdata.info3) district = String(d.ipdata.info3).trim();
        if (!district && d.detail && d.detail.district) district = String(d.detail.district).trim();
        district = district.replace(/^(市辖区|市辖县)$/, "");
        if (city) {
          area = district && district.indexOf(city) === -1 ? city + "·" + district : city;
        } else if (prov) {
          area = district && district.indexOf(prov) === -1 ? prov + "·" + district : prov;
        }
      }
    }
  } catch (e) {}

  // 2) 太平洋电脑网 IP 库：只取数字行政区划码，避开 GBK 编码问题
  if (!area) {
    try {
      const res = await fetchWithTimeout("https://whois.pconline.com.cn/ipJson.jsp?ip=" + ip + "&json=true", 4500);
      if (res.ok) {
        const text = await res.text();
        const m = text.match(/"cityCode"\s*:\s*"(\d+)"/);
        if (m) {
          const code = m[1];
          if (ADCODE_CITY[code]) area = ADCODE_CITY[code];
          else if (ADCODE_PROV[code.slice(0, 2)]) area = ADCODE_PROV[code.slice(0, 2)];
        }
      }
    } catch (e) {}
  }

  // 3) ip-api.com（中文，IPv4 市级较准）
  if (!area) {
    try {
      const res = await fetchWithTimeout("http://ip-api.com/json/" + ip + "?lang=zh-CN&fields=status,country,regionName,city", 4500);
      if (res.ok) {
        const d = await res.json();
        if (d && d.status === "success") {
          area = cleanCity(d.city) || cleanProv(d.regionName) || String(d.country || "");
        }
      }
    } catch (e) {}
  }

  // 4) 回退 Cloudflare 自带粗定位（只到省会/国家，不缓存以便下次重试第三方）
  if (!area) return geoArea(cf);

  if (area && env && env.KV) {
    try {
      await env.KV.put(cacheKey, area, { expirationTtl: 7 * 24 * 3600 });
    } catch (e) {}
  }
  return area;
}

function jsonResp(data, status, extraHeaders) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (extraHeaders) {
    Object.keys(extraHeaders).forEach((k) => headers.set(k, extraHeaders[k]));
  }
  return new Response(JSON.stringify(data), { status: status || 200, headers });
}

function safeEqual(a, b) {
  a = String(a || "");
  b = String(b || "");
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function sha16(value) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value)));
  return Array.from(new Uint8Array(buf).slice(0, 8))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const STATS_KEY = "stats:apps";
const LIKES_KEY = "stats:likes";
const RATING_KEY = "stats:rating";
const STATS_API = "https://appstore-stats-do.zzsndm.workers.dev";

function normRating(r) {
  const src = r && typeof r === "object" ? r : {};
  const dist = src.dist && typeof src.dist === "object" ? src.dist : {};
  return { count: Number(src.count) || 0, sum: Number(src.sum) || 0, dist };
}

async function statsApi(env, path, init) {
  const headers = new Headers((init && init.headers) || {});
  headers.set("x-stats-token", (env && env.STATS_API_TOKEN) || "");
  const res = await fetch(STATS_API + path, Object.assign({}, init, { headers }));
  if (!res.ok) throw new Error("stats api " + res.status);
  return res.json();
}

async function readStats(env) {
  try {
    const d = await statsApi(env, "/stats");
    if (d && d.ok) {
      return {
        total: Number(d.total) || 0,
        apps: d.apps || {},
        likes: d.likes && typeof d.likes === "object" ? d.likes : {},
        rating: normRating(d.rating),
      };
    }
  } catch (e) {}
  return readStatsKV(env);
}

async function recordDownload(env, id) {
  try {
    const d = await statsApi(env, "/dl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (d && d.ok) return { total: Number(d.total) || 0, apps: d.apps || {} };
  } catch (e) {}
  return recordDownloadKV(env, id);
}

async function recordLike(env, id, delta) {
  try {
    const d = await statsApi(env, "/like", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, delta }),
    });
    if (d && d.ok) return { likes: d.likes && typeof d.likes === "object" ? d.likes : {} };
  } catch (e) {}
  return recordLikeKV(env, id, delta);
}

async function recordRate(env, stars) {
  try {
    const d = await statsApi(env, "/rate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    if (d && d.ok) return { rating: normRating(d.rating) };
  } catch (e) {}
  return recordRateKV(env, stars);
}

async function recordRateKV(env, stars) {
  const kv = env.KV;
  let rating = normRating(null);
  if (!kv) return { rating };
  try {
    const raw = await kv.get(RATING_KEY);
    if (raw) rating = normRating(JSON.parse(raw));
  } catch (e) {}
  rating.count += 1;
  rating.sum += stars;
  rating.dist = rating.dist || {};
  rating.dist[stars] = (Number(rating.dist[stars]) || 0) + 1;
  try {
    await kv.put(RATING_KEY, JSON.stringify(rating));
  } catch (e) {}
  return { rating };
}

async function readStatsKV(env) {
  const kv = env.KV;
  const apps = {};
  let total = 0;
  let likes = {};
  let rating = normRating(null);
  if (!kv) return { total, apps, likes, rating };
  try {
    const rawL = await kv.get(LIKES_KEY);
    if (rawL) {
      const l = JSON.parse(rawL);
      if (l && typeof l === "object") likes = l;
    }
  } catch (e) {}
  try {
    const rawR = await kv.get(RATING_KEY);
    if (rawR) rating = normRating(JSON.parse(rawR));
  } catch (e) {}

  // 优先读取实时汇总键（get 比 list 更即时），避免刚下载完刷新丢计数
  try {
    const raw = await kv.get(STATS_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.apps && typeof d.apps === "object") {
        return { total: Number(d.total) || 0, apps: d.apps, likes, rating };
      }
    }
  } catch (e) {}

  // 回退：从历史下载事件 key 重新聚合（并写回汇总键）
  let cursor;
  while (true) {
    const opts = { prefix: "dl:", limit: 1000 };
    if (cursor) opts.cursor = cursor;
    const res = await kv.list(opts);
    const legacy = [];
    res.keys.forEach((k) => {
      const rest = k.name.slice(3);
      const idx = rest.indexOf(":");
      if (idx === -1) {
        if (rest) legacy.push(k.name);
        return;
      }
      const id = rest.slice(0, idx);
      if (!id) return;
      apps[id] = (apps[id] || 0) + 1;
      total += 1;
    });
    if (legacy.length) {
      const pairs = await Promise.all(
        legacy.map(async (name) => {
          const id = name.slice(3);
          const val = parseInt((await kv.get(name)) || "0", 10) || 0;
          return [id, Math.max(0, val)];
        })
      );
      pairs.forEach((p) => {
        if (!p[0] || !p[1]) return;
        apps[p[0]] = (apps[p[0]] || 0) + p[1];
        total += p[1];
      });
    }
    if (res.list_complete) break;
    cursor = res.cursor;
    if (!cursor) break;
  }
  if (total > 0) {
    try {
      await kv.put(STATS_KEY, JSON.stringify({ total, apps }));
    } catch (e) {}
  }
  return { total, apps, likes, rating };
}

async function recordLikeKV(env, id, delta) {
  const kv = env.KV;
  let likes = {};
  if (!kv) return { likes };
  try {
    const raw = await kv.get(LIKES_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && typeof d === "object") likes = d;
    }
  } catch (e) {}
  likes[id] = Math.max(0, (Number(likes[id]) || 0) + delta);
  try {
    await kv.put(LIKES_KEY, JSON.stringify(likes));
  } catch (e) {}
  return { likes };
}

async function recordDownloadKV(env, id) {
  const kv = env.KV;
  if (!kv) return { total: 0, apps: {} };
  let data = { total: 0, apps: {} };
  try {
    const raw = await kv.get(STATS_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.apps && typeof d.apps === "object") data = d;
    }
  } catch (e) {}
  data.apps[id] = (Number(data.apps[id]) || 0) + 1;
  data.total = (Number(data.total) || 0) + 1;
  await kv.put(STATS_KEY, JSON.stringify(data));
  // 同时保留独立事件 key 作为审计与兜底
  await kv.put("dl:" + id + ":" + Date.now().toString(36) + ":" + Math.random().toString(36).slice(2, 8), "1");
  return { total: data.total, apps: data.apps };
}

// ============ 反馈内容自动过滤：拦截广告引流、脏话辱骂、乱码刷屏等非正常反馈 ============
const FB_SPAM_RE = /(https?:\/\/|www\.|\.(?:com|cn|net|org|top|xyz|cc|vip|icu|club|shop)(?:\/|\b)|加(?:我|下)?(?:微信|微|vx|v信|qq|扣扣)|微信号|公众号|telegram|t\.me|刷单|兼职|日赚|返利|博彩|赌博|彩票|棋牌|色情|约炮|裸聊|成人(?:视频|网站)|外挂|破解版|代刷|引流|低价出|优惠券|seo)/i;
const FB_PROFANITY_RE = /(傻逼|傻b|煞笔|沙比|脑残|智障|操你|草泥马|尼玛|他妈的|去死|fuck|shit|bitch|asshole|(?:^|[^a-z])sb(?:[^a-z]|$))/i;

// 文本归一化：去掉零宽字符，全角转半角，避免用特殊字符绕过校验
function normalizeFeedback(raw) {
  return String(raw || "")
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "")
    .replace(/[\uFF01-\uFF5E]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
    .trim();
}

function isNormalFeedback(raw) {
  const s = normalizeFeedback(raw);
  if (!s) return false;
  let meaningful = "";
  try {
    meaningful = s.replace(/[\s\p{P}\p{S}\p{C}\p{Z}]/gu, "");
  } catch (e) {
    meaningful = s.replace(/[\s\W_]+/g, "");
  }
  // 至少要有 2 个有意义的字符，且不能是纯数字 / 纯符号
  if (meaningful.length < 2) return false;
  if (!/[\u4e00-\u9fffA-Za-z]/.test(meaningful)) return false;
  const compact = s.replace(/\s+/g, "");
  // 广告引流 / 网址 / 违禁词 / 脏话
  if (FB_SPAM_RE.test(s) || FB_PROFANITY_RE.test(compact)) return false;
  // 单字符刷屏（aaaaaaaa / 11111111 / ！！！！！！！）
  if (/(.)\1{7,}/u.test(compact)) return false;
  // 短片段重复刷屏（测试测试测试测试 / asdasdasd）
  if (/(.{1,8}?)\1{3,}/u.test(compact)) return false;
  // 字符重复度过高，疑似乱按键盘
  const chars = Array.from(meaningful);
  if (chars.length >= 8 && new Set(chars).size / chars.length < 0.2) return false;
  // 常见键盘乱码连串
  if (/(?:asdf|sdfg|dfgh|fghj|qwer|wert|erty|rtyu|zxcv|xcvb|cvbn|hjkl|uiop)/i.test(s)) return false;
  // 连续 6 个以上英文字母且完全没有元音，基本是乱码
  const latinRuns = s.match(/[A-Za-z]{6,}/g) || [];
  for (let i = 0; i < latinRuns.length; i++) {
    if (!/[aeiouAEIOU]/.test(latinRuns[i])) return false;
  }
  // 连续 8 个以上字母且出现 5 个以上连续辅音，基本是乱按键盘
  const wordRuns = s.match(/[A-Za-z]{8,}/g) || [];
  for (let j = 0; j < wordRuns.length; j++) {
    if (/[bcdfghjklmnpqrstvwxyz]{5,}/i.test(wordRuns[j])) return false;
  }
  return true;
}

async function handleFeedback(request, env) {
  const kv = env.KV;
  if (!kv) return jsonResp({ ok: false, error: "服务暂时不可用，请稍后再试" }, 503);

  let body = null;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return jsonResp({ ok: false, error: "内容过长" }, 413);
    body = JSON.parse(raw);
  } catch (e) {
    return jsonResp({ ok: false, error: "请求格式不正确" }, 400);
  }
  if (!body || typeof body !== "object") return jsonResp({ ok: false, error: "请求格式不正确" }, 400);

  // 蜜罐字段：机器人填了就直接假装成功，不落库
  if (body.hp) return jsonResp({ ok: true });

  const message = normalizeFeedback(body.message);
  const contact = String(body.contact || "").trim();
  if (!message) return jsonResp({ ok: false, error: "请先填写反馈内容" }, 400);
  if (message.length > 2000) return jsonResp({ ok: false, error: "反馈内容过长（最多 2000 字）" }, 400);
  if (contact.length > 200) return jsonResp({ ok: false, error: "联系方式过长" }, 400);
  // 垃圾内容（广告 / 乱码 / 刷屏 / 脏话）：照常返回提交成功，但直接丢弃不落库，后台看不到
  if (!isNormalFeedback(message)) return jsonResp({ ok: true });

  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (ip) {
    const rlKey = "fb_rl:" + (await sha16(ip));
    const hit = await kv.get(rlKey);
    if (hit) return jsonResp({ ok: false, error: "提交太快啦，请稍等几秒再试" }, 429);
    await kv.put(rlKey, "1", { expirationTtl: 10 });
  }

  // 记录反馈人的大概地区（复用 /api/ip 的多源定位与 KV 缓存）
  let area = "";
  const safeIp = /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : "";
  if (safeIp) {
    try { area = await lookupArea(env, safeIp, request.cf || {}); } catch (e) {}
  }

  const now = Date.now();
  const rid = now.toString(36) + Math.random().toString(36).slice(2, 10);
  const key = "fb:" + String(now).padStart(14, "0") + ":" + rid;
  const item = {
    id: rid,
    message,
    contact,
    time: now,
    iso: new Date(now).toISOString(),
    page: String(body.page || "").slice(0, 200),
    country: (request.cf && request.cf.country) || "",
    area: area,
    ip: ip,
    ua: (request.headers.get("User-Agent") || "").slice(0, 200),
  };
  await kv.put(key, JSON.stringify(item));
  return jsonResp({ ok: true });
}

async function handleAdminFeedback(env, request) {
  const kv = env.KV;
  if (!kv) return jsonResp({ ok: false, error: "服务暂时不可用" }, 503);
  let cursor;
  let keys = [];
  while (true) {
    const opts = { prefix: "fb:", limit: 1000 };
    if (cursor) opts.cursor = cursor;
    const res = await kv.list(opts);
    res.keys.forEach((k) => keys.push(k.name));
    if (res.list_complete) break;
    cursor = res.cursor;
    if (!cursor) break;
  }
  keys.sort().reverse();
  keys = keys.slice(0, 200);
  const items = (
    await Promise.all(
      keys.map(async (k) => {
        try {
          const v = await kv.get(k);
          if (!v) return null;
          const o = JSON.parse(v);
          o._key = k;
          return o;
        } catch (e) {
          return null;
        }
      })
    )
  ).filter(Boolean);
  items.sort((a, b) => (b.time || 0) - (a.time || 0));
  // 旧反馈没有 area 字段：按 IP 现场补算大概地区（分批并发，结果走 geo2 缓存）
  const cf = (request && request.cf) || {};
  const need = items
    .filter((it) => it && !it.area && it.ip && /^[0-9a-fA-F:.]{3,45}$/.test(it.ip))
    .slice(0, 60);
  for (let i = 0; i < need.length; i += 6) {
    await Promise.all(
      need.slice(i, i + 6).map(async (it) => {
        try {
          const a = await lookupArea(env, it.ip, cf);
          if (a) it.area = a;
        } catch (e) {}
      })
    );
  }
  return jsonResp({ ok: true, items });
}

// 删除单条反馈（管理端）
async function handleDeleteFeedback(env, url) {
  const kv = env.KV;
  if (!kv) return jsonResp({ ok: false, error: "服务暂时不可用" }, 503);
  const item = String(url.searchParams.get("item") || "").trim();
  if (!/^fb:\d{14}:[a-z0-9]{1,40}$/.test(item)) return jsonResp({ ok: false, error: "无效的反馈标识" }, 400);
  await kv.delete(item);
  return jsonResp({ ok: true });
}

async function handleApi(request, env, url, ctx) {
  const p = url.pathname;

  if (p === "/api/feedback") {
    if (request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    return handleFeedback(request, env);
  }

  if (p === "/api/dl") {
    if (request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    let body = null;
    try {
      body = await request.json();
    } catch (e) {
      return jsonResp({ ok: false, error: "请求格式不正确" }, 400);
    }
    const id = String((body && body.id) || "").trim();
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return jsonResp({ ok: false, error: "无效的应用 ID" }, 400);
    const stats = await recordDownload(env, id);
    return jsonResp({ ok: true, total: stats && stats.total, apps: (stats && stats.apps) || {} });
  }

  if (p === "/api/ip") {
    if (request.method !== "GET" && request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const cf = request.cf || {};
    const country = cf.country || "";
    const safeIp = /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : "";
    const area = await lookupArea(env, safeIp, cf);
    return jsonResp({ ok: true, ip: ip, country: country, area: area });
  }

  if (p === "/api/like") {
    if (request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    let body = null;
    try {
      body = await request.json();
    } catch (e) {
      return jsonResp({ ok: false, error: "请求格式不正确" }, 400);
    }
    const id = String((body && body.id) || "").trim();
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return jsonResp({ ok: false, error: "无效的应用 ID" }, 400);
    const delta = Number(body && body.delta) < 0 ? -1 : 1;
    const res = await recordLike(env, id, delta);
    return jsonResp({ ok: true, likes: (res && res.likes) || {} });
  }

  if (p === "/api/rate") {
    if (request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    let body = null;
    try {
      body = await request.json();
    } catch (e) {
      return jsonResp({ ok: false, error: "请求格式不正确" }, 400);
    }
    const stars = Number(body && body.stars);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return jsonResp({ ok: false, error: "评分必须是 1-5 星" }, 400);
    // 「一个用户只出现/评价一次」由前端 localStorage 控制；这里不做 IP 去重，避免共享出口 IP 的用户被误伤
    const res = await recordRate(env, stars);
    return jsonResp({ ok: true, rating: (res && res.rating) || normRating(null) });
  }

  if (p === "/api/stats") {
    if (request.method !== "GET") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    if (!env.KV) return jsonResp({ ok: false, error: "服务暂时不可用" }, 503);
    const stats = await readStats(env);
    return jsonResp({ ok: true, total: stats.total, apps: stats.apps, likes: stats.likes || {}, rating: stats.rating || normRating(null) });
  }

  if (p === "/api/admin/reset-stats") {
    if (request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    const expected = env.STORE_ADMIN_KEY || "";
    const supplied = url.searchParams.get("key") || request.headers.get("x-admin-key") || "";
    if (!expected || !safeEqual(supplied, expected)) {
      return jsonResp({ ok: false, error: "无权限，管理密钥不正确" }, 401);
    }
    try {
      await statsApi(env, "/reset", { method: "POST" });
      return jsonResp({ ok: true });
    } catch (e) {
      return jsonResp({ ok: false, error: "重置失败" }, 500);
    }
  }

  if (p === "/api/admin/stats" || p === "/api/admin/feedback") {
    const allowDelete = p === "/api/admin/feedback" && request.method === "DELETE";
    if (request.method !== "GET" && !allowDelete) return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    const expected = env.STORE_ADMIN_KEY || "";
    const supplied = url.searchParams.get("key") || request.headers.get("x-admin-key") || "";
    if (!expected || !safeEqual(supplied, expected)) {
      return jsonResp({ ok: false, error: "无权限，管理密钥不正确" }, 401);
    }
    if (p === "/api/admin/feedback") {
      if (allowDelete) return handleDeleteFeedback(env, url);
      return handleAdminFeedback(env, request);
    }
    const stats = await readStats(env);
    const apps = Object.keys(stats.apps)
      .map((id) => ({ id, count: stats.apps[id] }))
      .sort((a, b) => b.count - a.count);
    return jsonResp({ ok: true, total: stats.total, apps, likes: stats.likes || {}, rating: stats.rating || normRating(null) });
  }

  if (p === "/api/up-notice") {
    if (request.method !== "GET") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    if (!env.KV) return jsonResp({ ok: true });
    try {
      const raw = await env.KV.get("dyn:notice");
      if (!raw) return jsonResp({ ok: true });
      const n = JSON.parse(raw);
      return jsonResp({ ok: true, key: n.key || "", items: Array.isArray(n.items) ? n.items : [] });
    } catch (e) {
      return jsonResp({ ok: true });
    }
  }

  if (p === "/api/dyn-apps") {
    if (request.method !== "GET") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    if (!env.KV) return jsonResp({ ok: true, apps: [] });
    try {
      const raw = await env.KV.get("dyn:apps");
      return jsonResp({ ok: true, apps: raw ? JSON.parse(raw) : [] });
    } catch (e) {
      return jsonResp({ ok: true, apps: [] });
    }
  }

  if (p === "/api/auto-publish") {
    if (request.method !== "POST") return jsonResp({ ok: false, error: "Method Not Allowed" }, 405);
    return handleAutoPublish(request, env);
  }

  return jsonResp({ ok: false, error: "Not Found" }, 404);
}

// ============ 云端自动上架（GitHub Actions OIDC 鉴权 + KV 动态数据） ============
const GH_OIDC_ISSUER_JWKS = "https://token.actions.githubusercontent.com/.well-known/jwks";
const AUTO_PUBLISH_AUD = "appstore-autopublish";
const AUTO_PUBLISH_REPO = "zhangyuceozz/app-store";

function b64urlToBytes(s) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function verifyGitHubOIDC(token, opts) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length !== 3) return null;
    const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
    if (!header || header.alg !== "RS256" || !header.kid) return null;
    let jwks = opts && opts.jwks;
    if (!jwks) {
      const res = await fetch(GH_OIDC_ISSUER_JWKS, { cf: { cacheTtl: 300 } });
      if (!res.ok) return null;
      jwks = await res.json();
    }
    const jwk = (jwks.keys || []).find((k) => k.kid === header.kid && k.kty === "RSA");
    if (!jwk) return null;
    const key = await crypto.subtle.importKey(
      "jwk",
      { kty: jwk.kty, n: jwk.n, e: jwk.e },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const data = new TextEncoder().encode(parts[0] + "." + parts[1]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlToBytes(parts[2]), data);
    if (!ok) return null;
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now - 120) return null;
    if (payload.nbf && payload.nbf > now + 120) return null;
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (aud.indexOf(AUTO_PUBLISH_AUD) === -1) return null;
    if (payload.repository !== AUTO_PUBLISH_REPO) return null;
    if (payload.ref !== "refs/heads/main") return null;
    if (["schedule", "workflow_dispatch", "push"].indexOf(String(payload.event_name || "")) === -1) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

function cleanStr(v, max) {
  return String(v == null ? "" : v).slice(0, max);
}

async function handleAutoPublish(request, env) {
  if (!env.KV) return jsonResp({ ok: false, error: "服务暂时不可用" }, 503);
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const claims = await verifyGitHubOIDC(token);
  if (!claims) return jsonResp({ ok: false, error: "未授权" }, 401);
  let body = null;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResp({ ok: false, error: "请求格式不正确" }, 400);
  }
  if (!body || typeof body !== "object") return jsonResp({ ok: false, error: "请求格式不正确" }, 400);

  let curApps = [];
  try {
    curApps = JSON.parse((await env.KV.get("dyn:apps")) || "[]");
    if (!Array.isArray(curApps)) curApps = [];
  } catch (e) {
    curApps = [];
  }

  const appsIn = Array.isArray(body.apps) ? body.apps : [];
  const added = [];
  for (let i = 0; i < appsIn.length && i < 10; i++) {
    const a = appsIn[i];
    if (!a || typeof a !== "object") continue;
    const id = cleanStr(a.id, 64);
    if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(id)) continue;
    const downloads = (Array.isArray(a.downloads) ? a.downloads : []).slice(0, 8).map((d) => ({
      platform: cleanStr(d && d.platform, 60),
      file: cleanStr(d && d.file, 300),
      size: cleanStr(d && d.size, 20),
    })).filter((d) => d.file.indexOf("/dl/apps/" + id + "/download/") === 0);
    if (!downloads.length) continue;
    const entry = {
      id: id,
      name: cleanStr(a.name, 60) || id,
      category: cleanStr(a.category, 20) || "实用工具",
      date: cleanStr(a.date, 10),
      tagline: cleanStr(a.tagline, 120),
      description: cleanStr(a.description, 1500),
      icon: "apps/" + id + "/icon.webp",
      preview: "apps/" + id + "/preview.webp",
      downloads: downloads,
      install: (Array.isArray(a.install) ? a.install : []).slice(0, 8).map((s) => cleanStr(s, 300)),
      usage: (Array.isArray(a.usage) ? a.usage : []).slice(0, 8).map((s) => cleanStr(s, 300)),
    };
    curApps = curApps.filter((x) => x && x.id !== id);
    curApps.push(entry);
    added.push(id);
  }
  if (curApps.length > 300) curApps = curApps.slice(curApps.length - 300);
  await env.KV.put("dyn:apps", JSON.stringify(curApps));

  const mapIn = body.map && typeof body.map === "object" ? body.map : {};
  if (Object.keys(mapIn).length) {
    let curMap = {};
    try {
      curMap = JSON.parse((await env.KV.get("dyn:map")) || "{}");
      if (!curMap || typeof curMap !== "object") curMap = {};
    } catch (e) {
      curMap = {};
    }
    Object.keys(mapIn).slice(0, 30).forEach((k) => {
      if (!/^[A-Za-z0-9._+\- ]{1,140}$/.test(k)) return;
      const v = String(mapIn[k] || "");
      if (!/^(https?:\/\/|\/)[^\s]+$/.test(v)) return;
      curMap[k] = v;
    });
    if (Object.keys(curMap).length > 400) {
      const keys = Object.keys(curMap);
      const trimmed = {};
      keys.slice(keys.length - 400).forEach((k) => { trimmed[k] = curMap[k]; });
      curMap = trimmed;
    }
    await env.KV.put("dyn:map", JSON.stringify(curMap));
  }

  const images = Array.isArray(body.images) ? body.images : [];
  for (let i = 0; i < images.length && i < 20; i++) {
    const img = images[i] || {};
    const id = cleanStr(img.id, 64);
    const kind = img.kind === "icon" ? "icon" : (img.kind === "preview" ? "preview" : "");
    if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(id) || !kind) continue;
    const b64 = String(img.b64 || "");
    if (!b64 || b64.length > 8000000) continue;
    try {
      const bytes = b64urlToBytes(b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
      await env.KV.put("dyn:img:" + id + ":" + kind, bytes.buffer);
    } catch (e) {}
  }

  const notice = body.notice;
  if (notice && typeof notice === "object" && Array.isArray(notice.items)) {
    const items = notice.items.slice(0, 6).map((it) => ({
      id: cleanStr(it && it.id, 64),
      name: cleanStr(it && it.name, 60),
    })).filter((it) => /^[a-z0-9][a-z0-9-]{1,62}$/.test(it.id) && it.name);
    if (items.length) {
      await env.KV.put("dyn:notice", JSON.stringify({
        key: cleanStr(notice.key, 40) || "up-notice",
        items: items,
      }));
    }
  }

  return jsonResp({ ok: true, added: added, total: curApps.length });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 旧管理后台地址 → 新地址 /78
    if (url.pathname === "/admin" || url.pathname === "/admin.html") {
      return Response.redirect(url.origin + "/78" + url.search, 302);
    }

    // 云端自动上架渲染：把 KV 里的动态应用合并进 /apps.js
    if (url.pathname === "/apps.js" && request.method === "GET") {
      if (env.KV) {
        try {
          const raw = await env.KV.get("dyn:apps");
          const dynApps = raw ? JSON.parse(raw) : [];
          if (Array.isArray(dynApps) && dynApps.length) {
            const assetResp = await env.ASSETS.fetch(request);
            if (assetResp.ok) {
              let text = await assetResp.text();
              const staticIds = new Set();
              const idRe = /"?id"?\s*:\s*"([^"]+)"/g;
              let mm;
              while ((mm = idRe.exec(text))) staticIds.add(mm[1]);
              const seenDyn = new Set();
              const extra = dynApps.filter((a) => {
                if (!a || !a.id || staticIds.has(a.id) || seenDyn.has(a.id)) return false;
                seenDyn.add(a.id);
                return true;
              });
              const idx = text.lastIndexOf("];");
              if (extra.length && idx !== -1) {
                const head = text.slice(0, idx).replace(/[\s,]+$/, "");
                text = head + ",\n" + extra.map((a) => JSON.stringify(a)).join(",\n") + "\n];" + text.slice(idx + 2);
                return new Response(text, {
                  status: 200,
                  headers: {
                    "Content-Type": "application/javascript; charset=utf-8",
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                  },
                });
              }
            }
          }
        } catch (e) {}
      }
      return env.ASSETS.fetch(request);
    }

    // 云端自动上架应用的图标 / 预览图从 KV 读取
    const dynImg = url.pathname.match(/^\/apps\/([a-z0-9][a-z0-9-]{1,62})\/(icon|preview)\.webp$/);
    if (dynImg && request.method === "GET" && env.KV) {
      try {
        const buf = await env.KV.get("dyn:img:" + dynImg[1] + ":" + dynImg[2], "arrayBuffer");
        if (buf) {
          return new Response(buf, {
            status: 200,
            headers: {
              "Content-Type": "image/webp",
              "Cache-Control": "public, max-age=86400",
              "X-Content-Type-Options": "nosniff",
            },
          });
        }
      } catch (e) {}
    }

    // /api/ → 动态数据接口
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url, ctx);
    }

    // /dl/ → 下载反代
    const dlMatch = url.pathname.match(/^\/dl(\/.*)$/);
    if (dlMatch) {
      const path = dlMatch[1]; // => /apps/...
      if (!path.startsWith("/apps/") || path.includes("..")) {
        return new Response("Not Found", { status: 404 });
      }
      const fname = path.split("/").pop();
      let upstreamPath = MAP[fname];
      if (!upstreamPath && env.KV) {
        try {
          const dynMap = JSON.parse((await env.KV.get("dyn:map")) || "{}");
          if (dynMap && typeof dynMap === "object") upstreamPath = dynMap[fname];
        } catch (e) {}
      }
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