# 工作流：内置主题研发与参考模板复刻

> 适用场景：新增 `md2ppt` 内置主题，或基于用户提供的参考模板（`.pptx` 文件、PDF、页面截图、配色规范）逆向提取 Design Token 并生成新主题。

## 一、从参考模板提取视觉特征

根据用户提供的素材形式选择对应拆解路径：

### 1. 若提供 `.pptx` 模板文件

1. 先以只读方式检查压缩包中的主题与母版 XML，精准提取官方色板与字体，不凭肉眼猜色值：
   - `ppt/theme/theme1.xml`：提取 `a:clrScheme`（主色、强调色、文字与背景色 HEX）及 `a:fontScheme`（中英文字体族）。
   - `ppt/slideMasters/` 与 `ppt/slideLayouts/`：识别封面页、章节页、内容页的色块、页眉线、边距与对齐特征。
2. 若模板含示例页，同时渲染为图片并亲自读取，核对实际主次层级、留白比例与卡片风格。

### 2. 若提供截图、PDF 或视觉参考图

1. 使用 `read_file` 逐页查看参考画面，优先覆盖封面、章节页、常规要点页、双栏/卡片页、表格或代码页。
2. 提炼 5 项核心视觉 DNA：
   - **底色与层次**：画布底色 `background`、卡片面色 `surface`、章节/次级底色 `surfaceAlt`。
   - **主强调与辅强调**：品牌主色 `accent`、柔和衬底 `accentSoft`、分割线/边框色 `border`。
   - **文字层级**：主标题/正文 `textPrimary`、副标题/次要文字 `textSecondary`、页脚/弱提示 `textMuted`。
   - **字体气质**：现代无衬线（`PingFang SC`）、编辑衬线（`Songti SC` / `STSong`）或等宽代码（`Menlo`）。
   - **装饰骨架**：对应到 `ThemeStyle` 的 4 个维度（封面样式、页眉样式、卡片圆角、列表项目符号）。

## 二、映射为 Design Token 与质量红线

### 1. 必选契约对齐

每套内置主题须完整实现 `src/types.ts` 中的 `Theme` 接口：

- `name`：全小写 `kebab-case` 标识（如 `editorial-warm`）。
- `label`：4--6 字中文短名（供 `--list-themes` 展示）。
- `description`：一句话说明配色气质与适用场景。
- `colors`：17 个语义色值（6 位大写 HEX，不带 `#`）。
- `fonts`：`heading`、`body`、`mono` 优先使用 macOS / PowerPoint / WPS 常见安全字体，避免缺字回退破坏排版。
- `fontSize` & `canvas`：复用 `src/themes/base.ts` 的 `DEFAULT_FONT_SIZES`、`DEFAULT_CANVAS` 作为基线，仅在风格确需时做局部覆盖。
- `style`：配置 `coverVariant`、`headerVariant`、`cardRadius`、`bulletStyle`。

### 2. 色彩克制红线

- **严格遵循 80-15-5 色彩占比**：单页 80% 以上为中性底色与留白（`background` / `surface`），约 15% 为中性文字与弱层次面（`surfaceAlt` / `textPrimary` / `textSecondary` / `border`），仅 <= 5% 使用强调色（`accent`）做视觉锚点。
- **单一主强调色相**：除代码高亮标签外，整套主题只保留 **1 个主强调色相**，避免同时引入 2 种以上高饱和彩色（如紫配绿、红配蓝）造成视觉噪点。
- **禁止大面积高饱和色块**：表格表头（`tableHeaderBg`）、页眉顶条、封面底带优先使用低饱和深中性色或沉稳深主色，禁止用高饱和亮色铺满整行表头或整块侧边栏。
- **深色主题防荧光过曝**：深色背景下避免纯黑（`000000`）配霓虹纯色，强调色需适当降饱和度并提亮明度，保证长时间投影观感柔和。
- **边框与辅助线退居幕后**：`border`、`tableRowAltBg`、`quoteBg` 仅需略微区别于底色即可，严禁使用刺眼粗边框抢夺正文注意力。
- **克制冗余装饰线条与空框**：禁止在页面顶部/左侧边缘加通栏彩色边线，禁止放置无内容的纯装饰空框或右侧空色块，避免在标题周边和引用块左侧堆叠短横条、竖杠与分割线；优先通过留白、字阶与承托真实内容的色块建立层次。

### 3. 字体层级规范

- **字族克制**：全套主题最多使用 **2 种正文字体族**（如标题衬线 + 正文无衬线，或统一无衬线）外加 1 种等宽代码字体（`mono`）。
- **字阶明确拉开梯度**：拒绝 0.5--1pt 的模糊差异，各层级需形成肉眼一眼可辨的阶梯：
  - 封面主标题（`40--44pt` Bold）与封面副标题（`17--19pt` Regular）保持 **>= 2.0x** 比例。
  - 章节主标题（`34--38pt` Bold）明显大于常规页标题（`26--28pt` Bold）。
  - 模块小标题 `h3`（`20--22pt` Bold）与正文 `body`（`16--17pt` Regular）至少拉开 **>= 3pt** 差距，不靠「全染成高饱和强调色」硬撑层级。
  - 一级要点（`16--16.5pt`）、二级子要点（再降 `1.5--2pt` 并降明度至 `textSecondary`）、表格/代码（`12.5--14pt`）与页脚（`10--11pt` `textMuted`）逐级递减。
- **字号 + 字重 + 明度三维协同**：标题用「大字号 + 粗体 + `textPrimary`」，正文用「标准字号 + 常规字重 + `textPrimary`」，次级说明与子要点用「小字号 + `textSecondary`」，元信息与页脚用「最小字号 + `textMuted`」。

### 4. 可读性与对比度硬指标

- `textPrimary` 对 `background` 和 `surface` 的对比度须达到 WCAG AAA/AA 标准（目标 >= 7:1，最低 >= 4.5:1）。
- `textSecondary` 对 `background` 和 `surface` 对比度 >= 4.5:1。
- `tableHeaderText` 对 `tableHeaderBg`、`codeText` 对 `codeBg` 必须高对比清晰可读；深色与浅色主题均需独立核对引用块（`quoteBg`）与斑马纹（`tableRowAltBg`）的层次区分度。
- `accentSoft` 必须与 `background` 拉开肉眼可辨的层次，同时不抢占正文焦点。

### 5. 渲染变体扩展原则

- 优先组合现有 `ThemeStyle` 枚举值实现模板风格，避免为单一模板引入一次性特判逻辑。
- 仅当参考模板包含高频、可复用于多套主题的新装饰骨架（且完全可用原生 PptxGenJS 图形表达）时，才扩展 `ThemeStyle` 枚举与 `src/renderer/pptx.ts` 对应分支，并保证所有已有主题零回归。

## 三、代码落位与注册步骤

1. 在 `src/themes/presets/` 下新建 `<theme-name>.ts`，导出该主题对象（推荐复用 `src/themes/base.ts` 里的公共默认常量）。
2. 在 `src/themes/index.ts` 导入并注册到 `THEMES` 映射表。
3. 确认 `tests/md2ppt.test.ts` 的全主题编译测试覆盖新主题（`listThemes()` 会自动纳入校验）。

## 四、验证与全页视觉验收

1. 运行全量工程检查：
   ```bash
   pnpm typecheck && pnpm test && pnpm build
   ```
2. 用新主题编译示例讲稿并核查零告警：
   ```bash
   pnpm dev -- examples/demo.md -o output/demo-<theme-name>.pptx --theme <theme-name>
   ```
3. **视觉自检**：优先使用 `read_file` 直接读取 `output/demo-<theme-name>.pptx` 渲染画面（或转图后读取），亲自逐页检查全部 7 页：
   - **色彩克制复核**：抽查全套 7 页是否符合 80-15-5 占比，有无过亮表头、多色相冲突或刺眼边框。
   - **字体层级复核**：确认主标题、小标题 `h3`、一级要点、二级子要点、表格/代码与页脚的字号、字重与明度阶梯一目了然。
   - 封面（P1）：标题、副标题、作者日期与装饰元素比例协调、无遮挡。
   - 章节页（P2）：背景层次清晰、标题与引导语居中/对齐准确。
   - 正文与列表（P3）：项目符号对齐首行基线、行内加粗与行内代码颜色协调。
   - 双栏卡片（P4）：左右卡片圆角/边框与内容留白均衡、无文字贴边。
   - 表格页（P5）：表头文字清晰、斑马纹层次自然、边框不刺眼。
   - 代码页（P6）：代码卡片头栏与正文底边距充裕、语法标签清晰。
   - 引用与收尾（P7）：引用卡片底色柔和、左右内边距对称，页脚与页码清晰不抢戏。
4. 验收通过后，同步更新 `README.md` 的主题列表与 `ROADMAP.md` 的「最近完成 / 最近验证」记录，并清理本次临时截图。
