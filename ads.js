/* 광고는 이 파일 한 곳에만 넣으면 모든 페이지에 적용됩니다.
   비워 두면 광고 자리가 아예 안 보이고, ID를 넣으면 자동으로 나타납니다. */
const ADS = {
  adfit: { 'ad-top': '', 'ad-bottom': '' },   // 애드핏 광고단위 ID (DAN-xxxx)
  width: 320, height: 50                        // 320x100이면 common.css 의 --ad-h 를 110px 로
};
(() => {
  let used = false;
  Object.entries(ADS.adfit).forEach(([slot, unit]) => {
    const el = document.getElementById(slot);
    if(!el || !unit) return;
    const ins = document.createElement('ins');
    ins.className = 'kakao_ad_area'; ins.style.display = 'none';
    ins.dataset.adUnit = unit; ins.dataset.adWidth = ADS.width; ins.dataset.adHeight = ADS.height;
    el.appendChild(ins); used = true;
  });
  if(used){
    const s = document.createElement('script'); s.async = true;
    s.src = '//t1.daumcdn.net/kas/static/ba.min.js'; document.body.appendChild(s);
  }
})();
/* 애드센스를 쓸 때는 구글이 주는 <script> 를 각 index.html 의 <head> 에 붙이고,
   최상위 폴더에 ads.txt 를 추가하세요. */
