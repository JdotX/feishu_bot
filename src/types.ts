export interface BotConfig {
  APP_ID: string;
  APP_SECRET: string;
  WEBHOOK_URL: string;
  WEBHOOK_SECRET?: string;
}

export interface WebhookMessage {
  msg_type: 'text' | 'post' | 'image' | 'interactive';
  content: string;
}

export interface WebhookResponse {
  code: number;
  msg: string;
  data?: Record<string, unknown>;
}

export interface SendMessageOptions {
  webhookUrl: string;
  text: string;
  secret?: string;
}
