(function(root){
'use strict';
function formatReport(summary){
  if(!summary||!Array.isArray(summary.players)||summary.phase!=='closed')throw new Error('Host cần chốt phiên trước khi chia sẻ kết quả.');
  const n=x=>Number(x).toLocaleString('vi-VN');
  const signed=x=>(x>0?'+':'')+n(x);
  const clean=x=>String(x).replace(/[\r\n\t]/g,' ').trim();
  const totals=summary.players.reduce((t,p)=>({packs:t.packs+p.packs,issued:t.issued+p.issued,stack:t.stack+p.stack,profitLoss:t.profitLoss+p.profitLoss,committed:t.committed+p.committed}),{packs:0,issued:0,stack:0,profitLoss:0,committed:0});
  if(totals.committed!==0||totals.profitLoss!==0||totals.stack!==totals.issued||summary.players.some(p=>p.profitLoss!==p.stack-p.issued))throw new Error('Kết quả chưa cân bằng chip, không thể xuất báo cáo chính thức.');
  const date=summary.closedAt?new Date(summary.closedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
  const lines=['♠ POKER CHIP TABLE — KẾT QUẢ PHIÊN','Phòng: '+clean(summary.code),'Kết thúc: '+date+' (VN)','Số ván: '+n(summary.hand),'','PLAYER | PACK | CHIP CẤP | CHIP CUỐI | P/L'];
  for(const p of [...summary.players].sort((a,b)=>b.profitLoss-a.profitLoss))lines.push(clean(p.name)+' | '+n(p.packs)+' | '+n(p.issued)+' | '+n(p.stack)+' | '+signed(p.profitLoss));
  lines.push('','Tổng pack: '+n(totals.packs),'Tổng chip cấp: '+n(totals.issued),'Tổng chip cuối: '+n(totals.stack),'Net P/L: '+signed(totals.profitLoss),'','Đơn vị: chip ảo, không quy đổi tiền.');
  return lines.join('\n');
}
if(typeof module==='object'&&module.exports)module.exports={formatReport};
else root.formatPokerReport=formatReport;
})(typeof globalThis!=='undefined'?globalThis:this);
