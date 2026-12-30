// Immutable Blender parts. Small moving features share the same pivot and
// draw call as their parent. Keep the open eyes at the end for blinking.
import {townGeometry} from './town-art.js?v=1';

export function animalParts(prefix,names){
  const pieces=names.map(name=>townGeometry('A_'+prefix+name));
  return pieces.every(Boolean)?pieces:null;
}

export function together(T,a,b){
  const result=new T.BufferGeometry();
  for(const key of ['position','normal','color']){
    const first=a.getAttribute(key),last=b.getAttribute(key);
    const data=new first.array.constructor(first.array.length+last.array.length);
    data.set(first.array);
    data.set(last.array,first.array.length);
    result.setAttribute(key,new T.BufferAttribute(data,first.itemSize,first.normalized));
  }
  const count=a.getAttribute('position').count;
  const data=new Uint16Array(a.index.count+b.index.count);
  data.set(a.index.array);
  for(let i=0;i<b.index.count;i++)data[a.index.count+i]=b.index.array[i]+count;
  result.setIndex(new T.BufferAttribute(data,1));
  return result;
}
