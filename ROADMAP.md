# md2ppt ROADMAP

> 本项目进度快照源；同一事项只留一个当前状态，历史「下一步」不构成授权。

## 当前阶段

阶段一已完成：确定性 Markdown 解析与原生可编辑 PPTX 编译 MVP

## 进行中

- 无

## 待办

- 阶段二：Web 实时预览工作台与多格式导出（PDF / 单页 PNG）
- 阶段三：AI 长文拆页助手与企业自定义 PPTX 母版支持

## 阻塞与待确认

- 无

## 最近完成

- 2026-12-25 18:01：收敛全主题视觉呈现（移除页面顶部/左侧边缘彩线、封面无内容空框、标题周边短装饰条与引用块左侧竖杠），同步回写「色彩克制、字体层级与克制冗余装饰」规则至 `workflows/theme-authoring.md`
- 2026-12-24 09:47：建立 `workflows/` 项目专属工作流（讲稿编排与参考模板主题复刻 SOP），扩展 `ThemeStyle` 视觉骨架变体，拆分 `src/themes/presets/` 并新增 4 套内置主题（`editorial-warm`、`business-navy`、`forest-zen`、`cyber-slate`）
- 2026-12-24 08:47：落地阶段一确定性 `md2ppt` CLI（Markdown 解析与 Slide IR、6 种版式自动推断与溢出预警、2 套 Design Token 主题、`PptxGenJS` 原生可编辑导出、`examples/demo.md` 与 9 项定向测试）
- 2026-12-24 08:40：初始化项目仓库、`AGENTS.md`、`README.md`、`ROADMAP.md` 与 `docs/architecture.md`

## 最近验证

- 2026-12-25 15:06：执行 `pnpm typecheck && pnpm test && pnpm build`（10/10 通过），并完成 18 页真实讲稿 `output/项目思维.pptx` 与全套主题示例去线去空框后的逐页视觉复验 -- 通过
- 2026-12-24 09:47：全量执行 `pnpm typecheck && pnpm test && pnpm build`（10/10 通过）并对 4 套新增主题及原有主题渲染画面逐页视觉自检 -- 通过（已顺手修正大圆角主题代码卡片顶栏微露角细节）
- 2026-12-24 08:47：视觉自检 `output/demo.pptx`（`minimal-light`）与 `output/demo-dark.pptx`（`tech-dark`）全部 7 页渲染画面 -- 通过（已修复 PptxGenJS 多段富文本列表丢项目符号与代码卡片底边距偏紧两处问题）
- 2026-12-24 08:46：执行 `pnpm typecheck && pnpm test && pnpm build` -- 通过（TypeScript 零错误，`vitest` 9/9 通过，CLI 编译双主题示例零告警）
