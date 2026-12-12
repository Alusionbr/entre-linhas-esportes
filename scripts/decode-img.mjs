// Reconstrói img/*.webp a partir de img-b64/*.b64 (o repositório guarda as imagens em base64).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('img', { recursive: true });
for (const f of readdirSync('img-b64')) {
  if (!f.endsWith('.b64')) continue;
  writeFileSync('img/' + f.replace(/\.b64$/, ''), Buffer.from(readFileSync('img-b64/' + f, 'utf8'), 'base64'));
}
