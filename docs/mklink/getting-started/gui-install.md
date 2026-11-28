# 安装上位机与 AI Skill

MKLink 提供两种互补的安装方式，你可以按使用习惯只装一种，也可以同时安装（两者通过**共享后台**协同，不会互相冲突）：

| 方式 | 适合谁 | 包含内容 | 是否需要配置 Python |
| --- | --- | --- | :---: |
| **方式一：桌面上位机安装包（推荐新手）** | 想直接点界面完成烧录、看波形、看 RTT、串口调试 | 桌面客户端 + 内置后台服务 + 完整 Web 界面 + 自动检查更新 | **不需要**（开箱即用） |
| **方式二：完整 AI Skill（推荐 AI 协作）** | 想让 Codex、Claude Code、Cursor 等 AI 助手直接操作 MKLink 调试硬件 | 完整 Skill 指令 + MCP 服务 + Python CLI + Web GUI + 内置 FLM/Pack 资源 | 需要 Python（AI 可自动装好） |

!!! info "桌面应用与 AI Skill 相互独立"
    安装桌面上位机后即可直接使用全部图形功能，但不等于 AI 客户端已接入 MCP 工具；同样，只装 AI Skill 也可以通过浏览器使用同一套 Web 界面。

---

## 方式一：安装桌面上位机（开箱即用）

1. 打开 **[官方下载中心](https://download.microkeenai.com/)**（优先腾讯云高速下载，提供 [GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest) 备用）。
2. 按操作系统选择安装包：
   - **Windows x64**：下载 `*-Setup.exe` 双击安装（自带后台环境，无需 Python / Node / Rust）。
   - **macOS**：按芯片架构选择 Apple Silicon 或 Intel 对应的 `.dmg`（注：Mac 包当前使用 ad-hoc 签名，首次打开按系统安全提示放行）。
   - **Linux x64**：选择 `.deb` 或 `.AppImage`。
3. 插入 MKLink 下载器，启动 **MKLink AI Probe** 桌面应用。
4. 在顶部或 **配置** 页确认状态为 **“后端正常”**，即可选择下载器并连接。

!!! tip "后续升级"
    桌面应用支持自动检查正式版更新；发现新版本时，可点击提示中的 **“立即安装”** 完成升级。若下载器正在执行固件升级，安装程序会自动等待其完成。

---

## 方式二：一句话让 AI 安装完整 Skill 与 MCP

如果你正在使用支持本机文件与命令执行的 AI 助手（如 **Codex、Claude Code、Cursor** 等），把下面这段完整提示词直接发给它即可：

> 请从 https://github.com/MicroKeen/Mklink-AI-Probe （备用镜像：https://gitee.com/Aladdin-Wang/Mklink-AI-Probe ）安装或更新 MKLink AI Probe 最新正式版。优先从 https://download.microkeenai.com/ 下载完整 Skill 发布包，保留 GitHub/Gitee 备用，不要用 GitHub 自动生成的源码 ZIP 或只复制 SKILL.md 替代。
>
> 请按照包内 `SKILL.md` 和 `references/install.md` 将完整 Skill 安装到当前用户的用户级 Skill 目录，安装 Web GUI、MCP 及运行所需的全部依赖，执行依赖导入自检、内置 FLM 目录自检，并生成本机 `mcp-config` 供当前 AI 客户端接入。
>
> 同时帮我生成快速启动网页（优先写入卷标为 `MICROKEEN` 的下载器 U 盘，未检测到下载器时写入用户桌面）。
>
> 最后启动并验证界面显示“后端正常”，向我报告 Skill 版本、内置 FLM 数量、MCP 配置状态、快速启动页位置与当前可发现的下载器；涉及烧录、供电或保护配置时先说明操作内容，不要自动执行。

安装完成后，**重开一个新对话**（让客户端加载刚配置的 MCP），直接对 AI 说：

> 用 MKLink 看看当前连着什么下载器和板子，打开界面让我看一下。

**第一步：把安装提示词直接发给 AI（点击图片可全屏放大）：**

![第一步：在 AI 客户端一句话安装完整 MKLink Skill](../../images/mklink/v052/ai-install-skill-prompt.png)

**第二步：重启 AI 客户端后，直接用中文对话开始使用：**

![第二步：安装完成后直接问 AI 开始使用](../../images/mklink/v052/ai-first-use-chat.png)

如果网络受限或希望手动下包，只需先到官方下载中心下载完整 Skill 压缩包（`*-Skill.zip`），再把压缩包路径直接交给 AI 完成安装、依赖与 MCP 配置（无需手敲 Python 命令），详见 [安装与更新 Skill（含 MCP 配置）](../../embedded-ai/getting-started/skill.md)。

---

## 确认安装成功的 3 个标志

无论采用桌面版还是浏览器 Web 入口，成功启动后应看到：

1. 顶部主导航包含 **配置、仪表盘、在线烧录、脱机烧录、远程服务**；
2. 状态栏显示 **“后端正常”**；
3. 插入 MKLink 后，在 **配置 → 本地设备** 中可以看到对应下载器及序列号/端口。

![MKLink 0.5.2 本地设备配置页面](../../images/mklink/v052/config-local-v052.png)

---

## 常见启动问题排查

| 现象 | 处理方法 |
| --- | --- |
| 双击快速启动页没反应 | 允许浏览器打开本地关联程序；仍无反应时直接让 AI 重新生成快速启动网页 |
| 页面一直停在启动页或提示“无法连接本地服务” | 检查后台是否被安全软件拦截；桌面版可从系统托盘/菜单栏恢复或重启应用；旧地址失效时请用本次启动生成的新入口 |
| 桌面版能用，但 AI 说不知道 MKLink 工具 | 桌面版与 AI Skill 相互独立，请按 [安装与更新 Skill](../../embedded-ai/getting-started/skill.md) 完成完整 Skill 与 MCP 配置并重启 AI 客户端 |
| 找不到下载器 | 更换支持数据传输的 USB 线，检查设备管理器是否正常枚举 `CMSIS-DAP` 与 `MKLink Python Console` 端口 |

---

**下一步**：[连接硬件与配置工程](project-config.md) · [下载器固件升级](../flashing/firmware-upgrade.md) · [官方下载中心](https://download.microkeenai.com/)
