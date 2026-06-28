import { createHmac } from 'node:crypto';
import fetch from 'node-fetch';
import type { WebhookResponse } from '../types.js';

interface WebhookPayload {
  msg_type: 'text';
  content: string;
  timestamp?: string;
  sign?: string;
}

function sign(timestamp: number, secret: string): string {
  const hmac = createHmac('sha256', secret);
  hmac.update(`${timestamp}\n${secret}`);
  return hmac.digest('base64');
}

function buildPayload(text: string, secret?: string): WebhookPayload {
  const content = JSON.stringify({ text });
  const payload: WebhookPayload = {
    msg_type: 'text',
    content,
  };

  if (secret) {
    const timestamp = Math.floor(Date.now() / 1000);
    payload.timestamp = String(timestamp);
    payload.sign = sign(timestamp, secret);
  }

  return payload;
}

export async function sendMessage(
  webhookUrl: string,
  text: string,
  secret?: string,
): Promise<WebhookResponse> {
  const payload = buildPayload(text, secret);

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await response.json() as WebhookResponse;
  return result;
}

export async function testConnection(
  webhookUrl: string,
  secret?: string,
): Promise<{ ok: boolean; message: string }> {
  try {
    const result = await sendMessage(webhookUrl, 'Feishu Bot 连接测试成功 ✅', secret);
    if (result.code === 0) {
      return { ok: true, message: 'Webhook 连接正常' };
    }
    return { ok: false, message: `API 返回错误: ${result.msg} (code: ${result.code})` };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, message };
  }
}
