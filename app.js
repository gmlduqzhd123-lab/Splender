(() => {
'use strict';
if(typeof Voyage==='undefined'||typeof Archive==='undefined'||typeof Lesson==='undefined'||typeof SchoolUI==='undefined')return;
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
 air:'M4 20 16 8M6 18C1 6 13 5 21 3C20 12 18 22 6 18ZM11 13V9',
 sun:'M12 7A5 5 0 1 1 12 17A5 5 0 1 1 12 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5',
 wind:'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h8a3 3 0 1 1-3 3',
 fire:'M11 2Q20 9 19 15Q18 22 12 22Q4 22 5 13L8 9L9 13Q13 9 11 2ZM12 21Q9 18 13 14Q16 20 12 21',
 moon:'M13 3A9.3 9.3 0 1 0 21 15A8.5 8.5 0 0 1 13 3Z'
};
const ico=(x,w=20)=>`<svg viewBox="0 0 24 24" aria-hidden="true" width="${w}" height="${w}" fill="${['play','star','moon'].includes(x)?'currentColor':'none'}" stroke="currentColor" stroke-width="${['play','star','moon'].includes(x)?1.4:2}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[x]}"/></svg>`;
const orb=(c,size=24)=>`<span class="orb c${c}" role="img" aria-label="${gemNames[c]}" title="${gemNames[c]}" style="--o:${size}px">${ico(['wave','air','sun','fire','wind','moon'][c],size*.73)}</span>`;
const btn=(a,t,cls='',extra='')=>`<button class="${cls}" data-a="${a}" ${extra}>${t}</button>`;
const iconBtn=(a,t,i)=>btn(a,ico(i),'icon',`aria-label="${t}" title="${t}"`);
const amounts=xs=>xs.map((x,i)=>x?`<span class="amt">${orb(i,21)}${x}</span>`:'').join('')||'무료';
const art=(id,cls='')=>`<span class="art ${cls}" style="--x:${C[id].art%3*50}%;--y:${Math.floor(C[id].art/3)*50}%"></span>`;
const mark=`<svg class="mark" viewBox="0 0 180 74" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 47H55M125 47H175M20 47L26 44 32 47 26 50Z M148 47L154 44 160 47 154 50Z"/><circle cx="90" cy="38" r="31" stroke-dasharray="1.2 4"/><circle cx="90" cy="38" r="26"/><path d="M91 16A23 23 0 1 0 110 51A21 21 0 0 1 91 16Z" fill="currentColor"/><path d="M100 23L102 33 110 35 102 37 100 44 98 37 91 35 98 33Z M90 0L93 7 90 12 87 7Z" fill="currentColor"/></svg>`;
const simple=()=>s.config.goal===8;
const guideKey='moonroute-intro';
function wantsGuide(){
 try{return sessionStorage.getItem(guideKey)!=='skip'}catch{return true}
}
function setGuide(enabled){
 guided=enabled;if(course)return;
 try{sessionStorage.setItem(guideKey,enabled?'show':'skip')}catch{/* 이 화면에서만 적용 */}
}
const gemNames=['물의 보석','숲의 보석','빛의 보석','불의 보석','바람의 보석','무지개 보석'];
const gems=amounts;
const KEY=Archive.key, otherKey=Archive.classic;
const classicLink='<a class="classicLink" href="./classic.html">6.0 열기 · 이전 경기 이어하기</a>';
let s=null,raw=null,screen='home',locked=false,modal='',selection=[],timer,toastTimer,focusEl,storage=true,invalid=false,guided=wantsGuide();
let cfg,legacy,selectedId,askAction,saveAgain,shared=false,version=0,wide=false;
let drops=[],hintLevel=0,swap=[],pending=null,speed=0;
try{speed=[0,1,2][Number(localStorage.getItem('moonroute-speed'))]||0;}catch{/* 이번 창에서만 사용 */}
document.documentElement.dataset.speed=String(speed);
const recentBuild=new Map();
let lastChange=null,focusGoal=-1,tracked=-1;
let parents=[],search,drill,collapsed=false;
const levels=['입문','쉬움','보통','어려움'];
const showLevel=x=>levels[LEVELS.indexOf(x)];
const baseConfig=()=>({mode:'ai',level:'starter',style:0,goal:8,limit:false,names:['나','루나'],first:0});
function load(){
  invalid=false;storage=true;legacy={};
  try{
    raw=localStorage.getItem(KEY);
    for(const [i,key] of [Archive.v1,Archive.previous,Archive.v3,otherKey].entries()){
      const old=localStorage.getItem(key);
      if((raw===null||key===otherKey)&&Archive.shared(old)&&raw!==old){localStorage.setItem(KEY,old);raw=old;}
      if(old&&!Archive.shared(old)){
        try{const item=JSON.parse(old);if(item?.schema===i+1)legacy[i+1]=item;}catch{/* 이전 기록을 그대로 둔다. */}
      }
    }
  }catch{storage=false;raw=null;}

  shared=Archive.shared(raw);
  if(shared&&restore8)forgetClass();
  try{s=raw!==null&&!shared?Voyage.validate(JSON.parse(raw)):null;}catch{invalid=true;s=null;}
}
function resetPrivate(){
  clearTurn();changes.clear();zoomChoice=null;
  recentBuild.clear();lastChange=null;focusGoal=-1;tracked=-1;pending=null;swap=[];version++;cfg=null;selectedId=null;askAction=null;saveAgain=null;search=null;drill=null;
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
const audio=window['MoonSound']?.(()=>{
  refreshMix();announce('이 기기에서 소리를 재생할 수 없어요. 게임은 계속할 수 있어요.');
});
let listening=false;
function titleSound(){
 const mix=audio?.state();
 const on=mix&&!mix.failed&&!mix.muted&&(mix.music||mix.effects);
 return iconBtn('sound','소리 설정 · '+(on?'켜짐':'꺼짐'),on?'on':'off');
}
function refreshMix(){
 const mix=audio?.state();
 const holder=app.querySelector('.soundtop [data-a=sound],#secondary [data-a=sound]');
 if(holder){
   const on=mix&&!mix.failed&&!mix.muted&&(mix.music||mix.effects);
   const label='소리 설정 · '+(on?'켜짐':'꺼짐');
   holder.innerHTML=ico(on?'on':'off');
   holder.setAttribute('aria-label',label);holder.setAttribute('title',label);
 }
 if(modal!=='mix'||!mix)return;
 const off=mix.muted||(!mix.music&&!mix.effects);
 for(const id of ['music','effects']){
   const slider=/** @type {HTMLInputElement} */($(id));
   if(!slider)return;
   slider.value=String(mix[id]);
   slider.disabled=mix.failed;
   slider.setAttribute('aria-valuetext',mix[id]+'%');
   $(id+'Value').textContent=mix[id]+'%';
 }
 const mute=panel.querySelector('[data-a=mute]');
 mute.innerHTML=ico(off?'on':'off',18)+(off?'전체 소리 켜기':'모두 음소거');
 const preview=panel.querySelector('[data-a=listen]');
 if(preview)preview.textContent=listening?'음악 멈추기':'음악 미리 듣기';
 $('mixStatus').textContent=mix.failed?'소리를 지원하지 않는 환경이에요.':off?'음소거 중 · 음량을 바꾸면 다시 들려요.':course?'소리 변경은 이번 수업에만 적용해요.':mix.persistent?'이 브라우저에 음량을 기억해요.':'설정을 저장할 수 없어 이 창에서만 적용해요.';
}
function soundPanel(){
 if(modal==='menu')remember(menu);
 if(!audio||audio.state().failed){
   popup('mix','소리 설정','<p>지금은 소리를 재생할 수 없어요. 게임은 계속할 수 있어요.</p>');return;
 }
 const row=(id,name)=>`<div class="mixrow"><label for="${id}">${name}</label><output id="${id}Value" for="${id}"></output>
   <input id="${id}" type="range" min="0" max="100" step="1"></div>`;
 popup('mix','소리 설정',`<div class="mixer">
    <div class="trackTitle">${ico('moon',22)}<div>구름 사이로<small>달빛 항로 · 오리지널 음악</small></div></div>
    ${row('music','배경음악')}${row('effects','효과음')}
    <div class="actions">${screen==='board'?'':btn('listen','음악 미리 듣기','soft')}${btn('sample','효과음 듣기','soft')}</div>
    <p id="mixStatus" role="status"></p>
    <div class="actions">${btn('mute','','secondary')}${btn('close','완료','primary')}</div>
  </div>`);
 refreshMix();
}
function mixAction(a){
 if(!audio||audio.state().failed)return;
 const {music,effects,muted}=audio.state();
 if(a==='mute'){
   const off=muted||(!music&&!effects);
   if(!off&&listening){listening=false;audio.scene(false);}
   audio.set(music||(!effects?32:0),effects||(!music?52:0),!off);
 }else if(a==='listen'){
   listening=!listening;
   if(listening){audio.set(music||32,effects,false);audio.unlock();}
   audio.scene(listening);
 }else{
   audio.set(music,effects||52,false);audio.unlock();audio.play('build');
 }
 refreshMix();
}
function playTurn(event,fresh,held){
 if(!audio)return;
 if(s.phase==='end'){
   audio.scene(false);
   const won=course?.prefs.mode===3?Lesson.team(s,course.prefs).won:s.config.mode==='local'||rank(s).some(x=>x.i===0&&x.won);
   audio.play(won?'win':'finish');
   return;
 }
 if(fresh){audio.play('start');return;}
 const build=recentBuild.get(event.who);
 let cue=held?'hold':'take';
 if(event.text.includes('비밀 설계도'))cue='secret';
 if(event.text.includes('반납'))cue='return';
 if(event.text.includes('달성'))cue='goal';
 if(build)cue=build.awards?'goal':C[build.id].tier===2?'high':build.free?'free':'build';
 audio.play(cue,0,s.seats[event.who].bot);
}
function clearNotice(){
  clearTimeout(toastTimer);$('live').textContent='';
}
function announce(text){
  clearTimeout(toastTimer);$('live').textContent=text;
  toastTimer=setTimeout(()=>$('live').textContent='',2300);
}
function close(){
  if(listening){listening=false;audio?.scene(false);}
  if(modal==='log'&&search)search.top=panel.scrollTop;
  parents=[];if(panel.open)panel.close();modal='';panel.innerHTML='';
  if(focusEl?.isConnected)focusEl.focus({preventScroll:true});focusEl=null;
}
function popup(type,title,content,canClose=true){
  if(!panel.open)focusEl=document.activeElement;
  modal=type;panel.dataset.mode=type;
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

// 일반 경기와 수업은 서로 다른 저장 수명과 복구 절차를 사용한다.
const school=SchoolUI({btn,ico,orb,art,esc,gems,glory,skyline});
const classKey='moonroute-school-8',prefsKey=classKey+'-prefs',epochKey=classKey+'-reset';
let course=null,plain=null,form,seed8,recover=false,step8=0,clockTimer,student=0,notes=[],restore8=null,epoch='',undoText='',undoRev=-1,classWarning='';
const demo=()=>course?.prefs.mode===4;
let room=null,joinVersion=9;
const sharedTable=()=>course?.prefs.mode===3&&room.open&&!me().hand.length;
const emptyNote=()=>({tags:[],text:['','']});
function classSupport(){
 popup('support','수업 도움',`<p>선생님께 이 화면을 보여 주세요. 도움을 요청해도 다른 기기로 알림이 가지 않아요.</p>
 ${btn('close',screen==='result'?'결과로 돌아가기':'계속하기','primary full')}
 <details><summary>선생님 전용 · 이 기기의 수업 관리</summary>
 <p>실수로 기록을 지우지 않도록 아래에 ‘선생님’을 입력해 주세요.</p>
 <label>확인 문구<input id="adult" maxlength="3" autocomplete="off"></label><p role="alert" id="adultError"></p>
 ${btn('scTeacher','관리 열기','secondary full')}</details>`);
}
function retryClass(){
 const version=course.version,joined=room.joined,prefs=course.prefs,id=course.id;
 if(course.paused)remember(pauseClass);
 ask('이번 결과를 지우고 같은 판을 열어요. 자리를 바꾸거나 다른 전략을 정해 보세요. 모둠 그림은 저장했나요?','다시 시작',()=>enterClass(Lesson.start(prefs,id,Date.now(),version),joined));
}
function resultSeat(n,key){
 const show=()=>{
   if(student!==n)notes[student]=emptyNote();
   close();showResult(n);focusAction(key,app);
 };
 if(student!==n&&(notes[student].tags.length||notes[student].text.some(Boolean))){
   ask('이 선장의 개인 입력을 지우고 바꿀까요? 함께 쓴 모둠 한 줄은 남아요.','지우고 전환',show);
 }else show();
}
const lastRound=()=>course?Lesson.last(s,course):s.last>=0;
const pointRace=()=>!course||course.prefs.end==='points'&&course.prefs.mode!==3;
const targetScore=()=>course?.prefs.end==='points'?course.prefs.limit:s.config.goal;
function forgetClass(all=false){
 try{sessionStorage.removeItem(classKey);}catch{/* 임시 저장 불가 */}
 if(all)try{localStorage.setItem(epochKey,String(Date.now())+'-'+Lesson.seed());}catch{/* 현재 기기 탭만 지움 */}
 restore8=null;
}
function discoverClass(){
 let value;
 try{value=sessionStorage.getItem(classKey);}catch{return;}
 try{
   if(!value)return;
   const item=JSON.parse(value);
   if(shared||item.epoch!==(localStorage.getItem(epochKey)||'')){forgetClass();return;}
   restore8=Lesson.restore(item.data);
 }catch{forgetClass();classWarning='수업 임시 기록이 만료되었거나 읽을 수 없어요. 일반 기록은 그대로예요.';}
}
function backupClass(){
 if(!course||!recover)return;
 try{
   if(epoch!==(localStorage.getItem(epochKey)||''))throw Error();
   sessionStorage.setItem(classKey,JSON.stringify({epoch,data:Lesson.save(s,course)}));
 }catch{
   forgetClass();recover=false;classWarning='수업을 임시 저장하지 못했어요. 이 탭을 닫거나 새로고침하면 사라져요.';
   announce(classWarning);
 }
}
function setupClass(expanded=false,notice=''){
 popup('classSetup','수업 시작하기',school.setup(form,recover,expanded,notice));
}
function classroom(){
 form=Lesson.preset();seed8=Lesson.seed();recover=false;
 try{const v=localStorage.getItem(prefsKey);if(v&&!shared)form=Lesson.check(JSON.parse(v));}catch{/* 기본값 사용 */}
 setupClass();
}
function showLink(hash=location.hash){
 if(!/^#school[89]=/.test(hash))return;
 try{
   const pair=Lesson.decode(hash);
   joinVersion=Number(hash[7]);
   form=pair.prefs;seed8=pair.id;recover=false;
   popup('join','선생님의 수업',`<h3>${school.name(form)}</h3><p>${form.same?'친구들과 같은 판':'새로운 판'}에서 시작해요. 이 기기에서만 진행해요. 새로고침하면 수업이 사라져요.</p>${btn('scGo',ico('play')+'수업 참여하기','primary full')}`);
 }catch{popup('join','수업 링크를 확인해 주세요','<p>주소가 잘렸거나 지원하지 않는 설정이에요. 선생님의 QR 코드를 다시 찍어 주세요.</p>'+btn('close','홈으로','primary full'));}
}
function shareClass(){
 const hash=Lesson.encode(form,seed8);
 const url=(location.protocol==='file:'?document.documentElement.dataset.qrUrl:location.href.split(/[?#]/)[0])+hash;
 const qr=window['qrcode'](0,'M');qr.addData(url);qr.make();
 remember(()=>setupClass());
 popup('classQR','수업 QR',`<p>${school.name(form)} · ${form.same?'같은 시작판':'무작위 시작판'}</p>
   <div class="scQR" role="img" aria-label="수업 설정 QR 코드">${qr.createSvgTag({cellSize:6,margin:24,scalable:true})}</div>
   <input id="classLink" aria-label="수업 주소" readonly value="${esc(url)}">${btn('scCopy','주소 복사','primary full')}
   <p id="copyStatus" role="status">설정만 공유해요. 타이머와 결과는 기기별로 달라요. 10.0에서 열어 주세요. ${location.protocol==='file:'?'파일로 진행하면 아래 코드를 함께 사용하세요.':''}</p><p>오프라인 수업 코드 · <strong class="scCode">9-${hash.slice(9)}</strong></p>${btn('close','설정으로 돌아가기','quiet full')}`);
}
function classTick(){
 if(!course||course.paused||s.phase==='end')return;
 if($('clock'))$('clock').textContent=school.clock(course);
 if($('classRound'))$('classRound').textContent=school.short(s,course);
 if(course.deadline&&Date.now()>=course.deadline&&!course.stop){
   course.stop=s.round;backupClass();announce('시간이 다 됐어요. 지금 라운드까지 마쳐요.');
 }
}
function enterClass(pair,joined=false){
 clearInterval(clockTimer);clearTimeout(timer);
 if(!course)plain={s,wide,collapsed,guided,speed,invalid,storage,raw,fullscreen:!!document.fullscreenElement};
 resetPrivate();close();undoText='';classWarning='';student=0;
 course=pair.lesson;s=pair.s;
 guided=course.prefs.hints===2;
 room={joined,public:shared||joined,line:'',wants:s.seats.map(()=>-1),open:false};
 notes=s.seats.map(emptyNote);
 wide=demo()||plain.wide;collapsed=wide;document.documentElement.classList.toggle('wide',wide);
 audio?.pause(document.hidden);audio?.classroom(course.prefs.quiet);audio?.unlock();
 if(recover)try{epoch=localStorage.getItem(epochKey)||'';}catch{recover=false;classWarning='복구 기능이 차단되어 이 탭에서만 진행해요.';}
 backupClass();clockTimer=setInterval(classTick,500);
 resume(!demo());
 if(course.paused)pauseClass();
 if(classWarning)announce(classWarning);
}
function runClass(){
 const invited=modal==='join';
 const start=()=>{
   forgetClass();
   if(!shared&&!invited&&!/^#school[89]=/.test(location.hash))try{localStorage.setItem(prefsKey,JSON.stringify(form));}catch{/* 이번에만 적용 */}
   enterClass(Lesson.start(form,form.same?seed8:Lesson.seed(),Date.now(),invited?joinVersion:9),invited);
 };
 if(restore8)ask('이 탭에 남은 이전 수업을 지우고 새 수업을 시작할까요?','새 수업 시작',start);
 else start();
}
function exitClass(clear=true){
 clearInterval(clockTimer);clearTimeout(timer);
 if(clear)forgetClass();
 notes=[];room=null;course=null;audio?.scene(false);audio?.classroom(null);audio?.pause(document.hidden);
 const fullscreen=plain.fullscreen;
 ({s,wide,collapsed,guided,speed,invalid,storage,raw}=plain);plain=null;
 document.documentElement.classList.toggle('wide',wide);document.documentElement.dataset.speed=String(speed);
 if(!fullscreen&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 try{if(storage&&localStorage.getItem(KEY)!==raw)load();}catch{/* 일반 경기는 메모리에 유지 */}
 if(/^#school[89]=/.test(location.hash))try{history.replaceState(history.state,'',location.pathname+location.search);}catch{/* 주소 변경 차단 */}
 classWarning='';recover=false;home();
}
function endPrompt(){
 if(course.paused)remember(pauseClass);
 ask('이 수업의 진행 기록과 돌아보기 글을 지워요. 저장한 결과 그림은 기기에 남아요.','지우고 홈으로',()=>exitClass());
}
function pauseClass(){
 if(!course.paused){Lesson.pause(course);backupClass();}
 audio?.pause(true);
 popup('paused','수업을 멈췄어요',`<p>${school.name(course.prefs)} · ${s.round}라운드</p>
 <p>${recover?'마지막으로 확정한 차례를 이 탭에 임시 저장했어요.':'새로고침하면 수업이 사라져요.'}</p>
 ${btn('scContinue','계속하기','primary full')}
 ${btn('scFinish','이번 라운드로 마치기','secondary full',course.stop?'disabled':'')}
 ${btn('scFull',wide&&document.fullscreenElement?'큰 화면 끄기':'전자칠판 · 전체 화면','soft full')}
 ${btn('scReplay','같은 시작판으로 다시','soft full')}
 ${btn('scLeave','수업 기록 지우고 홈으로','quiet full')}`,false);
}
function proceed(){
 Lesson.pause(course);close();backupClass();audio?.pause(document.hidden);
 if(screen==='board'){board();drawSelection();}
 else shield();
}
function showResult(i){
 student=i;
 app.innerHTML=school.dashboard(s,course,i,notes[i],room);
 scrollTo(0,0);
}
function study(pick=-1){popup('study','게임 배우기',school.lesson(step8,pick));}
function zoomClass(){
 popup('zoom','함께 살펴보기',`<div class="scPicks">${s.supply.map((n,i)=>btn('scGem:'+i,orb(i,30)+N[i]+' '+n,'pick')).join('')}</div>
 <h3>먼저 한 장을 골라 다음 변화를 예상해 봐요.</h3>
 <div class="scGrid">${s.market.filter(id=>id>=0).map(id=>btn('scFocus:'+id,art(id,'mini')+C[id].name,'soft')).join('')}</div>`);
}
function scAction(a,b,n,d,k,key){
 switch(a){
 case 'school':classroom();break;
 case 'scSet':{
   const top=panel.scrollTop,expanded=panel.querySelector('details').open;
   if(b==='grade')form=Lesson.preset(k);
   else form[b]=Number.isNaN(k)?d:k;
   if(b==='mode')form.count=k===2||k===3?4:2;
   if(b==='end')form.limit={rounds:6+2*form.grade,minutes:15,points:Voyage.GOALS[form.grade],teacher:0}[d];
   setupClass(expanded);panel.scrollTop=top;focusAction(key);break;
 }
 case 'scReset':
   form=Lesson.preset();recover=false;
   try{localStorage.removeItem(prefsKey);}catch{/* 이번에만 초기화 */}
   setupClass(false,'추천 설정을 불러왔어요.');break;
 case 'scRecover':{
   const top=panel.scrollTop;recover=!shared&&!recover;
   setupClass(true,shared?'공용 기기에서는 복구를 켤 수 없어요.':'');panel.scrollTop=top;focusAction(a);break;
 }
 case 'scShare':shareClass();break;
 case 'scCode':{
   const code=/** @type {HTMLInputElement} */($('schoolCode')).value.trim().toLowerCase();
   try{
     const hash=code.startsWith('9-')?'#school9='+code.slice(2):'#school8='+code;
     Lesson.decode(hash);showLink(hash);
   }catch{$('codeError').textContent='코드를 확인해 주세요. 영문과 숫자, 가운데 선까지 입력해요.';}
   break;
 }
 case 'scCopy':{
   const input=/** @type {HTMLInputElement} */($('classLink')),message=$('copyStatus');
   const fallback=()=>{input.select();message.textContent='선택된 주소를 복사해 주세요.';};
   if(navigator.clipboard)navigator.clipboard.writeText(input.value).then(()=>message.textContent='주소를 복사했어요.',fallback);else fallback();break;
 }
 case 'scGo':runClass();break;
 case 'scResume':{
   restore8=null;discoverClass();
   if(!restore8){home();break;}
   const pair=restore8;restore8=null;recover=true;enterClass(pair);break;
 }
 case 'scForget':ask('이전 수업 임시 기록을 모두 지울까요?','지우기',()=>{forgetClass();home();});break;
 case 'scLearn':step8=0;study();break;
 case 'scAnswer':study(n);break;
 case 'scNext':if(++step8>6)close();else study();break;
 case 'scPrev':step8--;study();break;
 case 'scSupport':classSupport();break;
 case 'scTeacher':{
   if(/** @type {HTMLInputElement} */($('adult')).value!=='선생님'){$('adultError').textContent='선생님 세 글자를 입력해 주세요.';break;}
   if(screen==='result')popup('afterClass','수업 마치기',btn('scAgain','같은 판 · 다른 전략으로 재도전','secondary full')+btn('scLeave','수업 기록 지우고 홈으로','soft full'));
   else pauseClass();
   break;
 }
 case 'scOpen':
   if(course.prefs.mode!==3)break;
   if(room.open){room.open=false;shield();}
   else ask('같이 보는 동안 교대 버튼을 생략해요. 찜한 카드가 있는 차례는 계속 가려요.','함께 보기',()=>{
     room.open=true;close();if(sharedTable())resume(false);else shield();
   });
   break;
 case 'scWait':popup('waiting','다음 한 수 생각하기',school.wait(s,course,course.prefs.mode===3&&active()?room.wants:null));break;
 case 'scWant':{
   if(!active()||course.prefs.mode!==3||n< -1||n>=s.supply.length)break;
   room.wants[s.turn]=n;
   close();board();drawSelection();focusAction('scWait',app);
   announce(n<0?'요청을 취소했어요.':N[n]+' 보석을 남겨 달라고 표시했어요.');break;
 }
 case 'scPause':pauseClass();break;
 case 'scFull':
   wide=!document.fullscreenElement;collapsed=wide;document.documentElement.classList.toggle('wide',wide);
   if(wide)document.documentElement.requestFullscreen?.().then(pauseClass).catch(()=>announce('전체 화면을 쓸 수 없어 글자와 버튼을 키웠어요.'));
   else document.exitFullscreen().then(pauseClass).catch(()=>announce('전체 화면 종료가 제한돼요.'));
   break;
 case 'scContinue':proceed();break;
 case 'scFinish':
   remember(pauseClass);ask('모두 같은 횟수로 행동한 뒤 결과를 볼까요?','이번 라운드로 마치기',()=>{course.stop=s.round;proceed();});break;
 case 'scReplay':
 case 'scAgain':retryClass();break;
 case 'scLeave':endPrompt();break;
 case 'scResult':resultSeat(n,key);break;
 case 'scTeamPng':
 case 'scPng':
   try{school.png(s,course,student,notes[student],a==='scTeamPng'?room.line:null);announce('그림 저장을 요청했어요. 다운로드를 확인해 주세요.');}catch{announce('그림을 만들지 못했어요. 화면을 캡처해 주세요.');}break;
 case 'scMath':if(Lesson.missionReady(s,course))popup('math','수학 미션',school.math(s,course).content);break;
 case 'scNum':{
   if(!Lesson.missionReady(s,course))break;
   const {content,correct}=school.math(s,course,n);
   popup('math','수학 미션',content);
   if(correct){course.questions.push(s.rev);backupClass();board();drawSelection();}
   break;
 }
 case 'scZoom':zoomClass();break;
 case 'scGem':
   remember(zoomClass);popup('spot',N[n]+' 보석',`<div class="scStudy">${orb(n,112)}<h3>공용 창고 ${s.supply[n]}개 · 내 보석 ${me().stock[n]}개</h3><p>${N[n]} 보석을 쓰는 건물을 찾아봐요.</p></div>`);break;
 case 'scFocus':
   remember(zoomClass);popup('spot',C[n].name,`<div class="scStudy">${art(n,'mini')}<h3>별 ${pts(n)}점 · ${N[C[n].bonus]} 할인 +1</h3>${school.visual(n,quote(me(),n),s.config.goal)}<p>이 카드를 지으면 다음에는 무엇을 더 싸게 지을까요?</p></div>`);break;
 case 'scUndo':{
   if(!demo()||!s.rev)return;
   undoText=s.log[0].text;undoRev=s.rev;
   const data=JSON.parse(Lesson.save(s,course));
   const last=data.actions.pop();data.mark=last.mark;data.stop=0;
   data.questions=data.questions.filter(rev=>rev<s.rev);
   const state=Lesson.restore(JSON.stringify(data));
   course=state.lesson;s=state.s;resetPrivate();backupClass();resume(false);break;
 }
 }
}

function home(){
  audio?.scene(false);
  clearTimeout(timer);close();resetPrivate();screen='home';locked=false;selection=[];
  app.className='home';document.body.className='lobby';
  const resume=s&&s.phase!=='end';
  app.innerHTML=`<div class="soundtop">${btn('tools',ico('tune',17)+(shared?'공용 기기':'기기·저장'),'toolmenu')}<button class="toolmenu" data-ys-install>📲 <span class="ys-w">앱 </span>설치</button><button class="toolmenu" data-qr aria-label="QR 코드로 접속">📱 QR</button>${titleSound()}</div>
  <section class="welcome">${mark}
  <h1>달빛 항로</h1><div class="eng">하늘 왕국의 보석 · 10.0</div>
  <p>보석을 모아 건물을 지어요.<br>할인을 쌓고 별을 모아 내 왕국을 완성해요!</p>
  <div class="menu">
    ${restore8?'<div class="scSaved">'+btn('scResume','수업 이어하기','secondary')+btn('scForget','기록 지우기','quiet')+'</div>':''}
    ${classWarning?'<p role="alert">'+esc(classWarning)+'</p>':''}
    ${btn(resume?'resume':'quick',ico(resume?'ship':'play',22)+(resume?'이어하기':'첫 모험 시작 · 별 8개')+ico('arrow',19),'primary big')}
    ${resume?`<small>${s.config.mode==='ai'?'AI 대전':'한 기기 대전'} · ${s.seats.length}인 · ${s.round}라운드 · 목표 ${s.config.goal}점</small>`:''}
    ${btn('school',ico('book')+'수업하기<small>개설 · 참여</small>','secondary big school')}
    ${btn('setup',ico('users')+(resume?'새 게임 · AI 또는 친구':'게임 시작 · AI 또는 친구')+'<small>2~4인</small>','secondary big')}
    <details class="learnMenu"><summary>게임 익히기</summary><div class="homehelp">${btn('scLearn','게임 배우기','quiet')}${btn('practice',ico('map',18)+'짓기 연습','quiet')}${btn('rules',ico('book',18)+'게임 방법','quiet')}</div></details>
    ${legacy[4]&&!shared?classicLink:!s&&!shared&&Object.keys(legacy).length?btn('tools','이전 경기 백업 안내','quiet'):''}
    ${s&&s.phase==='end'?btn('result','지난 결과 보기','quiet'):''}
    ${shared?btn('switch','사용자 전환 · 경기 지우기','quiet'):''}
  </div>${shared?'<p class="warn">공용 기기 · 새로고침하면 경기가 사라져요.</p>':''}${!storage||invalid?`<p class="warn" role="alert">${invalid?'저장 기록을 읽지 못했어요. 원본을 보존했어요. 기기·저장에서 다시 확인하세요.':'저장 공간을 사용할 수 없어 이번 창에서만 진행합니다.'}</p>`:''}
  </section><div class="footnote">${ico('users',16)} 2~4인 <i></i> ${ico('flag',16)} 8 · 15 · 20점 <i></i> ${ico('star',16)} AI와 혼자서도</div>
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
  <h3>게임 선택</h3>${choices('goal',Voyage.GOALS.map(goal=>[goal,Voyage.modes[goal].name+'<br>'+goal+'점']),cfg.goal)}
  <p class="modehelp">${cfg.goal===8?'보석 두 개 모으기와 건물 짓기만 해요. 첫 두 차례를 도와드려요.':cfg.goal===15?'다섯 색 보석을 나눠 써요. 10개까지 모으고 건물을 찜하거나 방문객 3명을 초대해요.':'왕국 대결에 비밀 설계도를 더해요. 방문객 4명을 두고 겨뤄요.'}</p>
  ${bots?'<h3>AI 난이도</h3>'+choices('level',LEVELS.map((level,i)=>[level,levels[i]]),cfg.level):''}
  ${bots&&cfg.goal!==8?'<h3>상대 선장 · 성격</h3><div class="styles">'+Voyage.styles.map((name,i)=>btn('set:style:'+i,name+'<small>'+Voyage.traits[i]+'</small>','pick '+(i===cfg.style?'chosen':''),'aria-pressed="'+(i===cfg.style)+'"')).join('')+'</div>'+(cfg.count>2?'<p>함께할 AI · '+nums.slice(1).map((_,i)=>Voyage.styles[(cfg.style+i)%5]).join(', ')+'</p>':''):''}
  ${shared?'<p>공용 기기에서는 번호로 참여해요. 경기는 저장되지 않아요.</p>':'<h3>선장 별명 <small>선택 · 최대 9자</small></h3><div class="names">'+nameFields+'</div>'}
  ${cfg.goal===8?btn('introChoice',cfg.showIntro?'첫 모험 안내 켜짐 · 끄기':'첫 모험 안내 꺼짐 · 켜기','soft full','aria-pressed="'+cfg.showIntro+'"'):''}
  <h3>첫 차례</h3>${choices('first',nums,cfg.first)}
  <p class="modehelp">${cfg.count===2?'두 번째 선장은':'마지막 두 선장은'} ${cfg.goal===8?'10라운드에':'시작할 때'} 보석 1개를 받아요.</p>
  <div class="stickyStart">${btn('start',ico('ship')+'게임 시작','primary full')}</div>`);
}
function startConfig(){
  const names=Array.from({length:cfg.count},(_,i)=>
    cfg.mode==='ai'&&i?Voyage.styles[((cfg.goal===8?0:cfg.style)+i-1)%5]:cfg.names[i]?.trim().slice(0,9)||(cfg.mode==='ai'?'나':(i+1)+'번 선장'));
  begin({mode:cfg.mode,level:cfg.level,style:cfg.style,goal:cfg.goal,limit:cfg.goal!==8,first:cfg.first,names:names.map((n,i)=>names.filter(x=>x===n).length>1?n+' · '+(i+1):n)});
}
function begin(config,opening=Lesson.seed()){
  const go=()=>{clearTurn();changes.clear();recentBuild.clear();lastChange=null;focusGoal=-1;guided=wantsGuide();search=null;storeState({...Voyage.create(config,opening),opening},true)};
  if(invalid||s?.phase&&s.phase!=='end')ask('새 게임을 시작하면 이전 경기가 사라져요. 되돌릴 수 없어요.','새 게임 시작',go);
  else go();
}
function rules(){
 const g=s?.config.goal||8,first=g===8;
 popup('rules','게임 방법',`
   <p class="intro"><b>${course?school.name(course.prefs):Voyage.modes[g].name+' · 별 '+g+'개'}</b>가 목표예요. 내 차례에 할 일은 한 가지예요. 보석은 쓰면 사라지지만 건물의 할인은 끝까지 남아요.</p>
   <div class="guide"><b>1</b><p><strong>보석 가져오기</strong>${first?'원하는 보석 두 개를 골라요. 같은 색도 괜찮아요.':'다른 색 3개를 골라요. 한 색이 4개 이상 남았다면 그 색만 2개 가져와도 돼요.'} 선택을 확정하면 차례가 끝나요. 가격이 맞는 건물은 내 차례에 따로 지어요.</p></div>
   <div class="guide"><b>2</b><p><strong>건물 짓기</strong>카드 아래 보석을 내면 왼쪽 위 별을 얻고 오른쪽 위 색을 앞으로 한 개씩 아껴요. 카드 아래에는 할인을 뺀 가격이 보여요. 초록 체크가 있으면 지을 수 있어요. ${first?'':'별이 0개인 건물도 계속 할인해 줘요.'}</p></div>
   ${first?'':`<div class="guide"><b>3</b><p><strong>나만 짓게 찜하기</strong>지금은 짓지 않고 따로 보관해요. 다른 사람은 가져갈 수 없어요. 두 장까지 찜할 수 있고, 지을 때 보석을 내요. 남은 무지개 보석이 있으면 한 개 받아요. 부족한 색을 알아서 대신해요.</p></div>
   <h3>왕국 방문객</h3><p>방문객이 원하는 할인 색과 건물 단계를 먼저 갖추면 별을 더 받아요. 한 차례에 한 명만 초대해요. 둘 이상이면 골라요. 남은 손님은 다음 차례에도 초대할 수 있지만 다른 선장이 먼저 데려갈 수 있어요. 눈 표시는 상대도 지을 수 있는 건물이에요.</p>`}
   ${g===20?'<p><b>비밀 설계도</b> · 내 찜에서 단계를 고르면 맨 위 뒷면 카드 한 장을 받아요. 결과는 나만 볼 수 있어요.</p>':''}
   ${!first?'<p>무지개까지 10개만 보관해요. 넘치면 가진 일반 보석을 골라 돌려줘요. 이미 10개면 찜해도 무지개를 받지 않아요. 건물을 지을 때 무지개로 아낄 색도 고를 수 있어요.</p>':''}
   <h3>비용과 보급</h3><p>할인이 쌓이면 무료로 지을 수도 있어요. 쓴 보석은 공용 창고에 돌아가요. ${first?'한 바퀴 돌면 두 개 미만인 색에 하나씩 채워요. 보석이 두 개도 없으면 바로 보충해요.':'자동 보충은 없어요. 남은 색이 세 가지보다 적으면 남은 색을 하나씩 받아요. 모두 바닥나면 한 개를 돌려줘서 창고를 열 수 있어요.'}</p>
   <h3>마지막 차례</h3><p>둘이면 두 번째, 셋 이상이면 뒤의 두 사람이 ${first?'10라운드에':'처음에'} 보석 하나를 더 받아요. ${course?'수업 종료 기준에 도달하면':'별 '+g+'개에 도달하면'} 그 라운드의 남은 사람까지 마쳐요. ${course?.prefs.mode===3?'모두 함께 팀 목표를 채워요.':`별이 가장 많으면 승리! ${first?'동점이면 함께 이겨요.':'동점이면 건물을 더 적게 지은 쪽이 승리해요. 개수까지 같으면 함께 이겨요.'}`}</p>
   ${!course&&first&&active()?btn('guide',guided?'첫 모험 안내 끄기':'첫 모험 안내 다시 켜기','soft full'):''}
   ${course?'':btn('practice',ico('book')+'건물 짓기 연습','secondary full')}${btn('close','알겠어요','primary full')}`);
}
const pts=id=>Voyage.points(id,s.config.goal);
const costOf=id=>Voyage.needs(id,s.config.goal);
const quote=(p,id)=>price(p,id,s.config.goal);
const totalOf=p=>score(p,s.config.goal);
const resultOf=(p,id)=>preview(p,id,s);
const contenders=(p,id)=>s.market.includes(id)?s.seats.filter(x=>x!==p&&quote(x,id).ok):[];
const goalTitle=()=>Voyage.modes[s.config.goal].name;
const getsAid=i=>s.round===Voyage.aidRound(s.config.goal)&&Voyage.eligible(s,i);
// 깃과 모자 모양을 달리한 방문객 초상. 작은 표시와 왕국 파노라마에서 함께 쓴다.
function portrait(mid){
 const tint=['#6cd89c','#68cefa','#cda4ff','#ffc660','#7ed5ca','#fe9387','#b297fa','#899cfc','#f2bc89','#75c4ff','#ff9db0','#ffa879'][mid];
 const hat=['M3 15Q1 0 24 4L18 14Z','M3 15Q1 4 12 4Q21 4 21 15L17 11H6Z','M4 13 2 4 9 8 12 1 16 8 22 4 20 13Z','M1 13 6 10 13 1 18 10 23 13Z'][mid%4];
 return `<svg viewBox="0 0 24 26" class="guest" aria-hidden="true" width="25" height="27"><path fill="${tint}" d="M2 26Q12 9 22 26Z"/><circle cx="12" cy="14" r="8" fill="#ffe0ba"/><path fill="${tint}" stroke="#12223b" stroke-width=".65" d="${hat}"/><circle cx="13" cy="9" r="1.8" fill="#fff5b2"/><path stroke="#281c41" stroke-width="1.7" stroke-linecap="round" d="M9 14v1m6-1v1"/><path stroke="#ac5a4b" d="M10 18q2 2 4 0" fill="none"/></svg>`;
}
function missionStrip(p){
 if(simple())return '';
 const badges=s.missions.map(mid=>{
   const m=Voyage.missions[mid],q=Voyage.progress(p,mid),owner=Voyage.owner(s,mid,p);
   const rival=Math.max(...s.seats.filter(o=>o!==p).map(o=>Voyage.progress(o,mid).count));
   const icons=q.need.map((qty,i)=>qty?`<span class="reqbit ${qty===q.got[i]?'reached':''}">${i<5?orb(i,16):TIERS[i-5]}${qty===q.got[i]?'✓':qty-q.got[i]}</span>`:'').join('');
   const label=owner?(owner===p?'내가 초대':esc(owner.name)+' 초대'):`나 ${q.count}/${q.total} · ${coop()?'동료':'상대'} ${rival}/${q.total}`;
   return `<span class="request ${owner?'done':q.left===1?'closegoal':''}">
     <span class="goalname">${portrait(mid)}<span>${m.name}</span> <b>+${m.value}</b></span>
     ${owner?'':`<span class="needicons"><span class="sr">더 지을 건물</span>${mid===7&&q.left>3?'다섯 색 · '+q.left+'색 남음':icons}</span>`}
     <span class="race">${label}</span>
     <span class="track"><i style="width:${owner?100:100*q.count/q.total}%"></i></span></span>`;
 }).join('');
 return btn('missions',`<span class="questname">${ico('flag',16)} 방문객</span>${badges}${ico('arrow',16)}`,'requests size'+s.missions.length);
}
function requests(){
 const p=own();
 const list=s.missions.map(mid=>{
   const m=Voyage.missions[mid],q=Voyage.progress(p,mid),who=Voyage.owner(s,mid,p);
   const rows=q.need.map((n,i)=>n?`<div class="reqline">${i<5?orb(i,21)+N[i]+' 할인 건물':ico('anchor',20)+TIERS[i-5]+' 건물'} <strong>${'●'.repeat(q.got[i])+'○'.repeat(n-q.got[i])} ${q.got[i]}/${n}채</strong></div>`:'').join('');
   const status=who?esc(who.name)+' 초대':q.left?'조건 '+q.left+'개 남음':'차례를 마치면 초대!';
   const race=s.seats.map(o=>{
     const v=Voyage.progress(o,mid);
     return `<div class="racer"><span>${esc(o.name)}</span><meter min="0" max="${v.total}" value="${v.count}" aria-label="${esc(o.name)}의 진행 상황"></meter> ${v.count}/${v.total}</div>`;
   }).join('');
   const needed=q.need.findIndex((n,i)=>q.got[i]<n);
   const left=!who&&q.left===1?'<p class="goalsoon">'+(needed<5?N[needed]+' 할인':TIERS[needed-5])+' 건물 한 채만 더 지으면 완성!</p>':'';
   return `<div class="reqcard"><div class="label"><h3>${portrait(mid)} ${m.name} · +${m.value}점</h3><span>${status}</span></div>${rows}${left}${race}${!who?btn('focusGoal:'+mid,focusGoal===mid?'테두리 끄기':'관련 건물 보기','secondary full'):''}</div>`;
 }).join('');
 popup('missions','왕국 방문객',`<p>필요한 할인이나 단계를 먼저 갖추면 별을 받아요. 한 차례에 한 명만 초대해요. 게임판 숫자는 더 지을 건물 수예요.</p>${list}${btn('close','게임판으로','primary full')}`);
}
function targetLine(p){
 const id=p.target;
 if(id<0)return '';
 const q=quote(p,id);
 return btn('target',ico('flag',16)+C[id].name+' · '+(q.ok?'건설 가능':q.short+'개 부족')+ico('arrow',14),'badgegoal pinned',me().bot?'disabled':'');
}
function showPlan(){
 const p=me(),id=p.target;
 if(id<0)return;
 const q=quote(p,id),v=Voyage.view(s);
 const rows=q.need.map((n,i)=>n?`<div class="reqline">${orb(i,23)} ${N[i]}<strong>${Math.min(p.stock[i],n)} / ${n}</strong> ${q.missing[i]?q.missing[i]+'개 부족':ico('check',18)+' 준비 완료'}</div>`:'').join('');
 const picks=Voyage.gather(v,id).picks;
 selectedId=id;
 popup('target','필요한 보석',`<div class="example">${art(id,'mini')}<b>${C[id].name} · ${pts(id)}점</b></div>
   <div class="reqcard">${rows||'할인으로 무료 건설!'}</div>
   ${!simple()&&sum(q.need)>10?'<p>보관함에 들어가도록 할인부터 '+(sum(q.need)-10)+'개 더 모아요.</p>':''}
   ${q.pay[5]?'<p>무지개 보석 '+q.pay[5]+'개를 자동으로 써요.</p>':''}
   <p>${q.ok?'지금 지을 수 있어요.':!simple()&&sum(q.need)>10?'할인이 쌓이면 다시 살펴보세요.':!picks.length?'창고가 비었어요. 보석 한 개를 돌려줘요.':course?.prefs.hints===0?'보석 '+q.short+'개가 더 필요해요.':'남은 보석 '+q.short+'개 · 이번에는 '+picks.map(i=>N[i]).join(' + ')+' 모으기를 추천해요.'}</p>
   <div class="actions">${btn('unpin','표시 끄기','soft')}${btn('details','건물 보기','primary')}</div>`);
}
function takeLabel(){
 const spill=Voyage.overflow(s,me(),selection);
 return selection.length+'개 받고 '+(spill?spill+'개 반납':'차례 끝');
}
function balances(before,after){
 return `<div class="balances">${N.slice(0,5).map((name,i)=>`<span>${orb(i,19)} ${name}<b>${before.stock[i]} → ${after.stock[i]}</b></span>`).join('')}</div>`;
}
function giveBackDialog(reset=true){
 const p=me(),n=Voyage.overflow(s,p,selection);
 if(reset)drops=Voyage.giveBack(s,p,p.target,selection);
 const after=Voyage.afterTake(s,p,selection,drops);
 popup('drops','보관함 10칸',`<p>${selection.map(i=>N[i]).join(' + ')} 보석을 받으려면 가진 보석 ${n}개를 돌려줘요. 바꾸려면 ‘다시 선택’을 눌러요.</p>
   ${balances(p,after)}
   <p>보유량 ${sum(p.stock)} → ${sum(after.stock)}개 · 무지개 ${p.stock[5]}개 포함</p>
   <div class="lessonbank">${p.stock.slice(0,5).map((v,i)=>btn('drop:'+i,orb(i,24)+N[i]+' '+v,'pick',v>drops.filter(x=>x===i).length&&drops.length<n?'':'disabled')).join('')}</div>
   <p role="status">반납 ${drops.length}/${n} · ${drops.map(i=>N[i]).join(' + ')||'돌려줄 보석을 골라요.'}</p>
   <div class="actions">${btn('clearDrops','다시 선택','soft')}${btn('exchange','돌려주고 가져오기','primary',drops.length===n?'':'disabled')}</div>`);
}
function explanation(){
 const logs=s.log.filter(l=>l.reason);
 popup('explain','AI의 생각',logs.map(l=>`<div class="reqcard"><b>${esc(s.seats[l.who].name)} · ${l.round}라운드</b><p>${esc(l.text)}</p>${esc(l.reason)}</div>`).join('')||'<p>AI가 행동하면 이유를 볼 수 있어요.</p>');
}
function me(){return s.seats[s.turn]}
function own(){return s.config.mode==='ai'?s.seats[0]:me()}
function active(){return screen==='board'&&!me().bot&&s.phase==='turn'&&!locked}
function stocks(p,overview=false){
 const d=discount(p),types=N.slice(0,simple()?4:6);
 const streets=types.map((name,i)=>{
   const buildings=p.route.filter(id=>C[id].bonus===i);
   const pile=buildings.slice(-3).map(id=>art(id,'house')).join('');
   return `<span class="district">${pile||'<i></i>'}${i===5?'대신':d[i]+'개'}</span>`;
 }).join('');
 return `<div class="ledger" style="--colors:${types.length}">
  <b title="쓰면 사라지는 보석">${overview?'보석':'내 보석'}</b>${types.map((name,i)=>`<span class="resname">${orb(i,22)}<strong>${p.stock[i]}</strong></span>`).join('')}
  <b title="지은 건물로 매번 아끼는 보석">계속 할인</b>${streets}
  ${simple()?'':'<b title="보유한 보석과 할인을 더한 수">쓸 수 있음</b>'+types.map((name,i)=>'<span class="power">'+(i===5?'+'+p.stock[i]:p.stock[i]+d[i])+'</span>').join('')}
 </div>`;
}
// 같은 순서로 지은 건물은 저장을 불러온 뒤에도 같은 자리에 놓인다.
function stage(p){
 const n=p.route.length;
 return n>=10?'하늘 도시':n>=7?'섬 연합':n>=5?'구름 항구':n>=3?'정원 마을':n?'작은 마을':'빈 섬';
}
function skyline(p,key){
 const count=p.route.length;
 const rows=Math.max(1,Math.ceil(count/9));
 const plots=[[180,49],[122,57],[239,57],[151,78],[214,78],[54,72],[310,72],[96,88],[266,88]];
 const buildings=[
   '<path fill="#c092ed" d="M-15-11a15 15 0 0130 0Z"/><path stroke="#efb75c" stroke-width="5" d="m1-22 14-9"/>',
   '<path fill="#ff7861" d="M-9 0l4-26H5L9 0Z"/><rect x="-6" y="-30" width="12" height="9" fill="#fff9b3"/><path fill="#224b82" d="M-10-30 0-38 10-30Z"/>',
   '<path stroke="#99f6ff" stroke-width="3" fill="#16acbe" d="M-13-4Q0-37 13-4Z"/><circle cy="-17" r="7" fill="#7be87b"/>',
   '<path fill="#fff1bb" d="M-16 0V-23H-8V-13H8V-23H16V0Z"/><path fill="#408cd8" d="M-19-23l7-12 7 12ZM-8-20 0-40 8-20ZM5-23l7-12 7 12Z"/>',
   '<ellipse cy="-23" rx="19" ry="9" fill="#fc984a"/><path stroke="#ffe89f" stroke-width="3" d="M-18-23H18M0-31v16"/>',
   '<path stroke="#fbf4d6" stroke-width="6" d="M-13-34 13-8M13-34-13-8"/><circle cy="-21" r="4" fill="#b67040"/>',
   '<path fill="#60e7ff" d="M-9-4-17-23-6-17 0-35 8-16 16-23 10-4Z"/>',
   '<path fill="#d34057" d="M-19-10 0-21 19-10ZM-15-20 0-31 15-20Z"/><circle cx="-13" cy="-13" r="7" fill="#ffadd5"/>',
   '<path d="M-18 0Q0-30 18 0" fill="none" stroke="#fff0ba" stroke-width="7"/>'
 ];
 const island=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
   <path fill="#325579" d="M-103 0-74 31-59 27-18 56-6 42 29 50 46 28 67 34 103 0Z"/>
   <path fill="#203c67" d="M-103 0-74 31-59 27-18 56-38 10 29 50 14 3Z"/>
   <ellipse rx="103" ry="32" fill="#4b9976" stroke="#f5d28c" stroke-width="3"/>
   <ellipse cy="-4" rx="97" ry="28" fill="url(#grass${key})"/>
   <path stroke="#a5f3ff" stroke-width="5" d="M-42 27l-1 20m7-19v11"/></g>`;
 const land=Array.from({length:rows},(_,row)=>{
   const ids=p.route.slice(row*9,row*9+9);
   const village=ids.map((id,i)=>{
     const [x,y]=plots[i],c=C[id],t=1+c.tier*.14;
     return `<g class="${c.tier===2?'landmark':'houseplot'}" transform="translate(${x} ${y}) scale(${t})"><title>${c.name}</title>
       ${c.tier===2?'<circle cy="-17" r="24" fill="#ffe18b77" stroke="#ffe784" stroke-dasharray="2 4"/>':''}
       <ellipse rx="17" ry="4" fill="#193e5977"/><path fill="#ffdf9e" d="M-10 0V-16L0-25 10-16V0Z"/>
       <path fill="#865236" d="M-3 0V-7H3V0Z"/>${buildings[c.art]}
       <circle cy="2" r="4" fill="${['#7bdcff','#56eda9','#ffd354','#ff7972','#cf9dff'][c.bonus]}" stroke="#fff"/></g>`;
   }).join('');
   const links=ids.length>=5?island(45,71,.4)+island(315,71,.4)+'<path stroke="#ebc392" stroke-width="6" fill="none" d="M55 72Q74 62 104 72M257 72Q286 62 305 72"/>':'';
   const harbor=ids.length>=5?'<path stroke="#ffd58a" stroke-width="5" d="M30 78l-7 16m9-12 6 12"/><path fill="#fff8d0" d="M9 86V68l13 18Z"/><path fill="#ff9478" d="M1 87h22l-5 6H6Z"/>':'';
   const outpost=ids.length>=7?'<path fill="#fffaca" d="M325 76V42h8v34Z"/><path fill="#ff755e" d="m320 42 9-14 9 14Z"/><circle cx="329" cy="49" r="3" fill="#137098"/>':'';
   const ship=!row&&count>=10?'<g><ellipse cx="54" cy="21" rx="23" ry="11" fill="#ffa464"/><path d="M31 21h46M41 28l7 11h13l7-11" fill="none" stroke="#fff1a9" stroke-width="3"/></g>':'';
   const gardens=ids.length>=3?'<path stroke="#fbe1ab" stroke-width="4" fill="none" d="M103 72Q141 42 176 63T255 72"/><path fill="#286b53" d="M98 52l8-21 8 21Zm155 4 8-20 8 20ZM173 86l7-20 7 20Z"/>':'';
   return `<g transform="translate(0 ${row*116})">${links}${island(180,62,1)}${gardens}${harbor}${outpost}${village}${ship}</g>`;
 }).join('');
 return `<svg class="panorama" role="img" aria-label="하늘섬에 지은 건물 ${count}채" viewBox="0 -8 360 ${rows*116+18}">
 <defs><linearGradient id="grass${key}" x2="0" y2="1"><stop stop-color="#c5ec8b"/><stop offset="1" stop-color="#5bbc99"/></linearGradient></defs>${land}${p.prizes.map((mid,j)=>`<g transform="translate(${126+j*28} 87)"><title>${Voyage.missions[mid].name}</title>${portrait(mid)}</g>`).join('')}</svg>`;
}
function badges(i){
 const a=Voyage.achievements(s.seats[i],s.config.goal);
 return [
  ['무료 건설',a.free,3],[simple()?'네 색 할인':'다섯 색 할인',a.colors,simple()?4:5],
  ...(!simple()?[['손님 두 명 초대',s.seats[i].prizes.length,2]]:[]),
  ...(course?.prefs.mode===3?[]:[['역전승',Number(Voyage.comeback(s,i)),1]]),['최고 단계 건물',a.high,3],['보석 절약',a.saved,20]
 ].map(([name,value,limit])=>({name,value:Number(value),limit:Number(limit)}));
}
function challenges(i){
 const selectable=s.phase!=='end'&&s.config.mode==='ai'&&i===0;
 const rows=badges(i).map(({name,value,limit},j)=>{
   const done=value>=limit;
   const info=`<span>${name}</span><b>${done?'달성! ':''}${value}/${limit}</b>`;
   const cls='badgeRow'+(done?' earned':'');
   return selectable?btn('track:'+j,info,cls,'aria-pressed="'+(tracked===j)+'"'):`<div class="${cls}">${info}</div>`;
 }).join('');
 popup('challenges','이번 판 도전',`<p>${esc(s.seats[i].name)} · 별 점수에는 영향이 없어요. ${selectable?'하나를 눌러 게임판에 표시해요. 다시 누르면 꺼져요.':''}</p>${rows}<p class="tiny">역전승은 최근 기록에 뒤졌던 라운드가 남아 있고, 마지막에 점수로 단독 우승하면 받아요.</p>`);
}
function glory(p){
 const i=s.seats.indexOf(p),a=Voyage.achievements(p,s.config.goal);
 return `<div class="glory"><strong>${ico('star',16)} ${esc(p.name)} · ${course?.prefs.mode!==3&&Voyage.comeback(s,i)?'대역전의 주인공':a.title}</strong>
 <span>${stage(p)} · 무료 건설 ${a.free}회 · 보석 ${a.saved}개 절약</span>
 ${a.best>=0?btn('replay:'+i,'최고의 한 수 · '+C[a.best].name+' +'+a.peak+'점 '+ico('arrow',16),'replay'):''}</div>`;
}
function replay(i){
 const p=s.seats[i],a=Voyage.achievements(p,s.config.goal),h=a.highlight;
 if(!h)return;
 popup('replay','최고의 한 수',`<div class="memory">${art(h.id,'mini')}<h3>${C[h.id].name}</h3>
 <b>${h.before}점 → ${h.before+a.peak}점</b><p>${h.awards.length?gainLine(h.id,h.awards):'건물 점수 +'+a.peak+'점'}</p>
 </div>
 ${costRows(h.id,h.need)}<p>당시 할인으로 보석 ${h.saved}개를 아꼈어요.${sum(h.need)?'':' 무료 건설!'}</p>`);
}
function kingdoms(){
 const views=s.seats.map((p,i)=>btn('view:'+i,`<b>${esc(p.name)} · ${totalOf(p).total}점</b>${skyline(p,'compare'+i)}<span>${stage(p)} · ${p.route.length}채</span>`,'town')).join('');
 popup('kingdoms','왕국 비교','<div class="towns">'+views+'</div><p>섬을 누르면 자세히 볼 수 있어요.</p>');
}
function inspect(i){
 const p=s.seats[i],v=totalOf(p),d=discount(p);
 const saved=Lesson.savings(p);
 const groups=d.slice(0,s.supply.length).map((n,color)=>{
   if(!n)return '';
   return `<h3>${orb(color,22)} ${N[color]} 보석 ${n}개씩 할인</h3>`+p.route.map((id,j)=>C[id].bonus===color?`<div class="rline">${art(id,'thumb')}<div>${C[id].name}<small>${TIERS[C[id].tier]} · 보석 ${saved[j]}개 절약</small></div><b>${pts(id)}점</b></div>`:'').join('');
 }).join('');
 popup('inspect',esc(p.name)+'의 왕국',`<p>별 ${v.total}개 · 건물 ${p.route.length}채${simple()?'':' · 찜한 건물 '+p.hand.length+'장'}</p>
 ${skyline(p,'view')}${glory(p)}${btn('challenges:'+i,'이번 판 도전','soft full')}${stocks(p,true)}${simple()?'':`<div class="bill">건물 ${v.ports}점 · 보너스 ${v.bonus}점</div><p>초대한 손님 · ${p.prizes.map(mid=>portrait(mid)+Voyage.missions[mid].name).join(', ')||'아직 없어요'}</p>`}
 ${!simple()?s.missions.filter(mid=>!Voyage.owner(s,mid,p)).map(mid=>`<div class="racer">${portrait(mid)}${Voyage.missions[mid].name} · ${Voyage.progress(p,mid).count}/${Voyage.progress(p,mid).total}</div>`).join(''):''}
 <p>최근 행동 · ${esc(s.log.find(row=>row.who===i)?.text||'아직 없어요')}</p>
 ${groups||'<p>첫 건물을 지으면 여기에서 모은 할인을 볼 수 있어요.</p>'}`);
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
 if(!s.log.length){popup('log','게임 기록','<p>첫 행동을 확정하면 여기에 기록돼요.</p>');return;}
 search??={term:'',seat:-1,oldest:false};
 popup('log','게임 기록',`<p>최근 행동 20개 중 <b id="matches" role="status"></b></p>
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
 else if(step==='buy'&&drill.phase===2){drill.phase=3;audio?.play('build');}
 else if(step==='help')drill.tip='파란 물 보석 하나와 노란 빛 보석 하나를 눌러요.';
 else if(drill.phase===1){
   const i=Number(step);
   if(![0,2].includes(i)||drill.picks.includes(i))drill.tip='카드 아래와 같은 모양을 하나씩만 골라요.';
   else{audio?.play('pick',i);drill.picks.push(i);drill.tip='';if(drill.picks.length===2)drill.phase=2;}
 }
 const {phase,picks,tip}=drill;
 const demo=C.find(c=>c.bonus===1&&c.cost.join()==='1,0,1,0');
 const second=C.find(c=>c.tier===0&&c.cost[1]===1&&sum(c.cost)===2);
 const q=price({route:[demo.id],stock:zero()},second.id);
 const example=phase===3?second:demo;
 const title=['','보석 두 개 모으기','건물 짓기','할인 확인하기'][phase];
 popup('practice','건물 짓기 연습 · '+phase+'/3',`
   <h3>${title}</h3>
   <p>${phase===1?'물과 빛 보석을 하나씩 눌러 보세요.':phase===2?'준비 끝! 다음 차례에 첫 건물을 지어요.':'건물을 지어 별 1개를 얻었어요. 다음 카드에서 숲 보석이 줄었어요.'}</p>
   <div class="example">${art(example.id,'mini')}<div><b>${example.name} · ${Voyage.points(example.id,8)}점</b>
   <p>원래 비용 ${amounts(example.cost)}</p>
   <p>${phase===3?'할인 후 '+amounts(q.need):'받는 할인 '+orb(example.bonus,22)+' '+N[example.bonus]+' 한 개씩'}</p></div></div>
   ${phase===1?`<div class="lessonbank">${N.slice(0,4).map((name,i)=>btn('practice:'+i,orb(i,32)+name,'pick '+(picks.includes(i)?'chosen':''),'aria-pressed="'+picks.includes(i)+'"')).join('')}</div>
   <p role="status">${tip||'모은 보석 '+picks.length+' / 2'}</p>${btn('practice:help','힌트 보기','quiet')}`:
   phase===2?btn('practice:buy','물과 빛으로 건물 짓기','primary full'):`<p>다음 건물부터 ${orb(1,21)} 숲 보석이 하나씩 덜 필요해요. 이 할인은 계속 남아요.</p>
   ${btn('practice:reset','다시 연습','quiet')}`}
   ${screen==='home'&&!s?btn('lessonPlay',phase===3?'입문 AI와 시작':'건너뛰고 시작',phase===3?'primary full':'quiet'):btn('close','연습 마치기','secondary full')}`);
 if(phase===1&&picks.length)focusAction('practice:'+(picks[0]===0?2:0));
 if(phase===2)focusAction('practice:buy');
 if(phase===3)focusAction('lessonPlay');
}
function card(id,p){
 if(id<0)return '<div class="emptydock">빈 자리</div>';
 const c=C[id],q=quote(p,id),rivals=!simple()&&contenders(p,id).length;
 const bonus=simple()?0:resultOf(p,id).bonus;
 const fresh=[...changes.values()].some(e=>e.next===id);
 const related=focusGoal>=0&&Voyage.progress({...p,route:[...p.route,id]},focusGoal).count>Voyage.progress(p,focusGoal).count;
 const tag=p.hand.includes(id)?'내 찜':p.target===id?'표시 중':rivals?ico('eye',14)+'<span class="sr">'+(coop()?'동료':'상대')+'도 지을 수 있어요</span>':'';
 const reduced=recentBuild.get(s.seats.indexOf(p))?.affected.includes(id);
 const missing=q.missing.findIndex(Boolean),free=!sum(q.need);
 const badge=q.short===1?(q.pay[5]?'':orb(missing,15))+' 1개 부족':'';
 const cost=free?'보석 없이':q.need.map((n,i)=>n?'<span class="amt">'+orb(i,21)+'<span class="fareName">'+N[i]+'</span>'+n+'</span>':'').join('');
 return btn('card:'+id,`${art(id)}
   <span class="points">${ico('star',15)}${pts(id)}<span class="sr">점</span>${bonus?'<em>+'+bonus+'<span class="sr"> 보너스</span></em>':''}</span>
   <span class="reward">${orb(c.bonus,21)}<span><span class="fareName">${N[c.bonus]} </span>할인</span></span>
   ${tag?'<span class="porttag">'+tag+'</span>':''}
   ${fresh?'<span class="fresh">새 카드</span>':''}
   ${badge?'<span class="statuschip">'+badge+'</span>':''}
   <span class="outlook" hidden>받으면 가능</span>${related?'<span class="sr">선택한 목표에 필요한 건물</span>':''}<span class="island">${c.name}</span>
   <span class="fare"><span class="sr">할인 적용 가격</span>${cost}${q.ok?'<b>'+ico('check',15)+'<span>지금 지어요</span></b>':'<span class="sr">보석 '+q.short+'개 부족</span>'}</span>`,
   'port'+(reduced?' v9Reduced':'')+(related?' related':'')+(q.ok?' afford':'')+(free?' free':'')+(p.hand.includes(id)?' booked':'')+(p.target===id?' marked':''),me().bot?'disabled':'');
}
function rivalLine(o,i){
 if(simple()||o===own())return '';
 const d=discount(o),last=s.log.find(row=>row.who===i);
 const race=s.missions.map(mid=>{
   const q=Voyage.progress(o,mid),host=Voyage.owner(s,mid,o);
   return host?(host===o?'✓':'–'):q.count+'/'+q.total;
 }).join(' · ');
 return `<span class="rivalLine"><span class="assets"><small>보석 / 할인</small>${o.stock.map((n,j)=>`<span>${orb(j,17)}${n}${j===5?'':'/'+d[j]}</span>`).join('')}</span>
 <small>찜 ${o.hand.length}/2 · 방문객 ${race}</small><small>${esc(last?.text||'첫 차례 준비 중')}</small></span>`;
}
function players(){
 return s.seats.map((o,i)=>{
   const v=totalOf(o).total,left=Math.max(0,targetScore()-v);
   return btn('view:'+i,`<span class="avatar a${i}">${ico(o.bot?'ship':'flag',17)}</span>
    <span class="pname">${esc(o.name)}${o.bot?' · AI':''}<small>${getsAid(i)?'응원 보석 · '+N[Voyage.aidColor(s,i)]+' 1개':coop()&&!o.route.length?'첫 건물 준비 중':'건물 '+o.route.length+'채'+(o.hand.length?' · 찜 '+o.hand.length+'장':'')}</small></span>
    <b>${ico('star',15)}${v}<span class="sr">점, 왕국 보기</span><em class="remain">${pointRace()?left?left+'개 더':'달성!':o.route.length+'채'}</em></b>
    ${rivalLine(o,i)}<span class="meter"><i style="width:${Math.min(100,100*v/targetScore())}%"></i></span>`,
    'player '+(pointRace()&&left<=3?'near ':'')+(i===s.turn?'active':''));
 }).join('');
}
function hand(){
 const p=me();
 popup('hand','찜한 건물 · '+p.hand.length+'/2',`
  <p>${orb(5,20)} 무지개 보석 · 내 것 ${p.stock[5]}개 / 창고 ${Voyage.moon(s)}개</p><p>부족한 색을 자동으로 대신해요.</p>
  ${p.hand.length?'<p>나만 지을 수 있어요. 카드를 골라 보석을 내고 지어요.</p>':'<p>아직 카드가 없어요. 마음에 드는 카드를 눌러 먼저 찜할 수 있어요. 한 차례가 필요해요.</p>'}
  <div class="handgrid">${p.hand.map(id=>`<div class="heldCard">${card(id,p)}<small>${C[id].name} · ${quote(p,id).ok?'건설 가능':quote(p,id).short+'개 부족'}</small></div>`).join('')}</div>
  ${s.config.goal===20?`<h3>비밀 설계도</h3><p>어떤 건물이 나올지 몰라요. 단계를 고르면 한 차례를 써서 한 장을 찜해요. 내 찜에서 나만 볼 수 있어요. ${Voyage.bonusMoon(s,p)?'무지개 +1':'이번엔 무지개 없이 받아요.'}</p>
  <div class="choices">${TIERS.map((name,i)=>btn('blind:'+i,name+' 찜','pick',p.hand.length===2||!s.decks[i].length||lastRound()?'disabled':'')).join('')}</div>`:''}
  ${btn('close','게임판으로','secondary full')}`);
}
function publicMove(text){
 return text.replace(/ · \+0점$/,'');
}
function advice(last){
 if(!me().bot&&me().lost)return (last?s.seats[last.who].name+' · '+last.text+' · ':'')+'표시한 카드는 더 이상 없어요.';
 if(last)return s.seats[last.who].name+' · '+publicMove(last.text);
 return me().bot?'잠시 기다려 주세요.':'아래는 가격, 위는 별과 할인!';
}
function buildingNote(p){
 const built=recentBuild.get(s.seats.indexOf(p));
 if(!built)return '';
 const {color,affected,free,delta}=built;
 const id=affected.find(id=>s.market.includes(id));
 const benefit=id==null?'앞으로 1개씩 절약':C[id].name+' '+(quote(p,id).need[color]+1)+' → '+quote(p,id).need[color]+'개';
 return (free?'무료 건설! ':'')+(delta?'별 +'+delta+' · ':'')+N[color]+' 할인! '+benefit;
}
function rememberBuild(prev,next){
 const who=prev.turn,p=next.seats[who],old=prev.seats[who];
 const slot=prev.market.findIndex((id,i)=>id!==next.market[i]);
 lastChange=slot<0?null:{id:prev.market[slot],next:next.market[slot],who};
 changes.delete(who);
 if(lastChange)changes.set(who,{...lastChange,round:prev.round});
 const previous=recentBuild.get(who);
 recentBuild.delete(who);
 if(p.route.length===old.route.length)return;
 const id=p.route[p.route.length-1],color=C[id].bonus;
 const affected=next.market.filter(k=>k>=0&&prev.market.includes(k)&&quote(old,k).need[color]>0);
 const without={...p,route:old.route};
 const unlocked=[...next.market,...p.hand].filter(k=>k>=0&&quote(p,k).ok&&!quote(without,k).ok);
 recentBuild.set(who,{color,id,unlocked,combo:Boolean(previous),awards:p.prizes.length-old.prizes.length,affected,free:!sum(quote(old,id).need),delta:totalOf(p).total-totalOf(old).total});
}
function growthNote(i){
 const build=recentBuild.get(i);
 if(!build)return '';
 const {color,id,unlocked,combo,awards,free}=build;
 const prefix=awards?'손님 초대! ':free?'무료 건설! ':C[id].tier===2?'최고 단계! ':combo?'연속 건설! ':'';
 const p=s.seats[i],n=unlocked.filter(k=>s.market.includes(k)||p.hand.includes(k)).length;
 return prefix+N[color]+' 할인 +1'+(n?' · '+n+'채 더 지을 수 있어요':' · '+stage(p));
}
function hint(stage){
 hintLevel=stage;
 const button=app.querySelector('.tipbtn');
 button.setAttribute('aria-pressed',String(stage>0));
 button.textContent=['힌트','이유','추천','숨기기'][stage];
 button.setAttribute('aria-label',['힌트 보기','힌트 이유 보기','추천 보기','힌트 닫기'][stage]);
 app.querySelectorAll('.suggested').forEach(el=>el.classList.remove('suggested'));
 $('advice').textContent=stage?tip(stage):advice(s.log[0]);
}
function tip(stage){
 const p=me(),v=Voyage.view(s),ids=[...v.market,...p.hand];
 const available=ids.filter(id=>quote(p,id).ok);
 const guidedStart=simple()&&guided&&!p.route.length;
 const pick=p.target>=0?(quote(p,p.target).ok?{kind:'buy',id:p.target}:Voyage.gather(v,p.target)):
   Voyage.decide({...v,level:guidedStart&&!available.length?'starter':'normal'},()=>.5);
 if(pick.kind==='release')return '일반 보석 하나를 돌려 창고를 다시 열어요.';
 const id=pick.kind==='take'?pick.target:pick.id;
 if(stage===1){
   if(p.target>=0)return quote(p,p.target).ok?'표시한 건물을 지을 수 있어요.':'표시한 카드에 필요한 보석을 찾아요.';
   if(available.length)return '지을 수 있는 건물이 '+available.length+'개예요. 어느 할인이 좋을까요?';
   return '카드 아래와 같은 보석을 모아요. 어떤 건물이 가까울까요?';
 }
 if(stage===2){
   if(pick.kind==='hold')return '찜하면 다음에 나만 지을 수 있어요.';
   if(pick.kind==='buy')return N[C[id].bonus]+' 보석을 할인받으면 이 색이 있는 건물을 더 쉽게 지어요.';
   return C[id].name+'에 보석 '+quote(p,id).short+'개가 더 필요해요.';
 }
 const selector=p.hand.includes(id)?'[data-a="hand"]':'[data-a="card:'+id+'"]';
 app.querySelectorAll(selector).forEach(el=>el.classList.add('suggested'));
 if(app.classList.contains('zoomTier')&&v.market.includes(id)){tierIndex=C[id].tier;arrangeMarket();}
 if(pick.kind==='take')for(const i of pick.picks)app.querySelector('[data-a="pick:'+i+'"]').classList.add('suggested');
 if(pick.kind==='hold')return C[id].name+' 나만 짓게 찜하기';
 if(pick.kind==='buy')return (p.hand.includes(id)?'찜한 건물에서 ':'')+C[id].name+' 짓기 · '+(resultOf(p,id).delta?'별 +'+resultOf(p,id).delta:N[C[id].bonus]+' 할인');
 return pick.picks.map(i=>N[i]).join(' + ')+' 가져오기 · '+C[id].name;
}
function coach(){
 const p=me();
 if(course){
   if(course.prefs.hints===0||lastRound()){hint(0);return;}
   if(guided&&!p.route.length){hint(1);return;}
   if(p.target<0){hint(0);return;}
 }
 if(s.last>=0){hint(0);return;}
 if(p.target>=0){hint(3);return;}
 if(!simple()||!guided||p.lost){hint(0);return;}
 if(!p.route.length){
   hint(0);
   $('advice').textContent=tip(3);
   return;
 }
 if(p.route.length===1&&buildingNote(p)){hint(0);$('advice').textContent=buildingNote(p);return;}
 hint(0);
 if(p.route.length===1)$('advice').textContent='이번에는 직접 골라요. 카드 아래 보석을 살펴봐요.';
 else if(p.route.length>=2)$('advice').textContent='별 '+Math.max(0,s.config.goal-totalOf(p).total)+'개 더 모으면 목표 달성!';
}
// 현재 차례에만 쓰는 비교용 카드와 공개 시장의 변동. 개인 찜 내역은 따로 옮기지 않는다.
let compareId=-1,tierIndex=0,zoomChoice=null,showBoardInfo=false;
const changes=new Map();
const coop=()=>course?.prefs.mode===3;
const desktop=matchMedia('(min-width:1000px)');
const smallBoard=matchMedia('(max-width:680px) and (min-height:501px) and (max-height:779px)');
function clearTurn(){
 compareId=-1;tierIndex=0;showBoardInfo=false;
}
function pastMoves(){
 const who=s.seats.indexOf(own()),at=s.log.findIndex(e=>e.who===who);
 return s.log.slice(0,at<0?s.seats.length-1:at).reverse();
}
function recapRows(){
 const rows=pastMoves().map(e=>{
   const added=changes.get(e.who);
   const fresh=added&&added.round===e.round&&added.next>=0&&s.market.includes(added.next);
   return `<div class="moveRow"><b>${esc(s.seats[e.who].name)}</b><span>${esc(publicMove(e.text))}</span>${fresh?'<small>새 카드 · '+C[added.next].name+'</small>':''}</div>`;
 });
 return (own().lost?'<p class="warn">표시해 둔 카드가 시장에서 사라졌어요.</p>':'')+(rows.join('')||'<p>아직 앞선 행동이 없어요.</p>');
}
function showRecap(){
 popup('recap','내 지난 차례 이후',recapRows()+btn('log','전체 기록 보기','secondary full'));
}
function arrangeMarket(){
 if(screen!=='board')return;
 const zoom=docked.matches&&(zoomChoice??smallBoard.matches);
 app.classList.toggle('zoomTier',zoom);
 app.classList.toggle('showInfo',showBoardInfo);
 const info=app.querySelector('[data-a="info"]');
 info.setAttribute('aria-expanded',String(showBoardInfo));
 info.textContent=showBoardInfo?'접기':zoom?'판 정보':'합계';
 info.setAttribute('aria-label',showBoardInfo?'상세 정보 접기':zoom?'선장과 방문객 정보 펼치기':'보석과 할인 합계 펼치기');
 const zoomButton=app.querySelector('[data-a="zoomTier"]');
 zoomButton.textContent=zoom?'전체':'확대';
 zoomButton.setAttribute('aria-pressed',String(zoom));
 TIERS.forEach((name,i)=>{
   app.querySelector('.tier'+i).classList.toggle('chosenTier',i===tierIndex);
   const button=app.querySelector('[data-a="tier:'+i+'"]');
   button.setAttribute('aria-label',name+(zoom?' 카드 보기':' 단계로 이동'));
   if(zoom)button.setAttribute('aria-pressed',String(i===tierIndex));else button.removeAttribute('aria-pressed');
 });
}
function comparePrice(){
 const p=own(),id=compareId>=0?compareId:p.target;
 const el=app.querySelector('.comparePrice');
 if(!el||me().bot)return;
 el.toggleAttribute('hidden',id<0);
 app.querySelectorAll('.market .port').forEach(card=>card.classList.toggle('checking',card.getAttribute('data-a')==='card:'+id));
 if(id<0)return;
 const after=selection.length?Voyage.afterTake(s,p,selection):p;
 const q=quote(after,id),ok=quote(p,id).ok;
 const missing=q.missing.map((n,i)=>n?N[i]+n:'').filter(Boolean).join(' ');
 const text=ok?'지금 지을 수 있어요':lastRound()?'마지막 차례 · 다음 건설 기회 없음':
   Voyage.overflow(s,p,selection)?'반납할 보석에 따라 달라져요':
   !q.ok?(q.pay[5]?q.short+'개 더 필요':missing+' 더 필요'):
   !Voyage.collection(s,selection).done?'가격 충족 · 선택 마치기':p.hand.includes(id)?'받으면 다음 차례에 건설 가능':'받은 뒤 다음 차례에 남아 있으면 가능';
 el.innerHTML=btn('card:'+id,C[id].name+' · '+text,'inline')+
   (compareId>=0?iconBtn('uncompare','비교 닫기','x'):btn('target','표시 관리','inline'));
 keepPrices();
}
// 보석 비교 상자나 미션이 생겨도 선택한 가격이 하단 조작부 뒤로 들어가지 않게 한다.
function keepPrices(){
 if(!docked.matches||screen!=='board'||showBoardInfo)return;
 const shell=app.querySelector('.shell'),bank=app.querySelector(':scope>.stores');
 if(!shell||!bank)return;
 const target=app.querySelector('.market .checking');
 const row=app.classList.contains('zoomTier')?app.querySelector('.chosenTier'):null;
 const market=app.querySelector('.market');
 const rect=market.getBoundingClientRect(),bottom=bank.getBoundingClientRect().top;
 const focus=row||(rect.height<bottom-95?market:target);
 if(!focus||!focus.clientWidth)return;
 const delta=focus.getBoundingClientRect().bottom-bottom+4;
 if(delta>0&&delta<bottom-50)shell.scrollTop+=Math.ceil(delta);
}
function requestChip(index){
 if(!coop())return '';
 const readers=room.wants.map((v,i)=>v===index?i+1:0).filter(Boolean);
 return readers.length?'<small class="requestChip">'+readers.join('·')+'번 요청</small>':'';
}
function flight(from,to,markup){
 if(!from||!to||!from.width||!to.width||speed===2||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const token=document.createElement('div');
 token.className='flight';token.setAttribute('aria-hidden','true');token.innerHTML=markup;app.append(token);
 const at=(r,n)=>'translate('+(r.x+r.width/2-32)+'px,'+(r.y+r.height/2-22)+'px) scale('+n+')';
 const animation=token.animate([{transform:at(from,1),opacity:1},{transform:at(to,.65),opacity:.15}],{duration:speed?175:480,easing:'ease-out'});
 animation.onfinish=()=>token.remove();
}
// 저장이 확정된 뒤 교대 화면으로 넘어갈 때도 직전 공개 행동만 보여 준다.
function actionOrigin(prev,next){
 const now=next.seats[prev.turn],old=prev.seats[prev.turn];
 const built=now.route.length>old.route.length;
 const start=app.querySelector(built?'.market [data-a="card:'+now.route.at(-1)+'"]':'.bank');
 return start?.getBoundingClientRect();
}
function receipt(prev,next,origin){
 const i=prev.turn,p=next.seats[i],old=prev.seats[i],build=recentBuild.get(i);
 const gained=p.stock.map((n,j)=>Math.max(0,n-old.stock[j]));
 let line=build?(build.free?'무료 건설 · ':'')+C[build.id].name+' · '+N[build.color]+' 할인 +1'+(build.delta?' · ★ +'+build.delta:''):next.log[0].text;
 if(build&&p.prizes.length>old.prizes.length)line+=' · '+Voyage.missions[p.prizes.at(-1)].name+' 초대!';
 const panel=app.querySelector('.cover');
 if(screen==='shield'&&panel){
   const note=document.createElement('div');note.className='receipt';
   note.innerHTML='<b>'+esc(p.name)+' · '+esc(line)+'</b>'+(build?skyline(p,'receipt'):'');
   panel.querySelector('h1').before(note);
   const end=note.getBoundingClientRect();
   if(build)flight(origin,end,art(build.id));
   else if(gained.some(Boolean))flight(origin,end,gained.map((n,j)=>n?orb(j,22):'').join(''));
 }
 if(screen==='board'){
   const mine=p===own();
   const player=app.querySelector('[data-a="view:'+i+'"]');
   const target=mine?app.querySelector('.cargo [data-a^="view"]'):player;
   gained.forEach((n,j)=>{
     if(!n)return;
     const from=app.querySelector('[data-a="pick:'+j+'"]')||app.querySelector('.bank');
     const end=mine?app.querySelectorAll('.ledger .resname')[j]:player;
     flight(from?.getBoundingClientRect(),end?.getBoundingClientRect(),orb(j,30)+(n>1?' ×'+n:''));
   });
   if(build){
     const el=app.querySelector('.market [data-a="card:'+lastChange?.next+'"]');
     flight((el?.clientWidth?el:app.querySelector('.market'))?.getBoundingClientRect(),target?.getBoundingClientRect(),art(build.id));
     if(mine)app.querySelectorAll('.ledger .district')[build.color]?.classList.add('earnedNow');
   }
   if(build||p.prizes.length>old.prizes.length)announce(p.name+' · '+line);
 }
}


function motion(prev,next){
 if(speed===2||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const pulse=(el,frames)=>el?.animate(frames,{duration:speed?160:430,easing:'ease-out'});
 const who=prev.turn,p=next.seats[who];
 const player=app.querySelector('[data-a="view:'+who+'"]');
 if(p.bot)pulse(player,[{opacity:.58},{opacity:1}]);
 for(const [i,n] of prev.supply.entries()){
   const diff=next.supply[i]-n;
   if(!diff)continue;
   const bin=app.querySelector('[data-a="pick:'+i+'"] .orb');
   pulse(bin,[{transform:'translateY('+(diff>0?16:-9)+'px) scale(.75)'},{transform:'none'}]);
   const target=p===own()?app.querySelectorAll('.ledger .resname')[i]:player;
   pulse(target,[{transform:'scale(.96)'},{transform:'scale(1.05)'},{transform:'none'}]);
 }
 if(lastChange)pulse(app.querySelector('.market [data-a="card:'+lastChange.next+'"]'),[{opacity:.2,transform:'translateY(-10px) rotate(-2deg)'},{opacity:1,transform:'none'}]);
 if(p.prizes.length>prev.seats[who].prizes.length)pulse(app.querySelector('.requests'),[{filter:'brightness(1.65)'},{filter:'none'}]);

}
function menu(){
 popup('menu','게임 메뉴',`<h3>진행 속도</h3><div class="choices">${['보통','빠르게','연출 끄기'].map((name,i)=>btn('speed:'+i,name,'pick '+(i===speed?'chosen':''),'aria-pressed="'+(i===speed)+'"')).join('')}</div>${btn('log',ico('log')+'게임 기록','secondary full')}${btn('sound',ico('on')+'소리 설정','secondary full')}${btn('rules','게임 방법','secondary full')}${btn('exit','홈으로','quiet full')}`);
}
// 세로 휴대폰에서는 보석 선택과 확정 영역을 스크롤 영역 밖에 둔다.
const docked=matchMedia('(max-width:680px) and (min-height:501px)');
function placeBank(){
 const bank=app.querySelector('.stores'),aside=app.querySelector('aside');
 if(!bank||!aside)return;
 const cargo=app.querySelector('.cargo'),map=app.querySelector('.minimap');
 // 화면이 바뀔 때 기존 요소를 이동해 보석 선택과 미확정 입력을 유지한다.
 const market=app.querySelector('.market'),link=app.querySelector('.challengeLink');
 if(docked.matches&&tracked<0)app.querySelector('.tools').before(link);
 else market.querySelector('.skyhead').prepend(link);
 for(const t of docked.matches?[0,1,2]:[2,1,0])market.append(market.querySelector('.tier'+t));
 const reserved=app.querySelector('.reserved');
 if(desktop.matches){
   app.querySelector('.leftWing').append(cargo);
   cargo.querySelector('.ledger').before(map);
   if(reserved)app.querySelector('.rightWing').append(reserved);
   aside.prepend(bank);
 }else if(docked.matches){
   if(reserved)aside.append(reserved);
   app.append(bank);
   bank.prepend(cargo);
   app.querySelector('.board').append(map);
 }else{
   if(reserved)aside.append(reserved);
   aside.prepend(bank);
   bank.after(cargo);
   cargo.querySelector('.ledger').before(map);
 }
}
function adaptBoard(){
 if(screen!=='board')return;
 const focus=document.activeElement;
 placeBank();arrangeMarket();keepPrices();
 if(focus instanceof HTMLElement&&app.contains(focus)&&focus.clientWidth)focus.focus({preventScroll:true});
}
for(const query of [docked,desktop,smallBoard])query.addEventListener('change',adaptBoard);
function priceStory(p,owner){
 const build=recentBuild.get(owner);
 if(!build)return '';
 const id=build.affected.find(k=>s.market.includes(k));
 if(id==null)return '';
 const amount=sum(quote(p,id).need);
 return `<div class="v9Price" role="status">${art(build.id,'token')}<span>${C[build.id].name} · ${N[build.color]} 1개씩 할인</span>
 <span>→ ${C[id].name} <b>${amount+1}개 → ${amount}개</b></span></div>`;
}
function board(reset=false){
 const oldTop=reset?0:app.querySelector('.shell')?.scrollTop||0;
 screen='board';document.body.className='atsea';app.className=(simple()?'sea starter':'sea expert')+(course?' inClass':'');
 const p=own(),current=me(),ai=current.bot,last=s.log[0];
 const tiers=[2,1,0].map(t=>`<div class="tier tier${t}"><div class="tiername"><span aria-hidden="true">${'◆'.repeat(t+1)}</span>${TIERS[t]}</div>
   ${s.market.slice(t*(simple()?3:4),(t+1)*(simple()?3:4)).map(id=>card(id,p)).join('')}</div>`).join('');
 const held=p.hand.filter(id=>quote(p,id).ok).length;
 const owner=s.seats.indexOf(p);
 const quest=tracked>=0&&s.config.mode==='ai'?badges(owner)[tracked]:null;
 const secret=s.log.find(e=>e.who===owner)?.text.includes('비밀 설계도')&&p.hand.length;
 const blueprint=secret?C[p.hand.at(-1)]:null;
 const growth=blueprint?'비밀 설계도 · '+blueprint.name+' · '+(quote(p,blueprint.id).ok?'건설 가능':quote(p,blueprint.id).short+'개 부족'):growthNote(owner);
 const lastId=lastChange?.id??recentBuild.get(last?.who)?.id;
 const handShortcut=simple()?'':btn('hand','내 찜 '+p.hand.length+'/2'+(held?' · 가능':s.config.goal===20&&p.hand.length<2?' · 비밀 설계도':''),'shortcut inline',ai?'disabled':'');

 app.innerHTML=`<div class="shell">
   <header>${iconBtn('exit',room?.joined?'수업 도움':'홈으로','back')}<span class="brand">${ico('moon',22)}달빛 항로</span>
   <span class="round">${ico('flag',16)} ${course?'<span id="classRound">'+school.short(s,course)+'</span>':`${goalTitle()} ${s.config.goal}점 <small>· ${s.config.mode==='ai'?showLevel(s.config.level)+' AI · ':''} ${s.round}라운드</small>`}</span>
   <span class="tools">
    ${iconBtn('menu','게임 메뉴','tune')}${wide?btn('fold',ico('eye'),'icon','aria-label="보조 메뉴" aria-controls="secondary" aria-expanded="'+!collapsed+'"'):''}
    <span id="secondary" ${wide&&collapsed?'hidden':''}>${iconBtn('log','게임 기록','log')}${titleSound()}</span>
    ${iconBtn('rules','게임 방법','book')}</span></header>
   ${course?school.bar(s,course,false,room):''}
   ${course&&undoText&&s.rev<=undoRev?'<p class="scCompare">앞서 한 선택 · '+esc(undoText)+'<br>'+(s.rev===undoRev?'다시 한 선택 · '+esc(last.text):'다른 행동을 해 보고 비교해요.')+'</p>':''}
   <div class="v10Arena">
   <div class="leftWing"><div class="players n${s.seats.length}">${players()}</div></div>
   <div class="rightWing">${missionStrip(p)}<div class="recapList"><h2>지난 차례 이후</h2>${recapRows()}</div></div>
   <div class="centerWing">
   ${s.last>=0?`<div class="finalcall" role="status">${ico('flag',16)} ${esc(s.seats[s.last].name)} 목표 도달! 마지막 라운드 · ${s.seats.length-s.rev%s.seats.length}명 남음</div>`:course&&lastRound()?'<div class="finalcall" role="status">이번 라운드로 마쳐요 · '+(s.seats.length-s.rev%s.seats.length)+'명 남음</div>':''}
   <div class="turn" role="status"><strong>${esc(current.name)}${ai?' AI가 고르는 중…':'의 차례'}</strong>
   ${last&&!ai?btn('recap','변화 '+pastMoves().length,'recapLink','aria-label="내 지난 차례 이후 행동 '+pastMoves().length+'건"'):''}
   ${lastId!=null?btn('recent:'+lastId,art(lastId,'token'),'lastCard','aria-label="직전 행동 보기"'):''}<span id="advice">${esc(advice(last))}</span>
   ${last?.reason?btn('explain','AI 설명','why','aria-label="AI 행동 이유 보기"'):''}
   ${btn('tip',ico('sun',16)+'힌트','tipbtn',course?.prefs.hints===0?'hidden disabled':ai?'disabled':'aria-pressed="false"')}</div>
   ${simple()&&guided&&!ai&&!p.route.length?`<div class="coach"><span>${s.market.some(id=>id>=0&&quote(p,id).ok)?'② 초록 체크가 있는 건물을 지어요.':'① 보석 2개 모으기 → ② 가격이 맞으면 짓기'}</span>${btn('hide','건너뛰기','inline')}</div>`:''}
   ${!ai?priceStory(p,owner):''}
   <nav class="v9Jump" aria-label="건물 단계 이동">${TIERS.map((t,j)=>btn('tier:'+j,t,'inline')).join('')}
   ${btn('zoomTier','확대','inline')}${btn('info','판 정보','inline')}</nav>
   <div class="board">
    <section class="market" aria-label="지을 건물">
      <div class="label skyhead">${btn('challenges:'+owner,quest?quest.name+' '+quest.value+'/'+quest.limit:'도전','challengeLink',ai?'disabled':'')}<span class="${growth?'growth':''}">${growth||(quest?'한 차례에 한 행동':'한 차례에 하나만 · 모으기 / 짓기'+(simple()?'':' / 찜하기'))}</span></div>
      ${tiers}
    </section>
    <aside>
     <section class="box stores">
       <div class="comparePrice" role="status" hidden></div>
       <div class="label"><h2>보석 가져오기</h2><span id="picktext" role="status">${Voyage.collection(s,[]).message}</span></div>
       <div class="bank">${s.supply.map((n,i)=>btn('pick:'+i,`${orb(i,43)}<span>${N[i]} <b>${n}</b></span><i></i>${requestChip(i)}`,'bin','aria-pressed="false" '+(ai||!n?'disabled':''))).join('')}</div>
       <div class="bankactions"><div id="picks"></div>${btn('cancel','취소','soft','disabled')}${btn('collect',sum(s.supply)?'가져오기':'창고 다시 열기','primary',ai||sum(s.supply)?'disabled':'')}</div>
       <p class="tiny">${simple()?'같은 색을 두 번 골라도 돼요.':'같은 색 2개는 4개 이상 남았을 때만 가능해요.'}</p>
     </section>
     <section class="box cargo">
       <div class="label"><h2>${s.config.limit?`보석 ${sum(p.stock)}/10`:'내 왕국'}</h2>${handShortcut}${btn('view:'+owner,'내 섬 '+ico('arrow',14),'inline')}</div>
       ${btn('view:'+owner,skyline(p,'board'),'minimap','aria-label="내 왕국 크게 보기"')}
       ${stocks(p)}
       ${p.hand.length?'<div class="v9Hand">'+p.hand.map(id=>btn('card:'+id,C[id].name+' · '+(quote(p,id).ok?'가능':quote(p,id).short+'개 부족'),'inline',ai?'disabled':'')).join('')+'</div>':''}
       ${targetLine(p)}
     </section>
     ${simple()?'':`<section class="box reserved">
       ${btn('hand',ico('anchor',18)+'찜한 건물 '+p.hand.length+'/2 <span>'+(held?held+'채 건설 가능':s.config.goal===20?'비밀 설계도':'보기')+'</span>'+ico('arrow',16),'handbtn',ai?'disabled':'')}
       <div class="holds">${p.hand.map(id=>btn('card:'+id,art(id,'thumb')+'<span>'+C[id].name+'<small>'+(quote(p,id).ok?'건설 가능':quote(p,id).short+'개 부족')+'</small></span>','saved',ai?'disabled':'')).join('')}</div>
       <p class="tiny moonleft">${orb(5,17)} 창고 무지개 ${Voyage.moon(s)}개 · ${Voyage.bonusMoon(s,p)?'찜하면 하나 받아요':'지금은 찜만 가능'}</p>
     </section>`}
    </aside>
   </div>
   </div></div>
   ${course?'<p class="tiny">'+(classWarning||(recover?'이 탭에서 2시간 이내 복구 가능':'새로고침하면 수업이 사라져요.'))+'</p>':shared||!storage?'<p class="tiny">이 창에서만 진행 중 · 새로고침하면 사라져요.</p>':''}
 </div>`;
 placeBank();arrangeMarket();comparePrice();

 app.querySelector('.shell').scrollTop=oldTop;
 if(last?.text.includes('달성'))app.querySelector('.requests')?.classList.add('celebrate');
 if(reset){scrollTo(0,0);keepPrices();}
 if(!ai){
   const turn=/** @type {HTMLElement} */(app.querySelector('.turn'));
   coach();
   turn.tabIndex=-1;turn.focus({preventScroll:true});
 }
}
function drawSelection(){
 const count=selection.length;
 app.querySelectorAll('.bin').forEach((el,i)=>{
   const n=selection.filter(c=>c===i).length;
   el.setAttribute('aria-pressed',String(n>0));el.querySelector('i').textContent=n?'×'+n:'';
   el.classList.toggle('filled',n>0);
   el.classList.toggle('unavailable',!Voyage.collection(s,[...selection,i]).ok||Voyage.collection(s,selection).done);
 });
 const collect=/** @type {HTMLButtonElement} */(app.querySelector('[data-a=collect]'));
 const cancel=/** @type {HTMLButtonElement} */(app.querySelector('[data-a=cancel]'));
 const status=Voyage.collection(s,selection);
 collect.disabled=!status.done&&!!sum(s.supply);cancel.disabled=!count;
 $('picks').innerHTML=selection.map((i,k)=>btn('remove:'+k,orb(i,19)+ico('x',13),'removegem',`aria-label="${N[i]} 보석 한 개 빼기"`)).join('');
 collect.textContent=!sum(s.supply)?'창고 다시 열기':status.done?takeLabel():count?(simple()?'하나 더 골라요':'보석 '+count+'개 선택'):'가져오기';
 updateOutlook(status);comparePrice();
 $('picktext').textContent=status.message;
}
function choose(i){
 if(Voyage.collection(s,selection).done&&!(selection.length===1&&selection[0]===i&&s.supply[i]>=4)){
   const at=selection.lastIndexOf(i);
   if(at>=0){selection.splice(at,1);drawSelection();audio?.play('undo');}
   else $('picktext').textContent='먼저 뺄 보석의 ×를 눌러요.';
   return;
 }
 const status=Voyage.collection(s,[...selection,i]);
 if(!status.ok){$('picktext').textContent=status.message;return;}
 selection.push(i);drawSelection();audio?.play('pick',i);
}
// 결제 가능한 건물과, 고른 보석을 받은 뒤 가능한 건물을 구분한다.
function updateOutlook(status){
 const p=me(),future=status.done?Voyage.afterTake(s,p,selection):null;
 app.querySelectorAll('.market .port').forEach(el=>{
   const id=Number(el.getAttribute('data-a').split(':')[1]);
   const ready=future&&!lastRound()&&!Voyage.overflow(s,p,selection)&&!quote(p,id).ok&&quote(future,id).ok;
   el.classList.toggle('upcoming',Boolean(ready));
   el.querySelector('.outlook').toggleAttribute('hidden',!ready);
 });
}
function costRows(id,need,current=false){
 const original=costOf(id),colors=original.map((n,i)=>n?i:-1).filter(i=>i>=0);
 const row=(title,amount)=>`<tr><th scope="row">${title}</th>${colors.map(i=>'<td>'+amount(i)+'</td>').join('')}</tr>`;
 return `<table class="costRows" aria-label="건물 할인 계산"><thead><tr><th scope="col">보석</th>${colors.map(i=>`<th scope="col">${orb(i,18)} ${N[i]}</th>`).join('')}</tr></thead>
 <tbody>${row('원래 가격',i=>original[i])}${row('내 건물 할인',i=>need[i]===original[i]?'0':'−'+(original[i]-need[i]))}${row('할인 후',i=>need[i])+
 (!current?'':row('내 보석',i=>me().stock[i])+row(me().stock[5]?'무지개 전 부족':'부족한 수',i=>Math.max(0,need[i]-me().stock[i])))}</tbody></table>`;
}
function gainLine(id,awards){
 return ['건물 '+pts(id),...awards.map(i=>Voyage.missions[i].name+' '+Voyage.missions[i].value)].join(' + ')+' = '+(pts(id)+sum(awards.map(i=>Voyage.missions[i].value)))+'점';
}
function openPort(id,keepSwap=false){
 if(!keepSwap)swap=[];
 if(!active())return;
 if(modal==='hand')remember(hand);
 const p=me(),c=C[id],q=Voyage.payment(p,id,s.config.goal,swap),t=resultOf(p,id),inHand=p.hand.includes(id),rivals=contenders(p,id);
 const free=!sum(q.need),gift=Voyage.bonusMoon(s,p),done=Voyage.collection(s,selection).done;
 const after=selection.length?quote(Voyage.afterTake(s,p,selection),id):null;
 const payWild=q.pay[5]&&(!after||q.ok)?`<p>${q.ok?q.missing.map((x,i)=>x?N[i]+' '+x+'개':'').filter(Boolean).join(', ')+' 대신 ':''}무지개 보석 ${q.pay[5]}개${q.ok?'를 써요.':'로 부족한 색을 채워요.'}</p>`:'';
 const summary=q.ok?(free?'보석 없이 지어요. 한 차례를 써요.':'낼 보석 '+gems(q.pay)):
   after?(!after.ok?'고른 보석 반영 후 '+after.short+'개 부족':done?'고른 보석을 받으면 가격이 맞아요!':'가격이 맞아요! 선택을 마저 끝내세요.'):
   `${q.pay[5]?'무지개 사용 전':'부족한 보석'} ${gems(q.missing)} · ${q.short}개 더 필요해요`;
 const warning=lastRound()&&!q.ok?'이번이 마지막 차례라 다음에 지을 수 없어요.':
   !simple()&&sum(q.need)>10?'보관함은 10칸이에요. 이 가격에서 건물 할인으로 '+(sum(q.need)-10)+'개 이상 더 줄여야 해요.':
   q.ok&&selection.length?'지금 지으면 고른 보석은 받지 않아요.':
   !q.ok&&selection.length?(Voyage.overflow(s,p,selection)?'자동 반납 기준이에요. 돌려줄 보석에 따라 달라져요.':inHand?'찜한 건물은 다음 차례에도 남아요.':'다른 선장이 먼저 가져갈 수 있어요.'):
   q.ok?'':simple()?'한 번에 보석 2개씩 모아요.':'서로 다른 색 3개 또는 4개 이상 남은 같은 색 2개를 모아요.';
 const keep=!simple()&&!inHand;
 const choices=q.ok?btn('buy',(free?'보석 없이 짓기':'건물 짓기')+(t.delta?' · ★ +'+t.delta:' · 할인 얻기')+(pointRace()&&t.total>=targetScore()?' · 목표 달성':'')+' · 차례 끝','primary'):
   done?btn('receive',takeLabel(),'primary'):btn('toBank','이 카드 보며 보석 고르기','primary');
 const reserve=keep?btn('reserve','나만 짓게 찜하기 <span>· 차례 끝</span>','soft',p.hand.length===2?'disabled':''):'';
 const affected=s.market.filter(k=>k>=0&&k!==id&&quote(p,k).need[c.bonus]>0);
 popup('port',c.name,`
  <div class="portScroll" tabindex="0">
  <div class="example">${art(id,'mini')}<div><b>${TIERS[c.tier]} 건물 · ${ico('star',16)} ${pts(id)}점</b>
  <p>${orb(c.bonus,19)} ${pts(id)?'별을 얻고 ':''}앞으로 ${N[c.bonus]} 보석을 1개씩 아껴요.</p></div></div>
  <div class="forecast"><div><b>${t.delta?'지으면 별 +'+t.delta:'앞으로 매번 절약'}</b><strong>${t.delta?(t.total-t.delta)+'점 → '+t.total+'점':N[c.bonus]+' 할인 +1'}</strong></div>
   ${t.bonus?'<span>'+gainLine(id,t.prizes)+'</span>':''}</div>
  <div class="bill" role="status">${summary}</div>${payWild}
  ${costRows(id,q.need,true)}
  ${!q.ok||p.target===id?btn('pin',ico('flag',16)+(p.target===id?'표시 끄기':'표시해 두기')+' · 내 차례 유지','pinbtn inline'):''}
  ${course?'<details class="tokens"><summary>보석 그림으로 보기</summary>'+school.visual(id,q,s.config.goal)+'</details>':''}
  ${affected.length?`<div class="v9Link"><b>${orb(c.bonus,18)} 할인으로 바뀌는 가격</b>${affected.slice(0,2).map(k=>{const n=sum(quote(p,k).need);return '<span>'+C[k].name+' · '+n+'개 → '+(n-1)+'개</span>';}).join('')}</div>`:''}
  ${t.options.length>1?'<p>여러 손님 중 한 명을 고를 수 있어요. 위 점수는 가장 높은 경우예요.</p>':''}
  ${q.ok&&(swap.length||p.stock[5]>q.pay[5]&&sum(q.need)>q.pay[5])?`<div class="savegem"><b>무지개로 대신 내고 아낄 색</b>
   <div>${q.pay.slice(0,5).map((n,i)=>n?btn('swap:'+i,orb(i,20)+N[i],'soft',q.pay[5]===p.stock[5]?'disabled':''):'').join('')}
   ${swap.length?btn('resetSwap','자동으로','soft'):''}</div></div>`:''}
  ${warning?'<p>'+warning+'</p>':''}
  ${!simple()&&rivals.length?'<p class="rival">'+ico('eye',18)+' 지금 지을 수 있는 '+(coop()?'동료':'상대')+' · '+rivals.map(x=>esc(x.name)+' ('+resultOf(x,id).total+'점'+(pointRace()&&resultOf(x,id).total>=targetScore()?' · 목표 도달':'')+')').join(', ')+'</p>':''}
  </div><div class="portActions">
   ${keep?'<p>'+(p.hand.length===2?'이미 두 장을 찜했어요.':lastRound()?'마지막 차례에 찜하면 지을 기회가 없어요.':'찜하면 차례가 끝나고 나중에 나만 지을 수 있어요. '+(gift?'무지개 보석 +1':'보석이 없거나 가방이 가득 차서 찜만 가능해요.'))+'</p>':''}
   <div>${choices}${reserve}</div>
   ${selection.length?btn('reselect','보석 다시 고르기','quiet'):''}
  </div>`);
}
function shield(){
 clearTimeout(timer);close();selection=[];screen='shield';app.className='veil';document.body.className='atsea';
 app.innerHTML=`<section class="cover">${mark}<p>${course?'<span id="classRound">'+school.short(s,course)+'</span>'+(course.prefs.end==='rounds'?'':' · '+school.goal(course.prefs)):(s.last>=0?'마지막 라운드':s.round+'라운드')+' · 목표 '+s.config.goal+'점'}</p><h1>${esc(me().name)}</h1>
 <p>차례예요. 기기를 넘겨주세요.</p>${getsAid(s.turn)?`<p>후순위 응원 보석으로 ${orb(Voyage.aidColor(s,s.turn),22)} ${N[Voyage.aidColor(s,s.turn)]} 1개를 받았어요.</p>`:''}${course?school.bar(s,course,true,room)+(classWarning?'<p role="alert">'+esc(classWarning)+'</p>':''):''}${btn('unlock',ico('eye')+'내 차례 시작','primary full')}${room?.joined?'':btn('exit','홈으로','quiet')}</section>`;
 scrollTo(0,0);clearNotice();
}
function result(){
 audio?.scene(false);
 clearNotice();clearTimeout(timer);close();screen='result';app.className='veil';document.body.className='atsea';
 if(course){clearInterval(clockTimer);showResult(0);return;}
 const sorted=rank(s),winners=sorted.filter(x=>x.won);
 const hero=s.config.mode==='ai'?0:winners[0].i;
 const nextGoal=simple()?15:s.config.goal===15?20:0;
 app.innerHTML=`<section class="cover result"><div class="eng">왕국 완성</div><h1>${winners.map(v=>esc(v.name)).join(' · ')} ${winners.length>1?'공동 승리':'승리'}</h1>
 <p>${goalTitle()} · 모두 ${s.round}번씩 행동했어요.<br>${winners.length>1?'함께 최고 점수를 얻었어요!':sorted[0].total===sorted[1].total?'같은 점수에서 더 적은 건물로 이겼어요.':sorted[0].i!==s.last?'마지막 기회에 역전했어요!':'가장 높은 점수를 얻었어요!'}</p>
 <div class="scores${simple()?' basic':''}"><div><span>선장</span><span>건물 수</span>${simple()?'':'<span>건물 점수</span><span>보너스</span>'}<span>총점</span></div>
 ${sorted.map(v=>btn('view:'+v.i,`<span>${esc(v.name)}</span><span>${v.count}채</span>${simple()?'':`<span>${v.ports}</span><span>${v.bonus}</span>`}<b>${v.total}</b>`,v.won?'win':'')).join('')}</div>
 <div class="recap">${skyline(s.seats[hero],'end')}${glory(s.seats[hero])}</div>
 <div class="finishActions">${s.opening!=null?btn('sameBoard','같은 판 재도전','primary'):btn('again','같은 설정으로 한 판 더','primary')}${btn('home','홈으로','secondary')}</div>
 <p class="lastplay">마지막 행동 · ${esc(s.seats[s.log[0].who].name)} · ${esc(s.log[0].text)}</p>
 ${school.ending(s)}
 <div class="resultlinks">${btn('kingdoms','왕국 비교','secondary')}${btn('challenges:'+hero,'도전 기록','secondary')}</div>
 ${nextGoal?btn('advance','새로운 규칙에 도전 · '+Voyage.modes[nextGoal].name+' '+nextGoal+'점','soft full'):''}
 ${s.opening!=null?btn('again','새 배치로 한 판 더','secondary full'):''}${btn('log','기록 보기','quiet')}${btn('sound','소리 설정','quiet')}${shared?btn('switch','사용자 전환 · 경기 지우기','secondary full'):''}</section>`;
 scrollTo(0,0);
}
function resume(mask=true,reset=true){
 clearTimeout(timer);selection=[];locked=false;close();
 if(s.phase==='end'){result();return;}
 audio?.scene(true,course?lastRound()||pointRace()&&s.seats.some(p=>totalOf(p).total>=targetScore()-3):s.seats.some(p=>totalOf(p).total>=s.config.goal-3));
 if(mask&&s.config.mode==='local'&&!demo()&&!sharedTable()){shield();return;}
 board(reset);
 if(me().bot)timer=setTimeout(bot,[650,300,90][speed]);
}
function tools(message=''){
 const transfer=!shared&&storage;
 popup('tools','수업과 저장',`
   <p>현재 <b>${shared?'공용 기기':storage?'개인 기기':'이 창에서만 진행'}</b> · ${shared?'번호로 참여해요. 사용자 전환이나 새로고침 시 경기가 사라져요.':storage?'이 사이트의 같은 브라우저에 일반 경기 한 판을 저장해요. 6.0과 따로 보관해요. 별명에 실명을 쓰지 마세요.':'이 창을 닫거나 새로고침하면 지금 경기가 사라져요.'}</p>
   <div class="choices">${btn('wide',wide?'큰 화면 끄기':'큰 화면 켜기','pick '+(wide?'chosen':''),'aria-pressed="'+wide+'"')}${btn('practice','건물 짓기 연습','pick')}</div>
   <p>큰 화면은 글자와 버튼을 키워요. 지원하는 기기에서는 전체 화면으로 열려요.</p>
   <h3>공용 태블릿</h3>
   ${shared?btn('switch','사용자 전환 · 경기 지우기','primary full'):''}
   ${btn('mode',shared?'개인용으로 돌아가기':'공용 기기 켜기','secondary full',!storage?'disabled':'')}
   ${!storage?'<p>공용 설정을 바꿀 수 없어요. 이전 저장이 남아 있을 수 있으니 이 상태로 기기를 넘기지 마세요.</p>':''}
   ${!shared?`<h3>개인 경기 관리</h3>
   ${classicLink}
   ${Object.keys(legacy).length?'<p>아래 파일을 내려받아 같은 버전의 달빛 항로에서 ‘백업 열기’로 이어가세요. 새 경기를 시작해도 이전 버전 기록은 남아요.</p>'+Object.keys(legacy).map(v=>btn(v==='2'?'legacy':'legacy'+v,(v==='4'?'4.0~6.0':v+'.0')+' 기록 백업 받기','soft full')).join(''):''}
   <p>${invalid?'기록이 손상됐어요. 다시 읽거나 이전 백업을 열어 보세요.':s?'백업 파일에 별명과 찜한 건물도 담겨요. 개인 기기에만 보관하세요.':'저장한 경기가 없어요. 경기 중 홈에 오면 백업할 수 있어요.'}</p>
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
   if(Archive.shared(next))localStorage.setItem(otherKey,next);
   else if(shared)localStorage.removeItem(otherKey);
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
     await navigator.locks.request('moonroute-game-v4',{ifAvailable:true},lock=>lock?save():null):save();
   if(saved===null){
     // 다른 탭의 잠금이 풀리는 시점과 저장 변경 알림의 도착 순서는 다를 수 있다.
     // 경합한 작업은 읽기 전용으로 끝내고, 변경이 없을 때만 사용자가 다시 시도한다.
     const options=typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(5000)}:{};
     await navigator.locks.request('moonroute-game-v4',options,()=>undefined);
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
   if(Archive.shared(next)||shared){forgetClass(true);localStorage.removeItem(Archive.v3);localStorage.removeItem(Archive.previous);localStorage.removeItem(Archive.v1);}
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
 case 'legacy4':download(4);break;
 case 'legacy3':download(3);break;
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
   Voyage.validate(candidate,!!course);
   if(!course&&storage&&!shared&&!await writeRecord(JSON.stringify(candidate)))return;
   if(!course&&storage&&shared&&localStorage.getItem(KEY)!==raw){updated();return;}
 }catch(error){
   if(token!==version)return;
   locked=false;
   saveAgain=()=>storeState(candidate,fresh,planning);
   const advice=error.message==='busy'||error.name==='TimeoutError'?'다른 탭에서 저장 중이었어요. 한 탭에서만 다시 시도해 주세요.':'저장 공간을 확인한 뒤 다시 시도해 주세요.';
   popup('unsaved','저장하지 못했어요',`<p>${advice} 저장 없이 진행하면 새로고침할 때 이전 저장으로 돌아가요.</p>
    ${btn('retry','다시 시도','primary full')}${btn('offline','저장 없이 진행','quiet')}`,false);
   return;
 }
 const before=s;
 const origin=!fresh&&!planning&&before?actionOrigin(before,candidate):null;
 const changed=!s||candidate.turn!==s.turn||fresh;
 const held=!fresh&&s&&candidate.seats[s.turn].hand.length>s.seats[s.turn].hand.length;
 if(!fresh&&!planning&&s){rememberBuild(s,candidate);focusGoal=-1;}
 if(fresh)tracked=-1;
 if(!planning)clearTurn();else compareId=-1;
 if(changed&&candidate.config.mode==='local')search=null;
 s=candidate;invalid=false;
 if(course){
   if(changed&&!planning)room.wants[s.turn]=-1;
   backupClass();
 }
 if(planning){
   locked=false;close();
   if(document.hidden&&s.config.mode==='local'){shield();return;}
   board();drawSelection();
   announce(me().target<0?'보석 표시를 껐어요.':'필요한 보석을 표시했어요. 내 차례가 계속돼요.');
   return;
 }

 const event=s.log[0];
 if(!fresh&&s.config.mode==='ai'&&s.phase!=='end'){
   if(event.text.includes('달성'))announce(s.seats[event.who].name+' · '+event.text.split(' · ').at(-1));
   else if(event.who===0&&!event.text.endsWith('수집'))announce(event.text);
   if(event.who!==0&&s.rev%s.seats.length===0&&s.round===Voyage.aidRound(s.config.goal)&&simple()){
     announce('10라운드 응원 · 뒤 순서에 '+N[s.aid]+' 보석 +1');
   }
 }
 playTurn(event,fresh,held);
 if(document.hidden&&s.config.mode==='local'&&s.phase!=='end'){locked=false;shield();return;}
 resume(changed,changed);
 if(course&&classWarning)announce(classWarning);
 if(!fresh&&screen!=='result'){
   if(screen==='board')motion(before,s);
   receipt(before,s,origin);
 }
}
function commit(action){
 if(locked||!s||screen!=='board')return;
 clearNotice();
 try{
   const options=Voyage.visitors(s,me(),action.kind==='buy'?action.id:-1);
   if(!me().bot&&options.length>1&&action.visitor==null){
     pending=action;
     if(modal==='port')remember(()=>openPort(selectedId,true));
     popup('visitor','누구를 초대할까요?',`<p>이번 차례에는 한 명만 초대해요. 다른 손님은 다음 차례에 상대가 먼저 데려갈 수 있어요.</p>${options.map(mid=>{
       const m=Voyage.missions[mid];
       return btn('guest:'+mid,portrait(mid)+m.name+' · 별 +'+m.value,'secondary full');
     }).join('')}`);
     return;
   }
   pending=null;
   const act={rev:s.rev,...action};storeState(course?Lesson.advance(s,course,act):Voyage.move(s,act));
 }
 catch(e){announce(e.message);}
}
function bot(){
 if(screen!=='board'||locked||!me().bot)return;
 if(document.hidden||modal){timer=setTimeout(bot,350);return;}
 const v=Voyage.view(s),t=performance.now();
 try{
   if(course&&lastRound())v.last=s.turn;
   const a=Voyage.decide(v);
   if(performance.now()-t>3000)throw Error();
   storeState(course?Lesson.advance(s,course,a):Voyage.move(s,a));
 }catch{
   const view=Voyage.view(s);
   commit(Voyage.gather(view,view.market[0]));
 }
}
function goBack(toHome=false){
 if(locked)return;
 if(modal){
   if(modal==='unsaved'||modal==='paused')return;
   const parent=parents.pop();
   if(parent){parent.render();panel.scrollTop=parent.top;focusAction(parent.button);return;}
   close();return;
 }
 if(!toHome&&screen==='board'&&selection.length){const i=selection[0];selection=[];drawSelection();focusAction('pick:'+i,app);return;}
 if(course){if(room.joined)classSupport();else endPrompt();return;}
 if(screen==='board'||screen==='shield'){
   const note=storage&&!shared?'확정한 행동은 저장했어요. 홈에서 이어할 수 있어요.':'이 창을 닫거나 새로고침하기 전까지 이어할 수 있어요.';
   ask(note+(selection.length?' 아직 확정하지 않은 보석 선택은 취소돼요.':''),'홈으로',home);
 }else if(screen==='result')home();
}
function action(key,el){
 const [a,b,d]=key.split(':'), n=Number(b), k=Number(d);
 if(locked||el?.disabled||!el?.isConnected)return;
 if(a==='school'||a.startsWith('sc')){scAction(a,b,n,d,k,key);return;}
 if(a==='sound'){soundPanel();return;}
 if(['mute','listen','sample'].includes(a)){mixAction(a);return;}
 if(screen==='board'||['quick','start','resume','again','unlock','lessonPlay','practice'].includes(a))audio?.unlock();
 if(manage(a))return;
 if(a==='menu'){menu();return;}
 if(a==='recap'){showRecap();return;}
 if(a==='uncompare'){compareId=-1;comparePrice();app.querySelector('.shell').scrollTop=0;keepPrices();focusAction('pick:'+s.supply.findIndex(Boolean),app);return;}
 if(a==='info'||a==='zoomTier'){
   if(a==='info')showBoardInfo=!showBoardInfo;
   else zoomChoice=!app.classList.contains('zoomTier');
   arrangeMarket();app.querySelector('.shell').scrollTop=0;keepPrices();return;
 }
 if(a==='tier'){
   tierIndex=n;arrangeMarket();keepPrices();
   const row=app.querySelector('.tier'+n);
   if(!app.classList.contains('zoomTier'))row.scrollIntoView({block:'center'});
   const target=row.querySelector('button:not(:disabled)');
   if(target instanceof HTMLElement)target.focus({preventScroll:true});return;
 }
 if(a==='speed'){
   speed=n;document.documentElement.dataset.speed=b;
   if(!course)try{localStorage.setItem('moonroute-speed',b);}catch{/* 이번 창에만 적용 */}
   menu();focusAction(key);return;
 }
 if(a==='guide'){setGuide(!guided);close();board();drawSelection();return;}
 if(a==='fold'){
   collapsed=!collapsed;$('secondary').hidden=collapsed;
   el.setAttribute('aria-expanded',String(!collapsed));return;
 }
 if(a==='lessonPlay'){setGuide(true);close();begin(baseConfig());return;}
 if(a==='practice'){practice(b||'start');return;}
 if(a==='sort'||a==='clear'){
   if(a==='sort'){search.oldest=!search.oldest;search.top=0;}else search=null;
   recordList();focusAction(a);return;
 }

 if(a==='ok'){
   const fn=askAction;askAction=null;
   if(!fn)return;
   el.disabled=true;el.textContent='처리 중…';parents=[];
   fn();return;
 }
 if(a==='close'||a==='exit'){if(a==='exit'&&modal==='menu')close();goBack(a==='exit');return;}
 if(a==='retry'||a==='offline'){if(a==='offline')storage=false;saveAgain();return;}
 if(a==='rules'){rules();return;}
 if(a==='home'){home();return;}
 if(a==='setup'){
   const last=s?.config||{...baseConfig(),goal:15,level:'normal'};
   cfg={...last,showIntro:wantsGuide(),names:[],count:last.names.length};setup();return;
 }
 if(a==='introChoice'){
   const top=panel.scrollTop;cfg.showIntro=!cfg.showIntro;setup();panel.scrollTop=top;focusAction(a);return;
 }
 if(a==='set'){
   cfg[b]=Number.isNaN(k)?d:k;
   if(b==='goal'){cfg.level=Voyage.modes[k].level;cfg.limit=k!==8;}
   if(cfg.first>=cfg.count)cfg.first=0;
   const top=panel.scrollTop;setup();panel.scrollTop=top;focusAction(key)?.scrollIntoView({block:'nearest'});return;
 }
 if(a==='quick'){begin(baseConfig());return;}
 if(a==='start'){if(cfg.goal===8)setGuide(cfg.showIntro);startConfig();return;}
 if(a==='result'){result();return;}
 if(a==='advance'){
   const goal=simple()?15:20;
   cfg={...s.config,goal,level:Voyage.modes[goal].level,count:s.seats.length,names:shared?[]:s.config.names.slice()};
   setup();return;
 }
 if(a==='again'){begin(s.config);return;}
 if(a==='sameBoard'&&screen==='result'&&!course&&s.opening!=null){begin(s.config,s.opening);return;}
 if(a==='resume'){resume();return;}
 if(a==='unlock'){resume(false);return;}
 if(a==='view'){if(modal==='kingdoms')remember(kingdoms);inspect(n);return;}
 if(a==='kingdoms'){kingdoms();return;}
 if(a==='challenges'||a==='replay'){
   if(modal==='inspect')remember(()=>inspect(n));
   if(a==='challenges')challenges(n);else replay(n);
   return;
 }
 if(a==='track'){
   tracked=tracked===n?-1:n;close();board();drawSelection();focusAction('challenges:0',app);return;
 }
 if(a==='log'){if(modal==='recap')remember(showRecap);recordList();return;}
 if(a==='missions'&&!simple()){requests();return;}
 if(a==='focusGoal'){
   focusGoal=focusGoal===n?-1:n;
   close();board();drawSelection();
   const any=app.querySelector('.related');
   announce(focusGoal<0?'목표 표시를 껐어요.':any?'금빛 테두리는 목표에 필요한 건물이에요.':'지금은 목표에 맞는 건물이 없어요.');
   focusAction('missions',app);return;
 }
 if(a==='recent'){
   const event=s.log[0];
   popup('recent','직전 행동',`<div class="memory">${art(n,'mini')}<p>${esc(s.seats[event.who].name)} · ${esc(event.text)}</p>
     ${lastChange?.next>=0?'<p>빈자리에 '+C[lastChange.next].name+' 카드가 나왔어요.</p>':''}</div>`);
   return;
 }
 if(a==='explain'){explanation();return;}
 if(a==='hand'&&!simple()&&active()){hand();return;}
 if(a==='card'){audio?.play('card');selectedId=n;openPort(n);return;}
 if(!active())return;
 switch(a){
 case 'tip':hint((hintLevel+1)%4);break;
 case 'pick':choose(n);break;
 case 'remove':{
   const [removed]=selection.splice(n,1);audio?.play('undo');
   drawSelection();focusAction('pick:'+removed,app);break;
 }
 case 'toBank':{
   compareId=selectedId;close();comparePrice();
   const pick=focusAction('pick:'+s.supply.findIndex(Boolean),app);
   if(!docked.matches)pick?.scrollIntoView({block:'nearest'});break;
 }
 case 'reselect':selection=[];close();drawSelection();focusAction('pick:'+s.supply.findIndex(Boolean),app);break;
 case 'receive':
 case 'collect':
   if(!sum(s.supply)){
     popup('release','창고 다시 열기','<p>일반 보석 한 개를 돌려주고 차례를 마쳐요.</p><div class="choices">'+me().stock.slice(0,5).map((qty,j)=>qty?btn('release:'+j,orb(j)+N[j],'pick'):'').join('')+'</div>');
   }else if(Voyage.collection(s,selection).done){
     if(a==='receive')close();
     if(Voyage.overflow(s,me(),selection))giveBackDialog();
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
 case 'cancel':{audio?.play('undo');const i=selection[0];selection=[];drawSelection();focusAction('pick:'+i,app);break;}
 case 'reserve':commit({kind:'hold',id:selectedId});break;
 case 'swap':
 case 'resetSwap':{
   if(a==='swap')swap.push(n);else swap=[];
   const top=panel.querySelector('.portScroll').scrollTop;
   openPort(selectedId,true);panel.querySelector('.portScroll').scrollTop=top;
   focusAction(a==='swap'?'resetSwap':'buy');break;
 }
 case 'blind':remember(hand);ask(TIERS[n]+' 비밀 설계도 한 장을 찜하고 차례를 마칠까요?','한 장 뽑기',()=>commit({kind:'blind',tier:n}));break;
 case 'release':commit({kind:'release',id:n});break;
 case 'guest':if(pending)commit({...pending,visitor:n});break;
 case 'buy':commit({kind:'buy',id:selectedId,swap:swap.slice()});break;
 case 'hide':setGuide(false);board();drawSelection();break;
 }
}
document.addEventListener('input',e=>{
 const field=e.target;
  if(course&&screen==='result'&&field instanceof HTMLTextAreaElement&&field.hasAttribute('data-team')){
   room.line=field.value.slice(0,80);return;
  }
  if(course&&screen==='result'&&field instanceof HTMLTextAreaElement&&field.hasAttribute('data-note')){
   notes[student].text[Number(field.dataset.note)]=field.value.slice(0,80);return;
 }
 if(!(field instanceof HTMLInputElement))return;
 if(course&&screen==='result'&&field.type==='checkbox'){
   notes[student].tags=Array.from(app.querySelectorAll('.scReflect input:checked'),x=>/** @type {HTMLInputElement} */(x).value);
 }
 if(modal==='mix'&&audio&&['music','effects'].includes(field.id)){
   const m=audio.state(),n=field.valueAsNumber;
   audio.set(field.id==='music'?n:m.music,field.id==='effects'?n:m.effects,false);
   if(field.id==='music'&&screen!=='board'){
     listening=n>0;if(listening)audio.unlock();audio.scene(listening);
   }
   refreshMix();return;
 }
 if(field.hasAttribute('data-name'))cfg.names[Number(field.dataset.name)]=field.value;
 if(field.id==='keyword'){search.term=field.value;filterLog();}
});
document.addEventListener('change',e=>{
 const field=e.target;
 if(field instanceof HTMLInputElement&&field.id==='effects'){audio?.unlock();audio?.play('pick',2);}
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
 if(course){
   try{if(Archive.shared(localStorage.getItem(KEY))&&localStorage.getItem(KEY)!==raw){forgetClass();exitClass(false);}}catch{/* 이 탭에서만 사용 */}
   return;
 }
 try{if(localStorage.getItem(KEY)!==raw)updated();}catch{/* 처음부터 저장 권한이 없는 브라우저도 한 창에서 진행 가능 */}
}
window.addEventListener('storage',e=>{
 if(e.key===epochKey||e.key===null){
   forgetClass();
   if(course)exitClass(false);else if(screen==='home')home();
 }
 if(e.key===KEY||e.key===null)checkTab()});
window.addEventListener('beforeunload',e=>{
 if(course&&(!recover||selection.length||room.line||notes.some(v=>v.text.some(Boolean)||v.tags.length))){
   e.preventDefault();e.returnValue=true;
 }
});
window.addEventListener('pagehide',()=>{audio?.pause(true);document.documentElement.classList.add('away')});
window.addEventListener('pageshow',e=>{
 if(e.persisted){if(course)exitClass(false);restore8=null;load();discoverClass();home();audio?.pause(document.hidden);}
 document.documentElement.classList.remove('away');
});
document.addEventListener('visibilitychange',()=>{
 audio?.pause(document.hidden);
 if(!document.hidden){checkTab();classTick();if(course?.paused)audio?.pause(true);return;}
 if(course?.paused)return;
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
load();discoverClass();guardHistory();home();showLink();
})();
