const $=id=>document.getElementById(id),el=(tag,txt)=>Object.assign(document.createElement(tag),{textContent:txt||''})
const paths={plus:'M12 4v16M4 12h16',stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',pen:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',search:'M17 10a7 7 0 11-14 0 7 7 0 0114 0M15 15l6 6',x:'M5 5l14 14M19 5L5 19',upload:'M12 16V3m-5 5 5-5 5 5M3 15v6h18v-6',zoom:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',magic:'M3 18L15 6l3 3L6 21zM12 9l3 3M5 2v6M2 5h6m12 9v6m-3-3h6',save:'M5 3h14v18l-7-5-7 5z',download:'M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5'}
document.querySelectorAll('[data-i]').forEach(a=>a.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="'+paths[a.dataset.i]+'"/></svg>'))
const fields=['title','year','lang','theatre','date','time','screen','seat','price','with','review']
let arts=[0,1,2,3].map(i=>'/space'+i+'.jpg'),d={title:'Interstellar',year:'2014',lang:'English',theatre:'PVR IMAX, Mumbai',date:'2025-02-07',time:'19:30',screen:'04',seat:'G12',price:'450',with:'',review:'',rating:5,num:1,style:0,colors:[...classic],art:arts[0]},pic,saved=[],edited=false,loading=false
const btn=(txt,f)=>{let b=el('button',txt);b.onclick=f;return b}
let timer
function note(msg){clearTimeout(timer);const a=$('toast');(modal.open?modal:document.body).append(a);a.textContent=msg;a.hidden=false;timer=setTimeout(()=>a.hidden=true,3700)}
const modal=document.querySelector('dialog'),content=$('content')
function openBox(title,large=false){modal.classList.toggle('large',large);content.replaceChildren(el('h2',title));modal.showModal()}
$('close').onclick=()=>modal.close()
$('zoom').onclick=()=>{openBox('Ticket preview',true);let a=new Image();a.className='preview';a.src=$('ticket').toDataURL();content.append(a)}
function imageOf(url){return new Promise((resolve,reject)=>{if(!url)return resolve(null);let a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=reject;a.src=url})}
function resized(img,max=1900){
 let a=el('canvas'),scale=Math.min(1,max/Math.max(img.width,img.height))
 a.width=Math.max(1,img.width*scale);a.height=Math.max(1,img.height*scale);a.getContext('2d').drawImage(img,0,0,a.width,a.height)
 return a.toDataURL('image/jpeg',.94)
}
function auto(){
 d.colors=[...palettes[d.style]]
 if(pic&&d.art!='/space0.jpg'){
 let a=el('canvas'),c=a.getContext('2d');c.drawImage(pic,0,0,32,32)
 let pixels=c.getImageData(0,0,32,32).data,sums=[0,0,0],total=0
 for(let i=0;i<pixels.length;i+=4){
 let rgb=pixels.slice(i,i+3),weight=(1+Math.max(...rgb)-Math.min(...rgb))**2
 rgb.forEach((v,k)=>sums[k]+=v*weight);total+=weight
 }
 let [r,g,b]=sums.map(v=>v/total),hue=Math.atan2(Math.sqrt(3)*(g-b),2*r-g-b)
 let hex=(base,amp)=>'#'+[0,1,2].map(k=>Math.round(base+amp*Math.cos(hue-k*2*Math.PI/3)).toString(16).padStart(2,'0')).join('')
 d.colors=[hex(232,17),hex(32,15),hex(126,94)]
 if(d.style===2)d.colors.reverse(),d.colors=[hex(26,10),hex(235,14),hex(165,33)]
 }
 paint()
}
$('auto').onclick=auto
const minis=[[0,'Classic'],[5,'Widescreen'],[2,'Film noir'],[3,'Risograph'],[4,'Boarding pass']].map(([i,name])=>{
 let a=el('canvas');a.width=420;a.height=180
 let wrap=el('div');wrap.className='mini';wrap.append(a)
 let b=btn(name,()=>{d.style=i;auto()});b.prepend(wrap);$('templates').append(b);return {a,i}
})
const swatches=['Paper','Text','Accent'].map((name,i)=>{
 let a=el('input');a.type='color';a.title=name;a.setAttribute('aria-label',name);a.oninput=()=>{d.colors[i]=a.value;paint()};$('inks').append(a);return a
})
function paint(){
 draw($('ticket'),d,pic)
 minis.forEach(({a,i})=>{a.parentNode.parentNode.setAttribute('aria-pressed',d.style===i);draw(a,{...d,style:i,colors:palettes[i]},pic)})
 swatches.forEach((a,i)=>a.value=d.colors[i])
}
async function choose(url,reset=true){
 const token=loading=Symbol()
 try{const img=await imageOf(url)
 if(token!==loading)return
 d.art=url;pic=img;gallery();reset?auto():paint()
 }catch{note('Could not load artwork. Try another image.')}finally{if(token===loading)loading=false}
}
function gallery(){
 $('art').replaceChildren()
 if(!arts.length)$('art').append('Upload artwork, or keep the star print.')
 arts.forEach((url,i)=>{
 let a=btn('',()=>choose(url)),img=new Image()
 img.loading='lazy';img.alt='Artwork '+(i+1);img.src=url.replace('/original/','/w300/');a.append(img);a.setAttribute('aria-pressed',url===d.art);$('art').append(a)
 })
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 const url=URL.createObjectURL(f)
 try{let src=resized(await imageOf(url));arts.unshift(src);await choose(src);$('art').scrollLeft=0}catch{note('Choose a valid image file.')}finally{URL.revokeObjectURL(url);e.target.value=''}
}
function stars(){
 $('stars').replaceChildren(...[1,2,3,4,5].map(i=>{
 let b=btn(i<=d.rating?'★':'☆',()=>{d.rating=i===d.rating?0:i;stars();paint()});b.setAttribute('aria-label',i+' stars');return b
 }))
}
function manual(on){
 $('custom').hidden=!on;$('query').parentNode.hidden=on;$('meta').hidden=on
 $('manual').lastChild.nodeValue=on?'Search TMDB':'Manual entry';$('results').hidden=true
}
function sync(on=false){
 if(!d.tmdb)$('filters').replaceChildren()
 fields.forEach(k=>$(k).value=d[k]);$('query').value=d.title
 $('meta').textContent=[d.year,d.lang].filter(Boolean).join('   •   ')
 manual(on);stars();gallery();paint()
 $('save').lastChild.nodeValue=edited?'Update ticket':'Save ticket'
}
fields.forEach(k=>$(k).oninput=()=>{d[k]=$(k).value;paint()})
$('manual').onclick=()=>{if($('custom').hidden){
 let q=$('query').value.trim()
 if(q!==d.title){d.title=q;d.year=d.lang='';delete d.tmdb;arts=[];choose('')}
 sync(true);$('title').select()
 }else{sync();$('query').select()}}
const results=$('results'),query=$('query')
let debounce,seq=0
async function api(q){const r=await fetch('/api/movie?'+q),data=await r.json();if(data.error)throw Error(data.error);return data}
const language=code=>{try{return new Intl.DisplayNames(['en'],{type:'language'}).of(code)}catch{return code}}
query.onfocus=()=>query.select()
query.oninput=()=>{
 clearTimeout(debounce);const n=++seq,q=query.value.trim();results.hidden=!q
 if(!q)return
 results.textContent='Searching…'
 debounce=setTimeout(async()=>{
 try{let list=await api('q='+encodeURIComponent(q));if(n!==seq)return
 results.replaceChildren()
 if(!list.length)results.textContent='No matches. Try manual entry.'
 list.forEach(m=>{
 let b=btn(m.title,async()=>{
 results.hidden=true;let rev=++seq
 $('filters').replaceChildren();Object.assign(d,{tmdb:m.id,title:m.title,year:m.release_date?.slice(0,4)||'',lang:language(m.original_language)||''})
 let path=s=>'https://image.tmdb.org/t/p/original'+s
 arts=m.poster_path?[path(m.poster_path)]:[];pic=null;d.art='';sync();choose(arts[0]||'')
 try{let files=await api('id='+m.id);if(rev!==seq)return;let sets=[...new Set([...arts,...files.posters.map(path)])],backs=files.backdrops.map(path)
 let switchTo=(list,index)=>{arts=list;gallery();$('art').scrollLeft=0;Array.from($('filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
 if(backs.length&&sets.length)$('filters').replaceChildren(btn('Posters ('+sets.length+')',()=>switchTo(sets,0)),btn('Backdrops ('+backs.length+')',()=>switchTo(backs,1)))
 switchTo(sets.length?sets:backs,0);if(!d.art&&!loading&&arts.length)choose(arts[0])}catch{note('More artwork unavailable. You can upload your own.')}
 })
 b.append(el('small',[m.release_date?.slice(0,4),language(m.original_language),m.original_title!==m.title&&m.original_title].filter(Boolean).join(' • ')));results.append(b)
 })
 }catch(e){if(n===seq)results.textContent=e.message}
 },320)
}
document.addEventListener('click',e=>{if(!e.target.closest('.search'))results.hidden=true})
$('clear').onclick=()=>{query.value='';query.oninput();query.focus()}
$('fresh').onclick=()=>{seq++;edited=false;fields.forEach(k=>d[k]='');d.rating=0;delete d.id;delete d.tmdb;d.num=nextNumber();arts=[];pic=null;d.art='';sync();choose('');query.focus()}
function nextNumber(){return Math.max(0,...saved.map(a=>a.num))+1}
const db=new Promise((res,rej)=>{let req=indexedDB.open('PrintStub',1);req.onupgradeneeded=()=>req.result.createObjectStore('box');req.onsuccess=()=>res(req.result);req.onerror=rej})
async function storage(items){
 const conn=await db
 return new Promise((res,rej)=>{
 let tx=conn.transaction('box',items?'readwrite':'readonly'),box=tx.objectStore('box')
 let req=items?box.put(items,'tickets'):box.get('tickets')
 tx.oncomplete=()=>{saved=items||req.result||[];$('count').textContent=saved.length;res()};tx.onabort=rej
 })
}
storage().then(()=>{d.num=nextNumber();paint()}).catch(()=>note('Browser storage unavailable. Export your ticket before leaving.'))
function valid(){
 if(loading){note('Wait for the artwork to load.');return false}
 if(!d.title.trim()||(!$('query').parentNode.hidden&&query.value.trim()!==d.title)){note('Select a movie or enter its title manually.');return false}
 return true
}
$('save').onclick=async()=>{
 if(!valid())return
 $('save').disabled=true
 try{let item={...d,id:d.id||crypto.randomUUID(),art:pic?resized(pic):''}
 await storage([item,...saved.filter(x=>x.id!==item.id)])
 d.id=item.id;edited=true;$('save').lastChild.nodeValue='Update ticket'
 let paper=document.querySelector('.print');paper.scrollIntoView({block:'nearest'});paper.classList.remove('printing');void paper.offsetWidth;paper.classList.add('printing');note('Saved to collection')
 }catch{note('Could not save. Check available browser storage.')}finally{$('save').disabled=false}
}
function download(blob,name){let a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function row(...els){let a=el('div');a.className='row';a.append(...els);return a}
function backup(){download(new Blob([JSON.stringify({tickets:saved})],{type:'application/json'}),'PrintStub.json')}
async function restore(e){
 try{
 let list=JSON.parse(await e.target.files[0].text()).tickets
 if(!Array.isArray(list))throw Error()
 for(let x of list){
 if(!fields.every(k=>typeof x[k]==='string')||typeof x.id!=='string'||!Number.isSafeInteger(x.num)||![0,1,2,3,4,5].includes(x.style)||![0,1,2,3,4,5].includes(x.rating)||!Array.isArray(x.colors)||x.colors.length!==3||!x.colors.every(v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v))||typeof x.art!=='string'||(x.art&&!/^data:image\/jpeg;base64,/.test(x.art)))throw Error()
 await imageOf(x.art)
 }
 let merged=new Map([...list,...saved].map(x=>[x.id,x]))
 const added=merged.size-saved.length
 await storage([...merged.values()]);collection();note(added+' tickets added')
 }catch{note('Unable to import. Check backup file and storage.')}
}
function collection(){
 openBox('Collection')
 const file=el('input');file.type='file';file.accept='.json';file.onchange=restore
 let selected=new Set(saved),pdf=btn('A4 PDF ('+selected.size+')',()=>makePdf(saved.filter(x=>selected.has(x))))
 pdf.className='red';pdf.disabled=!saved.length
 content.append(row(pdf,btn('Export backup',backup),btn('Import backup',()=>file.click())))
 if(!saved.length)content.append('Your saved tickets will appear here.')
 saved.forEach(x=>{
 let div=el('div'),label=el('label'),check=el('input'),a=el('canvas');div.className='item';a.width=700;a.height=300;a.style.width='78%'
 check.type='checkbox';check.checked=true;check.onchange=()=>{check.checked?selected.add(x):selected.delete(x);pdf.textContent='A4 PDF ('+selected.size+')';pdf.disabled=!selected.size}
 imageOf(x.art).then(img=>draw(a,x,img));label.append(check,a)
 const edit=btn('Edit',async()=>{seq++;edited=true;d=structuredClone(x);delete d.tmdb;arts=x.art?[x.art]:[];await choose(x.art,false);sync(true);modal.close();window.scrollTo(0,0)})
 const del=btn('Delete',async()=>{if(!confirm('Delete '+x.title+'?'))return;await storage(saved.filter(y=>y!==x));if(d.id===x.id){delete d.id;edited=false;$('save').lastChild.nodeValue='Save ticket'}collection()})
 div.append(label,row(el('strong',x.title),edit,btn('PNG',()=>png(x)),del));content.append(div)
 })
}
$('collection').onclick=collection
$('export').onclick=()=>{if(valid()){openBox('Export ticket');content.append(row(btn('PNG · 300 DPI',()=>png(d)),btn('A4 PDF',()=>makePdf([d]))),el('p','Print at actual size (100%) for 7 × 3 inch tickets. Select multiple saved tickets in Collection.'),btn('Open collection',collection))}}
sync()
choose(d.art,false)
document.fonts.load('400 50px Anton')
document.fonts.load('400 50px "Archivo Black"')
document.fonts.load('700 50px "Noto Sans Devanagari"')
document.fonts.ready.then(paint)
