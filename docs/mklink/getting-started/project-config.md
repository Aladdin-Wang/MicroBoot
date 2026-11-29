# 连接硬件与配置工程

在上位机 **配置** 页面完成设备连接、调试时钟选择和工程符号（AXF/ELF/OUT）加载后，即可在仪表盘使用 SuperWatch、RTT、SystemView、Memory 与 HardFault 等全部功能。

---

## 一、连接调试线与供电检查

- **Arm Cortex-M（SWD）**：连接 `SWDIO`、`SWCLK`、`GND`；需要硬件复位控制时接 `RST`。
- **先楫 HPM（JTAG，限 V4 / HPMLink V4）**：按开发板标准 JTAG 接口连接 `TMS`、`TCK`、`TDI`、`TDO`、`GND` 与复位线。
- **供电与功率遥测**：
  - 下载器 `VCC` **默认输出 3.3 V**，输出口**内置防倒灌二极管**，外部电源不会反向给下载器供电，因此**可以同时接外部电源和下载器的 VCC**；
  - 需由下载器供电并调整**开机默认输出电压**时，可打开下载器 U 盘（`MICROKEEN`）的 **`Python/default_config.py`** 修改配置参数（单位 `mV`，如 `cmd.set_power_on(3333)`）；联机时也可在上位机或 AI 中明确确认目标电压（使用 5 V 前务必确认负载耐压）；
  - **MKLink V4 扩展板短接供电须知**：若使用 V4 扩展板并将 **1 脚 `VREF` 与 2 脚 `VCC` 短接到一起**给目标板供电，**必须修改 `Python/default_config.py`，将 `cmd.set_auto_follow_vref(0)` 设为 `0`** 以关闭自动跟随电压功能；
  - **MKLink V4** 支持实时读取目标供电的 **电压 / 电流 / 功率**，**MKLink V3** 支持实时电压监测。

```python
# 下载器 U 盘 Python/default_config.py 示例
import PikaStdLib
import cmd
import RTTView

# 使能自动扫描芯片
cmd.set_auto_scan(1)
# 默认输出电压（单位 mV）
cmd.set_power_on(3333)
# V4 扩展板将 1 脚 VREF 与 2 脚 VCC 短接供电时，需设为 0 关闭自动跟随电压
cmd.set_auto_follow_vref(0)
```

---

## 二、连接 MKLink 并设置调试时钟

1. 插入 MKLink USB 数据线，打开上位机 **配置** 页面。
2. 在 **本地设备** 中选择对应的下载器（MKLink 按 USB 唯一序列号绑定设备身份，不惧 COM 口漂移；多台设备接入时可在底部 **后台管理** 为每台下载器设置别名，如“电机板”）。
3. 选择接口类型（`SWD` 或 `JTAG`）与调试时钟：
   - 配套固件在 SWD 和 JTAG 下均支持 **15 档时钟（`1 kHz` ～ `30 MHz`）**，默认推荐 **10 MHz**，线材良好且追求高速采样/烧录时可切换至 **20 MHz / 30 MHz**；
   - 低功耗调试场景支持按固件能力开启 **睡眠调试访问（Sleep Debug）**。
4. 点击 **连接设备**，确认状态栏显示已连接及目标 `IDCODE`。

![MKLink 0.5.2 本地设备连接与时钟配置](../../images/mklink/v052/config-local-v052.png)

!!! note "连接下载器不要求目标板立刻就绪"
    即使目标板未上电或处于异常状态，MKLink 仍可先建立下载器 USB 会话（便于查看固件版本、供电遥测或执行脱机部署）；目标读写与变量采集则需目标板正常上电且调试口可达。

---

## 三、加载工程符号文件（AXF / ELF / OUT）

在 **配置 → 文件来源**（或在 RTT / SuperWatch 顶部快捷切换入口）选择与板上固件**同一次编译生成**的符号文件：

- 支持 Keil `.axf`、GCC `.elf`、IAR `.out`；
- MKLink 内置 `pyelftools` 符号解析引擎，**无需另装 Keil 或 GNU `readelf`/`addr2line`**，即可直接解析全部全局变量、结构体成员、数组、枚举、RTT 控制块地址与源码行号。

![MKLink 0.5.2 工程符号文件来源与解析结果](../../images/mklink/v052/config-files-v052.png)

### 固件镜像与符号文件的区别

| 文件类型 | 用途 | 是否必需 |
| --- | --- | --- |
| `.hex` / `.bin` | 烧录到目标 MCU Flash | 仅烧录时需要 |
| `.axf` / `.elf` / `.out` | 按变量名画波形、自动定位 RTT、HardFault 定位源码 | 看变量/查故障时需要，必须与板上固件同次构建 |

---

## 四、重新编译后的符号重载

留意配置页的符号文件模式：

- **自动跟踪**：重新编译覆盖原文件后，页面可检测变更并一键重载符号；
- **文件快照**：通过普通上传选择的快照需重新选择最新构建文件。

> 重载符号会自动停止正在进行的旧采集，且**不会自动烧录新程序**。请先完成新固件烧录，再重载符号开始新一轮观察。

---

## 五、一句话让 AI 接手配置

也可以不用手动点选，直接告诉 AI 工程路径和板卡型号：

> 工程在 `E:\Projects\motor`，目标芯片是 `STM32F103RET6`。帮我连接 MKLink，加载最新编译的 AXF 符号并打开 SuperWatch。

---

**下一步**：[在线编译与烧录](../flashing/online-flash.md) · [SuperWatch 波形与回放](../observation/superwatch.md) · [RTT 日志与命令行](../observation/rtt.md)
