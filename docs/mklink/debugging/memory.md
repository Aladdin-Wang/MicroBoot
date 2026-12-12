# Memory、外设 SVD 与选项字节

查缓冲区原始字节、看外设寄存器位域、核对芯片读保护与选项字节，直接使用界面内置的三个工具即可。

> 先楫 HPM 外设 XML 与 OTP 配置详见 [先楫 HPM 使用指南](../hpm/overview.md) 与 [GUI 配置 HPM OTP](../hpm/gui-otp.md)。

---

## 一、Memory：读写内存、自动刷新标红与多格式解码

进入 **仪表盘 → Memory**：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/memory-rw-v052.png">
    <source src="../../../assets/videos/mklink/04-memory-read-write.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（STM32F103RE）：读取 0x20006340 起始 128 字节，写入 78563412 后自动回读校验</figcaption>
</figure>

1. **多地址快照**：填起始地址（按当前 AXF/ELF 或 MAP 核对）与长度（1 ～ 4096 字节）点 **读取**，可保存多组地址随时切换对比。
2. **定时自动刷新 + 变化标红**：开 **自动刷新**（默认 1 秒，最快 0.001 秒），数值变动的字节和右侧解码值会**即时标红**，下一次读数不变自动恢复原色。
3. **行宽与格式即时切换**：每行可选 **1 / 2 / 4 / 8 / 16 字节**；右侧可切换 **ASCII / 有符号整数 / 无符号整数 / `float32` / `float64`** 及大小端（本地重排，不重新读芯片）。
4. **写入并回读校验**：输入偶数位十六进制字节写入，自动回读核对。

![MKLink Memory 视图：多地址切换、自动刷新、float32 解码与变化标红](../../images/mklink/v054/memory-auto-refresh.png)

> 只往明确的测试区或可调参数写入，改前记录原值；写完立刻变回原值，说明 MCU 正在周期刷新该变量。

---

## 二、芯片外设 SVD：不翻手册直接看寄存器位域

进入 **仪表盘 → SuperWatch → 芯片外设**：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/peripheral-svd-live.png">
    <source src="../../../assets/videos/mklink/03-peripherals-and-option-bytes.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：读取 STM32F103RE 选项字节 + SuperWatch 芯片外设 SVD 实时监控 GPIOC.ODR</figcaption>
</figure>

1. 按芯片丝印上的**完整料号**选择器件，自动加载内置原厂 SVD 目录（不要求加载工程 AXF/ELF，也支持手动导入 `*.svd`）。
2. SWD 支持 **16 位与 32 位外设寄存器按原宽度混采**（最多 15 项），还能和 RAM 变量一起分组画曲线。
3. 自动过滤只写或读取会清标志的危险寄存器，避免误干扰外设。

![SuperWatch 芯片外设 SVD 实时观测 GPIOC.ODR](../../images/mklink/v052/peripheral-svd-live.png)

---

## 三、STM32 选项字节可视化查看与配置

进入 **脱机烧录 → 选项字节配置**，可直观查看并受控修改 STM32 全系主流芯片的读保护（RDP）、硬件看门狗（WDG）、掉电复位（BOR）和写保护（WRP）位域（需先停止波形/RTT 采集）。

![STM32F103RE 选项字节读取结果](../../images/mklink/v052/option-bytes-read.png)

原理详解见 [STM32 选项字节原理与配置](../articles/option-bytes.md)。

---

## 四、直接让 AI 帮你查

> 帮我读一下接收缓冲区和 DMA 计数器，看看为什么数据停了；只读检查，不要改写寄存器。

---

**相关指南**：[HardFault 定位](hardfault.md) · [SuperWatch 波形与回放](../observation/superwatch.md) · [变量、内存与寄存器 AI 工作流](../../embedded-ai/workflows/memory-workflow.md)
