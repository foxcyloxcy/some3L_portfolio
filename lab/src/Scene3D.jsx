import React,{useEffect,useRef,useMemo} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Line,Html} from '@react-three/drei';
import {Vector3} from 'three';
import {layoutSteps} from './workflow-model.mjs';

function Shape({role}){
 if(role==='ai')return <octahedronGeometry args={[.74,0]}/>;
 if(role==='data')return <cylinderGeometry args={[.49,.49,.87,32]}/>;
 if(role==='person')return <sphereGeometry args={[.52,24,20]}/>;
 if(role==='document')return <boxGeometry args={[.9,.20,1.12]}/>;
 if(role==='output')return <icosahedronGeometry args={[.66,0]}/>;
 if(role==='review')return <cylinderGeometry args={[.55,.55,.72,6]}/>;
 return <boxGeometry args={[.94,.82,.94]}/>;
}
function StepNode({node,index,active,visited,onSelect,night}){
 return <group position={node.position}>
  <mesh position={[0,-.12,0]}><cylinderGeometry args={[.78,.91,.22,40]}/><meshStandardMaterial color={night?'#4c352b':'#b8a48d'} roughness={.66}/></mesh>
  <mesh position={[0,.04,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.63,.76,48]}/><meshBasicMaterial color={active?'#ffbb4a':visited?'#46af87':node.color} transparent opacity={active?1:visited?.8:.28}/></mesh>
  <mesh position={[0,.56,0]} onClick={event=>{event.stopPropagation();onSelect(index)}} onPointerOver={event=>{event.stopPropagation();document.body.style.cursor='pointer'}} onPointerOut={()=>{document.body.style.cursor=''}}>
   <Shape role={node.role}/><meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={active?.56:visited?.14:.04} roughness={.32} metalness={.16}/>
  </mesh>
  <Html center position={[0,1.29,0]} style={{pointerEvents:'none'}}><div className={'scene-label '+(active?'active':'')}><span className="scene-label-number">{index+1}</span><span className="scene-label-text">{node.name}</span></div></Html>
 </group>;
}
function Transfer({nodes,index,playing}){
 const mesh=useRef(),progress=useRef(0);
 useEffect(()=>{progress.current=playing?0:1},[index,playing]);
 useFrame((_,delta)=>{
  if(!mesh.current||index<1)return;
  progress.current=playing?Math.min(1,progress.current+delta/1.25):1;
  const a=new Vector3(...nodes[index-1].position),b=new Vector3(...nodes[index].position);
  mesh.current.position.copy(a.lerp(b,progress.current));
  mesh.current.position.y=.07+Math.sin(progress.current*Math.PI)*.2;
 });
 if(index<1)return null;
 return <mesh ref={mesh} position={[nodes[index].position[0],.07,nodes[index].position[2]]}><sphereGeometry args={[.15,20,16]}/><meshBasicMaterial color="#ffc653"/></mesh>;
}
function CameraFit(){
 const {camera,size}=useThree();
 useEffect(()=>{const aspect=size.width/size.height;const distance=aspect<1.25?1.39:aspect<1.65?1.15:1;camera.position.set(3.9*distance,6.4*distance,9*distance);camera.lookAt(0,0,0);camera.updateProjectionMatrix()},[camera,size.width,size.height]);
 return null;
}
export default function Scene3D({workflow,theme,index,playing,onSelect,fallback}){
 const nodes=useMemo(()=>layoutSteps(workflow.steps),[workflow]);
 const night=theme==='night';
 useEffect(()=>()=>{document.body.style.cursor=''},[]);
 return <div className="scene-canvas" data-testid="workflow-canvas">
  <Canvas camera={{position:[3.9,6.4,9],fov:43}} dpr={[1,1.5]} gl={{antialias:true}} frameloop={playing?'always':'demand'} fallback={fallback}>
   <color attach="background" args={[night?'#231915':'#eae1d3']}/><ambientLight intensity={1.1}/><directionalLight position={[3,7,5]} intensity={1.3}/>
   <CameraFit/>
   <gridHelper args={[13,26,night?'#775a47':'#aa947a',night?'#3d2d24':'#d0c2ad']} position={[0,-.26,0]}/>
   {nodes.slice(1).map((node,i)=><Line key={i} points={[nodes[i].position,node.position].map(([x,_,z])=>[x,.14,z])} color={i===index-1?'#f1a733':i<index-1?'#55a889':night?'#b69779':'#8b775f'} lineWidth={i===index-1?5:i<index?3.6:2.5}/>)}
   {nodes.map((node,i)=><StepNode key={node.id} node={node} index={i} active={i===index} visited={i<index} onSelect={onSelect} night={night}/>)}
   <Transfer nodes={nodes} index={index} playing={playing}/><OrbitControls makeDefault enablePan={false} minDistance={5.5} maxDistance={23} maxPolarAngle={Math.PI/2.15}/>
  </Canvas>
 </div>;
}
