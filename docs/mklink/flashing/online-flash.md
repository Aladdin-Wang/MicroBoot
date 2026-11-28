# 在线编译与烧录

无论你是在 Keil / IAR 里边改代码边调试，还是手里已经有现成的 `.hex` / `.bin` 固件，MKLink 都可以直接完成擦除、编程、校验和复位。上位机与完整 Skill 已内置常用 Arm Cortex-M 芯片的 FLM 算法，开箱即用；先楫 HPM 系列通过片上 ROM API 烧录，无需 FLM。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/online-flash-v052.png">
    <source src="../../../assets/videos/mklink/01-online-flash-stm32f103.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（MKLink V4 + 上位机 0.5.2 + STM32F103RE）：选择 HEX 镜像，自动匹配内置 FLM，10 MHz SWD 完成擦除、写入、校验与复位</figcaption>
</figure>

---

## 方式一：在上位机「在线烧录」页刷写 HEX / BIN（推荐）

1. 切换到顶部 **在线烧录** 页面，确认已连接目标 MKLink。
2. 搜索并选择**精确芯片型号**（如 `STM32F103RE`），上位机会自动匹配内置 FLM 算法；若为冷门芯片，可点旁侧按钮导入厂商 `.pack` 或 `.FLM`。
3. 点击选择 `.hex` 或 `.bin` 文件：
   - **`.hex`**：自动识别文件内记录的地址段（如 `0x08005000`）；
   - **`.bin`**：核对并确认起始基地址（上位机会按算法默认区域预填，带 BootLoader 的工程务必改成实际 App 偏移地址）。
4. 核对页面展示的镜像地址范围、扇区与时钟档位（最高支持 **30 MHz**），点击 **开始烧录**。
5. 等待进度条依次完成 **连接 → 擦除 → 写入 → 校验 → 复位** 并显示 100% 通过。

![STM32F103RE 在线烧录完成与校验界面](../../images/mklink/v052/online-flash-v052.png)

!!! warning "保留 BootLoader 或参数区时，不要误选整片擦除"
    默认采用**按扇区擦除**，仅擦除固件覆盖的扇区。若工程带有 BootLoader 或 Flash 参数区，请先核对镜像起始地址与大小，避免误抹保留区。

---

## 方式二：在 Keil / IAR 等 IDE 中直接使用 CMSIS-DAP

1. 在 Keil（`Options for Target → Debug`）或 IAR 调试器选项中选择 **CMSIS-DAP Debugger**；
2. 核对目标芯片型号、SWD 时钟与 Flash 下载算法；
3. 直接点击下载或进入单步调试。

> **单探针并行优势**：在配套 V3/V4 固件下，Keil 在线调试（走 CMSIS-DAP）与上位机 SuperWatch / RTT（走共享 CDC MUX）可复用同一只下载器协同运行，无需来回拔线或退出调试。

---

## 方式三：先楫 HPM 在线烧录（ROM API，免 FLM · 仅限 V4）

!!! note "硬件型号要求"
    先楫 HPM 系列调试与烧录**仅支持 MKLink V4 / HPMLink V4**，**MKLink V3 不支持 HPM**。

先楫 HPM 系列使用 **30 MHz JTAG + 芯片片上 ROM API** 下载，**不需要选择或导入任何 FLM 算法**：

1. 在 **在线烧录** 页选择准确的 HPM 芯片型号（如 `HPM5301`、`HPM6E80`）和对应板卡配置；
2. 选择编译生成的 `.bin` 文件，确认镜像基址（例如 HPM5301 示例中的 `0x80000400`，以自身工程为准）；
3. 点击烧录并等待校验通过。在 HPM6E80 上，30 MHz JTAG 写入 8 MiB 大固件实测仅需 **12.95 秒（632.49 KiB/s）**。

![HPM 在线烧录成功界面](../../images/mklink/cases/hpm5301/online-flash-succeeded.png)

完整 HPM 配置见 [先楫 HPM 使用指南](../hpm/overview.md)。

---

## 方式四：一句话让 AI 完成“编译 → 烧录 → 验证运行”

> 检查当前工程和芯片配置，编译最新固件并在线烧录，校验通过后连续观察系统节拍和任务计数，确认程序正常运行。

AI 会自动优先复用工程已有工具链编译、调用 MKLink 完成下载校验，再通过共享后台读取节拍/变量回证运行状态。详细协作流程见 [编译、下载与运行检查](../../embedded-ai/workflows/flash-workflow.md)。

---

## 烧录后检查与常见提示

- **更新符号**：重新编译下载后，及时重载匹配的新 AXF/ELF，再继续 SuperWatch / RTT 观察。
- **提示设备忙 / HTTP 409**：在线烧录属于独占写操作，若当前后台有持续运行的采集流或独占任务，请按提示先停止采集后再烧录；烧录结束后系统会自动释放设备。
- **芯片读保护（加锁 / 解锁）**：对已验证支持的精确型号，MKLink 提供受保护的安全加锁与解锁工作流（解锁会永久擦除芯片 Flash/EEPROM 数据，操作前须二次确认目标型号、数据丢失风险与恢复电压）。

---

**下一步**：[脱机下载与量产](offline-flash.md) · [SuperWatch 波形与回放](../observation/superwatch.md) · [RTT 日志与命令行](../observation/rtt.md)
