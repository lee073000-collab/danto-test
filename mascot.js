/* ===== 유형별 캐릭터 (말풍선 친구들) ===== */
const K = '#191c3a';
const P = (d,f='none',w=7) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C = (x,y,r,f=K,w=0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`;
const eyes = C(72,92,8)+C(128,92,8);
const FACES = {
  party: P('M60 94 Q72 78 84 94')+P('M116 94 Q128 78 140 94')+P('M74 112 Q100 150 126 112 Z','#ff6b8b')
         +P('M112 46 L146 6 L162 56 Z','#3b46f1')+C(146,7,8,'#d9fb5c',5),
  moon: P('M60 90 H84')+P('M116 90 H140')+C(76,94,5)+C(132,94,5)+P('M78 122 Q108 134 128 112')
         +P('M160 8 A24 24 0 1 0 184 44 A19 19 0 0 1 160 8 Z','#ffd23f',6),
  glasses: eyes+C(72,92,21,'none',6)+C(128,92,21,'none',6)+P('M93 90 H107')+P('M82 122 Q100 134 118 122')
         +P('M140 30 L178 18 L188 56 L150 68 Z','#fff',6)+P('M154 38 L170 33 M158 50 L174 45','none',5),
  heart: eyes+C(75,89,3,'#fff')+C(131,89,3,'#fff')+P('M84 120 Q100 132 116 120')
         +P('M166 56 C130 32 144 4 166 22 C188 4 202 32 166 56 Z','#ff6b8b',6),
  laugh: P('M60 82 L82 94 L60 104')+P('M140 82 L118 94 L140 104')+P('M72 114 H128 Q122 146 100 146 Q78 146 72 114 Z','#ff6b8b')
         +P('M44 100 Q22 120 38 128 Q54 126 44 100 Z','#7fd0ff',5)+P('M156 100 Q178 120 162 128 Q146 126 156 100 Z','#7fd0ff',5),
  huh: C(72,92,9)+C(128,92,9)+C(100,124,9,'none',6)
         +P('M158 14 Q154 0 170 2 Q188 6 172 22 L168 30','none',6)+C(167,46,5),
  target: P('M58 74 L86 82')+P('M142 74 L114 82')+eyes+P('M84 124 H118')
         +C(166,32,24,'#fff',6)+C(166,32,12,'#ff6b8b',5)+C(166,32,3),
  side: P('M58 88 H86')+P('M114 88 H142')+C(79,95,6)+C(135,95,6)+P('M86 124 Q100 118 114 124')
};
function mascot(face){
  return `<svg class="m" xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 200 184" width="600" height="552">`
   + P('M46 38 H154 Q180 38 180 66 V122 Q180 150 154 150 H92 L52 174 L58 150 H46 Q20 150 20 122 V66 Q20 38 46 38 Z','#fff')
   + `<ellipse cx="50" cy="116" rx="12" ry="7" fill="#ffb3c7"/><ellipse cx="150" cy="116" rx="12" ry="7" fill="#ffb3c7"/>`
   + (FACES[face] || FACES.side) + `</svg>`;
}
