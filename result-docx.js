'use strict';
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,AlignmentType}=require('docx');
const {formatReport}=require('./public/report');
const n=x=>Number(x).toLocaleString('vi-VN');
const signed=x=>(x>0?'+':'')+n(x);
function para(text,{size=22,bold=false,color='273D35',align=AlignmentType.LEFT,after=100}={}){
 return new Paragraph({alignment:align,spacing:{after},children:[new TextRun({text:String(text),font:'Arial',size,bold,color})]});
}
function cell(text,{header=false,align=AlignmentType.LEFT,color='273D35',width=20,bold=false}={}){
 return new TableCell({width:{size:width,type:WidthType.PERCENTAGE},shading:{fill:header?'174B3A':'FFFFFF'},margins:{top:120,bottom:120,left:100,right:100},children:[para(text,{bold:header||bold,color:header?'FFFFFF':color,align,size:20,after:0})]});
}
async function buildResultDocx(summary){
 formatReport(summary);
 const totals=summary.players.reduce((a,p)=>({packs:a.packs+p.packs,issued:a.issued+p.issued,stack:a.stack+p.stack,profitLoss:a.profitLoss+p.profitLoss}),{packs:0,issued:0,stack:0,profitLoss:0});
 const right=AlignmentType.RIGHT;
 const widths=[32,12,18,19,19];
 const row=(values,header=false,total=false,pl=0)=>new TableRow({tableHeader:header,cantSplit:true,children:values.map((v,i)=>cell(v,{header,bold:total||i===4,align:i?right:AlignmentType.LEFT,width:widths[i],color:i===4&&!header?(pl<0?'B42318':pl>0?'127346':'273D35'):'273D35'}))});
 const sorted=[...summary.players].sort((a,b)=>b.profitLoss-a.profitLoss);
 const date=summary.closedAt?new Date(summary.closedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
 const doc=new Document({creator:'Poker Chip Table',title:'Báo cáo kết quả phiên '+summary.code,description:'Kết quả chip ảo đã chốt',sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1000,bottom:1000,left:1000,right:1000}}},children:[
 para('POKER CHIP TABLE',{size:18,bold:true,color:'127346',after:120}),
 para('BÁO CÁO KẾT QUẢ PHIÊN',{size:34,bold:true,after:260}),
 para('Mã phòng: '+summary.code+'   |   Số ván: '+n(summary.hand),{bold:true}),
 para('Kết thúc: '+date+' (giờ Việt Nam)',{after:300}),
 para('Tổng kết chip ảo',{size:26,bold:true,after:160}),
 new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:[
 row(['Player','Pack','Chip cấp','Chip cuối','P/L'],true),
 ...sorted.map(p=>row([String(p.name).replace(/[\r\n\t]/g,' '),n(p.packs),n(p.issued),n(p.stack),signed(p.profitLoss)],false,false,p.profitLoss)),
 row(['TỔNG',n(totals.packs),n(totals.issued),n(totals.stack),signed(totals.profitLoss)],false,true,totals.profitLoss)]}),
 para(' ',{after:100}),
 para('P/L = Chip cuối − tổng chip được cấp. Tổng P/L toàn bàn: '+signed(totals.profitLoss)+' chip.',{size:20,bold:true,after:160}),
 para('Đơn vị: chip ảo. Không quy đổi thành tiền. Báo cáo chỉ được tạo sau khi phiên đã chốt và cân bằng tổng chip.',{size:19,color:'58685F'})
 ]}]});
 return Packer.toBuffer(doc);
}
module.exports={buildResultDocx};
