const classic=['#f5e8c9','#191b18','#ee492c']
const palettes=[classic,['#ffe492','#41191a','#e8391a'],['#191919','#f6eccd','#bcb7a8'],['#f7ddae','#005853','#fc5539'],['#f7f0da','#123936','#16827e'],['#f8ecd2','#201e1a','#f26435']]
const luminance=h=>h.slice(1).match(/../g).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*(parseInt(v,16)/255)**2.2,0)
function legible(bg,fg){
 const a=luminance(bg)+.05,b=luminance(fg)+.05
 return Math.max(a/b,b/a)>4.45?fg:a>.23?'#100f0c':'#fffdf5'
}
const grain=document.createElement('canvas')
grain.width=grain.height=300
const g=grain.getContext('2d'),noise=g.createImageData(300,300)
for(let n=0;n<noise.data.length;n+=4){
 let v=Math.random()*255
 noise.data.set([v,v,v,Math.random()*50],n)
}
g.putImageData(noise,0,0)
function draw(canvas,d,img){
 let c=canvas.getContext('2d'),t=d.style,[paper,ink,red]=d.colors
 ink=legible(paper,ink)
 const dark=legible(red,ink),center='center',font='Anton',mono='monospace',sans='"Space Grotesk"',bold='"Archivo Black"'
 c.save();c.clearRect(0,0,canvas.width,canvas.height);c.scale(canvas.width/2100,canvas.height/900)
 function box(x,y,w,h,color=ink){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function type(str,x,y,size,w,color=ink,f=font,align=center){
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=(f===mono||f===sans?'700 ':'')+size+'px '+f+', "Noto Sans Devanagari", sans-serif'
 c.fillText(str||'—',x,y,w)
 }
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function star(x,y,r,col){
 c.fillStyle=col;c.beginPath()
 for(let i=0;i<10;i++){const a=i*Math.PI/5,b=i%2?r*.45:r;c.lineTo(x+Math.sin(a)*b,y-Math.cos(a)*b)}c.fill()
 }
 const date=d.date?new Date(d.date+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase():'—'
 const h=+d.time.slice(0,2),time=d.time?(h%12||12)+d.time.slice(2)+(h>=12?' PM':' AM'):'—'
 const title=(d.title||'Your movie').toUpperCase(),venue=d.theatre.toUpperCase(),info=[d.year,d.lang.toUpperCase()].filter(Boolean).join('  /  ')
 const price=d.price?'₹'+d.price:'—',serial=String(d.num).padStart(6,'0')
 const memory=[d.with&&'WITH '+d.with.toUpperCase(),d.review&&'“'+d.review+'”'].filter(Boolean).join('   /   ')
 box(0,0,2100,900,paper)
 function art(x,y,w,height){
 c.save();c.beginPath();c.rect(x,y,w,height);c.clip()
 if(img){
 const ratio=Math.max(w/img.width,height/img.height)
 if(t===2)c.filter='grayscale(1) contrast(1.3)'
 c.drawImage(img,x+(w-img.width*ratio)/2,y+(height-img.height*ratio)/2,img.width*ratio,img.height*ratio)
 if(t===3){
 c.globalCompositeOperation='screen';box(x,y,w,height,ink);c.globalCompositeOperation='multiply';box(x,y,w,height,red)
 c.globalCompositeOperation='source-over';for(let j=0;j<height;j+=12)for(let k=0;k<w;k+=12)circle(x+k,y+j,3,paper)
 }
 }else{box(x,y,w,height,ink);for(let i=0;i<8;i++)star(x+w/2,y+height/2,(8-i)*w/7,i%2?ink:red)}
 c.restore()
 }
 function details(x,w,top){
 const a=w/3
 box(x,top,w,5);box(x,top+160,w,5)
 ;[['SCREEN',d.screen],['SEAT',d.seat],['PRICE',price]].forEach(([l,v],i)=>{
 if(i)box(x+i*a,top,4,160)
 type(l,x+a*(i+.5),top+40,36,a-15,ink,mono);type(v,x+a*(i+.5),top+106,74,a-20)
 })
 }
 function bottom(x,w,y){
 if(d.rating)for(let i=0;i<5;i++)star(x+24+i*54,y,23,i<d.rating?red:ink)
 const gap=d.rating?290:0
 type(memory||'PRINTSTUB   /   '+serial,x+w,y,39,w-gap,ink,sans,'right')
 }
 const edge=t===5?2100*.7:t===4?1620:1700,mid=(edge+2100)/2,sw=2100-edge
 if(t===0){
 art(0,0,700,900);box(700,0,15,900,red)
 box(765,55,880,6);box(765,171,880,6)
 star(806,114,35,red);star(1600,114,35,red)
 type(venue,1205,117,61,690,ink,bold)
 type(title,1205,316,226,900)
 type(info,1205,463,44,850,ink,mono)
 box(765,513,880,5)
 type(date,1000,573,65,445);star(1240,570,19,red);type(time,1445,573,65,352)
 details(765,880,626);bottom(765,880,842)
 }else if(t===5){
 // Leave the entire image area free of labels, including for backups and print.
 art(0,0,edge,900)
 box(edge,0,sw,98,red)
 star(edge+67,49,30,dark);star(2033,49,30,dark)
 type('A D M I T   O N E',mid,52,40,400,dark,mono)
 type(title,mid,202,148,535)
 type(info,mid,305,39,520,ink,mono)
 box(edge+45,350,540,5)
 type(venue,mid,410,55,535,ink,bold)
 type(date+'  /  '+time,mid,493,55,535)
 details(edge+45,540,550)
 const notes=[d.with&&'WITH '+d.with.toUpperCase(),d.review&&'“'+d.review+'”'].filter(Boolean)
 if(d.rating)for(let i=0;i<5;i++)star(mid-104+i*52,758,21,i<d.rating?red:ink)
 if(notes.length){
 notes.forEach((line,i)=>type(line,mid,notes.length===1?836:811+i*51,38,535,ink,sans))
 }else{
 for(let k=0;k<260;k+=8)box(edge+50+k,808,k%7<3?3:6,54)
 type('Nº '+serial,edge+451,838,41,240,ink,mono)
 }
 }else if(t===1){
 // Retain the old layout only for existing saved tickets.
 for(let i=0;i<30;i++){let a=i*.21;c.beginPath();c.moveTo(440,350);for(let j of [a,a+.095])c.lineTo(440+2000*Math.cos(j),350+2000*Math.sin(j));c.fillStyle=red;c.fill()}
 c.save();c.beginPath();c.ellipse(414,454,380,420,0,0,7);c.clip();art(30,25,770,850);c.restore()
 box(760,375,940,525,paper);box(760,0,940,98,ink);type(venue,1230,51,60,870,paper,bold)
 c.save();c.translate(1110,240);c.rotate(-.085);c.transform(1,0,-.15,1,0,0)
 c.lineWidth=44;c.strokeStyle=ink;c.font='210px Anton, "Noto Sans Devanagari"';c.strokeText(title,0,14,1060);type(title,0,12,210,1060,ink);type(title,-8,-7,210,1060,paper);c.restore()
 type(info,1220,431,46,800,ink,bold);type(date+'    •    '+time,1220,534,82,850)
 details(810,830,615);bottom(810,830,840)
 }else if(t===2){
 art(0,0,920,900);box(0,620,1700,280,paper);box(870,0,830,640,paper)
 for(let k=0;k<3;k++)box(920,47+k*15,720,5)
 type('Nº '+serial+'   /   '+info,1280,140,42,725,ink,mono)
 type(venue,1280,251,80,720);type(date+'   '+time,1280,363,60,720,ink,mono)
 details(920,720,435)
 c.save();c.transform(1,0,-.2,1,0,0);type(title,990,726,187,1540,ink,bold);c.restore();bottom(64,1560,850)
 }else if(t===3){
 art(55,60,670,780);box(775,60,870,106,ink);type(venue,1210,115,64,820,paper,bold)
 type(date,980,256,80,410);type(time,1430,256,80,360)
 type(info,1205,355,48,850,ink,mono)
 type(title,1140,505,215,1050,red,bold);type(title,1124,493,215,1050,ink,bold)
 details(780,860,614);bottom(780,860,840)
 }else{
 box(0,0,1620,146,red);type('CINEMA   /   BOARDING PASS',490,76,58,890,dark,bold);type('PS '+serial,1380,76,52,400,dark,mono)
 art(44,191,480,650);type(title,1070,290,160,960);type(info,1070,419,46,950,ink,mono)
 box(580,475,970,5);type(venue,1065,552,72,940,ink,sans)
 type(date+'    /    '+time,1065,681,75,950,ink,mono);box(580,765,970,5);bottom(580,970,829)
 }
 if(t!==5){
 box(edge,0,sw,900,red)
 if(t===4){
 for(let [i,l,v] of [[0,'SCREEN',d.screen],[1,'SEAT',d.seat],[2,'FARE',price]]){type(l,mid,80+i*214,46,350,dark,mono);type(v,mid,175+i*214,117,375,dark)}
 }else{
 for(let j=-1;j<=1;j++)star(mid+j*84,92,35,dark)
 type('ADMIT ONE',mid,208,92,308,dark)
 box(mid-146,300,292,5,dark)
 type('S E A T',mid,381,46,310,dark,mono);type(d.seat,mid,527,197,290,dark)
 box(mid-146,651,292,5,dark)
 }
 for(let k=0;k<290;k+=8)box(mid-145+k,700,k%7<3?3:6,88,dark)
 type('Nº '+serial,mid,841,44,300,dark,mono)
 }
 for(let i=0;i<900;i+=40)box(edge-3,i,7,21,ink)
 c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,2100,900)
 c.globalCompositeOperation='destination-out'
 for(let y of [0,900])circle(edge,y,42,'black')
 for(let x of [0,2100])for(let y=0;y<=900;y+=45)circle(x,y,11,'black')
 c.restore()
}
