import {yearShot} from './year-sky.js?v=1';

// A seekable camera track. Rewinding, skipping and tab suspension never move
// the town clock, accrue stamps, or advance the private letter.
export function yearTrack(summary,selection){
  const shots=[];
  let end=0;
  function shot(mode,length,row=null){
    shots.push({mode,row,start:end,end:end+=length});
  }
  if(selection==='all')for(const row of summary.stops)shot('home',5,row);
  if(selection==='all'||selection==='tree')shot('tree',12);
  if(selection==='all'||selection==='lanterns')shot('lanterns',30);
  if(selection==='all'||selection==='dawn')shot('dawn',16);
  return shots;
}

export function yearReel({summary,selection,ko,tree,sky,reduced,resolve,cut,label,photo,finish}){
  const shots=yearTrack(summary,selection),out={eye:[],look:[]};
  const midnight=Date.UTC(summary.year+1,0,1,-9);
  let current=null,lastTitle='',captured=false,ready=false,done=false;
  function titles(title,hint=''){
    const key=title+'|'+hint;
    if(key!==lastTitle){lastTitle=key;label(title,hint);}
  }
  const line=ko?'작은 기여 하나하나가 이 마을을 조금 더 환하게 만들었습니다.':
    'Every little contribution made this town a little brighter.';
  const next=summary.year+1;
  return {
    annual:true,caption:String(summary.year),fireworksMs:null,
    frame(seconds,camera,focus){
      const shot=shots.find(s=>seconds<s.end);
      if(!shot||done)return false;
      const {row,mode,start,end}=shot;
      const t=seconds-start,p=t/(end-start),motion=reduced?.64:p;
      if(current!==shot){
        current=shot;ready=captured=false;
        sky.stop();cut(mode);
      }
      this.fireworksMs=mode==='lanterns'?midnight-10000+Math.floor(t*1000):null;
      if(row){
        const r=resolve(row.repo);
        if(!r?._group)return false;
        const h=r._cameraHeight||8,dist=Math.max(10,h*1.44,(r._lodSpec?.w||5)*2.16/Math.min(camera.aspect,1));
        const a=.42-.62*motion;
        r._group.localToWorld(camera.position.set(Math.sin(a)*dist,h*(.95-.5*motion)+1,Math.cos(a)*dist));
        r._group.localToWorld(focus.set(0,h*.51,0));
        camera.lookAt(focus);
        titles(row.repo,row.day.replaceAll('-',' · ')+'   ✦   '+(row===summary.house?
          (ko?'별은 없어도 복제 기록이 남은 집':'No stars yet · clone activity recorded'):
          (ko?'마을에 새 집이 생긴 날':'A house joined the town')));
      }else{
        yearShot(mode,motion,tree,camera.aspect<1,out);
        camera.position.fromArray(out.eye);focus.fromArray(out.look);camera.lookAt(focus);
        sky.update({mode,progress:p,count:summary.count});
        if(mode==='tree'){
          const stop=summary.stops[Math.floor(p*summary.stops.length)];
          titles(ko?summary.year+'년의 나뭇잎 '+summary.count+'장':summary.count+' leaves of '+summary.year,
            stop?stop.day+'   ✦   '+stop.repo:'');
        }else if(mode==='lanterns'){
          if(t<10)titles('✦  '+Math.ceil(10-t)+'  ✦',ko?'우리의 등불을 하늘로':'Lift our lanterns together');
          else if(t<22)titles(ko?next+'년, 새해 복 많이 받아요!':'Happy New Year, '+next+'!');
          else titles(line);
        }else titles(ko?next+'년의 첫 햇살':'First light of '+next,ko?'우리, 올해도 같이 걸어요.':'Let’s walk together again.');
        ready=!captured&&p>=({tree:.64,lanterns:.705,dawn:.67})[mode];
      }
      return true;
    },
    photo(canvas){
      if(ready&&!done){
        ready=false;captured=true;photo(current.mode,canvas);
      }
    },
    dispose(){
      if(done)return;
      done=true;sky.dispose();finish();
    }
  };
}
