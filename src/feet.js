import * as T from 'three'
import {group,mesh} from './shapes'

// A single continuous surface per leg. Each cross-section runs from the heel
// to the front of the web. The last rings share a plane for ground contact.
// height, half-width, heel, toe, outward offset, tint, toe definition
const rings=[
  [1.23,.386,-.392,.358,-.146,0xc0881b],
  [.906,.342,-.35,.31,-.11,0xd59711],
  [.64,.273,-.278,.249,-.065,0xffbf1f],
  [.386,.183,-.185,.179,-.018,0xffc024],
  [.272,.146,-.142,.148,-.003,0xf6b31e],
  [.184,.127,-.123,.142,0,0xce9021],
  [.139,.132,-.137,.178,.001,0xb88436],
  [.094,.155,-.159,.247,.005,0xa57338],
  [.045,.194,-.192,.389,.012,0x946935,.08],
  [.004,.232,-.207,.558,.012,0x8e683a,.4],
  [-.041,.267,-.211,.762,.009,0x907045,.88],
  [-.076,.274,-.21,.819,.005,0x87673c,1],
  [-.109,.268,-.197,.817,.004,0x7d5d35,1],
  [-.139,.247,-.175,.78,.002,0x674622,.94],
  [-.146,.212,-.135,.692,0,0x593e26,.45],
  [-.146,0,.21,.21,0,0x593e26]
]
export function makeFoot(parent,side){
  const pivot=group(parent,side*.71,0,.026)
  pivot.rotation.y=side*.895
  pivot.userData.foot=side
  const toeColor=new T.Color(0x432e21)
  const n=128,pos=[],col=[],idx=[]
  rings.forEach(([y,w,heel,toe,shift,c,tips=0],i)=>{
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,u=Math.sin(a),v=Math.cos(a)
      const split=Math.exp(-(((Math.abs(u)-.36)/.102)**2))*tips*Math.max(0,v)
      const z=heel+(toe-heel)*(.5+.5*v)-.181*split
      const b=new T.Color(c).lerp(toeColor,T.MathUtils.smoothstep(z,.275,.773))
      b.multiplyScalar(1-.44*split)
      col.push(...b.toArray())
      pos.push(u*w+side*shift*.56,y,z+shift*.77)
      if(i){
        const k=i*n+j,next=i*n+(j+1)%n
        idx.push(k-n,k,next,next,next-n,k-n)
      }
    }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx);g.computeVertexNormals()
  mesh(pivot,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.78}))
  return pivot
}
