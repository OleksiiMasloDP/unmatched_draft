import{Ct as e,I as t,P as n,Q as r,R as i,_ as a,b as o,g as s,q as c,wt as l,xt as u}from"./sync-Dus71M-3.js";import{R as d}from"./index-DG5Toxuu.js";import{C as f,E as p,S as m,T as h,_ as g,a as ee,b as te,c as ne,d as re,f as ie,g as ae,h as oe,i as se,l as ce,m as le,o as ue,p as _,r as v,s as y,u as b,v as de,w as x,x as S,y as C}from"./three.module-BCloYXMY.js";var fe={class:`tb-text`},pe=d({__name:`TitleBadge`,props:{text:{type:String,required:!0},rarity:{type:String,default:`common`}},setup(e){return(t,n)=>(i(),o(`span`,{class:u([`tb`,e.rarity])},[n[0]||=a(`span`,{class:`tb-gem`,"aria-hidden":`true`},null,-1),a(`span`,fe,l(e.text),1)],2))}},[[`__scopeId`,`data-v-b95d4b10`]]),w=(e,t,n,r,i)=>({id:e,rarity:t,label:{en:n,ua:r},card:n,hero:i}),T=[w(`savage`,`common`,`Savage`,`Дикун`,`Agent Venom`),w(`brooding`,`common`,`Brooding`,`Похмурий`,`Angel`),w(`hacker`,`common`,`Hacker`,`Хакер`,`Willow`),w(`hypnotist`,`common`,`Hypnotist`,`Гіпнотизер`,`Dr. Jill Trent`),w(`marksman`,`common`,`Marksman`,`Влучний стрілець`,`Winter Soldier`),w(`studentofwar`,`common`,`Student of War`,`Учень війни`,`Oda Nobunaga`),w(`slicktalker`,`common`,`Slick Talker`,`Красномовець`,`Annie Christmas`),w(`cunning`,`common`,`Cunning`,`Хитрун`,`Philippa`),w(`assistant`,`common`,`Helpful Assistant`,`Вірний помічник`,`Dr. Jill Trent`),w(`slymonkey`,`common`,`Sly Monkey`,`Хитра мавпа`,`Sun Wukong`),w(`clevergirl`,`common`,`Clever Girl`,`Розумниця`,`Raptors`),w(`fangirl`,`common`,`Fangirl`,`Фанатка`,`Ms. Marvel`),w(`righthand`,`common`,`Right-Hand Man`,`Права рука`,`Buffy`),w(`boxerson`,`common`,`Son of a Boxer`,`Син боксера`,`Daredevil`),w(`escort`,`common`,`Gruff Escort`,`Суворий конвоїр`,`Shredder`),w(`chaotician`,`rare`,`Chaotician`,`Хаотик`,`Dr. Sattler`),w(`undercover`,`rare`,`Undercover Agent`,`Таємний агент`,`George Washington`),w(`shapeshifter`,`rare`,`Shapeshifter`,`Перевертень`,`Loki`),w(`spellbreaker`,`rare`,`Spellbreaker`,`Руйнівник чар`,`Philippa`),w(`duelist`,`rare`,`Disciplined Duelist`,`Дисциплінований дуелянт`,`Geralt of Rivia`),w(`ace`,`rare`,`Ace Fighter`,`Бойовий ас`,`Dr. Jill Trent`),w(`hazard`,`rare`,`Walking Hazard`,`Ходяча небезпека`,`Deadman Danny`),w(`wallcrawler`,`rare`,`Wall Crawler`,`Стінолаз`,`Spider-Man`),w(`littledragon`,`rare`,`Little Dragon`,`Маленький дракон`,`Bruce Lee`),w(`disciple`,`rare`,`Steadfast Disciple`,`Непохитний учень`,`Doctor Strange`),w(`heroforhire`,`rare`,`Hero for Hire`,`Герой за наймом`,`Luke Cage`),w(`woundedbeast`,`rare`,`Wounded Beast`,`Поранений звір`,`Chupacabra`),w(`livingshadow`,`rare`,`Living Shadow`,`Жива тінь`,`Cloak & Dagger`),w(`panther`,`rare`,`Stalking Panther`,`Пантера на полюванні`,`Black Panther`),w(`nighttraveler`,`rare`,`Traveler of the Night`,`Мандрівник ночі`,`Chupacabra`),w(`humble`,`rare`,`Hard to Be Humble`,`Важко бути скромним`,`Muhammad Ali`),w(`sensational`,`rare`,`Sensational`,`Сенсаційний`,`She-Hulk`),w(`barracks`,`rare`,`Born in the Barracks`,`Народжений у казармі`,`Winter Soldier`),w(`ghost`,`rare`,`The Ghost`,`Привид`,`Hamlet`),w(`manxome`,`rare`,`Manxome Foe`,`Жахливий ворог`,`Alice`),w(`hatter`,`rare`,`Mad as a Hatter`,`Божевільний, як Капелюшник`,`Alice`),w(`dragondaughter`,`rare`,`Daughter of the Dragon`,`Донька дракона`,`Luke Cage`),w(`father`,`rare`,`Protective Father`,`Турботливий батько`,`Leonardo`),w(`strategist`,`epic`,`Master Strategist`,`Майстер-стратег`,`Bullseye`),w(`implacable`,`epic`,`Implacable`,`Невблаганний`,`Eredin`),w(`deathless`,`epic`,`Deathless`,`Безсмертний`,`Baba Yaga`),w(`lioncub`,`epic`,`Lion Cub of Cintra`,`Левеня Цинтри`,`Ciri`),w(`elderblood`,`epic`,`Child of the Elder Blood`,`Дитя Старшої Крові`,`Ciri`),w(`withoutfear`,`epic`,`Man Without Fear`,`Людина без страху`,`Daredevil`),w(`hellskitchen`,`epic`,`Devil of Hell's Kitchen`,`Диявол Пекельної кухні`,`Daredevil`),w(`kamartaj`,`epic`,`Master of Kamar-Taj`,`Майстер Камар-Таджа`,`Doctor Strange`),w(`assassin`,`epic`,`Mystic Assassin`,`Містичний убивця`,`Elektra`),w(`killerofdead`,`epic`,`Killer of the Dead`,`Убивця мерців`,`Angel`),w(`rogueslayer`,`epic`,`The Rogue Slayer`,`Винищувачка-бунтарка`,`Angel`),w(`guardian`,`epic`,`Primeval Guardian`,`Прадавній вартовий`,`Ancient Leshen`),w(`protector`,`epic`,`Lethal Protector`,`Смертоносний захисник`,`Agent Venom`),w(`powerman`,`epic`,`Power Man`,`Людина-сила`,`Luke Cage`),w(`leader`,`epic`,`Fearless Leader`,`Безстрашний лідер`,`Leonardo`),w(`wise`,`epic`,`Wise Beyond His Years`,`Мудрий не за віком`,`Leonardo`),w(`disguise`,`epic`,`Master of Disguise`,`Майстер перевтілення`,`Sherlock Holmes`),w(`hunt`,`epic`,`Master of the Hunt`,`Майстер полювання`,`Yennenga`),w(`foot`,`epic`,`Master of the Foot`,`Володар клану Фут`,`Shredder`),w(`programmed`,`epic`,`Programmed to Kill`,`Запрограмований убивати`,`Winter Soldier`),w(`calculating`,`epic`,`Fearsome and Calculating`,`Грізний і розважливий`,`Blackbeard`),w(`pureevil`,`epic`,`Pure Evil`,`Чисте зло`,`Dr. Jekyll & Mr. Hyde`),w(`foreverhyde`,`epic`,`Forever Hyde`,`Назавжди Гайд`,`Dr. Jekyll & Mr. Hyde`),w(`cursedsoul`,`epic`,`Cursed with a Soul`,`Проклятий душею`,`Angel`),w(`advisor`,`epic`,`Advisor to the King`,`Радник короля`,`Yennefer & Triss`),w(`worthy`,`epic`,`A Worthy Opponent`,`Гідний суперник`,`Tomoe Gozen`),w(`justice`,`epic`,`Lady Justice`,`Пані Справедливість`,`She-Hulk`),w(`mississippi`,`epic`,`Mississippi Queen`,`Королева Міссісіпі`,`Annie Christmas`),w(`arrogant`,`epic`,`Arrogant But Effective`,`Зухвалий, але дієвий`,`Bullseye`),w(`grendel`,`epic`,`The Equal of Grendel`,`Рівня Гренделю`,`Beowulf`),w(`mischief`,`legendary`,`God of Mischief`,`Бог пустощів`,`Loki`),w(`worldchampion`,`legendary`,`Champion of the World`,`Чемпіон світу`,`Muhammad Ali`),w(`greatest`,`legendary`,`The Greatest`,`Найвеличніший`,`Muhammad Ali`),w(`warking`,`legendary`,`The War-King`,`Король війни`,`Beowulf`),w(`bane`,`legendary`,`Bane of the Aen Elle`,`Погибель Аен Ель`,`Ciri`),w(`warlord`,`legendary`,`Warlord of Dimension X`,`Воєвода виміру Ікс`,`Krang`),w(`vengeance`,`legendary`,`Spirit of Vengeance`,`Дух помсти`,`Ghost Rider`),w(`omega`,`legendary`,`Omega-Level Threat`,`Загроза рівня Омега`,`She-Hulk`),w(`fairyqueen`,`legendary`,`Queen of the Fairies`,`Королева фей`,`Titania`),w(`lakelady`,`legendary`,`The Lady of the Lake`,`Володарка Озера`,`King Arthur`),w(`larger`,`legendary`,`Larger Than Life`,`Більший за життя`,`Bigfoot`),w(`wildhunt`,`legendary`,`Wild Hunt`,`Дике Полювання`,`Eredin`)],E=Object.fromEntries(T.map(e=>[e.id,e])),me=class extends S{constructor(){super();let e=new v;e.deleteAttribute(`uv`);let t=new _({side:1}),n=new _,r=new de(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new b(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new b(e,n);a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),this.add(a);let o=new b(e,n);o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),this.add(o);let s=new b(e,n);s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),this.add(s);let c=new b(e,n);c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),this.add(c);let l=new b(e,n);l.position.set(2.291,-.756,-2.621),l.rotation.set(0,-.286,0),l.scale.set(1.546,1.552,1.496),this.add(l);let u=new b(e,n);u.position.set(-2.193,-.369,-5.547),u.rotation.set(0,.516,0),u.scale.set(3.875,3.487,2.986),this.add(u);let d=new b(e,D(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let f=new b(e,D(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);let p=new b(e,D(17));p.position.set(14.904,12.198,-1.832),p.scale.set(.15,4.265,6.331),this.add(p);let m=new b(e,D(43));m.position.set(-.462,8.89,14.52),m.scale.set(4.38,5.441,.088),this.add(m);let h=new b(e,D(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let g=new b(e,D(100));g.position.set(0,20,0),g.scale.set(1,.1,1),this.add(g)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function D(e){let t=new re;return t.color.setScalar(e),t}var he=`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
const float PI = 3.14159265;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
float band(float r, float a, float b, float soft) {
  return smoothstep(a - soft, a, r) * (1.0 - smoothstep(b, b + soft, r));
}
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
const float RI = 0.76;
const float RO = 0.93;
`,ge=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,_e={fire:`
float fireN(float a, float r) {
  vec2 q = vec2(a * 3.0, r * 6.0 - uTime * 1.6);
  return fbm(q + fbm(q * 1.5 + uTime * 0.3));
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float n = mix(fireN(a + 2.0 * PI, r), fireN(a, r), smoothstep(-PI, -PI + 1.4, a));
  float edge = RO + n * 0.15 - 0.02;
  float m = smoothstep(RI - 0.03, RI, r) * (1.0 - smoothstep(edge - 0.06, edge, r));
  float heat = clamp((edge - r) / (edge - RI) * 1.1, 0.0, 1.0) * (0.6 + n * 0.8);
  vec3 col = mix(uC1, uC2, smoothstep(0.1, 0.5, heat));
  col = mix(col, uC3, smoothstep(0.55, 0.95, heat));
  gl_FragColor = vec4(col * m, m);
}`,plasma:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float t = uTime * 0.6;
  float v = sin(a * 4.0 + t * 2.0) + sin(r * 18.0 - t * 3.0) + sin((p.x + p.y) * 6.0 + t);
  vec3 col = 0.5 + 0.5 * cos(uC1 + v * 1.3 + t);
  col = mix(col, uC2, 0.35 * uC3.x);
  col = mix(col, vec3(1.0), pow(max(0.0, sin(v * 2.0)), 12.0) * 0.6);
  float m = band(r, RI, RO, 0.03);
  float glow = exp(-pow((r - RO) * 9.0, 2.0)) * 0.5;
  gl_FragColor = vec4(col * (m + glow), max(m, glow));
}`,lightning:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float mid = (RI + RO) * 0.5;
  vec3 col = uC1 * band(r, RI + 0.03, RO - 0.03, 0.02) * 0.6;
  float glow = 0.0;
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float tick = floor(uTime * 9.0 + fk * 3.7);
    float centre = hash(vec2(tick, fk)) * 2.0 * PI - PI;
    float da = abs(mod(a - centre + PI, 2.0 * PI) - PI);
    float win = 1.0 - smoothstep(0.5, 1.3, da);
    vec2 dir = vec2(cos(a), sin(a));
    float jag = (fbm(dir * 6.0 + vec2(tick * 1.3, fk * 7.0)) - 0.5) * 0.22 + (noise(dir * 30.0 + tick) - 0.5) * 0.04;
    float d = abs(r - mid - jag);
    glow += win * (0.006 / (d + 0.005));
  }
  float rails = exp(-pow((r - RI) * 90.0, 2.0)) + exp(-pow((r - RO) * 90.0, 2.0));
  col += uC2 * glow * 0.7 + uC3 * pow(glow, 2.0) * 0.08 + uC2 * rails * 0.5;
  float alpha = clamp(max(band(r, RI, RO, 0.02) * 0.85, glow * 0.25 + rails * 0.6), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}`,runes:`
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float line = 0.0;
  line += exp(-pow((r - 0.775) * 160.0, 2.0));
  line += exp(-pow((r - 0.8) * 220.0, 2.0)) * 0.7;
  line += exp(-pow((r - 0.905) * 220.0, 2.0)) * 0.7;
  line += exp(-pow((r - 0.93) * 160.0, 2.0));
  float n = 28.0;
  float spin = uTime * 0.12;
  float u = (a + spin) / (2.0 * PI) * n;
  float cell = floor(u);
  vec2 q = vec2(fract(u), (r - 0.815) / 0.075);
  float glyph = 0.0;
  if (q.y > 0.0 && q.y < 1.0) {
    for (int s = 0; s < 3; s++) {
      float fs = float(s);
      vec2 a1 = vec2(hash(vec2(cell, fs)), hash(vec2(fs, cell + 3.0))) * vec2(0.6, 0.8) + vec2(0.2, 0.1);
      vec2 b1 = vec2(hash(vec2(cell + 7.0, fs)), hash(vec2(fs + 5.0, cell))) * vec2(0.6, 0.8) + vec2(0.2, 0.1);
      float d = segment(q * vec2(1.0, 1.3), a1 * vec2(1.0, 1.3), b1 * vec2(1.0, 1.3));
      glyph = max(glyph, smoothstep(0.08, 0.02, d));
    }
  }
  float ticks = 0.0;
  float tu = (a - spin * 2.0) / (2.0 * PI) * 120.0;
  ticks = smoothstep(0.35, 0.1, abs(fract(tu) - 0.5) * 2.0 - 0.55) * band(r, 0.755, 0.77, 0.004);
  float pulse = 0.75 + 0.25 * sin(uTime * 2.0 + a * 2.0);
  float v = clamp(line + glyph * pulse + ticks, 0.0, 1.5);
  vec3 col = mix(uC1, uC2, v) * v + uC3 * glyph * 0.3;
  float halo = band(r, 0.76, 0.945, 0.02) * 0.25;
  col += uC1 * halo * 0.4;
  gl_FragColor = vec4(col, clamp(v + halo, 0.0, 1.0));
}`},O=Math.PI*2,k=.86,ve=e=>{let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},A=(e=.22,t=15909723)=>new _({color:t,metalness:1,roughness:e}),j=(e,t,n,r=0)=>{let i=new b(new x(e,t,24,160),n);return i.position.z=r,i},M=(e,t,n,r)=>{let i=new ce(e,t,n),a=new le;for(let e=0;e<n;e+=1)a.position.set(0,0,0),a.rotation.set(0,0,0),a.scale.set(1,1,1),r(a,e),a.updateMatrix(),i.setMatrixAt(e,a.matrix);return i},N=(e,t,n,r=0)=>{e.position.set(Math.cos(t)*n,Math.sin(t)*n,r)},P=(e,t,n)=>{let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=i.createImageData(e,t),o=new Float32Array(4096),s=ve(7);for(let e=0;e<o.length;e+=1)o[e]=s();let c=(e,t)=>o[(t%64+64)%64*64+(e%64+64)%64],l=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),l=c(n,r)+(c(n+1,r)-c(n,r))*o;return l+(c(n,r+1)+(c(n+1,r+1)-c(n,r+1))*o-l)*s},u=(e,t)=>{let n=0,r=.5;for(let i=0;i<5;i+=1)n+=r*l(e,t),e=e*2+5.3,t=t*2+1.7,r*=.5;return n};for(let r=0;r<t;r+=1)for(let i=0;i<e;i+=1){let[o,s,c]=n(i/e,r/t,u),l=(r*e+i)*4;a.data[l]=o,a.data[l+1]=s,a.data[l+2]=c,a.data[l+3]=255}i.putImageData(a,0,0);let d=new se(r);return d.colorSpace=te,d.wrapS=C,d.wrapT=C,d.anisotropy=4,d},F=(e,t)=>{let n=new _({color:t.color??11187391,metalness:t.metalness??1,roughness:t.roughness??.32}),r=new x(.058,.019,14,40);if(e.add(M(r,n,40,(e,t)=>{let n=t/40*O;N(e,n,k),e.rotation.set(0,0,n+Math.PI/2),e.rotateX(t%2?Math.PI/2:.25),e.scale.set(1.55,1,1)})),t.lock){let t=new b(new v(.15,.13,.05),A(.3,13214282));t.position.set(0,-.88,.05),e.add(t);let r=new b(new x(.045,.012,12,32,Math.PI),n);r.position.set(0,-.815,.05),e.add(r);let i=new b(new ue(.012,.012,.02,16),new _({color:1118481}));i.rotation.x=Math.PI/2,i.position.set(0,-.885,.077),e.add(i)}},ye={white:(e,t,n,r)=>{let i=242-r*26;return[i-t*175+n*8,i-3-t*172-n*40,i-6-t*165-n*140]},nero:(e,t,n,r)=>{let i=22+r*18,a=t*200;return[i+a+n*210,i+a+n*160,i+4+a+n*60]},malachite:(e,t,n,r,i,a)=>{let o=((Math.sin((a*6+e*9+i*3)*Math.PI*2)+1)/2)**1.6;return[8+o*40,70+o*150,50+o*90]},lapis:(e,t,n,r,i,a,o)=>{let s=+(o(i*400,a*60)>.72),c=.4+r*.6;return[20*c+s*210+t*40,40*c+s*170+t*50,140*c+s*60+t*60]}},be={chain:F,marble:(e,t)=>{let n=ye[t.palette||`white`],r=new ie({map:P(2048,192,(e,t,r)=>{let i=r(e*18,t*2.5),a=r(e*50+3,t*6+1),o=(1-Math.abs(Math.sin(e*34+t*3+i*10)))**5,s=(1-Math.abs(Math.sin(e*71-t*5+a*7+2)))**12,c=(1-Math.abs(Math.sin(e*11+i*7+1.3)))**60,l=r(e*8,t*1.5);return n(i,Math.min(1,o*.85+s*.6),c,l,e,t,r)}),roughness:.12,clearcoat:1,clearcoatRoughness:.05}),i=new b(new x(k,.095,48,240),r);i.scale.z=.8,e.add(i);let a=A(.16,t.trim??15909723);e.add(j(k-.098,.018,a,.015)),e.add(j(.958,.018,a,.015));let o=new f(1,12,10);e.add(M(o,a,64,(e,t)=>{N(e,t/64*O,.958,.035),e.scale.setScalar(.011)}))}},I=512,L=null,R=null,z=null,B=null,V=new Map,H=new Map,U=new Set,W=0,G=0,xe=performance.now(),Se=()=>{if(L)return!0;try{L=new p({alpha:!0,antialias:!0,premultipliedAlpha:!0})}catch{return L=null,!1}L.setSize(I,I,!1),L.setClearColor(0,0),L.toneMapping=4,L.toneMappingExposure=1.05,L.setScissorTest(!0),R=new oe(-1,1,1,-1,-5,5),R.position.z=2,z=new S,z.add(new b(new g(2,2)));let e=new ae(L);return B=e.fromScene(new me,.04).texture,e.dispose(),!0},K=e=>{if(Array.isArray(e))return new h(...e);let t=new ee(e||`#ffffff`);return new h(t.r,t.g,t.b)},Ce=e=>{if(!V.has(e.id)){let[t,n,r]=e.c||[];V.set(e.id,new m({vertexShader:ge,fragmentShader:he+_e[e.name],uniforms:{uTime:{value:0},uC1:{value:K(t)},uC2:{value:K(n)},uC3:{value:K(r)}},transparent:!0,toneMapped:!1}))}return V.get(e.id)},we=e=>{if(!H.has(e.id)){let t=new S;t.environment=B,t.environmentIntensity=1.1;let n=new y(16777215,1.6);t.add(n);let r=new ne;t.add(r);let i=be[e.name](r,e.params||{});H.set(e.id,{scene:t,key:n,update:i})}return H.get(e.id)},Te=(e,t)=>{let{canvas:n,kind:r,def:i}=e,a=Math.min(I,n.width);L.setViewport(0,0,a,a),L.setScissor(0,0,a,a),L.clear();let o=t+e.offset;if(r===`shader`){let e=Ce(i);e.uniforms.uTime.value=o,z.children[0].material=e,L.render(z,R)}else{let{scene:e,key:t,update:n}=we(i);n&&n(o);let r=o*.35;t.position.set(Math.cos(r)*2,Math.sin(r)*2,2.5),e.environmentRotation.set(.3*Math.sin(o*.2),o*.15,0),L.render(e,R)}let s=e.ctx;s.clearRect(0,0,n.width,n.height),s.drawImage(L.domElement,0,I-a,a,a,0,0,n.width,n.height)},q=()=>{W=U.size?requestAnimationFrame(q):0;let e=(performance.now()-xe)/1e3;G+=1;for(let t of U)!t.visible||!t.canvas.isConnected||G%t.every||Te(t,e)},J=null,Ee=e=>{if(typeof IntersectionObserver>`u`){e.visible=!0;return}J||=new IntersectionObserver(e=>{for(let t of e){let e=[...U].find(e=>e.canvas===t.target);e&&(e.visible=t.isIntersecting)}}),J.observe(e.canvas)},De=(e,t)=>{if(!t||!Se())return()=>{};let n={canvas:e,kind:t.kind,def:t,every:e.width>300?1:t.kind===`shader`?2:3,ctx:e.getContext(`2d`),offset:Math.random()*10,visible:!1};return U.add(n),Ee(n),W||=requestAnimationFrame(q),()=>{U.delete(n),J?.unobserve(e)}},Y=(e,t)=>({ua:e,en:t}),X=(e,t,n,r,i,a)=>({id:e,kind:`shader`,name:t,label:n,rarity:r,style:i,c:a}),Z=(e,t,n,r,i,a={},o={})=>({id:e,kind:`model`,name:t,label:n,rarity:r,style:i,params:a,...o}),Oe={fire:Y(`Вогонь`,`Fire`),energy:Y(`Енергія`,`Energy`),magic:Y(`Магія`,`Magic`),metal:Y(`Метал`,`Metal`),stone:Y(`Камінь`,`Stone`),nature:Y(`Природа`,`Nature`),jewel:Y(`Коштовності`,`Jewels`),game:Y(`Настолка`,`Tabletop`)},Q=[X(`fire`,`fire`,Y(`Полум'я`,`Flame`),`legendary`,`fire`,[`#730500`,`#ff5a00`,`#ffe673`]),X(`soulfire`,`fire`,Y(`Вогонь душ`,`Soulfire`),`legendary`,`fire`,[`#001a66`,`#1a8cff`,`#d9f7ff`]),X(`cursedfire`,`fire`,Y(`Проклятий вогонь`,`Cursed fire`),`epic`,`fire`,[`#062600`,`#3cd400`,`#e6ff9a`]),X(`voidfire`,`fire`,Y(`Полум'я безодні`,`Void flame`),`epic`,`fire`,[`#1a0033`,`#a01aff`,`#ffc2ff`]),X(`plasma`,`plasma`,Y(`Плазма`,`Plasma`),`epic`,`energy`,[[0,2.1,4.2],`#ffffff`,[0,0,0]]),X(`redlightning`,`lightning`,Y(`Червона блискавка`,`Red lightning`),`epic`,`energy`,[`#2a0505`,`#ff4d4d`,`#fff0f0`]),X(`runes`,`runes`,Y(`Коло рун`,`Rune circle`),`legendary`,`magic`,[`#ffb52e`,`#fff2c2`,`#ffcf66`]),X(`arcane`,`runes`,Y(`Таємне коло`,`Arcane circle`),`epic`,`magic`,[`#6a3bff`,`#d9ccff`,`#8a5cff`]),X(`frostrunes`,`runes`,Y(`Крижані руни`,`Frost runes`),`epic`,`magic`,[`#2bb8ff`,`#e6f9ff`,`#7fdcff`]),Z(`chain`,`chain`,Y(`Сталевий ланцюг`,`Steel chain`),`rare`,`metal`),Z(`goldchain`,`chain`,Y(`Золотий ланцюг`,`Gold chain`),`epic`,`metal`,{color:15909723,roughness:.22}),Z(`marble`,`marble`,Y(`Мармур`,`Marble`),`rare`,`stone`)],$=Object.fromEntries(Q.map(e=>[e.id,e])),ke=[`src`],Ae=d({__name:`RingFrame`,props:{ring:{type:String,required:!0},size:{type:Number,default:140},image:{type:String,required:!0}},setup(l){let u=l,d=r(null),f=()=>{},p=s(()=>{let e=Math.round(u.size*($[u.ring]?.avatar||.8));return{width:`${e}px`,height:`${e}px`}}),m=()=>{f();let e=d.value;if(!e)return;let t=Math.min(2,window.devicePixelRatio||1);e.width=Math.round(u.size*t),e.height=e.width,f=De(e,$[u.ring])};return t(m),c(()=>[u.ring,u.size],m),n(()=>f()),(t,n)=>(i(),o(`span`,{class:`rf`,style:e({width:`${l.size}px`,height:`${l.size}px`})},[a(`img`,{src:l.image,alt:``,class:`rf-img`,style:e(p.value)},null,12,ke),a(`canvas`,{ref_key:`canvas`,ref:d,class:`rf-canvas`},null,512)],4))}},[[`__scopeId`,`data-v-ee62ecbf`]]);export{E as a,Q as i,$ as n,T as o,Oe as r,pe as s,Ae as t};