# MKLink × 先楫 HPM：30 MHz JTAG + UART ROM ISP + AI 共享调试

!!! note "硬件型号要求"
    **普通 MKLink V4 与专用 HPMLink V4 均完整支持先楫 HPM 系列**（30 MHz JTAG、HPM ROM API 在线/脱机烧录、UART ROM ISP、`HPM1` 加密限次与逐板序列号、SuperWatch、RTT、SystemView、外设 XML、RISC-V 核心调试与 OTP）；**MKLink V3 仅支持 Arm Cortex-M，不支持先楫 HPM**。两种 V4 硬件的 `.uf2` 固件严格隔离，请按设备丝印选择对应固件。

**632.49 KiB/s 固件写入。10.56 万次/秒单变量持续采集。0.903 MiB/s 连续内存读取。**

**8 MiB 大固件，12.952 秒写完；擦除、写入、完整校验，58.492 秒全部完成。**

这是 MKLink V4 / HPMLink V4 在先楫 HPM6E80 开发板上使用 30 MHz JTAG 的实测数据。高速下载让你更快验证改动，实时波形帮助你判断程序表现；需要自动化时，可以通过共享后台让 AI 与桌面/Web GUI 订阅同一条实时数据流完成采集和分析。

---

## 01｜性能，直接看数据

带图片、字库和界面资源的大工程，下载速度决定了每次改动要等多久。通过 MKLink 本地执行 HPM ROM API 完成擦除、编程与独立逐字节全镜像校验（HPM6E00EVK、16 MiB QSPI NOR、8 MiB 镜像）：

| 档位（8 MiB 大固件） | 擦除 | 写入 | 完整校验 | 写入速度 | 擦写速度 | 擦写校验综合速度 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **20 MHz** | 32.265 s | 14.230 s | 15.484 s | **575.69 KiB/s** | 176.19 KiB/s | 132.17 KiB/s |
| **30 MHz** | 32.136 s | **12.952 s** | 13.404 s | **632.49 KiB/s** | **181.69 KiB/s** | **140.05 KiB/s** |

*测试平台：HPM6E00EVK，HPM SDK 1.12.1。写入包含文件读取、数据传输、ROM 编程及进度刷新；校验单独计时，主机额外完成全量回读与 SHA-256 比对。KiB = 1024 字节。*

30 MHz 有实际引脚波形作证。逻辑分析仪选中的 JTAG 数据移位周期为 34 ns，仪器读数约 29.41 MHz：

![30 MHz JTAG 档位的实际时钟波形](../../images/mklink/cases/hpm6e80-hello-world/jtag-30m-measured.png)

*分析仪采样率 500 MSa/s，单周期读数受 2 ns 时间分辨率影响。*

固件跑起来之后，高速链路继续用于观察数据。四路正弦波依次错开 90°，在 SuperWatch 中同时展开：

[![SuperWatch 四路错相波形完整界面，点击查看大图](../../images/mklink/cases/hpm6e80-hello-world/phase-sine-full-gui.png)](../../images/mklink/cases/hpm6e80-hello-world/phase-sine-full-gui.png)

![30 MHz JTAG 下四路错相正弦波的真实 SuperWatch 录屏](../../images/mklink/cases/hpm6e80-hello-world/phase-sine-live.gif)

四条曲线来自 HPM6E80 每毫秒更新的真实变量，四路持续接收约 **3.30 万组/秒**。你可以直接在界面观察，也可以让 AI 订阅同一条数据流辅助分析。

| 30 MHz JTAG 下的实时读取 | 主机持续接收性能 |
| --- | ---: |
| 单个 4 字节变量 | **105,626 次/秒** |
| 三个 float 变量 | **约 4.3 万组/秒** |
| 四路错相正弦波 | **约 3.30 万组/秒** |
| 连续 4 KiB 内存块 | **0.903 MiB/s** |

*单变量、多变量和整块内存各自按完整校验记录统计（0 CRC 错误、0 丢帧）。*

---

## 02｜先楫 HPM 核心能力一览

| 能力域 | 当前支持特性 |
| --- | --- |
| **15 档 JTAG 调试时钟** | `1 / 5 / 10 / 20 / 50 / 100 / 200 / 500 kHz`、`1 / 2 / 4 / 5 / 10 / 20 / 30 MHz`（默认 10 MHz），按目标接线灵活选档 |
| **在线烧录与 `hpm_flash_cfg`** | 通过 HPM ROM API 直接烧录 BIN / HEX，**无需 FLM**；界面提供可编辑四字 `hpm_flash_cfg`（`header`、`opt0`、`opt1`、`XPI 基址`），按器件保存并在在线/脱机间共用，支持 **JSON 导入导出** |
| **`HPM1` 脱机烧录（JTAG & UART ISP）** | 普通 V4 与 HPMLink V4 均支持 JTAG 与 UART ROM ISP（115200 / 1M / 2M / 5M / 10M）自包含 `HPM1` 脱机包；支持 **自动换板连续烧录、设备绑定加密限次、逐板序列号写入与无探针便携 ZIP 导出** |
| **9 大系列外设 XML** | 内置 **HPM5100、HPM5300、HPM5E00、HPM6200、HPM6300、HPM6700、HPM6800、HPM6E00、HPM6P00** 外设描述，支持手动导入厂家 `*_svd.xml`，在 SuperWatch 实时观测外设寄存器 |
| **RISC-V 核心调试（`hpm_debug`）** | 支持 RV32 hart 0 暂停（halt）、继续（resume）、单步（step）、硬件执行断点及读取 `pc`、`x0..x31` 与 `mepc` / `mcause` / `mtval` / `mstatus` / `dcsr` |
| **受控 OTP 读/写** | 统一读/写视图支持 JTAG 与 UART ROM ISP 核对 Word 0–127、CSV 导入导出，以及带一次性 `plan_id` 校验的用户 OTP（Word 69–79）写入，详见 [GUI 配置 HPM OTP](gui-otp.md) |

---

<a id="gui"></a>

## 03｜你定目标，用 AI 辅助调参

MKLink 提供桌面安装版和 Web GUI。后台持有物理探针连接，你让 AI 订阅同一条数据流，就能一边观察波形，一边获取分析结果。测试目标、允许修改的参数和验收要求全部由你确定：

[![AI 与 WebGUI 共享数据流，完成调参、回读和误差对比的对话实录](../../images/mklink/cases/hpm6e80-hello-world/ai-tuning-conversation.png)](../../images/mklink/cases/hpm6e80-hello-world/ai-tuning-conversation.png)

下面这段 GIF 来自真实运行的 SuperWatch：橙色是参考值，蓝色是响应值，黄色是误差。本例要求 AI 改善响应滞后，调参后蓝线紧密贴合参考值，黄色误差曲线大幅缩小：

![AI 分析共享数据流并调整参数，响应波形贴近参考值、误差减小的真实录屏](../../images/mklink/cases/hpm6e80-hello-world/ai-live-tuning.gif)

*橙色标题是调参前（`response_gain = 0.01`），绿色标题是 AI 调参后（`response_gain = 0.10`）；两段为真实采集片段，按正常速度播放。*

| 实际观测 | 调参前（0.01） | 调参后（0.10） |
| --- | ---: | ---: |
| 响应幅值 | 约 ±84.79 | 约 ±99.82 |
| 误差峰值 | 52.74 | **5.64** |

**误差峰值降低约 89.3%。** 两段各约 12 秒的数据，AI 分别收到 50.7 万组和 51.2 万组记录，序号连续、0 丢帧。

---

## 04｜工程师常用的工作流，一个 Skill 接着做

### RTT：日志和指令双向走

打开 RTT View，直接看启动信息、运行计数和业务日志。本例发送 `HPM_OK`，目标返回 `echo: HPM_OK`，不用占用额外业务串口；支持跨午夜 24 小时录盘与手动转换带时区 TXT。

![HPM6E80 的 RTT 日志与指令回显](../../images/mklink/cases/hpm6e80-hello-world/rtt-echo.png)

> AI 提示词：看一下启动日志，再发 HPM_OK，确认程序收到并回复了。

### SystemView：哪个任务占了时间，一眼看清

例程接入 FreeRTOS 和 SystemView，RTOS Trace 展示 Wave、Telemetry、RttEcho 等任务的运行片段、精确 CPU 占用率与分页历史事件。

![HPM6E80 FreeRTOS 任务运行时间线](../../images/mklink/cases/hpm6e80-hello-world/systemview-tasks.png)

> AI 提示词：采一段任务时间线，检查波形任务和日志任务有没有互相影响。

### 在线烧录、脱机烧录与内存查看

在线烧录选择 HPM 器件并核对四字 `hpm_flash_cfg`（或参考板卡默认值），通过 HPM ROM API 直接烧录 BIN / HEX，无需寻找 FLM。需要重复烧录或产线交付时，直接部署 `HPM1` 脱机包（支持加密限次与逐板序列号）；需要检查缓冲区时，打开 Memory 自动刷新标红并切换浮点/整数解码查看原始字节。

![HPM6E80 在线烧录界面](../../images/mklink/cases/hpm6e80-hello-world/online-flash-30m.png)

> AI 提示词：下载当前程序并校验，检查系统节拍是否在走，再把它保存成脱机任务。

---

**延伸阅读**：[HPM6E80 使用指南](hpm6e80.md) · [HPM5301 + FreeRTOS 全功能实战](hpm5301-freertos.md) · [HPM 选项字节与用户 OTP](gui-otp.md) · [HPM6E80 配套例程](../../assets/examples/hpm6e80-hello-world/README.md) · [安装 MKLink Skill](../../embedded-ai/getting-started/skill.md)
