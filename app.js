(() => {
'use strict';
if(typeof Voyage==='undefined'||typeof Archive==='undefined')return;
const {cards:C,NAMES:N,sum,zero,TIERS,LEVELS,score,price,preview,rank,discount}=Voyage;
const $=id=>document.getElementById(id), app=$('app'), panel=/** @type {HTMLDialogElement} */ ($('panel'));
const esc=x=>String(x).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const paths={
 play:'M7 4 20 12 7 20Z',book:'M12 6Q6 2 2 5V20Q6 17 12 21Q18 17 22 20V5Q18 2 12 6V21',
 tune:'M3 7H8M12 7H21M3 17H13M17 17H21M10 4V10M15 14V20',
 arrow:'M4 12H20M14 6 20 12 14 18',back:'M20 12H4M10 6 4 12 10 18',
 users:'M4 20V18Q4 14 9 14Q14 14 14 18V20M18 14Q21 15 21 19M9 4A4 4 0 1 0 9 12A4 4 0 1 0 9 4M16 5Q21 8 16 11',
 time:'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 7V12L15 14',
 log:'M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14',
 ship:'M2 16H22L18 21H6ZM12 3L4 13H12ZM15 5L20 13H15Z',
 star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 flag:'M5 22V4C11 0 13 8 20 4V14C13 18 11 10 5 14',
 x:'M5 5L19 19M5 19L19 5',minus:'M5 12H19',plus:'M5 12H19M12 5V19',
 on:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 off:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12M12 9A3 3 0 1 1 12 15A3 3 0 1 1 12 9',
 anchor:'M12 8V22M3 13Q4 21 12 22Q20 21 21 13L18 15M3 13L6 15M12 2A3 3 0 1 0 12 8A3 3 0 1 0 12 2M7 11H17',
 map:'M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21',
 check:'M4 12L10 18L21 5',
 wave:'M2 14Q6 9 10 13T18 13L22 11M2 19Q6 14 10 18T18 18L22 16M4 9Q9 3 15 8',
 air:'M3 8H13C18 8 17 2 13 4M2 12H19C23 12 22 6 19 7M4 16H13C18 16 16 22 12 20',
 sun:'M12 7A5 5 0 1 1 12 17A5 5 0 1 1 12 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5',
 fire:'M11 2Q20 9 19 15Q18 22 12 22Q4 22 5 13L8 9L9 13Q13 9 11 2ZM12 21Q9 18 13 14Q16 20 12 21',
 moon:'M13 3A9.3 9.3 0 1 0 21 15A8.5 8.5 0 0 1 13 3Z'
};
const ico=(x,w=20)=>`<svg viewBox="0 0 24 24" aria-hidden="true" width="${w}" height="${w}" fill="${['play','star','moon'].includes(x)?'currentColor':'none'}" stroke="currentColor" stroke-width="${['play','star','moon'].includes(x)?1.4:2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[x]}"/></svg>`;
const orb=(c,size=24)=>`<span class="orb c${c}" role="img" aria-label="${N[c]}" title="${N[c]}" style="--o:${size}px">${ico(['wave','air','sun','fire','moon'][c],size*.73)}</span>`;
const btn=(a,t,cls='',extra='')=>`<button class="${cls}" data-a="${a}" ${extra}>${t}</button>`;
const iconBtn=(a,t,i)=>btn(a,ico(i),'icon',`aria-label="${t}" title="${t}"`);
const amounts=xs=>xs.map((x,i)=>x?`<span class="amt">${orb(i,21)}${x}</span>`:'').join('')||'무료';
const art=(id,cls='')=>`<span class="art ${cls}" style="--x:${C[id].art%3*50}%;--y:${Math.floor(C[id].art/3)*50}%"></span>`;
const mark=`<svg class="mark" viewBox="0 0 180 74" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 47H55M125 47H175M20 47L26 44 32 47 26 50Z M148 47L154 44 160 47 154 50Z"/><circle cx="90" cy="38" r="31" stroke-dasharray="1.2 4"/><circle cx="90" cy="38" r="26"/><path d="M91 16A23 23 0 1 0 110 51A21 21 0 0 1 91 16Z" fill="currentColor"/><path d="M100 23L102 33 110 35 102 37 100 44 98 37 91 35 98 33Z M90 0L93 7 90 12 87 7Z" fill="currentColor"/></svg>`;
const KEY=Archive.key, SOUND='moonroute-audio';
let s=null,raw=null,screen='home',locked=false,modal='',selection=[],timer,toastTimer,focusEl,storage=true,invalid=false,sound=false,context,guided=true;
let cfg,legacy,selectedId,askAction,saveAgain,shared=false,version=0,wide=false;
let drops=[];
let parents=[],search,drill,collapsed=false;
const levels=['입문','쉬움','보통','어려움'];
const showLevel=x=>levels[LEVELS.indexOf(x)];
const baseConfig=()=>({mode:'ai',level:'starter',goal:8,limit:false,names:['나','루나'],first:0});
function load(){
  invalid=false;storage=true;legacy={};
  try{
    raw=localStorage.getItem(KEY);
    for(const [i,key] of [Archive.v1,Archive.previous].entries()){
      const old=localStorage.getItem(key);
      if(raw===null&&Archive.shared(old)){localStorage.setItem(KEY,old);raw=old;}
      if(old&&!Archive.shared(old)){
        try{const item=JSON.parse(old);if(item?.schema===i+1)legacy[i+1]=item;}catch{/* 이전 기록을 그대로 둔다. */}
      }
    }
  }catch{storage=false;raw=null;}
  try{sound=localStorage.getItem(SOUND)==='1'}catch{sound=false}
  shared=Archive.shared(raw);
  try{s=raw!==null&&!shared?Voyage.validate(JSON.parse(raw)):null;}catch{invalid=true;s=null;}
}
function resetPrivate(){
  version++;cfg=null;selectedId=null;askAction=null;saveAgain=null;search=null;drill=null;
  clearNotice();
}
function remember(render){
  parents.push({render,top:panel.scrollTop,button:document.activeElement?.getAttribute('data-a')});
}
/** @param {string} key @param {HTMLElement} [root] */
function focusAction(key,root=panel){
  const button=/** @type {HTMLElement} */(root.querySelector('[data-a="'+key+'"]:not([disabled])'));
  button?.focus({preventScroll:true});
  return button;
}
function tone(seq=[523,784]){
  if(!sound)return;
  try{
    context=context||new (window.AudioContext||window['webkitAudioContext'])();
    if(context.state==='suspended')context.resume();
    seq.forEach((n,i)=>{
      const o=context.createOscillator(),gain=context.createGain(),t=context.currentTime+.095*i;
      o.frequency.value=n;o.connect(gain);gain.connect(context.destination);
      gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.065,t+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.45);o.start(t);o.stop(t+.5);
    });
  }catch{sound=false;announce("소리를 재생할 수 없어 효과음을 껐어요.");}
}
function clearNotice(){
  clearTimeout(toastTimer);$('live').textContent='';
}
function announce(text){
  clearTimeout(toastTimer);$('live').textContent=text;
  toastTimer=setTimeout(()=>$('live').textContent='',2300);
}
function close(){
  if(modal==='log'&&search)search.top=panel.scrollTop;
  parents=[];if(panel.open)panel.close();modal='';panel.innerHTML='';
  if(focusEl?.isConnected)focusEl.focus({preventScroll:true});focusEl=null;
}
function popup(type,title,content,canClose=true){
  if(!panel.open)focusEl=document.activeElement;
  modal=type;
  panel.innerHTML=`<div class="modalhead"><h2 id="heading">${title}</h2>${canClose?iconBtn('close','닫기','x'):''}</div>${content}`;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  const first=/** @type {HTMLElement} */ (panel.querySelector('[autofocus],button:not([disabled])'));
  first?.focus({preventScroll:true});
}
function ask(text,ok,action){
  if(modal==='setup')remember(setup);
  if(modal==='tools')remember(tools);
  askAction=action;
  popup('ask','확인해 주세요',`<p>${text}</p><div class="actions">${btn('close','취소','soft')}${btn('ok',ok,'primary')}</div>`);
}
function titleSound(){return iconBtn('sound',sound?'효과음 끄기':'효과음 켜기',sound?'on':'off')}
function home(){
  clearTimeout(timer);close();resetPrivate();screen='home';locked=false;selection=[];
  app.className='home';document.body.className='lobby';
  const resume=s&&s.phase!=='end';
  app.innerHTML=`<div class="soundtop">${btn('tools',ico('tune',17)+(shared?'공용 기기':'수업·저장'),'toolmenu')}<button class="toolmenu" data-ys-install>📲 <span class="ys-w">앱 </span>설치</button><button class="toolmenu" data-qr aria-label="QR 코드로 접속">📱 QR</button>${titleSound()}</div>
  <section class="welcome">${mark}
  <h1>달빛 항로</h1><div class="eng">하늘섬의 초대 · 3.0</div>
  <p>자원을 모아 항구를 사고, 섬의 의뢰를 완성해요!</p>
  <div class="menu">
    ${btn(resume?'resume':'quick',ico(resume?'ship':'play',22)+(resume?'이어하기':'AI와 첫 항해 · 8점')+ico('arrow',19),'primary big')}
    ${resume?`<small>${s.config.mode==='ai'?'AI 대전':'한 기기 대전'} · ${s.seats.length}인 · ${s.round}라운드 · 목표 ${s.config.goal}점</small>`:''}
    ${btn('setup',ico('users')+(resume?'새 게임 설정':'다른 항해 · 설정')+'<small>2~4인</small>','secondary big')}
    <div class="homehelp">${btn('practice',ico('map',18)+'구매 연습','quiet')}${btn('rules',ico('book',18)+'게임 방법','quiet')}</div>
    ${!s&&!shared&&Object.keys(legacy).length?btn('tools','이전 경기 백업 안내','quiet'):''}
    ${s&&s.phase==='end'?btn('result','지난 결과 보기','quiet'):''}
    ${shared?btn('switch','사용자 전환 · 경기 지우기','quiet'):''}
  </div>${shared?'<p class="warn">공용 기기 · 새로고침하면 경기가 사라져요.</p>':''}${!storage||invalid?`<p class="warn" role="alert">${invalid?'저장 기록을 읽지 못했어요. 원본을 보존했어요. 수업·저장에서 다시 확인하세요.':'저장 공간을 사용할 수 없어 이번 창에서만 진행합니다.'}</p>`:''}
  </section><div class="footnote">${ico('users',16)} 2~4인 <i></i> ${ico('flag',16)} 8 · 12 · 20점 <i></i> ${ico('star',16)} 할인 모으기</div>
  <p class="ys-credit">© 2026 엽쌤. All rights reserved. · <a href="https://gmlduqzhd123-lab.github.io/YScode/">엽쌤의 다른 앱 보기 →</a></p>`;
  scrollTo(0,0);
}
const choices=(field,arr,val)=>`<div class="choices">${arr.map(([key,label])=>btn('set:'+field+':'+key,label,'pick '+(key==val?'chosen':''),'aria-pressed="'+(key==val)+'"')).join('')}</div>`;
function setup(){
  const bots=cfg.mode==='ai';let nameFields='';
  for(let i=0;i<(bots?1:cfg.count);i++)nameFields+=`<label class="nameinput">${i+1}번 <input data-name="${i}" value="${esc(cfg.names[i]||'')}" maxlength="9" placeholder="${bots?'나':(i+1)+'번 선장'}" autocomplete="off"></label>`;
  const nums=Array.from({length:cfg.count},(_,i)=>[i,(i+1)+'번'+(bots&&i?' AI':'')]);
  popup('setup','게임 설정',`
  <h3>플레이 방식</h3>${choices('mode',[['ai','AI와 연습'],['local','한 기기로 함께']],cfg.mode)}
  <h3>전체 인원</h3>${choices('count',[2,3,4].map(x=>[x,x+'명']),cfg.count)}
  <h3>항해 선택</h3>${choices('goal',Voyage.GOALS.map(goal=>[goal,Voyage.modes[goal].name+'<br>'+goal+'점']),cfg.goal)}
  <p class="modehelp">${cfg.goal===8?'개인 의뢰 1개 · 넉넉한 자원 · 자동 힌트':cfg.goal===12?'공동 의뢰 3개 · 할인 전용 항구 등장':'공동 의뢰 4개 · 더 적은 자원으로 도전'}</p>
  ${cfg.goal===20?btn('limit',ico('check',17)+'보관함 10칸 제한 '+(cfg.limit?'켜짐':'꺼짐'),'pick full '+(cfg.limit?'chosen':''),'aria-pressed="'+cfg.limit+'"'):''}
  ${bots?'<h3>AI 난이도</h3>'+choices('level',LEVELS.map((level,i)=>[level,levels[i]]),cfg.level):''}
  ${shared?'<p>공용 기기에서는 번호로 참여해요. 경기는 저장되지 않아요.</p>':'<h3>선장 별명 <small>선택 · 최대 9자</small></h3><div class="names">'+nameFields+'</div>'}
  <h3>첫 차례</h3>${choices('first',nums,cfg.first)}
  <p class="modehelp">${cfg.count===2?'두 번째 선장은':'마지막 두 선장은'} 출발할 때 일반 자원 1개를 받아요.</p>
  ${btn('start',ico('ship')+'항해 시작','primary full')}`);
}
function startConfig(){
  const names=Array.from({length:cfg.count},(_,i)=>
    cfg.mode==='ai'&&i?['','루나','노아','솔'][i]:cfg.names[i]?.trim().slice(0,9)||(cfg.mode==='ai'?'나':(i+1)+'번 선장'));
  begin({mode:cfg.mode,level:cfg.level,goal:cfg.goal,limit:cfg.goal===20&&cfg.limit,first:cfg.first,names:names.map((n,i)=>names.filter(x=>x===n).length>1?n+' · '+(i+1):n)});
}
function begin(config){
  const go=()=>{guided=true;search=null;storeState(Voyage.create(config),true)};
  if(invalid||s?.phase&&s.phase!=='end')ask('새 게임을 시작하면 이전 경기가 사라져요. 되돌릴 수 없어요.','새 게임 시작',go);
  else go();
}
function rules(){
 const g=s?.config.goal||8;
 popup('rules','게임 방법',`
   <p class="intro"><b>${Voyage.modes[g].name} · ${g}점</b>을 향해 출발해요. 차례마다 한 가지를 골라요.</p>
   <div class="guide"><b>1</b><p><strong>자원 두 개 모으기</strong>창고에서 같은 종류나 다른 종류를 두 번 눌러요. 쓴 자원은 창고로 돌아와요. 한 바퀴 돌면 ${g===8?'두 개 미만인 종류에':'빈 곳에'} 하나씩 보급해요. 두 개도 못 모으면 바로 보급해요.</p></div>
   <div class="guide"><b>2</b><p><strong>항구 구매하기</strong>왼쪽 위는 점수, 오른쪽 위는 계속 받는 할인, 아래는 할인 후 가격이에요. 초록 체크는 지금 살 수 있다는 뜻이에요. ${g!==8?'0점 항구는 자원 하나로 할인부터 얻을 수 있어요.':''}</p></div>
   <div class="guide"><b>3</b><p><strong>항구 예약하기</strong>두 곳까지 나만 살 수 있게 맡아 둬요. 창고에 달빛이 남아 있으면 하나를 받아요. 부족한 자원을 자동으로 대신해요.</p></div>
   <h3>목표와 의뢰</h3><p>항구를 눌러 목표로 정하면 준비할 자원을 알려 줘요. 차례는 그대로이고 친구도 살 수 있어요. 눈 모양은 다른 선장도 살 수 있다는 뜻이에요.</p>
   <p>${g===8?'개인 의뢰는 누구든 완성하면 보상을 받아요.':'공동 의뢰는 먼저 완성한 한 명만 점수를 받아요.'} 의뢰 조건을 누르면 내 진행 상황이 보여요.</p>
   ${s?.config.limit?'<p>달빛 포함 10칸이에요. 넘치면 수집 전에 돌려줄 자원을 정해요. 가득 차면 예약할 때 달빛을 받지 않아요.</p>':''}
   <h3>출발과 마지막 라운드</h3><p>늦게 출발하는 선장에게 일반 자원 하나를 미리 줘요. 2인일 때는 두 번째 선장, 3~4인일 때는 뒤의 두 선장이 받아요.</p><p>누군가 ${g}점 이상이 되면 남은 선장까지 한 번씩 마치고 가장 높은 점수가 이겨요. ${g===8?'동점이면 함께 이겨요.':'동점이면 적은 항구로 이 점수를 낸 선장이 이겨요. 개수까지 같으면 공동 승리예요.'}</p>
   ${btn('practice',ico('book')+'구매 연습','secondary full')}${btn('close','알겠어요','primary full')}`);
}
const pts=id=>Voyage.points(id,s.config.goal);
const costOf=id=>Voyage.needs(id,s.config.goal);
const quote=(p,id)=>price(p,id,s.config.goal);
const totalOf=p=>score(p,s.config.goal);
const resultOf=(p,id)=>preview(p,id,s);
const contenders=(p,id)=>s.market.includes(id)?s.seats.filter(x=>x!==p&&quote(x,id).ok):[];
const goalTitle=()=>Voyage.modes[s.config.goal].name;
const getsAid=i=>(i-s.config.first+s.seats.length)%s.seats.length>=Math.floor(s.seats.length/2);
function missionStrip(p){
 const personal=s.config.goal===8;
 const badges=s.missions.map(mid=>{
   const m=Voyage.missions[mid],q=Voyage.progress(p,mid),owner=Voyage.owner(s,mid,p);
   const text=owner?(owner===p?'내가 달성':esc(owner.name)+' 달성'):q.count+'/'+q.total;
   const compact=owner?(owner===p?'획득':'완료'):text;
   const icons=q.need.map((qty,i)=>qty?`<span class="reqbit">${i<4?orb(i,16):TIERS[i-4]}${qty}</span>`:'').join('');
   return `<span class="request ${owner?'done':''}">${ico(owner?'check':'flag',16)}<strong>${m.name}</strong> <b>+${m.value}</b>
     ${!owner?'<span class="reqbits">'+icons+'</span>':''}<small class="longstat">${text}</small><small class="shortstat">${compact}</small>
     <span class="track"><i style="width:${owner?100:100*q.count/q.total}%"></i></span></span>`;
 }).join('');
 return btn('missions',`<span class="questname">${ico('map',18)}${personal?'개인':'공동'} 의뢰</span>${badges}${ico('arrow',16)}`,'requests size'+s.missions.length);
}
function requests(){
 const p=own();
 const list=s.missions.map(mid=>{
   const m=Voyage.missions[mid],q=Voyage.progress(p,mid),who=Voyage.owner(s,mid,p);
   const rows=q.need.map((n,i)=>n?`<div class="reqline">${i<4?orb(i,21)+N[i]+' 할인':ico('anchor',20)+TIERS[i-4]+' 항구'} <strong>${q.got[i]}/${n}</strong> ${q.got[i]===n?ico('check',18):'+'+(n-q.got[i])+' 필요'}</div>`:'').join('');
   const status=who?esc(who.name)+' 달성':q.left+'개 남음';
   return `<div class="reqcard"><div class="label"><h3>${m.name} · +${m.value}점</h3><span>${status}</span></div>${rows}</div>`;
 }).join('');
 popup('missions','하늘섬 의뢰',`<p>${s.config.goal===8?'내 의뢰예요. 친구와 따로 점수를 받아요.':'먼저 완성한 한 명이 보상을 받아요.'} 항구를 사서 아래 조건을 채우면 자동으로 점수가 올라요.</p>${list}${btn('close','게임판으로','primary full')}`);
}
function targetLine(p){
 const id=p.target;
 if(id<0)return `<span class="badgegoal">${p.lost?'다른 선장이 목표 항구를 가져갔어요.':ico('flag',14)+' 항구를 눌러 목표로 정해요'}</span>`;
 const q=quote(p,id);
 return btn('target',ico('flag',16)+C[id].name+' · '+(q.ok?'구매 가능':q.short+'개 부족')+ico('arrow',14),'badgegoal pinned',me().bot?'disabled':'');
}
function showPlan(){
 const p=me(),id=p.target;
 if(id<0)return;
 const q=quote(p,id),v=Voyage.view(s);
 const rows=q.need.map((n,i)=>n?`<div class="reqline">${orb(i,23)} ${N[i]}<strong>${Math.min(p.stock[i],n)} / ${n}</strong> ${q.missing[i]?q.missing[i]+'개 부족':ico('check',18)+' 준비 완료'}</div>`:'').join('');
 const picks=Voyage.gather(v,id).picks;
 selectedId=id;
 popup('target','내 목표 항구',`<div class="example">${art(id,'mini')}<b>${C[id].name} · ${pts(id)}점</b></div>
   <div class="reqcard">${rows||'할인으로 무료 구매!'}</div>
   ${q.pay[4]?'<p>달빛 '+q.pay[4]+'개를 자동으로 써요.</p>':''}
   <p>${q.ok?'지금 살 수 있어요.':'남은 자원 '+q.short+'개 · 이번에는 '+picks.map(i=>N[i]).join(' + ')+' 모으기를 추천해요.'}</p>
   <div class="actions">${btn('unpin','목표 해제','soft')}${btn('details','항구 보기','primary')}</div>`);
}
function giveBackDialog(reset=true){
 const p=me(),n=Voyage.overflow(s,p);
 if(reset)drops=Voyage.giveBack(s,p,p.target);
 popup('drops','보관함 10칸',`<p>${selection.map(i=>N[i]).join(' + ')}을 모으려면 가지고 있던 자원 ${n}개를 창고로 돌려주세요. 점수는 그대로예요.</p>
   <div class="lessonbank">${p.stock.slice(0,4).map((v,i)=>btn('drop:'+i,orb(i,24)+N[i]+' '+v,'pick',v>drops.filter(x=>x===i).length&&drops.length<n?'':'disabled')).join('')}</div>
   <p role="status">반납 ${drops.length}/${n} · ${drops.map(i=>N[i]).join(' + ')||'돌려줄 자원을 골라요.'}</p>
   <div class="actions">${btn('clearDrops','다시 선택','soft')}${btn('exchange','반납하고 수집','primary',drops.length===n?'':'disabled')}</div>`);
}
function explanation(){
 const logs=s.log.filter(l=>l.reason);
 popup('explain','AI의 생각',logs.map(l=>`<div class="reqcard"><b>${esc(s.seats[l.who].name)} · ${l.round}라운드</b><p>${esc(l.text)}</p>${esc(l.reason)}</div>`).join('')||'<p>AI가 행동하면 이유를 볼 수 있어요.</p>');
}
function me(){return s.seats[s.turn]}
function own(){return s.config.mode==='ai'?s.seats[0]:me()}
function active(){return screen==='board'&&!me().bot&&s.phase==='turn'&&!locked}
function stocks(p){
 const d=discount(p);
 return `<div class="ledger">
  <span></span>${N.map((name,i)=>`<span class="resname">${orb(i,22)}${name}</span>`).join('')}
  <b>내 자원</b>${p.stock.map(v=>`<strong>${v}</strong>`).join('')}
  <b>영구 할인</b>${d.map(n=>`<span class="savedamt">${n?'−'+n:'·'}</span>`).join('')}<small>만능</small>
 </div>`;
}
function inspect(i){
 const p=s.seats[i],v=totalOf(p),d=discount(p);
 const groups=d.map((n,color)=>{
   if(!n)return '';
   return `<h3>${orb(color,22)} ${N[color]} 할인 ${n}개</h3>`+p.route.filter(id=>C[id].bonus===color).map(id=>`<div class="rline">${art(id,'thumb')}<div>${C[id].name}<small>${TIERS[C[id].tier]} 항구</small></div><b>${pts(id)}점</b></div>`).join('');
 }).join('');
 popup('inspect',esc(p.name)+'의 항구',`<p>총 ${v.total}점 · 구매 ${p.route.length}곳 · 예약 ${p.hand.length}곳</p>
 ${stocks(p)}<div class="bill">항구 ${v.ports}점 · 의뢰 ${v.bonus}점</div><p>완료한 의뢰 · ${p.prizes.map(mid=>Voyage.missions[mid].name).join(', ')||'아직 없어요'}</p>
 ${groups||'<p>아직 구매한 항구가 없어요. 초급 항구부터 살펴보세요.</p>'}`);
}
function logRows(log,seats,filter){
 const term=filter.term.trim().toLocaleLowerCase('ko');
 const items=log.filter(row=>(filter.seat<0||row.who===filter.seat)&&
  (!term||(seats[row.who].name+' '+row.text).toLocaleLowerCase('ko').includes(term)));
 if(filter.oldest)items.reverse();
 return {count:items.length,html:items.map(l=>`<p class="logline"><small>${l.round}R · ${esc(seats[l.who].name)}</small>${esc(l.text)}</p>`).join('')};
}
function filterLog(){
 const rows=logRows(s.log,s.seats,search);
 $('matches').textContent=rows.count+'건';
 $('entries').innerHTML=rows.html||'<p>맞는 기록이 없어요. 검색을 초기화해 보세요.</p>';
}
function recordList(){
 if(!s.log.length){popup('log','항해 기록','<p>첫 행동을 확정하면 여기에 기록돼요.</p>');return;}
 search??={term:'',seat:-1,oldest:false};
 popup('log','항해 기록',`<p>최근 행동 20개 중 <b id="matches" role="status"></b></p>
 <input id="keyword" type="search" aria-label="별명 또는 행동 검색" value="${esc(search.term)}" maxlength="40" placeholder="별명 또는 행동 검색" autocomplete="off">
 <div class="logfilter"><select id="seat" aria-label="선장 선택"><option value="-1">모두</option>${s.seats.map((p,i)=>`<option value="${i}" ${search.seat===i?'selected':''}>${esc(p.name)}</option>`).join('')}</select>
 ${btn('sort',search.oldest?'오래된 순':'최신순','pick')}${btn('clear','초기화','quiet')}</div><div id="entries"></div>`);
 filterLog();
 if(search.top)panel.scrollTop=search.top;
}
// 수업용 예시는 실제 구매 계산을 사용하지만 경기와 저장 기록은 바꾸지 않는다.
function practice(step){
 if(step==='start'){
   if(modal==='rules'||modal==='tools')remember(modal==='rules'?rules:tools);
   drill={phase:1,picks:[],tip:''};
 }else if(step==='reset'){drill={phase:1,picks:[],tip:''}}
 else if(step==='buy'&&drill.phase===2)drill.phase=3;
 else if(step==='help')drill.tip='파란 파도 하나와 노란 햇살 하나를 눌러요.';
 else if(drill.phase===1){
   const i=Number(step);
   if(![0,2].includes(i)||drill.picks.includes(i))drill.tip='그 자원은 이미 충분해요. 카드에 필요한 다른 기호를 찾아보세요.';
   else{drill.picks.push(i);drill.tip='';if(drill.picks.length===2)drill.phase=2;}
 }
 const {phase,picks,tip}=drill;
 const demo=C.find(c=>c.bonus===1&&c.cost.join()==='1,0,1,0');
 const second=C.find(c=>c.tier===0&&c.cost[1]===1&&sum(c.cost)===2);
 const q=price({route:[demo.id],stock:zero()},second.id);
 const example=phase===3?second:demo;
 const title=['','자원 두 개 모으기','항구 구매하기','할인 확인하기'][phase];
 popup('practice','구매 연습 · '+phase+'/3',`
   <h3>${title}</h3>
   <p>${phase===1?'파도와 햇살을 하나씩 눌러 보세요.':phase===2?'준비 끝! 모은 자원으로 첫 항구를 사세요.':'첫 항구를 사서 1점과 바람 할인을 얻었어요.'}</p>
   <div class="example">${art(example.id,'mini')}<div><b>${example.name} · ${Voyage.points(example.id,8)}점</b>
   <p>원래 비용 ${amounts(example.cost)}</p>
   <p>${phase===3?'할인 후 '+amounts(q.need):'받는 할인 '+orb(example.bonus,22)+' '+N[example.bonus]+' −1'}</p></div></div>
   ${phase===1?`<div class="lessonbank">${N.slice(0,4).map((name,i)=>btn('practice:'+i,orb(i,32)+name,'pick '+(picks.includes(i)?'chosen':''),'aria-pressed="'+picks.includes(i)+'"')).join('')}</div>
   <p role="status">${tip||'모은 자원 '+picks.length+' / 2'}</p>${btn('practice:help','힌트 보기','quiet')}`:
   phase===2?btn('practice:buy','파도 1개와 햇살 1개로 구매','primary full'):`<p>다음 항구부터 ${orb(1,21)} 바람이 하나씩 덜 필요해요. 이 할인은 계속 남아요.</p>
   ${btn('practice:reset','다시 연습','quiet')}`}
   ${screen==='home'&&!s?btn('lessonPlay',phase===3?'입문 AI와 시작':'건너뛰고 시작',phase===3?'primary full':'quiet'):btn('close','연습 마치기','secondary full')}`);
 if(phase===1&&picks.length)focusAction('practice:'+(picks[0]===0?2:0));
 if(phase===2)focusAction('practice:buy');
 if(phase===3)focusAction('lessonPlay');
}
function card(id,p){
 if(id<0)return '<div class="emptydock">항구 없음</div>';
 const c=C[id],q=quote(p,id),rivals=contenders(p,id);
 const tag=p.hand.includes(id)?'예약':p.target===id?'목표':rivals.length?ico('eye',14)+'<span class="sr">다른 선장도 구매 가능</span>':'';
 const cost=q.need.some(Boolean)?amounts(q.need):'<span>무료</span>';
 return btn('card:'+id,`${art(id)}
  <span class="points">${ico('star',15)}${pts(id)}<span class="sr">점</span></span>
  <span class="reward"><span class="sr">영구 할인</span>${orb(c.bonus,23)}<span>−1</span></span>
  ${tag?'<span class="porttag">'+tag+'</span>':''}
  <span class="island">${c.name}</span>
  <span class="fare"><span class="sr">할인 후 비용</span>${cost}
    ${q.ok?'<b>'+ico('check',15)+'<span>구매</span><span class="sr">구매 가능</span></b>':'<span class="sr">자원 '+q.short+'개 부족</span>'}</span>`,
  'port'+(q.ok?' afford':'')+(p.hand.includes(id)?' booked':'')+(p.target===id?' marked':''),me().bot?'disabled':'');
}
function players(){
 return s.seats.map((o,i)=>{
   const v=totalOf(o).total;
   return btn('view:'+i,`<span class="avatar a${i}">${ico(o.bot?'ship':'flag',17)}</span>
    <span class="pname">${esc(o.name)}${o.bot?' · AI':''}<small>${s.round===1&&getsAid(i)?'출발 보급 · '+N[s.aid]+' 1개':'구매 '+o.route.length+' · 예약 '+o.hand.length}</small></span>
    <b>${ico('star',15)}${v}<span class="sr">점, 항구 보기</span></b>
    <span class="meter"><i style="width:${100*v/s.config.goal}%"></i></span>`,
    'player '+(i===s.turn?'active':''));
 }).join('');
}
function hand(){
 const p=me();
 popup('hand','내 예약 · '+p.hand.length+'/2',`
  <p>공동 창고에 달빛 ${Voyage.moon(s)}개가 남았어요.</p>
  ${p.hand.length?'<p>예약한 항구를 눌러 구매하세요. 다른 사람은 이 항구를 살 수 없어요.</p>':'<p>아직 예약한 항구가 없어요. 원하는 항구를 누르고 다른 선장이 사기 전에 내 자리를 확보해요.</p>'}
  <div class="handgrid">${p.hand.map(id=>card(id,p)).join('')}</div>
  ${btn('close','게임판으로','secondary full')}`);
}
function advice(last){
 if(!me().bot&&me().lost)return '목표 항구를 다른 선장이 가져갔어요. 새 목표를 골라요.';
 if(last)return s.seats[last.who].name+' · '+last.text;
 return me().bot?'잠시 기다려 주세요.':'자원 두 개를 모으거나 항구를 눌러 보세요.';
}
function hint(show){
 const button=app.querySelector('.tipbtn');
 button.setAttribute('aria-pressed',String(show));
 app.querySelectorAll('.suggested').forEach(el=>el.classList.remove('suggested'));
 $('advice').textContent=show?tip():advice(s.log[0]);
}
function tip(){
 const p=me(),v=Voyage.view(s);
 const pick=p.target>=0?(quote(p,p.target).ok?{kind:'buy',id:p.target}:Voyage.gather(v,p.target)):
   Voyage.decide({...v,level:s.rev===0?'starter':'normal'},()=>.5);
 const id=pick.kind==='take'?pick.target:pick.id;
 const selector=me().hand.includes(id)?'[data-a="hand"]':'[data-a="card:'+id+'"]';
 app.querySelectorAll(selector).forEach(el=>el.classList.add('suggested'));
 if(pick.kind==='take')for(const i of pick.picks)app.querySelector('[data-a="pick:'+i+'"]').classList.add('suggested');
 if(pick.kind==='hold')return C[id].name+' 예약 · 달빛을 받아 다음 차례에 구매해요.';
 if(pick.kind==='buy')return C[id].name+' 구매 가능 · '+(resultOf(p,id).delta?resultOf(p,id).delta+'점을 얻어요.':'영구 할인을 얻어요.')+(me().hand.includes(pick.id)?' 내 예약을 열어 보세요.':'');
 return (me().hand.includes(pick.target)?'예약한 ':'')+C[pick.target].name+' 준비 · '+pick.picks.map(i=>N[i]).join(' + ')+' 모으기';
}
function board(reset=false){
 screen='board';document.body.className='atsea';app.className='sea';
 const p=own(),current=me(),ai=current.bot,last=s.log[0];
 const tiers=[2,1,0].map(t=>`<div class="tier tier${t}"><div class="tiername"><span aria-hidden="true">${'◆'.repeat(t+1)}</span>${TIERS[t]}</div>
   ${s.market.slice(t*3,t*3+3).map(id=>card(id,p)).join('')}</div>`).join('');
 const held=p.hand.filter(id=>quote(p,id).ok).length;
 const owner=s.seats.indexOf(p);
 const handShortcut=btn('hand',ico('anchor',16)+'예약 '+p.hand.length+'/2'+(held?' · 구매 가능':''),'shortcut inline',ai?'disabled':'');

 app.innerHTML=`<div class="shell">
   <header>${iconBtn('exit','홈으로','back')}<span class="brand">${ico('moon',22)}달빛 항로</span>
   <span class="round">${ico('flag',16)} ${goalTitle()} ${s.config.goal}점 <small>· ${s.config.mode==='ai'?showLevel(s.config.level)+' AI · ':''} ${s.round}라운드</small></span>
   <span class="tools">
    ${wide?btn('fold',ico('tune'),'icon','aria-label="보조 메뉴" aria-controls="secondary" aria-expanded="'+!collapsed+'"'):''}
    <span id="secondary" ${wide&&collapsed?'hidden':''}>${iconBtn('log','항해 기록','log')}${titleSound()}</span>
    ${iconBtn('rules','게임 방법','book')}</span></header>
   <div class="players n${s.seats.length}">${players()}</div>
   ${missionStrip(p)}
   ${s.last>=0?`<div class="finalcall" role="status">${ico('flag',16)} 마지막 라운드 · ${esc(s.seats[s.last].name)} 목표 도달! ${s.seats.length-s.rev%s.seats.length}명 남음</div>`:''}
   <div class="turn" role="status"><strong>${esc(current.name)}${ai?' AI가 고르는 중…':'의 차례'}</strong>
   <span id="advice">${esc(advice(last))}</span>
   ${last?.reason?btn('explain','왜?','why','aria-label="AI 행동 이유 보기"'):''}
   ${btn('tip',ico('sun',16)+'힌트','tipbtn',ai?'disabled':'aria-pressed="false"')}</div>
   <div class="board">
    <section class="market" aria-label="구매할 항구">
      <div class="label skyhead"><h2>하늘 항구</h2><span>별은 점수 · 오른쪽은 할인 · 아래는 비용</span></div>
      ${tiers}
    </section>
    <aside>
     <section class="box stores">
       <div class="label"><h2>공동 창고</h2><span id="picktext" role="status">원하는 자원 2개 선택</span></div>
       <div class="bank">${s.supply.map((n,i)=>btn('pick:'+i,`${orb(i,43)}<span>${N[i]} <b>${n}</b></span><i></i>`,'bin','aria-pressed="false" '+(ai||!n?'disabled':''))).join('')}</div>
       <div class="bankactions">${btn('cancel','취소','soft','disabled')}${btn('collect','수집 확정 · 0/2','primary','disabled')}</div>
       <p class="tiny">같은 종류도 두 번 · 구매하면 자원이 돌아와요.</p>
     </section>
     <section class="box cargo">
       <div class="label"><h2>${s.config.limit?`보관함 ${sum(p.stock)}/10`:'내 보관함'}</h2>${handShortcut}${btn('view:'+owner,'구매 '+p.route.length+'곳 '+ico('arrow',14),'inline')}</div>
       ${stocks(p)}
       ${targetLine(p)}
     </section>
     <section class="box reserved">
       ${btn('hand',ico('anchor',18)+'내 예약 '+p.hand.length+'/2 <span>'+(held?held+'곳 구매 가능':'보기')+'</span>'+ico('arrow',16),'handbtn',ai?'disabled':'')}
       <div class="holds">${p.hand.map(id=>btn('card:'+id,art(id,'thumb')+'<span>'+C[id].name+'<small>'+(quote(p,id).ok?'구매 가능':quote(p,id).short+'개 부족')+'</small></span>','saved',ai?'disabled':'')).join('')}</div>
       <p class="tiny moonleft">${orb(4,17)} 공동 달빛 ${Voyage.moon(s)}개 · ${Voyage.bonusMoon(s,p)?'예약하면 1개 획득':'지금은 예약만 가능'}</p>
     </section>
    </aside>
   </div>
   ${shared||!storage?'<p class="tiny">이 창에서만 진행 중 · 새로고침하면 사라져요.</p>':''}
   ${guided&&!ai&&s.config.goal===8?`<div class="hint">${ico('map',24)}<span>자원 두 개 모으기 → 항구 구매 → 다음부터 계속 할인</span>${btn('rules','방법 보기','inline')}${iconBtn('hide','안내 닫기','x')}</div>`:''}
 </div>`;
 if(reset)scrollTo(0,0);
 if(!ai){
   const turn=/** @type {HTMLElement} */(app.querySelector('.turn'));
   if(s.last<0&&(p.target>=0||s.config.goal===8&&!p.lost))hint(true);
   turn.tabIndex=-1;turn.focus({preventScroll:true});
 }
}
function drawSelection(){
 const count=selection.length;
 app.querySelectorAll('.bin').forEach((el,i)=>{
   const n=selection.filter(c=>c===i).length;
   el.setAttribute('aria-pressed',String(n>0));el.querySelector('i').textContent=n?'×'+n:'';
   el.classList.toggle('filled',n>0);
 });
 const collect=/** @type {HTMLButtonElement} */(app.querySelector('[data-a=collect]'));
 const cancel=/** @type {HTMLButtonElement} */(app.querySelector('[data-a=cancel]'));
 collect.disabled=count!==2;cancel.disabled=!count;
 collect.textContent='수집 확정 · '+count+'/2';
 $('picktext').textContent=count?selection.map(i=>N[i]).join(' + ')+(count===1?' · 하나 더':''):'원하는 자원 2개 선택';
}
function choose(i){
 if(selection.length===2){$('picktext').textContent='확정하거나 취소한 후 다시 골라요.';return;}
 if(selection.includes(i)&&s.supply[i]===1){$('picktext').textContent=N[i]+' 1개 남음 · 다른 종류를 골라요.';return}
 selection.push(i);drawSelection();tone([420+i*55]);
}
function openPort(id){
 if(!active())return;
 if(modal==='hand')remember(hand);
 const p=me(),c=C[id],q=quote(p,id),t=resultOf(p,id),inHand=p.hand.includes(id);
 const needed=q.missing.map((n,i)=>n?`${N[i]} ${n}개`:'').filter(Boolean).join(', ');
 popup('port',c.name,`
   <div class="example">${art(id,'mini')}<div><b>${TIERS[c.tier]} 항구 · ${ico('star',16)} ${pts(id)}점</b>
   <p>원래 비용 ${amounts(costOf(id))}</p>${q.saved?'<p>할인 적용 '+amounts(q.need)+'</p>':''}</div></div>
   <div class="forecast"><div><b>${t.delta?'구매하면 +'+t.delta+'점':'할인 전용 항구'}</b><strong>${t.total-t.delta}점 → ${t.total}점</strong></div>
    <span>${orb(c.bonus,20)} ${N[c.bonus]} 영구 할인 +1</span>${t.bonus?'<span> · '+t.prizes.map(mid=>Voyage.missions[mid].name).join('·')+' +'+t.bonus+'점</span>':''}</div>
   ${q.ok?`<div class="bill">실제 지불 ${amounts(q.pay)}</div>${q.pay[4]?'<p>부족한 '+needed+' 대신 달빛 '+q.pay[4]+'개를 써요.</p>':''}`:
   `<div class="bill">${q.pay[4]?'달빛 사용 전 부족분':'부족한 자원'} ${amounts(q.missing)}</div>
    <p>${q.pay[4]?'달빛 '+q.pay[4]+'개를 쓰면 ':''}<b>${q.short}개</b> 더 필요해요.</p>`}
   ${contenders(p,id).length?'<p class="rival">'+ico('eye',18)+' 지금 살 수 있는 상대 · '+contenders(p,id).map(x=>esc(x.name)).join(', ')+'</p>':''}
   ${!inHand?`<p>${p.hand.length===2?'예약 자리가 가득 찼어요.':Voyage.bonusMoon(s,p)?'예약하면 '+orb(4,19)+' 달빛 1개를 받고 차례가 끝나요.':'달빛이 없거나 보관함이 가득 차서 예약만 해요.'}</p>`:''}
   ${btn('pin',ico('flag',16)+(p.target===id?'목표 해제':'목표로 정하기')+' · 차례 유지','pinbtn full')}
   <div class="actions">${inHand?btn('close','돌아가기','soft'):btn('reserve','예약하기','soft',p.hand.length===2?'disabled':'')}
   ${btn('buy',t.total>=s.config.goal&&q.ok?'구매 · 목표 달성':'구매하기','primary',q.ok?'':'disabled')}</div>`);
}
function shield(){
 clearTimeout(timer);close();selection=[];screen='shield';app.className='veil';document.body.className='atsea';
 app.innerHTML=`<section class="cover">${mark}<p>${s.last>=0?'마지막 라운드':s.round+'라운드'} · 목표 ${s.config.goal}점</p><h1>${esc(me().name)}</h1>
 <p>선장에게 기기를 넘겨주세요.</p>${s.round===1&&getsAid(s.turn)?`<p>늦게 출발해서 ${orb(s.aid,22)} ${N[s.aid]} 1개를 받았어요.</p>`:''}${btn('unlock',ico('eye')+'내 차례 시작','primary full')}${btn('exit','홈으로','quiet')}</section>`;
 scrollTo(0,0);clearNotice();
}
function result(){
 clearNotice();clearTimeout(timer);close();screen='result';app.className='veil';document.body.className='atsea';
 const sorted=rank(s),winners=sorted.filter(x=>x.won);
 app.innerHTML=`<section class="cover result">${mark}<div class="eng">항해 완료</div><h1>${winners.map(v=>esc(v.name)).join(' · ')} ${winners.length>1?'공동 승리':'승리'}</h1>
 <p>${goalTitle()} · 모두 ${s.round}번씩 행동했어요.<br>${winners.length>1?'함께 최고 점수를 얻었어요!':sorted[0].total===sorted[1].total?'같은 점수에서 더 적은 항구로 이겼어요.':sorted[0].i!==s.last?'마지막 기회에 역전했어요!':'가장 높은 점수를 얻었어요!'}</p>
 <div class="scores"><div><span>선장</span><span>구매</span><span>항구</span><span>의뢰</span><span>합계</span></div>
 ${sorted.map(v=>btn('view:'+v.i,`<span>${esc(v.name)}</span><span>${v.count}곳</span><span>${v.ports}</span><span>${v.bonus}</span><b>${v.total}</b>`,v.won?'win':'')).join('')}</div>
 <p class="tiny">선장을 누르면 구매한 항구와 할인을 볼 수 있어요.</p>
 ${btn('again','같은 설정으로 다시','primary full')}${btn('home','홈으로','quiet')}${btn('log','기록 보기','quiet')}${shared?btn('switch','사용자 전환 · 경기 지우기','secondary full'):''}</section>`;
 scrollTo(0,0);
}
function resume(mask=true,reset=true){
 clearTimeout(timer);selection=[];locked=false;close();
 if(s.phase==='end'){result();return;}
 if(mask&&s.config.mode==='local'){shield();return;}
 board(reset);
 if(me().bot)timer=setTimeout(bot,650);
}
function tools(message=''){
 const transfer=!shared&&storage;
 popup('tools','수업과 저장',`
   <p>현재 <b>${shared?'공용 기기':storage?'개인 기기':'이 창에서만 진행'}</b> · ${shared?'번호로 참여해요. 사용자 전환이나 새로고침 시 경기가 사라져요.':storage?'3.0 경기는 이 브라우저의 같은 사이트에 한 판만 저장해요. 별명에 실명을 쓰지 마세요.':'이 창을 닫거나 새로고침하면 지금 경기가 사라져요.'}</p>
   <div class="choices">${btn('wide',wide?'큰 화면 끄기':'큰 화면 켜기','pick '+(wide?'chosen':''),'aria-pressed="'+wide+'"')}${btn('practice','구매 연습','pick')}</div>
   <p>큰 화면은 글자와 버튼을 키워요. 지원하는 기기에서는 전체 화면으로 열려요.</p>
   <h3>공용 태블릿</h3>
   ${shared?btn('switch','사용자 전환 · 경기 지우기','primary full'):''}
   ${btn('mode',shared?'개인용으로 돌아가기':'공용 기기 켜기','secondary full',!storage?'disabled':'')}
   ${!storage?'<p>공용 설정을 바꿀 수 없어요. 이전 저장이 남아 있을 수 있으니 이 상태로 기기를 넘기지 마세요.</p>':''}
   ${!shared?`<h3>개인 경기 관리</h3>
   ${Object.keys(legacy).length?'<p>아래 파일을 내려받아 같은 버전의 달빛 항로에서 ‘백업 열기’로 이어가세요. 3.0 경기를 시작해도 이 기록은 남아요.</p>'+Object.keys(legacy).map(v=>btn(v==='2'?'legacy':'legacy1',v+'.0 기록 백업 받기','soft full')).join(''):''}
   <p>${invalid?'기록이 손상됐어요. 다시 읽거나 이전 백업을 열어 보세요.':s?'백업 파일에 별명과 비공개 예약도 담겨요. 개인 기기에만 보관하세요.':'저장한 경기가 없어요. 경기 중 홈에 오면 백업할 수 있어요.'}</p>
   ${invalid?btn('reread','저장 다시 읽기','soft full'):''}
   <div class="choices">${btn('export','백업 받기','pick',s?'':'disabled')}${btn('import','백업 열기','pick',transfer?'':'disabled')}</div>
   <input id="file" type="file" accept=".json,application/json" hidden>
   ${s||invalid?btn('erase',storage?'기록 지우기':'이 창의 경기 닫기','quiet'):''}`:''}
   <p id="toolnote" role="status">${esc(message)}</p>`);
}
function toolNote(message){
 const note=$('toolnote');
 if(note){note.textContent=message;note.scrollIntoView({block:'nearest'});}
}
function download(previous=0){
 const game=previous?legacy[previous]:s;
 if(!game||shared)return;
 try{
   const link=document.createElement('a');
   const url=URL.createObjectURL(new Blob([Archive.pack(game)],{type:'application/json'}));
   link.href=url;link.download=previous?'moonroutes-v'+previous+'.json':'moonroutes-round-'+s.round+'.json';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);toolNote('백업을 만들었어요. 다운로드한 파일을 확인하세요.');
 }catch{toolNote('백업을 만들지 못했어요. 브라우저의 다운로드 설정을 확인해 주세요.')}
}
async function importGame(input){
 const file=input.files?.[0];
 if(!file||!storage||shared)return;
 input.value='';
 try{
   if(file.size>Archive.limit)throw Error('64KB 이하의 백업을 골라 주세요.');
   toolNote('백업 확인 중…');
   const text=await file.text();
   if(!input.isConnected)return;
   const game=Archive.unpack(text,Voyage.validate);
   if(JSON.stringify(game)===JSON.stringify(s))throw Error('이미 같은 경기가 있어요.');
   ask(game.seats.length+'명 · '+game.round+'라운드 경기를 불러올까요? 현재 기록은 백업으로 바뀌어요.','불러오기',()=>replaceRecord(JSON.stringify(game),'경기를 불러왔어요.'));
 }catch(error){if(input.isConnected)toolNote(error instanceof Error&&error.name==='Error'?error.message:'파일을 읽지 못했어요. 다시 골라 주세요.')}
}
async function toggleWide(){
 wide=!wide;collapsed=wide;
 document.documentElement.classList.toggle('wide',wide);
 tools();focusAction('wide');
 try{
   if(wide&&!document.fullscreenElement)await document.documentElement.requestFullscreen();
   if(!wide&&document.fullscreenElement)await document.exitFullscreen();
 }catch{toolNote('전체 화면 전환이 제한돼 있어요. 글자와 버튼 크기는 바뀌었어요.')}
}
function updated(){
 clearTimeout(timer);close();load();home();
 announce(shared?'공용 기기로 바뀌어 이전 경기를 닫았어요.':'다른 탭의 변경을 반영했어요. 홈에서 확인해 주세요.');
}
// 대기 중에 다른 탭이 사용자를 바꾼 경우 이전 작업을 되살리지 않는다.
async function writeRecord(next){
 const expected=raw,token=version;
 const unchanged=()=>token===version&&raw===expected&&localStorage.getItem(KEY)===expected;
 const save=()=>{
   if(!unchanged())return false;
   if(next===null)localStorage.removeItem(KEY);
   else localStorage.setItem(KEY,next);
   raw=next;return true;
 };
 const delay=setTimeout(()=>{
   if(token!==version)return;
   if(panel.open){
     const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='저장 중이에요…';panel.append(msg);
   }else announce('저장 중이에요…');
 },400);
 try{
   let saved=navigator.locks?.request?
     await navigator.locks.request(KEY,{ifAvailable:true},lock=>lock?save():null):save();
   if(saved===null){
     // 다른 탭의 잠금이 풀리는 시점과 저장 변경 알림의 도착 순서는 다를 수 있다.
     // 경합한 작업은 읽기 전용으로 끝내고, 변경이 없을 때만 사용자가 다시 시도한다.
     const options=typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(5000)}:{};
     await navigator.locks.request(KEY,options,()=>undefined);
     if(unchanged())throw new Error('busy');
     saved=false;
   }
   if(!saved&&version===token)updated();
   return saved&&token===version;
 }finally{clearTimeout(delay);}
}
async function replaceRecord(next,message){
 const token=version;
 locked=true;
 try{
   if(storage&&!await writeRecord(next))return;
   if(Archive.shared(next)||shared){localStorage.removeItem(Archive.previous);localStorage.removeItem(Archive.v1);}
   if(!storage){s=null;invalid=false;}else load();
   home();announce(message);
 }catch{
   if(token!==version)return;
   locked=false;tools('기록을 바꾸지 못했어요. 저장 권한과 남은 공간을 확인하고 다시 시도하세요.');
 }
}
function manage(key){
 switch(key){
 case 'tools':tools();break;
 case 'wide':toggleWide();break;
 case 'export':download();break;
 case 'legacy1':download(1);break;
 case 'legacy':download(2);break;
 case 'import':$('file').click();break;
 case 'reread':load();home();tools(invalid?'여전히 읽을 수 없어요. 다른 백업을 열어 보세요.':'다시 읽었어요.');break;
 case 'erase':
   if(storage)ask('이 경기를 지우면 복구할 수 없어요. 필요한 기록은 먼저 백업하세요.','기록 지우기',()=>replaceRecord(null,'기록을 지웠어요.'));
   else ask('이 창에서 진행한 경기를 닫을까요? 브라우저에 이전 저장이 있으면 다시 열 때 나타나요.','이 창의 경기 닫기',()=>replaceRecord(null,'이 창의 경기를 닫았어요.'));
   break;
 case 'switch':ask('이전 모둠의 진행과 결과를 모두 지울까요? 다음 모둠도 공용으로 시작해요.','사용자 전환',()=>replaceRecord(Archive.marker(),'다음 모둠을 위한 준비가 끝났어요.'));break;
 case 'mode':ask(shared?'현재 경기가 사라지고 다음 경기부터 이 브라우저에 저장돼요. 개인용으로 바꿀까요?':'이 브라우저의 기존 경기(이전 버전 포함)가 지워지고, 다음 경기부터 별명과 결과를 저장하지 않아요. 필요한 기록은 먼저 백업하세요.',shared?'개인용으로 전환':'공용 기기 켜기',()=>replaceRecord(shared?null:Archive.marker(),shared?'개인용으로 전환했어요.':'공용 기기를 켰어요.'));break;
 default:return false;
 }
 return true;
}
async function storeState(candidate,fresh=false,planning=false){
 if(locked)return;
 locked=true;clearTimeout(timer);
 const token=version;
 try{
   Voyage.validate(candidate);
   if(storage&&!shared&&!await writeRecord(JSON.stringify(candidate)))return;
   if(storage&&shared&&localStorage.getItem(KEY)!==raw){updated();return;}
 }catch(error){
   if(token!==version)return;
   locked=false;
   saveAgain=()=>storeState(candidate,fresh,planning);
   const advice=error.message==='busy'||error.name==='TimeoutError'?'다른 탭에서 저장 중이었어요. 한 탭에서만 다시 시도해 주세요.':'저장 공간을 확인한 뒤 다시 시도해 주세요.';
   popup('unsaved','저장하지 못했어요',`<p>${advice} 저장 없이 진행하면 새로고침할 때 이전 저장으로 돌아가요.</p>
    ${btn('retry','다시 시도','primary full')}${btn('offline','저장 없이 진행','quiet')}`,false);
   return;
 }
 const changed=!s||candidate.turn!==s.turn||fresh;
 if(changed&&candidate.config.mode==='local')search=null;
 s=candidate;invalid=false;
 if(planning){
   locked=false;close();
   if(document.hidden&&s.config.mode==='local'){shield();return;}
   board();drawSelection();
   announce(me().target<0?'목표를 해제했어요.':'목표를 정했어요. 차례는 그대로예요.');
   return;
 }
 if(!fresh)guided=false;
 const event=s.log[0];
 if(!fresh&&s.config.mode==='ai'&&event.who===0&&s.phase!=='end'&&!event.text.endsWith('수집'))announce(event.text);
 tone(s.phase==='end'?[392,523,659,784,1046]:fresh?[392,523,784]:[523,659]);
 if(document.hidden&&s.config.mode==='local'&&s.phase!=='end'){locked=false;shield();return;}
 resume(changed,changed);
}
function commit(action){
 if(locked||!s||screen!=='board')return;
 clearNotice();
 try{const candidate=Voyage.move(s,{rev:s.rev,...action}); storeState(candidate);}
 catch(e){announce(e.message);}
}
function bot(){
 if(screen!=='board'||locked||!me().bot)return;
 if(document.hidden||modal){timer=setTimeout(bot,350);return;}
 const v=Voyage.view(s),t=performance.now();
 try{
   const a=Voyage.decide(v);
   if(performance.now()-t>3000)throw Error();
   storeState(Voyage.move(s,a));
 }catch{
   const picks=[];
   for(const [i,n] of v.supply.entries())for(let k=0;k<n&&picks.length<2;k++)picks.push(i);
   commit({kind:'take',picks});
 }
}
function goBack(toHome=false){
 if(locked)return;
 if(modal){
   if(modal==='unsaved')return;
   const parent=parents.pop();
   if(parent){parent.render();panel.scrollTop=parent.top;focusAction(parent.button);return;}
   close();return;
 }
 if(!toHome&&screen==='board'&&selection.length){const i=selection[0];selection=[];drawSelection();focusAction('pick:'+i,app);return;}
 if(screen==='board'||screen==='shield'){
   const note=storage&&!shared?'확정한 행동은 저장했어요. 홈에서 이어할 수 있어요.':'이 창을 닫거나 새로고침하기 전까지 이어할 수 있어요.';
   ask(note+(selection.length?' 아직 확정하지 않은 자원 선택은 취소돼요.':''),'홈으로',home);
 }else if(screen==='result')home();
}
function action(key,el){
 const [a,b,d]=key.split(':'), n=Number(b), k=Number(d);
 if(locked||el?.disabled||!el?.isConnected)return;
 if(manage(a))return;
 if(a==='fold'){
   collapsed=!collapsed;$('secondary').hidden=collapsed;
   el.setAttribute('aria-expanded',String(!collapsed));return;
 }
 if(a==='lessonPlay'){close();begin(baseConfig());return;}
 if(a==='practice'){practice(b||'start');return;}
 if(a==='sort'||a==='clear'){
   if(a==='sort'){search.oldest=!search.oldest;search.top=0;}else search=null;
   recordList();focusAction(a);return;
 }
 if(a==='sound'){
   sound=!sound;try{localStorage.setItem(SOUND,sound?'1':'0')}catch{ /* 현재 창에만 적용 */ }
   el.outerHTML=titleSound();focusAction('sound',app);tone();announce('효과음 '+(sound?'켬':'끔'));return;
 }
 if(a==='ok'){
   const fn=askAction;askAction=null;
   if(!fn)return;
   el.disabled=true;el.textContent='처리 중…';parents=[];
   fn();return;
 }
 if(a==='close'||a==='exit'){goBack(a==='exit');return;}
 if(a==='retry'||a==='offline'){if(a==='offline')storage=false;saveAgain();return;}
 if(a==='rules'){rules();return;}
 if(a==='home'){home();return;}
 if(a==='setup'){
   const last=s?.config||baseConfig();
   cfg={...last,names:[],count:last.names.length};setup();return;
 }
 if(a==='set'||a==='limit'){
   if(a==='limit')cfg.limit=!cfg.limit;
   else cfg[b]=Number.isNaN(k)?d:k;
   if(b==='goal'){cfg.level=Voyage.modes[k].level;cfg.limit=false;}
   if(cfg.first>=cfg.count)cfg.first=0;
   const top=panel.scrollTop;setup();panel.scrollTop=top;focusAction(key)?.scrollIntoView({block:'nearest'});return;
 }
 if(a==='quick'){begin(baseConfig());return;}
 if(a==='start'){startConfig();return;}
 if(a==='result'){result();return;}
 if(a==='again'){begin(s.config);return;}
 if(a==='resume'){guided=s.rev===0;resume();return;}
 if(a==='unlock'){resume(false);return;}
 if(a==='view'){inspect(n);return;}
 if(a==='log'){recordList();return;}
 if(a==='missions'){requests();return;}
 if(a==='explain'){explanation();return;}
 if(a==='hand'&&active()){hand();return;}
 if(a==='card'){selectedId=n;openPort(n);return;}
 if(!active())return;
 switch(a){
 case 'tip':hint(el.getAttribute('aria-pressed')!=='true');break;
 case 'pick':choose(n);break;
 case 'collect':
   if(selection.length===2){
     if(Voyage.overflow(s,me()))giveBackDialog();
     else commit({kind:'take',picks:selection.slice()});
   }
   break;
 case 'drop':drops.push(n);giveBackDialog(false);break;
 case 'clearDrops':drops=[];giveBackDialog(false);break;
 case 'exchange':commit({kind:'take',picks:selection.slice(),drops:drops.slice()});break;
 case 'target':showPlan();break;
 case 'details':remember(showPlan);openPort(selectedId);break;
 case 'pin':
 case 'unpin':storeState(Voyage.mark(s,a==='unpin'||me().target===selectedId?-1:selectedId),false,true);break;
 case 'cancel':{const i=selection[0];selection=[];drawSelection();focusAction('pick:'+i,app);break;}
 case 'reserve':commit({kind:'hold',id:selectedId});break;
 case 'buy':commit({kind:'buy',id:selectedId});break;
 case 'hide':guided=false;document.querySelector('.hint')?.remove();break;
 }
}
document.addEventListener('input',e=>{
 const field=e.target;
 if(!(field instanceof HTMLInputElement))return;
 if(field.hasAttribute('data-name'))cfg.names[Number(field.dataset.name)]=field.value;
 if(field.id==='keyword'){search.term=field.value;filterLog();}
});
document.addEventListener('change',e=>{
 const field=e.target;
 if(field instanceof HTMLInputElement&&field.id==='file')importGame(field);
 if(field instanceof HTMLSelectElement&&field.id==='seat'){search.seat=Number(field.value);filterLog();}
});
document.addEventListener('click',e=>{
 if(!(e.target instanceof Element))return;
 const el=/** @type {HTMLButtonElement} */(e.target.closest('button[data-a]'));
 if(el){if(!modal||panel.contains(el))action(el.dataset.a,el);return;}
 if(e.target===panel){
   const rect=panel.getBoundingClientRect();
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)goBack();
 }
});
panel.addEventListener('cancel',e=>{e.preventDefault();goBack();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open){e.preventDefault();goBack();}});
function checkTab(){
 try{if(localStorage.getItem(KEY)!==raw)updated();}catch{/* 처음부터 저장 권한이 없는 브라우저도 한 창에서 진행 가능 */}
}
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)checkTab()});
window.addEventListener('pagehide',()=>{document.documentElement.classList.add('away')});
window.addEventListener('pageshow',e=>{
 if(e.persisted){load();home();}
 document.documentElement.classList.remove('away');
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){checkTab();return;}
 if(screen==='board'&&s?.config.mode==='local'&&modal!=='unsaved'&&!locked)shield();
});
function guardHistory(){
 try{if(!history.state?.moon)history.pushState({moon:1},'');}catch{ /* 창 기록을 차단한 경우 닫기와 Esc 사용 */ }
}
window.addEventListener('popstate',()=>{
 if(screen==='home'&&!modal)return;
 guardHistory();goBack();
});
document.addEventListener('pointerdown',guardHistory,{capture:true});
load();guardHistory();home();
})();
