#!/usr/bin/env node
import { Command } from 'commander';
import { compileMarkdownFile, listThemes } from './index.js';

const program = new Command();

program
  .name('md2ppt')
  .description('确定性 Markdown 转原生可编辑 PPTX 命令行工具')
  .version('0.1.0')
  .argument('[input]', '输入 Markdown 文件路径')
  .option('-o, --output <path>', '输出 .pptx 文件或目录路径（默认与输入文件同目录同名）')
  .option('-t, --theme <name>', '覆盖文档主题（如 minimal-light / tech-dark）')
  .option('--list-themes', '列出所有内置主题')
  .action(
    async (
      input: string | undefined,
      opts: { output?: string; theme?: string; listThemes?: boolean },
    ) => {
      if (opts.listThemes) {
        console.log('内置主题列表：\n');
        for (const theme of listThemes()) {
          console.log(`  ${theme.name.padEnd(16)} ${theme.label} -- ${theme.description}`);
        }
        return;
      }

      if (!input) {
        program.help();
        return;
      }

      try {
        const result = await compileMarkdownFile(input, {
          output: opts.output,
          theme: opts.theme,
        });

        console.log(`编译成功：${result.outputPath}`);
        console.log(
          `总计 ${result.deck.slides.length} 页 | 主题：${result.theme.name}（${result.theme.label}）`,
        );

        if (result.warnings.length > 0) {
          console.warn(`\n发现 ${result.warnings.length} 条排版提示：`);
          for (const w of result.warnings) {
            console.warn(`  [${w.code}] ${w.message}`);
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`编译失败：${message}`);
        process.exitCode = 1;
      }
    },
  );

program.parseAsync(process.argv);
