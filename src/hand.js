import * as T from 'three'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'

// Positive inside. A soft union at the knuckles keeps the webs smooth while
// leaving space between the curled tips. The other hand mirrors this mesh.
function blend(a,b,k){
  const overlap=Math.max(k-Math.abs(a-b),0)
  return Math.max(a,b)+overlap*overlap/(4*k)
}
function finger(points){
  const pieces=points.slice(1).map(([x,y,z,r],i)=>{
    const [a,b,c,d]=points[i],u=x-a,v=y-b,w=z-c,inv=1/(u*u+v*v+w*w)
    return (px,py,pz)=>{
      const dx=px-a,dy=py-b,dz=pz-c
      const t=T.MathUtils.clamp((dx*u+dy*v+dz*w)*inv,0,1)
      return d+(r-d)*t-Math.sqrt((dx-t*u)**2+(dy-t*v)**2+(dz-t*w)**2)
    }
  })
  return (x,y,z)=>blend(pieces[0](x,y,z),pieces[1](x,y,z),.012)
}
let geometry
export function handGeometry(){
  if(geometry)return geometry
  const digits=[
    finger([[.008,.067,.037,.058],[-.095,.071,.120,.046],[-.169,.059,.126,.038]]),
    finger([[.005,-.007,.041,.061],[-.117,-.018,.124,.048],[-.195,-.025,.118,.041]]),
    finger([[.019,-.072,.033,.053],[-.089,-.107,.104,.044],[-.153,-.113,.096,.036]]),
    finger([[.007,.067,-.015,.067],[-.072,.129,.048,.051],[-.137,.151,.091,.04]])
  ]
  const n=48,r=.282,field=new MarchingCubes(n,new T.MeshStandardMaterial(),false,false,24000)
  field.isolation=0
  for(let i=0;i<field.field.length;i++){
    const x=(i%n*2/n-1)*r,y=(Math.floor(i/n)%n*2/n-1)*r,z=(Math.floor(i/n/n)*2/n-1)*r
    const palm=.119-Math.sqrt((x-.008)**2+(y*.86)**2+((z-.004)*1.12)**2)
    let tips=-1
    for(const digit of digits)tips=blend(tips,digit(x,y,z),.009)
    field.field[i]=blend(palm,tips,.048)
  }
  field.update()
  geometry=new T.BufferGeometry()
  for(const name of ['position','normal']){
    const data=field.geometry.attributes[name].array.slice(0,field.count*3)
    geometry.setAttribute(name,new T.BufferAttribute(data,3))
  }
  geometry.scale(r,r,r)
  field.geometry.dispose();field.material.dispose()
  return geometry
}
