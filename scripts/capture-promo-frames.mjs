// Captures the screenshots used by the promo video.
// Requires: dev server on :8101 (npx vite --port 8101) and Playwright Chromium.
// Run: PLAYWRIGHT_BROWSERS_PATH=$HOME/.cache/ms-playwright node scripts/capture-promo-frames.mjs [outdir]
import { chromium } from 'playwright'
import { mkdirSync } from 'fs'
const out = process.argv[2] ?? 'promo-frames'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } })
await ctx.addInitScript(() => { localStorage.setItem('space-hackerz-graphics-v1', JSON.stringify({ state: { quality: 'medium' }, version: 0 })) })
const p = await ctx.newPage()
p.setDefaultTimeout(30000)
const snap = async (n) => { await p.screenshot({ path: `${out}/${n}.png`, timeout: 60000 }); console.log('shot', n) }
await p.goto('http://localhost:8101/', { waitUntil: 'networkidle' })
await p.fill('input', 'Commander'); await p.click('text=/LET.S DIVE/i')
await p.waitForTimeout(2500); await snap('01-map')
await p.click('text=/Continue: Level 1/i').catch(() => {}); await p.waitForTimeout(4000); await snap('02-cinematic')
await p.click('text=/Skip Intro/i').catch(() => {}); await p.waitForTimeout(3000)
await p.click('text=/Skip Intro/i').catch(() => {}); await p.waitForTimeout(6000); await snap('03-gameplay')
await p.keyboard.down('d'); await p.waitForTimeout(2500); await p.keyboard.up('d'); await p.waitForTimeout(1500); await snap('04-walk')
await p.click('button:has-text("Build")').catch(() => {}); await p.waitForTimeout(2000); await snap('05-operations')
await p.click('button[aria-label="Close operations"]').catch(() => {}); await p.waitForTimeout(800)
await p.click('button:has-text("Astro-AI")').catch(() => {}); await p.waitForTimeout(2500); await snap('07-astro')
await p.click('button[aria-label="Close Astro AI"]').catch(() => {}); await p.waitForTimeout(500)
await p.goto('http://localhost:8101/learn', { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1500); await snap('08-learn')
await p.goto('http://localhost:8101/challenges', { waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1500); await snap('09-challenges')
await b.close()
console.log('done')
