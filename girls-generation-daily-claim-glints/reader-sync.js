const profileKey='reader-profile-v1';
const pendingKey='reader-pending-v1';
const profileFields=['name','avatar','bio','birthday','sign','pronouns','favorites'];
const progress=['harbor','summer','silence-diary-v1','read-harbor','read-summer','read-silence',
  'lastRead','diary-choice-1','diary-choice-4'];
const keys=[...profileFields,...progress];

function object(raw){
  try{
    const obj=JSON.parse(raw);
    if(obj && typeof obj==='object' && !Array.isArray(obj))return obj;
  }catch{}
  return {};
}

// Local writes stay immediate. Keep only pending field names alongside this account's save.
export function createReaderSync({saved,write,request,refresh,status}){
  const unsent=object(saved(pendingKey));
  const pending=new Set(keys.filter(k=>unsent[k]));
  let ready=false, loaded=false, running=false, timer, failures=0;
  const snapshot=()=>{
    const profile=object(saved(profileKey));
    return Object.fromEntries(keys.map(k=>[k,profileFields.includes(k)?profile[k]:saved(k)])
      .filter(([,v])=>v!=null));
  };
  const persist=()=>write(pendingKey,JSON.stringify(Object.fromEntries([...pending].map(k=>[k,true]))));
  function schedule(delay){
    clearTimeout(timer);
    if(ready&&!running)timer=setTimeout(flush,delay);
  }
  function changed(key,previous){
    if(key===profileKey){
      const before=object(previous),after=object(saved(key));
      for(const k of profileFields){
        if(after[k]!=null&&JSON.stringify(before[k])!==JSON.stringify(after[k]))pending.add(k);
      }
    }else if(progress.includes(key))pending.add(key);
    else return;
    persist();
    status('На устройстве');
    schedule(350);
  }
  function merge(remote,first){
    const local=snapshot();
    const profile=object(saved(profileKey));
    let profileChanged=false,updated=false;
    for(const k of keys){
      const v=remote[k];
      if(first&&local[k]!=null&&(v==null||k.startsWith('read-')&&Number(local[k])>Number(v)))pending.add(k);
      if(v==null||JSON.stringify(v)===JSON.stringify(local[k]))continue;
      if(pending.has(k)&&!(k.startsWith('read-')&&Number(v)>Number(local[k])))continue;
      if(profileFields.includes(k)){profile[k]=v;profileChanged=true}
      else write(k,v);
      updated=true;
    }
    if(profileChanged)write(profileKey,JSON.stringify(profile));
    persist();
    return updated;
  }
  async function flush(){
    clearTimeout(timer);
    if(!ready||running||(loaded&&!pending.size))return;
    running=true;
    try{
      if(!loaded){
        const {state,friends}=await request({action:'load'});
        merge(state,true);
        loaded=true;
        refresh(friends);
      }
      if(pending.size){
        const local=snapshot();
        const patch=Object.fromEntries([...pending].map(k=>[k,local[k]]));
        const {state}=await request({action:'save',patch});
        const latest=snapshot();
        for(const k of Object.keys(patch)){
          if(JSON.stringify(latest[k])===JSON.stringify(patch[k]))pending.delete(k);
        }
        if(merge(state,false))refresh();
      }
      failures=0;
      status(pending.size?'На устройстве':'Сохранено в облаке');
    }catch{
      failures++;
      status('На устройстве');
    }finally{
      running=false;
      if((!loaded||pending.size)&&failures<5)schedule(failures?2000*2**failures:350);
    }
  }
  return {changed,flush,start(){ready=true;return flush()}};
}
