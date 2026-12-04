import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto('http://127.0.0.1:8101/', { waitUntil: 'domcontentloaded' });
const res = await p.evaluate(async () => {
  const SEC = 28;
  let off;
  window.AudioContext = class extends OfflineAudioContext { constructor() { super(2, 44100 * SEC, 44100); off = this; } };
  const m = await import('/src/services/audio-manager.ts');
  const mgr = m.getAudioManager();
  mgr.playMusic('menu');
  const buf = await off.startRendering();
  const n = buf.length, ch = buf.numberOfChannels;
  const wav = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); wav.setUint32(4, 36 + n * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, ch, true);
  wav.setUint32(24, 44100, true); wav.setUint32(28, 44100 * ch * 2, true);
  wav.setUint16(32, ch * 2, true); wav.setUint16(34, 16, true); ws(36, 'data'); wav.setUint32(40, n * ch * 2, true);
  const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
  let o = 44, peak = 0;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
    const v = Math.max(-1, Math.min(1, chans[c][i])); peak = Math.max(peak, Math.abs(v));
    wav.setInt16(o, v * 32767, true); o += 2;
  }
  // rms per 4s window for sanity
  const win = [];
  for (let w = 0; w < Math.floor(n / (44100 * 4)); w++) {
    let s = 0; const st = w * 44100 * 4;
    for (let i = st; i < st + 44100 * 4; i += 7) s += chans[0][i] ** 2;
    win.push(+Math.sqrt(s / (44100 * 4 / 7)).toFixed(4));
  }
  const bytes = new Uint8Array(wav.buffer);
  let bin = ''; const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return { b64: btoa(bin), peak: +peak.toFixed(3), win };
});
writeFileSync('/tmp/promo/menu.wav', Buffer.from(res.b64, 'base64'));
console.log(JSON.stringify({ peak: res.peak, win: res.win }));
await b.close();
