# md2ppt

将标准 Markdown 确定性地编译为**原生可编辑、排版稳健**的 16:9 `.pptx` 演示文稿，专为个人效率与本地笔记工作流打造。

## 核心功能

- **零改造兼容笔记**：支持 `---` 显式分页，无分页符时自动按 `#` / `##` 切页
- **确定性版式推断**：自动识别封面、章节、单栏正文、双栏对比、表格数据、代码展示 6 种核心版式，也支持 `<!-- layout: xxx -->` 显式覆写
- **原生可编辑 PPTX**：基于 `PptxGenJS` 生成原生文本框、列表、表格、引用块、代码卡片与演讲者备注，可在 PowerPoint / Keynote / WPS 中二次编辑
- **内置主题与溢出预警**：内置 `minimal-light`（极简亮色）与 `tech-dark`（科技深色）两套主题，并在内容超限时输出页码级溢出提示

## 快速开始

运行前提：Node.js 20+ 与 `pnpm`（或 `npm`）。

```bash
pnpm install
pnpm demo
```

执行后会在 `output/demo.pptx` 生成包含全部 6 种版式的示例演示文稿。

## 使用说明

基本转换（不传 `-o` 时默认输出到输入文件同目录、同名 `.pptx`）：

```bash
pnpm build
node dist/cli.js path/to/notes.md
```

指定输出文件、输出目录或主题：

```bash
# 指定输出文件
node dist/cli.js examples/demo.md -o output/custom.pptx --theme tech-dark

# 指定输出目录（自动拼同名 .pptx）
node dist/cli.js examples/demo.md -o output/

# 查看全部内置主题
node dist/cli.js --list-themes
```

### Markdown 编写约定

```markdown
---
title: 我的分享主题
subtitle: 副标题说明
author: 蓝阳
theme: minimal-light
---

# 第一章：背景与动机

---

## 常规要点页

- 第一条核心要点
- 第二条核心要点

<!-- notes: 这里是演讲者备注 -->

---

<!-- layout: two-col -->
## 双栏对比

### 左侧标题
- 方案 A 要点

::right::

### 右侧标题
- 方案 B 要点
```

## 相关文档

- [项目进度与验证](ROADMAP.md)
- [产品架构与语法契约](docs/architecture.md)
