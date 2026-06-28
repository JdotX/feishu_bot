import { loadConfig, getEnvPath } from '../services/config.js';
import { heading, info, printConfig } from '../utils/display.js';

export function configCommand(): void {
  const config = loadConfig();

  heading('当前配置');
  info(`配置文件路径: ${getEnvPath()}`);

  printConfig({
    APP_ID: config.APP_ID,
    APP_SECRET: config.APP_SECRET,
    WEBHOOK_URL: config.WEBHOOK_URL,
    WEBHOOK_SECRET: config.WEBHOOK_SECRET,
  });
}
