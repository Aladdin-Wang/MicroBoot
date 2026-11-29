# 下载器内部 Python API 与 MUX 二进制协议参考

本页依据 **MKLink V4（V4.7.x）与 V3（V3.7.x）实际固件源码** 整理，涵盖两大底层接口体系：

1. **设备端 PikaPython API**：运行在下载器内部 PikaPython 虚拟机中的脚本接口（`cmd`、`load`、`hpm`、`serial`、`ym`、`RTTView`、`SystemView`、`vofa`），用于脱机烧录脚本、产线自动化控制与设备端 IO/蜂鸣器编排；
2. **USB CDC MUX 二进制多路复用协议（`MLX1`）**：MKLink 0.3.x / 0.5.x 上位机、MCP、CLI 与共享 Python SDK 使用的高速二进制通信协议，支持与 CMSIS-DAP 单探针并行以及多路 RTT / SuperWatch 同时流式传输。

- PikaPython 语言语法参考：[PikaPython 官方文档](https://pikapython.com/doc/#pikapython)

!!! info "日常调试 vs 底层脚本：先选对入口"
    - **日常研发与 AI 协作**：优先使用 **MKLink AI Probe 上位机、MCP、CLI 或共享 Python SDK**（统一经共享后台走 MUX 协议，支持 GUI 与 AI 共享数据流，不会互相抢占）。
    - **设备端脚本开发**：只有编写放入下载器 U 盘的**脱机烧录脚本**、控制蜂鸣器/串口自动交互，或对接底层 MUX 二进制协议时，才需要直接查阅本页。
    - **端口独占注意**：直接用第三方串口软件打开 `MKLink Python Console` 发原始 REPL 命令，会与上位机共享后台互斥；执行前请先在上位机 **配置 → 后台管理** 释放下载器。

---

## 一、`cmd` 模块（内存、Flash、调试、时钟、供电与系统）

`cmd` 模块是下载器最核心的底层控制接口（除明确标注仅限 V4 的接口外，V3 与 V4 均支持）。

### 1.1 版本、能力协商与探针信息

| 接口 | 说明 |
| --- | --- |
| `cmd.get_version()` | 输出固件版本号与全部能力标识键值（如 `SWD_CLOCKS`、`JTAG_CLOCKS`、`UART_BAUDS`、`RS485_BAUDS`、`MUX_FRAME=1`、`MUX_TARGET=1`、`DUMP_MEMORY=1`、`DUMP_WRITE=1`、`OFFLINE_BIN_VERIFY=1`、`OFFLINE_HEX_VERIFY=1`、`OFFLINE_H7_DUALCORE=1`、`PROBE_PRODUCT=HPMLINK` 等） |
| `cmd.get_power()` | 读取下载器 VCC 输出实时遥测并输出 JSON：`MKLINK_POWER {"schema":1,"voltage_mv":...,"current_ua":...,"power_uw":...,"current_supported":true/false,"sample_age_ms":...}`（V4 含电压/电流/功率；V3 仅电压） |
| `cmd.get_idcode()` | 返回缓存的目标 `IDCODE`（整数），不主动触发 SWD 重新探针 |
| `cmd.read_swd_idcode()` | **实时探测** Arm SWD 目标 `DPIDR`（4 MHz 保守速率，不触发复位或停核；无目标返回 `0`，忙返回 `-2`，JTAG 模式返回 `-3`） |
| `cmd.get_memory(index)` | 输出下载器自身内存/复位诊断信息（`index=-2` 输出复位报告） |
| `cmd.enter_bootloader()` | 写入安全邮箱并软复位进入 `CHERRYUF2` 固件升级模式（升级下载器自身前需确保无在途任务） |

### 1.2 RAM 与寄存器读写

| 接口 | 参数与说明 | 示例 |
| --- | --- | --- |
| `cmd.read_ram(addr, size[, path])` | 以十六进制 hexdump 读取目标 RAM（建议单次 `1..4096 B`）；提供 `path` 时同时保存到 U 盘文件（保存后需重启下载器刷新主机 U 盘视图） | `cmd.read_ram(0x20000000, 128)`<br>`cmd.read_ram(0x20000000, 128, "ram.bin")` |
| `cmd.write_ram(addr, b1, b2, ...)` | 向目标 RAM 写入若干字节并回显；上位机推荐写后回读校验 | `cmd.write_ram(0x20001000, 0xA5, 0x5A)` |
| `cmd.read_cpu_reg(addr, size[, path])` | 读取指定内存映射寄存器区间（格式同 `read_ram`） | `cmd.read_cpu_reg(0xE000ED00, 16)` |
| `cmd.flush_memory(...)` | **静默批量写 RAM**（支持三种写法：可变字节、`(addr, data)` 或 `[(addr1, data1), ...]`，其中 `data` 可为 `bytes` / `list` / `tuple`）；成功无回显仅返回 `>>>`，失败打印 `flush fail` | 见下方边界与示例 |

#### `cmd.flush_memory` 使用边界与示例

```python
# 1) 少量字节（<= 20 B）
cmd.flush_memory(0x20002000, 0x11, 0x22, 0x33)

# 2) 单地址大块 bytes（推荐使用短重复表达式）
cmd.flush_memory((0x20002000, bytes([0x5A]) * 1024))

# 3) 多地址批量写入（<= 8 个地址项，上位机推荐单批总计 <= 12 KiB，固件实测单地址上限 ~16,300 B）
cmd.flush_memory([
    (0x20001080, bytes([0x11, 0x22, 0x33])),
    (0x20002000, bytes([0x44, 0x55, 0x66, 0x77])),
])
```

> `flush_memory` 不得与持续采集流并发；写入地址必须确认属于目标安全可写 RAM，写入后建议抽查首/中/尾字节核对。

### 1.3 Flash 读写、擦除与编程

> 擦除与写入 Arm 目标 Flash 前，必须先调用 `load.flm()` 加载匹配算法。

| 接口 | 说明 | 示例 |
| --- | --- | --- |
| `cmd.read_flash(addr, size[, path])` | 读取内存映射 Flash 数据，可选保存到 U 盘文件 | `cmd.read_flash(0x08000000, 128)` |
| `cmd.erase_sector_flash(addr[, size])` | 按扇区擦除（可选 `size`，默认 `1`），返回 `0` 表示成功 | `cmd.erase_sector_flash(0x08005000)` |
| `cmd.erase_chip_flash(addr)` | 整片擦除，返回 `0` 表示成功 | `cmd.erase_chip_flash(0x08000000)` |
| `cmd.write_flash(addr, b1, b2, ...)` | 写入少量字节到已擦除的 Flash 地址 | `cmd.write_flash(0x08005000, 0xA5, 0x5A)` |
| `cmd.program_page(addr, data)` | 直接向 `addr` 写入 `bytes` 页数据，返回状态码 | `cmd.program_page(0x08005000, buf)` |
| `cmd.program_progress(progress)` | 向屏幕/上位机上报自定义脱机脚本进度（`0..100`，传 `100` 置位成功状态） | `cmd.program_progress(100)` |
| `cmd.lock(path)` / `cmd.unlock(path)` | 执行受控安全加锁/解锁配方脚本（高风险，解锁将擦除受保护数据） | 由上位机安全工作流生成调用 |

### 1.4 内核控制、复位、时钟、供电与外设

| 接口 | 适用型号 | 说明与示例 |
| --- | :---: | --- |
| `cmd.cpu_halt()` / `cmd.cpu_run()` | V3 / V4 | 暂停 / 恢复 Cortex-M 内核（返回 `0` 成功，`-1` 失败） |
| `cmd.set_reset()` | V3 / V4 | 触发目标软复位（支持 Arm SWD 与 HPM JTAG） |
| `cmd.reset_target(mode)` | V3 / V4 | **带完成校验的 Arm SWD 复位**：`mode=1` 软件复位，`mode=2` 硬件复位（返回 `0` 成功，`-2` 忙，`-3` 非 SWD） |
| `cmd.set_swd_clock(hz)` | V3 / V4 | 设置调试时钟（单位 Hz）。配套固件在 SWD / JTAG 均支持 **15 档（`1k / 5k / 10k / 20k / 50k / 100k / 200k / 500k / 1M / 2M / 4M / 5M / 10M / 20M / 30M Hz`）**；非法频率返回 `-1` 且不改当前时钟 |
| `cmd.set_power_on(mv)` | V3 / V4 | 开启 VCC 对外供电（有效范围 `1201..5499 mV`，常用 `1800` / `3300` / `5000`；超出范围则关闭输出）。5 V 前务必确认目标负载耐压 |
| `cmd.set_power_off()` | V3 / V4 | 关闭 VCC 对外供电输出 |
| `cmd.set_auto_follow_vref(enable)` | **仅 V4** | `1` 开启 VREF 自动跟随电压，`0` 关闭；V4 扩展板将 1 脚 `VREF` 与 2 脚 `VCC` 短接给板子供电时必须在 `Python/default_config.py` 中设为 `0` |
| `cmd.set_auto_scan(enable)` | V3 / V4 | `1` 开启脱机自动扫描芯片连接，`0` 关闭（避免干扰手动脚本） |
| `cmd.set_beep_on()` / `cmd.set_beep_off()` | **仅 V4** | 打开（2 kHz PWM）与关闭蜂鸣器提示 |

### 1.5 传统高速流式采集：`cmd.dump_memory`（兼容协议 `MPMDMPMD`）

> 现代上位机默认走 **第七章 MUX 二进制协议**（支持单探针并行与 RTT 同跑）；`cmd.dump_memory` 保留用于兼容旧协议与独立脚本调用。

`cmd.dump_memory(addr1, size1, addr2, size2, ..., period)`

- `period`：单位秒；`>0` 周期采集（`0.000001` 等价最快），`0` 单次采样后回空闲，`-1` 显式停止。
- **Pika 文本入口安全上限**：最多 **15 个离散 region**（15 组共 31 个参数；16 组将触发 `PIKA_ARG_NUM_MAX=33` 边界）。相邻连续变量应合并为一个 region。
- **帧格式（小端）**：总大小 `<= 2048 B` 输出普通帧，`> 2048 B` 输出分块帧（每块最大 2048 B），同步头均为 8 字节 `4D 50 4D 44 4D 50 4D 44`（ASCII `MPMDMPMD`），末尾附 IEEE CRC32。

| 普通帧字段 | 长度 | 说明 |
| --- | ---: | --- |
| `magic` | 8 B | `4D 50 4D 44 4D 50 4D 44` |
| `timestamp_us` | 8 B | 设备端微秒时间戳 |
| `frame_length` | 2 B | 整帧总字节数（含头、数据、`flags`、`crc32`） |
| `region_count` | 1 B | 区域数量 |
| `region[i]` | `3 + n` B | `region_index(1 B)` + `region_size(2 B)` + `region_data(n B)` |
| `flags` | 2 B | `0x0001` Tick overflow · `0x0002` Timing violation · `0x0004` Region error · `0x0008` Sample dropped |
| `crc32` | 4 B | `magic` 至 `flags` 的 IEEE CRC32 |

大数据分块帧在 `region_count` 后依次包含 `flags(2 B)`、`total_size(4 B)`、`block_size(2 B, 2048)`、`block_index(2 B)`、`block_count(2 B)`、`block_crc32(4 B)`，随后为各 `region[i]` 与整帧 `crc32(4 B)`。

---

## 二、`load` 模块（Arm Cortex-M 脱机烧录）

| 接口 | 参数与说明 | 返回值 |
| --- | --- | --- |
| `load.flm(path, flash_addr, ram_addr[, h7_dualcore])` | 加载 `.FLM`（或 `.o`）Flash 算法；加载新算法前自动清理旧算法。可选第 4 参数 `1` 启用 **STM32H745/747/755/757 双核模式**（CM7/AP0 + CM4/AP3，需 `ram_addr` 在 `0x20000000..0x2001FFFF` 且固件支持 `OFFLINE_H7_DUALCORE=1`） | `0` 成功，`-1` 失败 |
| `load.bin(path, addr[, verify])`<br>`load.bin(p1, a1, p2, a2, ...)` | 烧录单个或多个 `.bin` 镜像（支持路径通配符）。**默认开启写后逐字节校验**；单文件形态可传第 3 参数 `0` 关闭本次校验 / `1` 开启校验（需 `OFFLINE_BIN_VERIFY=1`，不影响后续调用） | `0` 成功，`-1` 失败 |
| `load.hex(path[, verify])`<br>`load.hex(p1, p2, ...)` | 烧录单个或多个 `.hex` 镜像。HEX 记录校验和始终检查，**默认开启 Flash 读回校验**；单文件可传第 2 参数 `0`/`1` 控制本次读回校验（需 `OFFLINE_HEX_VERIFY=1`） | `0` 成功，`-1` 失败 |
| `load.offline([script_path])` | 执行指定脱机 Python 脚本（省略参数默认运行 `Python/offline_download.py`） | — |

```python
# 典型 Arm 脱机脚本示例（含 BootLoader + App 双镜像）
import cmd, load
cmd.set_swd_clock(20000000)
load.flm("FLM/STM32F10x_512.FLM", 0x08000000, 0x20000000)
load.bin("bootloader.bin", 0x08000000, "app.bin", 0x08005000)
cmd.set_reset()
```

---

## 三、`hpm` 模块（先楫 HPM 专用 · 仅限 V4 / HPMLink V4）

!!! warning "仅限 V4 / HPMLink V4"
    **MKLink V3 不支持先楫 HPM**（无 `hpm` 模块）。普通 MKLink V4（V4.7.3+）与专用 HPMLink V4 均支持下表接口，使用 HPM 片上 ROM API，**无需加载 FLM**。

### 3.1 板型配置与烧录

| 接口 | 说明 |
| --- | --- |
| `hpm.board(board_name)` | 选择内置板型 XPI Flash 配置，支持 10 种内置板名：`hpm5e00evk`、`hpm6e00evk`、`hpm6p00evk`、`hpm5300evk`、`hpm5301evklite`、`hpm6200evk`、`hpm6300evk`、`hpm6750evk2`、`hpm6750evkmini`、`hpm6800evk` |
| `hpm.flash_cfg(header, opt1, opt2[, xpi_base])` | 自定义板卡的 XPI NOR Flash 启动头参数与基址（默认 `0xF3000000` 或 `0xF3040000`） |
| `hpm.program(path, addr[, path2, addr2, ...])` | 烧录一个或多个 HPM `.bin`（或 `.hex` 需传 `0x80000000`）镜像，自动执行 **擦除 → 编程 → 独立回读校验 → 复位** |
| `hpm.program_hex(path1[, path2, ...])` | 专用 HPM `.hex` 烧录入口（先整文件语法校验，再擦除/编程/校验/复位） |
| `hpm.program_verified(...)` | 带强校验门禁的 HPM 烧录入口（供脱机 OTP 联动配方使用，旧固件无此接口会安全拒绝） |

```python
# 典型先楫 HPM5301 脱机烧录脚本（免 FLM）
import cmd, hpm
cmd.set_swd_clock(30000000)
hpm.board("hpm5301evklite")
hpm.program("hello_world.bin", 0x80000400)
```

### 3.2 JTAG 探测、RISC-V 核心调试、OTP 与串口 ISP

| 接口 | 说明 |
| --- | --- |
| `hpm.jtag_presence_supported()` / `hpm.read_idcode()` | 查询 JTAG 存在性能力与实时读取 HPM JTAG `IDCODE`（如 `0x1000563D`） |
| `hpm.debug_version()` / `hpm.debug(op, ...)` | HPM RV32 核心调试接口（v1），输出 `HPM_DEBUG {...}` JSON（支持暂停/继续/单步、核心寄存器/CSR 与最多 8 槽硬件执行断点） |
| `hpm.otp_user(word, old, desired, commit)` | **高风险不可逆**：操作 HPM5301 用户 OTP（Word `69..79`）；`commit=0` 仅校验预演，`commit=1` 执行 ROM 烧写并回读校验 |
| `hpm.otp_user_lock(group, old_hardlock, commit)` | **高风险不可逆**：永久写保护 HPM5301 用户组 `18`（Word 72–75）或 `19`（Word 76–79） |
| `hpm.otp_rom_version()` / `hpm.otp_rom_probe(...)` / `hpm.otp_rom_word(...)` | 通用 ROM OTP 探测与受保护单字写入接口（输出 `HPM_OTP_ROM` JSON 诊断） |
| `hpm.isp_supported()` / `hpm.isp_config(...)` / `hpm.isp_program(...)` / `hpm.isp_link_probe(...)` / `hpm.isp_otp_*` | HPM UART 串口 ISP 链路诊断、固件烧录与受保护 OTP 读写接口 |

---

## 四、`RTTView`、`SystemView` 与 `vofa`（传统独立串口映射兼容）

以下接口用于**不使用上位机共享后台**、直接通过第三方串口助手或 VOFA+ 连接命令口的传统场景：

| 接口 | 参数与说明 | 示例 |
| --- | --- | --- |
| `RTTView.start(addr, size, channel)` | 搜索 `_SEGGER_RTT` 控制块并映射单通道至 CDC 串口 | `RTTView.start(0x20000200, 1024, 0)` |
| `RTTView.stop()` | 停止传统串口映射模式 | `RTTView.stop()` |
| `SystemView.start(addr, size, channel)` / `SystemView.stop()` | 传统单通道 SystemView 映射 | `SystemView.start(0x20000200, 1024, 1)` |
| `vofa.send(addr, count, period)`<br>`vofa.send(a1, t1, a2, t2, ..., period)` | 向第三方 VOFA+（JustFloat）推送变量流；`period=0` 停止 | `vofa.send(0x20001424, 5, 0.001)` |

---

## 五、`serial` 模块（UART / RS485，V4 双口）

MKLink V4 提供两路独立物理串口对象，支持 34 档波特率（最高 10 Mbps）：

| 接口 | 说明 |
| --- | --- |
| `serial.uart(baud)` / `serial.rs485(baud)` | 打开并配置 UART 或 RS485 波特率 |
| `obj.write_bytes(data, length)` | 发送 `bytes` 数据（字符串需先 `.encode()`） |
| `obj.read_bytes(length)` | 非阻塞读取接收队列中最多 `length` 字节，返回 `bytes` |

```python
import serial

rs485 = serial.rs485(115200)
tx = bytes([0x01, 0x03, 0x00, 0x00, 0x00, 0x02])
rs485.write_bytes(tx, len(tx))
rx = rs485.read_bytes(128)
print('recv:', rx)
```

---

## 六、`ym` 模块（YModem 文件发送 · V4）

用于在设备端脱机脚本中通过 UART 或 RS485 向带 BootLoader（如 [MicroBoot](../../index.md)）的产品发送固件：

| 接口 | 参数与说明 |
| --- | --- |
| `ym.ymodem(com, baud)` | 创建 YModem 发送实例：`com` 传 `"uart"` / `"usart"` 走 TTL 串口，传 `"rs485"` 走 RS485 接口 |
| `obj.send(file1[, file2, ...])` | 依次发送 1～5 个 U 盘内的固件文件并输出发送进度 |
| `obj.receive(...)` | 当前固件未实现接收端，调用将返回 `-3`（unsupported） |

完整 APP 跳转与 YModem 升级脚本见 [IAP / YModem 升级](../flashing/ymodem.md)。

---

## 七、USB CDC MUX 二进制多路复用协议（`MLX1` 规范）

MKLink 0.3.x / 0.5.x 上位机、MCP 与共享 SDK 统一通过 **MUX 二进制协议** 访问下载器，实现 **多路 RTT（0～7）+ SuperWatch + SystemView + 内存读写 + IDE CMSIS-DAP 单探针并行**。

### 7.1 模式切换与会话生命周期

1. **前置检查**：调用 `cmd.get_version()` 确认返回 `MUX_FRAME=1` 与 `MUX_TARGET=1`；
2. **进入 MUX**：在空闲的传统命令口行首发送 `~MKLINK-MUX1\n`（若 500 ms 未收全前缀自动退回 REPL；若当前有旧流/脱机任务在跑，返回 `MUX BUSY`）；
3. **握手与认领**：发送 `0x01 HELLO` 获取当前 `epoch` 与能力位图，随后认领会话（携带 8 字节 `nonce` 与严格递增的 `request_id`，租约 5 秒）；
4. **退出 MUX**：发送 `0x03 EXIT` 收到应答后安全返回传统文本 REPL（仅关闭 COM 口不会重置 MUX 状态，退出前必须显式发送 `EXIT`）。

### 7.2 帧结构（小端字节序）

| 偏移 | 长度 | 字段 | 说明 |
| --- | ---: | --- | --- |
| `0x00` | 4 B | `magic` | 固定 ASCII `MLX1`（`4D 4C 58 31`） |
| `0x04` | 1 B | `version` | 协议版本：请求/普通应答固定为 `1`；协商能力 bit 4 后的精简 Watch 事件（`0x41`）可为 `2`（省略末尾 CRC） |
| `0x05` | 1 B | `opcode` | 操作码；设备应答帧将 `opcode` 的 bit 7 置 1（即 `req_op \| 0x80`） |
| `0x06` | 2 B | `length` | `payload` 字节长度 |
| `0x08` | 4 B | `epoch` | 本次进入 MUX 的会话代次 |
| `0x0C` | 4 B | `request_id` | 严格递增的请求序号（防重放） |
| `0x10` | `length` B | `payload` | 载荷（应答帧首字节固定为 `status` 状态码） |
| 末尾 | 4 B | `crc32` | `version=1` 时覆盖 `magic` 至 `payload` 的 IEEE CRC32 |

- **通用状态码（应答载荷首字节）**：`0` 成功 · `1` 不支持 · `2` 参数非法 · `3` 过期 epoch/ID · `4` 重复/冲突 · `5` 目标访问失败 · `6` 资源忙 · `7` 目标所有权/生命周期失效 · `8` 复位恢复超时。

### 7.3 核心 Opcode 速查表

| 分类 | Opcode | 名称 | 核心参数 / 能力与上限说明 |
| --- | :---: | --- | --- |
| **会话控制** | `0x01` | `HELLO` | 空载荷；返回能力掩码、最大请求载荷与当前 `epoch` |
| | `0x02` | `ECHO` | 回显测试 |
| | `0x03` | `EXIT` | 退出 MUX 模式返回传统 REPL |
| **目标与内存** | `0x10` | `STATUS` | 返回 `idcode`、目标代次、错误计数、RTT 掩码、Watch 通道数与调试口类型 |
| | `0x11` | `READ_MEM` | 读内存（小块 `1..480 B`，需 HELLO bit 8 支持 480 B，旧版 128 B） |
| | `0x12` | `WRITE_MEM` | 写内存（`1..480 B`，更新目标生命周期代次） |
| | `0x13` | `ATTACH` | 显式建立/确认 SWD 目标连接并恢复应用时钟 |
| | `0x14` | `WATCH_STATS` | 只读返回 4 个 `u32` 采样统计计数（batches / samples / collect_cycles / pack_cycles） |
| | `0x15` | `SW_RESET` | 受检软件复位（HELLO bit 5，支持 SWD 与 V4 JTAG） |
| | `0x16` | `READ_BLOCK` | **高速大块读取**（HELLO bit 6，`1..4096 B`，单帧回复最大 4117 B） |
| | `0x17` | `GUARDED_ACCESS` | 受保护 Cortex-M 睡眠访问（HELLO bit 12：读 1..480 B / 写并验 1..477 B / 读 CPUID） |
| | `0x18` | `PROFILE_ATTACH` | SWD 多 AP 目标绑定配方 v1（HELLO bit 13，如 S32K3 识别与 AP4 绑定） |
| | `0x19` | `SWD_IDENTITY` | 实时探测 `DPIDR` 与 `TARGETID`（HELLO bit 14） |
| **多路 RTT** | `0x20` | `RTT_START` | 传入控制块地址 + `up_mask(u8)` + `down_mask(u8)`，支持 **0～7 共 8 通道** |
| | `0x21` / `0x24` | `RTT_DOWN` | 向指定下行通道写入字节（`0x21` 最多 128 B，`0x24` 最多 480 B，HELLO bit 8） |
| | `0x22` | `RTT_STOP` | 停止并清空全部 RTT 通道 |
| | `0x23` | `RTT_MASK` | 动态替换上/下行通道掩码（HELLO bit 7，全 0 暂停且保留游标） |
| | `0x25` | `RTT_QUANTUM` | 设置 RTT 单次读取量子 `128` 或 `480` 字节（HELLO bit 8） |
| **实时采样** | `0x31` | `WATCH_STOP` | 停止 SuperWatch 分组采样 |
| | `0x32` / `0x33` | `WATCH_START` | 微秒级分组采样（HELLO bit 3，`period_us: 0..60000000`，最多 **15 区域、每区 128 B**；`0x33` 用于 1/2 字节窄对齐单变量） |
| | `0x34` / `0x35` | `BLOCK_START/STOP` | **大块周期采集流**（HELLO bit 11，1～16 区域总计 **1..4096 B**，按 452 B 分片经 `0x42` 上送） |
| **异步事件** | `0x40` | `RTT_EVENT` | 设备主动推送 RTT 上行数据帧（含通道号与数据） |
| | `0x41` | `WATCH_EVENT` | 设备主动推送分组采样数据（最大 1024 B 载荷，含 32 位微秒时间戳与多组样本） |
| | `0x42` | `BLOCK_EVENT` | 设备主动推送 4096 B 大块采集分片（含 64 位起止微秒时间戳、DAP 介入标志与 `FIRST/LAST` 位） |

> 完整协议边界与工程验收说明以开源上位机仓库 [MicroKeen/Mklink-AI-Probe](https://github.com/MicroKeen/Mklink-AI-Probe) 中的最新运行时实现为准。
