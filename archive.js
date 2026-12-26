/* 개인 경기 한 판의 파일 형식과 저장 키. 브라우저 접근은 app.js에서 처리한다. */
const Archive = (()=>{
  'use strict';
  const key='moonroute-game-v7',classic='moonroute-game-v4', v3='moonroute-game-v3', previous='moonroute-game-v2', v1='moonroute-game-v1', prefix='classroom-v1-', limit=65536;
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
    return JSON.stringify({format:'moonroutes',version:game.schema,game,check:checksum(game)});
  }
  function unpack(text,validate){
    if(text.length>limit)throw Error('64KB 이하의 백업을 골라 주세요.');
    let data;
    try{data=JSON.parse(text)}catch{throw Error('파일을 읽을 수 없어요. JSON 백업을 골라 주세요.')}
    if(data?.format==='moonroutes'&&[1,2,3,4].includes(data.version))throw Error('이 파일은 이전 버전에서만 열 수 있어요. 현재 경기는 그대로예요.');
    if(data?.format!=='moonroutes'||data.version!==7)throw Error('달빛 항로 7.0~10.0에서 저장한 일반 경기 백업을 선택해 주세요.');
    if(!data.game||data.check!==checksum(data.game))throw Error('파일이 손상됐어요. 다른 백업을 골라 주세요.');
    try{
      return validate(data.game);
    }catch{throw Error('경기 데이터가 올바르지 않아요. 다른 백업을 골라 주세요.')}
  }
  return {key,classic,previous,v3,v1,limit,shared,marker,pack,unpack};
})();
if(typeof module!=='undefined')module.exports=Archive;
