/* 달빛 항로 7.0 · 비용, 할인, 판정과 AI. DOM이나 저장소에 접근하지 않는다. */
const Voyage=(()=>{
 'use strict';
 const NAMES=['물','숲','빛','불','바람','무지개'];
 const TIERS=['초급','중급','고급'], GOALS=[8,15,20], LEVELS=['starter','easy','normal','hard'];
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const zero=()=>[0,0,0,0,0,0];
 const copy=value=>JSON.parse(JSON.stringify(value));
 const check=(ok,reason='지금은 이 행동을 할 수 없어요.')=>{if(!ok)throw Error(reason)};
 const names=['하늘','여울','노을','구름','별빛','은하','새벽','비밀','푸른','모래','달빛','바다','무지개','수정','아침','황혼','바람','봄날','하얀','여름','겨울','산호'];
 const sites=['천문대','등대','정원','왕궁','비행장','풍차','수정굴','꽃섬','아치교'];

 const basic=[96,60,36];
 const cards=Array.from({length:sum(basic)},(_,id)=>{
   const tier=id<96?0:id<156?1:2;
   const k=id-[0,96,156][tier], bonus=k%4, variant=Math.floor(k/4);
   const colors=[1,2,3].map(i=>(bonus+i)%4);
   const a=colors[variant%3],b=colors[(variant+1)%3],c=colors[(variant+2)%3];
   const cost=[0,0,0,0],extra=variant%2;
   if(tier===0){cost[a]=1+Number(variant%4===3);cost[b]=1}
   if(tier===1){
     cost[a]=2;cost[b]=1+extra;cost[c]=1;
     if(variant>=6&&variant<12){cost[a]=3;cost[b]=1;cost[c]=extra}
     if(variant>=12){cost[a]=2+extra;cost[b]=2;cost[c]=0}
   }
   if(tier===2){
     cost[a]=2+extra;cost[b]=2+extra;cost[c]=2;
     if(!extra&&variant>0){cost[a]=3;cost[c]=1}
     if(variant===7){cost[a]=4;cost[b]=2;cost[c]=2}
   }
   const art=(id*7+1)%9;
   return {id,tier,art,bonus,cost,points:tier===0?Number(variant%4!==0):tier*2+extra,name:names[Math.floor(id/9)]+' '+sites[art]};
 });
 // 각 줄은 별, 할인 색을 기준으로 시계방향으로 배치할 비용 네 칸, 마지막은 할인 색 자체의 비용이다.
 const plans=[
   [[0,1,1,0,0],[0,0,1,1,0],[0,1,0,0,1],[0,0,0,2,0],[0,1,1,0,1],[0,0,1,1,1],[0,0,1,0,2],[0,2,0,1,0],
    [1,1,1,1,0],[1,1,0,1,1],[1,1,0,0,2],[1,0,1,2,0],[1,2,2,0,0],[1,1,0,1,2],[1,0,3,0,1],[1,2,1,1,0],[1,1,1,1,1],[1,0,0,0,3]],
   [[2,3,0,2,0],[2,0,2,2,1],[2,1,3,1,1],[2,2,1,0,2,1],[2,0,0,4,1],[2,1,1,2,2],
    [3,0,1,5,0],[3,3,0,1,3],[3,1,4,0,2],[3,2,2,3,0],[3,4,2,0,0],[3,0,3,2,2]],
   [[3,2,1,2,2],[4,2,0,6,0],[4,4,3,0,1],[4,1,4,2,1],[4,3,3,0,3],
    [5,2,2,5,1],[5,0,4,2,4],[5,3,2,1,3,1],[6,4,0,5,3],[6,4,3,3,1,2]]
 ];
 const sizes=plans.map(t=>t.length*5);
 const styles=['루나','레오','모아','리아','노아'];
 const traits=['골고루 성장','큰 점수 우선','할인 모으기','상대 견제','방문객 초대'];
 const tierOf=(i,goal)=>Math.floor(i/(goal===8?3:4));
 const inMode=(id,goal)=>(id<sum(basic))===(goal===8);
 const stockSize=(goal,n)=>goal===8?n+3:[0,0,4,5,7][n];
 const titles=['백야','봄비','청록','호수','수풀','한낮','석양','바람','보름달','수평선','하늘빛','유리','밤하늘','고래','이슬','새벽별','노을빛','솔잎','나비','비단','갈매기','항구','안개','꿈결'];
 // 할인 색과 원가를 기준으로 대표 건물의 이름과 그림을 배정한다.
 const landmarks={
   '4:11010':{name:'작은 풍차',art:5},'0:02200':{name:'달빛 정원',art:2},
   '2:50001':{name:'수정 연구소',art:0},'0:02060':{name:'불꽃 대장간',art:6},
   '1:30405':{name:'구름 왕궁',art:3}
 };
 for(const [tier,list] of plans.entries())for(const [points,...row] of list)for(let bonus=0;bonus<5;bonus++){
   const id=cards.length,cost=Array(5).fill(0),art=(id*7+1)%9;
   row.forEach((n,i)=>cost[(bonus+i+1)%5]=n);
   const name=titles[Math.floor((id-sum(basic))/9)]+' '+sites[art];
   cards.push({id,tier,art,bonus,cost,points,name,...landmarks[bonus+':'+cost.join('')]});
 }
 function shuffle(xs,rand){
   for(let i=xs.length-1;i>0;i--){
     const j=Math.floor(rand()*(i+1));
     [xs[i],xs[j]]=[xs[j],xs[i]];
   }
   return xs;
 }
 function refill(s,tier,slot,first=false){
   const deck=s.decks[tier];
   if(!deck.length){s.market[slot]=-1;return}
   const rest=s.market.filter((id,i)=>i!==slot&&id>=0).map(id=>cards[id]);
   const used=rest.filter(c=>c.tier===tier);
   // 빈 칸의 이전 그림까지 비교한다. 모두 다른 그림만 고르면 9번째 칸이 고정된다.
   const previous=cards[s.market[slot]];
   const newArt=used.map(x=>x.art);
   const prices=used.map(x=>needs(x.id,s.config.goal).join());
   const colors=used.map(x=>x.bonus);
   const opening=!previous&&tier===0;
   let best=-Infinity,index=0;
   for(let i=0;i<deck.length;i++){
     const c=cards[deck[i]],cost=needs(c.id,s.config.goal);
     let value=0;
     if(previous){
       if(previous.art===c.art)value-=100;
       // 첫 모험에서는 준비하던 할인 색을 다시 노릴 수 있게 하되 같은 가격의 반복은 줄인다.
       if(s.config.goal===8){
         if(previous.bonus===c.bonus)value+=4;
         if(previous.cost.join()===c.cost.join())value-=5;
       }
     }
     if(!newArt.includes(c.art))value+=24;
     if(!rest.some(x=>x.art===c.art))value+=3;
     if(!colors.includes(c.bonus))value+=6;
     if(!prices.includes(cost.join()))value+=3;
     if(opening&&first&&sum(cost)===2&&c.points)value+=40;
     if(!tier&&!first){
       // 기본 이상에서는 별 대신 할인을 얻는 한 칸, 나머지는 점수와 다른 비용 조합.
       const growth=s.config.goal!==8&&!used.some(x=>!x.points);
       if(growth&&!c.points)value+=10;
       if(!growth&&s.config.goal!==8&&!c.points)value-=8;
     }
     // 첫 모험의 초급 두 칸은 보석 2개로 시작한다. 중급과 고급에서는
     // 여러 색의 할인을 함께 쓸 수 있는 조합을 먼저 보여 준다.
     if(s.config.goal===8){
       if(tier===1&&c.points===3&&cost.filter(Boolean).length===3&&!used.some(x=>x.points===3))value+=5;
       if(tier===2&&c.points===5&&Math.max(...cost)===3&&!used.some(x=>x.points===5))value+=5;
     }
     if(tier===1&&!used.some(x=>x.points===c.points))value+=5;
     if(value>best){best=value;index=i}
   }
   s.market[slot]=deck.splice(index,1)[0];
 }
const modes={
   8:{name:'첫 모험',level:'starter',count:0},
   15:{name:'왕국 대결',level:'normal',count:3},
   20:{name:'전략 대결',level:'hard',count:4}
 };
 // 물·숲·빛·불·바람 할인, 초·중·고급 건물 수
 const missions=[
   ['숲의 정령',3,[2,3,0,0,0,0,0,0]],['파도 무희',3,[3,0,0,0,2,0,0,0]],
   ['새벽 요정',3,[0,0,3,2,0,0,0,0]],['태양 기사',4,[0,0,3,3,0,0,0,0]],
   ['바람 악사',3,[0,2,0,0,3,0,0,0]],['산호 수호자',4,[3,0,0,3,0,0,0,0]],
   ['구름 탐험가',3,[0,0,0,0,3,0,2,0]],['달빛 마법사',3,[1,1,1,1,1,0,0,0]],
   ['하늘 건축가',4,[0,0,0,0,0,0,3,1]],['별빛 학자',3,[0,0,2,0,0,0,1,1]],
   ['꽃의 여왕',4,[0,3,3,0,0,0,0,0]],['불꽃 장인',3,[0,0,0,3,0,0,2,0]]
 ].map(([name,value,need],id)=>({id,name:String(name),value:Number(value),need:/** @type {number[]} */(need)}));
 const points=(id,goal)=>goal===8?Math.max(1,cards[id].points):cards[id].points;
 const needs=(id,goal)=>{check(inMode(id,goal));return cards[id].cost};
 // 첫 게임에서는 모두 빈손으로 시작한다. 기본 동작을 익힌 뒤에만 후순위 보급을 준다.
 const aidRound=goal=>goal===8?10:1;
 const eligible=(s,i)=>(i-s.config.first+s.seats.length)%s.seats.length>=Math.floor(s.seats.length/2);
 function aidColor(s,i){
   const order=(i-s.config.first+s.seats.length)%s.seats.length;
   return s.config.limit?(s.aid+order-Math.floor(s.seats.length/2))%5:s.aid;
 }
 function grantAid(s){
   if(s.round===aidRound(s.config.goal))s.seats.forEach((p,i)=>{if(eligible(s,i)){const color=aidColor(s,i);p.stock[color]++;if(s.config.limit)s.supply[color]--}});
 }
 function create(config,seed=Date.now()){
   let rng=seed>>>0;
   const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
   const mode=modes[config.goal];
   check(mode);
   const seats=config.names.map((name,i)=>({name,bot:config.mode==='ai'&&i>0,stock:zero(),hand:[],route:[],prizes:[],visits:[],target:-1,lost:false}));
   const aid=config.goal===8?seed&3:seed%5;
   const s={aid,schema:7,config:{style:0,...copy(config),limit:config.goal!==8},round:1,turn:config.first,phase:'turn',rev:0,seats,last:-1,
     supply:Array(config.goal===8?4:5).fill(stockSize(config.goal,seats.length)),market:[],log:[],missions:[],
     decks:TIERS.map((_,t)=>shuffle(cards.filter(c=>c.tier===t&&inMode(c.id,config.goal)).map(c=>c.id),rand))};
   grantAid(s);
   for(let i=0;i<(mode.count?11:9);i++)refill(s,tierOf(i,config.goal),i,i<2);
   if(mode.count){
     const colors=shuffle([0,1,2,3,4,5,10],rand);
     const trades=shuffle([6,9,11],rand);
     s.missions=[colors[0],trades[0],rand()<.5?7:8];
     if(mode.count===4)s.missions.push(colors.find(mid=>!missions[mid].need.some((n,i)=>n&&missions[colors[0]].need[i]))??colors[1]);
   }
   return validate(s);
 }
 function discount(p){
   const d=[0,0,0,0,0];
   for(const id of p.route)d[cards[id].bonus]++;
   return d;
 }
 function progress(p,mission){
   const values=[...discount(p),0,0,0];
   for(const id of p.route)values[5+cards[id].tier]++;
   const req=missions[mission].need;
   const got=values.map((v,i)=>Math.min(v,req[i]));
   return {got,need:req,total:sum(req),count:sum(got),left:sum(req)-sum(got)};
 }
 function owner(s,mid,p){
   return s.config.goal===8?(p.prizes.includes(mid)?p:null):s.seats.find(x=>x.prizes.includes(mid));
 }
 function score(p,goal){
   const ports=sum(p.route.map(id=>points(id,goal))),bonus=sum(p.prizes.map(id=>missions[id].value));
   return {ports,bonus,total:ports+bonus};
 }
 function price(p,id,goal=8){
   const d=discount(p),cost=needs(id,goal);
   const need=cost.map((n,i)=>Math.max(0,n-d[i]));
   const pay=need.map((n,i)=>Math.min(n,p.stock[i]));
   const missing=need.map((n,i)=>n-pay[i]);
   if(pay.length===4)pay.push(0);
   pay.push(Math.min(sum(missing),p.stock[5]));
   const short=sum(missing)-pay[5];
   return {need,pay,missing,short,ok:short===0,saved:sum(cost)-sum(need)};
 }
 // 명시적으로 지정한 색은 일반 보석 대신 무지개를 낸다. 필수 대체분은 항상 먼저 배정한다.
 function payment(p,id,goal,swap=[]){
   const q=price(p,id,goal);
   check(Array.isArray(swap)&&swap.length<=p.stock[5]-q.pay[5]);
   for(const i of swap){
     check(Number.isInteger(i)&&i>=0&&i<5&&q.pay[i]>0);
     q.pay[i]--;q.pay[5]++;q.missing[i]++;
   }
   return q;
 }
 function visitors(s,p,id=-1){
   const next=id<0?p:{route:[...p.route,id]};
   return s.missions.filter(mid=>!owner(s,mid,p)&&!progress(next,mid).left)
    .sort((a,b)=>missions[b].value-missions[a].value);
 }
 function preview(p,id,s){
   const options=visitors(s,p,id),prizes=options.slice(0,1);
   const bonus=prizes.length?missions[prizes[0]].value:0;
   const delta=points(id,s.config.goal)+bonus;
   return {delta,bonus,prizes,options,total:score(p,s.config.goal).total+delta};
 }
 // 건물과 방문이 같은 차례였을 때만 최고의 한 수에 합산한다.
 function achievements(p,goal){
   const built={route:[],stock:zero(),prizes:[]};
   let free=0,saved=0,best=-1,peak=0,high=0,highlight=null;
   for(const id of p.route){
     const bill=price(built,id,goal);
     if(!sum(bill.need))free++;
     saved+=bill.saved;
     built.route.push(id);
     const visits=p.visits.filter(v=>v.count===built.route.length);
     const awards=visits.filter(v=>v.buy).map(v=>v.mid);
     built.prizes.push(...awards);
     const value=points(id,goal)+sum(awards.map(mid=>missions[mid].value));
     if(cards[id].tier===2)high++;

     if(value>=peak){
       best=id;peak=value;
       highlight={id,awards,need:bill.need,saved:bill.saved,before:score(built,goal).total-value};
     }
     built.prizes.push(...visits.filter(v=>!v.buy).map(v=>v.mid));
   }
   const title=p.prizes.length?'목표 달성왕':p.route.some(id=>cards[id].tier===2)?'하늘섬 개척자':free>=2?'보석 절약왕':p.route.length?'건축의 달인':'새내기 선장';
   return {title,free,saved,peak,best,high,highlight,colors:discount(p).filter(Boolean).length};
 }
 // 최근 기록을 거꾸로 더듬어 같은 횟수를 마친 라운드끼리만 비교한다.
 function comeback(s,i){
   if(s.phase!=='end'||!rank(s).some(x=>x.i===i&&x.won))return false;
   const goal=s.config.goal,values=s.seats.map(p=>score(p,goal).total);
   if(values.some((n,j)=>j!==i&&n>=values[i]))return false;
   const lengths=s.seats.map(p=>p.route.length);
   for(const [step,event] of s.log.entries()){
     const j=event.who,p=s.seats[j];
     if(event.buy)lengths[j]--;
     values[j]=score({route:p.route.slice(0,lengths[j]),prizes:p.visits.filter(v=>v.rev<s.rev-step).map(v=>v.mid)},goal).total;
     if((step+1)%values.length===0&&Math.max(...values)>values[i])return true;
   }
   return false;
 }
 function rank(s){
   const rows=s.seats.map((p,i)=>({name:p.name,i,...score(p,s.config.goal),count:p.route.length,won:false}));
   const compare=(a,b)=>b.total-a.total||(s.config.goal===8?0:a.count-b.count);
   rows.sort(compare);
   for(const row of rows)row.won=s.phase==='end'&&compare(row,rows[0])===0;
   return rows;
 }
 const moon=s=>s.config.goal===8?0:s.seats.length+1-sum(s.seats.map(p=>p.stock[5]));
 const bonusMoon=(s,p)=>moon(s)>0&&(!s.config.limit||sum(p.stock)<10);
 // 선택, AI, 실행이 같은 조합 판정을 사용한다.
 function collection(s,picks){
   const fail=message=>({ok:false,done:false,message});
   if(!Array.isArray(picks)||picks.some(i=>!Number.isInteger(i)||i<0||i>=s.supply.length))return fail('일반 보석을 골라요.');
   const start=s.config.goal===8, count=picks.length;
   if(count>(start?2:3))return fail('먼저 가져오거나 선택을 취소해요.');
   const distinct=new Set(picks).size;
   if(!start&&distinct<count){
     if(count!==2)return fail('세 개를 가져올 땐 모두 다른 색을 골라요.');
     if(s.supply[picks[0]]<4)return fail('같은 색 두 개는 네 개 이상 남아야 해요.');
   }
   if(picks.some(i=>s.supply[i]<picks.filter(x=>x===i).length))return fail('남아 있는 보석을 골라요.');
   const available=Math.min(3,s.supply.filter(Boolean).length);
   const done=start?count===2:count>0&&(count===available||count===2&&distinct===1);
   if(!start&&available<3)return {ok:true,done,message:!available?'창고가 비었어요':done?picks.map(i=>NAMES[i]).join(' + '):'남은 색 '+available+'개 또는 4개 이상인 색 2개'};
   const message=done?picks.map(i=>NAMES[i]).join(' + '):start?count?'2개 중 1개 선택 · 하나 더 골라요':'보석 2개를 골라요':!count?'다른 색 3개 또는 4개 이상인 색 2개':count===2?'다른 색 하나 더':s.supply[picks[0]]>=4?'같은 색 하나 또는 다른 색 둘':'다른 색 두 개 더';
   return {ok:true,done,message};
 }
 const overflow=(s,p,picks)=>s.config.limit?Math.max(0,sum(p.stock)+picks.length-10):0;
 function giveBack(s,p,id,picks){
   const left=p.stock.slice(0,5),drops=[];
   const need=id<0?[0,0,0,0,0]:price(p,id,s.config.goal).need;
   while(drops.length<overflow(s,p,picks)){
     const values=left.map((v,i)=>v?v-need[i]:-Infinity);
     const i=values.indexOf(Math.max(...values));left[i]--;drops.push(i);
   }
   return drops;
 }
 // 10개 제한의 자동 반납안과 실제 반납 선택을 같은 계산으로 미리 보여준다.
 function afterTake(s,p,picks,drops=giveBack(s,p,p.target,picks)){
   const stock=p.stock.slice();
   for(const i of drops)stock[i]--;
   for(const i of picks)stock[i]++;
   return {...p,stock};
 }
 function mark(before,id){
   const s=copy(before),p=s.seats[s.turn];
   check(s.phase==='turn'&&!p.bot&&Number.isInteger(id)&&(id===-1||s.market.includes(id)||p.hand.includes(id)));
   p.target=id;p.lost=false;
   return s;
 }
 function supplyHelp(s){
   if(s.config.limit)return;
   if(s.turn===s.config.first||sum(s.supply)<2)s.supply=s.supply.map(n=>n<2?n+1:n);
 }
 function move(before,act,finishRound=null){
   check(before.phase==='turn'&&act.rev===before.rev,'이미 끝난 차례예요.');
   const s=copy(before),p=s.seats[s.turn],{kind,id}=act;
   let text='',reason='';
   p.lost=false;
   if(kind==='release'){
     check(!sum(s.supply)&&s.config.limit&&Number.isInteger(id)&&id>=0&&id<5&&p.stock[id]>0);
     p.stock[id]--;s.supply[id]++;text=NAMES[id]+' 1개 반납 · 창고 다시 열기';
   }else if(kind==='blind'){
     check(s.config.goal===20&&p.hand.length<2&&Number.isInteger(act.tier)&&s.decks[act.tier]?.length);
     const gift=bonusMoon(s,p);
     p.hand.push(s.decks[act.tier].pop());
     if(gift)p.stock[5]++;
     text=TIERS[act.tier]+' 비밀 설계도 찜 · '+(gift?'무지개 보석 +1':'무지개 보석 없음');
   }else if(kind==='take'){
     check(collection(s,act.picks).done,'가져갈 보석 조합을 확인해 주세요.');
     const drops=act.drops??giveBack(s,p,p.target,act.picks);
     check(Array.isArray(drops)&&drops.length===overflow(s,p,act.picks));
     for(const i of drops){
       check(Number.isInteger(i)&&i>=0&&i<5&&p.stock[i]>0);
       p.stock[i]--;
     }
     for(const i of act.picks){
       check(Number.isInteger(i)&&i>=0&&i<5&&s.supply[i]>0,'남은 보석을 선택해 주세요.');
       s.supply[i]--;p.stock[i]++;
     }
     for(const i of drops)s.supply[i]++;
     text=act.picks.map(i=>NAMES[i]).join(' + ')+' 수집'+(drops.length?' · '+drops.map(i=>NAMES[i]).join('·')+' 반납':'');
     if(p.bot)reason=p.hand.includes(act.target)?'찜한 건물에 쓸 보석을 모았어요.':'다음에 지을 건물의 보석을 모았어요.';
   }else{
     const slot=s.market.indexOf(id),own=p.hand.indexOf(id);
     check(Number.isInteger(id)&&id>=0&&(slot>=0||own>=0),'지금 선택할 수 없는 카드예요.');
     if(kind==='hold'){
       check(s.config.goal!==8&&slot>=0&&p.hand.length<2,'왕국·전략 대결에서 두 장까지 찜할 수 있어요.');
       const gift=bonusMoon(s,p);
       p.hand.push(id);if(gift)p.stock[5]++;
       text=cards[id].name+' 찜하기 · '+(gift?'무지개 보석 +1':'무지개 보석 없음');
       if(p.bot)reason='다른 사람이 먼저 짓지 못하게 카드를 찜했어요.';
     }else{
       check(kind==='buy');
       const q=payment(p,id,s.config.goal,act.swap),c=cards[id];
       check(q.ok,'보석이 더 필요해요.');
       p.stock=p.stock.map((n,i)=>n-q.pay[i]);
       s.supply=s.supply.map((n,i)=>n+q.pay[i]);
       p.route.push(id);
       if(own>=0)p.hand.splice(own,1);
       text=c.name+' 건설 · '+NAMES[c.bonus]+' 1개씩 할인 · +'+points(id,s.config.goal)+'점';
       if(p.bot)reason=c.tier===2?'모아 둔 보석으로 큰 점수를 얻었어요.':'이제 '+NAMES[c.bonus]+' 비용을 하나 더 아껴요.';
     }
     for(const seat of s.seats){
       if(seat.target===id&&!(seat===p&&kind==='hold')){seat.lost=seat!==p;seat.target=-1}
     }
     if(slot>=0)refill(s,cards[id].tier,slot);
   }
   const options=visitors(s,p),mid=act.visitor??options[0],buy=kind==='buy';
   if(mid!==undefined){
     check(options.includes(mid));
     p.prizes.push(mid);p.visits.push({mid,rev:s.rev+1,count:p.route.length,buy});
     text+=' · '+missions[mid].name+' +'+missions[mid].value+'점 달성';
     if(p.bot)reason='왕국 방문객을 초대해서 별을 더 받았어요.';
   }
   s.log.unshift({round:s.round,who:s.turn,text,reason,buy});s.log.length=Math.min(20,s.log.length);s.rev++;
   if(!finishRound&&s.last<0&&score(p,s.config.goal).total>=s.config.goal)s.last=s.turn;
   const next=(s.turn+1)%s.seats.length;
   if(next===s.config.first&&(finishRound?finishRound(s):s.last>=0)){s.phase='end';return s}
   s.turn=next;
   if(next===s.config.first){s.round++;grantAid(s)}
   supplyHelp(s);
   return s;
 }
function validate(s,classroom=false){
   const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
   const list=(a,min,max=min)=>Array.isArray(a)&&integer(a.length,min,max);
   const keys=(o,names)=>o&&Object.keys(o).sort().join(' ')===names;
   // 새 경기만 시작판 번호를 보관한다. 7·8 버전 저장도 원래 형태로 읽는다.
   const seeded=Object.hasOwn(s,'opening');
   check(keys(s,'aid config decks last log market missions '+(seeded?'opening ':'')+'phase rev round schema seats supply turn')&&s.schema===7);
   if(seeded)check(integer(s.opening,0,4294967295));
   check(list(s.seats,2,4)&&keys(s.config,'first goal level limit mode names style'));
   const n=s.seats.length,{first,mode,level,names,goal,limit}=s.config,end=s.phase==='end';
   check((end||s.phase==='turn')&&integer(s.rev,Number(end),1000000)&&integer(first,0,n-1));
   check(GOALS.includes(goal)&&LEVELS.includes(level)&&['ai','local'].includes(mode)&&list(names,n));
   check(limit===(goal!==8)&&integer(s.config.style,0,styles.length-1));
   const pos=s.rev-Number(end);
   check(s.turn===(first+pos)%n&&s.round===1+Math.floor(pos/n));
   check(list(s.missions,modes[goal].count)&&s.missions.every(i=>integer(i,0,goal===8?4:missions.length-1)));
   check(new Set(s.missions).size===s.missions.length);
   const base=stockSize(goal,n),colors=limit?5:4,counts=limit?sizes:basic;
   check(integer(s.aid,0,colors-1));
   check(list(s.supply,colors)&&s.supply.every(x=>integer(x,0,base+(limit?0:s.rev)))&&(limit||end||sum(s.supply)>=2));
   if(!s.rev&&!limit)check(s.supply.every(x=>x===base));
   check(list(s.market,limit?11:9)&&list(s.decks,3)&&list(s.log,Math.min(20,s.rev)));
   const valid=id=>integer(id,0,cards.length-1)&&inMode(id,goal);
   const ids=s.market.filter(id=>id!==-1);
   check(s.market.every((id,i)=>id===-1?s.decks[tierOf(i,goal)].length===0:valid(id)&&cards[id].tier===tierOf(i,goal)));
   s.decks.forEach((deck,i)=>{
     check(list(deck,0,counts[i]-(limit&&i<2?4:3))&&deck.every(id=>valid(id)&&cards[id].tier===i));ids.push(...deck);
   });
   const offset=i=>(i-first+n)%n;
   s.seats.forEach((p,i)=>{
     check(keys(p,'bot hand lost name prizes route stock target visits')&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=13);
     check(p.name===names[i]&&p.bot===(mode==='ai'&&i>0));
     const actions=Math.floor(s.rev/n)+Number(offset(i)<s.rev%n);
     check(list(p.hand,0,goal===8?0:2)&&list(p.route,0,classroom?sum(counts):goal+25)&&p.hand.length+p.route.length<=actions);
     const gift=Number(s.round>=aidRound(goal)&&eligible(s,i));
     check(list(p.stock,6)&&p.stock.every((x,k)=>integer(x,0,actions*2+Number(k===aidColor(s,i))*gift))&&p.stock[5]<=p.route.length+p.hand.length);
     if(goal===8)check(!p.stock[4]&&!p.stock[5]);
     if(!actions)check(p.stock[gift?aidColor(s,i):s.aid]===gift);
     check(sum(p.stock)<=(goal===8?2:3)*(actions-p.route.length-p.hand.length)+p.hand.length+gift&&(!limit||sum(p.stock)<=10));
     check([...p.route,...p.hand].every(valid));ids.push(...p.route,...p.hand);
     check(typeof p.lost==='boolean'&&(p.target===-1||(!p.bot&&!p.lost&&(p.hand.includes(p.target)||s.market.includes(p.target)))));
     check(list(p.prizes,0,s.missions.length)&&new Set(p.prizes).size===p.prizes.length);
     check(list(p.visits,p.prizes.length));
     p.visits.forEach((v,j)=>{
       const prev=p.visits[j-1];
       check(keys(v,'buy count mid rev')&&typeof v.buy==='boolean'&&v.mid===p.prizes[j]&&s.missions.includes(v.mid));
       check(integer(v.rev,(prev?.rev||0)+1,s.rev)&&(v.rev-1)%n===offset(i));
       check(integer(v.count,(prev?.count||0)+Number(v.buy),Math.min(p.route.length,Math.ceil(v.rev/n))));
       check(!progress({route:p.route.slice(0,v.count)},v.mid).left);
     });
   });
   check(ids.length===sum(counts)&&new Set(ids).size===ids.length&&moon(s)>=0);
   s.supply.forEach((v,i)=>{
     const start=base+(!limit&&s.aid===i&&s.round>=aidRound(goal)?Math.ceil(n/2):0);
     check(integer(v+sum(s.seats.map(p=>p.stock[i])),start,start+(limit?0:s.rev)));
   });
   for(const mid of s.missions){
     const winners=s.seats.filter(p=>p.prizes.includes(mid));
     check(winners.length<=1);
     if(!winners.length)for(const [j,p] of s.seats.entries()){
       if(!progress(p,mid).left)check(p.visits.at(-1)?.rev===s.rev-((s.rev-1-offset(j)+n)%n));
     }
   }
   if(classroom)check(s.last===-1&&(!end||s.rev%n===0));
   const reached=classroom?[]:s.seats.map((p,i)=>score(p,goal).total>=goal?i:-1).filter(i=>i>=0).sort((a,b)=>offset(a)-offset(b));
   check(s.last===(reached[0]??-1));
   if(!classroom)check(end===(s.last>=0&&s.rev%n===0));
   for(const i of reached){
     check(end||offset(i)<s.rev%n);
     const p=s.seats[i],rev=s.rev-((s.rev-1-offset(i)+n)%n);
     const route=p.route.slice(0,p.route.length-Number(s.log[s.rev-rev].buy));
     check(score({route,prizes:p.visits.filter(v=>v.rev<rev).map(v=>v.mid)},goal).total<goal);
   }
   s.log.forEach((row,i)=>{
     const action=s.rev-1-i;
     check(keys(row,'buy reason round text who')&&typeof row.buy==='boolean'&&row.who===(first+action)%n&&row.round===1+Math.floor(action/n));
     check(typeof row.text==='string'&&row.text.length>0&&row.text.length<=120&&typeof row.reason==='string'&&row.reason.length<=90);
   });
   return s;
 }
 // 상대의 찜한 카드와 목표는 AI에 전달하지 않는다.
 function view(s){
   const seats=s.seats.map(p=>({route:[...p.route],stock:[...p.stock],prizes:[...p.prizes]}));
   return {rev:s.rev,style:(s.config.style+Math.max(0,s.turn-1))%styles.length,level:s.config.level,config:copy(s.config),last:s.last,missions:[...s.missions],market:s.market.filter(id=>id>=0),
     supply:[...s.supply],me:copy(s.seats[s.turn]),seats,others:seats.filter((_,i)=>i!==s.turn)};
 }
 function gather(v,id){
   const p=v.me, cost=price(p,id,v.config.goal),wanted=cost.missing;
   const demand=Array(v.supply.length).fill(0);
   for(const available of v.market){
     const q=price(p,available,v.config.goal);
     q.missing.forEach((n,i)=>{demand[i]+=n/(1+q.short)});
   }
   const options=v.supply.map((n,i)=>[i,i]);
   const live=v.supply.flatMap((n,i)=>n?[i]:[]);
   if(v.config.goal!==8&&live.length<3)options.push(live);
   for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++){
     if(v.config.goal===8)options.push([live[a],live[b]]);
     else for(let c=b+1;c<live.length;c++)options.push([live[a],live[b],live[c]]);
   }
   let best=-Infinity,picks=[];
   for(const group of options){
     if(!collection(v,group).done)continue;
     let value=0;
     const target=wanted.slice(),stock=p.stock.slice();
     for(const i of group){
       const need=target[i]-- > 0;
       value+=need?100+Math.min(target[i],3):1+demand[i]/(1+stock[i]);
       stock[i]++;
     }
     if(value>best){best=value;picks=group}
   }
   if(!picks.length)return {rev:v.rev,kind:'release',id:p.stock.slice(0,5).findIndex(Boolean),picks,target:id,drops:[]};
   return {rev:v.rev,kind:'take',picks,target:id,drops:giveBack(v,p,id,picks)};
 }
 function plan(v,random=Math.random){
   const {me:p,rev,market,others,level,config:{goal}}=v;
   const hard=level==='hard',smart=hard||level==='normal',starter=level==='starter';
   const available=[...p.hand,...market];
   const open=v.missions.filter(mid=>!owner(v,mid,p)),d=discount(p);
   const style=goal===8?0:v.style;
   const deals=available.map(id=>{
     const c=cards[id],q=price(p,id,goal),t=preview(p,id,v);
     const held=p.hand.includes(id);
     const demand=available.filter(x=>needs(x,goal)[c.bonus]>d[c.bonus]).length;
     const progressValue=open.reduce((n,mid)=>{
       const left=progress(p,mid).left;
       return n+(progress({route:[...p.route,id]},mid).left<left?1/left:0);
     },0);
     const risk=(hard||style===3)&&!held?Math.max(0,...others.map(o=>{
       if(!price(o,id,goal).ok)return 0;
       const r=preview(o,id,v);return r.total>=goal?15:r.delta>=3?3:0;
     })):0;
     const bias=style===1?c.tier*2:style===2?demand*.34+(sum(d)<6&&!c.tier?2:0):style===3?risk*.8:style===4?progressValue*5:0;
     const rating=goal===8?(starter?-c.tier*6-sum(q.need)+random()*2:!smart?t.delta+random()*2:
       t.delta*2.2+demand*(hard?.34:.24)-sum(q.pay)*.34+risk+(t.total>=goal?60:0)):
       t.delta*2+demand*(sum(d)<6?.56:.28)+progressValue*2.6-sum(q.need)*.48+(sum(q.need)===0?2.5:0)+risk*.7+(t.total>=goal?50:0)+(held?1:0)+bias+random()*(hard?.25:smart?1:starter?6:4);
     return {id,c,q,rating,risk,t,held};
   });
   const ready=deals.filter(x=>x.q.ok).sort((a,b)=>v.last>=0&&!starter?b.t.delta-a.t.delta:b.rating-a.rating);
   const best=ready[0];
   const buy=()=>({rev,kind:'buy',id:best.id});
   if(v.last>=0||best&&(best.t.total>=goal||!sum(v.supply)))return best?buy():gather(v,deals[0].id);
   if(goal!==8&&smart&&p.hand.length<2){
     // 남은 보석 하나를 무지개 보석으로 대신할 수 있거나 상대의 승리가 임박한 경우를 고려한다.
     const option=deals.filter(x=>!x.held&&!x.q.ok&&(x.risk>=15||
       (bonusMoon(v,p)&&others.some(o=>price(o,x.id,goal).ok)&&x.c.tier>0&&x.q.short===1&&(x.t.delta>=3||x.risk>0))))
       .sort((a,b)=>b.rating-a.rating)[0];
     if(option&&(!best||option.risk>=15||option.t.delta>best.t.delta+1))return {rev,kind:'hold',id:option.id};
   }
   if(goal!==8){
     // 큰 건물이 눈앞에 있으면 작은 건물을 바로 짓지 않고 보석을 더 모은다.
     const ambitious=smart&&sum(p.stock)>=5&&sum(p.stock)<10&&deals.find(x=>x.c.tier===2&&x.q.short>0&&x.q.short<=2&&sum(x.q.need)<=10&&x.t.delta>=(best?.t.delta||0)+3&&x.q.missing.some((qty,i)=>qty&&v.supply[i]));
     if(ambitious)return gather(v,ambitious.id);
     if(smart&&p.hand.length<2&&bonusMoon(v,p)&&sum(p.stock)<9){
       const next=deals.filter(x=>!x.held&&x.q.short===1&&x.t.delta>=2).sort((a,b)=>b.rating-a.rating)[0];
       if(next&&(!best||next.rating>best.rating+1))return {rev,kind:'hold',id:next.id};
     }
     const targets=deals.filter(x=>!x.q.ok&&sum(x.q.need)<=10&&x.q.missing.some((qty,i)=>qty&&v.supply[i]));
     const value=x=>x.rating-x.q.short*2.6;
     const target=targets.sort((a,b)=>value(b)-value(a))[0];
     if(best&&(!target||value(target)<best.rating+1||sum(p.stock)>=8))return buy();
     if(!target&&p.hand.length<2&&bonusMoon(v,p))return {rev,kind:'hold',id:market[0]};
     return gather(v,(target||deals[0]).id);
   }
   const saveFirst=starter&&best&&sum(p.stock)<3&&random()<.64;
   deals.sort((a,b)=>b.rating-a.rating+(a.q.short-b.q.short)*(smart?3:3.5));
   const wish=deals[0];
   if(best&&!saveFirst&&(!smart||best.t.delta>0||wish.q.ok||wish.q.short>2))return buy();
   return gather(v,wish.id);
 }
 return {aidColor,styles,traits,payment,visitors,comeback,afterTake,achievements,aidRound,eligible,NAMES,TIERS,GOALS,LEVELS,modes,missions,points,needs,progress,owner,moon,bonusMoon,collection,overflow,giveBack,mark,gather,cards,sum,zero,price,discount,preview,score,rank,create,move,validate,view,decide:plan};
})();
if(typeof module!=='undefined')module.exports=Voyage;
