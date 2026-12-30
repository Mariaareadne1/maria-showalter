import { Stage, HL, clamp } from './core.js';
import { Sound } from './audio.js';
const names = window.TOGGLES, only = window.ONLY, // ONLY is set on the pages that show a single toggle
  Q = new URLSearchParams(location.search), $ = s => document.querySelector(s);
const canvas = $('canvas'); let E; try { E = new Stage(canvas); } catch (e) { document.body.insertAdjacentHTML('beforeend', '<p class="sorry">These need WebGL 2, which this browser has turned off.</p>'); throw e; } const A = new Sound(); let cur = null, def = null, busy = 0; const cap = Q.has('capture');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// shared physics for the sliding ones: a heavy object on a spring, so it settles instead of snapping
export class Slide { constructor(k = 95, c = 14.5) { Object.assign(this, { x: 0, v: 0, on: false, drag: null, k, c, hits: 0 }); }
  step(dt) { const to = this.drag !== null ? this.drag : +this.on, k = this.drag !== null ? 620 : this.k, c = this.drag !== null ? 44 : this.c; this.v += ((to - this.x) * k - this.v * c) * dt; this.x += this.v * dt; this.hit = 0; const end = this.x < .015 || this.x > .985; if (end && !this.home) { this.home = true; if (this.moved) this.hit = clamp(Math.abs(this.v), .9, 6); } if (this.x > .1 && this.x < .9) { this.home = false; this.moved = true; } if (this.x < 0) { this.x = 0; this.v *= -.18; } if (this.x > 1) { this.x = 1; this.v *= -.18; } return this.x * 2 * HL - HL; } }
async function show(id) {
  const n = ++busy; const mod = (await import(`./${id}.js`)).default; await A.load(mod.sounds); if (n !== busy) return; A.clear(); cur = null; E.resize(innerWidth, innerHeight, cap ? 1 : Math.min(devicePixelRatio || 1, 2));
  const m = await mod.make(E, A, Slide); if (n !== busy) return; cur = m; def = mod; if (!only) document.title = mod.title + ', Toggles'; document.body.dataset.kind = mod.kind; label();
  document.querySelectorAll('nav button').forEach(b => { const me = b.dataset.id === id; b.toggleAttribute('aria-current', me); if (me) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }); if (!cap && !only) try { history.replaceState(null, '', '#' + id); } catch {}
}
function label() { const c = canvas; if (!def) return; c.setAttribute('role', def.kind === 'switch' ? 'switch' : 'button'); c.setAttribute('aria-label', def.aria ? def.aria : def.kind === 'switch' ? def.title + ', dark mode' : def.kind === 'hold' ? 'Hold to delete' : def.title + ', loading'); if (def.kind === 'switch') c.setAttribute('aria-checked', cur.S.on); else c.removeAttribute('aria-checked'); }
let down = null; const inPill = ([x, y], m = .25) => Math.hypot(x - clamp(x, -HL, HL), y) < 1 + m;
function pdown(x, y) { A.unlock(); const w = E.toWorld(x, y); if (!cur) return; if (def.kind === 'load') { if (inPill(w)) cur.click(); return; } if (!inPill(w)) return; if (def.kind === 'hold') { cur.hold(true, w); down = { hold: 1 }; return; } const kx = cur.S.x * 2 * HL - HL; down = { x: w[0], off: Math.abs(w[0] - kx) < 1 ? w[0] - kx : 0, near: Math.abs(w[0] - kx) < 1.05, moved: false }; }
function pmove(x, y) { const w = E.toWorld(x, y); if (cur) canvas.style.cursor = inPill(w) ? (def.kind === 'switch' ? (down ? 'grabbing' : 'grab') : 'pointer') : ''; if (!down || down.hold || !cur) return; if (Math.abs(w[0] - down.x) > .06 && down.near) down.moved = true; if (down.moved) { cur.S.drag = clamp((w[0] - down.off + HL) / (2 * HL)); } }
function pup() { if (!down || !cur) return; if (down.hold) cur.hold(false); else { const S = cur.S; if (down.moved) { S.on = S.x + S.v * .09 > .5; S.drag = null; } else S.on = !S.on; label(); } down = null; }
canvas.addEventListener('pointerdown', e => { if (e.button) return; canvas.setPointerCapture(e.pointerId); pdown(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => pmove(e.clientX, e.clientY)); canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup);
let keyHold = false; addEventListener('keydown', e => { if (e.repeat || !cur || (e.key !== ' ' && e.key !== 'Enter') || document.activeElement?.closest('nav,.snd')) return; e.preventDefault(); A.unlock(); if (def.kind === 'switch') { cur.S.on = !cur.S.on; label(); } else if (def.kind === 'load') cur.click(); else { keyHold = true; cur.hold(true, [0, 0]); } });
addEventListener('keyup', e => { if (keyHold && (e.key === ' ' || e.key === 'Enter')) { keyHold = false; cur?.hold(false); } }); addEventListener('blur', () => { if (keyHold || down) { keyHold = false; pup(); } });
let clock = 0; const tick = dt => { const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) cur.step(dt / n); clock += dt; };
if (!cap) {
  const nav = $('nav'); if (!only) for (const [id, t] of names) { const b = document.createElement('button'); b.dataset.id = id; b.textContent = t; b.onclick = () => { A.unlock(); show(id); b.blur(); }; nav.append(b); }
  $('.snd').onclick = e => { A.unlock(); A.mute(!A.muted); e.currentTarget.textContent = A.muted ? 'Sound off' : 'Sound on'; e.currentTarget.setAttribute('aria-pressed', !A.muted); };
  let last = performance.now(); const frame = now => { requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, .05); last = now; if (!cur) return; E.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2)); tick(dt); cur.draw(clock); document.body.classList.toggle('light', (cur.lum ?? 0) > .5); };
  document.addEventListener('visibilitychange', () => { if (A.ctx) document.hidden ? A.ctx.suspend() : A.ctx.resume(); });
  document.fonts.load('600 20px Sans').then(() => { requestAnimationFrame(frame); show(only || (names.some(n => n[0] === location.hash.slice(1)) ? location.hash.slice(1) : names[0][0])); }); if (!only) addEventListener('hashchange', () => { const h = location.hash.slice(1); if (names.some(n => n[0] === h) && def?.id !== h) show(h); });
} else {
  document.body.classList.add('cap'); A.log = [];
  window.cap = { frame(n) { E.frameNo = n; }, async init(id) { await document.fonts.load('600 20px Sans'); await show(id); }, S: () => cur.S, cur: () => cur, down: (x, y) => pdown(x, y), move: (x, y) => pmove(x, y), up: () => pup(), world: (x, y) => [(x * E.px + E.size[0] / 2), E.size[1] / 2 - y * E.px],
    step(dt) { A.now += dt; tick(dt); }, draw() { cur.draw(clock); E.gl.finish(); }, skip(t, dt = 1 / 60) { for (let i = 0; i < t / dt; i++) this.step(dt); }, async audio(d) { const L = A.log; A.log = L; const b = await A.render(d); const n = b.length, o = new Int16Array(n * 2), l = b.getChannelData(0), r = b.getChannelData(1); for (let i = 0; i < n; i++) { o[i * 2] = clamp(l[i], -1, 1) * 32767; o[i * 2 + 1] = clamp(r[i], -1, 1) * 32767; } const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); } };
}
