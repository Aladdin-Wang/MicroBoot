# 在线编译与烧录

支持在上位机直接烧录 `.hex` / `.bin`，也可在 Keil / IAR 里直接用 CMSIS-DAP 下载，或让 AI 帮你完成“编译 → 烧录 → 验证运行”。上位机内置多种原厂器件包，按芯片丝印完整料号选择即可匹配烧录算法。

> 使用先楫 HPM 系列芯片请直接看 [先楫 HPM 使用指南](../hpm/overview.md)。

<figure class="mk-video-card">
  <video controls preload="metadata" playsinline poster="../../../images/mklink/v052/online-flash-v052.png">
    <source src="../../../assets/videos/mklink/01-online-flash-stm32f103.mp4" type="video/mp4">
  </video>
  <figcaption>真机演示（STM32F103RE）：选好 HEX 镜像，自动匹配内置算法，10 MHz SWD 完成擦除、写入、校验与复位</figcaption>
</figure>

---

## 方式一：上位机「在线烧录」刷写 HEX / BIN（推荐）

1. 打开顶部 **在线烧录** 页，确认已连接 MKLink。
2. 按芯片丝印上的**完整料号**搜索选中器件（如 `STM32F103RET6`），自动匹配内置烧录算法（冷门芯片可导入厂商 `.pack` 或 `.FLM`）。
3. 点击 **选择 BIN / HEX** 导入固件：
   - **`.hex`**：自动识别文件内地址段；
   - **`.bin`**：核对起始基地址（带 BootLoader 的工程务必填 App 偏移地址）。
4. 核对擦除方式与时钟档位，点击 **开始烧录**，等待 **擦除 → 写入 → 校验 → 复位** 100% 通过。

![MKLink 在线烧录界面：支持“复位下连接”与按完整料号选择内置原厂器件](../../images/mklink/v054/online-flash-reset-connect.png)

![STM32F103RE 在线烧录完成与校验界面](../../images/mklink/v052/online-flash-v052.png)

!!! warning "带 BootLoader 或参数区时不要误选整片擦除"
    默认按扇区擦除，只擦固件覆盖的区域；烧录前先确认镜像地址与大小，避免误抹 BootLoader 或参数区。

### SWD 被程序占用或低功耗睡眠怎么处理？

- **SWD 引脚被占用（救砖）**：接好硬件 **`RST` 复位线**，勾选在线烧录页的 **“复位下连接”**（Connect Under Reset），即可在复位态接入并擦除重烧。
- **频繁进入 WFI 低功耗睡眠**：在 **配置** 页开启 **睡眠调试访问（Sleep Debug）** 后再烧录。

---

## 方式二：在 Keil / IAR 中直接下载调试

在 Keil（`Options for Target → Debug`）或 IAR 中选择 **CMSIS-DAP Debugger**，核对芯片型号与 Flash 算法后直接下载或单步调试。调试期间，上位机 SuperWatch 和 RTT 可同时运行，不用退出 IDE。

---

## 方式三：一句话让 AI 完成“编译 → 烧录 → 验证”

> 编译当前工程最新固件并在线烧录，校验通过后检查系统节拍和关键变量，确认程序正常运行。

详细流程见 [编译、下载与运行检查](../../embedded-ai/workflows/flash-workflow.md)。

---

## 常见提示

- **重新下载后记得重载符号**：改完代码重烧后，及时更新 AXF/ELF 再继续看波形或 RTT。
- **提示设备忙**：在线烧录时会临时独占硬件；如果有其他独占任务正在执行，等待完成再试。
- **读保护加锁 / 解锁**：对已支持的芯片型号，可在安全工作流中加锁或解锁（解锁会清空整片 Flash/EEPROM，需二次确认）。

---

**下一步**：[脱机下载与量产](offline-flash.md) · [SuperWatch 波形与回放](../observation/superwatch.md)
