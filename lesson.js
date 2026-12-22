// 수업은 독립된 경기다. 경과 시간과 재생에 필요한 행동만 보관한다.
const Lesson=(()=>{
 'use strict';
 const g=typeof module==='undefined'?Voyage:require('./game.js');
 const grades=['새싹 왕국','성장 왕국','전략 왕국'];
 const modes=['혼자 · AI와','짝 대결','모둠 대결','협동 도전','전자칠판 시범'];
 const ranges={rounds:[6,8,10,12,15],minutes:[10,15,20,25,30],points:[8,15,20],teacher:[0]};
 /** @type {Record<string,(string|number)[]>} */
 const fields={grade:[0,1,2],mode:[0,1,2,3,4],count:[2,3,4],end:Object.keys(ranges),
   limit:[...new Set(Object.values(ranges).flat())],level:g.LEVELS,hints:[0,1,2],math:[0,1],reflect:[0,1],quiet:[0,1],same:[0,1]};
 const valid=ok=>{if(!ok)throw Error('수업 설정이나 기록을 확인해 주세요.')};
 const num=n=>Number.isSafeInteger(n)&&n>=0;
 function check(p){
   valid(p&&Object.keys(p).length===Object.keys(fields).length);
   for(const [k,choices] of Object.entries(fields))valid(choices.includes(p[k]));
   valid(ranges[p.end].includes(p.limit)&&(p.mode===3||p.count===(p.mode===2?Math.max(3,p.count):2)));
   return p;
 }
 function preset(grade=1){
   return check({grade,mode:1,count:2,end:'rounds',limit:6+2*grade,level:g.LEVELS[grade],hints:grade?1:2,math:1,reflect:1,quiet:1,same:1});
 }
 const seed=()=>Math.floor(Math.random()*4294967296);
 function encode(p,id,version=9){
   check(p);valid(num(id)&&id<=4294967295);
   valid(version===8||version===9);
   return '#school'+version+'='+Object.entries(fields).map(([k,v])=>v.indexOf(p[k]).toString(36)).join('')+'-'+(p.same?id:0).toString(36);
 }
 function decode(hash){
   const parts=/^#school[89]=([0-9a-z]{11})-([0-9a-z]{1,7})$/.exec(hash);
   valid(parts);
   const prefs=Object.fromEntries(Object.entries(fields).map(([k,v],i)=>[k,v[parseInt(parts[1][i],36)]]));
   const id=parseInt(parts[2],36);
   valid(encode(prefs,id,Number(hash[7]))===hash);
   return {prefs,id};
 }
 // 기존 카드 안에서만 맞바꾼다. 같은 번호는 모든 기기에서 같은 판을 만든다.
 function arrange(s,grade){
   const width=grade?4:3,opening=s.market.slice(0,width).map(i=>g.cards[i]);
   const colors=new Set(opening.map(c=>c.bonus));
   const cost=c=>g.sum(c.cost);
   const links=c=>c.cost.filter((n,i)=>n&&colors.has(i)).length;
   function place(slot,test){
     const tier=Math.floor(slot/width),deck=s.decks[tier];
     const row=s.market.slice(tier*width,tier*width+width).filter(i=>i!==s.market[slot]).map(i=>g.cards[i]);
     const fit=c=>test(c)&&!row.some(x=>x.bonus===c.bonus||x.art===c.art);
     if(fit(g.cards[s.market[slot]]))return;
     const j=deck.findIndex(i=>fit(g.cards[i]));
     if(j>=0)[s.market[slot],deck[j]]=[deck[j],s.market[slot]];
   }
   for(let j=0;j<width-1;j++)place(width+j,c=>cost(c)<=(grade?5:4)&&links(c)>=2);
   place(2*width,c=>cost(c)<=(grade?7:6)&&links(c)>=2);
   if(grade){
     // 다섯 색 할인, 중·고급 건설, 색을 집중해서 모으는 목표를 함께 둔다.
     s.missions[2]=7;
     if(grade===2)s.missions[1]=9;
   }
   return g.validate(s,true);
 }
 function start(p,id=seed(),now=Date.now(),version=9){
   check(p);valid(num(id)&&id<=4294967295&&num(now));
   const names=Array.from({length:p.count},(_,i)=>p.mode===0&&i?'루나':(i+1)+'번 선장');
   const s=g.create({names,mode:p.mode===0?'ai':'local',first:0,level:p.level,goal:g.GOALS[p.grade],style:0},id);
   if(version===9)arrange(s,p.grade);
   const stats=names.map(()=>({paid:g.zero(),saved:0,discounts:0,free:0,held:0,used:0,takes:0,best:null,line:[0]}));
   const lesson={version,prefs:{...p},id,started:now,paused:0,deadline:p.end==='minutes'?now+p.limit*60000:0,
     stop:0,stats,actions:[],questions:[]};
   return {s,lesson};
 }
 function team(s,p,version=9){
   const n=p.count,rows=s.seats.map(x=>g.score(x,s.config.goal).total);
   const rounds=p.end==='rounds'?p.limit:p.end==='minutes'?Math.max(6,Math.floor(p.limit*2/n)):10;
   const base=n*Math.max(1,Math.floor((rounds-3)*([.85,.6,.72][p.grade])));
   const goal=p.end==='points'?p.limit:base+(version===9&&p.end==='rounds'&&rounds===6+2*p.grade&&p.grade?Math.ceil(n/2):0);
   const built=s.seats.filter(x=>x.route.length).length;
   const colors=new Set(s.seats.flatMap(x=>x.route.map(id=>g.cards[id].bonus))).size;
   const guests=g.sum(s.seats.map(x=>x.prizes.length));
   const tasks=[['별',g.sum(rows),goal],['지은 친구',built,n],['할인 색',colors,Math.min(3+p.grade,n+Number(rounds>=8))]];
   if(p.grade&&rounds>=12&&p.end==='rounds')tasks.push(['방문객',guests,1]);
   return {tasks,won:tasks.every(([,v,target])=>v>=target)};
 }
 const achieved=(s,p)=>p.mode===3?team(s,p).won:s.seats.some(x=>g.score(x,s.config.goal).total>=p.limit);
 const last=(s,l,now=Date.now())=>s.market.filter(id=>id>=0).length<=s.seats.length||!!l.stop||!!l.deadline&&(l.paused||now)>=l.deadline||
   (l.prefs.end==='rounds'&&s.round>=l.prefs.limit)||(l.prefs.end==='points'&&achieved(s,l.prefs));
 function pause(l,now=Date.now()){
   if(l.paused){if(l.deadline)l.deadline+=now-l.paused;l.paused=0;}
   else l.paused=now;
 }
 function advance(s,l,a,now=Date.now()){
   valid(!l.paused);
   const i=s.turn,p=s.seats[i],goal=s.config.goal;
   const next=g.move(s,a,state=>last(state,l,now));
   g.validate(next,true);
   const t=l.stats[i],q=next.seats[i];
   if(a.kind==='take')t.takes++;
   if(q.hand.length>p.hand.length)t.held++;
   if(a.kind==='buy'){
     const bill=g.payment(p,a.id,goal,a.swap);
     const paid=g.sum(bill.pay),earned=g.score(q,goal).total-g.score(p,goal).total;
     t.paid=t.paid.map((v,j)=>v+bill.pay[j]);t.saved+=bill.saved;
     t.discounts+=Number(bill.saved>0);t.free+=Number(!paid);t.used+=Number(p.hand.includes(a.id));
     const rate=paid?earned/paid:earned?100+earned:0;
     if(!t.best||rate>t.best.rate||rate===t.best.rate&&paid<t.best.paid)t.best={id:a.id,paid,earned,rate,round:s.round};
   }
   if(next.rev%next.seats.length===0)next.seats.forEach((v,j)=>l.stats[j].line.push(g.score(v,goal).total));
   l.actions.push({a,mark:p.target,at:now});
   return next;
 }
 // 재생으로 점수, 카드 및 통계를 다시 계산한다. 이름, 자유 입력, HTML은 복구 자료에 넣지 않는다.
 function save(s,l,now=Date.now()){
   const {prefs,id,started,paused,deadline,stop,actions,questions}=l;
   return JSON.stringify({v:l.version,at:now,prefs,id,started,paused,deadline,stop,actions,questions,mark:s.seats[s.turn].target});
 }
 function restore(raw,now=Date.now()){
   valid(raw&&raw.length<500000);
   const data=JSON.parse(raw),{v,at,prefs,id,started,paused,deadline,stop,actions,questions,mark}=data;
   valid([8,9].includes(v)&&[at,started,paused,deadline,stop].every(num)&&at<=now+60000&&now-at<7200000&&started<=at&&paused<=at);
   valid(Array.isArray(actions)&&actions.length<=1200&&Array.isArray(questions)&&questions.length<=3&&questions.every(num));
   const init=start(prefs,id,started,v),l=init.lesson;
   let state=init.s;
   valid(l.deadline?deadline>=l.deadline&&deadline<=at+prefs.limit*60000:!deadline);
   l.deadline=deadline;
   for(const row of actions){
     valid(num(row.at)&&row.at<=at&&typeof row.a?.kind==='string');
     if(row.mark!==state.seats[state.turn].target)state=g.mark(state,row.mark);
     if(stop&&stop===state.round)l.stop=stop;
     state=advance(state,l,row.a,row.at);
   }
   valid(!stop||stop===state.round);
   if(state.phase!=='end'&&mark!==state.seats[state.turn].target)state=g.mark(state,mark);
   Object.assign(l,{stop,paused,questions});
   return {s:state,lesson:l};
 }
 function awards(s,l,i){
   const p=s.seats[i],t=l.stats[i],a=g.achievements(p,s.config.goal);
   return [[p.route.length,'첫 건축가'],[t.saved>=10,'절약왕'],[g.discount(p).filter(Boolean).length>=3,'색채 수집가'],
     [p.route.filter(id=>g.cards[id].tier===2).length>=2,'왕궁 설계자'],[p.prizes.length>=2,'초대의 달인'],
     [a.peak>=6,'한 번에 여섯 별'],[t.free>=3,'무료 건설왕'],[l.prefs.mode===3&&team(s,l.prefs,l.version).won,'한마음 선원'],
     [t.used,'계획 실천가'],[t.takes>=3,'보석 탐험가']].filter(x=>x[0]).map(x=>x[1]);
 }
 function missionReady(s,l){
   const k=l.questions.length,p=l.prefs;
   if(!p.math||k>=3||s.seats[s.turn].bot||s.phase==='end')return false;
   if(!k)return s.seats.some(x=>x.route.length)||s.round>=3;
   if(s.rev<=l.questions[k-1])return false;
   const total=p.end==='rounds'?p.limit:6+2*p.grade;
   return last(s,l)||s.round>=(k===1?Math.ceil(total/2):total-1);
 }
 // 건설 순서로 각 할인이 실제로 쓰인 횟수를 계산한다. 먼저 얻은 할인부터 적용한다.
 function savings(p){
   const built=Array.from({length:5},()=>[]),saved=p.route.map(()=>0);
   p.route.forEach((id,k)=>{
     const c=g.cards[id];
     c.cost.forEach((n,i)=>built[i].slice(0,n).forEach(j=>saved[j]++));
     built[c.bonus].push(k);
   });
   return saved;
 }
 function finish(s){
   return s.seats.map((p,i)=>{
     const goal=s.config.goal,turn=s.log.find(x=>x.round===s.round&&x.who===i);
     const card=turn?.buy?g.cards[p.route.at(-1)]:null;
     const stars=card?g.points(card.id,goal):0;
     const visit=p.visits.find(v=>v.rev>s.rev-s.seats.length);
     const guest=visit?g.missions[visit.mid]:null;
     const total=g.score(p,goal).total,bonus=guest?.value||0;
     return {total,card,stars,guest,bonus,before:total-stars-bonus};
   });
 }
 return {grades,modes,ranges,check,preset,seed,encode,decode,start,team,last,pause,advance,save,restore,awards,missionReady,savings,finish};
})();
if(typeof module!=='undefined')module.exports=Lesson;
