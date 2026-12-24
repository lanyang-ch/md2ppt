---
title: md2ppt 产品架构与实战演示
subtitle: 确定性 Markdown 转原生可编辑 PPTX 引擎（阶段一 MVP）
author: 蓝阳
date: 2026-12-24
theme: minimal-light
footer: md2ppt · 确定性演示文稿引擎
---

# 第一章：为什么做确定性引擎

将纯文本的创作流畅度与原生 PowerPoint 的可编辑性结合起来

---

## 核心设计理念

> 写内容用 Markdown，做排版交给确定性引擎，把精力留给思考与表达。

- **单源真相**：Markdown + Frontmatter 即可完整描述演示文稿，天然适配 Git 与 Obsidian
- **同构 Slide IR**：线性文本先转为标准结构化图纸，再映射到 16:9 坐标体系
  - 支持自动分页与显式 `---` 分页两种习惯
  - 内置内容密度估算与溢出预警，避免文字静默遮挡
- **原生可编辑输出**：所有标题、列表、表格与代码卡片均为原生对象，支持 PowerPoint / Keynote / WPS 二次微调

<!-- notes: 这一页重点强调 md2ppt 与截图类导出工具的本质区别：所有对象都是原生可编辑的。 -->

---

<!-- layout: two-col -->
## 方案对比：截图导出 vs 原生编译

### 传统 HTML 转截图方案

- 视觉效果灵活，支持复杂 CSS 动画
- 导出到 PPTX 后文字变成图片，**无法二次修改**
- 依赖无头浏览器或重型后台服务，启动慢
- 临时改一个错别字必须重新走整套导出链路

::right::

### md2ppt 原生编译方案

- 直接生成 PowerPoint 原生文本框、表格与形状
- **零重依赖**，纯 TypeScript 秒级编译出片
- 确定性 16:9 坐标布局 + Design Token 主题切换
- 导出后在 Keynote / PowerPoint 中随时微调细节

---

## 阶段一能力矩阵

| 模块 | 核心职责 | 阶段一状态 | 后续演进 |
| :--- | :--- | :---: | :--- |
| Parser | Frontmatter、AST 与 Slide IR | 已落地 | 扩展自定义组件指令 |
| Layout | 6 种版式推断与溢出预警 | 已落地 | 视觉卡片与多栏栅格 |
| Themes | 亮色 / 深色 Design Token | 已落地 | 企业母版导入与定制 |
| Renderer | PptxGenJS 原生可编辑导出 | 已落地 | Web 实时预览与 PNG 组图 |

---

## 一行命令完成编译

使用标准 CLI 即可在任意笔记目录一键生成同名 `.pptx`：

```ts
import { compileMarkdownFile } from 'md2ppt';

const result = await compileMarkdownFile('notes/architecture.md', {
  theme: 'tech-dark',
  output: 'output/architecture.pptx',
});

console.log(`已生成 ${result.deck.slides.length} 页演示文稿`);
```

<!-- notes: 演示通过代码和命令行两种方式调用 md2ppt，方便后续接入个人 AI 工作流。 -->

---

# 谢谢观看

欢迎体验 `md2ppt examples/demo.md`，开启高效纯文本制片流
