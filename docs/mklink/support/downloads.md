# 下载、校验与版本说明

> **官方下载中心（主渠道）**：**[https://download.microkeenai.com/](https://download.microkeenai.com/)**（腾讯云高速下载，附 SHA-256 校验值；备用：[GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest)）

---

## 一、怎么选安装包

| 资源 | 用途 | 说明 |
| --- | --- | --- |
| **桌面上位机安装包** | 点界面完成烧录、波形、RTT、串口 | Windows 下载 `*-Setup.exe`；macOS / Linux 以发布页实际提供为准 |
| **完整 AI Skill** | 让 Codex / Claude Code / Gemini 反重力操作 MKLink | 下载 `*-Skill.zip`（内置 FLM、原厂器件包/SVD 与前端资源），**勿用 GitHub 源码 ZIP 替代** |
| **下载器固件** | 升级 MKLink V3 / V4 自身固件 | 按设备型号下载对应 `.uf2`，V3 与 V4 不可混刷 |
| **Windows Site Agent** | 现场工控机远程调试部署 | 下载 `*-windows-x86_64-portable.zip` |

- **开源仓库**：[MicroKeen/Mklink-AI-Probe](https://github.com/MicroKeen/Mklink-AI-Probe)（上位机与 Skill） · [Aladdin-Wang/MicroBoot](https://github.com/Aladdin-Wang/MicroBoot)（BootLoader 与本文档）
- **资料网盘备份**：[百度网盘 MKLink 开发资料](https://pan.baidu.com/s/1Dr8Ss16cBRWXtQpyOGrROg?pwd=zyo0)（提取码：`zyo0`；软件与固件请始终以官方下载中心为准）

---

## 二、常见文件后缀速查

| 后缀 | 作用 | 注意 |
| --- | --- | --- |
| `.uf2` | MKLink 下载器固件 | 通过上位机或 `CHERRYUF2` 盘升级 |
| `.FLM` | Arm Cortex-M 烧录算法 | 常用芯片已内置，冷门芯片可手动导入 `.pack` / `.FLM` |
| `.hex` / `.bin` | 目标芯片程序镜像 | `.hex` 自带地址；`.bin` 烧录时需填起始基址 |
| `.axf` / `.elf` / `.out` | 工程调试符号文件 | 看变量、RTT 自动找址与 HardFault 定位源码必需，须与板上固件同次编译 |
| `.MKP` | 原生脱机烧录包 | V3 放根目录 `MKLINK.MKP`；V4 支持多目录自选文件名 |
| `.mkkey` | 加密限次制包凭据 | 制包方离线妥善保管，**切勿交给代工厂或外泄** |
| `.MKS` / `.STA` | 脱机计数文件 | `.MKS` 随加密包留原目录；已有工位升级普通序列号包时**保留各自的 `.STA`** |
| `.mklog` | 录制日志文件 | 用于 RTT / SuperWatch / 串口离线回放、导出 Excel 或 TXT |

---

**相关指南**：[安装上位机与 AI Skill](../getting-started/gui-install.md) · [下载器固件升级](../flashing/firmware-upgrade.md) · [常见问题](faq.md)
