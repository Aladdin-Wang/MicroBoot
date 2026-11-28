# RTT 原理、单片机移植与上位机多通道操作

**SEGGER RTT（Real-Time Transfer，实时传输）** 通过 SWD / JTAG 调试接口在主机与 MCU 之间实现高速双向通信，**无需额外连接 USB 转串口模块，也不占用宝贵的 MCU 业务 UART 引脚**。在 MKLink 配套固件与上位机 0.5.x 下，RTT 支持 **多路通道（MUX 0 ～ 7）分工**、**单探针与 IDE / SuperWatch 并行**、**带时间戳录制导出 TXT** 与 **同窗口 `.mklog` 回放**。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/rtt-live-console-v052.png">
    <source src="../../../assets/videos/mklink/05-rtt-live-console.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（MKLink V4 + 上位机 0.5.2 + STM32F103RE）：自动定位 RTT 控制块 0x20000d00，CH0 输出 RT-Thread 日志，CH1 发送 STM32_OK 即时回显</figcaption>
</figure>

---

## 一、RTT 的工作原理（一分钟看懂）

传统串口打印占用 MCU UART 引脚、接线繁琐且阻塞耗时；RTT 则直接在 **MCU 的 RAM 中建立共享环形缓冲区**，把数据搬运工作交给调试器：

> **形象理解**：就像在 MCU 的 RAM 里放了一组“双向邮箱”。MCU 把要打印的数据放进邮箱就继续干活，MKLink 通过 SWD / JTAG 随时来取信或投递命令，互不打扰。

1. **核心控制块 `_SEGGER_RTT`**：位于目标 MCU RAM 中，保存所有 **上行缓冲区（UpBuffer：MCU → PC）** 与 **下行缓冲区（DownBuffer：PC → MCU）** 的首地址、大小、写指针与读指针；
2. **发日志（MCU → PC）**：MCU 调用 `SEGGER_RTT_Write` / `SEGGER_RTT_printf` 将字节 `memcpy` 写入 UpBuffer，MKLink 通过调试口高速读出并更新读指针；
3. **发命令（PC → MCU）**：上位机或 AI 将指令写入 DownBuffer，MCU 随时从中读出并交给命令行（如 RT-Thread MSH）解析执行；
4. **缓冲策略**：缓冲区满时，非阻塞模式（`NO_BLOCK_SKIP`）会丢弃溢出字节不拖慢 CPU，阻塞模式（`BLOCK_IF_FIFO_FULL`）会等待主机取走后再写入（高速无损传输常配合大缓冲区使用）。

![SEGGER RTT 双向环形缓冲区工作原理](../../images/mklink/rtt/rtt-data-flow.jpg)

---

## 二、单片机端详细移植步骤

### 1. 基础 C 工程集成 SEGGER RTT 源码

1. 从 SEGGER J-Link 安装目录的 `Samples/RTT`（或官方仓库）复制 `SEGGER_RTT.c`、`SEGGER_RTT.h`、`SEGGER_RTT_Conf.h`、`SEGGER_RTT_printf.c` 加入你的工程，并添加头文件路径：

![复制 SEGGER RTT 源码文件到单片机工程](../../images/mklink/rtt/rtt-code.jpg)

2. 在 `main()` 中初始化并输出测试日志：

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

### 2. Keil MDK 将标准 `printf` 重定向到 RTT

不想把工程里已有的 `printf` 全改成 `SEGGER_RTT_printf`，可通过 MDK 的 RTE 编译器组件直接接管标准输出：

1. 在 Keil 中打开 **Manage Run-Time Environment**（菜单 `Project → Manage → Run-Time Environment`）；
2. 展开 **CMSIS-Compiler**，勾选 **CORE**，并将 **STDOUT (API)** 设为 **Custom**（旧版 MDK 位于 **Compiler → I/O → STDOUT → User**，或从 [ARM CMSIS-Compiler Pack](https://www.keil.arm.com/packs/cmsis-compiler-arm/) 安装）：

**新版 MDK（CMSIS-Compiler，点击图片可放大）：**

![MDK CMSIS-Compiler STDOUT 配置](../../images/mklink/rtt/cmsis-compiler.png)

**旧版 MDK（Compiler Pack）：**

![旧版 MDK Compiler 配置](../../images/mklink/rtt/compiler.png)

3. 在工程 C 文件中实现 `stdout_putchar()`：

```c
#include "SEGGER_RTT.h"

int stdout_putchar(int ch)
{
    SEGGER_RTT_PutChar(0, ch);
    return ch;
}
```

### 3. RT-Thread 将 MSH 命令行重定向到 RTT

RT-Thread 工程提供两种常用接入方式：

- **方法 A：直接启用 `SEGGER_RTT` 软件包**（将控制台与 MSH 直接切换到 RTT）：

![RT-Thread 启用 SEGGER_RTT 软件包](../../images/mklink/rtt/rt-thread-rtt.png)

- **方法 B：启用 `agile_console` 软件包（推荐 · UART 与 RTT 双口并存）**  
  在不影响原有串口控制台的前提下，额外挂载一路 RTT 命令行后端：
  1. 在 RT-Thread Env / Studio 中启用 `agile_console` 软件包，并按上文把 SEGGER RTT 源码加入工程：

![RT-Thread 启用 agile_console 软件包](../../images/mklink/rtt/agile-rtt.png)

  2. 在工程中新建 `agile_console_rtt_be.c` 适配后端：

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

### 4. 可选：固定 `_SEGGER_RTT` 控制块地址（便于无符号快速连接）

使用 MKLink 上位机并加载 AXF/ELF 时会自动解析控制块地址，**日常无需手工固定**。如果需要在无符号文件、外部串口助手或上电自动连接场景下固定地址，可在 `SEGGER_RTT.c` 中为 `_SEGGER_RTT` 指定固定 RAM 地址（下例以 `0x20000200` 为例，**务必先确认链接脚本中预留了该段 RAM，避免与堆栈或全局变量冲突**）：

![固定 _SEGGER_RTT 控制块地址位置](../../images/mklink/rtt/rtt-address.png)

```c
#define SEGGER_RTT_OPS_ADDR 0x20000200
#define __ARM_AT(x) ".ARM.__at_"#x
#define ARM_AT(x) __ARM_AT(x)

#if defined(__CC_ARM)  // ARM Compiler 5 (AC5)
    #define SEGGER_RTT_SECTION __attribute__((at(SEGGER_RTT_OPS_ADDR)))
#elif defined(__ARMCC_VERSION) && (__ARMCC_VERSION >= 6000000)  // ARM Compiler 6 (AC6)
    #define SEGGER_RTT_SECTION __attribute__((section(ARM_AT(SEGGER_RTT_OPS_ADDR))))
#elif defined(__GNUC__)  // GCC（需同步在 .ld 链接脚本中把 .segger_rtt_ops 放到预留地址）
    #define SEGGER_RTT_SECTION __attribute__((section(".segger_rtt_ops"), used, aligned(4)))
#else
    #define SEGGER_RTT_SECTION
#endif

SEGGER_RTT_SECTION
SEGGER_RTT_PUT_CB_SECTION(SEGGER_RTT_CB_ALIGN(SEGGER_RTT_CB _SEGGER_RTT));
```

> 也可以直接把移植工作交给 AI：
> **帮我检查当前工程是否已接入 RTT；若未接入，把日志与命令行接到 RTT，编译下载后发一条 `help` 验证双向回显。**

---

## 三、在上位机 0.5.2 中使用多通道 RTT（推荐）

1. 在 **配置** 页连接 MKLink 并加载与固件匹配的 AXF/ELF（也支持在 RTT 页面顶部直接打开/切换 AXF/ELF）。
2. 打开 **仪表盘 → RTT View**，系统自动依据符号表定位 `_SEGGER_RTT` 地址（也可点击 **自动搜索** 在目标有效 RAM 内查找）。
3. 勾选工程启用的通道（MUX 模式支持 **0 ～ 7 通道**，例如 `CH0` 看系统日志/MSH 命令行，`CH1` 跑专用业务文本或回显），点击 **开始**。
4. 在底部发送区输入命令（如 `help`、`version`），选好换行符（STM32 RT-Thread 示例用 `CRLF`）与目标通道后发送；支持 **`Ctrl+F` / `⌘F`** 快速检索历史输出。

![STM32F103 多通道 RTT 实时日志与命令回显](../../images/mklink/v052/rtt-live-console-v052.png)

### 日志录盘、导出 TXT 与同窗口回放

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/rtt-record-replay-v052.png">
    <source src="../../../assets/videos/mklink/06-rtt-record-replay.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：开启带时间戳 RTT 记录 → 发送 MSH version → 停止并导出 TXT → 同窗口载入 .mklog 时间轴回放</figcaption>
</figure>

- 点击 **开始记录**，后台按时间戳异步写入工程 `.mklink/logs/rtt/`；
- 停止后可一键 **导出带时间戳的 TXT**（便于交给 AI 按时间线排查），或直接在同窗口载入 `.mklog` 拖动进度条与倍速回放。

![RTT 日志同窗口加载与时间轴回放界面](../../images/mklink/v052/rtt-record-replay-v052.png)

---

## 四、最新实测吞吐基线与先楫 HPM 支持

以下为 V4.7.2+ 固件在阻塞模式、CH1 16 KiB 环形缓冲、连续传输 **10 MiB 逐字节校验 0 丢包** 下的实测持续吞吐：

| 目标与接口 | 写块大小 | 实测持续吞吐 | 校验结果 |
| --- | --- | ---: | :---: |
| **STM32H743 · 30 MHz SWD** | 1024 B / 2048 B | **807.86 KiB/s** / 807.69 KiB/s | 10 MiB，0 丢包 |
| **HPM5301 · 30 MHz JTAG**（仅限 V4） | 1024 B / 2048 B | **647.82 KiB/s**（目标）/ **646.37 KiB/s**（主机） | 10 MiB，0 丢包 |

---

## 五、GUI 与 AI 共享同一路 RTT & 兼容外部串口助手

- **GUI 与 AI 共享（推荐）**：在 0.5.x 共享后台下，GUI 已开启 RTT 时，直接让 AI 订阅同一路 RTT 发命令或读日志即可，**无需先关窗口或停采集**。
- **传统第三方串口助手映射（独立兼容模式）**：在未启动上位机共享后台的场景下，MKLink 仍兼容通过第三方串口助手连接命令口手动执行 `RTTView.start(addr, size, ch)` 或写入 U 盘 `python/default_config.py` 实现上电自动启动，详细原理解读见 [RTT 的使用原理（保留原文）](../articles/mcu-debugging-companion.md)。

---

## 六、常见问题排查

| 现象 | 检查与处理 |
| --- | --- |
| 自动搜索找不到控制块 | 确认固件确实调用了 `SEGGER_RTT_Init()`、AXF/ELF 与当前固件匹配、控制块未被栈溢出覆盖；必要时从 `.map` 文件查找 `_SEGGER_RTT` 地址手工填入 |
| 有日志输出但发命令无反应 | 确认目标程序把命令行输入接到了对应 RTT Down 通道（如 `agile_console` 回调），并检查换行符（`CRLF`/`LF`）与通道号 |
| 中文或日志乱码 | 核对字符编码（UTF-8 / GBK），以及控制块地址是否被其他内存操作意外覆盖 |
| 点击“停止”提示被占用 | 检查 **配置 → 后台管理** 是否有其他窗口或 AI 会话仍订阅 RTT，解除其订阅后再停止 |

---

**相关指南**：[RTT 的使用原理（保留原文）](../articles/mcu-debugging-companion.md) · [RTOS Trace / SystemView](systemview.md) · [用 AI 进行 RTT 调试](../../embedded-ai/workflows/rtt-workflow.md)
