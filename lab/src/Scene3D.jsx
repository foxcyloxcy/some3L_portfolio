import React,{useRef,useEffect} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Line,Html} from '@react-three/drei';
import {Vector3} from 'three';
import {getNode,edgeKey} from './workflow-model.mjs';

function Shape({role}){
 if(role==='ai')return <octahedronGeometry args={[.63,0]}/>;
 if(role==='data')return <cylinderGeometry args={[.36,.36,.65,24]}/>;
 if(role==='document')return <boxGeometry args={[.72,.23,.8]}/>;
 if(role==='review')return <cylinderGeometry args={[.41,.41,.65,6]}/>;
 return <boxGeometry args={[.72,.68,.72]}/>;
}
function Service({node,active,selected,warning,onSelect}){
 return <group position={node.position}>
  <mesh position={[0,.15,0]} onClick={e=>{e.stopPropagation();onSelect(node.id)}}>
   <Shape role={node.role}/><meshStandardMaterial color={node.color} emissive={warning?'#e87136':node.color} emissiveIntensity={active?.65:selected?.23:.04} roughness={.34} metalness={.2}/>
  </mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.24,0]}><ringGeometry args={[.53,.59,32]}/><meshBasicMaterial color={active?(warning?'#ff8656':'#fff1a5'):selected?'#c8aa7c':node.color} transparent opacity={active||selected?1:.45}/></mesh>
  <Html center position={[0,-.54,0]} style={{pointerEvents:'none'}}><span className={'scene-label '+(active?'active ':'')+(warning?'warning':'')}><span className="scene-label-text">{node.short}</span><span className="scene-label-short">{node.short}</span></span></Html>
 </group>;
}
function Packet({workflow,from,to,playing,warning}){
 const mesh=useRef(),phase=useRef(0);
 useFrame((_,delta)=>{if(!mesh.current)return;phase.current=playing?Math.min(1,phase.current+delta/1.1):1;const a=new Vector3(...getNode(workflow,from).position),b=new Vector3(...getNode(workflow,to).position);mesh.current.position.copy(a.lerp(b,phase.current));mesh.current.position.y=.24});
 return <mesh ref={mesh} position={getNode(workflow,playing?from:to).position}><sphereGeometry args={[.15,16,16]}/><meshBasicMaterial color={warning?'#ff8052':'#fff4b0'}/></mesh>;
}
function CameraFit({workflow}){
 const {camera,size}=useThree();
 useEffect(()=>{const aspect=size.width/size.height;const xs=workflow.nodes.map(n=>n.position[0]);const span=Math.max(...xs)-Math.min(...xs);const scale=Math.max(1,span/6.4)*(aspect<1.2?1.06:aspect<1.6?.90:.76);const angle=workflow.id==='telephony'&&aspect>=1.2?[6,6,8]:[2.8,7,9];camera.position.set(...angle.map(v=>v*scale));camera.lookAt(0,0,0);camera.updateProjectionMatrix()},[camera,size.width,size.height,workflow]);
 return null;
}
export default function Scene3D({workflow,theme,active,selected,activeEdge,visitedEdges,onSelect,playing,warning,packetKey,fallback}){
 const night=theme==='night';const [from,to]=activeEdge;const current=from&&edgeKey(from,to);
 return <div className="scene-canvas" data-testid="architecture-canvas"><Canvas camera={{position:[6,6,8],fov:44}} dpr={[1,1.5]} gl={{antialias:true}} frameloop={playing?'always':'demand'} fallback={fallback}>
  <color attach="background" args={[night?'#241713':'#eee5d6']}/><ambientLight intensity={.85}/><directionalLight position={[3,7,5]} intensity={1.4}/>
  <CameraFit workflow={workflow}/>
  <gridHelper args={[14,28,night?'#725442':'#a28e76',night?'#3c2d27':'#d8c9b5']} position={[0,-.3,0]}/>
  {workflow.edges.map(([a,b])=>{const key=edgeKey(a,b);return <Line key={key} points={[getNode(workflow,a).position,getNode(workflow,b).position]} color={key===current?(warning?'#e77d48':'#e7aa4c'):visitedEdges.includes(key)?'#55a889':night?'#96765e':'#85705a'} lineWidth={key===current?5:visitedEdges.includes(key)?3:2}/>})}
  {workflow.nodes.map(n=><Service key={n.id} node={n} active={active===n.id} selected={selected===n.id} warning={active===n.id&&warning} onSelect={onSelect}/>)}
  {from&&to&&<Packet key={packetKey} workflow={workflow} from={from} to={to} playing={playing} warning={warning}/>}
  <OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={25} maxPolarAngle={Math.PI/2.15}/>
 </Canvas></div>;
}
