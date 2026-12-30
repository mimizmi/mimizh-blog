#!/usr/bin/env node
// ── 构建前护栏 ────────────────────────────────────────────
// 跑在 astro build 之前，检查源码层面的前置条件。
import fs from 'node:fs';
import path from 'node:path';
import { createChecker, assert } from './lib/assert.mjs';
import { collectCodepoints } from './lib/charset.mjs';

const c = createChecker();

c.check('字体子集覆盖了全部站内 CJK 字符', () => {
  const covPath = path.join('public', 'fonts', 'coverage.json');
  assert(fs.existsSync(covPath), '缺少 public/fonts/coverage.json，先跑 npm run fonts');
  const cov = JSON.parse(fs.readFileSync(covPath, 'utf8'));
  assert(cov.count === cov.codepoints.length, 'coverage.json 的 count 与 codepoints 长度不一致，文件已损坏');

  const covered = new Set(cov.codepoints);
  const missing = collectCodepoints().filter((cp) => !covered.has(cp));
  assert(
    missing.length === 0,
    `有 ${missing.length} 个字符不在子集里：` +
      missing.slice(0, 30).map((cp) => String.fromCodePoint(cp)).join('') +
      (missing.length > 30 ? '…' : '') +
      '\n      跑 npm run fonts 重新生成子集，并把 public/fonts/ 一起提交'
  );
});

c.check('子集字体文件存在且体积合理', () => {
  // 健康产物在 150–350KB；50KB 的老阈值挡不住「子集掉了大半字形」这类退化输出
  const MIN_SIZE = 100 * 1024;
  for (const f of ['noto-serif-sc-subset.woff2', 'noto-sans-sc-subset.woff2']) {
    const p = path.join('public', 'fonts', f);
    assert(fs.existsSync(p), `缺少 public/fonts/${f}`);
    const size = fs.statSync(p).size;
    assert(
      size > MIN_SIZE,
      `public/fonts/${f} 只有 ${size} 字节（阈值 ${MIN_SIZE} 字节），疑似生成失败`
    );
  }
});

c.check('内容目录里没有会被 Astro 静默忽略的下划线路径', () => {
  // Astro 内容集合会忽略任何以 _ 开头的文件或目录（globWithUnderscoresIgnored），
  // 文件明明在本地却不会出现在站点上，所以在这里提前报错。
  const roots = ['src/content/notes', 'src/content/projects', 'src/content/wiki'];
  const hidden = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const p = path.join(dir, e.name);
      if (e.name.startsWith('_')) {
        hidden.push(p);
        continue;
      }
      if (e.isDirectory()) walk(p);
    }
  };
  roots.forEach(walk);
  assert(
    hidden.length === 0,
    `以下路径以 _ 开头，会被 Astro 内容集合忽略：\n      ` + hidden.join('\n      ')
  );
});

c.report();
