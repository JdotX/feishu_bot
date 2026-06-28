import { describe, it, expect } from 'vitest';
import { sendMessage } from '../../services/webhook.js';
import type { BotConfig } from '../../types.js';

// These tests require a valid .env file with real credentials
// They are skipped by default and only run when CI env or --run flag is used

const config: BotConfig = {
  APP_ID: process.env.APP_ID || '',
  APP_SECRET: process.env.APP_SECRET || '',
  WEBHOOK_URL: process.env.WEBHOOK_URL || '',
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || '',
};

describe.runIf(!!config.WEBHOOK_URL)('Webhook', () => {
  it('should send a text message', async () => {
    const result = await sendMessage(
      config.WEBHOOK_URL,
      'Test message from unit test',
      config.WEBHOOK_SECRET,
    );
    expect(result.code).toBe(0);
  });
});
