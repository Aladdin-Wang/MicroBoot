export const installPrompt = {
  zh: '请从 https://github.com/MicroKeen/Mklink-AI-Probe （备用镜像：https://gitee.com/Aladdin-Wang/Mklink-AI-Probe ）安装或更新 MKLink AI Probe 最新正式版。优先从 https://download.microkeenai.com/ 下载完整 Skill 发布包，保留 GitHub/Gitee 备用，不要用 GitHub 自动生成的源码 ZIP 或只复制 SKILL.md 替代。请按照包内 SKILL.md 和 references/install.md 安装完整 Skill、Web GUI、MCP 及全部依赖，执行依赖与内置 FLM 自检，生成本机 mcp-config，并执行 python -m mklink web-entry install --quick-launch。最后确认界面“后端正常”并向我报告版本与设备状态；涉及烧录、供电或保护配置前先向我说明。',
  en: 'Install or update the latest stable MKLink AI Probe from https://github.com/MicroKeen/Mklink-AI-Probe (fallback mirror: https://gitee.com/Aladdin-Wang/Mklink-AI-Probe). Download the official complete Skill release ZIP from https://download.microkeenai.com/ first (with GitHub/Gitee fallback); do not use the auto-generated GitHub source ZIP or copy only SKILL.md. Follow SKILL.md and references/install.md to install the complete Skill, Web GUI, MCP and dependencies, verify bundled FLM targets, generate local mcp-config, and run python -m mklink web-entry install --quick-launch. Report version and probe status; always ask before flashing, power changes or protection settings.'
};

export const english = {
  skip: 'Skip to content',
  products: 'Products',
  docs: 'Docs',
  downloads: 'Downloads',
  support: 'Support',
  taobao: 'Taobao',
  hero1: 'Give AI a connection.',
  hero2: 'To real hardware.',
  heroDescription: 'Online & offline flashing, 30 MHz waveforms & RTT, single-probe parallel debugging and Flexible Panels.<br>MKLink puts engineers, AI and your board on the same live data stream.',
  getStartedBtn: 'Download & Install',
  seeCase: 'Watch AI hardware demo',
  readDocs: 'Quick-start docs',
  heroCaption: 'One probe, from desk debugging to standalone production.',
  scroll: 'Explore models & benchmarks',
  heroFoot: 'Arm Cortex-M (V3/V4) · HPMicro (V4 only)',
  hardwareEyebrow: '01 / HARDWARE & MODELS',
  hardware1: 'Two core models.',
  hardware2: 'One unified desktop & AI ecosystem.',
  realPhoto: 'MKLink real product photo',
  compare: 'Full model comparison table',
  buyModel: 'View on Taobao',
  hardwareBottom: 'Quick pick: choose <strong>MKLink V3</strong> for compact Arm debugging & button offline flashing (HPMicro not supported); choose <strong>MKLink V4</strong> for <strong>HPMicro</strong>, display, RS485, power telemetry or multi-script offline.',
  connection: 'Wiring & project setup guide',
  benchEyebrow: 'VERIFIED BENCHMARKS · V4.7 / V3.7',
  liveTitle: 'Watch your firmware run in real time.',
  liveIntro: 'Parse AXF / ELF symbols directly without modifying firmware. Capture live waveforms, tune parameters without stopping, replay recordings and export to Excel.',
  waveCaption: 'STM32F103RE · MKLink 0.5.2 SuperWatch 4-channel sine wave capture · Read guide ↗',
  metricVal1: '263.9<span>k/s</span>',
  metric1: 'SWD single-variable sampling',
  condition1: 'STM32H743 · 30 MHz SWD · 4 B',
  metricVal2: '807.86<span>KiB/s</span>',
  metric2: 'High-speed RTT throughput',
  condition2: 'STM32H743 · 30 MHz SWD · 10 MiB, 0 drop',
  metricVal3: '43.5<span>k sets/s</span>',
  metric3: '4-channel float sampling',
  condition3: 'STM32F103 · 30 MHz SWD · V4.7.4, 0 drop',
  metricVal4: '632.49<span>KiB/s</span>',
  metric4: 'HPMicro flash programming',
  condition4: 'HPM6E80 · 30 MHz JTAG · 8 MiB, verify separate',
  measurementNote: 'Each metric was measured independently on real hardware with zero drops. Single-variable rate is distinct from multi-channel rate and UI frame rate. Click any metric for full conditions.',
  workflowEyebrow: '02 / REAL HARDWARE VIDEOS · V0.5.2',
  workflow1: 'From a question.',
  workflow2: 'To verified board evidence.',
  workflowIntro: 'Recorded directly on MKLink V4 + AI Probe 0.5.2.<br>Switch scenarios below and play the real debugging session inline.',
  tabAiLoop: 'AI Debug Loop',
  tabWatch: 'Waveforms & Replay',
  tabRtt: 'RTT Console',
  tabOffline: 'Offline Flash',
  tabFlexible: 'Flexible Panels',
  recorded: 'Hardware Recording',
  next: 'Next demo',
  videoHint: 'Click play for real hardware capture (1600×900 native UI)',
  viewScreenshot: 'View HD screenshot',
  caseNote: 'All 16 real-hardware walkthrough videos are organized inside the documentation center for inline playback.',
  allDemos: 'Browse all hardware video demos in Docs',
  archEyebrow: '03 / ARCHITECTURE',
  archTitle: 'No probe fighting. Full visibility.',
  archIntro: 'Built to solve the two biggest daily frustrations: IDE locking out your waveform tools, and black-box AI actions you cannot verify.',
  arch1Title: 'Single-probe parallel: IDE + SuperWatch + RTT together',
  arch1Desc: 'One MKLink runs Keil / IAR over CMSIS-DAP alongside SuperWatch and RTT over CDC MUX—coordinated inside probe firmware without unplugging.',
  arch1Link: 'Shared runtime & remote guide',
  arch2Title: 'One capture shared live by GUI and AI',
  arch2Desc: 'The shared backend streams the exact same board samples to GUI charts, AI MCP analysis and async disk recording simultaneously.',
  arch2Link: 'How AI & GUI collaborate',
  toolsEyebrow: '04 / DOCUMENTATION QUICK ACCESS',
  toolsTitle: 'Guides built for engineers at the bench.',
  tool1: 'Online Build & Flash',
  tool1Text: 'Built-in FLM algorithms for common Arm MCUs plus HPM ROM API—erase, program, verify and reset in one flow.',
  tool2: 'Offline Production Flashing',
  tool2Text: 'Store images, FLMs and scripts onboard for standalone button or fixture flashing with verification enabled by default.',
  tool3: 'SuperWatch & RTOS Trace',
  tool3Text: 'Plot variables by symbol, live-write parameters, replay logs, export Excel and inspect microsecond RTOS scheduling.',
  tool4: 'Multi-channel RTT & Replay',
  tool4Text: 'View logs, send CLI commands, search with Ctrl+F and replay timestamped .mklog files without extra UART wires.',
  tool5: 'Memory, SVD Peripherals & Faults',
  tool5Text: 'Read/write RAM with verify, watch 4,800+ SVD peripheral fields, inspect option bytes and locate HardFault source lines.',
  tool6: '10 Mbps UART, RS485 & Modbus',
  tool6Text: 'Built-in UART and RS485 with 34 baud rates up to 10 Mbps, YMODEM file transfer and Modbus RTU scanning.',
  startEyebrow: '05 / TWO WAYS TO START',
  startTitle: 'Connect your board in two minutes.',
  startIntro: 'Use the desktop app for instant click-and-debug, or install the complete Skill for AI workflows—both share the same backend.',
  desktopBadge: 'Recommended · Ready out of the box',
  desktopTitle: 'Install Desktop App',
  desktopDesc: 'Official installers for Windows, macOS and Linux with bundled backend, FLM catalog and automatic update checks. No Python required.',
  openDownloadCenter: 'Open Download Center ↗',
  desktopGuide: 'Installation guide ↗',
  skillBadge: 'AI Agents · Codex / Claude Code / Cursor',
  skillTitle: 'Install Complete AI Skill',
  skillDesc: 'Send the official prompt to your local AI assistant to download the full Skill release, verify bundled FLM targets and generate local MCP config.',
  copyPrompt: 'Copy Official Install Prompt',
  skillGuide: 'Skill & MCP docs ↗',
  buyV4: 'Shop MKLink V4 ↗',
  buyV3: 'Shop MKLink V3 ↗',
  getSupport: 'Support & Diagnostics ↗',
  getMicroboot: 'MicroBoot Framework ↗',
  company: '洛阳智沐科技有限公司',
  rtd: 'Docs on Read the Docs ↗',
  screenshotTitle: 'MKLink · HD Hardware Screenshot',
  screenshotNote: 'The original interface is in Chinese. Scroll horizontally to inspect details.'
};

export const labels = {
  zh: {navigation: '主导航', menu: '切换导航', models: '选择 MKLink 型号', caseSteps: '真机视频演示场景', enlarge: '放大实机截图', close: '关闭截图'},
  en: {navigation: 'Main navigation', menu: 'Toggle navigation', models: 'Choose an MKLink model', caseSteps: 'Hardware demo scenarios', enlarge: 'Enlarge hardware screenshot', close: 'Close screenshot'}
};

export const models = {
  v4: {
    image: 'mklink-v4',
    buyUrl: 'https://item.taobao.com/item.htm?ft=t&id=1020501356342',
    zh: {
      name: 'MKLink V4（含 HPMLink V4）',
      title: '彩屏交互，全接口到位。<br>从研发台直达生产工位。',
      description: '支持 Arm Cortex-M（SWD）与先楫 HPM（JTAG），内置彩屏多脚本脱机、RS485、10 Mbps 串口与电压/电流/功率实时监测。',
      features: [
        'Arm SWD + 先楫 HPM JTAG（15 档最高 30 MHz）',
        '彩屏交互 + 多脚本独立脱机烧录',
        'USB 转串口 / RS485（34 档最高 10 Mbps）',
        '实时电压 / 电流 / 功率遥测（普通 V4 与 HPMLink V4 按型号选固件）'
      ]
    },
    en: {
      name: 'MKLink V4 (incl. HPMLink V4)',
      title: 'Display, full interfaces.<br>From bench to production.',
      description: 'Supports Arm Cortex-M (SWD) and HPMicro (JTAG) with on-device display, multi-script offline flashing, RS485, 10 Mbps UART and voltage/current/power telemetry.',
      features: [
        'Arm SWD + HPMicro JTAG (15 steps up to 30 MHz)',
        'On-device display & selectable offline scripts',
        'USB-UART & RS485 (34 baud rates up to 10 Mbps)',
        'Voltage / current / power telemetry (distinct UF2 for V4 vs HPMLink V4)'
      ]
    }
  },
  v3: {
    image: 'mklink-v3',
    buyUrl: 'https://item.taobao.com/item.htm?ft=t&id=1013104417098',
    zh: {
      name: 'MKLink V3',
      title: '小巧便携，一键脱机。<br>研发与小批量生产好搭档。',
      description: '仅支持 Arm Cortex-M（不支持先楫 HPM），聚焦便携研发与一键脱机烧录，具备板载存储、机身物理触发按键、目标电压跟随与单探针并行调试能力。',
      features: [
        '仅支持 Arm Cortex-M SWD（15 档最高 30 MHz，不支持先楫 HPM）',
        '板载存储 + 机身物理按键一键脱机烧录',
        'USB 转串口（34 档最高 10 Mbps）与实时电压监测',
        '单探针并行调试与 GUI/AI 共享数据流（无屏幕、无 RS485）'
      ]
    },
    en: {
      name: 'MKLink V3',
      title: 'Compact, button-triggered.<br>Built for daily Arm & batch flashing.',
      description: 'Arm Cortex-M only (does not support HPMicro). Focused on portable debugging and standalone flashing with onboard storage, physical trigger button, voltage following and single-probe parallel streaming.',
      features: [
        'Arm Cortex-M SWD only (15 steps up to 30 MHz; no HPMicro support)',
        'Onboard storage + physical button offline flashing',
        'USB-UART (34 baud rates up to 10 Mbps) & voltage telemetry',
        'Single-probe parallel & shared AI stream (no display or RS485)'
      ]
    }
  }
};

export const steps = [
  {
    image: 'demo-ai-loop',
    video: '/docs/assets/videos/mklink/00-ai-debug-fix-flash.mp4',
    guide: '/docs/embedded-ai/overview/',
    prompt: {
      zh: '我怀疑 STM32F103RE 上四路正弦波幅值不一致。请用 MKLink 全流程排查并修复，同时打开上位机 SuperWatch 让我实时看到变化。',
      en: 'I suspect the 4 sine wave channels on STM32F103RE have mismatched amplitudes. Debug and fix it end-to-end with MKLink while keeping SuperWatch open live.'
    },
    zh: {
      title: '抓异常 → 改代码编译 → 烧录 → 真机复测。',
      description: 'Codex 自动调起 SuperWatch 抓到 ch00 异常 ±25（额外乘 0.25），改源码、Keil 编译并经 MKLink 在线烧录校验，同窗复测四路恢复 ±100 正弦波。',
      alt: 'Codex 与 MKLink 0.5.2 SuperWatch 同屏完成 STM32F103 抓异常、修代码、烧录并复测的实录画面'
    },
    en: {
      title: 'Catch bug → Fix & build → Flash → Verify live.',
      description: 'Codex launches SuperWatch live, catches ch00 scaled by 0.25 (±25), patches the C source, rebuilds with Keil, flashes via MKLink and verifies all 4 channels return to ±100.',
      alt: 'Codex and MKLink 0.5.2 SuperWatch side-by-side catching an anomaly, patching code, flashing and verifying on STM32F103'
    }
  },
  {
    image: 'demo-superwatch',
    video: '/docs/assets/videos/mklink/08-superwatch-record-replay.mp4',
    guide: '/docs/mklink/observation/superwatch/',
    prompt: {
      zh: '把这四路波形录下来并导出 Excel，再加载回波形窗口让我分段倍速复查。',
      en: 'Record these four channels, export to Excel, and reload the .mklog file for variable-speed replay.'
    },
    zh: {
      title: '实时绘波、录盘倍速回放与导出 Excel。',
      description: '勾选符号变量即可 1000 Hz 实时采样，支持在线写参不中断曲线、异步录盘、同窗分屏回放与一键转换 .xlsx。',
      alt: 'MKLink SuperWatch 四路正弦波实时采样与回放界面'
    },
    en: {
      title: 'Live curves, variable-speed replay & Excel export.',
      description: 'Plot variables by symbol at 1000 Hz, write parameters live, record to .mklog, replay inline and export directly to .xlsx.',
      alt: 'MKLink SuperWatch four-channel sine wave capture and replay interface'
    }
  },
  {
    image: 'demo-rtt',
    video: '/docs/assets/videos/mklink/05-rtt-live-console.mp4',
    guide: '/docs/mklink/observation/rtt/',
    prompt: {
      zh: '打开 RTT 自动定位控制块，看 CH0 运行日志并向 CH1 发送命令核对回显。',
      en: 'Locate the RTT control block, monitor CH0 logs and send a test command on CH1 to verify echo.'
    },
    zh: {
      title: '不占串口，多通道高速日志与命令行交互。',
      description: '自动定位 RTT 控制块，CH0 看 RT-Thread 日志与 MSH 命令，CH1 双向收发文本，支持 Ctrl+F 搜索与带时间戳录盘回放。',
      alt: 'MKLink RTT 多通道实时日志与命令回显界面'
    },
    en: {
      title: 'Multi-channel logs & CLI without extra UART wires.',
      description: 'Auto-locate the RTT control block for CH0 RTOS logs and CH1 commands, complete with Ctrl+F search and timestamped replay.',
      alt: 'MKLink RTT multi-channel live log and command echo interface'
    }
  },
  {
    image: 'demo-offline',
    video: '/docs/assets/videos/mklink/02-offline-flash-stm32f103.mp4',
    guide: '/docs/mklink/flashing/offline-flash/',
    prompt: {
      zh: '把刚验证好的固件做成 30 MHz 脱机任务（保持校验开启），部署到 U 盘并触发测试一遍。',
      en: 'Deploy this verified firmware as a 30 MHz standalone offline job with verify enabled and run a test trigger.'
    },
    zh: {
      title: '配置一次，带到产线工位离开电脑也能烧。',
      description: '30 MHz SWD 自动匹配内置 FLM，生成脚本并按序列号部署至下载器 U 盘，现场实测 8.4 秒完成烧录校验至 100%。',
      alt: 'MKLink V4 脱机烧录 STM32F103RE 完成校验界面'
    },
    en: {
      title: 'Configure once, flash standalone on the production line.',
      description: 'Match built-in FLMs at 30 MHz SWD, deploy securely to the bound probe drive and verify to 100% in 8.4 seconds.',
      alt: 'MKLink V4 standalone offline flashing verification interface'
    }
  },
  {
    image: 'demo-flexible',
    video: '/docs/assets/videos/mklink/13-flexible-panels-demo.mp4',
    guide: '/docs/mklink/observation/flexible-panels/',
    prompt: {
      zh: '打开灵活面板，左边放波形、右边放 RTT 和大字转速表，保存为“电机调试”模板。',
      en: 'Open Flexible Panels with waveforms on the left, RTT and a numeric speed gauge on the right, and save as a reusable template.'
    },
    zh: {
      title: 'V0.5.2 灵活面板：说一句话，拼出专属工作台。',
      description: '自由组合波形、RTT、串口、大字数值、仪表盘与完整工具，支持专注浮窗置顶，以及工程级与全局模板一键复用。',
      alt: 'MKLink V0.5.2 灵活面板自定义调试工作台界面'
    },
    en: {
      title: 'V0.5.2 Flexible Panels: build your workbench in one sentence.',
      description: 'Combine waveforms, RTT, serial, large numeric readouts, gauges and full tools, then save as project or global templates.',
      alt: 'MKLink V0.5.2 Flexible Panels custom debugging workbench'
    }
  }
];
