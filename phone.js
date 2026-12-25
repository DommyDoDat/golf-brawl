'use strict';
const $ = id => document.getElementById(id);
const room = (new URLSearchParams(location.search).get('r') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// Swing speeds in degrees per second: the softest that counts, and full power. Raise "full" if shots go too far.
const SPEED = {swing: {min: 130, full: 800}, putt: {min: 45, full: 420}};
let id; try { id = sessionStorage.getItem('me'); } catch {}
if (!id) id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
try { sessionStorage.setItem('me', id); $('name').value = localStorage.getItem('name') || ''; } catch {}
let peer, conn, retry, heard = 0, started = false, state = {}, swipe = false, samples = 0, ms = null, audio;
const msg = t => $('msg').textContent = t;
const send = m => { if (conn?.open) conn.send(m); };

/* ---------- joining, and rejoining after a dropout ---------- */
if (!room) { $('go').disabled = true; $('err').textContent = 'Scan the QR code on the TV to join.'; }
$('go').onclick = async () => {
  $('go').disabled = true;
  try { localStorage.setItem('name', $('name').value.trim()); } catch {}
  const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) { audio = new Audio(); audio.resume(); }
  // iPhones only allow this request directly from a tap, so it comes before connecting.
  let allowed = 'DeviceMotionEvent' in window;
  try { if (allowed && DeviceMotionEvent.requestPermission) allowed = await DeviceMotionEvent.requestPermission() === 'granted'; } catch { allowed = false; }
  $('join').hidden = true; $('play').hidden = false; started = true;
  if (allowed) addEventListener('devicemotion', motion);
  setSwipe(!allowed); setTimeout(() => { if (!samples) setSwipe(true); }, 1500);
  awake(); connect();
};
function connect() {
  clearTimeout(retry); if (!window.Peer) return msg('Could not load. Check your internet and refresh.');
  if (peer) peer.destroy(); heard = performance.now(); peer = new Peer(); const mine = peer;
  peer.on('open', () => {
    if (mine !== peer) return;
    const c = conn = peer.connect('golfbrawl-' + room, {reliable: true});
    c.on('open', () => { heard = performance.now(); c.send({t: 'join', id, name: $('name').value.trim() || 'Player'}); });
    c.on('data', m => { if (c === conn) receive(m); }); c.on('close', () => { if (c === conn) again(); });
  });
  peer.on('error', e => { if (mine === peer) again(e.type === 'peer-unavailable' ? 'Can’t find the game. Is the TV page open?' : undefined); });
}
let tries = 0;
function again(text) {
  tries++; $('turn').hidden = $('next').hidden = $('lengths').hidden = true;
  msg(text || (tries > 3 ? 'Can’t reach the TV. The Wi-Fi may block it: put the laptop and phone on one hotspot.' : 'Reconnecting…'));
  clearTimeout(retry); retry = setTimeout(connect, 2500);
}
setInterval(() => { if (!started) return; send({t: 'ping', at: performance.now()}); if (performance.now() - heard > 12000) again(); }, 2000);
async function awake() { try { await navigator.wakeLock.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && started) { awake(); if (!conn?.open) connect(); } });
function receive(m) {
  heard = performance.now(); tries = 0;
  if (m.t === 'hi') document.documentElement.style.setProperty('--me', m.color);
  if (m.t === 'pong') { ms = Math.round(performance.now() - m.at); $('info').textContent = `Delay ${ms} ms · motion sensor ${samples ? 'on' : 'off'}`; }
  if (m.t === 'full') msg('The game is full (8 players).');
  if (m.t === 'buzz') buzz([60, 60, 120]);
  if (m.t === 'state') {
    const mine = m.you && !state.you; state = m; $('turn').hidden = !m.you;
    $('next').hidden = m.phase !== 'card'; $('lengths').hidden = m.phase !== 'lobby' && m.phase !== 'end'; items(m);
    $('club').textContent = `${m.club} (tap to change)`;
    msg(m.phase === 'lobby' ? 'You’re in! When everyone has joined, pick how many holes to play.' : m.phase === 'card' ? 'Check the scorecard on the TV.' : m.phase === 'end' ? 'That’s the game! Play again?'
      : m.you ? `Your turn! ${m.dist} m to go. Aim for ${Math.min(125, Math.max(5, Math.round(m.target * 100)))}% power.` : m.phase === 'ball' && m.mine ? $('msg').textContent : m.who ? `Watch the TV: ${m.who} is up.` : 'Get ready…');
    if (mine) { reset(); holding = false; $('hit').classList.remove('on'); buzz([80, 50, 80]); }
  }
}
$('next').onclick = () => send({t: 'go'});
for (const b of document.querySelectorAll('[data-holes]')) b.onclick = () => send({t: 'go', holes: +b.dataset.holes});
function items(m) { // power-ups: tap to use, tap again to put away
  $('items').replaceChildren(...(m.items || []).map(it => {
    const b = document.createElement('button'), s = document.createElement('small'); b.textContent = `${it.icon} ${it.name}`; s.textContent = m.armed === it.k ? 'Ready! Now swing.' : it.tip;
    b.append(s); b.className = m.armed === it.k ? 'on' : ''; b.onclick = () => send({t: 'item', k: it.k}); return b;
  }));
}
const buzz = p => { if (navigator.vibrate) navigator.vibrate(p); };

/* ---------- aiming ---------- */
let lastX = null, owed = 0, shift = 0, sentAim = 0;
$('aim').onpointerdown = e => { $('aim').setPointerCapture(e.pointerId); lastX = e.clientX; };
$('aim').onpointermove = e => {
  if (lastX === null) return;
  const d = e.clientX - lastX; lastX = e.clientX; owed += d * (state.putt ? .0018 : .004); shift += d; $('aim').style.setProperty('--x', shift + 'px');
  if (performance.now() - sentAim > 35) flush();
};
$('aim').onpointerup = $('aim').onpointercancel = () => { lastX = null; flush(); };
function flush() { if (owed) { send({t: 'aim', d: owed}); owed = 0; sentAim = performance.now(); } }
$('club').onclick = () => send({t: 'club'});

/* ---------- swinging ---------- */
let holding = false, back, fwd, peak, angle, quiet, lastT = 0, sentPose = 0, start;
function reset() { back = null; fwd = 0; peak = 0; angle = 0; quiet = 0; }
reset();
function setSwipe(on) { swipe = on; holding = false; $('hit').textContent = on ? 'Swipe up here to hit' : 'Hold, then swing'; $('mode').textContent = on ? 'Use motion instead' : 'Swipe instead'; }
$('mode').onclick = () => setSwipe(!swipe);
$('hit').oncontextmenu = e => e.preventDefault();
$('hit').onpointerdown = e => { $('hit').setPointerCapture(e.pointerId); $('hit').classList.add('on'); holding = true; reset(); start = {y: e.clientY, at: performance.now()}; };
$('hit').onpointerup = e => {
  $('hit').classList.remove('on'); if (!holding) return; holding = false; flush();
  if (swipe) {
    const up = start.y - e.clientY, speed = up / Math.max(16, performance.now() - start.at);
    if (up < 25) msg('Swipe up, like flicking the ball.'); else shoot(Math.min(1.25, Math.max(.04, speed / (state.putt ? 3 : 2.2))));
  } else if (fwd >= limits().min) shoot(power(fwd));
  else { send({t: 'pose', a: 0}); msg('Too soft. Hold the button, swing back, then through.'); }
};
$('hit').onpointercancel = () => { holding = false; $('hit').classList.remove('on'); send({t: 'pose', a: 0}); };
const limits = () => state.putt ? SPEED.putt : SPEED.swing;
const power = s => { const l = limits(); return Math.min(1.25, .04 + .96 * Math.max(0, s - l.min) / (l.full - l.min)); };
// Uses total rotation, so it does not matter how the phone is held. The backswing sets a direction;
// turning the other way is the hit, scored just after its fastest point. Without the button it is a practice swing.
function motion(e) {
  const r = e.rotationRate; if (!r || r.alpha === null) return;
  samples++; if (!state.you || swipe) return;
  const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000), l = limits(); lastT = now;
  const v = [r.alpha || 0, r.beta || 0, r.gamma || 0], s = Math.hypot(...v), wake = l.min * .4;
  if (!holding) { quiet = s < wake ? quiet + dt : 0; if (quiet > .4) return reset(); }
  if (!back) { if (s > wake) back = {v, s}; return; }
  const along = (v[0] * back.v[0] + v[1] * back.v[1] + v[2] * back.v[2]) / back.s;
  angle += along * dt;
  if (holding && now - sentPose > 45) { sentPose = now; send({t: 'pose', a: angle}); }
  if (along > 0 && !fwd) { if (s > back.s) back = {v, s}; return; }
  if (along < -wake) fwd = Math.max(fwd, s);
  if (fwd >= l.min && s < fwd * .75) {
    const p = power(fwd); reset();
    if (holding) { holding = false; $('hit').classList.remove('on'); shoot(p); }
    else { send({t: 'practice', power: p}); msg(`Practice swing: ${Math.round(p * 100)}%`); }
  }
}
function shoot(p) { send({t: 'swing', power: p}); msg(`${Math.round(p * 100)}% power`); thwack(p); buzz(40); }
function thwack(p) {
  if (!audio) return; audio.resume();
  const n = audio.sampleRate * .12 | 0, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 9);
  const src = audio.createBufferSource(), vol = audio.createGain(); src.buffer = buf; vol.gain.value = Math.min(1, .3 + p * .7); src.connect(vol).connect(audio.destination); src.start();
}
