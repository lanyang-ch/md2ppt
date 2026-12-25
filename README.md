# md2ppt

将标准 Markdown 确定性地编译为**原生可编辑、排版稳健**的 16:9 `.pptx` 演示文稿，专为个人效率与本地笔记工作流打造。

## 核心功能

- **零改造兼容笔记**：支持 `---` 显式分页，无分页符时自动按 `#` / `##` 切页
- **确定性版式推断**：自动识别封面、章节、单栏正文、双栏对比、表格数据、代码展示 6 种核心版式，也支持 `<!-- layout: xxx -->` 显式覆写
- **原生可编辑 PPTX**：基于 `PptxGenJS` 生成原生文本框、列表、表格、引用块、代码卡片与演讲者备注，可在 PowerPoint / Keynote / WPS 中二次编辑
- **内置主题与溢出预警**：内置 6 套差异化风格主题（含独立色板、封面骨架、页眉样式、卡片圆角与列表符号），并在内容超限时输出页码级溢出提示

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

## 内置主题

| 主题标识 | 名称 | 风格与推荐场景 |
| --- | --- | --- |
| `minimal-light` | 极简亮色 | 浅灰白底 + 电光靛蓝 + 纯净留白封面，适合日常技术分享与通用汇报（默认） |
| `tech-dark` | 科技深色 | 午夜蓝底 + 冰川青高亮，适合开发者大会、架构评审与代码演示 |
| `editorial-warm` | 暖纸编辑风 | 暖米白纸底 + 陶土红 + 居中留白骨架，适合自媒体分享、复盘与叙事演讲 |
| `business-navy` | 商务深蓝 | 纯白底 + 藏青底栏封面 + 锐利直角卡片，适合高管汇报与商业提案 |
| `forest-zen` | 森系清雅 | 淡雾绿白底 + 松墨绿 + 柔和圆角卡片，适合知识管理、科普与理念宣讲 |
| `cyber-slate` | 极客碳黑 | 深石墨炭黑 + 霓虹紫与翡翠代码标签，适合 AI 工具演示与硬核技术演讲 |

## 相关文档

- [项目进度与验证](ROADMAP.md)
- [产品架构与语法契约](docs/architecture.md)
- [项目专属工作流](workflows/README.md)
