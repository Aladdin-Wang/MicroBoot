# SuperWatch（J-Scope）：实时波形、在线改参、录盘回放与导出 Excel

不用改代码、不用占串口，直接加载工程 AXF/ELF 就能通过 SWD 实时画出全局变量和外设寄存器波形，并支持采集中改参、跨日录盘、分组回放以及右键导出缓存 ZIP。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/superwatch-sine4-v052.png">
    <source src="../../../assets/videos/mklink/07-superwatch-sine4-live.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（STM32F103RE）：勾选四路 90° 正弦波变量，1000 Hz 实时采样</figcaption>
</figure>

---

## 一、4 步画出第一条波形

1. 在 **配置** 页连接 MKLink 并加载与板上固件**同次编译**的 AXF / ELF / OUT（也可在 SuperWatch 顶部直接切换）。
2. 进入 **仪表盘 → SuperWatch**，在左侧搜索并勾选全局变量、结构体成员或数组元素；切到 **芯片外设** 还可直接勾选外设寄存器一起观测。
3. 选好采样间隔（日常推荐 **1 ms / 1000 Hz**，SWD 时钟建议 **10 MHz ～ 30 MHz**）。
4. 点击 **开始**，即可看实时波形：
   - 可给信号设中文别名、单位、公式换算、分组与颜色，配置会**按 AXF/ELF 路径自动保存**；
   - 采集中切到 RTT 发命令再切回来，波形不会丢；遇到采样空档自动断线并提示时长。

![SuperWatch 实时波形采样与右键导出缓存](../../images/mklink/v054/superwatch-cache-export.png)

![SuperWatch 四路 90° 正弦波实时采样界面](../../images/mklink/v052/superwatch-sine4-v052.png)

---

## 二、录盘、分组回放、导 Excel 与忘开日志补救

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/superwatch-record-replay-v052.png">
    <source src="../../../assets/videos/mklink/08-superwatch-record-replay.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：录制 .mklog → 转导出 .xlsx → 同窗口载入倍速/分窗回放</figcaption>
</figure>

- **跨日录盘与转 Excel**：点击 **日志 → 开始记录** 选择保存目录，后台写入 `.mklog`（超 24 小时跨午夜自动按本地日期切分）；停录后点 **转换为 Excel** 可合并导出 `.xlsx`。
- **离线分组回放**：点 **日志 → 加载日志**（无需连硬件）加载 `.mklog` / CSV / TXT / JSONL；自动还原录制时的分组，支持新建分组、分窗查看、0.25x ～ 16x 倍速回放与导出截图，点 **返回实时** 退出回放。
- **忘开录盘补救**：只要没关 SuperWatch 窗口（停采或断线都行），在波形区 **右键 → 导出缓存（Excel + 回放）**，直接保存含 `.xlsx` 和可回放 `.mklog` 的 ZIP。

![SuperWatch 波形日志加载与分窗回放界面](../../images/mklink/v052/superwatch-record-replay-v052.png)

---

## 三、采集中实时改参（调 PID / FOC）

不用停采样，直接在变量栏输入新值回车即可写入目标并自动回读校验，波形上会标出写入时刻，方便直接看阶跃响应：

![STM32F103 连续采集中实时写入目标值的阶跃响应](../../images/mklink/cases/stm32f103-rt-thread/pid-live-write-step-20261002.gif)

需要让 AI 一起看波形调参时，见 [用曲线调 PID / FOC](../../embedded-ai/workflows/pid-workflow.md)。

---

## 四、触发、光标、数组快照与外设混采

- **单次触发**：选好通道、上升/下降沿和阈值，开“单次”定格突变瞬间。
- **A/B 光标**：拖出两条光标直接读时间差、频率和幅值差。
- **数组快照**：选中数组父节点设好下标范围，横轴按索引展开（适合看 ADC 缓冲、FFT 频谱）。
- **外设 16/32 位混采**：切到 **芯片外设** 按芯片丝印选内置 SVD，可直接和 RAM 变量同屏采样分组（详见 [Memory 与外设 SVD](../debugging/memory.md)）。

![SuperWatch 单次触发定格](../../images/mklink/v052/superwatch-trigger-v052.png)

![SuperWatch A/B 光标测量](../../images/mklink/v052/superwatch-cursor-v052.png)

![SuperWatch 64 点数组快照](../../images/mklink/v052/superwatch-array-v052.png)

---

## 五、实测采样基线与注意事项

以下为 30 MHz SWD、0 丢包实测基线：

| 测试芯片 | 测试项目 | 实测速率 |
| --- | --- | ---: |
| **STM32H743** | 单个 4 B 变量持续采样 | **263,869 组/秒** |
| **STM32F103** | 4 个连续 float（16 B） | **43,487 组/秒**（V4）/ **43,076 组/秒**（V3） |
| **STM32F103RET6** | 连续 4 KiB 内存块 | **1,061.56 KiB/s** |
| **定周期精度（60 s）** | 1 ms / 0.5 ms 定时采 4 float | **999.96 µs / 499.98 µs**（0 丢帧） |

- 单次最多同时采 **15 个离散地址分组**（每组最大 128 B）；
- 烧录、改时钟或读选项字节前，请明确点 **停止**（暂停视图或切标签页不会停后台采集）。

---

**相关指南**：[RTT 日志与命令行](rtt.md) · [RTOS Trace / SystemView](systemview.md) · [用曲线调 PID / FOC](../../embedded-ai/workflows/pid-workflow.md)
