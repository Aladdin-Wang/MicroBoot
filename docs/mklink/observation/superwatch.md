# SuperWatch：实时波形、在线写参、录盘回放与导出 Excel

无需占用业务串口，也不用改一行固件代码去手写数据打包协议。**SuperWatch** 直接解析工程的 AXF / ELF / OUT 符号表，通过 SWD / JTAG 调试接口高速采样目标 RAM 变量与外设寄存器，实时绘出波形，并支持 **连续采集中实时写参、全程录盘回放、一键导出 Excel，以及与 AI 共享同一条数据流**。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/superwatch-sine4-v052.png">
    <source src="../../../assets/videos/mklink/07-superwatch-sine4-live.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（MKLink V4 + 上位机 0.5.2 + STM32F103RE）：勾选四路相差 90° 的正弦波变量，1000 Hz 实时流畅采样</figcaption>
</figure>

---

## 一、快速上手：4 步画出第一条变量曲线

1. 在 **配置** 页连接 MKLink 并加载与板上固件**同次编译**的 AXF / ELF / OUT（也可直接在 SuperWatch 顶部快捷打开或切换符号文件）。
2. 进入 **仪表盘 → SuperWatch**，在左侧变量树搜索目标全局变量、结构体成员或数组元素并勾选。
3. 选择采样间隔（日常观察推荐 **1 ms / 1000 Hz**，调试时钟建议 **10 MHz ~ 30 MHz**）。
4. 点击 **开始** 即可实时看到波形；支持自定义**中文别名、单位、数学公式换算、曲线颜色**以及**拖动分组 / 按组勾选**。

> **自动记住你的工作区**：你勾选的变量、分组、颜色、公式与外设寄存器配置会自动**按 AXF/ELF 路径保存**（桌面与 Web 共用），下次打开同一工程无需重选。

![SuperWatch 四路 90° 正弦波实时采样界面](../../images/mklink/v052/superwatch-sine4-v052.png)

---

## 二、波形录盘、同窗口倍速/分窗回放与导出 Excel

调电机、电源或偶发跳变时，把整段过程完整录下来复盘最稳妥：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/superwatch-record-replay-v052.png">
    <source src="../../../assets/videos/mklink/08-superwatch-record-replay.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：录制四路正弦波至 .mklog → 一键转换为 .xlsx Excel 表格 → 同窗口载入原记录并倍速/分窗回放</figcaption>
</figure>

1. 采样前或采样中点击 **开始记录**，后台异步将带精确时间戳的样本落盘为索引式 `.mklog` 文件（不阻塞绘图）；
2. 停止记录后，可以：
   - **同窗口回放**：直接加载 `.mklog`（无硬件连接时也能离线回放！），支持暂停、拖进度条、**倍速播放**与**拆分独立子窗对比单路波形**；
   - **导出 Excel / CSV / PNG**：一键转换 `.xlsx` 按时间与变量分列做精细计算，或导出图片写报告。

![SuperWatch 波形日志加载与分窗回放界面](../../images/mklink/v052/superwatch-record-replay-v052.png)

---

## 三、连续采集中实时修改参数（调 PID / FOC 利器）

在配套固件下，SuperWatch 支持在**不停止采样的情况下实时写入变量**，并自动回读校验、在曲线上标记写入时刻，直接观察完整阶跃响应：

![STM32F103 连续采集中实时写入目标值的阶跃响应](../../images/mklink/cases/stm32f103-rt-thread/pid-live-write-step-20261002.gif)

- 只需在变量栏直接输入新值并确认，写入前的历史波形完整保留；
- 你也可以直接让 AI 订阅同一条共享数据流分析过冲与调节时间，并在你确认的安全范围内协助调参（详见 [用曲线调 PID / FOC](../../embedded-ai/workflows/pid-workflow.md)）。

---

## 四、触发捕获、A/B 光标、数组快照与芯片外设 SVD

- **单次触发**：选定触发通道、边沿与阈值，开启“单次”模式即可定格异常突变前后的数据；
- **A/B 光标测量**：拖出 A/B 两条光标，直接读出两时刻的时间差、频率与幅值差；
- **数组快照**：选中数组父节点并指定索引范围，横轴按数组下标展开，适合观察 ADC 缓冲区、FFT 频谱或查找表；
- **芯片外设 SVD**：切到 **芯片外设** 面板，无需工程符号文件即可按芯片 SVD 直接勾选 `GPIOC.ODR` 等外设寄存器位域实时监控（详见 [Memory、外设 SVD 与选项字节](../debugging/memory.md)）。

### 1. 单次触发定格突变（点击图片可放大）

![MKLink 0.5.2 SuperWatch 单次触发定格：superwatch_ch00 上升沿阈值 T=20.00 触发抓取](../../images/mklink/v052/superwatch-trigger-v052.png)

### 2. A/B 光标测量时间差、频率与幅值差

![MKLink 0.5.2 SuperWatch A/B 光标测量：实时读出 dT、freq 与双通道幅值差](../../images/mklink/v052/superwatch-cursor-v052.png)

### 3. 数组快照按索引展开

![MKLink 0.5.2 SuperWatch 64 点数组快照：按索引 0..63 展开 superwatch_array_wave](../../images/mklink/v052/superwatch-array-v052.png)

---

## 五、15 档调试时钟与最新实测性能基线

MKLink 配套固件提供 **15 档调试时钟（`1 kHz` ～ `30 MHz`）**（V3 支持 Arm SWD；**仅 MKLink V4 / HPMLink V4 支持先楫 HPM JTAG，V3 不支持 HPM**），可在 **配置 → 连接设备** 停止采集后切换并保存。以下为最新固件实测的持续读取基线（完整校验、0 丢包）：

| 目标架构与芯片 | 调试接口与时钟 | 测试项目 | 最新实测速率 | 备注 |
| --- | --- | --- | ---: | --- |
| **STM32H743**（Arm） | 30 MHz SWD | 单个 4 B 变量持续采集 | **263,869 组/秒** | V4.7.2+，10,000 组两轮均值 |
| **STM32F103**（Arm） | 30 MHz SWD | 4 个连续 float（16 B） | **43,487 组/秒**（V4.7.4）<br>**43,076 组/秒**（V3.7.0） | 5 组 1 秒窗口中位数，0 读错 0 丢包 |
| **STM32F103RET6**（Arm） | 30 MHz SWD | 连续 4 KiB 内存块 | **1,061.56 KiB/s** | 30 MHz SWD 持续读取 |
| **HPM5301**（先楫） | 30 MHz JTAG | 单个 4 B 变量持续采集 | **127,898 组/秒** | V4.7.2+，10,000 组两轮均值 |
| **HPM5301**（先楫） | 30 MHz JTAG | 4 个连续 float（16 B） | **37,196 组/秒** | V4.7.2+，10,000 组两轮均值 |
| **定周期精度**（4 float） | 30 MHz SWD / JTAG | 1 ms / 0.5 ms 定时采样 60 秒 | **999.96 µs / 499.98 µs**（SWD）<br>**1000.00 µs / 500.00 µs**（JTAG） | 0 丢帧，无超过 1.5 倍间隔空档 |

!!! note "采集边界与统计口径说明"
    - SuperWatch 单次最多支持 **15 个离散地址分组**（每分片最大 128 B）；
    - 实际采样速率受目标芯片速度、通道字节总数与调试时钟共同决定，应以页面实时显示和导出数据的时间戳为准，不把单变量速率直接等同于多通道速率或屏幕刷新帧率；
    - **点击图表“暂停”或切换标签页不会停止后台采集**；需要执行烧录、切时钟或读选项字节前，请先明确点击 **停止**。

---

**相关指南**：[RTT 日志与命令行](rtt.md) · [RTOS Trace / SystemView](systemview.md) · [用曲线调 PID / FOC](../../embedded-ai/workflows/pid-workflow.md)
