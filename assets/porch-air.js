// Reuse the sewn edge and folds of the existing props. A compact clothesline
// has no morph target. Only upload its moving band while the player is near.
function flutter(T,prop,linen){
  const p=prop.geometry.attributes.position,stitches=[];
  let first=p.count,last=0;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(linen ? Math.abs(x)>1.77||2.66+.078*x*x-y<.102 : y<2.19||y>2.56||z<.83)continue;
    first=Math.min(i,first);last=i;
    stitches.push({i,x,y,z,give:linen?(2.66+.078*x*x-y)*.101:(2.56-y)*.219});
  }
  p.setUsage(T.DynamicDrawUsage);
  return (time,eye,gust)=>{
    if(!stitches.length||eye.distanceToSquared(prop.position)>27*27)return;
    for(const k of stitches){
      const flap=k.give*gust*(.58*Math.sin(time*2.1+k.x*1.7)+.35*Math.sin(time*3.36-k.x*.89));
      p.setXYZ(k.i,k.x,k.y+flap*.159,k.z+flap);
    }
    p.clearUpdateRanges();
    p.addUpdateRange(first*3,(last-first+1)*3);
    p.needsUpdate=true;
  };
}

// Feathered ribbons have a transparent edge and no texture or per-puff pool.
// Pack only visible plumes into one reusable, camera-facing strip batch.
export function vapour(T,parent,sources,compact){
  const rows=compact?9:14,count=sources.length*rows*3;
  const geometry=new T.BufferGeometry(),indices=[];
  const p=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const color=new T.BufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<count;i++){
    color.setXYZW(i,1,.951,.858,0);
    if(i%3!==2&&Math.floor(i/3)%rows<rows-1)indices.push(i,i+1,i+3,i+3,i+1,i+4);
  }
  geometry.setAttribute('position',p);geometry.setAttribute('color',color);geometry.setIndex(indices);
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false});
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);
  mesh.name='WarmAir';mesh.visible=false;mesh.frustumCulled=false;parent.add(mesh);
  function update(time,camera,gust,winter){
    let used=0;
    const eye=camera.position,axis=camera.matrixWorld.elements;
    for(const s of sources){
      const dx=eye.x-s.x,dz=eye.z-s.z,dy=eye.y-s.y;
      if(dx*dx+dy*dy+dz*dz>s.range*s.range||s.home&&!winter&&!s.home.occupied)continue;
      if(dx*axis[8]+dy*axis[9]+dz*axis[10]<-3)continue;
      const phase=s.phase-time*(s.home?1.35:2.53);
      for(let i=0;i<rows;i++){
        const v=i/(rows-1),wave=phase+v*7.9;
        const offset=s.width*(.17+.93*v)*Math.sin(wave);
        const x=s.x+s.drift*gust*v*v+axis[0]*offset,z=s.z+axis[2]*offset;
        const radius=s.width*(.41+v*1.11+.1*Math.cos(wave*2));
        const y=s.y+s.height*v;
        for(let j=-1;j<=1;j++,used++){
          p.setXYZ(used,x+j*radius*axis[0],y,z+j*radius*axis[2]);
          color.setW(used,j===0?s.alpha*Math.sin(Math.PI*v)*(.81+.19*Math.cos(wave)):0);
        }
      }
    }
    mesh.visible=used>0;
    if(!used)return;
    geometry.setDrawRange(0,(used/3-used/(3*rows))*12);
    p.needsUpdate=color.needsUpdate=true;
  }
  return {mesh,update,release(){geometry.dispose();material.dispose();}};
}

export function makePorchAir(T,{group,homes,compact,reduced}){
  if(reduced)return null;
  const bakery=group.getObjectByName('Alley_bakery'),laundry=group.getObjectByName('Alley_laundry');
  const hem=flutter(T,bakery,false),linen=laundry.morphTargetInfluences?null:flutter(T,laundry,true);
  const sources=[];
  for(const i of [-1,0,1]){
    const local=new T.Vector3(.012+i*.196,1.393,.325).applyMatrix4(bakery.matrix);
    sources.push({...local,phase:3.06*i,width:.067,alpha:.584,height:i?.652:.787,drift:.12,range:22});
  }
  for(const home of homes){
    if(!home.details.chimney)continue;
    const c=Math.cos(home.rot),s=Math.sin(home.rot);
    sources.push({home,x:home.x-1.35*c-.7*s,z:home.z+1.35*s-.7*c,y:3.2*(.94+.035*(home.index%3))+2.37,
      phase:home.index*2.41,width:.319,alpha:.423,height:2.94,drift:1.28,range:compact?32:53});
  }
  const steam=vapour(T,group,sources,compact);
  return {
    update(time,camera,raining,winter){
      const gust=(raining?1.32:1)+Math.sin(time*.71)*.237;
      hem(time,camera.position,gust);
      linen?.(time,camera.position,gust);
      steam.update(time,camera,gust,winter);
    },
    release:steam.release
  };
}
