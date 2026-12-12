# RTT 日志、命令与回放

**SEGGER RTT** 直接通过 SWD 调试线收发日志和命令，不用额外接串口线，也不占 MCU 串口引脚。MKLink 支持 0 ～ 7 多通道 RTT、与 SuperWatch/SystemView 并行、跨午夜 24h 录盘转 TXT，以及和 AI 共享同一路日志。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/rtt-live-console-v052.png">
    <source src="../../../assets/videos/mklink/05-rtt-live-console.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（STM32F103RE）：自动找到 RTT 控制块，CH0 看日志，CH1 发命令即时回显</figcaption>
</figure>

---

## 一、工作原理一句话看懂

RTT 在 MCU 的 RAM 里开了一组环形缓冲区（控制块 `_SEGGER_RTT`）：MCU 把日志写进 RAM 就继续干活，MKLink 通过调试线随时把数据取走，或者把上位机命令写进下行缓冲区让 MCU 读取执行。

![SEGGER RTT 双向环形缓冲区工作原理](../../images/mklink/rtt/rtt-data-flow.jpg)

---

## 二、单片机端移植步骤

### 1. 加入 SEGGER RTT 源码

从 SEGGER RTT 源码复制 `SEGGER_RTT.c`、`SEGGER_RTT.h`、`SEGGER_RTT_Conf.h`、`SEGGER_RTT_printf.c` 加入工程并添加头文件路径：

![复制 SEGGER RTT 源码文件到单片机工程](../../images/mklink/rtt/rtt-code.jpg)

在 `main()` 中初始化并打印：

```c
#include "SEGGER_RTT.h"

int main(void)
{
    SEGGER_RTT_Init();
    SEGGER_RTT_printf(0, "hello RTT\r\n");

    while (1) {
        /* 业务逻辑 */
    }
}
```

### 2. Keil MDK 把标准 `printf` 接到 RTT

1. 打开 `Project → Manage → Run-Time Environment`；
2. 勾选 **CMSIS-Compiler → CORE**，将 **STDOUT (API)** 设为 **Custom**（旧版 MDK 在 **Compiler → I/O → STDOUT → User**，可从 [ARM CMSIS-Compiler Pack](https://www.keil.arm.com/packs/cmsis-compiler-arm/) 安装）：

![MDK CMSIS-Compiler STDOUT 配置](../../images/mklink/rtt/cmsis-compiler.png)

![旧版 MDK Compiler 配置](../../images/mklink/rtt/compiler.png)

3. 实现 `stdout_putchar()`：

```c
#include "SEGGER_RTT.h"

int stdout_putchar(int ch)
{
    SEGGER_RTT_PutChar(0, ch);
    return ch;
}
```

### 3. RT-Thread 把 MSH 命令行接到 RTT

- **方法 A（仅 RTT）**：直接启用 `SEGGER_RTT` 软件包：

![RT-Thread 启用 SEGGER_RTT 软件包](../../images/mklink/rtt/rt-thread-rtt.png)

- **方法 B（推荐 · 串口与 RTT 共存）**：启用 `agile_console` 软件包并加入 SEGGER RTT 源码：

![RT-Thread 启用 agile_console 软件包](../../images/mklink/rtt/agile-rtt.png)

新建 `agile_console_rtt_be.c`：

```c
#include <rtthread.h>
#include <agile_console.h>
#include "SEGGER_RTT.h"

static struct agile_console_backend _console_backend = {0};

static void rtt_backend_output(rt_device_t dev, const uint8_t *buf, int len)
{
    SEGGER_RTT_Write(0, buf, len);
}

static int rtt_backend_read(rt_device_t dev, uint8_t *buf, int len)
{
    return SEGGER_RTT_Read(0, buf, len);
}

static void segger_rtt_check(void)
{
    while (SEGGER_RTT_HasKey()) {
        agile_console_wakeup();
    }
}

static int agile_console_rtt_init(void)
{
    SEGGER_RTT_Init();
    rt_thread_idle_sethook(segger_rtt_check);
    _console_backend.output = rtt_backend_output;
    _console_backend.read = rtt_backend_read;
    agile_console_backend_register(&_console_backend);
    return 0;
}
INIT_BOARD_EXPORT(agile_console_rtt_init);
```

### 4. 可选：固定 `_SEGGER_RTT` 地址（仅无符号文件时需要）

加载了 AXF/ELF 时上位机会自动找控制块，平时不用固定地址。如需手工固定，可在 `SEGGER_RTT.c` 中指定预留 RAM 地址（确认链接脚本已预留该段 RAM，避免冲突）：

![固定 _SEGGER_RTT 控制块地址位置](../../images/mklink/rtt/rtt-address.png)

```c
#define SEGGER_RTT_OPS_ADDR 0x20000200
#define __ARM_AT(x) ".ARM.__at_"#x
#define ARM_AT(x) __ARM_AT(x)

#if defined(__CC_ARM)
    #define SEGGER_RTT_SECTION __attribute__((at(SEGGER_RTT_OPS_ADDR)))
#elif defined(__ARMCC_VERSION) && (__ARMCC_VERSION >= 6000000)
    #define SEGGER_RTT_SECTION __attribute__((section(ARM_AT(SEGGER_RTT_OPS_ADDR))))
#elif defined(__GNUC__)
    #define SEGGER_RTT_SECTION __attribute__((section(".segger_rtt_ops"), used, aligned(4)))
#else
    #define SEGGER_RTT_SECTION
#endif

SEGGER_RTT_SECTION
SEGGER_RTT_PUT_CB_SECTION(SEGGER_RTT_CB_ALIGN(SEGGER_RTT_CB _SEGGER_RTT));
```

> 也可以直接让 AI 帮你接：`检查当前工程有没有接入 RTT，没有的话把日志和命令行接到 RTT，编译烧录后发一条 help 验证回显。`

---

## 三、上位机查看日志、录盘与回放

1. 在 **配置** 页连好 MKLink 并加载 AXF/ELF（或在 RTT 页顶部直接切换）。
2. 打开 **仪表盘 → RTT View**，系统自动定位 `_SEGGER_RTT`；点 **自动搜索** 也会直接预览所有有效通道复选框。
3. 勾选需要的通道（0 ～ 7，如 `CH0` 看系统日志，`CH1` 看业务通道）并点 **开始**。
4. 滚到底部自动跟随新日志，上翻自动暂停跟随；支持 `Ctrl+F` 搜索，底部可选通道和换行符（`CRLF`/`LF`）发命令。

![STM32F103 多通道 RTT 实时日志与命令回显](../../images/mklink/v052/rtt-live-console-v052.png)

### 24h 录盘、转 TXT 与回放

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/rtt-record-replay-v052.png">
    <source src="../../../assets/videos/mklink/06-rtt-record-replay.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：录制 RTT 日志 → 转带时间戳 TXT → 同窗口载入 .mklog 回放</figcaption>
</figure>

- **跨午夜录盘**：点 **日志 → 开始记录** 保存 `.mklog`，超 24 小时跨午夜自动按日期切分；
- **转 UTF-8 TXT**：停录后点 **转换为 TXT**，自动拼好跨块中文与断行，每行带本地时间戳与时区；
- **离线回放**：点 **日志 → 加载日志** 可在无硬件时按时间轴拖动回看。

![RTT 日志同窗口加载与时间轴回放界面](../../images/mklink/v052/rtt-record-replay-v052.png)

> **性能参考**：STM32H743 在 30 MHz SWD、16 KiB 缓冲下实测持续吞吐 **807.86 KiB/s**（10 MiB 校验 0 丢包）。GUI 开启 RTT 时，AI 可直接共享读取与发命令，无需关窗。

---

## 四、常见排查

| 现象 | 处理方法 |
| --- | --- |
| 搜不到控制块 | 确认程序调用了 `SEGGER_RTT_Init()`、AXF/ELF 与固件一致，必要时从 `.map` 查 `_SEGGER_RTT` 手填 |
| 有输出但发命令没反应 | 确认命令行输入已接到对应 Down 通道，核对通道号和 `CRLF`/`LF` |
| 日志乱码 | 核对 UTF-8 / GBK 编码，检查控制块是否被堆栈踩坏 |
| 点“停止”提示被占用 | 在 **配置 → 后台设置** 检查是否有其他窗口或 AI 仍在订阅 RTT |

---

**相关指南**：[SEGGER RTT 原理](../articles/mcu-debugging-companion.md) · [RTOS Trace / SystemView](systemview.md) · [用 AI 进行 RTT 调试](../../embedded-ai/workflows/rtt-workflow.md)
