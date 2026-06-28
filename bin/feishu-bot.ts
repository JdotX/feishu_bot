#!/usr/bin/env tsx

import { Command } from 'commander';
import { initCommand } from '../src/commands/init.js';
import { configCommand } from '../src/commands/config.js';
import { sendCommand } from '../src/commands/send.js';
import { statusCommand } from '../src/commands/status.js';

const pkg = { name: 'feishu-bot', version: '0.1.0', description: 'Feishu bot CLI - configure and send messages via Feishu webhooks' };

const program = new Command();

program
  .name(pkg.name)
  .description(pkg.description)
  .version(pkg.version);

program
  .command('init')
  .description('交互式初始化飞书机器人配置')
  .action(() => initCommand());

program
  .command('config')
  .description('查看当前配置')
  .action(() => configCommand());

program
  .command('send')
  .description('发送消息到飞书群')
  .argument('<text>', '消息文本')
  .action((text: string) => sendCommand(text));

program
  .command('status')
  .description('检查配置并测试连接')
  .action(() => statusCommand());

program.parse();
