# MKLink 产品总览与选型指南

MKLink（MicroKeen）把 **CMSIS-DAP 在线调试、在线/脱机烧录、高速 RTT、SuperWatch 实时波形、SystemView RTOS 跟踪、Memory/外设 SVD/Fault 定位、最高 10 Mbps USB 转串口/RS485，以及 AI Skill / MCP 协作** 集成到同一台设备与上位机体系中。

- **单探针并行**：使用同一只下载器，Keil / IAR 在线调试（CMSIS-DAP）与上位机 SuperWatch / RTT（USB CDC MUX）可同时运行，不再来回抢口。
- **GUI 与 AI 共享数据流**：目标板数据只采集一次，由共享后台同步分送给桌面/Web GUI 实时绘图、AI（MCP / CLI / SDK）实时分析以及异步录盘回放。
- **从研发直达产线**：研发阶段调试定型后，同一台设备可直接保存固件、算法与脚本，脱离电脑进行小批量脱机烧录。

![MKLink V4 实物图](../images/mklink/products/mklink-lcd-angle.jpg)

!!! tip "两条最快的上手路径"
    - **新手快速上手**：先看 [真机实录演示](getting-started/video-demos.md) 了解直观效果，再依次完成 [① 安装上位机与 AI Skill](getting-started/gui-install.md) → [② 连接硬件与配置工程](getting-started/project-config.md) → [③ 在线编译与烧录](flashing/online-flash.md)。
    - **老用户按功能直查**：直接从下方“按任务直达功能指南”或顶部 **功能指南 / AI 调试 / 先楫 HPM** 进入对应手册。

---

## 一、产品型号与选型对比

MKLink 各硬件型号共用同一套上位机（MKLink AI Probe）与完整 AI Skill，核心差异在目标架构、交互屏幕、物理接口与脱机形态：

| 对比项 | MKLink V3 | MKLink V4 | HPMLink V4 |
| --- | :---: | :---: | :---: |
| **Arm Cortex-M（SWD）** | 支持 | 支持 | 支持 |
| **先楫 HPM（JTAG / ROM API）** | 不支持 | **支持**（V4.7.3+） | **支持** |
| **调试时钟档位** | 最高 30 MHz（15 档） | 最高 30 MHz（15 档） | 最高 30 MHz（15 档） |
| **单探针并行（IDE + Watch + RTT）** | 支持 | 支持 | 支持 |
| **内置屏幕与多脚本选择** | 无屏幕 | **彩屏 + 多脚本选择** | **彩屏 + 多脚本选择** |
| **脱机烧录触发方式** | **机身按键** / 工装 | **机身按键 / 屏幕菜单** / 工装 | **机身按键 / 屏幕菜单** / 工装 |
| **USB 转串口（最高 10 Mbps）** | 支持（34 档） | 支持（34 档） | 支持（34 档） |
| **USB 转 RS485** | — | **支持（34 档）** | **支持（34 档）** |
| **供电遥测（VCC 测量）** | 电压测量 | **电压 / 电流 / 功率** | **电压 / 电流 / 功率** |
| **固件升级包与身份** | V3 专用 `.uf2` | 普通 V4 `.uf2`（`0x0A4D5048`） | HPMLink `.uf2`（`0x0B4D5048`） |
| **推荐场景** | 便携研发 + 按键脱机 | **全能主力：多接口研发、AI 调试、产线脱机** | **先楫 HPM + Arm 双平台主力** |

!!! warning "固件升级身份严格区分，禁止混刷"
    **普通 MKLink V4 与专用 HPMLink V4** 在 V4.7.4+ 固件中均同时支持 Arm SWD 与先楫 HPM JTAG，但两者产品身份（UF2 Family ID：`0x0A4D5048` 与 `0x0B4D5048`）不同；普通 V3 与 V4 硬件不同。升级时必须按设备实际型号选择对应升级包，切勿混刷。详见 [下载器固件升级](flashing/firmware-upgrade.md)。

### 主力型号外观

| MKLink V3（便携按键脱机款） | MKLink V4（彩屏全功能款） |
| :---: | :---: |
| ![MKLink V3 实物图](../images/mklink/products/mklink-v3-front.png) | ![MKLink V4 彩屏实物图](../images/mklink/products/mklink-lcd-front.png) |
| 小巧便携、板载存储、目标电压跟随、一键脱机<br>[淘宝官方店铺查看 V3](https://item.taobao.com/item.htm?ft=t&id=1013104417098) | 彩屏交互、RS485、功率监测、多脱机脚本、Arm + HPM<br>[淘宝官方店铺查看 V4](https://item.taobao.com/item.htm?ft=t&id=1020501356342) |

---

## 二、支持的目标芯片与算法

| 目标体系 | 支持范围 | 调试与烧录机制 |
| --- | --- | --- |
| **Arm Cortex-M** | Cortex-M0 / M0+ / M3 / M4 / M7 / M23 / M33 / M55 / M85 等（含 STM32、GD32、AT32、N32、PY32、nRF、S32K3 等） | 标准 CMSIS-DAP 在线调试；上位机与完整 Skill 已内置常用芯片 FLM 与 Pack/SVD，也支持导入厂商 Pack / 自定义 FLM |
| **先楫 HPMicro（RISC-V）** | HPM 全系列（需 V4 / HPMLink V4） | 30 MHz JTAG 调试与芯片 ROM API 下载，**无需加载 FLM**；支持 JTAG/ISP 读配 OTP |

!!! note "内核支持与 Flash 算法的区别"
    CMSIS-DAP 负责连接和调试 Arm Cortex-M 内核；烧录片上或外置 Flash 需要匹配目标器件的 FLM 算法。没有内置板型的 HPM 工程需提供对应板型配置。详见 [连接硬件与配置工程](getting-started/project-config.md) 和 [先楫 HPM 使用指南](hpm/overview.md)。

---

## 三、最新实测性能基线（真机验证）

以下数据均来自真机实测与固件验收报告，分别注明目标芯片、调试时钟与统计口径；不同任务独立测试，**不将单变量采集率与多路采样率或页面刷新率混为一谈**：

| 能力项 | 测试目标与条件 | 最新实测基线 | 详细依据 |
| --- | --- | --- | --- |
| **SWD 单变量持续采样（4 B）** | STM32H743，30 MHz SWD，V4.7.2+，10,000 组两轮均值 | **263,869 组/秒**（约 26.39 万次/秒） | 固件验收基线 |
| **SWD 四路变量采样（16 B）** | STM32F103，30 MHz SWD，4 个连续 float，0 读错 0 丢包 | **43,487 组/秒**（V4.7.4）<br>**43,076 组/秒**（V3.7.0） | 固件验收基线 |
| **SWD 高速 RTT 持续吞吐** | STM32H743，30 MHz SWD，CH1 16 KiB 阻塞缓冲，10 MiB 校验 | **807.86 KiB/s**（0 丢包） | 固件验收基线 |
| **SWD 连续 RAM 读取** | STM32F103RET6，30 MHz SWD，每块 4 KiB | **1,061.56 KiB/s** | [STM32 实战](../embedded-ai/cases/stm32f103-rt-thread.md) |
| **JTAG 单变量持续采样（4 B）** | HPM5301，30 MHz JTAG，V4.7.2+，10,000 组两轮均值 | **127,898 组/秒**（约 12.79 万次/秒） | 固件验收基线 |
| **JTAG 四路变量采样（16 B）** | HPM5301，30 MHz JTAG，10,000 组两轮均值 | **37,196 组/秒** | 固件验收基线 |
| **JTAG 高速 RTT 持续吞吐** | HPM5301，30 MHz JTAG，CH1 16 KiB 阻塞缓冲，10 MiB 校验 | **647.82 KiB/s**（目标侧）<br>**646.37 KiB/s**（主机侧） | 固件验收基线 |
| **HPM 大固件下载写入** | HPM6E80，30 MHz JTAG，8 MiB 镜像（校验另计） | **632.49 KiB/s**（写入 12.95 s；擦+写+校 58.49 s） | [先楫 HPM 指南](hpm/overview.md) |
| **RTOS Trace / SystemView** | STM32F103RE（72 MHz），RT-Thread 5.1.0，CH2 | **160,092 条事件 / 9 任务 / 0 丢包** | [RTOS Trace 指南](observation/systemview.md) |
| **USB 转串口 / RS485** | V4.7.4+ / V3.7.0+，34 档波特率（300 bps ~ 10 Mbps） | RS485 2.5 Mbps 1,662 次互发 100% 一致 | [串口与 Modbus](communication/serial-modbus.md) |

想了解 MKLink 与 J-Link 在日常调试、AI 配套和脱机成本上的详细差异，见 [MKLink 与 J-Link 对比](mklink-vs-jlink.md)。

---

## 四、按任务直达功能指南

| 我现在要完成什么 | 使用功能 | 准备条件 | 详细指南 |
| --- | --- | --- | --- |
| 安装桌面软件或让 AI 自动装好 Skill | 安装与环境 | 下载中心 / AI 客户端 | [安装上位机与 AI Skill](getting-started/gui-install.md) |
| 接线、选端口、调时钟、加载 AXF/ELF | 配置工程 | 下载器 + 工程符号文件 | [连接硬件与配置工程](getting-started/project-config.md) |
| 编译、下载 HEX/BIN 并确认程序在跑 | 在线烧录 | 工程或 HEX/BIN | [在线编译与烧录](flashing/online-flash.md) |
| 小批量生产、离开电脑按键刷机 | 脱机烧录 | 固件 + FLM（HPM 免 FLM） | [脱机下载与量产](flashing/offline-flash.md) |
| 看变量曲线、调 PID、录盘回放与导出 Excel | SuperWatch | 匹配固件的 AXF/ELF | [SuperWatch 波形与回放](observation/superwatch.md) |
| 不接串口看多通道日志、发命令行、录盘回放 | RTT View | 目标集成 RTT | [RTT 日志、命令与回放](observation/rtt.md) |
| 看任务切换、中断占用和 CPU 负载时间线 | RTOS Trace | RTT + SystemView 适配 | [RTOS Trace / SystemView](observation/systemview.md) |
| 读写 RAM、查 4800+ 外设 SVD 寄存器与选项字节 | Memory / 外设 SVD | 目标连接（SVD 免符号） | [Memory、外设 SVD 与选项字节](debugging/memory.md) |
| 死机保存现场并直接定位到 C 源码行 | HardFault / Trap | 匹配的 AXF/ELF | [HardFault / RISC-V Trap](debugging/hardfault.md) |
| 调试最高 10 Mbps UART、RS485 或 Modbus RTU | 串口与 Modbus | 串口/485 接线 | [串口、RS485 与 Modbus](communication/serial-modbus.md) |
| 让 AI 自己抓异常、改代码、烧录并同步在 GUI 看 | AI 共享调试 | 完整 AI Skill + MCP | [嵌入式 AI 使用概览](../embedded-ai/overview.md) |
| 一句话拼出带波形、大字数值、仪表与按钮的专属界面 | 灵活面板（V0.5.2） | 上位机 0.5.2 | [灵活面板（自定义工作台）](observation/flexible-panels.md) |
| Keil + SuperWatch + RTT 并行、多探针与远程 Site Agent | 共享后台与远程 | 配套固件 / Site Agent | [共享后台、并行调试与远程](getting-started/shared-runtime-and-remote.md) |
| 升级下载器自身固件 | 固件升级 | 对应型号 UF2 | [下载器固件升级](flashing/firmware-upgrade.md) |
| 售后现场通过 YModem 升级 BootLoader 产品 | IAP / YModem | 目标 BootLoader | [IAP / YModem 升级](flashing/ymodem.md) |
| 二次开发企业专属调试台或设备端脚本 | 定制与 API | 工程变量与协议说明 | [定制企业上位机](development/custom-web-gui.md) · [内部 Python API](development/python-api.md) |

---

## 五、下载、购买与技术支持

- **官方下载中心（推荐）**：[https://download.microkeenai.com/](https://download.microkeenai.com/)（桌面安装包、完整 AI Skill、V3/V4 固件与校验清单）
- **常见问题与排障**：[常见问题](support/faq.md) · [售后服务、诊断包与交流群](support/after-sales.md)
- **官方淘宝店铺**：[MKLink V3](https://item.taobao.com/item.htm?ft=t&id=1013104417098) · [MKLink V4](https://item.taobao.com/item.htm?ft=t&id=1020501356342)
