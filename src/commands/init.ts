import inquirer from 'inquirer';
import { loadConfig, saveConfig, getEnvPath } from '../services/config.js';
import { success, info, heading } from '../utils/display.js';

export async function initCommand(): Promise<void> {
  heading('Feishu Bot 初始化配置');

  const existing = loadConfig();

  const answers = await inquirer.prompt<{
    APP_ID: string;
    APP_SECRET: string;
    WEBHOOK_URL: string;
    WEBHOOK_SECRET: string;
  }>([
    {
      type: 'input',
      name: 'APP_ID',
      message: '飞书应用 App ID:',
      default: existing.APP_ID,
      validate: (v: string) => v.trim().length > 0 || 'App ID 不能为空',
    },
    {
      type: 'password',
      name: 'APP_SECRET',
      message: '飞书应用 App Secret:',
      default: existing.APP_SECRET,
      mask: '*',
    },
    {
      type: 'input',
      name: 'WEBHOOK_URL',
      message: '群机器人 Webhook URL:',
      default: existing.WEBHOOK_URL,
      validate: (v: string) => {
        if (!v.trim()) return 'Webhook URL 不能为空';
        if (!v.startsWith('https://open.feishu.cn/open-apis/bot/v2/hook/')) {
          return 'Webhook URL 格式不正确，应以 https://open.feishu.cn/open-apis/bot/v2/hook/ 开头';
        }
        return true;
      },
    },
    {
      type: 'password',
      name: 'WEBHOOK_SECRET',
      message: '签名验证密钥 (可选，未启用则留空):',
      default: existing.WEBHOOK_SECRET || '',
      mask: '*',
    },
  ]);

  saveConfig(answers);
  info(`配置文件已写入: ${getEnvPath()}`);
  success('配置完成！运行 feishu-bot status 验证连接。');
}
