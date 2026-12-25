const TYPE_NAMES: Record<string, string> = {
  'image/*': 'images',
  'video/*': 'videos',
  'audio/*': 'audio files',
  'text/*': 'text files',
  jpeg: 'JPG',
  jpg: 'JPG',
  'svg+xml': 'SVG',
  plain: 'TXT',
  markdown: 'Markdown',
  msword: 'DOC',
  'vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'vnd.ms-excel': 'XLS',
  'vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
};

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

function rulesOf(accept: string): string[] {
  return accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
}

export function matchesAccept(file: File, accept = ''): boolean {
  const rules = rulesOf(accept);
  if (rules.length === 0 || rules.includes('*') || rules.includes('*/*')) return true;

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

export function describeAccept(accept: string): string | undefined {
  const names: string[] = [];
  for (const rule of rulesOf(accept)) {
    const key = rule.startsWith('.')
      ? rule.slice(1)
      : rule.includes('/*')
        ? rule
        : rule.split('/')[1];
    if (!key) continue;
    const name = TYPE_NAMES[key] ?? (/^[a-z0-9]+$/.test(key) ? key.toUpperCase() : undefined);
    if (name && !names.includes(name)) names.push(name);
  }
  if (names.length <= 1) return names[0];
  return `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const exponent = Math.min(
    Math.max(0, Math.floor(Math.log(bytes) / Math.log(1024))),
    BYTE_UNITS.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const rounded = exponent === 0 ? value : Number(value.toFixed(decimals));
  return `${rounded} ${BYTE_UNITS[exponent]}`;
}
