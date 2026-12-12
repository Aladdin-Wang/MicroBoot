# 售后服务、诊断包与交流群

买到 MKLink 只是起点。把在线/脱机烧录、SuperWatch、RTT、故障定位与 AI 协作真正跑通到日常工程中，是我们持续维护文档和工具的目标。

---

## 一、遇到问题怎么最快定位（推荐先导诊断包）

在重新拔插下载器或关闭上位机之前，建议优先导出诊断现场，可以省去大量反复确认：

1. 打开上位机，进入 **配置 → 后台设置 → 运行环境 → 导出诊断包**，保存带时间戳的连接、能力协商、错误和重连记录；
2. 记录以下关键背景信息：
   - **MKLink 型号与固件版本**（如 MKLink V3 / V4 及固件版本号）；
   - **上位机 / Skill 版本**与操作系统（Windows / macOS / Linux）；
   - **目标芯片精确型号**（如 `STM32F103RET6`、`HPM6E80`）；
   - **复现步骤、现象描述与关键截图**（烧录问题请附固件格式、起始地址和校验结果）。

![在配置 → 后台设置的运行环境与诊断与任务记录中导出诊断包保存排查现场](../../images/mklink/v054/config-backend-settings.png)

!!! warning "公开提交前请注意隐私脱敏（严禁上传 `.mkkey` 凭据）"
    在公开群聊或 GitHub Issues 上传诊断包、日志或截图前，请务必检查并移除：**`.mkkey` 脱机加密配对凭据（严禁上传）**、设备序列号、私有工程绝对路径、私有固件/源码以及远程访问令牌。你也可以先让 AI 助手帮你分析诊断包并整理脱敏后的反馈摘要。

- **开源缺陷与功能建议统一入口**：[MicroKeen/Mklink-AI-Probe Issues](https://github.com/MicroKeen/Mklink-AI-Probe/issues)

---

## 二、加入嵌入式 AI 交流群与获取售后支持

欢迎扫码添加微信，备注 **“加群”** 或 **“MKLink 售后”**。群内围绕真实工程落地交流：MCU 烧录与量产、RTOS 调度、RTT 与 SuperWatch 波形调参、HardFault 排查，以及如何让 AI 助手与 MKLink 形成硬件闭环。

![微信二维码，添加时备注加群](../../images/mklink/support/wechat-contact.jpg)

---

## 三、常用直达入口

- [官方下载中心](https://download.microkeenai.com/)
- [安装上位机与 AI Skill](../getting-started/gui-install.md)
- [下载器固件升级](../flashing/firmware-upgrade.md)
- [常见问题与排障](faq.md)
- [嵌入式 AI 使用概览](../../embedded-ai/overview.md)
