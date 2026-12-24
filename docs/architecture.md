# md2ppt 产品架构与阶段一规格

## 1. 产品定位

`md2ppt` 是一款面向个人效率的 Markdown 转 PPT 工具，核心原则为：

- **单源真相**：Markdown + Frontmatter + 极简扩展注释是唯一源文件，天然适配版本管理与笔记工作流。
- **确定性优先**：阶段一不依赖大模型或无头浏览器，确保同一份 Markdown 每次编译结果 100% 一致。
- **原生可编辑**：导出产物为标准 `.pptx` 原生对象，兼顾直接演示与后续在 PowerPoint / Keynote / WPS 中微调。

## 2. 阶段一系统架构

首期采用单包模块化 TypeScript CLI，按职责拆分为四层，待阶段二引入 Web 预览时再按需提取为 Monorepo：

```text
Markdown + Frontmatter
  -> parser/    (gray-matter + unified/remark -> Slide IR)
  -> layout/    (分页、版式推断、16:9 坐标求解、溢出预警)
  -> themes/    (Design Tokens：色板、字阶、边距、卡片样式)
  -> renderer/  (PptxGenJS 原生可编辑 .pptx 编译器)
  -> cli.ts     (命令行入口与默认同目录同名输出解析)
```

## 3. Slide IR（幻灯片中间表示）

`Deck` 是解析层输出、布局层与渲染层共享的核心契约：

- `Deck`: `{ meta, themeName, slides }`
- `DeckMeta`: `{ title?, subtitle?, author?, date?, theme?, footer? }`
- `Slide`: `{ index, layout, explicitLayout?, title?, subtitle?, blocks, rightBlocks?, notes?, warnings }`
- `SlideLayoutType`: `'cover' | 'section' | 'content' | 'two-col' | 'table' | 'code'`
- `SlideBlock`: `heading` / `paragraph` / `list` / `table` / `code` / `quote` / `image`

## 4. 确定性分页与版式推断规则

### 4.1 分页策略

1. 若正文存在独立分隔线 `---`（`thematicBreak`），严格按 `---` 切分为各页。
2. 若正文不含 `---`，按 `#`（H1）与 `##`（H2）作为新页边界自动分页，保证普通 Markdown 笔记开箱即用。
3. 若 Frontmatter 包含 `title`，自动在最前面生成一页 `cover` 封面（除非第一页已显式声明 `<!-- layout: cover -->`）。

### 4.2 自动版式推断

按以下优先级推断单页版式（`<!-- layout: xxx -->` 显式注释拥有最高优先级）：

1. 含 `::right::` 分栏标记 -> `two-col`
2. 仅含一级标题（及可选副标题/单段导语）且无列表、表格、代码块 -> `section`
3. 主体以表格为核心（包含 `table` 块且文本块不超过 2 个） -> `table`
4. 主体以代码块为核心（包含 `code` 块且其余块不超过 2 个） -> `code`
5. 其余默认归类为 -> `content`

## 5. 坐标体系与溢出预警

- 统一画布：`13.333 x 7.5 in`（标准 16:9 宽屏）。
- 安全区：左右边距 `0.75 in`，顶部标题区 `0.55--1.65 in`，正文区 `1.85--6.75 in`，底部页脚与页码区 `6.95--7.3 in`。
- 溢出检测：布局层基于容器可用高度与各 Block 估算高度（按中文/英文折行、列表层级、表格行数与代码行数计算）进行校验；超出安全高度时写入 `slide.warnings` 并在 CLI 打印页码告警，不静默丢弃内容。

## 6. 演进规划

- **阶段二**：复用 `parser`、`layout`、`themes` 搭建 Web 实时预览工作台，新增 PDF 与单页 PNG 组图导出。
- **阶段三**：外挂 AI 拆页助手（原始长文 -> 标准 Slide Markdown），支持 Mermaid 图表与自定义 PPTX 母版导入。
