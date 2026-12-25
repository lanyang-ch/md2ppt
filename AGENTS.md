# md2ppt 项目规范

## 项目定位与核心功能

`md2ppt` 是面向个人效率的确定性 Markdown 转原生可编辑 PPTX 命令行工具，基于 TypeScript、remark 与 PptxGenJS 构建。

- 确定性 Markdown 解析与 Slide IR（幻灯片中间表示）建模，兼容标准笔记与轻量扩展标记
- 自动分页、6 种核心版式推断、16:9 坐标布局求解与内容溢出预警
- 基于 Design Token 的多主题体系，直接编译为可在 PowerPoint / Keynote / WPS 二次编辑的 `.pptx`

## 核心目录结构

```text
md2ppt/
├── src/
│   ├── parser/        # Markdown -> AST -> Slide IR 解析器
│   ├── layout/        # 确定性分页、版式推断、16:9 坐标计算与溢出检测
│   ├── themes/        # Design Token 主题定义与预设目录（presets/）
│   ├── renderer/      # 基于 PptxGenJS 的原生 .pptx 编译器
│   └── cli.ts         # CLI 入口与默认路径解析
├── workflows/         # 项目专属 AI 工作流（讲稿编排、主题研发与模板复刻）
├── examples/          # 覆盖全部核心版式的示例讲稿
├── tests/             # 解析、布局、溢出边界与端到端导出测试
└── docs/              # 现行产品与架构设计文档
```

## 文档入口

- 项目说明与使用手册：`README.md`
- 当前进度与验证快照：`ROADMAP.md`
- 产品架构与语法契约：`docs/architecture.md`
- 项目专属工作流入口：`workflows/README.md`

## 约定与注意事项

- 工具与风格：使用 `pnpm` 管理依赖，纯 ESM（`"type": "module"`）与 TypeScript 严格模式；对外相对导入须带 `.js` 后缀以符合 `NodeNext` 模块解析。
- 架构边界：`renderer` 只消费 `layout` 计算后的 `SlideLayout` / `Slide IR` 与 `Theme`，严禁在渲染层重新解析 Markdown 原文。
- 坐标系约定：全链路统一使用 16:9 英寸坐标（`13.333 x 7.5 in`），所有主题间距与组件定位均以此为准。
- 默认输出路径：CLI 未传 `-o` 时默认输出至输入 Markdown 同目录、同名 `.pptx`；本地开发自测产物统一放 `output/`（已忽略入库）。

## 项目红线

- 生成的 `.pptx` 必须保持正文、标题、列表、表格、代码卡片等元素为原生可编辑对象，禁止用整页截图冒充 PPTX。
- 阶段一保持纯确定性、无外网请求、无无头浏览器与 LibreOffice 运行时依赖。
- 禁止将 `output/` 下生成的临时 `.pptx` 或截图产物提交入库。

## 常用命令与验证

安装与开发运行：

```bash
pnpm install
pnpm dev -- examples/demo.md -o output/demo.pptx
```

日常局部改动（定向快验）：

```bash
pnpm test
```

跨模块核心改动或发布前（全量校验）：

```bash
pnpm typecheck && pnpm test && pnpm build
```
