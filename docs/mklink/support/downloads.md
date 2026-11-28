# 下载、校验与版本说明

> **统一官方下载入口**：**[打开官方下载中心（download.microkeenai.com）](https://download.microkeenai.com/)**

官方下载中心优先通过腾讯云高速分发，提供最新正式版及历史正式版切换，并附带完整文件大小与 SHA-256 校验值；GitHub Releases 作为同步备用入口。最新版本号、发布日期与更新日志始终以 **[官方下载中心](https://download.microkeenai.com/)** 与 **[GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest)** 为准。

---

## 一、资源分类与选用指南

| 资源类型 | 面向场景 | 如何选择 |
| --- | --- | --- |
| **桌面上位机安装包** | 直接使用图形界面调试 | Windows 选 `*-Setup.exe`；macOS 按 Apple Silicon / Intel 选 `.dmg`；Linux x64 选 `.deb` / `.AppImage`（以当前正式发布页实际提供的平台为准） |
| **完整 AI Skill** | 让 Codex / Claude Code / Cursor 等 AI 操作 MKLink | 下载 `*-Skill.zip`（内置常用 FLM、Pack/SVD 与 Web 前端资源），**不可用 GitHub 源码 ZIP 替代** |
| **下载器固件** | 升级 MKLink 自身固件 | 严格按 **MKLink V3 (`.uf2`)**、**普通 MKLink V4 (`.uf2`)**、**HPMLink V4 (`.uf2`)** 三类区分，禁止混刷 |
| **Windows Site Agent** | 现场工控机 / 远程实验室部署 | 下载 `*-windows-x86_64-portable.zip`，用于受认证的远程调试接入 |

---

## 二、开源仓库与综合资料包

| 项目 | GitHub（主维护） | Gitee（历史镜像） | 说明 |
| --- | --- | --- | --- |
| **MKLink AI Probe（上位机 / Skill / MCP）** | [MicroKeen/Mklink-AI-Probe](https://github.com/MicroKeen/Mklink-AI-Probe) | [Aladdin-Wang/Mklink-AI-Probe](https://gitee.com/Aladdin-Wang/Mklink-AI-Probe) | 新版正式发布统一在 `MicroKeen` 组织下维护；原 `Aladdin-Wang` GitHub 仓库已停更；Gitee 仅保留历史附件 |
| **MicroBoot 开源框架与文档** | [Aladdin-Wang/MicroBoot](https://github.com/Aladdin-Wang/MicroBoot) | — | BootLoader 框架源码与本站点文档源码 |

- **综合资料网盘备份**：[百度网盘 MKLink 开发资料](https://pan.baidu.com/s/1Dr8Ss16cBRWXtQpyOGrROg?pwd=zyo0)（提取码：`zyo0`，包含历史资料、示例文档与辅助工具；最新版软件与固件请优先使用 [官方下载中心](https://download.microkeenai.com/)）。

---

## 三、常见文件后缀速查

| 文件后缀 | 作用 | 注意事项 |
| --- | --- | --- |
| `.uf2` | MKLink V3 / V4 / HPMLink V4 固件 | 严格核对型号与 Family ID，通过上位机或 `CHERRYUF2` 升级 |
| `.FLM` | Arm Cortex-M Flash 下载算法 | 上位机已内置常用芯片算法；冷门芯片可补充导入厂商 Pack / FLM |
| `.hex` | 带地址信息的目标程序镜像 | 地址记录在文件内部，在线/脱机烧录自动识别地址段 |
| `.bin` | 纯二进制目标程序镜像 | 烧录时必须填写与链接脚本一致的起始基地址 |
| `.axf` / `.elf` / `.out` | 含 DWARF 调试符号的文件 | 用于 SuperWatch 变量名、RTT 自动找址与 HardFault 源码定位，**必须与板上固件来自同一次编译** |
| `.mklog` | MKLink 录制日志文件 | 用于 RTT / SuperWatch 同窗口回放，SuperWatch 支持导出 `.xlsx` Excel，RTT 支持导出 `.txt` |

---

## 四、生产与版本管理建议

1. 产线与正式项目务必记录软件版本、下载器固件版本、目标固件 SHA-256 与算法来源。
2. 切勿使用来路不明的群转固件或未经校验的算法文件。
3. 升级包、目标固件和脱机任务脚本分目录留档，避免误刷。
4. 遇到版本疑问或疑似缺陷，请先在上位机 **配置 → 后台管理 → 导出诊断包** 保留现场，再到 [售后服务与交流群](after-sales.md) 或 [GitHub Issues](https://github.com/MicroKeen/Mklink-AI-Probe/issues) 反馈。

---

**相关指南**：[安装上位机与 AI Skill](../getting-started/gui-install.md) · [下载器固件升级](../flashing/firmware-upgrade.md) · [常见问题](faq.md)
