# HPM6E80 使用指南

!!! info "硬件型号要求"
    **普通 MKLink V4 与专用 HPMLink V4 均完整支持 HPM6E80**（15 档最高 30 MHz JTAG、HPM ROM API 在线/脱机烧录、UART ROM ISP、`HPM1` 加密限次与逐板序列号、SuperWatch、RTT、SystemView、外设 XML、JTAG OTP 与 `hpm_debug`）；**MKLink V3 仅支持 Arm Cortex-M，不支持先楫 HPM**。

本页面向 **HPM6E80**（以 `HPM6E00EVK` 开发板为例）整理工程配置要点、15 档 JTAG 时钟与最终实测性能基线、在线与 `HPM1` 脱机烧录、外设 XML、JTAG OTP 以及 RISC-V 核心调试操作，避免把其他 HPM 型号的地址或 Flash 配置直接照搬到 HPM6E80。

---

## 一、工程配置与目标核对

| 项目 | HPM6E00EVK 参考配置 |
| --- | --- |
| 目标器件 | `HPM6E80` / `HPM6E80xVMx` |
| 参考板卡 | `hpm6e00evk`（16 MiB QSPI NOR） |
| CPU | Core 0，600 MHz（RISC-V RV32） |
| 下载方式 | HPM ROM API（支持 BIN / HEX，**无需 FLM**） |
| 典型 BIN 装载基址 | `0x80000400`（以工程实际链接脚本为准；HEX 自动使用文件内地址） |
| 外接 NOR 配置 | 四字 `hpm_flash_cfg`（XPI 控制器基址 `0xF3000000U`，界面可编辑、按器件保存并支持 JSON 导入导出） |
| 数据区域 | AXI SRAM（如 `0x01280000` 附近，具体变量地址一律以同次构建 ELF 为准） |

> **注意**：先楫多款芯片共用相同 JTAG TAP ID（如 `0x1000563D`），连接成功不等于自动识别精确料号与 Flash 容量。操作前请务必按实际板卡选定 `HPM6E80` 并核对 `hpm_flash_cfg`。

---

## 二、15 档 JTAG 调试时钟与实测性能基线

MKLink V4 / HPMLink V4 提供 **15 档 JTAG 调试时钟**：`1 / 5 / 10 / 20 / 50 / 100 / 200 / 500 kHz`、`1 / 2 / 4 / 5 / 10 / 20 / 30 MHz`（默认 `10 MHz`）。初次接线建议从默认 `10 MHz` 起步，接线可靠且需要高吞吐烧录或高密波形采样时可切至 `20 MHz` 或 `30 MHz`。

### 1. 8 MiB 大固件三阶段实测（HPM6E00EVK · QSPI NOR）

通过下载器本地执行 HPM ROM API，经独立全镜像逐字节校验与主机 SHA-256 双重验收的最终成绩：

| 档位（8 MiB 镜像） | 擦除 | 写入 | 完整校验 | 写入速度 | 擦写速度 | 擦写校验综合速度 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **20 MHz** | 32.265 s | 14.230 s | 15.484 s | **575.69 KiB/s** | 176.19 KiB/s | 132.17 KiB/s |
| **30 MHz** | 32.136 s | **12.952 s** | 13.404 s | **632.49 KiB/s** | **181.69 KiB/s** | **140.05 KiB/s** |

*测试环境：HPM6E00EVK、16 MiB QSPI NOR、HPM SDK 1.12.1；写入耗时包含读取、传输、ROM 编程与进度刷新；KiB = 1024 字节。*

### 2. 高速内存与变量持续接收实测（0 CRC 错误、0 丢帧）

| 档位 | 单组布局 | 主机持续组/秒 | 目标时间戳组/秒 | 主机有效载荷吞吐 |
| --- | --- | ---: | ---: | ---: |
| **20 MHz** | 固定 RAM 4 B | 90,082.97 | 96,226.49 | 0.344 MiB/s |
| **20 MHz** | 连续 RAM 64 B | 7,012.14 | 7,403.89 | 0.428 MiB/s |
| **20 MHz** | 连续 RAM 4 KiB | 190.39 | 201.30 | 0.744 MiB/s |
| **30 MHz** | 固定 RAM 4 B | **105,625.80** | **113,109.07** | 0.403 MiB/s |
| **30 MHz** | 连续 RAM 64 B | **8,662.61** | **9,148.17** | 0.529 MiB/s |
| **30 MHz** | 连续 RAM 4 KiB | **231.20** | **244.25** | **0.903 MiB/s** |

### 3. 引脚实际 TCK 波形参考

使用 500 MSa/s 逻辑分析仪测量数据移位阶段实际 TCK 周期：20 MHz 档位常见周期 52–54 ns（约 19.23 MHz），30 MHz 档位常见周期 32–34 ns（约 29.41 MHz）。

![20 MHz 实测 TCK 波形](../../images/mklink/cases/hpm6e80-hello-world/jtag-20m-measured.png)

![30 MHz 实测 TCK 波形](../../images/mklink/cases/hpm6e80-hello-world/jtag-30m-measured.png)

---

## 三、在线烧录与 `HPM1` 脱机量产

### 1. 在线烧录

1. 在 **配置** 页连接 MKLink V4 / HPMLink V4 并选定 JTAG 时钟；
2. 进入 **在线烧录**，选择 `HPM6E80`，核对或编辑四字 `hpm_flash_cfg`（支持按器件保存与 JSON 导入导出，供在线/脱机与 CLI/MCP 共用）；
3. 添加 `.bin`（填写装载基址如 `0x80000400`）或 `.hex`（自动使用文件内地址），点击开始烧录；下载器经 HPM ROM API 自动完成擦除、编程、逐字节校验与复位运行。

### 2. `HPM1` 脱机烧录（JTAG 与 UART ROM ISP）

在 **脱机烧录** 中选择 **V4**、`HPM6E80` 以及 **JTAG** 或 **UART ROM ISP**（115200 / 1M / 2M / 5M / 10M 五档速率）：

- **自动换板连续烧录**：按需设置批量烧录次数，换板后自动续烧；
- **设备绑定加密限次**：在可信制包电脑连接下载器、选定 `.mkkey` 配对凭据并设定 1–999,999 累计成功上限，生成绑定该设备的加密 `HPM1` 包；
- **逐板序列号写入**：支持在原固件已用扇区内设定 Flash 地址、宽度、4 种编码（大端/小端二进制、ASCII 十进制/大写十六进制）、起始值与步长，序列号随程序写入且校验通过后递增；
- **无探针便携导出**：不限次普通包可直接导出含 `.MKP` 与镜像的 ZIP 交付产线工位（详阅 [脱机下载与量产](../flashing/offline-flash.md)）。

---

## 四、SuperWatch 波形、内置 HPM6E00 外设 XML 与共享调试

1. **SuperWatch 实时波形与共享流**：加载与板上固件同次构建的 ELF，勾选待测变量即可在界面实时观察波形；AI 可通过共享后台订阅同一条数据流协同分析与调参，无需关闭界面或抢占探针。支持跨午夜录盘、分组回放与右键一键导出缓存 ZIP（Excel + 可回放 `.mklog`）。

![HPM6E80 20 MHz 单变量曲线](../../images/mklink/cases/hpm6e80/superwatch-20mhz.png)

![HPM6E80 30 MHz 单变量曲线](../../images/mklink/cases/hpm6e80/superwatch-30mhz.png)

2. **内置 HPM6E00 外设 XML**：在 **SuperWatch → 芯片外设** 中输入 `HPM6E80` 或 `HPM6E00` 即可直接加载内置外设寄存器与位域目录（无需安装 HPM SDK）；如需特定封装的扩展外设，也可通过 **加载 SVD / XML 文件** 手动导入厂家 `*_svd.xml`；
3. **RTT、SystemView 与 Memory**：
   - RTT View 与 RTOS Trace 共享 `_SEGGER_RTT` 控制块地址（注意 HPM6E80 的 RAM 地址不同于 Cortex-M 的 `0x20000000`，以当前 ELF 为准）；
   - Memory 支持多地址快照、自动刷新标红与 `float32/64`、整型、大小端即时解码；
   - 测试或移植调试缓冲区时，注意按工程实际内存属性处理 D-cache 一致性。

---

## 五、JTAG OTP 与 RISC-V 核心调试（`hpm_debug`）

- **JTAG OTP 读/写**：在 **脱机烧录 → 选项字节 / OTP 配置** 选择 `HPM6E80` 与 JTAG，可完整只读查看 **Word 0–127** 熔丝与影子寄存器并导出 CSV；在确认目标由 Flash 启动、3.3 V 供电正常且复位后 hart 0 ILM 尾部 4 KiB 暂存区空闲的前提下，支持通过写视图或带一次性 `plan_id` 的受控流程读写用户区 **Word 69–79**（详见 [使用 GUI 配置 HPM 选项字节与用户 OTP](gui-otp.md)）。
- **RISC-V 核心调试（`hpm_debug`）**：配套固件与共享后台支持通过 `hpm_debug` 对 HPM6E80 RV32 hart 0 执行暂停（`halt`）、继续（`resume`）、单步（`step`）、硬件执行断点查询/设置，以及读取核心寄存器（`pc`、`x0..x31`）与异常 CSR（`mepc`、`mcause`、`mtval`、`mstatus`、`dcsr`），结合同次 ELF 精准定位异常源码行。

---

## 六、一键让 AI 上手 HPM6E80

> 编译当前 HPM6E80 工程，通过 HPM ROM API 烧录并回读校验，确认运行计数增长；随后加载本次 ELF，在 SuperWatch 用 30 MHz JTAG 观察 `wave_reference`、`wave_response` 和 `wave_error`，你订阅共享数据流帮我分析幅值与滞后，不要操作 OTP。

---

**相关指南**：[先楫 HPM 生态概览](overview.md) · [HPM6E80 配套例程与复现说明](../../assets/examples/hpm6e80-hello-world/README.md) · [使用 GUI 配置 HPM 选项字节与用户 OTP](gui-otp.md) · [脱机下载与量产](../flashing/offline-flash.md)
