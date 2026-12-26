// 교실의 화면 구성. 설정과 결과에 사용하는 문구는 여기서 함께 관리한다.
'use strict';
function SchoolUI({btn,ico,orb,art,esc,gems,glory,skyline}){
 const g=Voyage,L=Lesson;
 const titles={rounds:'라운드',minutes:'분',points:'점',teacher:'선생님이 종료'};
 const labels=['건축가','보석 관리자','전략가','기록관'];
 const duties=['지을 건물과 이유를 말해요.','모자란 보석을 세어 봐요.','다음 차례의 계획을 제안해요.','아낀 보석과 별을 확인해요.'];
 const plans=['할인 쌓기','큰 점수 노리기','방문객 초대','상대 살피기','여러 색 모으기'];
 const prompts=[
   ['물 보석을 쓰면 사라져요. 물 할인도 사라질까요?','다음에 한 개 덜 내는 보석은 어떤 색인가요?','모은 보석으로 어떤 건물을 지을 수 있나요?'],
   ['어떤 보석을 모으면 두 건물 중 하나를 고를 수 있을까요?','지금 별을 받을까요, 할인을 얻고 다음에 더 큰 건물을 지을까요?','친구가 고른 건물과 가격을 비교해 봐요.'],
   ['누가 방문객을 먼저 만날 수 있을까요?','지금 한 장을 찜하면 무엇을 얻고 무엇을 포기할까요?','남은 차례에 별을 몇 개 더 얻을 수 있을까요?']
 ];
 function question(s,l,i=-1){
   const team=i<0;
   const stats=team?l.stats:[l.stats[i]],players=team?s.seats:[s.seats[i]];
   if(!players.some(p=>p.route.length))return '첫 건물을 지으려면 어떤 색이 더 필요했나요?';
   if(team&&l.prefs.mode===3&&L.team(s,l.prefs,l.version).won)return '어떤 선택이 친구의 건설에 도움이 되었나요?';
   if(players.some(p=>p.prizes.length))return '방문객을 초대할 때 어떤 건물이 도움이 되었나요?';
   if(stats.some(t=>t.free))return '어떻게 보석을 내지 않고 지을 수 있었나요?';
   if(stats.some(t=>t.saved))return '어떤 색을 몇 개 아꼈나요?';
   if(team&&l.prefs.mode===3)return '다음에는 어떤 보석을 친구에게 남겨 주고 싶나요?';
   return '첫 건물을 고른 이유가 무엇인가요?';
 }
 const goal=p=>(p.end==='points'&&p.mode===3?'팀 ':'')+(p.limit||'')+titles[p.end];
 const name=p=>L.grades[p.grade]+' · '+L.modes[p.mode]+' · '+p.count+'인 · '+goal(p);
 const short=(s,l)=>L.last(s,l)?'마지막 라운드 · 한 번 남음':l.prefs.end==='rounds'&&l.prefs.limit===s.round+1?'내 차례 2번 남음':s.round+(l.prefs.end==='rounds'?'/'+l.prefs.limit:'')+'라운드';
 function clock(l){
   if(!l.deadline)return goal(l.prefs);
   const t=Math.max(0,Math.ceil((l.deadline-(l.paused||Date.now()))/1000));
   return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 }
 function setup(p,recover,expanded,notice){
   function group(k,title,rows){
     return `<fieldset><legend>${title}</legend><div class="scPicks">${rows.map(([v,t])=>btn('scSet:'+k+':'+v,t,'pick'+(p[k]===v?' chosen':''),'aria-pressed="'+(p[k]===v)+'"')).join('')}</div></fieldset>`;
   }
   const opt=(v,i)=>[i,v];
   return `<div class="scForm">
    ${notice?'<p role="alert">'+esc(notice)+'</p>':''}
    ${group('grade','① 학년 추천',L.grades.map((v,i)=>[i,(i*2+1)+'–'+(i*2+2)+'학년<small>'+v+'</small>']))}
    <p>${['네 색 보석을 두 개씩 모아 건물을 지어요.','다섯 색 보석으로 할인과 방문객을 노려요. 찜은 두 장까지!','할인과 방문객을 조합해요. 숨은 카드도 찜할 수 있어요.'][p.grade]}</p>
    ${group('mode','② 활동 방식',L.modes.map(opt))}
    ${p.mode===2||p.mode===3?group('count','한 기기에서 함께할 인원',(p.mode===2?[3,4]:[2,3,4]).map(n=>[n,n+'명'])):''}
    ${p.mode===3?'<p>각자 왕국을 만들고 별을 합쳐요. 모두 한 채 이상 지어야 해요. 두 라운드마다 역할을 바꿔요.</p>':p.mode===4?'<p>카드를 크게 보고 직전 행동을 되돌려 두 선택을 비교해요.</p>':''}
    ${group('end','③ 언제 마칠까요?',[['rounds','횟수'],['minutes','시간'],['points','점수'],['teacher','직접 종료']])}
    ${p.end!=='teacher'?group('limit',p.end==='points'&&p.mode===3?'팀 목표와 함께 달성할 별':'종료 기준',L.ranges[p.end].map(n=>[n,n+titles[p.end]])):''}
    <p>${p.end==='minutes'?'시간이 지나도 ':''}마지막 라운드는 모두 한 번씩 하고 끝내요. QR로 시작해도 타이머와 종료는 기기마다 따로 작동해요.</p>
    <details ${expanded?'open':''}><summary>세부 설정 · 안내, 활동, 소리, 복구</summary>
    ${p.mode===0?group('level','AI 난이도',g.LEVELS.map((v,i)=>[v,['입문','쉬움','보통','어려움'][i]])):''}
    ${group('hints','힌트',['끄기','누를 때','첫 안내'].map(opt))}
    ${group('same','공유한 시작판',['기기마다 다르게','모두 같게'].map(opt))}
    ${[['math','수학 미션'],['reflect','돌아보기'],['quiet','교실 소리 · 음악 끄고 효과음 작게']].map(([k,t])=>group(k,t,['끄기','켜기'].map(opt))).join('')}
    ${btn('scRecover','이 탭에서 2시간 이내 이어하기 · '+(recover?'켬':'끔'),'soft full','aria-pressed="'+recover+'"')}
    <p>수업 중 확정한 행동만 임시 저장해요. 돌아보기 글과 복구 설정은 공유하지 않아요. 공용 기기는 끄세요.</p>
    ${btn('scReset','추천 설정으로 초기화','quiet full')}</details>
    <details><summary>수업 코드로 참여하기</summary>
    <label for="schoolCode">선생님이 보여 준 수업 코드</label>
    <input id="schoolCode" maxlength="32" autocomplete="off" spellcheck="false" autocapitalize="none">
    <p role="status" id="codeError"></p>${btn('scCode','코드 확인','secondary full')}</details>
    <details><summary>선생님용 40분 수업 예시</summary><p>5분 · 보석과 가격을 함께 읽어요.<br>5분 · 전자칠판 시범에서 두 선택을 비교해요.<br>20분 · 짝 대결 또는 협동 도전을 해요.<br>10분 · 가장 잘한 한 수와 이유를 나눠요.</p>
    <p>시간이 부족하면 멈춤 → 이번 라운드로 마치기를 누르세요. 공용 기기를 넘기기 전에는 수업 기록을 지워 주세요.</p></details>
    <div class="scStart"><strong>${name(p)}</strong><div>${btn('scShare',ico('users',17)+'수업 QR','secondary')+btn('scGo',ico('play',17)+'바로 시작','primary')}</div></div>
   </div>`;
 }
 function tasks(s,l){
   return L.team(s,l.prefs,l.version).tasks.map(([label,v,n])=>`<span class="scTag ${v>=n?'met':''}">${v>=n?'✓ ':''}${label} ${v}/${n}</span>`).join(' ');
 }
 function role(s,i){return (i+Math.floor((s.round-1)/2))%4;}
 function bar(s,l,mask=false,room={}){
   const p=l.prefs,assigned=(l.questions.length+1)%(p.mode===0?1:p.count);
   const requests=(room.wants||[]).map((c,i)=>c>=0?`<span class="scTag">${i+1}번 · ${orb(c,17)} ${g.NAMES[c]} 남겨 주세요</span>`:'').join('');
   return `<section class="scBar ${p.end==='rounds'?'fixedRounds':''}" aria-label="수업 진행"><div>
   ${btn(room.joined?'scSupport':'scPause',ico('time',16)+'<span id="clock">'+clock(l)+'</span><span class="clockDot"> · </span>'+(room.joined?'도움':'멈춤'),'scTool')}
   ${btn('scWait',p.mode===3?labels[role(s,s.turn)]+' · 요청':'생각 나누기','scTool')}
   ${p.mode===3&&(mask||room.open)?btn('scOpen',room.open?'교대 가림 켜기':'함께 보기','scTool'):''}
   ${p.mode===4?btn('scZoom','확대','scTool')+btn('scUndo','되돌리기','scTool',s.rev?'':'disabled'):''}
   ${!mask&&L.missionReady(s,l)?btn('scMath',(p.mode===0?'':(assigned+1)+'번 · ')+'수학 미션 '+(l.questions.length+1)+'/3','scTool maths'):''}
   </div>${p.mode===3?'<div class="teamTasks">'+tasks(s,l)+(mask?requests:'')+'</div>':''}</section>`;
 }
 function wait(s,l,requests=null){
   return `<p>${prompts[l.prefs.grade][(s.round-1)%3]}</p>
   ${requests?'<h3>'+esc(s.seats[s.turn].name)+' · 다음에 필요한 색</h3><div class="scPicks">'+s.supply.map((_,c)=>btn('scWant:'+c,orb(c,25)+g.NAMES[c],'pick'+(requests[s.turn]===c?' chosen':''),'aria-pressed="'+(requests[s.turn]===c)+'"')).join('')+btn('scWant:-1','요청 취소','quiet')+'</div><p>다음 내 차례까지 친구들에게 표시해요. 보석은 이동하지 않아요.</p>':''}
   ${l.prefs.mode===3?tasks(s,l)+s.seats.map((v,i)=>`<p><b>${esc(v.name)} · ${labels[role(s,i)]}</b> ${duties[role(s,i)]}</p>`).join('')+'<p>두 라운드마다 역할을 바꿔요.</p>':''}
   <h3>공개 건물 살펴보기</h3><div class="scGrid">${s.market.filter(id=>id>=0).map(id=>`<div>${art(id,'mini')}<b>${g.cards[id].name} · ★${g.points(id,s.config.goal)}</b>${gems(g.needs(id,s.config.goal))}</div>`).join('')}</div><p>할인 전 가격이에요. 지금 보이는 건물 중 다음에 노릴 한 장을 말해 봐요.</p>`;
 }
 function visual(id,q,goal){
   let wild=q.pay[5];
   const rows=g.needs(id,goal).map((count,i)=>{
     if(!count)return '';
     let tokens='';
     for(let j=0;j<count;j++){
       const kind=j>=q.need[i]?'할인':j<q.pay[i]?'보유':wild>0?'대신':'부족';
       if(kind==='대신')wild--;
       tokens+=`<span data-cost="${kind}">${orb(kind==='대신'?5:i,23)}<small>${kind}</small></span>`;
     }
     return `<div><b>${g.NAMES[i]} ${count}</b>${tokens}</div>`;
   }).join('');
   return `<div class="scBill">${rows}</div>`;
 }
 function lesson(step,pick=-1){
   const forest=orb(1,29),sun=orb(2,29),water=orb(0,29);
   /** @type {[string,string,string[],number,string][]} */
   const rows=[
     ['보석 찾기','물결이 그려진 물 보석을 눌러요.',[forest,water,sun],1,'물은 파란 물결, 숲은 잎사귀, 빛은 햇살 모양이에요.'],
     ['두 개 모으기',art(0,'mini')+'하늘 등대의 가격은 '+forest+sun+'예요. 첫 모험에서 어떤 보석을 가져올까요?',[forest+sun,water+sun,water+water],0,'숲 하나와 빛 하나를 가져오면 이번 차례가 끝나요.'],
     ['건물 짓기',art(0,'mini')+'다시 내 차례예요. '+forest+sun+'을 내고 하늘 등대를 만들려면?',['모으기','건물 짓기'],1,'보석은 창고로 돌아가요. 등대의 물 할인은 계속 남아요.'],
     ['할인 계산','물 보석 '+water+water+water+' 세 개가 드는 건물이에요. 물 할인 하나가 있으면 몇 개를 낼까요?',['1개','2개','3개'],1,'3개에서 하나를 아껴 2개만 내요. 다음 건물에도 적용돼요.'],
     ['찜하기','성장 왕국부터 만나요. 사고 싶은 건물이 있는데 보석이 모자라요. 다른 사람이 먼저 못 짓게 하려면?',['보석 모으기','나만 짓게 찜하기'],1,'찜할 때 한 차례를 써요. 나중에 나만 지을 수 있어요. 여유가 있으면 무지개 보석도 받아요.'],
     ['방문객 초대','숲의 정령은 물 할인 2개와 숲 할인 3개가 필요해요. 지금 물 2개, 숲 2개라면 무엇이 더 필요할까요?',[forest+' 숲 할인',water+' 물 할인'],0,'숲 할인 건물 한 채를 더 지으면 정령이 찾아와 별 3개를 줘요.'],
     ['내 전략 고르기','두 건물 모두 지을 수 있어요. 무엇을 고르고 싶은지 짝에게 이유도 말해 봐요.',['높은 점수','자주 쓰는 할인'],-1,pick===0?'끝날 때가 가까우면 지금 얻는 별이 소중해요.':'차례가 많이 남았다면 자주 쓰는 할인으로 보석을 아낄 수 있어요.']
   ];
   const [title,q,answers,correct,why]=rows[step],ok=pick>=0&&(correct<0||pick===correct);
   return `<div class="scStudy"><strong>${step+1} / 7 · ${title}</strong><p>${q}</p>
   <div class="scPicks">${answers.map((a,i)=>btn('scAnswer:'+i,a,'pick'+(pick===i?' chosen':''),ok?'disabled':'')).join('')}</div>
   <p role="status">${ok?why:pick<0?'틀려도 다시 고를 수 있어요.':'다시 생각해 봐요. '+why}</p>
   ${ok?btn('scNext',step===6?'다 배웠어요':'다음 단계','primary full','autofocus'):''}
   ${step?btn('scPrev','이전 단계','quiet'):''}</div>`;
 }
 function math(s,l,answer=-1){
   const goal=s.config.goal,k=l.questions.length;
   const saving=x=>s.market.some(id=>id>=0&&g.price(x,id,goal).saved);
   const p=!k&&!saving(s.seats[s.turn])?s.seats.find(saving)||s.seats[s.turn]:s.seats[s.turn];
   const ids=s.market.filter(id=>id>=0).sort((a,b)=>g.price(p,b,goal).saved-g.price(p,a,goal).saved);
   const id=k===1?ids.find(i=>g.price(p,i,goal).short>0)??ids[0]:ids[0],cost=g.needs(id,goal),q=g.price(p,id,goal);
   if(k===2&&goal!==8){
     const options=ids.map(card=>({card,cost:g.sum(g.price(p,card,goal).need),stars:g.points(card,goal)}))
       .filter(v=>v.cost>0&&v.stars>0);
     const first=options[0],other=options.find(v=>v.cost*first.stars!==first.cost*v.stars);
     if(other){
       const good=first.stars*other.cost>other.stars*first.cost?0:1;
       const smaller=Math.min(first.stars*other.cost,other.stars*first.cost);
       const larger=Math.max(first.stars*other.cost,other.stars*first.cost);
       const correct=answer===good;
       return {correct,content:`<div class="scStudy"><h3>보석 한 개당 별을 더 많이 주는 쪽은?</h3>
        <p>두 건물 모두 할인 후 가격으로 비교해요. 방문객 점수는 빼요.</p>
        <div class="scGrid">${[first,other].map((v,j)=>btn('scNum:'+j,art(v.card,'mini')+'<b>'+(j+1)+'번 · 보석 '+v.cost+'개 → 별 '+v.stars+'개</b>','soft',correct?'disabled':'')).join('')}</div>
        <p role="status">${answer===-1?'같은 양의 보석을 쓴다고 생각해 보세요.':correct?'맞았어요! '+first.cost*other.cost+'개씩 쓴다고 보면 '+(good+1)+'번이 별 '+larger+'개, 다른 쪽은 '+smaller+'개예요.':'다시 비교해 봐요. 양쪽의 보석 수를 똑같이 맞춰 보세요.'}</p>
        ${btn('close',correct?'계속하기':'다음에 풀기','primary full')}</div>`};
     }
   }
   const question=[
     ['할인을 빼면 보석을 모두 몇 개 내야 할까요?',g.sum(q.need),'가격 '+g.sum(cost)+' − 할인 '+q.saved+' = '+g.sum(q.need)+'개'],
     ['내 보석과 무지개까지 쓰면 몇 개 더 모아야 할까요?',q.short,'낼 보석 '+g.sum(q.need)+' − 쓸 수 있는 보석 '+g.sum(q.pay)+' = '+q.short+'개'],
     ['이 건물에 필요한 '+g.NAMES[ cost.findIndex(Boolean) ]+' 보석은 할인 후 몇 개일까요?',q.need[cost.findIndex(Boolean)],'그 색의 원래 가격에서 할인을 빼면 '+q.need[cost.findIndex(Boolean)]+'개예요.']
   ][k];
   const [ask,n,why]=question,opts=[n,n+1,n>0?n-1:n+2].sort((a,b)=>a-b);
   return {correct:answer===n,content:`<div class="scStudy">${art(id,'mini')}<p>${esc(p.name)}의 계산 · ${g.cards[id].name} · 원래 가격 ${gems(cost)}</p>${visual(id,q,goal)}
   <h3>${ask}</h3><div class="scPicks">${opts.map(v=>btn('scNum:'+v,v+'개','pick',answer===n?'disabled':'')).join('')}</div>
   <p role="status">${answer===n?'맞았어요! '+why:answer<0?'점수와 차례에 영향을 주지 않아요.':'할인 표시는 빼고, 필요한 색의 동그라미를 다시 세어 봐요.'}</p>
   ${btn('close',answer===n?'계속하기':'다음에 풀기','primary full')}</div>`};
 }

 function details(s,l,i){
   const p=s.seats[i],t=l.stats[i],v=g.score(p,s.config.goal),best=t.best;
   const most=Math.max(...t.paid),names=g.NAMES.filter((_,j)=>t.paid[j]===most).join('·');
   return [
     '별 '+v.total+'점  ·  건물 '+v.ports+'점 + 방문객 '+v.bonus+'점',
     '건물 '+p.route.length+'채  ·  '+g.TIERS.map((label,tier)=>label+' '+Math.round(100*p.route.filter(id=>g.cards[id].tier===tier).length/Math.max(1,p.route.length))+'%').join('  '),
     '할인 받은 건물 '+t.discounts+'채  ·  보석 '+t.saved+'개 절약  ·  무료 '+t.free+'채',
     '수집 '+t.takes+'회  ·  가장 많이 낸 보석 '+(most?names+' '+most+'개':'없음'),
     ...(s.config.limit?['찜한 뒤 건설 '+t.used+'/'+t.held+'장'+(t.held?' ('+Math.round(100*t.used/t.held)+'%)':'')+'  ·  방문객 '+p.prizes.length+'명']:[]),
     best?'효율이 높은 건물  ·  '+best.round+'라운드 '+g.cards[best.id].name+'  ·  '+best.paid+'개로 '+best.earned+'점':'다음에는 첫 건물에 도전해 봐요.'
   ];
 }
 function summary(s,l){
   if(early(s,l))return '오늘의 발견을 나눠요';
   if(l.prefs.mode===3)return L.team(s,l.prefs,l.version).won?'우리 팀 성공!':'우리 팀, 한 번 더 도전!';
   const won=g.rank(s).filter(v=>v.won);
   return won.map(v=>v.name).join(' · ')+(won.length>1?' 공동 승리':' 승리');
 }
 const early=(s,l)=>l.stop&&s.seats.every(x=>!g.score(x,s.config.goal).total);
 function ending(s){
   const rows=L.finish(s);
   return `<details class="v9Story"><summary>마지막 라운드 · 점수와 행동</summary>
    ${rows.map((x,i)=>{
      const p=s.seats[i],line=s.log.find(e=>e.who===i);
      const saving=L.savings(p),best=saving.indexOf(Math.max(...saving));
      const next=s.market.filter(id=>id>=0&&g.price(p,id,s.config.goal).ok);
      const plan=next.length?'다음 차례가 있다면 '+g.cards[next[0]].name+' 건설 가능':'다음에는 어떤 색을 모을까요?';
      return `<div><b>${esc(p.name)} · ${x.before} → ${x.total}점</b>
        <span>${x.card?x.card.name+' +'+x.stars+'점':esc(line.text.split(' · ')[0])}${x.guest?' · '+x.guest.name+' +'+x.bonus+'점':''}</span>
        ${best>=0&&saving[best]?'<span>'+g.cards[p.route[best]].name+' 덕분에 보석 '+saving[best]+'개 절약</span>':''}
        ${!x.card?'<span>'+plan+'</span>':''}</div>`;
    }).join('')}<p>다시 한다면 어떤 선택을 바꾸고 싶나요?</p></details>`;
 }
 function teamJump(l,i){
   const line=l.stats[i].line;
   let peak=0,round=0;
   for(let r=1;r<line.length;r++){
     const diff=line[r]-line[r-1];
     if(diff>peak){peak=diff;round=r;}
   }
   return peak?round+'라운드에 가장 많이 득점했어요 · 별 +'+peak:'';
 }
 function dashboard(s,l,i,note,room){
   const p=s.seats[i],coop=l.prefs.mode===3,rows=coop||early(s,l)?s.seats.map((v,j)=>({i:j,name:v.name,total:g.score(v,s.config.goal).total})):g.rank(s);
   const awards=L.awards(s,l,i);
   const max=Math.max(1,...l.stats.flatMap(v=>v.line));
   const graph=l.stats.map((t,j)=>`<polyline fill="none" stroke="${['#ffdc87','#6ee7ce','#bda9ff','#ff988f'][j]}" stroke-width="${i===j?4:2}" opacity="${i===j?1:.55}" points="${t.line.map((v,r)=>(6+r*308/s.round)+','+(92-v*85/max)).join(' ')}"/>`).join('');
   const reflect=l.prefs.reflect&&!p.bot;
   const jump=teamJump(l,i);
   const endControls=room.joined?btn('scSupport','도움 · 선생님 메뉴','secondary full'):
    btn('scAgain','같은 판 재도전','secondary')+btn('scLeave','기록 지우고 홈으로','quiet');
   const personal=question(s,l,i);
   return `<section class="cover scResult">
   <div class="eng">${L.grades[l.prefs.grade]} · 수업 마침</div><h1>${esc(summary(s,l))}</h1>
   <p>모두 ${s.round}번씩 행동했어요. ${coop?'팀 합계 '+g.sum(rows.map(v=>v.total))+'점':''}</p>
   ${early(s,l)?'<p>일찍 마쳐 모두 0점이에요. 순위 없이 각자 준비한 한 수를 살펴봐요.</p>'+rows.map(v=>'<p>'+esc(v.name)+' · 건물 '+s.seats[v.i].route.length+'채 · 보석 '+g.sum(s.seats[v.i].stock)+'개</p>').join(''):''}
   ${coop&&!early(s,l)?tasks(s,l):''}
   <div class="finishActions">${endControls}</div>
   <div class="scPicks">${rows.map(v=>btn('scResult:'+v.i,esc(v.name)+' · '+v.total+'점','pick'+(v.i===i?' chosen':''),'aria-pressed="'+(v.i===i)+'"')).join('')}</div>
   ${skyline(p,'end')}${glory(p)}<div>${awards.map(v=>'<span class="scTag met">'+v+'</span>').join(' ')}</div>
   <div class="peak">${jump}</div>
   <section class="v9Sheet"><h2>우리 모둠 한 장</h2>
    <p>별 ${g.sum(rows.map(v=>v.total))}개 · 보석 ${g.sum(l.stats.map(t=>t.saved))}개 절약</p>
    ${l.prefs.reflect?`<label>${question(s,l)}<textarea data-team maxlength="80" autocomplete="off" placeholder="함께 볼 한 줄 · 이름 없이 80자까지">${esc(room.line)}</textarea></label>`:''}
    ${btn('scTeamPng','모둠 결과 그림 저장','primary full')}
    <small>다 같이 보는 기록이에요. 저장한 그림은 기기에 남아요.</small>
   </section>
   ${ending(s)}
   <details class="scReport"><summary>자세히 보기 · 건설 기록과 점수 변화</summary>${details(s,l,i).map(v=>'<p>'+v+'</p>').join('')}
   <h3>${esc(p.name)}의 라운드별 별 점수</h3>
   <svg class="scPlot" viewBox="0 0 320 100" role="img" aria-label="시작부터 순서대로 ${l.stats[i].line.join(', ')}점">${graph}</svg>
   <p>${l.stats[i].line.join(' → ')}점</p></details>
   ${reflect&&!room.public?`<fieldset class="scReflect"><legend>개인 활동 · 오늘 쓴 전략</legend><p>${personal}</p>${plans.map(x=>coop&&x==='상대 살피기'?'친구 돕기':x).filter((_,j)=>j!==2||s.config.limit).map(v=>`<label><input type="checkbox" value="${v}" ${note.tags.includes(v)?'checked':''}>${v}</label>`).join('')}
   ${l.prefs.grade?[0,1].map(j=>`<label>${j?'다음에 바꿔 볼 점':'가장 잘한 선택과 이유'}<textarea autocomplete="off" maxlength="80" data-note="${j}" placeholder="이름을 쓰지 마세요. 80자까지">${esc(note.text[j])}</textarea></label>`).join(''):'<p>생각을 짝에게 이야기해 봐요.</p>'}
   <p>개인 입력은 다른 선장으로 바꾸면 지워져요. 먼저 그림을 저장하세요.</p></fieldset>`:''}
   ${btn('scPng',p.name+' 결과 그림 저장','secondary full')}
   <p>공용 기기에 저장한 그림은 사용 후 직접 지워 주세요.</p>
   <div>${btn('log','기록','quiet')+btn('kingdoms','왕국 비교','quiet')}</div>
</section>`;
 }
 function png(s,l,i,note,group=null){
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1520;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#0b2342';ctx.fillRect(0,0,1080,1520);
   let y=80;
   function line(message,size=31,color='#f0f6ff'){
     ctx.fillStyle=color;ctx.font='bold '+size+'px "Malgun Gothic", sans-serif';
     ctx.fillText(message,60,y,960);y+=size+22;
   }
   line('달빛 항로   /   '+name(l.prefs),30,'#98ecd9');
   y+=15;line(summary(s,l),50,'#ffdc87');
   if(group!==null){
     line('우리 모둠 한 장   ·   '+s.round+'라운드',39);
     line('별 '+g.sum(l.stats.map(t=>t.line.at(-1)))+'개   ·   보석 '+g.sum(l.stats.map(t=>t.saved))+'개 절약',34,'#98ecd9');
     if(l.prefs.mode===3)line(L.team(s,l.prefs,l.version).tasks.map(([t,v,n])=>t+' '+v+'/'+n).join('  ·  '),27);
     s.seats.forEach((x,j)=>{
       const t=l.stats[j],v=g.score(x,s.config.goal);
       y+=19;line(x.name+'   ·   건물 '+x.route.length+'채   ·   별 '+v.total+'개   ·   보석 '+t.saved+'개 절약',34,'#ffdc87');
       line(t.best?'효율이 높은 건물   '+g.cards[t.best.id].name+'   ·   '+t.best.paid+'개로 '+t.best.earned+'점':'다음에는 첫 건물을 지어 봐요.');
     });
     if(l.prefs.reflect){
       y+=32;line(question(s,l),35,'#98ecd9');
       const text=Array.from(group.replace(/\s+/g,' ').trim()||'함께 생각을 나눠 보세요.');
       for(let j=0;j<text.length;j+=28)line(text.slice(j,j+28).join(''),32);
     }
     const a=document.createElement('a');a.download='달빛항로_우리모둠.png';a.href=canvas.toDataURL();a.click();return;
   }
   line(s.seats[i].name+'    ·    '+s.round+'라운드',40);
   if(l.prefs.mode===3)line(L.team(s,l.prefs,l.version).tasks.map(([t,v,n])=>t+' '+v+'/'+n).join('  ·  '),27,'#98ecd9');
   for(const v of details(s,l,i))line(v);
   line('받은 칭호   '+(L.awards(s,l,i).join(' · ')||'새내기 선장'),28,'#ffdc87');
   line('별 점수   '+l.stats[i].line.join(' → '),28);
   const t=l.stats[i].line,max=Math.max(1,...t);ctx.beginPath();
   t.forEach((v,r)=>ctx.lineTo(60+950*r/s.round,y+154-154*v/max));
   ctx.strokeStyle='#98ecd9';ctx.lineWidth=6;ctx.stroke();y+=230;
   if(l.prefs.reflect&&!s.seats[i].bot){
     line(question(s,l,i),27,'#98ecd9');
     line('나의 전략   '+(note.tags.join(' · ')||'함께 이야기해 봐요.'),32,'#98ecd9');
     if(l.prefs.grade)note.text.forEach((value,j)=>{
       line(j?'다음에 바꿔 볼 점':'가장 잘한 선택과 이유',30,'#ffdc87');
       const chars=Array.from(value.replace(/\s+/g,' '));
       for(let k=0;k<chars.length;k+=32)line(chars.slice(k,k+32).join(''),28);
     });
   }
   const a=document.createElement('a');a.download='달빛항로_'+(i+1)+'번_수업결과.png';a.href=canvas.toDataURL();a.click();
 }
 return {goal,name,short,clock,setup,tasks,bar,wait,visual,lesson,math,dashboard,png,ending};
}
if(typeof module!=='undefined')module.exports=SchoolUI;
