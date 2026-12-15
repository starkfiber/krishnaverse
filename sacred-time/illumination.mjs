// Four chapter plates. The horizon and engraved borders belong to the same
// landscape. Repeated petals, tiles, jasmine and grains are drawn in place.
const names = [
  ['Satya. A pink lotus opens on a still pond before dawn.', 'சத்திய யுகம். விடியுமுன் அமைதியான குளத்தில் மலரும் இளஞ்சிவப்புத் தாமரை.'],
  ['Tretā. Rice falls from a long ladle into the offering fire.', 'திரேதா யுகம். நீண்ட கரண்டியிலிருந்து வேள்வித் தீயில் விழும் அரிசி.'],
  ['Dvāpara. A temple bell hangs above jasmine and a glowing oil lamp.', 'துவாபர யுகம். மல்லிகை மலர்களுக்கும் ஒளிரும் அகல் விளக்குக்கும் மேலே தொங்கும் கோயில் மணி.'],
  ['Kali. A grandmother and child sing together by a lighted window.', 'கலி யுகம். விளக்கொளி நிறைந்த சன்னலோரம் சேர்ந்து பாடும் பாட்டியும் குழந்தையும்.'],
]
const repeat = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
const mirror = shape => shape + '<g transform="translate(640 0) scale(-1 1)">'+shape+'</g>'
const gold = '#ffe0a0'
const wash = (id, stops, horizontal=false) =>
  `<linearGradient id="${id}" x2="${horizontal?'100%':'0%'}" y2="${horizontal?'0%':'100%'}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`

function atmosphere(age){
  const tint=['#56cec5','#e3924e','#866acb','#476aca'][age]
  const sky=['#468598','#875262','#4a477c','#344373'][age]
  return `<defs>
    ${wash('sky',['#040b20','#122946',sky])}
    ${wash('brass',['#60402e','#a46938','#fde090','#ffedb3','#ba7436','#8e512b','#e9a155','#483128'],true)}
    ${wash('lip',['#e8a34a','#ffebb2','#ffdb84','#cb7431','#8b4121'])}
    ${wash('petal',['#fff4d4','#ffcca9','#e58182','#93345a','#532e4c'])}
    ${wash('jade',['#7cc6b2','#2f8085','#123554'])}
    ${wash('water',['#265874','#0b2841','#061026'])}
    ${wash('flame',['#ff9063','#ff7133','#ffae35','#ffeaa3'])}
    ${wash('window',['#e7812b','#ffda75','#fff1a1','#f59b45'])}
    <radialGradient id="aura"><stop stop-color="${tint}" stop-opacity=".7"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient>
    <radialGradient id="light"><stop stop-color="#fff6b7" stop-opacity=".94"/><stop offset=".32" stop-color="#fdae41" stop-opacity=".47"/><stop offset="1" stop-color="#ec531d" stop-opacity="0"/></radialGradient>
    <linearGradient id="veil" x2="0" y2="1"><stop stop-color="${tint}" stop-opacity="0"/><stop offset=".7" stop-color="${tint}" stop-opacity=".14"/><stop offset="1" stop-color="#a8ddd7" stop-opacity=".4"/></linearGradient>
  </defs>
  <rect width="640" height="195" fill="url(#sky)"/>
  <ellipse cx="322" cy="117" rx="301" ry="145" fill="url(#aura)"/>
  <g class="kv-mist" fill="url(#veil)">
    <path d="M-25 -90H686V56C570 20 502 19 341 77S82 86 -25 17Z"/>
    <path d="M-25 -92H680V5C518 141 421 54 239 35S47 55 -25 71Z" opacity=".64"/>
  </g>
  <g fill="#fff2c2">
    ${repeat(82,i=>`<circle cx="${17+i*137%605}" cy="${13+i*(i+19)*13%88}" r="${i%9===0?1.3:i%3?.58:.9}" opacity="${.4+i%6/10}"/>`)}
    ${[[59,35],[145,56],[222,23],[397,50],[489,27],[571,60]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -6Q.4 -.6 4 0Q.5 .4 0 6Q-.5 .4 -4 0Q-.4 -.6 0 -6"/>`).join('')}
  </g>
  <path d="M0 104L41 87 65 90 107 71 149 91 189 84 229 102 274 97 362 98 452 71 493 92 557 66 620 96 640 99V195H0Z" fill="#112346" opacity=".54"/>
  <path d="M0 87Q52 80 126 104T258 107Q325 127 416 107T524 96Q580 72 640 88V195H0Z" fill="#102341"/>
  <path d="M0 105Q102 79 208 125H420Q506 110 550 112T640 97V195H0Z" fill="#091327"/>`
}

const flame = `<ellipse cx="0" cy="-32" rx="88" ry="89" fill="url(#light)"/>
  <g class="kv-heat">
    <path fill="url(#flame)" d="M0 0C-36 -3 -22 -32 -12 -39Q-14 -26 -9 -27C-16 -50 13 -63 4 -88C33 -61 11 -42 18 -35Q23 -40 22 -51C40 -19 21 -1 0 0Z"/>
    <path fill="#fff1a1" d="M1 0C-21 -4 -11 -26 -4 -32L-3 -21Q5 -33 4 -52Q23 -18 6 -2Z"/>
    <path fill="#fffde1" d="M0 0Q-11 -5 2 -26Q13 -8 0 0Z"/>
  </g>`

function lotus(){
  const side = `<path d="M117 136C146 109 223 105 266 127L208 131L268 136Q209 157 117 136Z" fill="url(#jade)" stroke="#8fb797" stroke-width=".8"/>
  <path d="M126 137Q160 134 201 132M172 120Q193 129 211 130M156 142L197 134" stroke="#a3e0bc" stroke-width=".65"/>
  <path d="M253 131Q219 125 186 113Q213 108 249 117Q218 101 193 83Q257 87 294 121Z" fill="url(#jade)" stroke="#e8cc80"/>
  <path d="M316 138C260 145 244 109 208 101C244 85 309 91 316 138Z" fill="url(#petal)" stroke="${gold}"/>
  <path d="M320 133Q267 122 254 60Q317 77 320 133Z" fill="url(#petal)" stroke="${gold}"/>
  <path d="M276 77Q291 101 310 120M226 102Q265 103 295 125" stroke="#ffe8c9" opacity=".65"/>`
  return `<ellipse cx="320" cy="92" rx="166" ry="105" fill="url(#light)" opacity=".65"/>
    <circle cx="320" cy="75" r="50" fill="#ffdc98" fill-opacity=".31" stroke="#ffefbb"/>
    <path d="M274 56A50 50 0 0 1 349 34A44 44 0 0 0 274 56" fill="#ffefba"/>
    <g stroke="#ffdfa2" opacity=".61">
      <circle cx="320" cy="75" r="57" stroke-width=".65"/>
      ${repeat(51,i=>`<path transform="rotate(${(i-25)*3.6} 320 75)" d="M320 15v-${i%5===0?10:3}"/>`)}
    </g>
    <path d="M0 119H640V195H0Z" fill="url(#water)"/>
    <g stroke="#7bc5cb" stroke-width=".75">${repeat(47,i=>`<path opacity="${.15+i%6/12}" d="M${i*101%638} ${122+i*17%62}h${11+i%5*9}"/>`)}</g>
    <ellipse cx="320" cy="145" rx="123" ry="32" fill="url(#light)" opacity=".48"/>
    <g stroke="#ffd596" stroke-width="1.15">${repeat(11,i=>`<path opacity="${1-i*.07}" d="M${267+3*i+i%4*8} ${135+i*4.4}h${98-6*i}"/>`)}</g>
    <g class="kv-rise">
      ${mirror(side)}
      <path d="M320 135C287 114 281 88 320 40C359 88 353 114 320 135Z" stroke="#fff1c8" stroke-width="1.7" fill="url(#petal)"/>
      ${mirror(`<path d="M320 136C272 132 279 95 252 79C298 78 314 100 320 136Z" fill="url(#petal)" stroke="#fff2cf"/>
      <path d="M320 136C284 146 255 128 237 118Q282 102 320 136Z" fill="url(#petal)" stroke="${gold}"/>
      <path d="M320 124Q302 95 320 51M274 91Q304 106 313 125" stroke="#ffedc5" stroke-width=".8"/>`)}
      <path d="M320 139Q283 124 320 86Q357 124 320 139Z" fill="url(#petal)" stroke="${gold}"/>
      <path d="M320 130V98" stroke="#ffeac4"/>
    </g>
    ${mirror(`<g stroke="#78a491" fill="#0a2633">
    <path d="M0 156Q38 135 44 72Q48 128 32 150Q76 137 112 94Q92 145 52 160Q81 156 102 158Q76 168 31 175L0 195Z"/>
    <path d="M19 173Q43 134 80 96" fill="none"/><path d="M80 97Q65 86 87 69Q96 91 80 97Z" fill="url(#petal)" stroke="${gold}"/>
    </g>`)}`
}

function offering(){
  const stalk = `<g stroke="#cfa36c" transform="translate(68 113) rotate(-18)">
    <path d="M-12 99Q23 12 0 -48M3 55Q-4 16 -30 4Q-17 40 3 55M5 32Q25 -3 42 -3Q30 20 5 32" fill="#38534e" stroke-width="1"/>
    ${repeat(9,i=>`<g transform="translate(${i*1.2} ${i*8-54})"><path d="M0 0Q-11 -3 -10 -14Q0 -9 0 0M0 -1Q10 -6 6 -18Q-2 -9 0 -1" stroke-width=".65" fill="#edc37e"/></g>`)}
  </g>`
  return `${mirror(stalk)}
    <path d="M0 170Q175 144 321 151T640 165V195H0" fill="#080f1d"/>
    <ellipse cx="326" cy="164" rx="201" ry="23" fill="url(#light)" opacity=".58"/>
    <g transform="translate(366 129)">
      <g stroke="#ffd388" stroke-width=".72" opacity=".66" fill="none">
        <path d="M-21 -11C-92 -59 -16 -75 -53 -105M21 -19C80 -60 32 -66 59 -98M26 -14C92 -44 52 -66 83 -75"/>
      </g>
      ${flame}
      <g fill="#ffde8a" class="kv-rise">${repeat(23,i=>`<circle cx="${(i%2?1:-1)*(16+i*17%46)}" cy="-${i*13%81+16}" r="${.6+i%4*.32}"/>`)}</g>
      <g stroke="#f5bb70" stroke-width=".95">
        <path d="M-100 37H100L85 27V20H-85V27Z" fill="#4c2731"/>
        <path d="M-69 -9H69L84 19H-84Z" fill="#a54530"/>
        <path d="M-71 -9Q0 -20 71 -9Q0 2 -71 -9Z" fill="#fff0ac"/>
        <path d="M-76 5H76M-80 12H80M-88 25H88M-89 31H90M-40 -4L-42 5M32 -4L33 5M-5 5L-7 12M55 5L57 12M-56 5L-58 12"/>
        <path d="M-76 -2H76V3H-76ZM-86 16H86V22H-86Z" fill="url(#lip)"/>
      </g>
    </g>
    <g transform="translate(185 143)">
      <ellipse rx="66" ry="11" fill="#5e382a" stroke="${gold}"/>
      <path d="M-60 -1Q-2 -42 60 -1Q-6 17 -60 -1" fill="#ecd5a7"/>
      <g fill="#fff3d8" stroke="#cc9557" stroke-width=".42">
        ${repeat(58,i=>`<ellipse transform="translate(${i*31%102-50} ${4-i%5*3-11*Math.sin(Math.PI*(i*31%102)/102)}) rotate(${i*31%120-60})" rx="5" ry="2"/>`)}
      </g>
      <path d="M-64 1Q0 23 64 1Q39 29 0 27Q-40 29 -64 1" fill="url(#brass)" stroke="${gold}"/>
      <path d="M-47 12Q0 28 47 12" stroke="#72472c"/>
    </g>
    <g transform="translate(22 3) rotate(13 266 58)">
      <path d="M100 52L113 46L130 52L232 54Q270 25 306 53Q282 80 231 60L130 58L113 64Z" fill="url(#brass)" stroke="${gold}" stroke-width="1.35"/>
      <path d="M109 55H231M238 54Q273 63 301 54" stroke="#ffeabb"/>
      <path d="M239 52Q264 29 302 53Q264 59 239 52" fill="#f6d6a5"/>
      ${repeat(16,i=>`<ellipse cx="${244+3.4*i}" cy="${52-9*Math.sin(i*.21)+i%3*2}" rx="4" ry="1.72" fill="#fff7df"/>`)}
    </g>
    <g fill="#fff6db" class="kv-rice">${repeat(8,i=>`<ellipse transform="translate(${328+i*4} ${68+i*5.8}) rotate(${i*38})" rx="3.7" ry="1.6"/>`)}</g>`
}

function temple(){
  const pillar=`<g fill="#081225" stroke="#af895b" stroke-width=".85">
    <path d="M0 0H320Q177 9 140 52L105 54V134H124V147H0Z"/>
    <path d="M47 55H114V63H47ZM41 35H126V43H41ZM55 123H113V132H55ZM50 134H119V140H50Z" fill="#4a3941"/>
    <path d="M63 66V117M70 66V117M94 66V117M101 66V117M112 32Q169 18 177 0M187 0Q150 40 121 44"/>
    <path d="M82 72L90 90 82 108 74 90Z" fill="#af895b"/>
  </g>`
  return `${mirror(pillar)}
    <path d="M0 140H640V195H0Z" fill="#121833"/>
    <path d="M0 142H640M0 153H640M0 172H640" stroke="#917253"/>
    <ellipse cx="427" cy="143" rx="165" ry="56" fill="url(#light)" opacity=".7"/>
    <g transform="translate(253 0)">
      <g class="kv-bell">
        ${repeat(4,i=>`<ellipse cy="${i*9+1}" rx="${i%2?3:6}" ry="8" stroke="#eab779" stroke-width="3"/>`)}
        <circle cy="36" r="8" fill="url(#brass)" stroke="${gold}"/>
        <path d="M-55 109Q-38 94 -36 74Q-35 50 -11 45L-15 40H15L11 45Q35 50 36 74Q38 94 55 109Z" fill="url(#brass)" stroke="#ffdf94" stroke-width="1.5"/>
        <path d="M-59 106Q0 91 59 106L60 114H-60Z" fill="url(#lip)" stroke="${gold}"/>
        <ellipse cy="115" rx="60" ry="10" fill="#362233" stroke="#ffda87" stroke-width="2.6"/>
        <ellipse cy="115" rx="52" ry="6" stroke="#996142"/>
        <path d="M-3 107H3L5 119Q17 131 0 136Q-17 131 -5 119Z" fill="url(#brass)" stroke="#fdda8c"/>
        <g stroke="#76451f" stroke-width="1.15">
          <path d="M-27 55Q0 48 27 55M-32 62Q0 55 32 62M-38 85Q0 78 38 85M-40 90Q0 83 40 90"/>
          ${repeat(7,i=>`<path transform="translate(${(i-3)*10} ${65+Math.abs(i-3)})" d="M0 -4Q-10 5 0 12Q10 5 0 -4Z" fill="#fee297" fill-opacity=".32"/>`)}
        </g>
        <path d="M-34 86Q-32 54 -16 52M-41 99Q0 91 41 99" stroke="#fff1bb"/>
      </g>
    </g>
    <g transform="translate(414 126)">
      <path d="M-34 23Q-3 20 -6 -8H6Q4 20 34 23L37 27H-37Z" fill="url(#brass)" stroke="${gold}"/>
      <ellipse cy="9" rx="12" ry="4" fill="url(#lip)" stroke="${gold}"/>
      <path d="M-50 -25Q-7 -12 46 -27Q41 -2 0 -3Q-40 -3 -50 -25Z" fill="url(#brass)" stroke="${gold}"/>
      <path d="M-51 -25Q-4 -35 46 -27Q-2 -7 -51 -25Z" fill="#63322b" stroke="#ffda93"/>
      <g transform="translate(27 -25) scale(.55 .72)">${flame}</g>
    </g>
    ${[[164,154],[188,164],[228,175],[328,150],[340,158],[372,165],[486,157],[512,170]].map(([x,y])=>
      `<g transform="translate(${x} ${y}) rotate(${x%60})">
        <path d="M-23 -3Q-8 -8 2 1Q-10 6 -23 -3" fill="#66988a"/>
        ${repeat(6,i=>`<ellipse transform="rotate(${i*60})" cy="-5" rx="2.8" ry="5" fill="#fff3df" stroke="#ffdfac" stroke-width=".4"/>`)}
        <circle r="2.4" fill="#e9ae5b"/>
      </g>`).join('')}`
}

function home(){
  return `<circle cx="190" cy="61" r="64" fill="url(#aura)"/>
    <path transform="translate(34 -6) scale(.9)" d="M194 27A27 27 0 1 0 217 68A29 29 0 0 1 194 27" fill="#fff0b6"/>
    <path d="M0 161L95 136L206 155L310 132L445 139L640 117V195H0Z" fill="#060f20"/>
    <path d="M205 154V89L343 36L532 77V158Z" fill="#122137" stroke="#986d4b"/>
    <path d="M345 52L534 77V158L345 156Z" fill="#1b253a"/>
    <path d="M180 91L306 29L440 34L568 86L424 92L306 46L196 99Z" fill="#322336" stroke="#db9259" stroke-width="1.5"/>
    ${repeat(16,i=>`<path d="M${309+8*i} ${30+i/3}l${116+i} ${60-i/2}" stroke="#825047"/>`)}
    <path d="M187 96L306 38L425 86L559 81M262 84H351M207 149H529" stroke="#f19855"/>
    <path d="M218 153V111H261V153" fill="#091329" stroke="#83634a"/>
    <ellipse cx="338" cy="115" rx="144" ry="106" fill="url(#light)" opacity=".7" class="kv-glow"/>
    <path d="M275 151V83H395V151" fill="#381e28" stroke="#ffb85d" stroke-width="2"/>
    <path d="M281 149V89H389V149" fill="url(#window)"/>
    <path d="M281 90Q284 107 296 115Q289 127 294 149H281ZM389 90Q386 107 374 115Q382 127 377 149H389Z" fill="#e37539"/>
    <g fill="#442331">
      <circle cx="304" cy="107" r="7"/>
      <path d="M294 149Q296 134 310 127L313 121Q300 113 309 102Q317 93 328 101Q332 104 330 110L334 114L331 115Q331 124 324 123L322 128Q337 134 339 149Z"/>
      <path d="M343 149Q344 139 352 136L352 131Q345 132 345 127L342 125L345 122Q342 111 356 109Q372 110 367 125Q366 129 361 132V136Q371 139 374 149Z"/>
      <path d="M324 141Q336 137 352 138L353 142L327 147Z"/>
    </g>
    <path d="M304 110Q307 94 322 98M304 113Q313 101 322 100M305 148Q304 132 319 128Q318 139 329 148M315 118Q320 121 318 114" stroke="#dea462" stroke-width=".95"/>
    <path d="M266 152H405M205 159H524" stroke="#e8974b" stroke-width="3"/>
    <path d="M286 160H388L460 195H201Z" fill="url(#window)" opacity=".24"/>
    <g fill="none" stroke="#eece8f" stroke-width=".9" opacity=".8">
      ${repeat(3,i=>`<ellipse cx="${313+22*i}" cy="176" rx="23" ry="6"/>`)}
      <path d="M279 176Q335 155 391 176Q335 197 279 176Z"/>
    </g>
    <g fill="#081522" stroke="#456562" stroke-width=".8">
      <path d="M67 195Q92 142 56 93Q91 117 97 135Q107 62 50 16Q87 38 111 79Q125 58 156 52Q112 80 116 145Q120 177 144 195Z"/>
      ${repeat(11,i=>`<path transform="translate(${23+i*13} ${39+i*(i+8)%38}) rotate(${i*43%140-70})" d="M-45 -4Q-16 -31 9 -7Q29 -30 43 -1Q10 24 -45 -4Z"/>`)}
      <path d="M504 195Q513 152 582 128Q544 112 534 56Q565 60 587 121Q566 60 603 24Q617 70 597 121Q602 68 640 67V195Z"/>
    </g>
    <path d="M528 188L582 128M554 78L585 125M597 53L592 119" stroke="#52786c"/>
    <g class="kv-rise" fill="${gold}">${repeat(19,i=>`<circle cx="${i%2===0?125+i*6:428+i*7}" cy="${103+i*17%66}" r="${i%4===0?1.65:.85}"/>`)}</g>`
}

const motion = `<style>
  .kv-scene .kv-mist { animation:kv-scene-mist 5s ease-out both }
  .kv-scene .kv-rise { animation:kv-scene-rise 5s ease-out both }
  .kv-scene .kv-heat { animation:kv-scene-heat 5s ease-out both }
  .kv-scene .kv-glow { animation:kv-scene-glow 5s ease-out both }
  .kv-scene .kv-rice { animation:kv-scene-rice 5s ease-out both }
  .kv-scene .kv-bell { animation:kv-scene-bell 5s ease-out both }
  @keyframes kv-scene-mist { from {transform:translateX(-16px);opacity:.48} to {transform:none;opacity:1} }
  @keyframes kv-scene-rise { from {transform:translateY(5px)} to {transform:none} }
  @keyframes kv-scene-glow { from {opacity:.4} to {opacity:.7} }
  @keyframes kv-scene-rice { from {transform:translate(-4px,-5px)} to {transform:none} }
  @keyframes kv-scene-heat { 0% {transform:skewX(-4deg) scaleY(.93)} 40% {transform:skewX(3deg)} 75% {transform:skewX(-1deg)} 100% {transform:none} }
  @keyframes kv-scene-bell { 0% {transform:rotate(-4deg)} 30% {transform:rotate(2.7deg)} 65% {transform:rotate(-1.2deg)} 100% {transform:none} }
  .still .kv-scene * {animation:none}
  @media (prefers-reduced-motion:reduce){.kv-scene * {animation:none!important}}
</style>`

export function illumination(age,lang){
  if(!Number.isInteger(age)||age<0||age>3) return ''
  const draw = [lotus,offering,temple,home][age]
  const label=names[age][lang===1?1:0]
  const prefix='kv-art-'+age+'-'+(lang===1?1:0)+'-'
  const border=`<g fill="none" stroke="#fbe2ad" stroke-width=".78">
    <rect x="7" y="7" width="626" height="181" rx="10" opacity=".35"/>
    ${mirror(`<path d="M14 39V25Q25 25 25 14H58M14 156V170Q25 170 25 181H58"/>
      <path d="M21 21L36 16L30 22L21 21L22 30L16 36ZM21 174L36 179L30 173L21 174L22 165L16 159Z" fill="#f3c17a"/>
      <circle cx="15" cy="15" r="1.5" fill="#f3c17a"/><circle cx="15" cy="180" r="1.5" fill="#f3c17a"/>`)}
  </g>`
  const art = (atmosphere(age)+draw()+border).replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
  return `<svg xmlns="http://www.w3.org/2000/svg" class="kv-scene" role="img" aria-label="${label}" lang="${lang===1?'ta':'en'}" viewBox="0 0 640 195" style="display:block;width:100%;height:auto;aspect-ratio:640/195;overflow:hidden;border-radius:13px;margin:0 0 18px;fill:none;stroke:none;stroke-width:1;stroke-linejoin:round;stroke-linecap:round">
    <title>${label}</title>${motion}${art}
  </svg>`
}

// One static drawing for reduced motion and unavailable WebGL. Its only
// movement is the reader's own change to --dial. No timers or animations.
export function stillChakra(age,warm=false){
 if(!Number.isInteger(age)||age<0||age>3)return ''
 const amber=['#ffda8f','#ffa67d','#8eeaff','#d1afff'][age]
 const petal=`<path d="M-3 -21 C-10 -43 21 -56 0 -88 C32 -55 3 -29 -3 -21Z"
   stroke="#65dbff" stroke-width=".36" fill="#1570c5" fill-opacity=".16"/>
   <path d="M-3 -21 Q16 -51 0 -88 M-3 -21 C5 -41 27 -55 0 -88"
   stroke="#31bdff" stroke-width=".36" opacity=".84"/>`
 const flame=`<path d="M-10 -56 C-15 -73 -27 -67 -31 -77 Q-26 -58 0 -53Z" fill="url(#kv-c-metal)" stroke="#fff3ba" stroke-width=".4"/>
   <path d="M-11 -60 Q-12 -68 -25 -70 Q-16 -64 -11 -60Z" fill="#168fde"/>`
 const rib=`<path d="M-4 -14 Q-1 -33 -4 -51 L4 -51 Q1 -33 4 -14Z" fill="url(#kv-c-metal)"/>
   <path d="M0 -20 Q-8 -28 0 -46 Q8 -28 0 -20Z" stroke="#fff0b5" stroke-width="1.4" transform="rotate(22.5)"/>
   <path d="M0 -29 Q-10 -17 0 -8 Q10 -17 0 -29Z" fill="url(#kv-c-metal)" stroke="#ffda88" stroke-width=".5" transform="rotate(22.5)"/>`
 const rotate=(n,art)=>repeat(n,i=>`<g transform="rotate(${i*360/n})">${art}</g>`)
 const marks=[.20,.55,.80,.95]
 return `<svg aria-hidden="true" viewBox="-108 -104 216 208" style="display:block;width:100%;height:100%;stroke:none;fill:none;stroke-width:1">
 <defs>
  ${wash('kv-c-metal',['#7c3909','#fac476','#fff7cd','#e49432','#925714'],true)}
  <radialGradient id="kv-c-cool"><stop stop-color="#83ffff"/><stop offset=".5" stop-color="#0b73ac"/><stop offset="1" stop-color="#062244"/></radialGradient>
  <radialGradient id="kv-c-halo"><stop stop-color="#b5efff"/><stop offset=".25" stop-color="#1687ff" stop-opacity=".56"/><stop offset="1" stop-color="#001330" stop-opacity="0"/></radialGradient>
 </defs>
 <g transform="scale(1 .92)">
  <circle r="102" fill="url(#kv-c-halo)"/>
  <circle r="97" stroke="#dec07f" stroke-width=".4"/>
  <circle r="94" stroke="#ffe5a8" stroke-width="2" stroke-dasharray=".36 2.716" opacity=".64"/>
  <g style="transform:rotate(var(--dial,0deg))">
   <g opacity="${warm?.51:1}">${rotate(18,petal)}</g>
   <g transform="scale(${warm?1:.92})">
    ${rotate(16,flame)}${rotate(8,rib)}
    <circle r="54" stroke="url(#kv-c-metal)" stroke-width="11"/>
    <circle r="54" stroke="#092953" stroke-width="6"/>
    ${rotate(16,'<path d="M0 -58 L3 -54 L0 -50 L-3 -54Z" fill="#ffc260"/><circle cx="0" cy="-54" r="1.5" fill="#4ecbff"/>')}
    <circle r="11" fill="url(#kv-c-cool)" stroke="#ffdb8c" stroke-width="2"/>
    <circle r="4" fill="#fff9d8"/>
   </g>
   ${repeat(4-age,i=>`<path d="M-25 -84 Q-13 -88 0 -88" stroke="${i%2?'#ffd976':'#69e3ff'}" stroke-width="1.7" transform="rotate(${i*90})"/>`)}
   <circle r="2.4" cy="-94" fill="#fff9e2"/>
  </g>
  ${marks.map((m,i)=>`<g transform="translate(${94*Math.sin(2*Math.PI*m)} ${-94*Math.cos(2*Math.PI*m)})">
    <circle r="7" fill="${i===age?amber:'#06162d'}" stroke="#c2e6ff" stroke-width=".55"/>
    <text text-anchor="middle" y="2.6" fill="${i===age?'#10162d':'#fff8df'}" font-family="Georgia,serif" font-size="8">${['I','II','III','IV'][i]}</text>
   </g>`).join('')}
 </g></svg>`
}
