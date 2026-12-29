import React,{useEffect,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {OrbitControls,Line,Html} from '@react-three/drei';
import {Vector3} from 'three';
import {nodes,edges,getNode} from './architecture-model.mjs';

function Packet({activeEdge,playing}){
 const mesh=useRef(),phase=useRef(0);
 const [from,to]=activeEdge;
 useEffect(()=>{phase.current=0},[from,to]);
 useFrame((_,delta)=>{if(!mesh.current||!from||!to)return;phase.current=playing?Math.min(1,phase.current+delta/1.1):1;const a=new Vector3(...getNode(from).position),b=new Vector3(...getNode(to).position);mesh.current.position.copy(a.lerp(b,phase.current));mesh.current.position.y=.24});
 return from&&to?<mesh ref={mesh} position={getNode(to).position}><sphereGeometry args={[.14,16,16]}/><meshBasicMaterial color="#fff4b0"/></mesh>:null;
}
function Service({node,active,selected,onSelect}){
 return <group position={node.position}>
  <mesh onClick={event=>{event.stopPropagation();onSelect(node.id)}} position={[0,.15,0]}>
   {node.id==='agent'?<octahedronGeometry args={[.63,0]}/>:node.id==='store'?<cylinderGeometry args={[.36,.36,.65,24]}/>:<boxGeometry args={[.72,.68,.72]}/>}
   <meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={active?.65:selected?.23:.04} roughness={.34} metalness={.2}/>
  </mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.24,0]}><ringGeometry args={[.53,.59,32]}/><meshBasicMaterial color={active?'#fff1a5':selected?'#c8aa7c':node.color} transparent opacity={active||selected?1:.45}/></mesh>
  <Html center position={[0,-.54,0]} style={{pointerEvents:'none'}}><span className={'scene-label '+(active?'active':'')}>{node.name}</span></Html>
 </group>;
}
export default function Scene3D({theme,active,selected,activeEdge,onSelect,playing}){
 const night=theme==='night';
 return <div className="scene-canvas" data-testid="architecture-canvas"><Canvas camera={{position:[6,6,8],fov:44}} dpr={[1,1.5]} gl={{antialias:true}} frameloop={playing?'always':'demand'} fallback={<p className="scene-message">WebGL unavailable. Select 2D to continue.</p>}>
    <color attach="background" args={[night?'#241713':'#eee5d6']}/>
    <ambientLight intensity={.85}/><directionalLight position={[3,7,5]} intensity={1.4}/>
    <gridHelper args={[14,28,night?'#725442':'#a28e76',night?'#3c2d27':'#d8c9b5']} position={[0,-.3,0]}/>
    {edges.map(([a,b])=><Line key={a+b} points={[getNode(a).position,getNode(b).position]} color={activeEdge.includes(a)&&activeEdge.includes(b)?'#e7aa4c':night?'#876c59':'#9d8871'} lineWidth={activeEdge.includes(a)&&activeEdge.includes(b)?4:1.5}/>)}
    {nodes.map(n=><Service key={n.id} node={n} active={active===n.id} selected={selected===n.id} onSelect={onSelect}/>)}
    <Packet activeEdge={activeEdge} playing={playing}/><OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={16} maxPolarAngle={Math.PI/2.15}/>
 </Canvas></div>;
}
