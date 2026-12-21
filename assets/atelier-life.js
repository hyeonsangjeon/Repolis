const oak=0x9e4d29, walnut=0x592928, gold=0xeaae4e, china=0xffe8bb;
const counter=1.22, rim=counter+.44;

export function coffeeTable(kit,A){
  const {tube,oval,pool}=kit;
  const {x,z}=A.sideTable={x:1.47,z:-4.3,radius:1.02};
  // Turned walnut pedestal and an inlaid top beside the reading chair.
  pool(x,.035,z,1.03,.91,0x270d09,.68,-Math.PI/2);
  tube(x,.114,z,.33,.46,.171,walnut);
  tube(x,.21,z,.274,.29,.044,gold);
  tube(x,.65,z,.12,.147,.847,oak);
  for(const y of [.34,.91]){
    oval(x,y,z,.194,.139,.194,walnut);
    tube(x,y,z,.19,.19,.032,gold);
  }
  tube(x,1.065,z,.501,.228,.149,walnut);
  tube(x,1.134,z,.605,.601,.066,gold);
  tube(x,1.19,z,.614,.613,.06,oak);
  tube(x,counter,z,.553,.553,.011,walnut);
  tube(x,counter+.004,z,.524,.524,.01,0xc27640);
  // Porcelain saucer, flared cup, loop handle and a little milk-foam heart.
  pool(x,counter+.013,z+.034,.51,.473,0x491912,.63,-Math.PI/2);
  tube(x,counter+.049,z,.364,.273,.068,china);
  tube(x,counter+.084,z,.362,.356,.015,gold);
  tube(x,counter+.093,z,.331,.33,.008,0xfff5cf);
  tube(x,counter+.138,z,.139,.157,.081,0x297677);
  tube(x,counter+.28,z,.234,.148,.304,china);
  tube(x,counter+.364,z,.218,.209,.037,0x297677);
  tube(x,rim-.015,z,.241,.237,.034,gold);
  tube(x,rim+.005,z,.222,.222,.009,china);
  tube(x,rim+.012,z,.201,.201,.011,0x67311f);
  for(const sign of [-1,1])oval(x+sign*.036,rim+.019,z,.046,.006,.093,china,0,0,-sign*.57);
  oval(x-.24,rim-.159,z,.123,.032,.036,china,-.21);
  oval(x-.26,rim-.068,z,.106,.033,.035,china,.065);
  oval(x-.339,rim-.119,z,.033,.073,.034,china,-.1);
}

// Crossed, edge-faded ribbons keep the wisps visible from either side of
// the table. They share one small position buffer and have no sprite map.
function coffeeSteam(T,table,compact,install){
  const steps=compact?10:17, count=compact?2:3;
  const positions=new T.BufferAttribute(new Float32Array(count*(steps+1)*6*3),3);
  positions.setUsage(T.DynamicDrawUsage);
  const colors=[],indices=[];
  for(let i=0;i<count;i++)for(let j=0;j<=steps;j++){
    const u=j/steps,opacity=.47*Math.min(1,8*u)*(1-u)**1.21;
    for(let side=0;side<2;side++){
      const base=colors.length/4;
      for(let k=-1;k<=1;k++)colors.push(1,.92,.76,k?0:opacity);
      if(j<steps)for(let k=base;k<base+2;k++)indices.push(k,k+1,k+6,k+1,k+7,k+6);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.55,0),.92);
  const steam=install('AtelierCoffeeSteam',geometry,new T.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false
  }));
  steam.position.set(table.x,rim+.022,table.z);
  return seconds=>{
    let index=0;
    for(let i=0;i<count;i++)for(let j=0;j<=steps;j++){
      const u=j/steps,phase=u*8.9-seconds*2.83+i*2.5;
      const x=.087*(i-(count-1)/2)+(.021+.086*u)*Math.sin(phase)+u*.08;
      const z=(.034+.053*u)*Math.cos(phase*.83);
      const y=u*(i===1?1.14:.88),width=.028+.072*u;
      for(let k=-1;k<=1;k++)positions.setXYZ(index++,x+width*k,y,z);
      for(let k=-1;k<=1;k++)positions.setXYZ(index++,x,y,z+width*k);
    }
    positions.needsUpdate=true;
  };
}

// Keep rest coordinates only for the animated parts of the existing batches.
// A pendant and its bulb and halo share one pivot. Tied velvet also bows
// toward the room near its free edge.
function roomBreeze(T,ranges,swings){
  const spans=[];
  for(const [batch,{geometry}] of ranges.entries()){
    const position=geometry.attributes.position.setUsage(T.DynamicDrawUsage);
    for(const swing of swings){
      const first=swing.start[batch]*3,last=swing.end[batch]*3;
      if(first<last)spans.push({position,swing,first,rest:position.array.slice(first,last)});
    }
  }
  return seconds=>{
    for(const {geometry} of ranges)geometry.attributes.position.clearUpdateRanges();
    for(const {position,swing,first,rest} of spans){
      const {x,y,hem}=swing;
      const phase=seconds*(hem?1.1:.89)+x*.73;
      const angle=(hem?.047:.019)*(Math.sin(phase)+.22*Math.sin(phase*2.46));
      const c=Math.cos(angle),s=Math.sin(angle),lift=.027*(1+Math.sin(phase+.86));
      const dst=position.array;
      for(let i=0;i<rest.length;i+=3){
        const dx=rest[i]-x,dy=rest[i+1]-y;
        dst[first+i]=x+c*dx-s*dy;
        dst[first+i+1]=y+s*dx+c*dy;
        if(hem)dst[first+i+2]=rest[i+2]-lift*dy;
      }
      position.addUpdateRange(first,rest.length);
    }
    for(const {geometry} of ranges)geometry.attributes.position.needsUpdate=true;
  };
}

export function createAtelierLife(T,A,compact,swings,install){
  const steam=coffeeSteam(T,A.sideTable,compact,install);
  const breeze=roomBreeze(T,A.deskRanges,swings);
  const fps=compact?20:30;
  let previous=-1;
  function update(seconds,reduced){
    const frame=reduced?0:Math.floor(seconds*fps);
    if(frame===previous)return;
    previous=frame;
    const time=frame/fps;
    A.nappingCat.nap(time);
    steam(time);
    breeze(time);
  }
  update(0,true);
  return {update};
}
