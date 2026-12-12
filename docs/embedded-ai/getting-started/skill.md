# 安装与更新 MKLink Skill（含 MCP 配置）

完整 **MKLink Skill** 让 AI 助手（Codex、Claude Code、Gemini 反重力等）直接通过共享后台操作 MKLink，并与上位机同步看同一份波形、RTT 和串口数据。

> **不用手敲 Python 命令**：在线或离线安装都可以直接交给 AI 自动完成。**切勿只复制 `SKILL.md` 或用 GitHub 源码 ZIP 替代完整 `*-Skill.zip` 发布包**（完整包才内置 FLM 算法、外设 SVD 和前端资源）。

---

## 一、在线安装（推荐）：发一句话给 AI

把下面这段提示词发给 **Codex / Claude Code / Gemini 反重力**：

> 请从 https://github.com/MicroKeen/Mklink-AI-Probe 安装或更新 MKLink AI Probe 最新正式版。优先从 https://download.microkeenai.com/ 下载完整 Skill 发布包，仅在腾讯云不可用时回退到 MicroKeen GitHub Releases，不要用 GitHub 自动生成的源码 ZIP 或只复制 SKILL.md 替代。
>
> 请按照包内 `SKILL.md` 和 `references/install.md` 将完整 Skill 安装到当前用户的用户级 Skill 目录，安装 Web GUI、MCP 及运行所需的全部依赖，执行依赖导入自检、内置 FLM 目录自检，并配置好本机 `mklink` MCP 供当前 AI 客户端接入。
>
> 同时帮我生成快速启动网页（优先写入卷标为 `MICROKEEN` 的下载器 U 盘，未检测到下载器时写入用户桌面）。
>
> 最后启动并验证界面显示“后端正常”，向我报告 Skill 版本、内置 FLM 数量、MCP 配置状态、快速启动页位置与当前可发现的下载器；涉及烧录、供电或保护配置时先说明操作内容，不要自动执行。

![第一步：发送安装提示词，AI 自动完成下载、依赖与 MCP 配置](../../images/mklink/v052/ai-install-skill-prompt.png)

![第二步：重启 AI 客户端后直接中文对话开始使用](../../images/mklink/v052/ai-first-use-chat.png)

---

## 二、网络受限：手动下包后交给 AI 离线安装

1. 打开 **[官方下载中心](https://download.microkeenai.com/)**（备用：[GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest)），下载最新完整 Skill 压缩包（`MKLink-AI-Probe-Skill-<版本>.zip`）。
2. 把本地压缩包路径发给 AI（把路径换成你实际保存的位置）：

> 我已经手动下载好了 MKLink 完整 Skill 压缩包，路径是 `D:\Downloads\MKLink-AI-Probe-Skill.zip`。
>
> 请按包内 `SKILL.md` 和 `references/install.md` 帮我完成安装：
> 1. 解压安装到当前用户的用户级 Skill 目录；
> 2. 自动安装 Web GUI、MCP 与运行所需依赖；
> 3. 完成依赖导入和内置 FLM 自检；
> 4. 配置好本机 `mklink` MCP（保留我原有其他 MCP）并生成快速启动网页。
>
> 完成后向我汇报 Skill 版本、内置 FLM 数量、MCP 配置状态与启动验证结果。

3. **重启 AI 客户端（或新开会话）**，发送一句验收：

> 用 MKLink 看看当前连着什么下载器和板子，确认后台和 MCP 状态正常。

---

## 三、如何更新版本

随时对 AI 说 `检查 MKLink 有没有新正式版，告诉我更新了什么`（离线环境下载新版 `*-Skill.zip` 交给 AI 覆盖安装即可）。

更新时记住 3 步避免旧进程占用：
1. 先停掉正在跑的采集或烧录；
2. 在 **配置 → 后台设置 → 运行环境** 退出旧后台，更新后**重启 AI 客户端**；
3. 重连下载器后，如提示下载器固件有更新，再按 [下载器固件升级](../../mklink/flashing/firmware-upgrade.md) 单独确认升级。

---

**下一步**：[AI 与 GUI 共享数据流协作](interfaces.md) · [第一次把工程交给 AI](first-project.md) · [安全边界与连接排障](safety.md)
