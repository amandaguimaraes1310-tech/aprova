(function(){
if(!Array.isArray(data.sessions))data.sessions=[];
const dateEl=document.getElementById('sessionDate');
const now=new Date();
const today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
dateEl.value=today;
function ordered(){return [...(data.sessions || [])].sort((a,b)=>a.date.localeCompare(b.date)||a.createdAt-b.createdAt)}
function dateLabel(s){return s.split('-').reverse().join('/')}
function addSession(){
 const name=document.getElementById('sessionName').value.trim(),date=dateEl.value,c=document.getElementById('sessionCorrect').value,w=document.getElementById('sessionWrong').value;
 if(!name||!date||c===''||w===''||!/^\d+$/.test(c)||!/^\d+$/.test(w)){alert('Preencha nome, data, acertos e erros com números inteiros.');return}
 const correct=Number(c),wrong=Number(w),total=correct+wrong;
 if(!Number.isSafeInteger(correct)||!Number.isSafeInteger(wrong)||total<1||data.correct+correct>Number.MAX_SAFE_INTEGER||data.wrong+wrong>Number.MAX_SAFE_INTEGER){alert('Confira as quantidades informadas.');return}
 const id=String(Date.now());data.history.push({correct:data.correct,wrong:data.wrong,description:'Simulado: '+name,sessionId:id});
 data.correct+=correct;data.wrong+=wrong;data.sessions.push({id,name,date,correct,wrong,percentage:correct/total*100,createdAt:Date.now()});saveData();
 document.getElementById('sessionName').value='';document.getElementById('sessionCorrect').value='';document.getElementById('sessionWrong').value='';dateEl.value=today;
}
document.getElementById('addSessionButton').addEventListener('click',addSession);
const baseUndo=undoLast;undoLast=function(){if(!data.history.length)return;const p=data.history[data.history.length-1];if(!confirm('Deseja desfazer: '+p.description+'?'))return;data.correct=p.correct;data.wrong=p.wrong;data.history.pop();if(p.sessionId)data.sessions=data.sessions.filter(s=>s.id!==p.sessionId);saveData()};
const baseRender=render;render=function(){baseRender();renderHistory()};
function renderHistory(){const ss=ordered(),list=document.getElementById('sessionHistory');list.replaceChildren();if(!ss.length){const e=document.createElement('p');e.className='empty-history';e.textContent='Seus simulados aparecerão aqui assim que você registrar o primeiro.';list.append(e)}else{ss.slice().reverse().forEach(s=>{const item=document.createElement('div');item.className='session-item';const top=document.createElement('div');top.className='session-top';const left=document.createElement('div');const nm=document.createElement('div');nm.className='session-name';nm.textContent=s.name;const dt=document.createElement('div');dt.className='session-date';dt.textContent=dateLabel(s.date);left.append(nm,dt);const pct=document.createElement('div');pct.className='session-percent';pct.textContent=Number(s.percentage).toFixed(1).replace('.',',')+'%';top.append(left,pct);const detail=document.createElement('div');detail.className='session-result';detail.textContent=s.correct+' acertos · '+s.wrong+' erros · '+(s.correct+s.wrong)+' questões';item.append(top,detail);list.append(item)})}
 const cmp=document.getElementById('comparison');if(ss.length<2)cmp.textContent='Registre pelo menos dois simulados para comparar seus resultados.';else{const a=ss[ss.length-2],b=ss[ss.length-1],d=b.percentage-a.percentage;cmp.textContent='Último: '+b.name+' ('+b.percentage.toFixed(1).replace('.',',')+'%) · Anterior: '+a.name+' ('+a.percentage.toFixed(1).replace('.',',')+'%) · Variação: '+(d>0?'+':'')+d.toFixed(1).replace('.',',')+' pontos percentuais.'}drawChart(ss)}
function drawChart(ss){const cv=document.getElementById('evolutionChart'),ctx=cv.getContext('2d'),ratio=window.devicePixelRatio||1,w=cv.clientWidth||300,h=220;cv.width=w*ratio;cv.height=h*ratio;ctx.scale(ratio,ratio);ctx.clearRect(0,0,w,h);const l=34,r=12,t=16,b=30,pw=w-l-r,ph=h-t-b;ctx.font='10px Arial';ctx.fillStyle='#91a49d';ctx.strokeStyle='rgba(255,255,255,.12)';[0,25,50,75,100].forEach(v=>{const y=t+ph-v/100*ph;ctx.beginPath();ctx.moveTo(l,y);ctx.lineTo(w-r,y);ctx.stroke();ctx.fillText(v+'%',2,y+3)});if(!ss.length){ctx.fillText('Registre simulados para ver sua evolução',l+5,h/2);return}const pts=ss.map((s,i)=>({x:ss.length===1?l+pw/2:l+i/(ss.length-1)*pw,y:t+ph-Math.max(0,Math.min(100,s.percentage))/100*ph}));ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='#69e99a';ctx.lineWidth=2.5;ctx.stroke();pts.forEach((p,i)=>{ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fillStyle='#69e99a';ctx.fill();if(ss.length<=5||i===0||i===ss.length-1){ctx.fillStyle='#b8c7c1';ctx.fillText(dateLabel(ss[i].date).slice(0,5),Math.max(0,Math.min(w-28,p.x-12)),h-8)}})}
window.addEventListener('resize',()=>drawChart(ordered()));renderHistory();
})();