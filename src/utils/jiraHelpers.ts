interface AdfNode {
  type?: string;
  text?: string;
  content?: AdfNode[];
}

export function encodeBasicAuth(email: string, token: string): string {
  const credentials = `${email}:${token}`;

  if (typeof globalThis.btoa === 'function') {
    return globalThis.btoa(credentials);
  }

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  let i = 0;

  while (i < credentials.length) {
    const a = credentials.charCodeAt(i++);
    const b = i < credentials.length ? credentials.charCodeAt(i++) : Number.NaN;
    const c = i < credentials.length ? credentials.charCodeAt(i++) : Number.NaN;

    const n = (a << 16) | ((b || 0) << 8) | (c || 0);
    output += chars[(n >> 18) & 63];
    output += chars[(n >> 12) & 63];
    output += Number.isNaN(b) ? '=' : chars[(n >> 6) & 63];
    output += Number.isNaN(c) ? '=' : chars[n & 63];
  }

  return output;
}

export function parseAdfDescription(node: unknown): string {
  if (!node || typeof node !== 'object') {
    return 'Sem descrição disponível.';
  }

  const doc = node as AdfNode;
  if (!doc.content?.length) {
    return 'Sem descrição disponível.';
  }

  const lines: string[] = [];

  const walk = (items: AdfNode[]) => {
    for (const item of items) {
      if (item.type === 'text' && item.text) {
        lines.push(item.text);
      }
      if (item.type === 'hardBreak') {
        lines.push('\n');
      }
      if (item.content?.length) {
        walk(item.content);
      }
      if (item.type === 'paragraph') {
        lines.push('\n');
      }
    }
  };

  walk(doc.content);
  return lines.join('').replace(/\n{3,}/g, '\n\n').trim() || 'Sem descrição disponível.';
}
