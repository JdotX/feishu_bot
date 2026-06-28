import { loadConfig } from '../services/config.js';
import { sendMessage } from '../services/webhook.js';
import { success, error, info, heading } from '../utils/display.js';

export async function sendCommand(text: string): Promise<void> {
  const config = loadConfig();

  if (!config.WEBHOOK_URL) {
    error('未配置 WEBHOOK_URL。请先运行 feishu-bot init');
    process.exit(1);
  }

  heading('发送消息');
  info(`消息内容: ${text}`);

  const result = await sendMessage(
    config.WEBHOOK_URL,
    text,
    config.WEBHOOK_SECRET,
  );

  if (result.code === 0) {
    success('消息发送成功');
  } else {
    error(`发送失败: ${result.msg} (code: ${result.code})`);
    process.exit(1);
  }
}
