/* 모든 테스트가 같이 쓰는 엔진. 새 테스트를 만들 때 이 파일은 고치지 않습니다.
   필요한 것: 각 테스트 폴더의 data.js 에 META, STATS, QUESTIONS, RESULTS */
document.querySelector('main').innerHTML = `
  <section class="screen on" id="start">
    <div><h1>${META.titleHTML}</h1><p>${META.sub}</p></div>
    <div class="crew" id="crew" aria-hidden="true"></div>
    <button class="btn primary" id="go">${META.startButton}</button>
    <a class="home" href="/">테스트 목록</a>
  </section>
  <section class="screen" id="quiz">
    <div class="bar"><button id="back">이전</button><div class="track"><div class="fill" id="fill"></div></div><span class="count" id="count"></span></div>
    <div id="log" aria-live="polite"></div>
    <div id="choices"></div>
  </section>
  <section class="screen" id="loading"><div class="dots"><i></i><i></i><i></i></div>${META.loading}</section>
  <section class="screen" id="result"></section>`;
document.body.insertAdjacentHTML('beforeend', `
  <div id="modal"><img id="shot" alt="결과 이미지"><p>이미지를 꾹 눌러도 저장돼요</p>
    <button class="btn light" id="dl">저장하기</button><button class="btn" id="close" style="color:#fff">닫기</button></div>
  <div id="toast" role="status"></div>`);

const percent = ax => {
  let y=0, n=0; QUESTIONS.forEach((q,i)=>{ if(q.axis===ax){ const w=q.w||1; n+=w; y+=w*answers[i]; } });
  return Math.round(y/n*100);
};
const $ = s => document.querySelector(s);
let answers = [], current = null, shotURL = '', shotBlob = null, locked = false;
const show = id => document.querySelectorAll('.screen').forEach(s => { s.classList.toggle('on', s.id === id); s.scrollTop = 0; });
const baseURL = () => location.href.split(/[?#]/)[0];
const resultURL = () => baseURL() + '?r=' + RESULTS[current].id;

function bubble(html, mine){
  const d = document.createElement('div');
  d.className = 'msg pop' + (mine ? ' me' : '');
  d.innerHTML = mine ? '<div class="bubble">'+html+'</div>' : '<div class="av">'+mascot(META.hostFace)+'</div><div><div class="bubble">'+html+'</div></div>';
  $('#log').appendChild(d);
  $('#log').scrollTop = $('#log').scrollHeight;
}
function render(){
  const i = answers.length, q = QUESTIONS[i];
  $('#log').innerHTML = '';
  if(i){ const p = QUESTIONS[i-1]; bubble(p.text); bubble(answers[i-1] ? p.a : p.b, true); }
  bubble(q.text);
  $('#fill').style.width = i / QUESTIONS.length * 100 + '%';
  $('#count').textContent = (i+1) + '/' + QUESTIONS.length;
  const box = $('#choices'); box.innerHTML = '';
  const opts = [[1,q.a],[0,q.b]];
  if(i % 2) opts.reverse();           // 보기 순서를 번갈아 배치
  opts.forEach(([v,t]) => {
    const b = document.createElement('button'); b.textContent = t;
    b.onclick = () => pick(v); box.appendChild(b);
  });
}
function pick(v){
  if(locked) return; locked = true;
  answers.push(v);
  setTimeout(() => {
    locked = false;
    if(answers.length < QUESTIONS.length) return render();
    show('loading');
    setTimeout(() => showResult(score(), false), 1100);
  }, 120);
}
function score(){
  return STATS.map(([ax]) => {
    let yes = 0, total = 0;
    QUESTIONS.forEach((q,i) => { if(q.axis === ax){ const w = q.w || 1; total += w; yes += w * answers[i]; } });
    return yes * 2 > total ? '1' : '0';
  }).join('');
}

function showResult(key, shared){
  current = key; const r = RESULTS[key], good = RESULTS[r.good], bad = RESULTS[r.bad];
  if(!shared) history.replaceState(null, '', '?r=' + r.id);
  $('#result').innerHTML = `
    <div class="card" style="--c:${r.c}">
      <div class="lead">${shared ? META.leadFriend : META.leadMine}</div>
      <div class="face">${mascot(r.face)}</div><h2>${r.n}</h2><div class="tag">${r.tag}</div>
      <div class="box">${r.d}<ul>${r.l.map(x=>'<li>'+x+'</li>').join('')}</ul>${shared ? '' : '<div class="stats">'+STATS.map(([ax,nm])=>{const v=percent(ax);return `<div class="stat">${nm}<i style="--v:${v}%"></i><span>${v}%</span></div>`}).join('')+'</div>'}</div>
      <div class="match"><div>찰떡<b>${good.n}</b></div><div>상극<b>${bad.n}</b></div></div>
    </div>
    ${shared ? '<button class="btn primary" data-act="retry">나도 해보기</button>' : ''}
    <button class="btn ${shared?'light':'primary'}" data-act="share">공유하기</button>
    <div class="row"><button class="btn light" data-act="save">결과 이미지 저장하기</button><button class="btn light" data-act="copy">링크 복사</button></div>
    ${shared ? '' : '<button class="again" data-act="retry">다시 테스트하기</button>'}
    <a class="home" href="/">다른 테스트 하러 가기</a>`;
  show('result');
  shotURL = ''; shotBlob = null;
  makeImage();
}

/* ===== 저장용 이미지 1080x1350 (X 타임라인에 잘 보이는 4:5) ===== */
async function makeImage(){
  const key = current, r = RESULTS[key];
  try{ await Promise.race([Promise.all([
    document.fonts.load("100px 'Black Han Sans'", r.n + META.title),
    document.fonts.load("600 36px Pretendard", r.d + r.tag + r.l.join(''))
  ]), new Promise(ok => setTimeout(ok, 2500))]); }catch(e){}
  const face = new Image();
  face.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mascot(r.face));
  try{ await face.decode(); }catch(e){}
  if(key !== current) return;
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
  const g = cv.getContext('2d');
  const F = (w,s) => g.font = w+' '+s+"px Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
  const D = s => g.font = s+"px 'Black Han Sans', Pretendard, sans-serif";
  const rect = (x,y,w,h,rad,c) => { g.fillStyle=c; g.beginPath();
    g.moveTo(x+rad,y); g.arcTo(x+w,y,x+w,y+h,rad); g.arcTo(x+w,y+h,x,y+h,rad); g.arcTo(x,y+h,x,y,rad); g.arcTo(x,y,x+w,y,rad); g.fill(); };
  const text = (t,x,y,c) => { g.fillStyle=c||'#191c3a'; g.fillText(t,x,y); };
  g.fillStyle = r.c; g.fillRect(0,0,1080,1350);
  g.textAlign = 'center';
  F(700,38); text(META.leadMine,540,100);
  if(face.naturalWidth) g.drawImage(face,404,112,272,250);
  D(112); g.fillStyle='#191c3a'; g.fillText(r.n,540,475,960);
  F(700,42); text(r.tag,540,550);
  rect(70,610,940,540,40,'#fff');
  g.textAlign = 'left'; F(600,40);
  let line = '', y = 715;
  for(const word of r.d.split(' ')){
    const next = line ? line+' '+word : word;
    if(g.measureText(next).width > 840){ text(line,120,y); y += 66; line = word; } else line = next;
  }
  text(line,120,y); y += 100;
  for(const item of r.l){ text('✓',120,y,'#3b46f1'); text(item,170,y); y += 76; }
  g.textAlign = 'center';
  F(600,32); text('찰떡 ' + RESULTS[r.good].n + '   |   상극 ' + RESULTS[r.bad].n, 540, 1215);
  D(46); g.fillStyle='#191c3a'; g.fillText(META.title,540,1292,960);
  shotURL = cv.toDataURL('image/png');
  cv.toBlob(b => { if(key === current) shotBlob = b; });
}

function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800);
}
async function copyLink(){
  const url = resultURL();
  try{ await navigator.clipboard.writeText(url); toast('링크를 복사했어요'); }
  catch(e){
    const a = document.createElement('textarea'); a.value = url; document.body.appendChild(a); a.select();
    const ok = document.execCommand('copy'); a.remove();
    ok ? toast('링크를 복사했어요') : prompt('아래 링크를 복사하세요', url);
  }
}
async function share(){
  const r = RESULTS[current];
  const data = {title:META.title, text:META.shareText(r), url:resultURL()};
  if(navigator.share){
    try{ await navigator.share(data); return; }catch(e){ if(e.name === 'AbortError') return; }
  }
  copyLink();   // 공유창을 지원하지 않는 브라우저
}
function openSave(){
  if(!shotURL) return toast('이미지를 만드는 중이에요. 잠시 후 다시 눌러 주세요');
  $('#shot').src = shotURL; $('#modal').classList.add('on');
}
$('#dl').onclick = async () => {
  const name = META.slug + '-' + RESULTS[current].id + '.png';
  const file = shotBlob && window.File ? new File([shotBlob], name, {type:'image/png'}) : null;
  if(matchMedia('(pointer:coarse)').matches && file && navigator.canShare && navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file]}); return; }catch(e){ if(e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = shotURL; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
};
$('#close').onclick = () => $('#modal').classList.remove('on');
$('#go').onclick = () => { answers = []; show('quiz'); render(); };
$('#back').onclick = () => { if(locked) return; if(!answers.length) return show('start'); answers.pop(); render(); };
$('#result').onclick = e => {
  const act = e.target.dataset.act;
  if(act === 'save') openSave();
  if(act === 'share') share();
  if(act === 'copy') copyLink();
  if(act === 'retry'){ history.replaceState(null,'',location.pathname); answers = []; show('start'); }
};

$('#crew').innerHTML = Object.entries(RESULTS).map(([k,r])=>`<figure style="--c:${r.c}">${mascot(k)}</figure>`).join('');

$('#crew').innerHTML = Object.values(RESULTS).map(r=>`<figure style="--c:${r.c}">${mascot(r.face)}</figure>`).join('');

/* 공유 링크(?r=xxx)로 들어온 경우 */
const rid = new URLSearchParams(location.search).get('r');
const found = Object.keys(RESULTS).find(k => RESULTS[k].id === rid);
if(found) showResult(found, true);
