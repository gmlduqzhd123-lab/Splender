/* 개인 경기 한 판의 파일 형식과 저장 키. 브라우저 접근은 app.js에서 처리한다. */
const Archive = (()=>{
  'use strict';
  const key='moonroute-game-v1', prefix='classroom-v1-', limit=65536;
  const shared=raw=>typeof raw==='string'&&raw.startsWith(prefix);
  const marker=()=>prefix+Date.now()+'-'+Math.random().toString(36).slice(2);
  // 전송 중 손상 검출용이며 전자 서명이나 암호화 기능은 없다.
  function checksum(value){
    const text=JSON.stringify(value);
    let hash=2166136261;
    for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
    return (hash>>>0).toString(16).padStart(8,'0');
  }
  function pack(game){
    return JSON.stringify({format:'moonroutes',version:1,game,check:checksum(game)});
  }
  function unpack(text,validate){
    if(text.length>limit)throw Error('64KB 이하의 백업을 골라 주세요.');
    let data;
    try{data=JSON.parse(text)}catch{throw Error('파일을 읽을 수 없어요. JSON 백업을 골라 주세요.')}
    if(data?.format!=='moonroutes'||data.version!==1)throw Error('지원하는 달빛 항로 백업 버전은 1이에요.');
    if(!data.game||data.check!==checksum(data.game))throw Error('파일이 손상됐어요. 다른 백업을 골라 주세요.');
    try{
      const game=validate(data.game);
      // 파일에 숨겨진 추가 항목을 다음 저장으로 옮기지 않는다.
      const fields=(item,keys)=>Object.keys(item).sort().join(' ')===keys;
      if(!fields(game,'bag config deck log market phase rev rng round schema seats turn wind')||
        !fields(game.config,'first level mode names')||
        !game.seats.every(p=>fields(p,'bot hand name route stock'))||
        !game.log.every(l=>fields(l,'round text who')))throw Error();
      if(!game.rev&&game.seats.some(p=>p.stock.join()!=='0,0,0,0,1'))throw Error();
      return game;
    }catch{throw Error('경기 데이터가 올바르지 않아요. 다른 백업을 골라 주세요.')}
  }
  return {key,limit,shared,marker,pack,unpack};
})();
if(typeof module!=='undefined')module.exports=Archive;
