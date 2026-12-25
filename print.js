async function exportCanvas(item){
 await document.fonts.ready
 const a=el('canvas');a.width=2100;a.height=900
 draw(a,item,await imageOf(item.art));return a
}
function density(bytes){
 const chunk=new Uint8Array([0,0,0,9,112,72,89,115,0,0,46,35,0,0,46,35,1,0,0,0,0])
 let crc=-1
 for(const n of chunk.slice(4,17)){
 crc^=n
 for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 new DataView(chunk.buffer).setUint32(17,~crc)
 const view=new DataView(bytes.buffer)
 const parts=[bytes.slice(0,33),chunk]
 for(let pos=33;pos<bytes.length;){
 let end=pos+12+view.getUint32(pos)
 if(view.getUint32(pos+4)!==0x70485973)parts.push(bytes.slice(pos,end))
 pos=end
 }
 return new Blob(parts,{type:'image/png'})
}
async function png(item){
 try{let a=await exportCanvas(item),blob=await new Promise(r=>a.toBlob(r))
 download(density(new Uint8Array(await blob.arrayBuffer())),item.title+'-PrintStub.png')
 }catch{note('PNG export failed. Try reloading the artwork.')}
}
async function pdfFile(items){
 let parts=[],offsets=[0],length=0,pages=[]
 function write(v){parts.push(v);length+=typeof v==='string'?v.length:v.size}
 function obj(n,body,blob){
 offsets[n]=length;write(n+' 0 obj\n<< '+body+' >>\n')
 if(blob){write('stream\n');write(blob);write('\nendstream\n')}
 write('endobj\n')
 }
 write('%PDF-1.4\n')
 obj(1,'/Type /Catalog /Pages 2 0 R')
 let id=3
 for(let start=0;start<items.length;start+=3){
 let ops='0.45 w 0 G\n',refs=''
 for(let j=0;j<3&&items[start+j];j++){
 let a=await exportCanvas(items[start+j])
 let image=await new Promise(r=>a.toBlob(r,'image/jpeg',.97))
 obj(id,'/Type /XObject /Subtype /Image /Width 2100 /Height 900 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.size,image)
 refs+='/I'+j+' '+id+++' 0 R '
 let x=45.638,y=568.945-j*256
 ops+='q 504 0 0 216 '+x+' '+y+' cm /I'+j+' Do Q\n'
 for(let i of [-1,1])for(let k of [-1,1]){
 let X=x+(i>0?504:0),Y=y+(k>0?216:0)
 ops+=(X+i*4)+' '+Y+' m '+(X+i*16)+' '+Y+' l S '+X+' '+(Y+k*4)+' m '+X+' '+(Y+k*16)+' l S\n'
 }
 }
 obj(id++,'/Length '+ops.length,new Blob([ops]))
 pages.push(id+' 0 R')
 obj(id,'/Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /XObject << '+refs+'>> >> /Contents '+(id-1)+' 0 R');id++
 }
 obj(2,'/Type /Pages /Count '+pages.length+' /Kids ['+pages.join(' ')+']')
 let xref=length
 write('xref\n0 '+id+'\n0000000000 65535 f \n')
 for(let i=1;i<id;i++)write(String(offsets[i]).padStart(10,'0')+' 00000 n \n')
 write('trailer\n<< /Size '+id+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
async function makePdf(items){
 try{note('Preparing A4 print…');download(await pdfFile(items),'PrintStub-A4.pdf');note('PDF ready. Print at 100%.')}catch{note('PDF export failed. Check the selected tickets.')}
}
