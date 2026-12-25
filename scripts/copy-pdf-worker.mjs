import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const candidates = [
  path.join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs'),
  path.join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.mjs'),
];
const destination = path.join(root, 'public', 'pdf.worker.min.mjs');

const source = candidates.find((candidate) => fs.existsSync(candidate));

if (!source) {
  console.warn('[copy-pdf-worker] pdfjs-dist worker not found yet. Skipping.');
  process.exit(0);
}

fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.copyFileSync(source, destination);
console.log(`[copy-pdf-worker] Copied ${path.relative(root, source)} -> public/pdf.worker.min.mjs`);
