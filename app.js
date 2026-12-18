(() => {
'use strict';
if(typeof Voyage==='undefined'||typeof Archive==='undefined')return;
const {cards:C,NAMES:N,sum,zero,ROUNDS,LIMIT,score,price,preview,rank,discount}=Voyage;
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
const pair=(a,b,sz=21)=>`<span class="pair">${orb(a,sz)}${ico('arrow',14)}${orb(b,sz)}</span>`;
const btn=(a,t,cls='',extra='')=>`<button class="${cls}" data-a="${a}" ${extra}>${t}</button>`;
const iconBtn=(a,t,i)=>btn(a,ico(i),'icon',`aria-label="${t}" title="${t}"`);
const amounts=xs=>xs.map((x,i)=>x?`<span class="amt">${orb(i,21)}${x}</span>`:'').join('')||'무료';
const art=(id,cls='')=>`<span class="art ${cls}" style="--x:${C[id].art%3*50}%;--y:${Math.floor(C[id].art/3)*50}%"></span>`;
const sign=x=>x>0?'+'+x:String(x);
const mark=`<svg class="mark" viewBox="0 0 180 74" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 47H55M125 47H175M20 47L26 44 32 47 26 50Z M148 47L154 44 160 47 154 50Z"/><circle cx="90" cy="38" r="31" stroke-dasharray="1.2 4"/><circle cx="90" cy="38" r="26"/><path d="M91 16A23 23 0 1 0 110 51A21 21 0 0 1 91 16Z" fill="currentColor"/><path d="M100 23L102 33 110 35 102 37 100 44 98 37 91 35 98 33Z M90 0L93 7 90 12 87 7Z" fill="currentColor"/></svg>`;
const KEY=Archive.key, SOUND='moonroute-audio';
let s=null,raw=null,screen='home',locked=false,modal='',selection=[],timer,toastTimer,focusEl,storage=true,invalid=false,sound=false,context,guided=true;
let cfg,details,drop,askAction,saveAgain,shared=false,version=0,wide=false;
let parents=[],search,drill,collapsed=false;
const baseConfig=()=>({mode:'ai',level:'normal',names:['나','루나'],first:0});
function load(){
  invalid=false;storage=true;
  try {raw=localStorage.getItem(KEY);}
  catch {storage=false;raw=null;}
  try {sound=localStorage.getItem(SOUND)==='1'}catch{sound=false}
  shared=Archive.shared(raw);
  try{s=raw!==null&&!shared?Voyage.validate(JSON.parse(raw)):null;}catch{invalid=true;s=null;}
}
function resetPrivate(){
  version++;cfg=null;details=null;drop=null;askAction=null;saveAgain=null;search=null;drill=null;
  clearTimeout(toastTimer);$('live').textContent='';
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
  <h1>달빛 항로</h1><div class="eng">MOONLIT VOYAGES</div>
  <p>자원을 모아 하늘섬을 잇고 점수를 얻어요.</p>
  <div class="menu">
    ${btn(resume?'resume':'quick',ico(resume?'ship':'play',22)+(resume?'이어하기':'AI와 바로 시작')+ico('arrow',19),'primary big')}
    ${resume?`<small>${s.config.mode==='ai'?'AI 대전':'한 기기 대전'} · ${s.seats.length}인 · ${s.round}라운드</small>`:''}
    ${btn('setup',ico('users')+(resume?'새 게임 설정':'게임 설정')+'<small>2~4인</small>','secondary big')}
    ${btn('rules',ico('book',18)+'게임 방법','quiet')}
    ${s&&s.phase==='end'?btn('result','지난 결과 보기','quiet'):''}
    ${shared?btn('switch','사용자 전환 · 경기 지우기','quiet'):''}
  </div>${shared?'<p class="warn">공용 기기 · 새로고침하면 경기가 사라져요.</p>':''}${!storage||invalid?`<p class="warn" role="alert">${invalid?'저장 기록을 읽지 못했어요. 원본을 보존했어요. 수업·저장에서 다시 확인하세요.':'저장 공간을 사용할 수 없어 이번 창에서만 진행합니다.'}</p>`:''}
  </section><div class="footnote">${ico('users',16)} 2~4인 <i></i> ${ico('time',16)} 약 10~20분 <i></i> ${ico('flag',16)} 14라운드</div>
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
  ${bots?'<h3>AI 난이도</h3>'+choices('level',[['easy','쉬움'],['normal','보통']],cfg.level):''}
  ${shared?'<p>공용 기기에서는 번호로 참여해요. 경기는 저장되지 않아요.</p>':'<h3>선장 별명 <small>선택 · 최대 9자</small></h3><div class="names">'+nameFields+'</div>'}
  <h3>첫 차례</h3>${choices('first',nums,cfg.first)}
  ${btn('start',ico('ship')+'항해 시작','primary full')}`);
}
function startConfig(){
  const names=Array.from({length:cfg.count},(_,i)=>
    cfg.mode==='ai'&&i?['','루나','노아','솔'][i]:cfg.names[i]?.trim().slice(0,9)||(cfg.mode==='ai'?'나':(i+1)+'번 선장'));
  begin({mode:cfg.mode,level:cfg.level,first:cfg.first,names:names.map((n,i)=>names.filter(x=>x===n).length>1?n+' · '+(i+1):n)});
}
function begin(config){
  const go=()=>{guided=true;search=null;storeState(Voyage.create(config),true)};
  if(invalid||s?.phase&&s.phase!=='end')ask('새 게임을 시작하면 이전 경기가 사라져요. 되돌릴 수 없어요.','새 게임 시작',go);
  else go();
}
function rules(){
  popup('rules','게임 방법',`
    <p class="intro">한 사람당 <b>14번</b>의 차례가 있어요. 항구를 열고 이어서 가장 높은 점수를 얻으세요.</p>
    <p>① 자원 모으기 → ② 항구 열기 → ③ 같은 기호 잇기</p>
    ${btn('practice',ico('map')+'기호 연결 연습','secondary full')}
    <h3>차례마다 하나만 선택해요</h3>
    <div class="guide"><b>1</b><p><strong>자원 수집</strong>바람길에서 바로 이웃한 두 자원을 누르고 수집을 확정하세요. 같은 종류도 가능해요. 새 자원은 오른쪽에 들어와요.</p></div>
    <div class="guide"><b>2</b><p><strong>항구 예약</strong>공개된 항구나 미지의 항구 한 곳을 보관하고 바람길에서 자원 하나를 받아요. 예약은 두 곳까지, 내 예약에서 나중에 열 수 있어요.</p></div>
    <div class="guide"><b>3</b><p><strong>항구 개항</strong>자원을 내고 항구를 내 항로의 왼쪽이나 오른쪽에 놓아요. 카드 오른쪽 기호는 다음부터 그 자원을 하나씩 할인해 줘요. 할인은 쌓여요.</p></div>
    <h3>같은 기호를 연결해요</h3>
    <div class="demo">${pair(0,1,27)} <b>+2</b> ${pair(1,2,27)}</div>
    <p>맞닿는 기호가 같으면 <b>2점과 달빛 1개</b>를 받아요. 달빛은 어떤 자원으로도 쓸 수 있어요. 시작할 때 한 개 받습니다. 자원은 달빛까지 총 7개, 넘치면 원하는 것을 반환하세요.</p>
    <p>항구가 세 곳 이상일 때 항로의 양 끝 기호가 같으면 <b>귀환 3점</b>이 더해져요. 끝이 달라지면 사라져요. 동점이면 연결 횟수가 많은 사람이, 그래도 같으면 함께 이겨요.</p>
    ${btn('close','알겠어요','primary full')}`);
}
function me(){return s.seats[s.turn]}
function own(){return s.config.mode==='ai'?s.seats[0]:me()}
function active(){return screen==='board'&&!me().bot&&s.phase==='turn'&&!locked}
function stocks(p){
 const d=discount(p);
 return `<div class="stock">${p.stock.map((v,i)=>`<div>${orb(i,32)}<small>${N[i]}</small><b>${v}</b><span class="${i<4&&d[i]?'shine':''}">${i===4?'만능':(d[i]?'−'+d[i]:'·')}</span></div>`).join('')}</div>`;
}
function summary(p){
 const v=score(p.route);
 return `<div class="summary"><span>항구 <b>${v.ports}</b></span><span>연결 <b>${v.links*2}</b></span><span>귀환 <b>${v.home}</b></span></div>`;
}
function ends(p){
 const r=p.route;
 return r.length?`<div class="ends">${orb(C[r[0]].a,29)}<i></i>${ico('ship',22)} ${r.length}곳<i></i>${orb(C[r.at(-1)].b,29)}</div>`:'<div class="ends empty">첫 항구를 열어 보세요</div>';
}
function routeList(p){
 return p.route.map((id,i)=>{
   const c=C[id],linked=i>0&&C[p.route[i-1]].b===c.a;
   return `<div class="rline">${art(id,'thumb')}<div>${esc(c.name)}<small>항구 ${c.points}점${linked?' <span>· 연결 +2점</span>':''}</small></div>${pair(c.a,c.b)}</div>`;
 }).join('');
}
function inspect(i){
 const p=s.seats[i];
 const v=score(p.route);
 popup('inspect',esc(p.name)+'의 항로',`<p>총 ${v.total}점 · ${v.links}번 연결 · 예약 ${p.hand.length}곳 · 보유 자원과 할인</p>
 ${stocks(p)}${summary(p)}${ends(p)}${routeList(p)}
 <p>${v.home?'항구가 세 곳 이상이고 양 끝이 같아 귀환 3점을 받았어요.':'맞닿은 기호가 같으면 연결 +2점, 세 곳 이상에서 양 끝이 같으면 귀환 +3점이에요.'}</p>`);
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
function practice(step){
 if(step==='start'){
   remember(modal==='rules'?rules:tools);
   drill={index:0};
 }
 if(step==='next')drill.index++;
 if(step==='start'||step==='next')Object.assign(drill,{hint:0,answer:'',done:false});
 const i=drill.index%4, a=i,b=(i+1)%4, right=i%2===0;
 const x=right?b:(a+2)%4,y=right?(b+2)%4:a;
 const edge=right?'오른쪽':'왼쪽',target=right?b:a;
 if(step==='hint')drill.hint=Math.min(drill.hint+1,2);
 if(step==='reveal'||step==='L'||step==='R'){
   drill.done=step==='reveal'||step===(right?'R':'L');
   drill.answer=drill.done?(step==='reveal'?'정답은 '+edge+'이에요.':'맞았어요!')+' '+N[target]+'끼리 닿아서 2점과 달빛 1개를 받아요.':'이쪽은 기호가 달라요. 반대쪽도 살펴보세요.';
 }
 popup('practice','기호 연결 연습',`<p>새 항구를 어느 쪽에 붙이면 같은 기호가 만날까요?</p>
 <h3>내 항로</h3><div class="demo">${pair(a,b,32)} ${N[a]} → ${N[b]}</div>
 <h3>새 항구</h3><div class="demo">${pair(x,y,32)} ${N[x]} → ${N[y]}</div>
 ${drill.done?btn('practice:next','다른 문제 풀기','primary full'):`<div class="actions">${btn('practice:L','왼쪽','pick')}${btn('practice:R','오른쪽','pick')}</div>
 <div class="actions">${btn('practice:hint','힌트 '+drill.hint+'/2','quiet',drill.hint===2?'disabled':'')}${btn('practice:reveal','정답 보기','quiet')}</div>`}
 <p id="feedback" role="status"></p>
 ${btn('close','연습 마치기','secondary full')}`);
 $('feedback').textContent=drill.answer+(drill.done?'':['',' 두 항구의 맞닿는 끝을 봐요.',' 두 곳에서 '+N[target]+' 기호를 찾아봐요.'][drill.hint]);
 focusAction(drill.done?'practice:next':step==='hint'&&drill.hint===1?'practice:hint':'practice:L');
}
function hand(){
 const p=me();
 popup('hand','내 예약 · '+p.hand.length+'/2',`<p>내가 예약한 항구만 여기에 모여요. 공개 항구를 눌러 예약하거나 미지의 항구를 예약하세요.</p>
 <div class="handgrid">${p.hand.map(id=>card(id,p)).join('')}</div>
 ${btn('mystery','미지의 항구 예약','secondary full',p.hand.length>=2||!s.deck.length?'disabled':'')}`);
}
function card(id,p){
 const c=C[id], q=price(p,id);
 const linked=['L','R'].some(side=>preview(p,id,side).linked);
 return btn('card:'+id,`${art(id)}
   <span class="score">${ico('star',14)}${c.points}<span class="sr">점</span></span>
   <span class="path">${pair(c.a,c.b)}</span>
   <span class="ctitle">${c.name}${linked?'<em>연결 +2</em>':''}</span>
   <span class="cost"><span class="sr">필요한 자원</span>${amounts(q.need)}${q.ok?'<b><span class="sr">개항 </span>가능</b>':'<span class="sr">자원 '+q.short+'개 부족</span>'}</span>`,
   'port '+(q.ok?'afford':''));
}
function windPrompt(){
 if(me().bot)return 'AI가 차례를 마칠 때까지 기다려 주세요';
 if(s.round===ROUNDS){
   const p=me(),available=[...s.market,...p.hand].filter(id=>price(p,id).ok).length;
   return available?'마지막 차례 · 열 수 있는 항구 '+available+'곳':'마지막 차례 · 열 수 있는 항구가 없어요';
 }
 return '이웃한 자원 2개를 고르세요';
}
function returnNotice(total){
 const excess=total-LIMIT;
 return excess>0?`<p class="turnnote">자원이 ${total}개가 돼요. 확정 후 ${excess}개를 돌려주세요.</p>`:'';
}
function board(reset=false){
 screen='board';document.body.className='atsea';app.className='sea';
 const p=own(), current=me(),ai=current.bot, r=s.round, last=s.log[0],owner=s.seats.indexOf(p);
 const phaseInfo=ai?esc(current.name)+' AI가 고르는 중…':esc(current.name)+'의 차례';
 const badges=s.seats.map((o,i)=>btn('view:'+i,`
   <span class="avatar a${i}">${ico(i===s.config.first?'flag':'ship',17)}</span>
   <span class="pname">${i===s.config.first?'<span class="first" aria-label="시작 좌석">⚑ </span>':''}${esc(o.name)}<small>${o.bot?'AI · ':''}항구 ${o.route.length} · 예약 ${o.hand.length}</small></span>
   <b>${ico('star',14)} ${score(o.route).total}<span class="sr">점, 항로 확인</span></b>`,'player '+(i===s.turn?'active':''))).join('');
 app.innerHTML=`<div class="shell">
   <header>${iconBtn('exit','홈으로','back')}<span class="brand">${ico('moon',22)}달빛 항로</span>
   <span class="round ${r===ROUNDS?'last':''}">${r===ROUNDS?'마지막 라운드':r+' / '+ROUNDS+' 라운드'}</span>
   <span class="tools">
   ${wide?btn('fold',ico('tune'), 'icon','aria-label="보조 메뉴" aria-controls="secondary" aria-expanded="'+!collapsed+'"'):''}
   <span id="secondary" ${wide&&collapsed?'hidden':''}>${iconBtn('log','기록','log')}${titleSound()}</span>${iconBtn('rules','게임 방법','book')}</span></header>
   <div class="players n${s.seats.length}">${badges}</div>
   <div class="turn" role="status"><strong>${phaseInfo}</strong><span>${last?esc(s.seats[last.who].name)+' · '+esc(last.text):'가장 높은 점수로 항해를 마치세요.'}</span></div>
   <div class="pocket">${btn('view:'+owner,p.stock.map((v,i)=>'<span>'+orb(i,20)+v+'</span>').join(''),'pstock','title="내 자원과 할인, 항로 보기"')}${btn('hand','내 예약 '+p.hand.length,'handbtn',ai?'disabled':'')}</div>
   <div class="board">
    <section class="ocean">
     <div class="wind box"><div class="label"><h2>바람길</h2><span id="windlabel" role="status">${windPrompt()}</span></div>
      <div class="windrow">${s.wind.map((c,i)=>btn('wind:'+i,orb(c,44),'bead',`aria-pressed="false" aria-label="${i+1}번째 ${N[c]}" ${ai?'disabled':''}`)).join('')}</div>
      <div id="dock"></div>
     </div>
     <div class="label skyhead"><h2>하늘 항구</h2><span>할인 적용 비용 · 눌러서 개항 또는 예약</span></div>
     <div class="ports">${s.market.map(id=>card(id,p)).join('')}</div>
    </section>
    <aside>
     <div class="box cargo"><div class="label"><h2>내 자원</h2><span>${sum(p.stock)} / ${LIMIT}개</span></div>
      ${stocks(p)}<p class="tiny">아래 숫자는 개항할 때마다 받는 할인입니다.</p>
     </div>
     <div class="box route"><div class="label"><h2>내 항로</h2>${btn('view:'+owner,'자세히 '+ico('arrow',14),'inline')}</div>
      ${ends(p)}${summary(p)}
     </div>
     <div class="box reserved"><div class="label"><h2>내 예약 <small>${p.hand.length}/2</small></h2>${btn('mystery','미지의 항구','inline',p.hand.length>=2||!s.deck.length||ai?'disabled':'')}</div>
      <div class="holds">${[0,1].map(i=>p.hand[i]!==undefined?btn('card:'+p.hand[i],art(p.hand[i],'thumb')+'<span>'+C[p.hand[i]].name+'<small>'+(price(p,p.hand[i]).ok?'개항 가능':'확인하기')+'</small></span>','saved'):'<span class="blank">'+ico('anchor',17)+'빈자리</span>').join('')}</div>
     </div>
    </aside>
   </div>
   ${shared||!storage?'<p class="tiny">이 창에서만 진행 중 · 새로고침하면 사라져요.</p>':''}
   ${guided&&!ai?`<div class="hint">${ico('map',24)}<span><span>① 이웃한 자원 모으기</span> <span>② 비용을 내고 항구 열기</span> <span>③ 같은 기호를 이어 2점 더 받기</span></span>${btn('rules','방법 보기','inline')}${iconBtn('hide','안내 건너뛰기','x')}</div>`:''}
 </div>`;
 if(reset)scrollTo(0,0);
}
function selectBead(i){
 if(!active())return;
 if(selection.includes(i))selection=selection.filter(k=>k!==i);
 else if(selection.length===1&&Math.abs(selection[0]-i)===1)selection.push(i);
 else selection=[i];
 drawSelection();
}
function drawSelection(){
 const two=selection.length===2,one=selection.length===1;
 document.querySelectorAll('.bead').forEach((el,i)=>{
   el.setAttribute('aria-pressed',String(selection.includes(i)));
   el.classList.toggle('next',one&&Math.abs(selection[0]-i)===1);
 });
 const last=s.round===ROUNDS;
 $('windlabel').textContent=two?(last?'마지막 차례에는 수집해도 점수가 오르지 않아요':'수집할 자원을 확인하세요'):one?'바로 옆 자원을 하나 더 고르세요':windPrompt();
 $('dock').innerHTML=selection.length?`<div class="confirm"><span>${selection.map(i=>orb(s.wind[i],29)).join(' ')}${two?'':' 옆 칸 선택'}</span>${btn('cancel','취소','soft')}${btn('collect','수집 확정','primary',two?'':'disabled')}</div>${two?returnNotice(sum(me().stock)+2):''}`:'';
}
function openPort(id){
 if(!active()){
   if(screen==='board'&&id>=0)popup('inspect',C[id].name,info(id));
   return;
 }
 if(modal==='hand')remember(hand);
 const p=me(),q=id>=0?price(p,id):null;
 const best=id>=0&&preview(p,id,'L').delta>preview(p,id,'R').delta?'L':'R';
 details={id,side:best,pay:q?q.pay.slice():null,hold:id<0,index:-1};
 showPort();
}
function info(id){
 const c=C[id],q=price(own(),id);
 return `<div class="desc">${art(id,'mini')}<div><strong>${pair(c.a,c.b,26)} · ${c.points}점</strong><p>기본 비용 ${amounts(c.cost)}</p><p>할인 적용 ${amounts(q.need)}</p></div></div>`;
}
function showPort(){
 const {id,side,pay,hold,index}=details,p=me(),unknown=id<0, c=C[id], inHand=p.hand.includes(id);
 const last=s.round===ROUNDS;
 let html=unknown?'<p>맨 위 항구를 보지 않고 예약해요. 확정해야만 어떤 항구인지 알 수 있어요.</p>':info(id);
 if(hold){
   html+='<h3>함께 받을 자원 하나를 고르세요</h3><div class="compactwind">'+s.wind.map((n,i)=>btn('take:'+i,orb(n,31),'bead',`aria-label="${i+1}번째 ${N[n]}" aria-pressed="${index===i}"`)).join('')+'</div>';
   html+=last?'<p class="turnnote">마지막 차례예요. 지금 예약하면 이 항구를 열 기회가 없고 점수도 오르지 않아요.</p>':'<p>예약한 항구는 내 예약에서 나중에 열 수 있어요. 예약은 두 곳까지예요.</p>';
   html+=returnNotice(sum(p.stock)+1);
   html+='<div class="actions">'+btn(unknown?'close':'unhold','취소','soft')+btn('reserve','예약 확정','primary',index<0?'disabled':'')+'</div>';
 }else{
   const q=price(p,id), t=preview(p,id,side);
   if(!last)html+=`<p class="benefit">${orb(c.b,21)} 개항하면 다음부터 ${N[c.b]} 1개 할인</p>`;
   if(p.route.length){
     html+='<h3>내 항로에 놓을 위치</h3><div class="choices">'+['L','R'].map(k=>{
       const tr=preview(p,id,k);
       const A=k==='L'?c.b:C[p.route.at(-1)].b, B=k==='L'?C[p.route[0]].a:c.a;
       return btn('side:'+k,`<span>${k==='L'?'왼쪽':'오른쪽'} ${sign(tr.delta)}점</span><span>${orb(A,20)}${orb(B,20)}${tr.linked?' 연결':''}</span>`,
         'pick sidepick '+(k===side?'chosen':''),`aria-pressed="${k===side}"`);
     }).join('')+'</div>';
   }
   const current=score(p.route).total;
   html+=`<div class="forecast" role="status"><div><b>예상 점수 ${sign(t.delta)}점</b><strong>${current}점 → ${current+t.delta}점</strong></div>
    <span>항구 +${c.points}점</span>${t.linked?' <span>· 연결 +2점</span>':''}${t.home?' <span>· 귀환 '+sign(t.home)+'점</span>':''}${t.linked?' <span>· 달빛 +1개</span>':''}
    ${t.home<0?'<p class="turnnote">양 끝 기호가 달라져 귀환 보너스 3점이 사라져요.</p>':''}</div>`;
   if(q.ok){
     html+=`<div class="bill">지불 ${amounts(pay)}</div>`;
     const rows=q.need.map((v,i)=>v&&p.stock[4]>q.pay[4]&&p.stock[i]?`<div class="swap"><span>${N[i]} 대신 달빛 ${v-pay[i]}개</span>${btn('wild:'+i+':-1',ico('minus',16),'icon',`aria-label="${N[i]} 대신 쓸 달빛 줄이기" ${pay[i]>=q.pay[i]?'disabled':''}`)}${btn('wild:'+i+':1',ico('plus',16),'icon',`aria-label="${N[i]} 대신 쓸 달빛 늘리기" ${!pay[i]||pay[4]>=p.stock[4]?'disabled':''}`)}</div>`:'').join('');
     if(rows)html+=rows;
     html+=returnNotice(sum(p.stock)-sum(pay)+Number(t.linked));
   }else{
     html+=`<div class="bill">${p.stock[4]?'달빛 사용 전 부족분':'부족한 자원'} ${amounts(q.need.map((v,i)=>Math.max(v-p.stock[i],0)))}</div><p>${p.stock[4]?'달빛 '+p.stock[4]+'개를 써도 ':''}${q.short}개 더 필요해요.</p>`;
   }
   html+='<div class="actions">'+(inHand?'':btn('hold',p.hand.length>=2?'예약 가득 참':'예약하기','soft',p.hand.length>=2?'disabled':''))+btn('build','개항 확정','primary',q.ok?'':'disabled')+'</div>';
 }
 const before=panel.scrollTop, prev=modal==='port'&&document.activeElement?.getAttribute('data-a');
 popup('port',unknown?'미지의 항구':c.name,html);
 if(prev){
   panel.scrollTop=before;
   if(!focusAction(prev)){
     const [,color,delta]=prev.split(':');
     const next=prev.startsWith('wild:')?'wild:'+color+':'+(-Number(delta)):hold?'take:0':'build';
     focusAction(next)?.scrollIntoView({block:'nearest'});
   }
 }
}
function returns(){
 const p=me(), excess=sum(p.stock)-LIMIT;
 const top=panel.scrollTop;
 const rows=p.stock.map((v,i)=>v?`<div class="swap">${orb(i)}<span>${N[i]} ${v}개</span>
 ${btn('drop:'+i+':-1',ico('minus',16),'icon',`aria-label="${N[i]} 반환 줄이기" ${drop[i]?'':'disabled'}`)}
 <strong>${drop[i]}</strong>
 ${btn('drop:'+i+':1',ico('plus',16),'icon',`aria-label="${N[i]} 반환 늘리기" ${drop[i]===v||sum(drop)===excess?'disabled':''}`)}</div>`:'').join('');
 const prev=modal==='return'&&document.activeElement?.getAttribute('data-a');
 popup('return','자원 '+excess+'개 반환',`<p>자원은 7개까지 보관할 수 있어요. 돌려놓을 자원을 고르세요.</p>${rows}
 ${btn('give','반환 확정 · '+sum(drop)+' / '+excess,'primary full',sum(drop)===excess?'':'disabled')}`,false);
 if(prev){
   panel.scrollTop=top;
   if(!focusAction(prev)){
     const [,color,delta]=prev.split(':');
     const next=sum(drop)===excess?'give':'drop:'+color+':'+(-Number(delta));
     focusAction(next)?.scrollIntoView({block:'nearest'});
   }
 }
}
function shield(){
 clearTimeout(timer);close();selection=[];screen='shield';app.className='veil';document.body.className='atsea';
 app.innerHTML=`<section class="cover">${mark}<p>${s.round} / ${ROUNDS} 라운드</p><h1>${esc(me().name)}</h1>
 <p>선장에게 기기를 넘겨주세요.</p>${btn('unlock',ico('eye')+'내 차례 시작','primary full')}${btn('exit','홈으로','quiet')}</section>`;
 scrollTo(0,0);$('live').textContent='';
}
function result(){
 clearTimeout(timer);close();screen='result';app.className='veil';document.body.className='atsea';
 const sorted=rank(s),leaders=sorted.filter(x=>x.won);
 const why=leaders.length>1?'점수와 연결 횟수가 같아 함께 이겼어요.':sorted[0].total===sorted[1].total?'동점 중 연결 횟수가 가장 많아요.':'14라운드에서 가장 높은 점수를 얻었어요.';
 app.innerHTML=`<section class="cover result">${mark}<div class="eng">항해 완료</div><h1>${leaders.map(x=>esc(x.name)).join(' · ')} ${leaders.length>1?'공동 ':''}승리</h1>
 <p>${why}</p><div class="scores"><div><span>선장</span><span>항구</span><span>연결</span><span>귀환</span><span>합계</span></div>
 ${sorted.map(v=>btn('view:'+v.i,`<span>${esc(v.name)}</span><span>${v.ports}</span><span>${v.links*2}</span><span>${v.home}</span><b>${v.total}</b>`,v.won?'win':'')).join('')}</div>
 <p class="tiny">이름을 눌러 항로와 연결 횟수를 확인하세요.</p>
 ${btn('again','같은 설정으로 다시','primary full')}${btn('home','홈으로','quiet')}${btn('log','기록 보기','quiet')}${shared?btn('switch','사용자 전환 · 경기 지우기','secondary full'):''}</section>`;
 scrollTo(0,0);
}
function resume(mask=true,reset=true){
 clearTimeout(timer);selection=[];locked=false;close();
 if(s.phase==='end'){result();return;}
 if(mask&&s.config.mode==='local'){shield();return;}
 board(reset);
 if(me().bot){timer=setTimeout(bot,s.phase==='return'?100:750);return;}
 if(s.phase==='return'){drop=zero();returns();}
}
function tools(message=''){
 const transfer=!shared&&storage;
 popup('tools','수업과 저장',`
   <p>현재 <b>${shared?'공용 기기':storage?'개인 기기':'이 창에서만 진행'}</b> · ${shared?'번호로 참여해요. 사용자 전환이나 새로고침 시 경기가 사라져요.':storage?'이 브라우저의 같은 사이트에 한 판만 저장해요. 별명에 실명을 쓰지 마세요.':'이 창을 닫거나 새로고침하면 지금 경기가 사라져요.'}</p>
   <div class="choices">${btn('wide',wide?'큰 화면 끄기':'큰 화면 켜기','pick '+(wide?'chosen':''),'aria-pressed="'+wide+'"')}${btn('practice','기호 연결 연습','pick')}</div>
   <p>큰 화면은 글자와 버튼을 키워요. 지원하는 기기에서는 전체 화면으로 열려요.</p>
   <h3>공용 태블릿</h3>
   ${shared?btn('switch','사용자 전환 · 경기 지우기','primary full'):''}
   ${btn('mode',shared?'개인용으로 돌아가기':'공용 기기 켜기','secondary full',!storage?'disabled':'')}
   ${!storage?'<p>공용 설정을 바꿀 수 없어요. 이전 저장이 남아 있을 수 있으니 이 상태로 기기를 넘기지 마세요.</p>':''}
   ${!shared?`<h3>개인 경기 관리</h3>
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
function download(){
 if(!s||shared)return;
 try{
   const link=document.createElement('a');
   const url=URL.createObjectURL(new Blob([Archive.pack(s)],{type:'application/json'}));
   link.href=url;link.download='moonroutes-round-'+s.round+'.json';link.click();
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
 case 'import':$('file').click();break;
 case 'reread':load();home();tools(invalid?'여전히 읽을 수 없어요. 다른 백업을 열어 보세요.':'다시 읽었어요.');break;
 case 'erase':
   if(storage)ask('이 경기를 지우면 복구할 수 없어요. 필요한 기록은 먼저 백업하세요.','기록 지우기',()=>replaceRecord(null,'기록을 지웠어요.'));
   else ask('이 창에서 진행한 경기를 닫을까요? 브라우저에 이전 저장이 있으면 다시 열 때 나타나요.','이 창의 경기 닫기',()=>replaceRecord(null,'이 창의 경기를 닫았어요.'));
   break;
 case 'switch':ask('이전 모둠의 진행과 결과를 모두 지울까요? 다음 모둠도 공용으로 시작해요.','사용자 전환',()=>replaceRecord(Archive.marker(),'다음 모둠을 위한 준비가 끝났어요.'));break;
 case 'mode':ask(shared?'현재 경기가 사라지고 다음 경기부터 이 브라우저에 저장돼요. 개인용으로 바꿀까요?':'이 브라우저의 기존 경기가 지워지고, 다음 경기부터 별명과 결과를 저장하지 않아요. 필요한 기록은 먼저 백업하세요.',shared?'개인용으로 전환':'공용 기기 켜기',()=>replaceRecord(shared?null:Archive.marker(),shared?'개인용으로 전환했어요.':'공용 기기를 켰어요.'));break;
 default:return false;
 }
 return true;
}
async function storeState(candidate,fresh=false){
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
   saveAgain=()=>storeState(candidate,fresh);
   const advice=error.message==='busy'||error.name==='TimeoutError'?'다른 탭에서 저장 중이었어요. 한 탭에서만 다시 시도해 주세요.':'저장 공간을 확인한 뒤 다시 시도해 주세요.';
   popup('unsaved','저장하지 못했어요',`<p>${advice} 저장 없이 진행하면 새로고침할 때 이전 저장으로 돌아가요.</p>
    ${btn('retry','다시 시도','primary full')}${btn('offline','저장 없이 진행','quiet')}`,false);
   return;
 }
 const changed=!s||candidate.turn!==s.turn||fresh;
 if(changed&&candidate.config.mode==='local')search=null;
 s=candidate;invalid=false;
 if(!fresh)guided=false;
 tone(s.phase==='end'?[392,523,659,784,1046]:fresh?[392,523,784]:[523,659]);
 if(document.hidden&&s.config.mode==='local'&&s.phase!=='end'){locked=false;shield();return;}
 resume(changed,changed);
}
function commit(action){
 if(locked||!s||screen!=='board')return;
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
   if(v.phase==='turn')commit({kind:'sail',index:0});
   else{
     const amount=zero();let extra=sum(v.me.stock)-LIMIT;
     v.me.stock.forEach((x,i)=>{amount[i]=Math.min(extra,x);extra-=amount[i]});
     commit({kind:'drop',amount});
   }
 }
}
function goBack(toHome=false){
 if(locked)return;
 if(modal){
   if(['return','unsaved'].includes(modal))return;
   if(modal==='port'&&details.hold&&details.id!==-1){details.hold=false;showPort();return;}
   const parent=parents.pop();
   if(parent){parent.render();panel.scrollTop=parent.top;focusAction(parent.button);return;}
   close();return;
 }
 if(!toHome&&screen==='board'&&selection.length){const i=selection[0];selection=[];drawSelection();focusAction('wind:'+i,app);return;}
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
 if(a==='set'){
   cfg[b]=Number.isNaN(k)?d:k;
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
 if(a==='hand'&&active()){hand();return;}
 if(a==='drop'){drop[n]+=k;returns();return;}
 if(a==='give'){commit({kind:'drop',amount:drop});return;}
 if(a==='card'){openPort(n);return;}
 if(!active())return;
 switch(a){
 case 'wind':
   tone([420+n*55]);selectBead(n);
   if(selection.length===2&&el.matches(':focus-visible'))focusAction('collect',app);
   break;
 case 'collect':if(selection.length===2)commit({kind:'sail',index:Math.min(...selection)});break;
 case 'cancel':{const first=selection[0];selection=[];drawSelection();focusAction('wind:'+first,app);break;}
 case 'mystery':openPort(-1);break;
 case 'hold':details.hold=true;showPort();break;
 case 'unhold':details.hold=false;showPort();break;
 case 'take':details.index=n;showPort();break;
 case 'reserve':commit({kind:'hold',id:details.id,index:details.index});break;
 case 'side':details.side=b;showPort();break;
 case 'wild':details.pay[n]-=k;details.pay[4]+=k;showPort();break;
 case 'build':commit({kind:'build',id:details.id,side:details.side,pay:details.pay});break;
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
