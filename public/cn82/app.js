let hasLoadedFromFirebase = false;
let iframeReadyInterval = null;

// Fallback offline/slow network timeout to hide loading overlay
setTimeout(() => {
    if (!hasLoadedFromFirebase) {
        hasLoadedFromFirebase = true;
        if (iframeReadyInterval) {
            clearInterval(iframeReadyInterval);
            iframeReadyInterval = null;
        }
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.classList.add('hidden');
        toast('Đã dùng dữ liệu lưu tạm trên thiết bị.');
    }
}, 2500);

window.addEventListener('message', e => {
  try {
    if (e && e.data && e.data.type === 'FIREBASE_STATE_LOADED') {
      hasLoadedFromFirebase = true;
      if (iframeReadyInterval) {
        clearInterval(iframeReadyInterval);
        iframeReadyInterval = null;
      }
      if (e.data.state) {
        try { localStorage.setItem(KEY, JSON.stringify(e.data.state)); } catch(err){}
        state = load();
        render();
      }
      const overlay = document.getElementById('loadingOverlay');
      if (overlay) overlay.classList.add('hidden');
    }
  } catch(err) {
    console.error('Message handler error:', err);
  }
});
const KEY='cn82-bf2-monitor-v2';
const severity={green:0,yellow:1,red:2};
const labels={green:'ĐÚNG KẾ HOẠCH',yellow:'HỤT KH / RỦI RO',red:'KHÔNG ĐẠT / TRỄ'};
const zones={
  Z1:{name:'Đợt 1',area:'1.420 m²',period:'09/07 → 22/07',start:'2026-07-09',scope:'Bê tông móng, lót dầm sàn và bê tông sàn'},
  Z2:{name:'Đợt 2',area:'1.285 m²',period:'12/07 → 02/08',start:'2026-07-12',scope:'Bê tông móng, lót dầm sàn và bê tông sàn'},
  Z3:{name:'Đợt 3',area:'1.200 m²',period:'12/07 → 10/08',start:'2026-07-12',scope:'Shoring, đào đất, móng và bê tông sàn'},
  Z4:{name:'Đợt 4',area:'1.250 m²',period:'12/07 → 16/08',start:'2026-07-12',scope:'Shoring, đào đất, móng và bê tông sàn'}
};
const foundations=[
  {id:'N1',zone:'Z3',name:'Nhóm móng trục 1–3 / F–E',plan:'2026-08-01',x:11.3,y:28.6},
  {id:'N4',zone:'Z3',name:'Nhóm móng trục 4–5 / E–D',plan:'2026-07-27',x:22.8,y:36.7},
  {id:'N6',zone:'Z3',name:'Nhóm móng trục 6–7 / F–D',plan:'2026-07-29',x:30.1,y:28.4},
  {id:'S8',zone:'Z3',name:'Nhóm móng trục 8 / C–A',plan:'2026-07-20',x:36.3,y:67.2},
  {id:'S2',zone:'Z4',name:'Nhóm móng trục 2–3 / C–A',plan:'2026-08-04',x:10.3,y:65.2},
  {id:'C4',zone:'Z4',name:'Nhóm móng trục 4 / C–B',plan:'2026-08-02',x:20.2,y:54.2},
  {id:'S5',zone:'Z4',name:'Nhóm móng trục 5–6 / B–A',plan:'2026-07-20',x:26.2,y:67.2},
  {id:'C7',zone:'Z4',name:'Nhóm móng trục 7 / C–A',plan:'2026-07-25',x:32.9,y:54.5},
  {id:'N10',zone:'Z1',name:'Nhóm móng trục 10 / F–E',plan:'2026-07-15',x:47.2,y:29.0},
  {id:'N12',zone:'Z1',name:'Nhóm móng trục 12 / F–E',plan:'2026-07-11',x:59.3,y:29.0},
  {id:'S9',zone:'Z1',name:'Nhóm móng trục 9 / B–A',plan:'2026-07-16',x:41.8,y:68.0},
  {id:'S10',zone:'Z1',name:'Nhóm móng trục 10 / B–A',plan:'2026-07-13',x:48.0,y:68.0},
  {id:'S11',zone:'Z1',name:'Nhóm móng trục 11 / B–A',plan:'2026-07-09',x:54.0,y:68.0},
  {id:'S12',zone:'Z1',name:'Nhóm móng trục 12 / B–A',plan:'2026-07-12',x:60.0,y:68.0},
  {id:'N14',zone:'Z2',name:'Nhóm móng trục 13–14 / F–E',plan:'2026-07-19',x:67.2,y:29.0},
  {id:'N15',zone:'Z2',name:'Nhóm móng trục 15 / F–E',plan:'2026-07-18',x:73.6,y:29.0},
  {id:'E16',zone:'Z2',name:'Nhóm móng trục 16 / D–B',plan:'2026-07-26',x:79.2,y:53.5},
  {id:'S14',zone:'Z2',name:'Nhóm móng trục 13–14 / B–A',plan:'2026-07-20',x:66.8,y:61.5},
  {id:'S15',zone:'Z2',name:'Nhóm móng trục 15 / B–A',plan:'2026-07-17',x:72.5,y:67.0}
];
const baseItem=f=>({stage:'not-started',start:zones[f.zone].start,totalQty:100,doneQty:0,unit:'%',note:'',history:[]});
const defaults={controlDate:'2026-07-14',updatedAt:null,items:Object.fromEntries(foundations.map(f=>[f.id,baseItem(f)]))};
let state=load();let selectedId=null;let zoneFilter='all';

function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY));
    if(!saved)return structuredClone(defaults);
    const items={};
    foundations.forEach(f=>{const old=saved.items?.[f.id]||{};items[f.id]={...baseItem(f),...old,totalQty:+(old.totalQty??100),doneQty:+(old.doneQty??old.progress??0),start:old.start||zones[f.zone].start,history:Array.isArray(old.history)?old.history:[]}});
    return {...defaults,...saved,items};
  }catch{return structuredClone(defaults)}
}
function localDay(v){
  if(!v) return null;
  const str = String(v);
  const d = new Date(str.includes('T') ? str : str + 'T12:00:00');
  return isNaN(d.getTime()) ? null : d;
}
function dayDiff(a,b){
  const da = localDay(a), db = localDay(b);
  if(!da || !db) return 0;
  return Math.round((da - db) / 86400000);
}
function addDays(v,n){
  const d = localDay(v);
  if(!d) return v || '';
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function clamp(n,min,max){ return Math.max(min, Math.min(max, n)); }
function formatDate(v){
  const d = localDay(v);
  if(!d) return 'Chưa đủ dữ liệu';
  try {
    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
  } catch(e) {
    return 'Chưa đủ dữ liệu';
  }
}
function shortDate(v){
  const d = localDay(v);
  if(!d) return '—';
  try {
    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(d);
  } catch(e) {
    return '—';
  }
}
function forecastMetrics(f){
  const d=state.items[f.id];const total=Math.max(.01,+d.totalQty||100);const done=clamp(+d.doneQty||0,0,total);const progress=clamp(done/total*100,0,100);const start=d.start||zones[f.zone].start;const elapsed=Math.max(0,dayDiff(state.controlDate,start));const duration=Math.max(1,dayDiff(f.plan,start));const plannedProgress=state.controlDate<start?0:clamp(elapsed/duration*100,0,100);
  const points=(d.history||[]).filter(p=>p.date&&Number.isFinite(+p.doneQty)&&p.date<=state.controlDate).sort((a,b)=>a.date.localeCompare(b.date));let rate=0;let rateSource='';
  if(points.length>=2){const a=points[points.length-2],b=points[points.length-1],days=dayDiff(b.date,a.date);if(days>0&&+b.doneQty>=+a.doneQty){rate=((+b.doneQty-+a.doneQty)/total*100)/days;rateSource='2 lần cập nhật gần nhất'}}
  if(rate<=0&&progress>0&&elapsed>0){rate=progress/elapsed;rateSource='bình quân từ ngày bắt đầu'}
  let forecast=null;
  if(d.stage==='done'||progress>=100){const completedPoint=[...points].reverse().find(p=>+p.doneQty>=total);forecast=completedPoint?.date||state.controlDate}
  else if(state.controlDate<start){forecast=f.plan}
  else if(rate>0){forecast=addDays(state.controlDate,Math.ceil((100-progress)/rate))}
  const delay=forecast?dayDiff(forecast,f.plan):null;const spi=plannedProgress>0?progress/plannedProgress:null;const progressGap=progress-plannedProgress;const executed=progress>0||d.stage==='in-progress'||d.stage==='done';const underPlan=executed&&plannedProgress>0&&progressGap<-5;const adherenceStatus=!executed||plannedProgress<=0||progressGap>=-5?'green':progressGap>=-15?'yellow':'red';
  let forecastStatus;if(forecast)forecastStatus=delay<=0?'green':delay<=2?'yellow':'red';else{const left=dayDiff(f.plan,state.controlDate);forecastStatus=left<0?'red':left<=2?'yellow':'green'}
  const status=severity[adherenceStatus]>severity[forecastStatus]?adherenceStatus:forecastStatus;const daysLeft=Math.max(0,dayDiff(f.plan,state.controlDate));const requiredRate=progress>=100?0:daysLeft>0?(100-progress)/daysLeft:null;
  return {total,done,progress,start,elapsed,duration,plannedProgress,progressGap,executed,underPlan,adherenceStatus,rate,requiredRate,rateSource,forecast,delay,spi,status,points};
}
function itemStatus(f){return forecastMetrics(f).status}
function zoneStatus(id){return foundations.filter(f=>f.zone===id).map(itemStatus).sort((a,b)=>severity[b]-severity[a])[0]||'green'}
function save(msg='Đã lưu khối lượng và cập nhật dự báo'){
  state.updatedAt=new Date().toISOString();
  
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(err) {}
  window.parent.postMessage({type: 'SAVE_FOCUS_STATE', state}, '*');
  
  const metrics=foundations.map(f=>({f,m:forecastMetrics(f)}));
  const counts={green:0,yellow:0,red:0};
  metrics.forEach(x=>counts[x.m.status]++);
  
  window.parent.postMessage({type: 'SAVE_FOCUS_COUNTS', counts}, '*');
  
  render();
  toast(msg);
}
function render(){
  const cd = document.getElementById('controlDate');
  if(cd) cd.value=state.controlDate || '';
  const asOf = document.getElementById('asOfText');
  if(asOf) asOf.textContent='Tại ngày '+formatDate(state.controlDate);
  const savedAt = document.getElementById('savedAt');
  if(savedAt) {
    let formattedSavedAt = 'chưa có';
    if(state.updatedAt) {
      const d = new Date(state.updatedAt);
      if(!isNaN(d.getTime())) {
        try {
          formattedSavedAt = new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(d);
        } catch(e) {}
      }
    }
    savedAt.textContent = formattedSavedAt;
  }
  const metrics=foundations.map(f=>({f,m:forecastMetrics(f)}));const counts={green:0,yellow:0,red:0};metrics.forEach(x=>counts[x.m.status]++);
  
  ['green','yellow','red'].forEach(s=>{ const el = document.getElementById(s+'Count'); if(el) el.textContent=counts[s]; });
  const underPlan=metrics.filter(x=>x.m.underPlan);
  const upEl = document.getElementById('underPlanCount');
  if(upEl) upEl.textContent=underPlan.length;
  const delays=metrics.filter(x=>x.m.delay>0).map(x=>x.m.delay);
  const fdEl = document.getElementById('forecastDelay');
  if(fdEl) fdEl.textContent=delays.length?`+${(delays.reduce((a,b)=>a+b,0)/delays.length).toFixed(1)} ngày`:'0 ngày';
  const msEl = document.getElementById('mapStatus');
  if(msEl) msEl.textContent=underPlan.length?`${underPlan.length} móng đã làm đang hụt kế hoạch`:'Các móng đã làm đang bám kế hoạch';
  const fmEl = document.getElementById('foundationMarkers');
  if(fmEl) fmEl.innerHTML=metrics.map((x,i)=>{const filtered=zoneFilter!=='all'&&x.f.zone!==zoneFilter?' filtered':'';const markerNote=x.m.underPlan?`Hụt ${Math.abs(x.m.progressGap).toFixed(0)}%`:(x.m.forecast?'DB '+shortDate(x.m.forecast):'KH '+shortDate(x.f.plan));return `<button class="marker ${x.m.status}${filtered}${selectedId===x.f.id?' active':''}" style="left:${x.f.x}%;top:${x.f.y}%" data-foundation="${x.f.id}" data-date="${markerNote}" aria-label="${escapeHtml(x.f.name)}">${i+1}</button>`}).join('');
  document.querySelectorAll('.zone-shape').forEach(el=>{const s=zoneStatus(el.dataset.zone);el.className=el.className.replace(/\b(green|yellow|red|filtered)\b/g,'').replace(/\s+/g,' ').trim()+` ${s}${zoneFilter!=='all'&&el.dataset.zone!==zoneFilter?' filtered':''}`});renderZones();renderRisks();if(selectedId)renderDetail(selectedId);
}
function renderZones(){document.getElementById('zoneCards').innerHTML=Object.entries(zones).map(([id,z])=>{const fs=foundations.filter(f=>f.zone===id);const ms=fs.map(f=>forecastMetrics(f));const progress=Math.round(ms.reduce((n,m)=>n+m.progress,0)/ms.length);const late=ms.filter(m=>m.delay>0);const behind=ms.filter(m=>m.underPlan);const worst=late.length?Math.max(...late.map(m=>m.delay)):0;const s=zoneStatus(id);return `<article class="zone-card ${s}" data-zone-card="${id}"><header><strong>${z.name}</strong><span>${labels[s]}</span></header><h3>${z.area}</h3><p>${z.period}<br>${z.scope}</p><div class="zone-meter"><i style="width:${progress}%"></i></div><footer><span>KL bình quân: ${progress}%</span><span>${behind.length?`${behind.length} móng hụt KH`:worst?`Trễ tối đa +${worst} ngày`:'Đang bám KH'}</span></footer></article>`}).join('')}
function renderRisks(){const risks=foundations.map(f=>({f,m:forecastMetrics(f)})).filter(x=>x.m.status!=='green').sort((a,b)=>severity[b.m.status]-severity[a.m.status]||(a.m.progressGap-b.m.progressGap)||(b.m.delay||0)-(a.m.delay||0));document.getElementById('riskCount').textContent=`${risks.length} điểm`;document.getElementById('riskList').innerHTML=risks.length?risks.slice(0,7).map(x=>{const tag=x.m.underPlan?`Hụt ${Math.abs(x.m.progressGap).toFixed(1)}%${x.m.delay>0?` · +${x.m.delay} ngày`:''}`:x.m.delay==null?'Thiếu năng suất':x.m.delay>0?`+${x.m.delay} ngày`:'Cận hạn';return `<div class="risk-list-item ${x.m.status}" data-risk="${x.f.id}"><i></i><div><strong>${escapeHtml(x.f.name)}</strong><span>TH ${x.m.progress.toFixed(1)}% / KH ${x.m.plannedProgress.toFixed(1)}% · Đích ${formatDate(x.f.plan)}${x.m.forecast?' · DB '+formatDate(x.m.forecast):''}</span></div><b>${tag}</b></div>`}).join(''):'<div class="no-risk">Không có móng hụt kế hoạch hoặc dự báo trễ tại ngày kiểm soát.</div>'}
function renderDetail(id){
  const f=foundations.find(x=>x.id===id);if(!f)return;const d=state.items[id],m=forecastMetrics(f);document.getElementById('emptyState').classList.add('hidden');document.getElementById('detailContent').classList.remove('hidden');document.getElementById('detailId').value=id;document.getElementById('detailZone').textContent=`${zones[f.zone].name.toUpperCase()} · ${zones[f.zone].area}`;document.getElementById('detailName').textContent=f.name;const badge=document.getElementById('detailStatus');badge.textContent=labels[m.status];badge.className=`large-status ${m.status}`;document.getElementById('detailPlan').textContent=formatDate(f.plan);document.getElementById('detailForecast').textContent=formatDate(m.forecast);document.getElementById('detailVariance').textContent=m.delay==null?'Chưa đủ dữ liệu':m.delay<=0?'Đúng hạn':`+${m.delay} ngày`;document.getElementById('detailMessage').textContent=m.underPlan?`Đã triển khai nhưng đang hụt ${Math.abs(m.progressGap).toFixed(1)} % so với kế hoạch tại ngày kiểm soát.${m.requiredRate!=null?` Cần đạt ${m.requiredRate.toFixed(1)}%/ngày để về đích.`:''}`:m.rate>0?`Dự báo theo ${m.rateSource}, còn ${(100-m.progress).toFixed(1)}% khối lượng.`:(m.progress>=100?'Khối lượng đã hoàn thành.':'Cần ít nhất một cập nhật có khối lượng và thời gian thực hiện để tính năng suất.');document.getElementById('plannedProgress').textContent=m.plannedProgress.toFixed(1)+'%';document.getElementById('actualProgress').textContent=m.progress.toFixed(1)+'%';document.getElementById('actualRate').textContent=m.rate>0?m.rate.toFixed(1)+'%/ngày':'—';document.getElementById('spiValue').textContent=m.spi==null?'—':m.spi.toFixed(2);const gap=document.getElementById('progressGap');gap.textContent=(m.progressGap>=0?'+':'')+m.progressGap.toFixed(1)+'%';gap.className=m.progressGap<-5?'behind':'ahead';document.getElementById('requiredRate').textContent=m.requiredRate==null?'Quá hạn':m.requiredRate.toFixed(1)+'%/ngày';document.getElementById('stageInput').value=d.stage;document.getElementById('startInput').value=m.start;document.getElementById('totalQtyInput').value=m.total;document.getElementById('doneQtyInput').value=m.done;document.getElementById('unitInput').value=d.unit||'%';document.getElementById('progressOutput').textContent=m.progress.toFixed(1)+'%';document.getElementById('noteInput').value=d.note||'';document.getElementById('historyNote').textContent=m.points.length?`Lịch sử: ${m.points.slice(-3).map(p=>`${shortDate(p.date)} · ${p.doneQty} ${d.unit||'%'}`).join('  |  ')}`:'Chưa có lịch sử cập nhật khối lượng.';
}
function selectFoundation(id){selectedId=id;render();document.getElementById('detailCard').scrollIntoView({behavior:'smooth',block:'nearest'})}
document.addEventListener('click',e=>{const m=e.target.closest('[data-foundation]');if(m)selectFoundation(m.dataset.foundation);const r=e.target.closest('[data-risk]');if(r)selectFoundation(r.dataset.risk);const z=e.target.closest('[data-zone],[data-zone-card]');if(z){const id=z.dataset.zone||z.dataset.zoneCard;zoneFilter=zoneFilter===id?'all':id;document.querySelectorAll('[data-zone-filter]').forEach(b=>b.classList.toggle('active',b.dataset.zoneFilter===zoneFilter));render()}const tab=e.target.closest('[data-zone-filter]');if(tab){zoneFilter=tab.dataset.zoneFilter;document.querySelectorAll('[data-zone-filter]').forEach(b=>b.classList.toggle('active',b===tab));render()}});
document.getElementById('controlDate').onchange=e=>{state.controlDate=e.target.value;save('Đã đổi ngày kiểm soát')};document.getElementById('todayBtn').onclick=()=>{const d=new Date();state.controlDate=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');save('Đã về ngày hôm nay')};
function updateCalculatedProgress(){const total=Math.max(.01,+document.getElementById('totalQtyInput').value||100),done=Math.max(0,+document.getElementById('doneQtyInput').value||0);document.getElementById('progressOutput').textContent=(clamp(done/total*100,0,100)).toFixed(1)+'%'}document.getElementById('totalQtyInput').oninput=updateCalculatedProgress;document.getElementById('doneQtyInput').oninput=updateCalculatedProgress;document.getElementById('stageInput').onchange=e=>{if(e.target.value==='done'){document.getElementById('doneQtyInput').value=document.getElementById('totalQtyInput').value;updateCalculatedProgress()}};
document.getElementById('updateForm').onsubmit=e=>{e.preventDefault();const id=document.getElementById('detailId').value,d=state.items[id];const total=Math.max(.01,+document.getElementById('totalQtyInput').value||100);let done=clamp(+document.getElementById('doneQtyInput').value||0,0,total);const stage=document.getElementById('stageInput').value;if(stage==='done')done=total;const history=[...(d.history||[])];const existing=history.findIndex(p=>p.date===state.controlDate);const point={date:state.controlDate,doneQty:done};existing>=0?history[existing]=point:history.push(point);state.items[id]={...d,stage,start:document.getElementById('startInput').value||zones[foundations.find(f=>f.id===id).zone].start,totalQty:total,doneQty:done,unit:document.getElementById('unitInput').value.trim()||'%',note:document.getElementById('noteInput').value.trim(),history};save()};
document.getElementById('exportBtn').onclick=()=>{const report={title:'CN8-2 BF2 Foundation Productivity Forecast',exportedAt:new Date().toISOString(),...state,foundations};const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`CN8-2-BF2-forecast-${state.controlDate}.json`;a.click();URL.revokeObjectURL(a.href);toast('Đã xuất dữ liệu dự báo')};document.getElementById('importFile').onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());if(!x.items)throw new Error();localStorage.setItem(KEY,JSON.stringify(x));state=load();save('Đã nhập dữ liệu dự báo')}catch{toast('Tệp dữ liệu không hợp lệ')}e.target.value=''};
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(window.__t);window.__t=setTimeout(()=>el.classList.remove('show'),2200)}
render();
window.parent.postMessage({ type: 'IFRAME_READY' }, '*');
iframeReadyInterval = setInterval(() => {
    if (!hasLoadedFromFirebase) {
        window.parent.postMessage({ type: 'IFRAME_READY' }, '*');
    } else {
        clearInterval(iframeReadyInterval);
        iframeReadyInterval = null;
    }
}, 500);
