# Memory、外设 SVD 与选项字节

当需要核对通信缓冲区原始字节、检查相邻内存是否被踩坏、实时查看芯片外设寄存器位域，或核对芯片读保护/选项字节配置时，可直接使用 **Memory**、**SuperWatch 芯片外设（SVD）** 与 **选项字节读取** 三个内置工具。

---

## 一、Memory：原始 RAM 读写与回读校验

怀疑 DMA 缓冲区、协议帧或状态标志位异常时，直接进入 **仪表盘 → Memory**：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/memory-rw-v052.png">
    <source src="../../../assets/videos/mklink/04-memory-read-write.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（MKLink V4 + 上位机 0.5.2 + STM32F103RE）：读取 0x20006340 起始 128 字节，写入 78563412 后回读核对为 78 56 34 12</figcaption>
</figure>

1. 输入起始地址（可从当前 AXF/ELF 符号或 MAP 获取，切勿照抄旧编译地址）和读取长度（单次 1 ~ 4096 字节），点击 **读取**；
2. 结合右侧十六进制与 ASCII 视图核对字节序与数据结构；
3. 需要修改测试区数值时，输入偶数位十六进制字节执行写入，MKLink 会自动完成**写入并回读校验**。

![STM32F103 Memory 读写内存并回读核对](../../images/mklink/v052/memory-rw-v052.png)

!!! warning "写内存注意事项"
    - 仅向工程明确预留的测试区或可调参数写入，修改前先记录原值；
    - 如果写完后数值立即恢复原样，通常说明 MCU 主循环或中断正在周期刷新该变量；
    - 重新编译或修改链接脚本后，请重新核对变量地址。

---

## 二、芯片外设 SVD：无需改代码，实时看寄存器位域

调 GPIO、定时器、ADC、DMA 或串口外设时，不必翻着数据手册手动算寄存器偏移地址。进入 **仪表盘 → SuperWatch → 芯片外设**：

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/peripheral-svd-live.png">
    <source src="../../../assets/videos/mklink/03-peripherals-and-option-bytes.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示：脱机页读取 STM32F103RE 选项字节（RDP/WDG_SW/WRP）+ SuperWatch 芯片外设 SVD（4,876 项）实时观测 GPIOC.ODR</figcaption>
</figure>

1. 选择目标芯片对应的内置 **SVD 外设目录**（例如 `STM32F103RC` 自动解析出 **4,876 项**外设寄存器与位域，**不要求加载工程 AXF/ELF**）；
2. 搜索并勾选关注的外设寄存器或单个位域（如 `GPIOC.ODR`、`GPIOC.ODR.ODR0`、`DMA1.CNDTR1`）；
3. 启动采样即可实时观察外设状态变化，并自动过滤标注了读副作用的危险寄存器。

![SuperWatch 芯片外设 SVD 实时观测 GPIOC.ODR](../../images/mklink/v052/peripheral-svd-live.png)

> 轮询读取外设寄存器适合查看配置态、计数器和低频状态切换；纳秒/微秒级硬件窄脉冲仍需配合示波器或逻辑分析仪。

---

## 三、选项字节与芯片配置只读核对

联调与交付前想确认芯片读保护（RDP）、硬件看门狗、复位配置或写保护状态，进入 **脱机烧录 → 选项字节 / OTP 配置** 点击 **读取配置**：

![STM32F103RE 选项字节读取结果](../../images/mklink/v052/option-bytes-read.png)

- **Arm Cortex-M**：直接读出并解析选项字节与影子值，免去手写测试代码；
- **先楫 HPM（V4 / HPMLink V4）**：支持通过 JTAG/ISP 只读检查 OTP 熔丝、影子值与锁定状态，详见 [GUI 配置 HPM 选项字节与用户 OTP](../hpm/gui-otp.md)。

> 读取选项字节需在空闲连接下执行；若当前有 RTT / SuperWatch 正在采集，请先停止采集再点读取。

---

## 四、让 AI 协助核查内存与外设

> 帮我查一下接收缓冲区和 DMA 传输计数，看看为什么数据不再更新；只读检查，不要改写寄存器。

---

**相关指南**：[HardFault / RISC-V Trap 定位](hardfault.md) · [SuperWatch 波形与回放](../observation/superwatch.md) · [变量、内存与寄存器 AI 工作流](../../embedded-ai/workflows/memory-workflow.md)
