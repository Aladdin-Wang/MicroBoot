# Python SDK、CLI 与底层协议

面向自动化测试、CI/CD 打包与协议对接工程师。Python SDK 与 CLI 均通过 **本机共享后台** 连接 MKLink，不直接抢占串口，可与桌面/Web GUI 及 AI 会话同时运行。

---

## 一、Python 共享 SDK（`SharedDevice`）

```python
from mklink import connect_shared

# 省略 project_root / axf 时自动复用共享后台已加载的工程与符号
with connect_shared(probe="电机板", name="自动测试脚本") as device:
    status = device.call("device_status")              # 查询设备与目标状态
    cpuid = device.read_register("SCB.CPUID")          # 读单个 32 位寄存器
    raw = device.read_memory(0x20000000, 16)           # 读内存 (1..4096 B)
    chunks = device.read_memory_regions([              # 批量读最多 16 个离散区 (总计 <= 4096 B)
        (0x20000000, 8),
        (0x20001000, 16),
    ])
    rows = device.watch(["g_tick", "motor.speed_fb", "samples[0]"])  # 一次读 1..16 个变量

    # 写内存（默认自动回读校验，不一致直接抛异常，不自动重试）
    device.write_memory(0x20001000, bytes.fromhex("78563412"), verify=True)

    # 订阅已有 RTT 流（退出 with 仅解除本脚本订阅，不影响 GUI）
    device.call("rtt_start")
    history = device.call("rtt_history")
```

### 常用方法速查

| 方法 | 说明 |
| --- | --- |
| `call(capability, arguments=None)` | 调用任意后台共享能力（`device_status`、`rtt_*`、`superwatch_values`、`fault_snapshot`、`read_peripherals` 等） |
| `read_memory` / `read_memory_regions` / `write_memory` | 读写目标内存（`write_memory` 默认 `verify=True` 回读校验） |
| `watch(names)` / `read_register(name)` | 按符号路径读 1..16 个标量变量，或读单个 32 位命名寄存器 |
| `halt()` / `resume()` / `step()` | 暂停、继续或单步执行 Cortex-M 内核（持续采集中拒绝） |
| `start_job(action, *, request_id, confirm=False, arguments=None)` / `job_status(job_id=None)` | 提交独占后台任务（`flash` / `erase` / `reset`）并查询状态 |

运行时管理辅助函数（`mklink.runtime`）：`control_runtime`（查/停会话与采集）、`probe_led_brightness`（亮度）、`probe_firmware`（查/升固件）、`reload_symbols`（重载符号）。

---

## 二、常用 CLI 命令

多台下载器时加 `--probe <设备ID或别名>`，单台可省略；完整参数可用 `python -m mklink <子命令> --help` 查看。

```powershell
# 1. 探针列表、起别名、拉起 GUI 与后台控制
python -m mklink probes list
python -m mklink probes alias <设备ID或COM口> "电机板"
python -m mklink gui --probe "电机板" --project-root <工程目录>
python -m mklink runtime status
python -m mklink runtime firmware check --probe "电机板"
python -m mklink runtime stop --probe "电机板" --confirm

# 2. 状态、时钟、供电、内存、寄存器、内核与故障
python -m mklink device-status --probe "电机板"
python -m mklink debug-speed medium --probe "电机板" --save
python -m mklink power-read --probe "电机板" --json
python -m mklink read-ram --addr 0x20000000 --size 16 --probe "电机板"
python -m mklink write-ram --addr 0x20001000 --hex 78563412 --probe "电机板"
python -m mklink watch counter,samples[0] --probe "电机板" --period 1
python -m mklink halt --probe "电机板"
python -m mklink hardfault --probe "电机板"

# 3. 外设与离线符号分析
python -m mklink peripherals targets --project-root <工程目录> --query STM32F103RE
python -m mklink peripherals read GPIOB.IDR GPIOB.12 --probe "电机板"
python -m mklink symbols <工程.axf>
python -m mklink typeinfo <工程.axf> <结构体名>
```

此外还内置 `rtt`、`superwatch`、`systemview`、`vofa`、`serial`、`modbus`、`security lock/unlock` 等子命令。

### 无探针离线打脱机包（CI/CD）

```powershell
# 生成普通 .MKP 脱机包（含初始序列号 .STA 等配套文件时输出 .zip）
python -m mklink offline-package project.json --output MKLINK.MKP
python -m mklink offline-package project.json --output offline-bundle.zip
```

`project.json` 核心字段：`model`（`"V3"` / `"V4"`）、`task_format`（`"mkp_v1"`）、`target_part`（完整芯片料号）、`algorithms`（FLM 算法列表）、`firmwares`（相对路径、关联 `algorithm_id` 及 BIN 基址）。加密限次包须连接物理下载器配合 `.mkkey` 部署。

---

## 三、USB CDC MUX 二进制协议（`MLX1` 速查）

MKLink 命令口使用小端二进制协议 `MLX1` 并发承载多路 RTT、SuperWatch、内存访问与探针管理。

### 帧格式

| 偏移 | 长度 | 字段 | 说明 |
| --- | ---: | --- | --- |
| `0x00` | 4 B | `magic` | ASCII `MLX1`（`4D 4C 58 31`） |
| `0x04` | 1 B | `version` | 请求与常规应答固定 `1`；精简 Watch 事件帧可为 `2`（无末尾 CRC） |
| `0x05` | 1 B | `opcode` | 操作码；应答帧置位 bit 7（`req_op \| 0x80`） |
| `0x06` | 2 B | `length` | `payload` 字节长度 |
| `0x08` | 4 B | `epoch` | 当前会话代次（`HELLO` 返回） |
| `0x0C` | 4 B | `request_id` | 严格递增请求序号 |
| `0x10` | `length` B | `payload` | 载荷（应答首字节为状态码：`0` 成功） |
| 末尾 | 4 B | `crc32` | `version=1` 时覆盖 `magic..payload` 的 IEEE CRC32 |

### 常用 Opcode

| 分类 | Opcode | 说明 |
| --- | :---: | --- |
| **会话与探针** | `0x01`–`0x06` | `HELLO` / `ECHO` / `EXIT` / `CLAIM`（8B nonce，5s 租约）/ `PROBE_INFO` / `STARTUP_RECORD` |
| **目标与内存** | `0x10`–`0x19` | `STATUS` / `READ_MEM` / `WRITE_MEM` / `ATTACH` / `WATCH_STATS` / `SW_RESET` / `READ_BLOCK`（≤4096 B）/ `SLEEP_ACCESS` / `PROFILE_ATTACH` / `SWD_IDENTITY` |
| **供电与脱机** | `0x1A`–`0x1C` | `POWER_GET` / `POWER_SET` / `NATIVE_JOB` |
| **RTT 与运维** | `0x20`–`0x2A` | `RTT_START/DOWN/STOP/MASK/QUANTUM` / `LED_BRIGHTNESS` / `PRIVATE_STARTUP` / `JOB_COUNTER` / `SECURE_JOB` / `FACTORY_RESET` |
| **波形与外设** | `0x31`–`0x36` | `WATCH_STOP/START` / `BLOCK_START/STOP` / `REGISTER_BATCH_START`（16/32 位外设混采） |
| **事件推送** | `0x40`–`0x42` | `RTT_EVENT` / `WATCH_EVENT` / `BLOCK_EVENT` |

完整实现与字段定义请查阅开源仓库 [MicroKeen/Mklink-AI-Probe](https://github.com/MicroKeen/Mklink-AI-Probe)。
