import pc from 'picocolors';

export function success(msg: string): void {
  console.log(`${pc.green('✓')} ${msg}`);
}

export function error(msg: string): void {
  console.log(`${pc.red('✗')} ${msg}`);
}

export function info(msg: string): void {
  console.log(`${pc.blue('ℹ')} ${msg}`);
}

export function warn(msg: string): void {
  console.log(`${pc.yellow('⚠')} ${msg}`);
}

export function heading(title: string): void {
  console.log(`\n${pc.bold(pc.cyan(title))}`);
}

export function maskSecret(val: string | undefined): string {
  if (!val) return pc.dim('(not set)');
  if (val.length <= 8) return val.slice(0, 2) + '****';
  return val.slice(0, 4) + '****' + val.slice(-4);
}

export function printConfig(config: Record<string, string | undefined>): void {
  const labelWidth = 16;
  for (const [key, value] of Object.entries(config)) {
    const label = key.padEnd(labelWidth);
    if (key.toLowerCase().includes('secret') || key.toLowerCase().includes('token')) {
      console.log(`  ${pc.dim(label)}${maskSecret(value)}`);
    } else {
      console.log(`  ${pc.dim(label)}${value || pc.dim('(not set)')}`);
    }
  }
}
