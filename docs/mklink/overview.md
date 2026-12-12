# MKLink 产品总览与选型指南

MKLink（MicroKeen）把 **CMSIS-DAP 在线调试、在线/脱机烧录、高速 RTT、SuperWatch（J-Scope）实时波形、RTOS Trace、Memory/外设查看、HardFault 定位、USB 转串口/RS485 以及 AI 调试** 集成在一台硬件和一套上位机中。

- **单探针并行**：Keil / IAR 在线调试的同时，上位机 SuperWatch 和 RTT 可同步运行，不用反复切工具或拔线。
- **GUI 与 AI 共享数据**：目标板数据只采一次，桌面/Web 界面和 AI 助手同时看到同一份波形和日志。
- **从研发直达产线**：调通后直接打包 `.MKP` 脱机包，支持加密限次、逐板序列号和自动换板，脱离电脑即可量产烧录。

![MKLink V4 实物图](../images/mklink/products/mklink-v4-screen.webp){ width="340" }

!!! tip "快速上手顺序"
    按左侧顺序 3 步跑通：[① 安装上位机与 AI Skill](getting-started/gui-install.md) → [② 连接硬件与配置工程](getting-started/project-config.md) → [③ 在线编译与烧录](flashing/online-flash.md)；想先看直观效果可直接跳到 [真机实录演示](getting-started/video-demos.md)。

---

## 一、产品型号与选型对比

MKLink V3 与 V4 共用同一套上位机和 AI Skill，主要差异在屏幕、接口与目标平台支持：

| 对比项 | MKLink V3 | MKLink V4 |
| --- | :---: | :---: |
| **Arm Cortex-M（SWD）** | 支持 | 支持 |
| **先楫 HPM（单独详见 [先楫 HPM 指南](hpm/overview.md)）** | 不支持 | **支持** |
| **调试时钟** | 15 档（1 kHz ～ 30 MHz），SWD 支持 1 Hz ～ 10 MHz 自定义 | 15 档（1 kHz ～ 30 MHz），SWD 支持 1 Hz ～ 10 MHz 自定义 |
| **单探针并行（IDE + Watch + RTT）** | 支持 | 支持 |
| **屏幕与多脱机作业** | 无屏（根目录固定槽 `MKLINK.MKP`） | **彩屏 + 多目录作业切换** |
| **脱机加密限次 / 逐板序列号 / 自动换板** | **支持** | **支持** |
| **脱机触发方式** | 机身按键 / 自动换板 / 工装 | **机身按键 / 屏幕菜单** / 自动换板 / 工装 |
| **USB 转串口（最高 10 Mbps）** | 支持（34 档） | 支持（34 档） |
| **USB 转 RS485** | — | **支持（34 档）** |
| **供电监测（VCC）** | 电压 | **电压 / 电流 / 功率** |
| **推荐场景** | 便携研发 + 按键脱机 | **全能主力：研发、AI 调试、多接口与产线脱机** |

### 外观与官方店铺

| MKLink V3（便携按键脱机款） | MKLink V4（彩屏全功能款） |
| :---: | :---: |
| ![MKLink V3 实物图](../images/mklink/products/mklink-v3-front.png) | ![MKLink V4 彩屏实物图](../images/mklink/products/mklink-lcd-front.png) |
| 小巧便携、按键一键脱机<br>[淘宝官方店铺查看 V3](https://item.taobao.com/item.htm?ft=t&id=1013104417098) | 彩屏菜单、RS485、功率监测、多作业脱机<br>[淘宝官方店铺查看 V4](https://item.taobao.com/item.htm?ft=t&id=1020501356342) |

---

## 二、支持芯片与实测性能

- **Arm Cortex-M**：支持 Cortex-M0 / M0+ / M3 / M4 / M7 / M23 / M33 / M55 / M85 等。上位机内置多种原厂器件包，按芯片丝印完整料号选择即可匹配烧录算法与外设 SVD，也支持导入厂商 `.pack` 或自定义 `.FLM`。
- **先楫 HPM（RISC-V）**：需 MKLink V4，具体接线、烧录与调参见顶部 **[先楫 HPM](hpm/overview.md)** 专栏。

### 关键实测基线（30 MHz SWD，0 丢包）

| 能力项 | 测试目标 | 实测基线 |
| --- | --- | --- |
| **单变量持续采样（4 B）** | STM32H743 | **263,869 组/秒** |
| **四路变量采样（16 B）** | STM32F103 | **43,487 组/秒**（V4）/ **43,076 组/秒**（V3） |
| **高速 RTT 持续吞吐** | STM32H743（10 MiB 校验） | **807.86 KiB/s** |
| **连续 RAM 读取** | STM32F103RET6 | **1,061.56 KiB/s** |
| **RTOS Trace / SystemView** | STM32F103RE（RT-Thread 5.1.0） | **160,092 条事件 / 9 任务 / 0 丢包** |
| **USB 转串口 / RS485** | 34 档（300 bps ～ 10 Mbps） | RS485 2.5 Mbps 1,662 次互发 100% 一致 |

详细横向对比见 [MKLink 与 J-Link 对比](mklink-vs-jlink.md)。

---

## 三、按任务直达手册

| 我想做什么 | 直达指南 |
| --- | --- |
| 安装桌面软件，或让 AI 自动装好 Skill | [安装上位机与 AI Skill](getting-started/gui-install.md) |
| 接线、调电压/亮度、选时钟、加载 AXF/ELF | [连接硬件与配置工程](getting-started/project-config.md) |
| 在线烧录 HEX/BIN（含 SWD 被占救砖） | [在线编译与烧录](flashing/online-flash.md) |
| 产线脱机刷机、加密限次、逐板序列号、自动换板 | [脱机下载与量产](flashing/offline-flash.md) |
| 看变量/外设曲线、实时改参、录盘回放与导出 Excel | [SuperWatch（J-Scope）波形与回放](observation/superwatch.md) |
| 不接串口看日志、发命令行与 24h 录盘 | [RTT 日志、命令与回放](observation/rtt.md) |
| 看 RTOS 任务调度、中断占用与 CPU 负载 | [RTOS Trace / SystemView](observation/systemview.md) |
| 读写 RAM、查外设寄存器与 STM32 选项字节 | [Memory、外设 SVD 与选项字节](debugging/memory.md) |
| 死机保留现场并直接定位到 C 源码行 | [HardFault 定位](debugging/hardfault.md) |
| 调试 UART、RS485、Modbus 与 YModem 升级 | [串口与 Modbus](communication/serial-modbus.md) · [IAP / YModem](flashing/ymodem.md) |
| 拼装自定义调试看板，或让 AI 自动排错 | [灵活面板](observation/flexible-panels.md) · [嵌入式 AI 概览](../embedded-ai/overview.md) |
| 先楫 HPM 全套使用与实测指南 | [先楫 HPM 使用指南](hpm/overview.md) |

---

## 四、下载与支持

- **官方下载中心（主渠道）**：[https://download.microkeenai.com/](https://download.microkeenai.com/)（备用：[GitHub Releases](https://github.com/MicroKeen/Mklink-AI-Probe/releases/latest)）
- **排障与售后**：[常见问题](support/faq.md) · [售后服务与交流群](support/after-sales.md)
