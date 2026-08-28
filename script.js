
/* =====================================================
   P5R-STYLE LOCAL MUSIC PLAYER — everything below runs
   locally: files are turned into blob URLs and fed to
   a Web Audio analyser for the visualizer.
===================================================== */

// ---------- helpers ----------
const $ = s => document.querySelector(s);
const pad2 = n => String(n).padStart(2,'0');
const clamp = (v,a,b) => Math.min(b, Math.max(a,v));
const fmt = s => (!isFinite(s) || s == null) ? '--:--' : Math.floor(s/60)+':'+pad2(Math.floor(s%60));
function toast(html){
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = html;
  $('#toasts').appendChild(t);
  setTimeout(()=>{ t.classList.add('bye'); setTimeout(()=>t.remove(), 260); }, 2600);
}

// build every star polygon on the page
function starPts(spikes=12, r1=48, r2=20){
  const pts=[];
  for(let i=0;i<spikes*2;i++){
    const r = i%2 ? r2 : r1, a = Math.PI*i/spikes - Math.PI/2;
    pts.push((50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1));
  }
  return pts.join(' ');
}
document.querySelectorAll('polygon.star-fill').forEach(p => p.setAttribute('points', starPts()));

// jagged underline under "PLAYLIST"
(function(){
  const teeth=16, pts=[];
  for(let i=0;i<=teeth;i++) pts.push((i/teeth*100).toFixed(1)+'% '+(i%2?18:82)+'%');
  $('#zigbar').style.clipPath = `polygon(${pts.join(',')}, 100% 100%, 0% 100%)`;
})();

// ---------- state ----------
const state = { tracks:[], cursor:-1, current:-1, playing:false, shuffle:false, repeat:0, fails:0 };
const audio = new Audio(); audio.preload='metadata'; audio.volume=.8;
let lastVolume=.8;

// ---------- playlist building ----------
function parseName(filename){
  let base = filename.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();
  base = base.replace(/^\s*\d{1,3}\s*[.\-]\s*/,'');           // strip "01 - " prefixes
  if(base.includes(' - ')){
    const [artist, ...rest] = base.split(' - ');
    return { artist: artist.trim(), title: rest.join(' - ').trim() };
  }
  return { artist:'UNKNOWN ARTIST', title: base };
}

// duration preloader (one shared element, queued)
const metaAudio = new Audio(); metaAudio.preload='metadata';
const metaQ = [];
function pumpMeta(){
  if(!metaQ.length) return;
  const job = metaQ[0];
  const done = d => {
    metaAudio.onloadedmetadata = metaAudio.onerror = null;
    job.track.duration = d;
    job.el.querySelector('.t-dur').textContent = fmt(d);
    metaQ.shift(); pumpMeta();
  };
  metaAudio.onloadedmetadata = () => done(metaAudio.duration);
  metaAudio.onerror = () => done(null);
  metaAudio.src = job.track.url;
}

function addFiles(fileList){
  const files = [...fileList].filter(f =>
    f.type.startsWith('audio/') || /\.(mp3|wav|ogg|oga|flac|m4a|aac|opus|webm)$/i.test(f.name));
  if(!files.length){ toast('NO <em>AUDIO</em> FILES IN THAT DROP'); return; }
  const firstEver = state.tracks.length === 0;
  files.forEach(f => {
    const t = { url: URL.createObjectURL(f), ...parseName(f.name), duration:null };
    state.tracks.push(t);
    const li = buildItem(t, state.tracks.length-1);
    $('#plList').appendChild(li);
    metaQ.push({ track:t, el:li });
  });
  pumpMeta();
  refreshMeta();
  setCursor(firstEver ? 0 : state.tracks.length - files.length);
  toast(files.length + ' TRACK' + (files.length>1?'S':'') + ' <em>ADDED</em>');
  // auto-start the first batch (both click and drop count as user gestures)
  if(firstEver && state.current === -1) playIndex(0, true);
}

function buildItem(t, i){
  const li = document.createElement('li');
  li.className = 'track'; li.dataset.i = i;
  li.innerHTML =
    `<span class="t-num">${pad2(i+1)}</span>
     <span class="t-title"><span class="tt"></span></span>
     <span class="eq"><i></i><i></i><i></i></span>
     <span class="t-dur">--:--</span>`;
  li.querySelector('.tt').textContent = t.title;
  li.addEventListener('mouseenter', () => setCursor(i));
  li.addEventListener('click', () => {
    (i === state.current) ? (audio.currentTime=0, audio.play().catch(()=>{})) : playIndex(i, true);
  });
  return li;
}

function refreshMeta(){
  $('#plCount').textContent = state.tracks.length + ' TRACK' + (state.tracks.length===1?'':'S');
  $('#plEmpty').classList.toggle('hidden', state.tracks.length > 0);
}

// ---------- cursor + jittering selector (the P5 "magic") ----------
const selector = $('#selector');
const selRed = selector.querySelector('.sel-red'), selCyan = selector.querySelector('.sel-cyan');

function setCursor(i){
  state.cursor = clamp(i, -1, state.tracks.length-1);
  const items = document.querySelectorAll('.track');
  items.forEach(el => el.classList.toggle('cursor', +el.dataset.i === state.cursor));
  if(state.cursor < 0 || !items.length){ selector.style.display='none'; return; }
  const li = items[state.cursor];
  selector.style.display = 'block';
  selector.style.left   = (li.offsetLeft - 16) + 'px';
  selector.style.top    = (li.offsetTop  - 6)  + 'px';
  selector.style.width  = (li.offsetWidth + 36) + 'px';
  selector.style.height = (li.offsetHeight + 12) + 'px';
}

// random quad targets inside viewBox 100x50 (same geometry as the classic effect)
const CX=50, CY=25, HCP=24, VCP=7, W=CX-HCP, H=CY-VCP;
const rand4 = () => [
  Math.random()*W,        Math.random()*H,
  Math.random()*W+CX+HCP, Math.random()*H,
  Math.random()*W+CX+HCP, Math.random()*H+CY+VCP,
  Math.random()*W,        Math.random()*H+CY+VCP
];
const sel = { red:rand4(), cyan:rand4(), redT:rand4(), cyanT:rand4(), last:0 };
function jitter(t){
  if(t - sel.last > 115){ sel.redT = rand4(); sel.cyanT = rand4(); sel.last = t; }
  for(const k of ['red','cyan']){
    const c = sel[k], tgt = sel[k+'T'];
    for(let i=0;i<8;i++) c[i] += (tgt[i]-c[i]) * .16;
  }
  selRed.setAttribute('points',  sel.red.map(v=>v.toFixed(1)).join(','));
  selCyan.setAttribute('points', sel.cyan.map(v=>v.toFixed(1)).join(','));
}

// ---------- playback ----------
let actx=null, analyser=null, freq=null;
function ensureGraph(){
  if(actx) return;
  actx = new (window.AudioContext || window.webkitAudioContext)();
  const src = actx.createMediaElementSource(audio);
  analyser = actx.createAnalyser(); analyser.fftSize = 256;
  freq = new Uint8Array(analyser.frequencyBinCount);
  src.connect(analyser); analyser.connect(actx.destination);
}

function updatePlayBtn(){
  $('#btnPlay .ico-play').classList.toggle('hidden', state.playing);
  $('#btnPlay .ico-pause').classList.toggle('hidden', !state.playing);
}

function updateNowPlaying(t, i){
  $('#npIndex').textContent  = 'TRACK ' + pad2(i+1);
  $('#npTitle').textContent  = t.title;
  $('#npArtist').textContent = t.artist;
  document.title = t.title + ' — P5R PLAYER';
  if('mediaSession' in navigator){
    try{
      navigator.mediaSession.metadata = new MediaMetadata({
        title:t.title, artist:t.artist, album:'P5R LOCAL PLAYER'
      });
    }catch(e){}
  }
}

function playIndex(i, useWipe){
  if(!state.tracks.length){ toast('PLAYLIST IS <em>EMPTY</em> — ADD FILES FIRST'); return; }
  i = clamp(i, 0, state.tracks.length-1);
  const t = state.tracks[i];
  if(useWipe) startWipe(t.title, 'NOW PLAYING');
  state.current = i;
  ensureGraph(); if(actx && actx.state === 'suspended') actx.resume();
  audio.src = t.url;
  audio.play().catch(()=>{ /* autoplay blocked */ toast('PRESS <em>PLAY</em> TO START'); });
  updateNowPlaying(t, i);
  document.querySelectorAll('.track').forEach(el =>
    el.classList.toggle('playing', +el.dataset.i === i));
  setCursor(i);
}

function nextIndex(dir){
  const n = state.tracks.length;
  if(!n) return -1;
  if(state.shuffle && n > 1){
    let r; do{ r = Math.floor(Math.random()*n); } while(r === state.current);
    return r;
  }
  return (state.current + dir + n) % n;
}
const next = () => playIndex(nextIndex(1), true);
const prev = () => playIndex(nextIndex(-1), true);

function togglePlay(){
  if(!state.tracks.length){ toast('ADD SOME FILES FIRST'); return; }
  if(state.current < 0){ playIndex(Math.max(state.cursor,0), true); return; }
  ensureGraph(); if(actx && actx.state === 'suspended') actx.resume();
  audio.paused ? audio.play().catch(()=>{}) : audio.pause();
}

audio.addEventListener('play',  ()=>{ state.playing=true;  state.fails=0; updatePlayBtn(); });
audio.addEventListener('pause', ()=>{ state.playing=false; updatePlayBtn(); });
audio.addEventListener('loadedmetadata', ()=>{
  $('#tDur').textContent = fmt(audio.duration);
  if(state.current >= 0 && state.tracks[state.current] && state.tracks[state.current].duration == null){
    state.tracks[state.current].duration = audio.duration;
    const li = document.querySelector(`.track[data-i="${state.current}"] .t-dur`);
    if(li) li.textContent = fmt(audio.duration);
  }
});
audio.addEventListener('ended', ()=>{
  if(state.repeat === 2){ audio.currentTime = 0; audio.play(); return; }
  const last = state.current === state.tracks.length - 1;
  if(last && state.repeat === 0 && !state.shuffle){
    state.playing = false; updatePlayBtn();       // stop cleanly at end of list
    audio.currentTime = 0;
  } else next();
});
audio.addEventListener('error', ()=>{
  if(state.current < 0) return;
  toast('COULD NOT PLAY <em>THIS FILE</em>');
  if(++state.fails < state.tracks.length) setTimeout(next, 700);
});

// ---------- all-out attack wipe ----------
const wipe = $('#wipe');
let wipeTimers = [];
function startWipe(title, kicker){
  $('#wpTitle').textContent = title;
  $('#wpKicker').textContent = kicker;
  if(wipe.classList.contains('cover') && !wipe.classList.contains('leave')) return; // already mid-slam
  wipeTimers.forEach(clearTimeout); wipeTimers = [];
  wipe.style.visibility = 'visible';
  wipe.classList.remove('leave','boot');
  requestAnimationFrame(()=> wipe.classList.add('cover'));
  wipeTimers.push(setTimeout(()=> wipe.classList.add('leave'), 1000));
  wipeTimers.push(setTimeout(()=>{
    wipe.classList.remove('cover','leave'); wipe.style.visibility='hidden';
  }, 1420));
}
// boot slam on page load
window.addEventListener('load', ()=>{
  $('#wpKicker').textContent = 'TAKE YOUR TIME';
  $('#wpTitle').textContent  = 'MUSIC PLAYER';
  wipe.style.visibility='visible';
  wipe.classList.add('boot','cover');
  [setTimeout(()=>{
    wipe.classList.remove('boot');           // re-enable transitions
    requestAnimationFrame(()=> wipe.classList.add('leave'));
  }, 950),
   setTimeout(()=>{
    wipe.classList.remove('cover','leave'); wipe.style.visibility='hidden';
  }, 1400)];
});

// ---------- seek / volume (pointer drag) ----------
function barDrag(el, onPct){
  let down=false;
  const pct = e => { const r = el.getBoundingClientRect();
    return clamp((e.clientX - r.left)/r.width, 0, 1); };
  el.addEventListener('pointerdown', e => { down=true; el.setPointerCapture(e.pointerId); onPct(pct(e)); });
  el.addEventListener('pointermove', e => { if(down) onPct(pct(e)); });
  el.addEventListener('pointerup',   () => down=false);
  el.addEventListener('pointercancel',() => down=false);
}
barDrag($('#seek'), p => { if(audio.duration) audio.currentTime = p * audio.duration; });
barDrag($('#volBar'), p => { audio.volume = p; lastVolume = p || lastVolume; refreshVol(); });
function refreshVol(){
  $('#volFill').style.width = (audio.volume*100) + '%';
  $('#volBtn').style.opacity = audio.volume === 0 ? .4 : 1;
}
 $('#volBtn').addEventListener('click', ()=>{
  audio.volume = audio.volume === 0 ? (lastVolume || .8) : 0; refreshVol();
});
refreshVol();

// ---------- controls ----------
 $('#btnPlay').addEventListener('click', e => { togglePlay(); e.currentTarget.blur(); });
 $('#btnNext').addEventListener('click', e => { next(); e.currentTarget.blur(); });
 $('#btnPrev').addEventListener('click', e => { prev(); e.currentTarget.blur(); });
 $('#btnShuffle').addEventListener('click', e => {
  state.shuffle = !state.shuffle;
  e.currentTarget.classList.toggle('on', state.shuffle);
  toast('SHUFFLE <em>' + (state.shuffle ? 'ON' : 'OFF') + '</em>'); e.currentTarget.blur();
});
 $('#btnRepeat').addEventListener('click', e => {
  state.repeat = (state.repeat + 1) % 3;
  const b = e.currentTarget;
  b.classList.toggle('on',  state.repeat > 0);
  b.classList.toggle('one', state.repeat === 2);
  toast('REPEAT <em>' + ['OFF','ALL','ONE'][state.repeat] + '</em>'); b.blur();
});
 $('#btnAdd').addEventListener('click', () => $('#fileInput').click());
 $('#fileInput').addEventListener('change', e => { addFiles(e.target.files); e.target.value=''; });
 $('#btnClear').addEventListener('click', ()=>{
  if(!state.tracks.length) return;
  audio.pause(); audio.removeAttribute('src'); audio.load();
  state.tracks.forEach(t => URL.revokeObjectURL(t.url));
  state.tracks = []; state.cursor = state.current = -1; state.fails = 0;
  document.querySelectorAll('.track').forEach(el => el.remove());
  metaQ.length = 0;
  refreshMeta(); setCursor(-1);
  $('#npIndex').textContent='TRACK --'; $('#npTitle').textContent='TAKE YOUR TIME';
  $('#npArtist').textContent='DROP AUDIO FILES ANYWHERE TO BEGIN';
  $('#tCur').textContent = $('#tDur').textContent = '0:00';
  $('#seekFill').style.width='0%'; $('#seekHead').style.left='0%';
  document.title = 'MUSIC PLAYER — TAKE YOUR TIME';
  toast('PLAYLIST <em>CLEARED</em>');
});

// ---------- keyboard ----------
document.addEventListener('keydown', e => {
  switch(e.key){
    case 'ArrowUp':   e.preventDefault(); setCursor(state.cursor-1);
      document.querySelectorAll('.track')[state.cursor]?.scrollIntoView({block:'nearest'}); break;
    case 'ArrowDown': e.preventDefault(); setCursor(state.cursor+1);
      document.querySelectorAll('.track')[state.cursor]?.scrollIntoView({block:'nearest'}); break;
    case 'Enter':     if(state.cursor>=0) playIndex(state.cursor, true); break;
    case ' ':         e.preventDefault(); togglePlay(); break;
    case 'ArrowLeft': if(audio.duration) audio.currentTime = Math.max(0, audio.currentTime-5); break;
    case 'ArrowRight':if(audio.duration) audio.currentTime = Math.min(audio.duration, audio.currentTime+5); break;
  }
});

// ---------- drag & drop ----------
let dragDepth = 0;
window.addEventListener('dragenter', e => { e.preventDefault(); if(++dragDepth===1) $('#dropZone').classList.add('on'); });
window.addEventListener('dragover',  e => e.preventDefault());
window.addEventListener('dragleave', e => { e.preventDefault(); if(--dragDepth<=0){ dragDepth=0; $('#dropZone').classList.remove('on'); } });
window.addEventListener('drop', e => {
  e.preventDefault(); dragDepth=0; $('#dropZone').classList.remove('on');
  if(e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
});

// ---------- media session (OS media keys) ----------
if('mediaSession' in navigator){
  try{
    navigator.mediaSession.setActionHandler('play',  togglePlay);
    navigator.mediaSession.setActionHandler('pause', togglePlay);
    navigator.mediaSession.setActionHandler('nexttrack', next);
    navigator.mediaSession.setActionHandler('previoustrack', prev);
    navigator.mediaSession.setActionHandler('seekto', d => { if(d.seekTime!=null) audio.currentTime = d.seekTime; });
  }catch(e){}
}

// ---------- visualizer + master render loop ----------
const cv = $('#viz'), ctx = cv.getContext('2d');
let cssW=0, cssH=0;
function fitCanvas(){
  const r = cv.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  cssW = r.width; cssH = r.height;
  cv.width = Math.max(1, r.width*dpr); cv.height = Math.max(1, r.height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
new ResizeObserver(fitCanvas).observe(cv.parentElement);
fitCanvas();

// unit star for the canvas bass-star
const unitStar = (()=>{ const p=[]; for(let i=0;i<24;i++){
  const r = i%2 ? .21 : .5, a = Math.PI*i/12 - Math.PI/2;
  p.push([r*Math.cos(a), r*Math.sin(a)]); } return p; })();

let bassSmooth = 0;
function draw(t){
  requestAnimationFrame(draw);
  jitter(t);
  ctx.clearRect(0,0,cssW,cssH);

  // gather data
  const live = analyser && state.playing;
  let bass = 0;
  if(live){
    analyser.getByteFrequencyData(freq);
    for(let i=0;i<8;i++) bass += freq[i];
    bass = bass/(8*255);
  }
  bassSmooth += (bass - bassSmooth) * .2;

  // pulsing star behind the bars
  ctx.save();
  ctx.translate(cssW*.82, cssH*.5);
  ctx.rotate(t*.0005);
  ctx.scale(1 + bassSmooth*.55, 1 + bassSmooth*.55);
  ctx.beginPath();
  unitStar.forEach(([x,y],i)=> i ? ctx.lineTo(x*cssH,y*cssH) : ctx.moveTo(x*cssH,y*cssH));
  ctx.closePath();
  ctx.fillStyle = `rgba(255,255,255,${.05 + bassSmooth*.22})`;
  ctx.fill();
  ctx.restore();

  // bars : red pass, then cyan pass with screen blending → white intersections
  const N = clamp(Math.floor(cssW/16), 32, 72);
  const bw = cssW/N, skew = 6, gap = Math.max(2, bw*.22);
  const val = i => live
    ? freq[Math.floor(Math.pow(i/N,1.5)*(freq.length-2))]/255
    : .1 + .16*Math.abs(Math.sin(t*.0016 + i*.55));          // idle pulse
  const pass = (color, dx, dy) => {
    ctx.fillStyle = color;
    for(let i=0;i<N;i++){
      const v = val(i);
      const h = 3 + Math.pow(v,1.35)*(cssH*.92);
      const x = i*bw + dx;
      ctx.beginPath();
      ctx.moveTo(x+skew, cssH-dy-h);
      ctx.lineTo(x+bw-gap+skew, cssH-dy-h);
      ctx.lineTo(x+bw-gap, cssH);
      ctx.lineTo(x, cssH);
      ctx.closePath(); ctx.fill();
    }
  };
  pass('#ff0022', 0, 0);
  ctx.globalCompositeOperation = 'screen';
  pass('#1cfeff', 5, 3);
  ctx.globalCompositeOperation = 'source-over';

  // baseline
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(0, cssH-2, cssW, 2);

  // progress
  if(state.current >= 0 && audio.duration){
    const p = audio.currentTime/audio.duration;
    $('#seekFill').style.width = (p*100)+'%';
    $('#seekHead').style.left  = (p*100)+'%';
    $('#tCur').textContent = fmt(audio.currentTime);
  }
}
requestAnimationFrame(draw);

// keep selector glued on resize
window.addEventListener('resize', () => setCursor(state.cursor));
