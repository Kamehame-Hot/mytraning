const PLAN={
"월":[["고블릿 스쿼트","2~3세트 × 12회"],["케틀벨 데드리프트","2~3세트 × 12회"],["덤벨 런지","2세트 × 좌우 10회"],["제자리멀리뛰기","4세트 × 3회"],["카프 레이즈","3세트 × 15회"],["하체 스트레칭","5~10분"]],
"화":[["조깅 + 걷기 인터벌","20~25분 · 주차별 진행"],["윗몸일으키기","3세트 × 현재 최대 횟수의 50~60%"],["플랭크","3세트 × 30초"]],
"수":[["덤벨 로우","3세트 × 12회"],["해머 컬","3세트 × 12회"],["케틀벨 수트케이스 홀드","3세트 × 30초"],["파머 홀드","3세트 × 30초"],["케틀벨 루마니안 데드리프트","3세트 × 12회"],["버드독","좌우 10회"]],
"목":[["빠르게 걷기","30분"],["가벼운 조깅 (선택)","5~10분"],["전신 가동성·좌전굴 스트레칭","10분"]],
"금":[["스쿼트","3세트 × 12회"],["덤벨 루마니안 데드리프트","3세트 × 12회"],["제자리멀리뛰기","4세트 × 3회"],["윗몸일으키기","3세트"],["플랭크","3세트 × 30초"]],
"토":[["달리기 훈련","주차별 조깅·걷기 계획"],["왕복오래달리기 연습","기초 체력에 맞춰 짧게"],["윗몸일으키기","가볍게 2세트"],["스트레칭","10분"]],
"일":[["회복 산책","선택 · 20~30분"],["가벼운 스트레칭","10분"]]
};
const DAYS=["월","화","수","목","금","토","일"];
const KEY="firefighterTrainingRecordsV1";
let records=load(), selectedDate=localDate(new Date());
const $=id=>document.getElementById(id);
function localDate(d){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return `${y}-${m}-${day}`;}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}}
function saveAll(){localStorage.setItem(KEY,JSON.stringify(records))}
function dayOf(date){const d=new Date(date+"T12:00:00").getDay();return ["일","월","화","수","목","금","토"][d]}
function getRecord(date){return records[date]||{items:{},note:""}}
function setRecord(date,r){records[date]=r;saveAll()}
function render(){
 $("datePicker").value=selectedDate;
 const day=dayOf(selectedDate),list=PLAN[day],r=getRecord(selectedDate);
 $("workoutTitle").textContent=day+"요일 훈련";
 $("sessionType").textContent=(day==="목"||day==="일")?"회복·유산소":"훈련일";
 $("dayLabel").textContent=selectedDate+" · "+day+"요일";
 $("days").innerHTML=DAYS.map(d=>`<button class="day ${d===day?"active":""}" data-day="${d}">${d}</button>`).join("");
 document.querySelectorAll(".day").forEach(b=>b.onclick=()=>{const dt=new Date(selectedDate+"T12:00:00");const current=dayOf(selectedDate);const offset=DAYS.indexOf(b.dataset.day)-DAYS.indexOf(current);dt.setDate(dt.getDate()+offset);selectedDate=localDate(dt);render()});
 $("exerciseList").innerHTML=list.map(([name,goal],i)=>{const v=r.items[i]||{};return `<div class="exercise"><div class="exercise-top"><input type="checkbox" data-check="${i}" ${v.done?"checked":""}><div class="exercise-name">${name}<div class="goal">목표: ${goal}</div></div></div><input class="actual" data-actual="${i}" placeholder="실제 수행량 (예: 3세트 / 12회)" value="${escapeHtml(v.actual||"")}"></div>`}).join("");
 $("note").value=r.note||"";
 document.querySelectorAll("[data-check]").forEach(el=>el.onchange=()=>{const rr=getRecord(selectedDate);rr.items[el.dataset.check]={...(rr.items[el.dataset.check]||{}),done:el.checked,actual:document.querySelector(`[data-actual="${el.dataset.check}"]`).value};setRecord(selectedDate,rr);updateProgress()});
 document.querySelectorAll("[data-actual]").forEach(el=>el.oninput=()=>{const rr=getRecord(selectedDate);rr.items[el.dataset.actual]={...(rr.items[el.dataset.actual]||{}),actual:el.value,done:document.querySelector(`[data-check="${el.dataset.actual}"]`).checked};setRecord(selectedDate,rr)});
 $("note").oninput=()=>{const rr=getRecord(selectedDate);rr.note=$("note").value;setRecord(selectedDate,rr)};
 updateProgress();renderWeek();
}
function updateProgress(){const list=PLAN[dayOf(selectedDate)],r=getRecord(selectedDate),n=list.filter((_,i)=>r.items[i]?.done).length,p=Math.round(n/list.length*100);$("doneCount").textContent=`${n}/${list.length}`;$("percent").textContent=p+"%";$("progressBar").style.width=p+"%";}
function renderWeek(){
 const ws=$("weekSelect");if(!ws.options.length)for(let i=1;i<=13;i++){const o=document.createElement("option");o.value=i;o.textContent=i+"주차";ws.append(o)}
 const start=new Date(selectedDate+"T12:00:00");const monday=(start.getDay()+6)%7;start.setDate(start.getDate()-monday);
 let html="",all=0,done=0;
 for(let i=0;i<7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const ds=localDate(d),day=dayOf(ds),r=getRecord(ds),n=PLAN[day].filter((_,j)=>r.items[j]?.done).length;all+=PLAN[day].length;done+=n;html+=`<div class="history-item"><div class="row"><strong>${ds} (${day})</strong><span>${n}/${PLAN[day].length} 완료</span></div><div class="progress"><span style="width:${Math.round(n/PLAN[day].length*100)}%"></span></div></div>`}
 $("weekSummary").innerHTML=`<div class="row"><strong>이번 주 완료율</strong><strong>${Math.round(done/all*100)}%</strong></div><div class="progress"><span style="width:${Math.round(done/all*100)}%"></span></div>${html}`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("datePicker").onchange=e=>{selectedDate=e.target.value;render()};
$("saveBtn").onclick=()=>{const r=getRecord(selectedDate);document.querySelectorAll("[data-actual]").forEach(el=>{r.items[el.dataset.actual]={...(r.items[el.dataset.actual]||{}),actual:el.value,done:document.querySelector(`[data-check="${el.dataset.actual}"]`).checked}});r.note=$("note").value;setRecord(selectedDate,r);alert("기록을 저장했어.")};
$("resetBtn").onclick=()=>{if(confirm("선택한 날짜의 기록을 초기화할까?")){delete records[selectedDate];saveAll();render()}};
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(records,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="소방체력훈련기록-백업.json";a.click();URL.revokeObjectURL(a.href)};
$("importBtn").onclick=()=>$("importFile").click();
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!data||typeof data!=="object")throw Error();if(confirm("현재 기록을 불러온 백업으로 교체할까?")){records=data;saveAll();render();alert("백업을 불러왔어.")}}catch{alert("백업 파일을 읽을 수 없어.")}e.target.value=""};
render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
