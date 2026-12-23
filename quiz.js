/* 모든 테스트가 같이 쓰는 엔진. 새 테스트를 만들 때 이 파일은 고치지 않습니다.
   필요한 것: 각 테스트 폴더의 data.js 에 META, STATS, QUESTIONS, RESULTS */
document.querySelector('main').innerHTML = `
  <section class="screen on" id="start">
    <div><h1>${META.titleHTML}</h1><p>${META.sub}</p></div>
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
document.documentElement.style.setProperty('--accent', META.color);
/* 결과 8종 배경색 */
const PALETTE = ['#ffd9e2','#ffe2c4','#fff0a8','#dcf5bd','#c6f1e2','#cde8ff','#e3dbff','#f9d6f4'];
const tone = key => PALETTE[parseInt(key, 2)];
let answers = [], current = null, shotURL = '', shotBlob = null, locked = false;
const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.body.dataset.screen = id;   // 문제 푸는 중에는 광고·안내 숨김
  window.scrollTo(0, 0);
};
const detailHTML = r => {
  const m = typeof MORE !== 'undefined' && MORE[r.id];
  return m ? `<div class="box detail"><h3>자세히 보면</h3><p>${m[0]}</p><h3>이런 장면</h3><p class="scene">${m[1]}</p><h3>이건 좋음</h3><p>${m[2]}</p><h3>이건 조심</h3><p>${m[3]}</p></div>` : '';
};
const baseURL = () => location.href.split(/[?#]/)[0];
/* 영수증은 답 전체를 주소의 # 뒤에 담음 (# 뒤는 서버로 전송되지 않음) */
const resultURL = () => baseURL() + (META.receipt ? '#a=' + answers.join('') : '?r=' + RESULTS[current].id);
const won = n => n.toLocaleString('ko-KR') + '원';
const items = () => QUESTIONS.map((x,i) => answers[i] ? x.ia : x.ib);
const total = () => items().reduce((t,x) => t + x[2], 0);
const receiptHTML = (r, shared) => `
  <div class="card receipt" style="--c:${tone(current)}">
    <p class="rtitle">${META.title}</p>
    <p class="lead">${shared ? META.leadFriend : META.leadMine}</p>
    <ul>${items().map(([n,c,p]) => `<li><span>${n}</span><em>×${c}</em><b>${won(p)}</b></li>`).join('')}</ul>
    <div class="sum"><span>합계</span><b>${won(total())}</b></div>
    <h2>${r.n}</h2><p class="tag">${r.tag}</p><p class="note">${r.d}<br>* ${r.l[0]} *</p>
  </div>`;

function render(){
  const i = answers.length, q = QUESTIONS[i];
  $('#log').innerHTML = '<p class="q">' + q.text + '</p>';
  $('#fill').style.width = i / QUESTIONS.length * 100 + '%';
  $('#count').textContent = (i+1) + '/' + QUESTIONS.length;
  const box = $('#choices'); box.innerHTML = '';
  const opts = [[1,q.a],[0,q.b]];
  if(i % 2) opts.reverse();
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
  if(!shared) history.replaceState(null, '', resultURL());
  $('#result').innerHTML = (META.receipt ? receiptHTML(r, shared) : `
    <div class="card" style="--c:${tone(key)}">
      <div class="lead">${shared ? META.leadFriend : META.leadMine}</div>
      <h2>${r.n}</h2><div class="tag">${r.tag}</div>
      <div class="box">${r.d}<ul>${r.l.map(x=>'<li>'+x+'</li>').join('')}</ul>${shared ? '' : '<div class="stats">'+STATS.map(([ax,nm])=>{const v=percent(ax);return `<div class="stat">${nm}<i style="--v:${v}%"></i><span>${v}%</span></div>`}).join('')+'</div>'}</div>
      <div class="match"><div>찰떡<b>${good.n}</b></div><div>상극<b>${bad.n}</b></div></div>
    </div>`) + `
    ${shared ? '<button class="btn primary" data-act="retry">나도 해보기</button>' : ''}
    <button class="btn ${shared?'light':'primary'}" data-act="share">공유하기</button>
    <div class="row"><button class="btn light" data-act="save">결과 이미지 저장하기</button><button class="btn light" data-act="copy">링크 복사</button></div>
    ${shared ? '' : '<button class="again" data-act="retry">다시 테스트하기</button>'}
    ${detailHTML(r)}
    <a class="btn more" href="/">다른 테스트 더 하러 가기 👉</a>`;
  show('result');
  shotURL = ''; shotBlob = null;
  makeImage();
}

/* ===== 저장용 이미지 1080x1350 ===== */
async function makeImage(){
  const key = current, r = RESULTS[key];
  try{ await Promise.race([Promise.all([
    document.fonts.load("800 100px Pretendard", r.n + META.title),
    document.fonts.load("500 40px Pretendard", r.d + r.tag + r.l.join(''))
  ]), new Promise(ok => setTimeout(ok, 2500))]); }catch(e){}
  if(key !== current) return;
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
  const g = cv.getContext('2d');
  const F = (w,s) => g.font = w+' '+s+"px Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
  const text = (t,x,y,c,max) => { g.fillStyle=c||'#141414'; max ? g.fillText(t,x,y,max) : g.fillText(t,x,y); };
  g.fillStyle = '#fff'; g.fillRect(0,0,1080,1350);
  g.fillStyle = tone(key);
  if(META.receipt){ g.fillRect(0,0,1080,1350); g.fillStyle='#fff'; g.fillRect(50,40,980,1270); } else g.fillRect(0,0,1080,470);
  if(META.receipt){
    const dash = y => { g.setLineDash([10,8]); g.strokeStyle='#999'; g.lineWidth=2; g.beginPath(); g.moveTo(90,y); g.lineTo(990,y); g.stroke(); };
    g.textAlign='center'; F(800,56); text(META.title,540,110);
    F(500,30); text(META.leadMine,540,165,'#8a8a8e'); dash(205);
    let y = 260;
    for(const [n,c,p] of items()){
      F(500,30); g.textAlign='left'; text(n,90,y,'#141414',480); g.textAlign='right'; text('×'+c,700,y,'#8a8a8e'); text(won(p),990,y); y += 44;
    }
    dash(y-20); y += 50;
    F(800,48); g.textAlign='left'; text('합계',90,y); g.textAlign='right'; text(won(total()),990,y); dash(y+40);
    g.textAlign='center'; F(800,76); text(r.n,540,y+150,'#141414',900);
    F(500,38); text(r.tag,540,y+215,'#141414',900); F(500,30); text('* '+r.l[0]+' *',540,y+280,'#8a8a8e');
  } else {
  F(500,40); text(META.leadMine,90,170,'#444');
  F(800,112); text(r.n,90,310,'#141414',900);
  F(500,46); text(r.tag,90,400,'#141414',900);
  
  F(500,42);
  let line = '', y = 580;
  for(const word of r.d.split(' ')){
    const next = line ? line+' '+word : word;
    if(g.measureText(next).width > 900){ text(line,90,y); y += 68; line = word; } else line = next;
  }
  text(line,90,y); y += 110;
  for(const item of r.l){ text('· ' + item,90,y); y += 74; }
  F(500,34); text('찰떡 ' + RESULTS[r.good].n + '   상극 ' + RESULTS[r.bad].n, 90, 1170, '#8a8a8e', 900);
  F(800,40); text(META.title,90,1250,META.color,900);
  }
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

/* 공유 링크(?r=xxx)로 들어온 경우 */
const rid = new URLSearchParams(location.search).get('r');
const found = Object.keys(RESULTS).find(k => RESULTS[k].id === rid);
if(found && !META.receipt) showResult(found, true);
const bits = (location.hash.match(/^#a=([01]+)$/) || [])[1];
if(META.receipt && bits && bits.length === QUESTIONS.length){ answers = [...bits].map(Number); showResult(score(), true); }
