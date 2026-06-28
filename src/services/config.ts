import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { BotConfig } from '../types.js';

const ENV_PATH = resolve(process.cwd(), '.env');

function findProjectRoot(): string {
  let dir = process.cwd();
  while (dir !== '/') {
    if (existsSync(resolve(dir, '.env'))) return dir;
    dir = resolve(dir, '..');
  }
  return process.cwd();
}

function loadDotenv(): void {
  const envPath = resolve(findProjectRoot(), '.env');
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

// Load .env automatically on module import so that process.env is populated
loadDotenv();

export function loadConfig(): BotConfig {
  return {
    APP_ID: process.env.APP_ID || '',
    APP_SECRET: process.env.APP_SECRET || '',
    WEBHOOK_URL: process.env.WEBHOOK_URL || '',
    WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || '',
  };
}

export function saveConfig(config: Partial<BotConfig>): void {
  const lines: string[] = [];
  const existing = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, 'utf-8') : '';
  const existingKeys = new Set<string>();

  // Carry over comments and non-config lines from existing .env
  for (const line of existing.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      lines.push(line);
    } else {
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) {
        lines.push(line);
      } else {
        const key = trimmed.slice(0, eqIdx).trim();
        existingKeys.add(key);
        if (key in config && config[key as keyof BotConfig]) {
          lines.push(`${key}=${config[key as keyof BotConfig]}`);
        } else {
          lines.push(line);
        }
      }
    }
  }

  // Add new keys not already in the file
  for (const [key, value] of Object.entries(config)) {
    if (!existingKeys.has(key) && value) {
      lines.push(`${key}=${value}`);
    }
  }

  writeFileSync(ENV_PATH, lines.join('\n') + '\n');
}

export function isConfigComplete(config: BotConfig): boolean {
  return !!(config.WEBHOOK_URL);
}

export function getEnvPath(): string {
  return ENV_PATH;
}
