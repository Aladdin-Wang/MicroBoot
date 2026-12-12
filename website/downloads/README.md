# 官方下载中心

该页面部署到 `https://download.microkeenai.com/` 静态服务，独立于官网首页产物与客户端自动更新协议。

当前维护基线为 **MKLink AI Probe 0.5.4** + 原生下载器固件（**V4.8.x / V3.8.x**，独立通道管理）。下载渠道统一为 **腾讯云下载中心（`https://download.microkeenai.com/`）为主源 + MicroKeen GitHub Releases（`https://github.com/MicroKeen/Mklink-AI-Probe/releases`）备用**。

## 构建与验证

```sh
python scripts/sync_download_catalog.py --check
python -m unittest discover -s scripts -p 'test_*.py'
node --test scripts/test_download_center.cjs
python scripts/build_download_center.py
```

`python scripts/build_website.py` 也会一并构建下载中心。下载站输出 `dist-download/`，部署白名单固定为以下四个文件：

- `index.html`
- `download-center.css`
- `download-center.js`
- `download-catalog.json`

部署约束：

- 仅同步上述四个白名单文件到下载站根目录，禁止使用 `rsync --delete` 或整目录覆盖。
- 不触碰 `mklink/` 下的自动更新索引、发布资产或下载重定向，不修改 Nginx 配置、服务端缓存策略、Git 标签或 Release。
- `metadata/` 与其他源码文件不部署；客户端自动更新接口由发布流程独立维护，不由网站构建脚本修改。
- 构建通过并不等同于线上生效，需在审阅确认与明确授权后同步白名单文件，并核验线上文件字节摘要与页面渲染结果。

## 结构化版本目录

`download-catalog.json` 是下载中心页面专用的结构化静态目录（不作为客户端自动更新接口），由同步工具基于只读发布快照确定性生成：

- **软件与工具分区**：`sections.skill`（完整 AI Skill）、`sections.software`（上位机安装包）、`sections.siteAgent`（Windows Site Agent，展示在上位机区独立折叠栏内，不另开第四主分区）。软件默认提供 Windows x64 安装包（`*-Setup.exe`），Linux / macOS 可用状态以对应版本发布页为准。
- **固件分区**：`sections.firmware.V2`、`sections.firmware.V3`、`sections.firmware.V4` 按硬件代际独立维护；V4 进一步按 `family` 区分 `MicroLink` 与 `HPMLink`，不可混刷或相互覆盖。
- **排序约定**：每个系列首条为最新正式版，其余按时间保留历史正式版记录。

### 字段规范

- **发布项**：`version`、`date`（官方未注明时为 `null`）、`channel`（仅 `stable`）、`notes`、`source`、固件专属 `hardware` / `family` / `build_id`、`files`，以及可选的 `supportFiles`（签名、清单等非安装包校验文件）。
- **文件项**：`name`、`platform`、`hardware`（固件适用）、`bytes`、`sha256`、`urls`（前端仅渲染已核实的 `tencent` 主源与 `github` 备用源链接）。
- **时间与标识**：公开时间戳按北京时间（UTC+8）展示，日期型历史值保留原文；固件发布日期与 `build_id` 分开标注，不用附件上传时间冒充原始发布日期。
- **缺失说明**：历史日期、更新说明或单源缺失限制记录在 `missingResources` 中公开展示；GitHub 仓库首页或自动源码 ZIP 不冒充正式安装包或完整 Skill 资产。

## 后续发布维护流程

1. **核对版本基线**：确认当前正式版（如 0.5.4 及配套 V4.8.x / V3.8.x 原生固件）的源提交、硬件系列、完整资产清单与更新说明。
2. **校验双源资产**：从腾讯云主源与 MicroKeen GitHub Releases 备用源实际下载并核对每个文件的字节数与 SHA-256；缺失或无法核实的地址不写入目录。
3. **生成目录与回归测试**：更新只读发布快照后重新生成 `download-catalog.json`（保留历史正式版本），执行上述校验脚本与完整官网构建。
4. **刷新前端缓存参数**：修改页面或脚本时，同步更新 `index.html` 与 `download-center.js` 中的 `?v=` 查询参数（如 `?v=v054-20261209`），保持 `download-catalog.json` 同目录相对路径不变，不改动服务器缓存规则。
5. **白名单发布与线上核验**：仅部署四文件白名单（若仅改动 UI 文案与脚本，可按需只更新前三个 UI 文件），验证线上摘要与自动更新接口完好。

## 产品图片与展示素材

下载中心复用官网 `/assets/` 下的统一 WebP 素材（经 `website/assets.json` 构建生成），不在下载站新增独立图片目录，图片渲染逻辑与版本目录解耦：

- **MicroLink V2**：`https://microkeenai.com/assets/mklink-v2.webp`（来源 `docs/images/mklink/products/mklink-v2-front.png`）
- **MicroLink V3**：`https://microkeenai.com/assets/mklink-v3.webp`（来源 `docs/images/mklink/products/mklink-v3-front.png`）
- **MicroLink V4**：`https://microkeenai.com/assets/mklink-v4.webp?v=v4-screen-20261007`（来源 `website/assets/mklink-v4-screen-20261007.png`）
- **HPMLink V4**：`https://microkeenai.com/assets/hpmlink-v4-20261025.webp`（来源 `website/assets/hpmlink-v4-20261025.png`，页面明确标注为外观示意图，不作为兼容性依据，刷写前需核对设备铭牌）
- **页首 AI 调试展示横幅**：`https://microkeenai.com/assets/mklink-joint-motor-automation-banner-20261025-v7.webp`（来源 `website/assets/mklink-joint-motor-automation-banner-20261025-v7.png`，真实 RAM 调参案例重排，alt 文本说明概念背景）

硬件图片均采用懒加载并保留自然比例与型号 `alt` 说明，确保移动端与桌面端均完整展示不拉伸。
