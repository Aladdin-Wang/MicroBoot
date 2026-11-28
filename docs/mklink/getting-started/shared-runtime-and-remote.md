# 共享后台、单探针并行与远程调试（Site Agent）

本页介绍 MKLink 0.5.x 的三项工程级核心底座能力：**单探针并行调试**、**多下载器与后台管理（含诊断包导出）**，以及面向实验室/现场工控机的 **Site Agent 远程调试**。

---

## 一、单探针并行：IDE 调试 + SuperWatch + RTT 同时运行

过去调板子最常见的痛点是“抢下载器”——在 Keil 里开着在线调试，就不得不关掉波形工具和 RTT 终端。

MKLink V3 / V4 配套固件在底层打通了双通道协调调度：使用**同一只探针**，Keil / IAR 走标准 **USB CMSIS-DAP** 接口，上位机 SuperWatch 与 RTT 经共享后台走 **USB CDC / MUX** 通道，由下载器固件统一仲裁访问同一个调试接口（V3 仅支持 Arm SWD；**仅 V4 / HPMLink V4 支持先楫 HPM JTAG，V3 不支持 HPM**）。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/arch-parallel-debug.png">
    <source src="../../../assets/videos/mklink/10-parallel-debug-architecture.mp4" type="video/mp4">
  </video>
  <figcaption>原理动画：单只 MKLink 同时承载 IDE 在线调试（CMSIS-DAP）与 SuperWatch / RTT（CDC MUX）</figcaption>
</figure>

![IDE 在线调试、SuperWatch 与 RTT 单探针并行架构图](../../images/mklink/v052/arch-parallel-debug.png)

!!! note "并行调试的真实边界"
    - 无需来回关闭工具或反复拔插，即可一边在 IDE 看代码，一边在上位机持续看波形和 RTT 日志；
    - 多路任务共享物理 SWD/JTAG 带宽；当 IDE 命中**断点停核**时，由 MCU CPU 周期更新的变量自然暂停变化，观察曲线时请结合内核运行状态理解。

---

## 二、共享后台、多下载器别名与后台管理

MKLink AI Probe 采用 **单探针独立共享后台** 设计：

1. **一台下载器一个后台，多人/多端共享**：同一台 MKLink 的桌面窗口、浏览器页面、AI（MCP / CLI）与 Python SDK 共享同一个后台与设备连接；同时操作多台开发板时，打开多个窗口分别选择各自下载器即可，互不干扰。
2. **USB 序列号身份 + 本机别名**：按 VID/PID + 唯一 USB 序列号绑定探针（不惧 Windows 重启或换口导致的 COM 号变化），在 **配置 → 后台管理** 中可为每台设备设置本机别名（例如“电机板”“网关板”）。
3. **后台管理页的 5 项常用控制**：

| 操作 | 作用 | 适用场景 |
| --- | --- | --- |
| **结束会话** | 仅断开选中的某个 AI / CLI / SDK 客户端会话 | 某旧 AI 会话仍占着订阅，需释放其订阅权 |
| **停止采集** | 停止当前共享的 RTT / SuperWatch / Trace 采集流 | 准备执行烧录、切时钟或读选项字节前 |
| **释放下载器** | 结束目标会话、停止采集并释放硬件连接（保留窗口） | 需要把下载器交给其他独立软件使用 |
| **退出后台** | 正常关闭当前下载器对应的后台服务进程 | 切换工程目录或更新软件/Skill 后重启干净后台 |
| **导出诊断包** | 一键导出带时间戳的连接、能力、错误与重连记录 | 复现疑难问题后自查或向官方反馈 |

![MKLink 0.5.2 共享后台管理页面：实时显示 GUI 与 AI 客户端会话、别名、睡眠访问与诊断包导出](../../images/mklink/v052/config-runtime-v052.png)

---

## 三、远程调试：现场部署 Windows Site Agent

当硬件放在实验室、机房、产线工位或客户现场，而工程师需要在办公室通过局域网 / VPN 调试时，可使用独立的 **Windows Site Agent**：

1. **在现场机下载部署**：从 **[官方下载中心](https://download.microkeenai.com/)** 下载 `*-windows-x86_64-portable.zip` 便携包解压到现场机，连接目标 MKLink。
2. **配置网络与认证**：按包内远程连接文档配置监听地址、访问范围与认证凭据（仅建议在受控局域网或 VPN 内使用，**不要将未加密或无认证端口直接暴露在公网**）。
3. **工程师侧接入**：在本地上位机远程服务页面或通过 AI 远程命令填入现场站点地址与凭据，即可复用同一套仪表盘（波形、RTT、烧录、Memory 等）操作远端硬件。

> 远程模式继续保留原有的高风险操作二次确认机制，烧录、供电或保护位修改前务必与现场确认设备安全状态。

---

**相关指南**：[AI 与 GUI 共享数据流协作](../../embedded-ai/getting-started/interfaces.md) · [灵活面板](../observation/flexible-panels.md) · [售后服务与诊断包](../support/after-sales.md)
