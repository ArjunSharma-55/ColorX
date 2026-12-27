const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const el=(tag,cls,text,fn)=>{const e=document.createElement(tag);e.className=cls||'';e.textContent=text||'';if(fn)e.onclick=fn;return e};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase();
function toHsl(h){const[r,g,b]=rgb(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let H=0;if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[H*60,d?d/(1-Math.abs(2*l-1))*100:0,l*100]}
function fromHsl(h,s,l){h=(h%360+360)%360;s/=100;l/=100;const f=n=>{const k=(n+h/30)%12;return 255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))};return hex([f(0),f(8),f(4)])}
const lum=h=>rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const ink=h=>ratio(h,'#000000')>ratio(h,'#FFFFFF')?'#000000':'#FFFFFF';
const fmt=h=>[h,`rgb(${rgb(h).join(', ')})`,`hsl(${toHsl(h).map((v,i)=>Math.round(v)+(i?'%':'')).join(', ')})`];
function toast(m){const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(t.t);t.t=setTimeout(()=>t.className='',1800)}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch{const a=el('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return toast('Copy failed')}toast('Copied '+(t.length>40?'to clipboard':t))}
function download(name,data){const a=el('a');a.href=data instanceof Blob?URL.createObjectURL(data):data;a.download=name;a.click();if(data instanceof Blob)setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function paint(box,cols){box.replaceChildren(...cols.map(c=>{const b=el('button','sw',c,()=>copy(c));b.style.background=c;b.style.color=ink(c);return b}))}
const valid=p=>p&&typeof p.name==='string'&&Array.isArray(p.colors)&&p.colors.every(c=>/^#[0-9a-f]{6}$/i.test(c));
let saved=[];try{saved=JSON.parse(localStorage.colorx||'[]').filter(valid)}catch{}
function persist(){try{localStorage.colorx=JSON.stringify(saved)}catch{toast('Browser storage is unavailable')}renderSaved()}
function save(colors,name='Palette '+(saved.length+1)){saved.unshift({name,colors:[...colors]});persist();toast('Saved')}
function similar(c){const d=Math.random()*40-20;return c.map(x=>{const[h,s,l]=toHsl(x);return fromHsl(h+d,s,l)})}
function card(p,i){const c=el('article','card'),s=el('div','strip');paint(s,p.colors);c.append(el('h3','',p.name),s,el('button','btn','Copy all',()=>copy(p.colors.join(', '))),el('button','btn','Preview',()=>{paint($('#mbody'),p.colors);$('#modal').showModal()}),el('button','btn','Similar',()=>{set(similar(p.colors));$('#generator').scrollIntoView()}));
if(i===undefined)c.append(el('button','btn','Save',()=>save(p.colors,p.name)));else c.append(el('button','btn','Rename',()=>{const n=prompt('New name',p.name);if(n?.trim()){p.name=n.trim();persist()}}),el('button','btn','Duplicate',()=>save(p.colors,p.name+' copy')),el('button','btn','Delete',()=>{saved.splice(i,1);persist()}));return c}
function renderSaved(){$('#list').replaceChildren(...(saved.length?saved.map(card):[el('p','','No saved palettes yet. Press Save in the generator.')]))}
[['Sunset Dreams','2D1B4E 8E3B7A F2476A FF8A2E FFD166'],['Ocean Depths','03192E 0D4658 14746F 56A3A6 CDEDF6'],['Midnight Bloom','171321 3D2352 8B5CF6 D98A9B FFE5EC'],['Desert Mirage','6B3E26 B5652B D99A5B F2CC8F F4F1DE'],['Electric Future','12002F 315CDB 00E5FF B8FF00 FF2BD6'],['Soft Pastels','FFD6E0 FFEFBA CDEAC0 BDE0FE D7C6F4'],['Forest Essence','1B3022 2F5233 3A8420 A3B86C EDE6C9'],['Vintage Film','3B2F2F 8A5A44 C08552 D9BF77 7A9E9F']].forEach(([name,c])=>$('#gallery').append(card({name,colors:c.split(' ').map(x=>'#'+x)})));
let pal=[],hist=[],at=-1,sel=0,drag;
function set(colors,locks=[]){pal=colors.map((c,i)=>({c,lock:!!locks[i]}));record();render()}
function record(){hist=hist.slice(0,at+1);hist.push(JSON.stringify(pal));at++;if(hist.length>100){hist.shift();at--}}
function gen(){const n=+$('#count').value,locked=pal.find(p=>p.lock),base=locked?toHsl(locked.c)[0]:Math.random()*360,step=[30,72,137.5,180][Math.random()*4|0];
pal=Array.from({length:Math.max(n,pal.filter(p=>p.lock).length)},(_,i)=>pal[i]?.lock?pal[i]:{c:fromHsl(base+step*i+Math.random()*12,55+Math.random()*35,22+i*62/(n-1)),lock:false});record();render()}
const colors=()=>pal.map(p=>p.c);
function render(){sel=Math.min(sel,pal.length-1);$('#pal').replaceChildren(...pal.map((p,i)=>{const d=el('div','col'+(i===sel?' sel':''));d.style.background=p.c;d.draggable=true;d.tabIndex=0;d.onfocus=d.onclick=()=>{sel=i;$$('.col').forEach((x,j)=>x.classList.toggle('sel',i===j))};d.ondragstart=e=>{drag=i;e.dataTransfer.setData('text',i)};d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();move(drag,i)};
fmt(p.c).forEach(v=>d.append(el('button','',v,()=>copy(v))));d.append(el('button','',p.lock?'Unlock':'Lock',()=>lock(i)),el('button','','Move',()=>move(i,(i+1)%pal.length)),el('button','','Complement',()=>{const[h,s,l]=toHsl(p.c);const j=(i+1)%pal.length;if(pal[j].lock)return toast('Unlock the next color first');pal[j].c=fromHsl(h+180,s,l);record();render()}));return d}));
paint($('#heroPal'),colors());const c=[...colors()].sort((a,b)=>lum(a)-lum(b)),v=$('#preview'),btn=v.querySelectorAll('button');v.style.background=c.at(-1);v.style.color=ink(c.at(-1));[c[0],c[1]].forEach((x,i)=>{btn[i].style.background=x;btn[i].style.color=ink(x)})}
function move(a,b){if(a===undefined)return;pal.splice(b,0,...pal.splice(a,1));sel=b;record();render()}
function lock(i){pal[i].lock=!pal[i].lock;record();render()}
function step(d){if(!hist[at+d])return;at+=d;pal=JSON.parse(hist[at]);render()}
$$('[data-gen]').forEach(b=>b.onclick=gen);$('#count').onchange=gen;$('#undo').onclick=()=>step(-1);$('#redo').onclick=()=>step(1);$('#save').onclick=()=>save(colors());
$('#json').onclick=()=>download('palette.json',new Blob([JSON.stringify({name:'COLORX palette',colors:colors()},null,2)],{type:'application/json'}));
$('#css').onclick=()=>download('palette.css',new Blob([`:root {\n${colors().map((c,i)=>`  --color-${i+1}: ${c};`).join('\n')}\n}\n`],{type:'text/css'}));
$('#png').onclick=()=>{const v=el('canvas');v.width=pal.length*240;v.height=600;const x=v.getContext('2d');x.font='bold 28px monospace';colors().forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*240,0,240,600);x.fillStyle=ink(c);x.fillText(c,i*240+50,560)});download('palette.png',v.toDataURL())};
$('#backup').onclick=()=>download('colorx-backup.json',new Blob([JSON.stringify(saved)],{type:'application/json'}));
$('#import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text()),list=(Array.isArray(d)?d:[d]).filter(valid);if(!list.length)throw 0;saved.push(...list);persist();toast('Imported '+list.length)}catch{toast('Not a valid palette file')}e.target.value=''};
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||$('#modal').open||e.target.matches('input,select,textarea,summary,a'))return;const k=e.key.toLowerCase();if(k===' '){if(e.target.matches('button'))return;e.preventDefault();gen()}else if(k==='c')copy(pal[sel].c);else if(k==='l')lock(sel);else if(k==='s')save(colors())});
renderSaved();gen();
