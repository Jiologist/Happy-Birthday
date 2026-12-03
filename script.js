const phone = document.getElementById('phone');
const cake = document.getElementById('cake');
const hint = document.getElementById('hint');
const cv = document.getElementById('confetti'), cx = cv.getContext('2d');
function burst(){
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  cv.width = phone.clientWidth; cv.height = phone.clientHeight;
  const cols = ['#fff4d6','#4d0f3c','#f4d321','#ffffff','#7a2a62'];
  const ps = Array.from({length:90}, () => ({x:cv.width/2, y:cv.height*.6, vx:(Math.random()-.5)*14, vy:-Math.random()*16-4, s:4+Math.random()*5, c:cols[Math.random()*cols.length|0], r:Math.random()*6, vr:(Math.random()-.5)*.4}));
  let f = 0;
  (function tick(){
    cx.clearRect(0,0,cv.width,cv.height);
    ps.forEach(p => { p.vy+=.45; p.x+=p.vx; p.y+=p.vy; p.vx*=.99; p.r+=p.vr; cx.save(); cx.translate(p.x,p.y); cx.rotate(p.r); cx.fillStyle=p.c; cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); cx.restore(); });
    if (++f < 140) requestAnimationFrame(tick); else cx.clearRect(0,0,cv.width,cv.height);
  })();
}
let ac, muted = false;
function actx(){ if(!ac) ac = new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume(); return ac; }
function tone(f,t0,d,type='triangle',v=.16){
  const a=actx(), o=a.createOscillator(), g=a.createGain(), t=a.currentTime+t0;
  o.type=type; o.frequency.value=f;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.01); g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t+d+.05);
}
function noise(t0,d,f0,f1,v){
  const a=actx(), n=Math.floor(a.sampleRate*d), b=a.createBuffer(1,n,a.sampleRate), dt=b.getChannelData(0);
  for(let i=0;i<n;i++) dt[i]=Math.random()*2-1;
  const s=a.createBufferSource(); s.buffer=b;
  const fl=a.createBiquadFilter(); fl.type='bandpass'; fl.Q.value=1.2;
  const t=a.currentTime+t0;
  fl.frequency.setValueAtTime(f0,t); fl.frequency.exponentialRampToValueAtTime(f1,t+d);
  const g=a.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d);
  s.connect(fl).connect(g).connect(a.destination); s.start(t);
}
function sfx(name){
  if(muted) return;
  try{
    if(name==='open'){
      noise(0,.18,3000,800,.5);
      [523,659,784,1047,1319].forEach((f,i)=>tone(f,.12+i*.09,.35));
    } else if(name==='out'){
      noise(0,.55,1400,250,.6);
      [1568,2093,2637].forEach((f,i)=>tone(f,.5+i*.08,.3,'sine',.08));
    } else if(name==='relight'){
      tone(880,0,.12,'sine',.12); tone(1320,.07,.18,'sine',.1);
    }
  }catch(e){}
}
let tunes = [];
const song = [[392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
              [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
              [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,1],
              [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]];
function stopTune(){ tunes.forEach(o => { try{ o.stop(); }catch(e){} }); tunes = []; }
function playTune(delay=0){
  if(muted) return;
  try{
    stopTune();
    const a=actx(), beat=.45; let t=a.currentTime+delay;
    song.forEach(([f,b]) => {
      const o=a.createOscillator(), g=a.createGain(), d=Math.min(b*beat*1.4,1.1);
      o.type='triangle'; o.frequency.value=f;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.18,t+.015); g.gain.exponentialRampToValueAtTime(.001,t+d);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t+d+.05);
      tunes.push(o); t += b*beat;
    });
  }catch(e){}
}
document.getElementById('replay').addEventListener('click', () => playTune(0));
const muteBtn = document.getElementById('mute');
muteBtn.addEventListener('click', () => {
  muted = !muted; if (muted) stopTune();
  muteBtn.textContent = muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
});
document.getElementById('intro').addEventListener('click', () => { phone.classList.add('open'); burst(); sfx('open'); playTune(1.1); });
function blow(){
  cake.classList.toggle('out');
  if (cake.classList.contains('out')) { burst(); sfx('out'); } else sfx('relight');
  hint.textContent = cake.classList.contains('out')
    ? 'Hope it comes true. Tap again to relight.'
    : 'Tap the cake to blow out the candles';
}
cake.addEventListener('click', blow);
cake.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){ e.preventDefault(); blow(); } });
