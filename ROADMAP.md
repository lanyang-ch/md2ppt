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

- 2026-12-24 08:47：落地阶段一确定性 `md2ppt` CLI（Markdown 解析与 Slide IR、6 种版式自动推断与溢出预警、2 套 Design Token 主题、`PptxGenJS` 原生可编辑导出、`examples/demo.md` 与 9 项定向测试）
- 2026-12-24 08:40：初始化项目仓库、`AGENTS.md`、`README.md`、`ROADMAP.md` 与 `docs/architecture.md`

## 最近验证

- 2026-12-24 08:47：视觉自检 `output/demo.pptx`（`minimal-light`）与 `output/demo-dark.pptx`（`tech-dark`）全部 7 页渲染画面 -- 通过（已修复 PptxGenJS 多段富文本列表丢项目符号与代码卡片底边距偏紧两处问题）
- 2026-12-24 08:46：执行 `pnpm typecheck && pnpm test && pnpm build` -- 通过（TypeScript 零错误，`vitest` 9/9 通过，CLI 编译双主题示例零告警）
