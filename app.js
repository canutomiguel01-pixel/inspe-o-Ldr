{
const NS = 'http://www.w3.org/2000/svg';
const gF = document.getElementById('frascos'), gR = document.getElementById('rolos');
const lcd = document.getElementById('lcd'), val = document.getElementById('valor'), barra = document.getElementById('barra');
const leds = [1,2,3].map(i => document.getElementById('l' + i));
const comporta = document.getElementById('comporta'), raio = document.getElementById('raio');
for (let x = 14; x < 1000; x += 42) {
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', x); c.setAttribute('cy', 273); c.setAttribute('r', 7); c.setAttribute('fill', '#777');
  gR.appendChild(c);
}
const OK = 60, AL = 35, SEM = 90, XI = 500, XC = 770, VEL = 95;
const TIPOS = [
  { t: 0.78, cor: '#bfe3f2', op: 0.35 },
  { t: 0.47, cor: '#d9a35b', op: 0.65 },
  { t: 0.12, cor: '#4a2a14', op: 0.95 },
];
const ordem = [0, 1, 0, 2, 0, 1, 2];
let frascos = [], tSpawn = 0, k = 0, ok = 0, al = 0, rp = 0, menor = 100, tem = false, rodando = true, ult = null, abre = 0;

function novo() {
  const g = document.createElementNS(NS, 'g');
  const tp = TIPOS[ordem[k++ % ordem.length]];
  g.innerHTML =
    `<rect x="-24" y="-150" width="48" height="150" rx="10" fill="url(#vidro)" stroke="#6fa3b8" stroke-width="2.5"/>` +
    `<rect x="-21" y="-132" width="42" height="129" rx="7" fill="${tp.cor}" opacity="${tp.op}"/>` +
    `<rect x="-11" y="-172" width="22" height="24" rx="3" fill="#9ac4d6" stroke="#6fa3b8" stroke-width="2"/>` +
    `<rect class="tampa" x="-13" y="-180" width="26" height="10" rx="2" fill="#333"/>`;
  gF.appendChild(g);
  frascos.push({ g, x: -40, y: 262, t: tp.t, rej: false, caindo: false, fim: false });
}
function classifica(p) { return p >= OK ? 1 : p >= AL ? 2 : 3; }
function pad(s) { return (s + ' '.repeat(16)).slice(0, 16); }

function passo(dt) {
  tSpawn -= dt;
  if (tSpawn <= 0) { novo(); tSpawn = 2.5; }
  let pct = 100;
  for (const f of frascos) {
    if (!f.caindo) f.x += VEL * dt; else { f.y += 260 * dt; if (f.y > 418) f.fim = true; }
    const sob = Math.min(1, Math.max(0, 1.6 * (1 - Math.abs(f.x - XI) / 34)));
    if (sob > 0) pct -= sob * (100 - f.t * 100);
    if (f.rej && !f.caindo && Math.abs(f.x - XC) < 4) { f.caindo = true; abre = 0.9; }
    if (f.x > 960) f.fim = true;
    f.g.setAttribute('transform', `translate(${f.x},${f.y})`);
  }
  pct = Math.min(100, Math.max(0, Math.round(pct + (Math.random() * 2 - 1))));
  let s = 0;
  if (pct < SEM) { tem = true; if (pct < menor) menor = pct; s = classifica(pct); }
  else if (tem) {
    const saiu = frascos.filter(f => f.x > XI && !f.decidido && !f.caindo).sort((a, b) => a.x - b.x)[0];
    const r = classifica(menor);
    if (r === 1) ok++; else if (r === 2) al++; else rp++;
    if (saiu) {
      saiu.decidido = true;
      if (r === 3) saiu.rej = true;
      if (r === 2) saiu.g.querySelector('.tampa').setAttribute('fill', '#f4c20d');
      if (r === 1) saiu.g.querySelector('.tampa').setAttribute('fill', '#2e9e4f');
    }
    tem = false; menor = 100;
  }
  frascos = frascos.filter(f => { if (f.fim) f.g.remove(); return !f.fim; });
  abre = Math.max(0, abre - dt);
  comporta.setAttribute('height', abre > 0 ? 4 : 22);
  raio.setAttribute('opacity', (0.25 + 0.75 * pct / 100).toFixed(2));
  leds.forEach((l, i) => l.classList.toggle('on', s === i + 1));
  val.textContent = pct + '%';
  barra.style.width = pct + '%';
  const linha1 = 'Luz captada:' + String(pct).padStart(3, ' ') + '%';
  lcd.textContent = linha1 + '\n' + (s > 0 ? pad(s === 1 ? 'STATUS:APROVADO' : s === 2 ? 'STATUS:ALERTA' : 'STATUS:REPROVADO') : pad(`OK:${ok} AL:${al} RP:${rp}`));
}
function loop(t) {
  if (ult === null) ult = t;
  const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
  if (rodando) passo(dt);
  requestAnimationFrame(loop);
}
const play = document.getElementById('play');
play.addEventListener('click', () => { rodando = !rodando; play.textContent = rodando ? 'Pausar' : 'Continuar'; });
document.getElementById('zerar').addEventListener('click', () => { ok = 0; al = 0; rp = 0; });
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { rodando = false; play.textContent = 'Iniciar'; novo(); frascos[0].x = XI; passo(0); }
requestAnimationFrame(loop);

const btn = document.getElementById('copiar');
btn.addEventListener('click', async () => {
  const txt = document.getElementById('fonte').innerText;
  try { await navigator.clipboard.writeText(txt); btn.textContent = 'Copiado!'; }
  catch (e) { const r = document.createRange(); r.selectNodeContents(document.getElementById('fonte')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); btn.textContent = 'Selecionado'; }
  setTimeout(() => btn.textContent = 'Copiar', 1800);
});
}
