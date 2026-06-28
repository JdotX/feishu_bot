import { loadConfig, isConfigComplete, getEnvPath } from '../services/config.js';
import { testConnection } from '../services/webhook.js';
import { success, error, warn, info, heading, printConfig } from '../utils/display.js';

export async function statusCommand(): Promise<void> {
  const config = loadConfig();

  heading('配置检查');

  const hasEnvFile = getEnvPath();
  if (hasEnvFile) {
    info(`配置文件: ${getEnvPath()}`);
  } else {
    warn('未找到 .env 配置文件');
  }

  printConfig({
    APP_ID: config.APP_ID,
    APP_SECRET: config.APP_SECRET,
    WEBHOOK_URL: config.WEBHOOK_URL,
    WEBHOOK_SECRET: config.WEBHOOK_SECRET,
  });

  if (!isConfigComplete(config)) {
    warn('配置不完整，请运行 feishu-bot init 完成配置');
    return;
  }

  heading('连接测试');

  const result = await testConnection(config.WEBHOOK_URL, config.WEBHOOK_SECRET);

  if (result.ok) {
    success(result.message);
  } else {
    error(result.message);
  }
}
