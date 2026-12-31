// Ilustrações vetoriais compartilhadas. Cada cena tem seus próprios gradientes.
const repetir = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
const degradado = (id,...tons) => `<linearGradient id="${id}" x2="0" y2="1">${tons.map((cor,i)=>`<stop offset="${i/(tons.length-1)}" stop-color="${cor}"/>`).join('')}</linearGradient>`;
const ramo=(x,y,r,s,a,b)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
 <path d="M0 0Q3-36-9-83" stroke="${a}" stroke-width="2" fill="none"/>
 ${repetir(7,i=>`<g transform="translate(${1-i*i/5} ${-i*10-4}) scale(${(i%2?1:-1)*(1-i*.075)} ${1-i*.07})">
 <path fill="${a}" d="M0 0Q-5-23 35-34Q28 0 0 0"/><path fill="${b}" d="M0 0Q17-7 35-34Q20-15 0 0"/></g>`)}
 <path fill="${a}" d="M-8-68q-20-11-7-36 17 22 7 36"/></g>`;
const flor=(x,y,s,cor)=>`<g transform="translate(${x} ${y}) scale(${s})">${repetir(6,i=>`<path transform="rotate(${60*i})" fill="${cor}" d="M0 1C-15-6-6-21 1-20S12-5 0 1"/>`)}<circle r="6" fill="#ffe987"/><circle r="3" fill="#ee823b"/></g>`;

export function orla(largura=400,altura=200,tonalidade=0) {
  const [a,b,c] = [['#174b48','#25675a','#79b865'],['#13334b','#19516a','#539da1'],['#281f50','#503467','#ae658a']][tonalidade];
  return `<g transform="translate(0 ${altura}) scale(${largura/400})">
   ${ramo(2,5,32,1.1,b,c)}${ramo(388,10,-24,1.3,b,c)}
   ${ramo(20,22,-8,1.36,a,b)}${ramo(378,23,17,1.28,a,b)}
   ${ramo(30,25,64,1.18,a,b)}${ramo(366,21,-65,1.2,a,b)}
   ${flor(41,-24,.57,'#f68b6c')}${flor(61,-10,.39,'#ffc762')}${flor(377,-34,.42,'#ffbc6d')}
  </g>`;
}

function tucano() {
  return `<g>
    <path d="M-16 30-50 104-26 87-12 48-25 97Q12 84 11 32" fill="#102739"/>
    <path d="M-42 86-48 98-29 85-25 74M-22 84-25 96-12 89-8 79" fill="#ef7956"/>
    <path d="M-7 48v12m14-11v11m-18 1q6-8 11 0m2 0q6-8 11 0" stroke="#96cdd0" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M-29 50Q-22-7-13-16Q-3-32 19-22Q34-11 25 9Q39 34 12 54Q-3 59-17 47" fill="#122f43"/>
    <path d="M-4-7Q2-24 25-15L22 6Q31 28 9 35Q5 17-1 11Z" fill="#fff0c6"/>
    <path d="M16-18C55-22 88-9 84 16Q77 10 73 11Q46 7 21 4Q14-4 16-18" fill="url(#bico)"/>
    <path d="M19-16Q62-17 75-1Q46-12 19-10" fill="#fff7b7"/>
    <path d="M20-1Q63 3 80 8" fill="none" stroke="#b94736" stroke-width="1.3"/>
    <path d="M69-8Q88 0 84 16L71 10Q66 0 69-8" fill="#202838"/>
    <path d="M-8 4C-21 8-24 35-35 50Q0 41 3 12Q1 2-8 4" fill="#245064"/>
    <path fill="#2e6476" d="M-30 45Q-16 14-7 11Q-16 34-30 45M-21 42Q-6 21-1 14Q1 28-21 42"/>
    <path fill="#afdfcb" opacity=".49" d="M-32 47Q-15 28-9 17Q-12 29-32 47M-19 42Q-4 27-3 18Q-4 31-19 42"/>
    <path fill="#fab460" d="M8 31Q23 28 25 15Q24 33 9 36"/>
    <path fill="none" stroke="#659497" stroke-width=".8" d="M-12-14Q-1-24 10-21M-16-5Q-12-16-5-17M-25 69l13-19M-19 80l8-22"/>
    <path d="M-23 39Q-11 29-7 14M-17 39Q-4 30-3 21" stroke="#387580" fill="none" stroke-width="2"/>
    <circle cx="6" cy="-9" r="8" fill="#ffa532"/><circle cx="6" cy="-9" r="6" fill="#57c6c6"/><g class="a-olho"><circle cx="6" cy="-9" r="4.5" fill="#081a27"/><circle cx="7" cy="-10" r="1.6" fill="white"/></g>
   </g>`;
}
export function encontro() {
  const ave=tucano();
  return `<svg aria-hidden="true" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice">
  <defs>${degradado('ceu-pix','#ec8776','#ffd397','#ffedb2')}${degradado('bico','#ffcb38','#ff902c','#ed5840')}</defs>
  <path fill="url(#ceu-pix)" d="M0 0h400v190H0z"/>
  <circle cx="200" cy="95" r="89" fill="#ffe6af" opacity=".42"/><circle cx="200" cy="95" r="69" fill="#fff2bd"/>
  <g stroke="#fff2c8" opacity=".48" stroke-linecap="round"><path d="M51 33h62m-28 5h41m123-13h68m-45 6h19M131 16h20m46 46h28" stroke-width="2"/><path d="M111 29h25m126-9h39m-55 60h28"/></g>
  <path fill="#d98776" d="M0 55Q51 13 131 93T263 84Q350 21 400 42V190H0Z"/>
  <path fill="#7b7472" d="M0 95Q74 62 162 113T285 101Q358 57 400 77V190H0Z"/>
  <path fill="#eb9e76" opacity=".58" d="M0 74Q15 47 40 44Q4 75 112 82L184 112L220 107Q273 93 330 63L400 81V102L288 137L31 112Z"/>
  <path fill="#36716a" d="M0 77Q95 166 145 138T250 139T400 92V190H0Z"/>
  <path fill="#4a9e89" d="M123 132Q163 125 209 129T281 130L238 157L144 150Z"/>
  <path fill="#fed285" d="M147 131h84l-44 5 21 1-46 3 28 2-10 2 36 13-17-10h29l-27-5 20-5-17-1 47-6" opacity=".85"/>
  <path d="M73 188Q61 148 139 166T265 175L385 156V190H66" fill="#114842"/>
  <path d="M19 125Q32 82 6 38Q36 83 26 128M370 101Q365 75 402 41Q376 73 376 100" fill="#173939"/>
  ${ramo(18,84,155,1.35,'#44705f','#84a56b')}${ramo(383,64,-143,1.29,'#44705f','#84a56b')}
  <path d="M-20 154 Q70 100 189 149T420 126L400 164Q295 207 180 157T0 187" fill="#472e35"/>
  <path d="M-10 151Q62 114 181 146M183 146Q286 192 405 133" stroke="#935145" stroke-width="5" fill="none"/>
  <path d="M410 186Q340 118 275 130L258 118L274 138Q343 128 399 210Z" fill="#51343a"/>
  <g transform="translate(104 73) rotate(4)">${ave}</g>
  <g transform="translate(285 82) scale(-.89 .89) rotate(3)">${ave}</g>
  <g class="a-coracao"><path fill="#e34544" d="M200 58Q174 41 186 32Q194 27 200 36Q208 27 215 33Q224 42 200 58"/><path d="M188 39q1-5 6-4" stroke="#ffa895" stroke-width="3" stroke-linecap="round" fill="none"/></g>
  <path d="M185 158Q197 177 160 190Q172 173 185 158M177 157Q142 150 139 183Q157 164 177 157M238 173Q196 151 199 193Q211 170 238 173" fill="#27634d"/>
  ${orla(400,189)}
  ${ramo(-6,-12,112,1.04,'#205650','#388766')}${ramo(411,-3,-118,1.04,'#205650','#388766')}
  ${flor(23,26,.66,'#ff7357')}${flor(377,22,.6,'#ffb541')}
  </svg>`;
}

export function beijaFlor() {
  return `<svg viewBox="0 0 300 195" aria-hidden="true">
    <defs>${degradado('selva','#2a787d','#578f79','#ffd28e')}${degradado('asa','#73ead2','#25838c','#15345a')}</defs>
    <path fill="url(#selva)" d="M0 0h300v195H0z"/>
    <circle cx="189" cy="85" r="81" opacity=".21" fill="#ffe49a"/><circle cx="189" cy="85" r="63" fill="#ffe3a4"/>
    <path fill="#448673" d="M0 120Q63 42 180 128L300 61V195H0Z"/>
    <path fill="#1e5d59" d="M0 140Q103 99 185 157Q231 132 300 82V195H0Z"/>
    <g class="j-voa">
    <path d="M210 101Q263 90 263 20Q237 55 199 78" fill="#157c77"/>
    <path d="M196 104Q229 115 261 154L217 131 240 161 188 110Z" fill="#122f4b"/>
    <path d="M151 83C152 47 177 64 187 78L224 118Q164 119 151 83" fill="#0e4d5c"/>
    <path d="M153 84Q166 115 201 115Q174 89 176 78" fill="#ff7357"/>
    <path d="M161 94Q180 109 191 97L212 116Q177 120 161 94" fill="#fcf7c6"/>
    <path d="M155 76Q167 59 182 81Q163 71 155 80" fill="#42d9bc"/>
    <path d="M158 80 100 111 157 86" fill="#132636"/>
    <circle cx="166" cy="78" r="4" fill="white"/><circle cx="166" cy="78" r="2.7" fill="#081524"/>
    <g class="j-asa"><path d="M181 89Q172 43 210 4Q226 63 190 101" fill="url(#asa)"/><path d="M187 82Q191 45 208 14M193 79Q210 52 210 23" stroke="#9ee2c0" fill="none" stroke-width="2"/></g></g>
    ${orla(300,195)}
    ${ramo(309,-21,-148,1.16,'#164744','#2f7961')}
    <path d="M60 210Q80 117 107 112" stroke-width="4" stroke="#66bd7a" fill="none"/>
    ${flor(89,121,1.2,'#ff8163')}${flor(128,164,.78,'#ffcb63')}${flor(68,158,.75,'#fb634f')}
    </svg>`;
}
