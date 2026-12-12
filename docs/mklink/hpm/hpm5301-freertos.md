# HPM5301 + FreeRTOS 全功能实战

!!! info "型号适用与性能基线说明"
    - **仅限 MKLink V4 / HPMLink V4**：先楫 HPM 系列由普通 MKLink V4 与专用 HPMLink V4 完整支持，**MKLink V3 仅支持 Arm Cortex-M，不支持先楫 HPM**。
    - 配套原生固件支持 **15 档 JTAG 时钟（1 kHz ～ 30 MHz）**、共享后台并发协作与跨午夜录盘回放；在 30 MHz JTAG 下，HPM5301 实测单变量读取可达 **127,898 次/秒**、四路连续 float 可达 **37,196 组/秒**、高速 RTT 持续吞吐可达 **647.82 KiB/s**（10 MiB 0 丢包）。

本章以 HPM5301 EVK Lite 和 HPM SDK 的 FreeRTOS/SystemView 示例为基础，完整走通工程配置、SES 构建、HPM ROM API 在线烧录、RTT、SuperWatch、共享 VOFA 流、Memory、RTOS Trace、RISC-V Trap 现场定位，以及 `HPM1` 脱机烧录。文中地址、日志、曲线和截图均来自同一次实机演示。

## 测试环境

| 项目 | 本次实测值 |
|---|---|
| MCU | `HPM5301xEGx` |
| 开发板 | `hpm5301evklite` |
| 工程 | HPM SDK v1.12.1 `samples/segger_sysview/freertos` |
| IDE | SEGGER Embedded Studio 8.24 |
| 系统 | FreeRTOS |
| 探针 | MKLink V4 / HPMLink V4 |
| 下载方式 | HPM ROM API，无需 FLM |
| BIN 基址 | `0x80000400` |
| RTT 控制块 | `0x00087100` |
| CPU 时钟 | 360 MHz |

构建产物来自 SES Debug 配置：

```text
demo.bin   55,432 bytes
demo.elf  617,641 bytes
demo.map  220,860 bytes
SHA-256   9133B8A7C99F826BE7FA4CD76BB1A18B1AF04FD87379EBA92BA373007F6333DB
```

!!! warning "地址只对本次构建有效"
    重新编译后，变量和 RTT 控制块地址都可能变化。每次都应加载新生成的 ELF/MAP，并重新解析符号；不要把本章地址直接复制到其他工程。

## 1. 准备演示固件

示例保留原有三个 FreeRTOS 任务和 SystemView 事件，并增加一个 10 ms PID 速度环。目标值每 6 秒在 800 rpm 与 1600 rpm 之间切换，一阶对象模拟电机速度，RTT 每 100 ms 输出一次状态。

主要变量如下：

| 变量 | 类型 | 用途 |
|---|---|---|
| `motor_target_rpm` | `float` | 目标转速 |
| `motor_speed_rpm` | `float` | 模拟反馈转速 |
| `motor_command_percent` | `float` | 0–100% 控制输出 |
| `motor_temperature_c` | `float` | 模拟温度 |
| `pid_kp/pid_ki/pid_kd` | `float` | 在线调试参数 |
| `pid_error_rpm` | `float` | 当前速度误差 |
| `operating_state` | `uint32_t` | 运行状态 |
| `alarm_code` | `uint32_t` | 告警码 |

SES 工程使用 `GDB Server` 调试连接。构建完成后先核对输出目录、文件时间和摘要，确保 BIN、ELF、MAP 来自同一配置。

## 2. 配置工程与连接设备

在 **配置** 页选择工程目录，指定 `demo.elf` 和 `demo.map`，连接 MKLink V4 并选择目标 JTAG 时钟（默认 10 MHz，可按接线选至 20 / 30 MHz）。配置页公开分享截图前应检查是否包含本机隐私路径或远程 Token。

![HPM5301 工程文件配置](../../images/mklink/cases/hpm5301/web-config-files.png)

![HPM5301 本地设备配置](../../images/mklink/cases/hpm5301/web-config-device.png)

连接成功后，符号表可解析出全部 PID 和 Trap 变量，RTT 自动搜索得到 `0x00087100` 并直接只读预览有效上行通道。

## 3. HPM ROM API 在线烧录

进入 **在线烧录**，选择 `HPM5301xEGx`，核对可编辑的四字 `hpm_flash_cfg`（已预填 `hpm5301evklite` 参考板参数，支持按器件保存与 JSON 导入导出），加载 `demo.bin` 并填写基址 `0x80000400`（若使用 HEX 则自动按文件内地址烧录）。页面提示 **HPM ROM API / 无需 FLM**。

![HPM5301 在线烧录参数](../../images/mklink/cases/hpm5301/online-flash-ready.png)

任务完整执行：

```text
connect -> erase -> program -> verify -> reset -> disconnect
```

状态为 `SUCCEEDED`，总进度 100%，用时约 13.9 秒。

![HPM5301 在线烧录成功](../../images/mklink/cases/hpm5301/online-flash-succeeded.png)

HPM 下载使用芯片 ROM API，不需要也不允许加载 ARM FLM 算法。

## 4. RTT 验证固件运行

打开 **仪表盘 → RTT View**，确认控制块地址为 `0x00087100`，勾选有效通道并连续运行至少 12 秒以覆盖完整阶跃（支持跨午夜录盘与手动转换带时区 UTF-8 TXT）。

![HPM5301 RTT 运行日志](../../images/mklink/cases/hpm5301/rtt-view-running.png)

真实输出节选：

```text
HPM5301 t=90000 target=1600 speed=847 output=100 temp=38 state=1 alarm=0
HPM5301 t=92000 target=1600 speed=1571 output=74 temp=40 state=1 alarm=0
HPM5301 t=96000 target=800 speed=1541 output=0 temp=42 state=1 alarm=0
```

三行分别显示升阶跃、接近稳态和降阶跃。时间持续增长、目标值切换、反馈跟随以及 `state=1/alarm=0` 共同证明新固件正在运行。

## 5. SuperWatch 观察 PID 与芯片外设

进入 **仪表盘 → SuperWatch**，勾选 `motor_target_rpm`、`motor_speed_rpm`、`motor_command_percent` 三个变量，采样间隔设为 10 ms，运行至少 20 秒：

- 可在 **芯片外设** 面板直接选择内置 `HPM5300` 系列 XML（输入 `HPM5301` 自动匹配），将外设寄存器与 PID 变量一起分组观测；
- 支持录盘为 `.mklog` 后按原分组回放、转换 Excel，忘记开启录盘时也可**右键波形一键导出缓存 ZIP（Excel + 可回放 `.mklog`）**。

![HPM5301 SuperWatch PID 曲线](../../images/mklink/cases/hpm5301/superwatch-pid-running.png)

本次实测约 84 Hz，传输和后端均未丢样。观察顺序是：目标值先改变，输出立即响应，速度随后收敛。

## 6. 共享 VOFA CLI / MCP 变量流（可选）

日常看波形、在线写参和录盘回放推荐直接使用内置 **SuperWatch**。若需要在终端脚本或自动化流程中拉取同样的 PID 变量流，可直接通过共享后台 CLI 复用原生 MUX 流（不占用 MCU UART，且自动从当前 ELF 解析变量地址与类型）：

```powershell
python -m mklink vofa motor_target_rpm motor_speed_rpm motor_command_percent --period 0.01 --duration 20
```

完整 CLI 参数与 `gui_call("vofa_*")` 能力说明见 [共享 VOFA 变量流](../observation/vofa.md)。

## 7. Memory 浮点直读与变化标红

在 **仪表盘 → Memory** 输入符号地址 `0x000848D8` 读取 32 字节，覆盖 `pid_kp/pid_ki/pid_kd` 和相邻运行变量：

- 将右侧解读格式切换为 **浮点数（`float32`，小端）** 即可直接核对浮点参数值，每行可切换 1/2/4/8/16 字节排布，无需反复读取目标；
- 开启 **定时自动刷新**（默认 1 秒，最短 0.001 秒）后，发生变化的字节与解析值实时标红，下次读数相同即恢复原色；
- 在线写入前务必记录原值，并确认目标变量是固件明确允许调试的参数。

![HPM5301 PID 参数原始 RAM](../../images/mklink/cases/hpm5301/memory-pid-ram.png)

## 8. RTOS Trace / SystemView

示例工程已集成 SEGGER SystemView。进入 **仪表盘 → RTOS Trace**（与 RTT View 自动共享控制块地址），选择对应跟踪通道开始采集，可查看精确 CPU 占用率、分页历史事件，并支持指定目录按本地时间命名录制保存。

![HPM5301 FreeRTOS SystemView](../../images/mklink/cases/hpm5301/systemview-freertos-running.png)

本次采集识别到：

- 47,147 个事件；
- 4 个任务：`task1`、`task2`、`task3`、`Idle`；
- 360 MHz CPU 时钟；
- MTimer、ECall 和 GPTMR ISR。

8 秒高事件率采集中出现 `session dropped: 1934`，因此定量分析时应适当增大目标端 SystemView RTT 上行缓冲、提高 JTAG 时钟档位或缩短窗口后重新采集。

## 9. RISC-V Trap 现场定位

HPM5301 为 RISC-V 内核。示例代码执行一条 `0xFFFFFFFF` 非法指令，异常处理函数把 CSR 保存到 RAM 并停留在现场（配套固件下也可直接通过 `hpm_debug` 暂停 hart 0 并读取 `pc/mepc/mcause/mtval/mstatus/dcsr`）：

```c
__attribute__((noinline)) static void trigger_illegal_instruction(void)
{
    __asm volatile(".word 0xffffffff");
}
```

触发后采集到：

| 字段 | 值 | 解释 |
|---|---:|---|
| `trap_state` | `2` | Trap 现场已保存 |
| `mcause` | `2` | Illegal instruction |
| `mepc` | `0x80008B1A` | 异常指令地址 |
| `mtval` | `0xFFFFFFFF` | 非法指令字 |
| `mstatus` | `0x00001880` | Trap 时机器状态 |

![HPM5301 RISC-V Trap RAM 现场](../../images/mklink/cases/hpm5301/riscv-trap-memory.png)

![HPM5301 Trap 符号地址](../../images/mklink/cases/hpm5301/riscv-trap-symbols.png)

使用同一次构建的 ELF 映射 `mepc`：

```text
0x80008B1A -> trigger_illegal_instruction() -> src/main.c:68
```

证据链由 `mcause=2`、`mtval=0xFFFFFFFF`、`mepc` 和源码行完整闭合。

## 10. 部署 `HPM1` 脱机烧录任务

进入 **脱机烧录**，按以下步骤部署自包含 `HPM1` 脱机包（支持 **JTAG** 与 **UART ROM ISP** 两种方式）：

| 参数 | 配置说明 |
|---|---|
| 下载器型号 | **V4**（MKLink V4 / HPMLink V4） |
| 目标器件 | `HPM5301xEGx`（核对四字 `hpm_flash_cfg` 或参考板卡参数） |
| 传输协议 | **JTAG**（或按产线需求选择 **UART ROM ISP**） |
| 固件与基址 | `demo.bin`，装载基址 `0x80000400`（JTAG 同时支持 HEX） |
| 量产选项（按需） | 自动换板次数、设备绑定加密限次（配对凭据 `.mkkey`）、逐板序列号写入、便携 ZIP 导出 |

1. 点击 **预览**，核对镜像装载地址、擦除扇区范围与固件摘要（无需任何 FLM）；
2. 点击 **部署到下载器**（或未接下载器时导出普通便携 ZIP），将 `HPM1` 作业写入 V4 自选作业目录；
3. 点击 **触发测试**（或现场使用下载器按键启动），下载器本地执行 ROM API 擦写与完整回读校验；
4. 触发完成后核对任务终态，并用 RTT 或业务状态确认固件正常运行。

![HPM5301 脱机触发成功](../../images/mklink/cases/hpm5301/offline-trigger-succeeded.png)

## AI 执行提示词

提示词保持简洁，工程和硬件边界写清即可：

> 构建 HPM5301 FreeRTOS 工程，用 ROM API 烧录 `0x80000400`；采集 RTT、PID 曲线和 RTOS Trace，保留真实数据并报告丢样。

故障定位可单独下达：

> 触发受控 RISC-V Trap，先读取 `mcause/mepc/mtval/mstatus` 并用当前 ELF 定位源码；完成后重烧安全固件并用 RTT 复验。

## 验收清单

- SES 构建零错误，BIN/ELF/MAP 来自同一次构建；
- 在线烧录完成校验、复位和断开；
- RTT 覆盖至少一个完整阶跃；
- SuperWatch 报告实际采样率和丢样；
- SystemView 先核对任务数、时钟和 overflow/drop，再解读 CPU 占用；
- Trap 现场在复位前保留，并由同次 ELF 映射到源码；
- 故障演示后恢复默认安全固件；
- `HPM1` 脱机任务核对固件摘要，并完成真实触发和运行验证。

---

**相关专题**：[先楫 HPM 使用指南](overview.md) · [HPM6E80 使用指南](hpm6e80.md) · [在线烧录](../flashing/online-flash.md) · [脱机下载与量产](../flashing/offline-flash.md) · [SuperWatch](../observation/superwatch.md) · [HardFault / RISC-V Trap](../debugging/hardfault.md)
