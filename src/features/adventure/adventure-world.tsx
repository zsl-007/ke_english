"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import Link from "next/link";
import { COMPANIONS } from "@/content/companions";
import { ADVENTURE_CAMPAIGN_ORDER_ID, ADVENTURE_CAMPAIGN_REWARD, ADVENTURE_QUESTS, getAdventureCampaignStatus, INVITATION_HUNT_ID, INVITATION_HUNT_REWARD, INVITATION_ITEMS, getInvitationHuntStatus, isAdventureAnswerCorrect, type AdventureQuest } from "@/game/adventure";
import { awardActivityReward, getProgressSnapshot, getServerProgressSnapshot, purchasePet, recordAttempt, saveProgress, subscribeProgress } from "@/game/progress";
import { equipDecoration, getEquippedDecorationSnapshot, getOwnedDecorationIds, getServerEquippedDecorationSnapshot, MARKET_DECORATIONS, subscribeEquippedDecoration } from "@/game/decorations";

const NPCS = [
  { id:"pip", name:"Pip", emoji:"🦜", color:0x28a77a, x:-8, z:-5, quest:ADVENTURE_QUESTS[0] },
  { id:"rex", name:"Rex", emoji:"🦕", color:0x78a65d, x:8, z:-8, quest:ADVENTURE_QUESTS[1] },
  { id:"mimi", name:"Mimi", emoji:"🐰", color:0xe6a6b2, x:2, z:10, quest:ADVENTURE_QUESTS[2] },
];
let invitationCacheRaw: string | null | undefined;
let invitationCache: string[] = [];
const EMPTY_INVITATIONS: string[] = [];
function getInvitationCollectionSnapshot() {
  let raw: string | null;
  try { raw = window.localStorage.getItem("ke-english.invitation-hunt.v1"); } catch { return invitationCache; }
  if (raw !== invitationCacheRaw) {
    invitationCacheRaw = raw;
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      invitationCache = Array.isArray(parsed) ? [...new Set(parsed.filter((id): id is string => typeof id === "string" && INVITATION_ITEMS.some((item) => item.id === id)))] : [];
    } catch { invitationCache = []; }
  }
  return invitationCache;
}
function subscribeInvitationCollection(callback: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === "ke-english.invitation-hunt.v1" || event.key === null) callback(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener("ke-english-invitation-collection", callback);
  return () => { window.removeEventListener("storage", onStorage); window.removeEventListener("ke-english-invitation-collection", callback); };
}
function saveInvitationCollection(ids: string[]) {
  invitationCache = ids;
  try { window.localStorage.setItem("ke-english.invitation-hunt.v1", JSON.stringify(ids)); invitationCacheRaw = JSON.stringify(ids); } catch { invitationCacheRaw = undefined; }
  window.dispatchEvent(new Event("ke-english-invitation-collection"));
}
const LOCATIONS = [
  { id:"fruit-shop", name:"水果镇", emoji:"🍎", path:"/fruit-shop", x:-14, z:-8, color:0xf1bd76 },
  { id:"dino-valley", name:"恐龙山谷", emoji:"🦕", path:"/dino-valley", x:14, z:-9, color:0xd98f82 },
  { id:"block-workshop", name:"方块工坊", emoji:"🧱", path:"/block-workshop", x:13, z:18, color:0x92b7d7 },
  { id:"parrot-post", name:"鹦鹉邮局", emoji:"🦜", path:"/parrot-post", x:-13, z:18, color:0xe9d98e },
];
function labelSprite(text:string) {
  const c=document.createElement("canvas"); c.width=384; c.height=96;
  const ctx=c.getContext("2d");
  if(ctx){ctx.fillStyle="#fff";ctx.beginPath();ctx.roundRect(4,4,376,88,24);ctx.fill();ctx.fillStyle="#365c43";ctx.font="bold 42px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,192,48);}
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  sprite.scale.set(3.5,.88,1); return sprite;
}
function tree(scene:THREE.Scene,x:number,z:number,s=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.23*s,1.1*s,8),new THREE.MeshStandardMaterial({color:0x93643e}));
  trunk.position.set(x,.55*s,z);trunk.castShadow=true;scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(.9*s,12,10),new THREE.MeshStandardMaterial({color:0x55a66a}));
  crown.position.set(x,1.5*s,z);crown.castShadow=true;scene.add(crown);
}
function portalMesh(spec:typeof LOCATIONS[number]){const g=new THREE.Group();g.position.set(spec.x,.2,spec.z);const pad=new THREE.Mesh(new THREE.CircleGeometry(1.35,32),new THREE.MeshStandardMaterial({color:spec.color,roughness:.8}));pad.rotation.x=-Math.PI/2;pad.position.y=.02;g.add(pad);const ring=new THREE.Mesh(new THREE.TorusGeometry(.9,.13,10,28),new THREE.MeshStandardMaterial({color:0xffe9a8,emissive:0x5d4311}));ring.position.y=1.35;ring.castShadow=true;g.add(ring);const inner=new THREE.Mesh(new THREE.CircleGeometry(.76,28),new THREE.MeshBasicMaterial({color:spec.color,transparent:true,opacity:.28,side:THREE.DoubleSide}));inner.position.set(0,1.35,0);g.add(inner);const label=labelSprite(spec.name);label.position.y=2.65;g.add(label);g.userData.locationId=spec.id;return g;}
function marketDecorationMesh(id:string){
  const group=new THREE.Group();
  group.position.set(-14,.2,-8);
  const material=(color:number,roughness=.72)=>new THREE.MeshStandardMaterial({color,roughness});
  const addBox=(w:number,h:number,d:number,color:number,x:number,y:number,z:number)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  };
  if(id==="market_awning_sunrise"){
    for(const x of [-1.05,1.05])for(const z of [-.55,.55])addBox(.12,1.8,.12,0x8b6242,x,1,z);
    addBox(2.5,.18,1.55,0xffc66d,0,1.95,0);
    for(let x=-.9;x<=.91;x+=.6)addBox(.28,.2,1.58,0xfff0c2,x,2.05,0);
    addBox(2.7,.12,.12,0x8b6242,0,1.82,.78);
  }else if(id==="market_lantern_summer"){
    for(const x of [-.85,0,.85]){
      const lantern=new THREE.Mesh(new THREE.SphereGeometry(.32,12,10),material(0xffbd55,.45));lantern.position.set(x,1.45,0);group.add(lantern);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(.38,.22,8),material(0x9c5b43));cap.position.set(x,1.8,0);group.add(cap);
      const glow=new THREE.PointLight(0xffc66d,.45,3);glow.position.set(x,1.4,0);group.add(glow);
    }
    addBox(2.3,.1,.12,0x8b6242,0,2.05,0);
  }else if(id==="market_delivery_basket"){
    const basket=new THREE.Mesh(new THREE.CylinderGeometry(.62,.48,.7,16,1,true),material(0xb9824e));basket.position.y=.58;group.add(basket);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.57,.08,8,20),material(0x754b2c));rim.rotation.x=Math.PI/2;rim.position.y=.95;group.add(rim);
    const handle=new THREE.Mesh(new THREE.TorusGeometry(.42,.07,8,20,Math.PI),material(0x754b2c));handle.position.y=1.05;group.add(handle);
    for(const [x,color] of [[-.25,0xe65d4d],[0,0xf1bd45],[.25,0x62a86d]] as number[][]){const fruit=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),material(color));fruit.position.set(x,.98,.02);group.add(fruit);}
  }else if(id==="market_festival_banner"){
    addBox(.1,2.5,.1,0x8b6242,-1.05,1.35,0);addBox(.1,2.5,.1,0x8b6242,1.05,1.35,0);
    addBox(2.25,.9,.08,0xf3a65a,0,2.05,0);
    for(let x=-.72;x<=.73;x+=.48)addBox(.1,.62,.1,0xffe9ae,x,2.05,.07);
    addBox(.22,.32,.1,0xd96c57,0,1.35,0);
  }
  group.visible=false;
  group.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=true;object.receiveShadow=true;}});
  return group;
}
function npcMesh(spec:typeof NPCS[number]){
  const g=new THREE.Group();g.position.set(spec.x,.2,spec.z);
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.65,4,8),new THREE.MeshStandardMaterial({color:spec.color}));
  body.position.y=.85;body.castShadow=true;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.52,14,12),new THREE.MeshStandardMaterial({color:0xf2c99f}));
  head.position.y=1.8;head.castShadow=true;g.add(head);
  const marker=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshStandardMaterial({color:0xffd45e,emissive:0x6b4800}));
  marker.position.y=2.55;g.add(marker);
  const label=labelSprite(spec.name);label.position.y=3.15;g.add(label);g.userData.npcId=spec.id;return g;
}
export function AdventureWorld(){
  const [isReady,setIsReady]=useState(false);
  useEffect(()=>setIsReady(true),[]);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const keys=useRef(new Set<string>());
  const joystick=useRef({x:0,y:0});
  const nearbyRef=useRef<string|null>(null);
  const nearbyLocationRef=useRef<string|null>(null);
  const nearbyInvitationRef=useRef<string|null>(null);
  const targetRef=useRef<THREE.Vector3|null>(null);
  const questOpenRef=useRef(false);
  const [nearby,setNearby]=useState<string|null>(null);
  const [nearbyLocation,setNearbyLocation]=useState<string|null>(null);
  const [nearbyInvitation,setNearbyInvitation]=useState<string|null>(null);
  const collectedInvitations=useSyncExternalStore(subscribeInvitationCollection,getInvitationCollectionSnapshot,()=>EMPTY_INVITATIONS);
  const collectedInvitationsRef=useRef<string[]>([]);
  const [showInvitationClues,setShowInvitationClues]=useState(false);
  const [quest,setQuest]=useState<AdventureQuest|null>(null);
  const [feedback,setFeedback]=useState("");
  const [attempts,setAttempts]=useState(0);
  const [hint,setHint]=useState(false);
  const [showEnglish,setShowEnglish]=useState(false);
  const [petId,setPetId]=useState(()=>{try{return localStorage.getItem("ke-english.following-pet.v1")??"";}catch{return "";}});
  const [activeLocation,setActiveLocation]=useState<(typeof LOCATIONS)[number]|null>(null);
  const [gamePanel,setGamePanel]=useState<"companions"|"quests"|"decorations"|"places"|null>(null);
  const [panelNotice,setPanelNotice]=useState("");
  const [sceneError,setSceneError]=useState("");
  const progress=useSyncExternalStore(subscribeProgress,getProgressSnapshot,getServerProgressSnapshot);
  const equippedDecorationId=useSyncExternalStore(subscribeEquippedDecoration,getEquippedDecorationSnapshot,getServerEquippedDecorationSnapshot);
  useEffect(()=>{questOpenRef.current=Boolean(quest);},[quest]);
  useEffect(()=>{try{if(petId)localStorage.setItem("ke-english.following-pet.v1",petId);else localStorage.removeItem("ke-english.following-pet.v1");}catch{/* Storage can be unavailable. */}},[petId]);
  useEffect(()=>{collectedInvitationsRef.current=getInvitationCollectionSnapshot();},[]);
  useEffect(()=>{const listener=(event:Event)=>{const id=(event as CustomEvent<string>).detail;if(!INVITATION_ITEMS.some(item=>item.id===id))return;const current=collectedInvitationsRef.current;if(current.includes(id))return;const next=[...current,id];collectedInvitationsRef.current=next;saveInvitationCollection(next);};window.addEventListener("ke-adventure-collect",listener);return()=>window.removeEventListener("ke-adventure-collect",listener);},[]);
  useEffect(()=>()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();},[]);

  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    const onContextLost=(event:Event)=>{event.preventDefault();console.error("[Adventure 3D] WebGL context lost.");setSceneError("3D 图形上下文意外丢失，请刷新页面重试；如果反复出现，请把控制台错误发给我们。");};
    const onContextRestored=()=>{console.info("[Adventure 3D] WebGL context restored; refresh to rebuild the island scene.");setSceneError("3D 图形上下文已恢复，请刷新页面重新进入冒险岛。");};
    canvas.addEventListener("webglcontextlost",onContextLost,false);
    canvas.addEventListener("webglcontextrestored",onContextRestored,false);
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true});}
    catch(error){
      console.error("[Adventure 3D] WebGLRenderer initialization failed:",error);
      const detail=error instanceof Error?error.message:String(error);
      queueMicrotask(()=>setSceneError(`3D 初始化失败：${detail}。请打开浏览器控制台查看完整错误。`));
      return()=>{canvas.removeEventListener("webglcontextlost",onContextLost);canvas.removeEventListener("webglcontextrestored",onContextRestored);};
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.shadowMap.enabled=true;
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0x9bd5ee);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bd5ee);scene.fog=new THREE.Fog(0x9bd5ee,36,80);
    const camera=new THREE.PerspectiveCamera(48,1,.1,120);camera.position.set(0,11,16);
    scene.add(new THREE.HemisphereLight(0xeaf8ff,0x708456,2));
    const sun=new THREE.DirectionalLight(0xfff2d1,2.4);sun.position.set(-10,20,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
    const water=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0x58b9d0,roughness:.9}));water.rotation.x=-Math.PI/2;water.position.y=-.5;scene.add(water);
    const island=new THREE.Mesh(new THREE.CylinderGeometry(31,34,2.2,64),new THREE.MeshStandardMaterial({color:0x83b96d}));island.position.y=-.95;island.receiveShadow=true;scene.add(island);
    const grass=new THREE.Mesh(new THREE.CircleGeometry(30.8,64),new THREE.MeshStandardMaterial({color:0x9acb78}));grass.rotation.x=-Math.PI/2;grass.position.y=.17;grass.receiveShadow=true;scene.add(grass);
    const plaza=new THREE.Mesh(new THREE.CircleGeometry(6,48),new THREE.MeshStandardMaterial({color:0xe4d2a8}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.19;scene.add(plaza);
    for(const [x,z,s] of [[-22,-17,1.2],[-21,1,1.1],[-18,20,1.3],[-4,-22,.9],[5,-21,1.1],[22,-3,1.2],[21,20,1.3],[1,22,.9],[-2,10,.7],[10,3,.8]] as number[][])tree(scene,x,z,s);
    const houses=[[-14,-12,0xf1bd76],[14,-13,0xd98f82],[13,14,0x92b7d7],[-13,13,0xe9d98e]] as number[][];
    for(const [x,z,color] of houses){const b=new THREE.Mesh(new THREE.BoxGeometry(3.5,2.4,2.8),new THREE.MeshStandardMaterial({color}));b.position.set(x,1.2,z);b.castShadow=true;scene.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(2.3,1.4,4),new THREE.MeshStandardMaterial({color:0x9d6249}));r.rotation.y=Math.PI/4;r.position.set(x,3,z);r.castShadow=true;scene.add(r);}
    const npcGroups=NPCS.map(n=>{const g=npcMesh(n);scene.add(g);return g;});
    const portalGroups=LOCATIONS.map(location=>{const g=portalMesh(location);scene.add(g);return g;});
    const decorationGroups=new Map<string,THREE.Group>();
    for(const id of ["market_awning_sunrise","market_lantern_summer","market_delivery_basket","market_festival_banner"]){const group=marketDecorationMesh(id);scene.add(group);decorationGroups.set(id,group);}
    const invitationGroups=INVITATION_ITEMS.map(item=>{const g=new THREE.Group();g.position.set(item.x,.25,item.z);if(item.id==="yellow-ribbon"){const ribbon=new THREE.Mesh(new THREE.TorusGeometry(.42,.12,10,24),new THREE.MeshStandardMaterial({color:item.color,roughness:.55,metalness:.08}));ribbon.position.y=.75;g.add(ribbon);const tails=new THREE.Mesh(new THREE.BoxGeometry(.18,.62,.1),new THREE.MeshStandardMaterial({color:item.color}));tails.position.set(.2,.42,0);tails.rotation.z=-.25;g.add(tails);}else if(item.id==="red-stamp"){const stamp=new THREE.Mesh(new THREE.BoxGeometry(.78,.78,.1),new THREE.MeshStandardMaterial({color:item.color,roughness:.7}));stamp.position.y=.65;g.add(stamp);const seal=new THREE.Mesh(new THREE.CircleGeometry(.22,12),new THREE.MeshStandardMaterial({color:0xffe8c7}));seal.position.set(0,.65,.06);g.add(seal);}else{const envelope=new THREE.Mesh(new THREE.BoxGeometry(.9,.62,.12),new THREE.MeshStandardMaterial({color:item.color,roughness:.65}));envelope.position.y=.62;envelope.castShadow=true;g.add(envelope);const flap=new THREE.Mesh(new THREE.ConeGeometry(.34,.28,4),new THREE.MeshStandardMaterial({color:0xfff3d6}));flap.rotation.y=Math.PI/4;flap.rotation.x=Math.PI;flap.position.set(0,.82,.07);g.add(flap);}const glow=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,8,24),new THREE.MeshStandardMaterial({color:0xffef9a,emissive:0x66501a}));glow.rotation.x=Math.PI/2;glow.position.y=.25;g.add(glow);g.userData.invitationId=item.id;scene.add(g);return g;});
    const player=new THREE.Group();
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.45,.8,5,10),new THREE.MeshStandardMaterial({color:0x547fc7}));torso.position.y=.9;torso.castShadow=true;player.add(torso);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.46,14,12),new THREE.MeshStandardMaterial({color:0xf2c99f}));head.position.y=1.9;player.add(head);
    const pack=new THREE.Mesh(new THREE.BoxGeometry(.55,.65,.25),new THREE.MeshStandardMaterial({color:0xe9a84e}));pack.position.set(0,1,-.42);player.add(pack);player.position.set(0,.2,1.5);scene.add(player);
    const petGroups=new Map<string,THREE.Group>();
    const makePetPart=(geometry:THREE.BufferGeometry,color:number)=>new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.75}));
    const parrot=new THREE.Group();const parrotBody=makePetPart(new THREE.SphereGeometry(.38,14,12),0x35a878);parrotBody.scale.set(.8,1.15,.8);parrotBody.position.y=.48;parrot.add(parrotBody);const parrotHead=makePetPart(new THREE.SphereGeometry(.28,12,10),0x49bd8b);parrotHead.position.set(0,.98,.12);parrot.add(parrotHead);const beak=makePetPart(new THREE.ConeGeometry(.13,.28,8),0xf2a43b);beak.rotation.x=Math.PI/2;beak.position.set(0,.94,.4);parrot.add(beak);for(const side of [-1,1]){const wing=makePetPart(new THREE.SphereGeometry(.16,10,8),0x21875f);wing.position.set(side*.3,.55,0);wing.scale.set(.7,1.2,.5);parrot.add(wing);}petGroups.set("parrot",parrot);scene.add(parrot);
    const dinosaur=new THREE.Group();const dinoBody=makePetPart(new THREE.CapsuleGeometry(.34,.48,4,8),0x83b96c);dinoBody.position.y=.48;dinosaur.add(dinoBody);const dinoHead=makePetPart(new THREE.SphereGeometry(.32,12,10),0x9acb78);dinoHead.position.set(0,.98,.2);dinosaur.add(dinoHead);const tail=makePetPart(new THREE.ConeGeometry(.22,.75,8),0x6d9d58);tail.rotation.x=Math.PI/2;tail.position.set(0,.45,-.58);dinosaur.add(tail);for(let i=0;i<3;i++){const spike=makePetPart(new THREE.ConeGeometry(.1,.24,6),0xe7d88c);spike.position.set(0,.93-i*.08,-.22-i*.18);spike.rotation.z=Math.PI;dinosaur.add(spike);}petGroups.set("dinosaur",dinosaur);scene.add(dinosaur);
    const rabbit=new THREE.Group();const rabbitBody=makePetPart(new THREE.SphereGeometry(.4,14,12),0xf1eee3);rabbitBody.position.y=.42;rabbit.add(rabbitBody);const rabbitHead=makePetPart(new THREE.SphereGeometry(.29,12,10),0xfff8ec);rabbitHead.position.set(0,.92,.18);rabbit.add(rabbitHead);for(const side of [-1,1]){const ear=makePetPart(new THREE.CapsuleGeometry(.09,.43,4,8),0xf5e5df);ear.position.set(side*.15,1.35,.12);ear.rotation.z=side*.12;rabbit.add(ear);const innerEar=makePetPart(new THREE.CapsuleGeometry(.035,.3,4,6),0xeaa8b0);innerEar.position.set(side*.15,1.36,.2);innerEar.rotation.z=side*.12;rabbit.add(innerEar);}petGroups.set("rabbit",rabbit);scene.add(rabbit);
    petGroups.forEach(group=>{group.visible=false;group.traverse(object=>{if(object instanceof THREE.Mesh)object.castShadow=true;});});
    const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
    const onPointer=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects([...npcGroups,...portalGroups,...invitationGroups],true)[0];if(hit){let o:THREE.Object3D|null=hit.object;while(o&&!o.userData.npcId&&!o.userData.locationId&&!o.userData.invitationId)o=o.parent;const n=NPCS.find(v=>v.id===o?.userData.npcId);const location=LOCATIONS.find(v=>v.id===o?.userData.locationId);const item=INVITATION_ITEMS.find(v=>v.id===o?.userData.invitationId);if(n)targetRef.current=new THREE.Vector3(n.x,.2,n.z);else if(location)targetRef.current=new THREE.Vector3(location.x,.2,location.z);else if(item)targetRef.current=new THREE.Vector3(item.x,.2,item.z);}else{const floor=ray.intersectObject(grass)[0];if(floor&&floor.point.length()<29)targetRef.current=floor.point.clone();}};
    canvas.addEventListener("pointerdown",onPointer);
    const onMove=(e:Event)=>{const id=(e as CustomEvent<string>).detail;const n=NPCS.find(v=>v.id===id);const location=LOCATIONS.find(v=>v.id===id);const item=INVITATION_ITEMS.find(v=>v.id===id);keys.current.clear();joystick.current={x:0,y:0};targetRef.current=null;nearbyRef.current=null;nearbyLocationRef.current=null;nearbyInvitationRef.current=null;setNearby(null);setNearbyLocation(null);setNearbyInvitation(null);if(n)targetRef.current=new THREE.Vector3(n.x,.2,n.z);else if(location)targetRef.current=new THREE.Vector3(location.x,.2,location.z);else if(item&&!collectedInvitationsRef.current.includes(item.id))targetRef.current=new THREE.Vector3(item.x,.2,item.z);};
    window.addEventListener("ke-adventure-move-to",onMove);
    const resize=()=>{const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    let raf=0,last=0;
    const animate=(t:number)=>{raf=requestAnimationFrame(animate);const dt=Math.min((t-last)/1000||0,.04);last=t;
      const k=keys.current;let dx=questOpenRef.current?0:(k.has("d")||k.has("arrowright")?1:0)-(k.has("a")||k.has("arrowleft")?1:0)+joystick.current.x;
      let dz=questOpenRef.current?0:(k.has("s")||k.has("arrowdown")?1:0)-(k.has("w")||k.has("arrowup")?1:0)+joystick.current.y;
      if(questOpenRef.current){targetRef.current=null;k.clear();joystick.current={x:0,y:0};}
      const manualMagnitude=Math.hypot(dx,dz);
      if(manualMagnitude>.08){targetRef.current=null;}
      else if(targetRef.current&&!questOpenRef.current){dx=targetRef.current.x-player.position.x;dz=targetRef.current.z-player.position.z;const distance=Math.hypot(dx,dz);if(distance<2.4){player.position.x=targetRef.current.x;player.position.z=targetRef.current.z;targetRef.current=null;dx=0;dz=0;}}
      const mag=Math.hypot(dx,dz);if(mag>.08){dx/=mag;dz/=mag;player.position.x+=dx*7.5*dt;player.position.z+=dz*7.5*dt;player.rotation.y=Math.atan2(dx,dz);const radius=Math.hypot(player.position.x,player.position.z);if(radius>28){player.position.x*=28/radius;player.position.z*=28/radius;}}
      torso.position.y=.9+(mag>.08?Math.abs(Math.sin(t*.012))*.12:0);
      const close=NPCS.map(n=>({id:n.id,d:Math.hypot(player.position.x-n.x,player.position.z-n.z)})).sort((a,b)=>a.d-b.d)[0];
      const id=close&&close.d<3.8?close.id:null;if(id!==nearbyRef.current){nearbyRef.current=id;setNearby(id);}
      const closeLocation=LOCATIONS.map(location=>({id:location.id,d:Math.hypot(player.position.x-location.x,player.position.z-location.z)})).sort((a,b)=>a.d-b.d)[0];
      const locationId=closeLocation&&closeLocation.d<5?closeLocation.id:null;if(locationId!==nearbyLocationRef.current){nearbyLocationRef.current=locationId;setNearbyLocation(locationId);}
      const closeInvitation=INVITATION_ITEMS.filter(item=>!collectedInvitationsRef.current.includes(item.id)).map(item=>({id:item.id,d:Math.hypot(player.position.x-item.x,player.position.z-item.z)})).sort((a,b)=>a.d-b.d)[0];
      const invitationId=closeInvitation&&closeInvitation.d<4.5?closeInvitation.id:null;if(invitationId!==nearbyInvitationRef.current){nearbyInvitationRef.current=invitationId;setNearbyInvitation(invitationId);}
      invitationGroups.forEach((group,index)=>{group.visible=!collectedInvitationsRef.current.includes(INVITATION_ITEMS[index].id);group.position.y=.25+Math.sin(t*.002+index)*.12;});
      for(const follower of petGroups.values())follower.position.lerp(new THREE.Vector3(player.position.x-1.1,.2,player.position.z+.9),Math.min(1,dt*5));
      camera.position.lerp(new THREE.Vector3(player.position.x,10.5,player.position.z+14),Math.min(1,dt*3));camera.lookAt(player.position.x,.5,player.position.z);renderer.render(scene,camera);
    };raf=requestAnimationFrame(animate);
    const down=(e:KeyboardEvent)=>{const key=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(key)){keys.current.add(key);e.preventDefault();}if(key==="e"&&nearbyInvitationRef.current)window.dispatchEvent(new CustomEvent("ke-adventure-collect",{detail:nearbyInvitationRef.current}));else if(key==="e"&&nearbyRef.current)window.dispatchEvent(new CustomEvent("ke-adventure-interact",{detail:nearbyRef.current}));else if(key==="e"&&nearbyLocationRef.current)window.dispatchEvent(new CustomEvent("ke-adventure-enter",{detail:nearbyLocationRef.current}));};
    const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());const blur=()=>keys.current.clear();
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",blur);
    (canvas as HTMLCanvasElement & {setPetVisible?:(id:string)=>void;setDecorationVisible?:(id:string|null)=>void;getVisibleDecorationId?:()=>string|null}).setPetVisible=(id)=>{petGroups.forEach((group,petKey)=>{group.visible=petKey===id;});};
    const sceneCanvas=canvas as HTMLCanvasElement & {setDecorationVisible?:(id:string|null)=>void;getVisibleDecorationId?:()=>string|null};
    sceneCanvas.setDecorationVisible=(id)=>{decorationGroups.forEach((group,key)=>{group.visible=key===id;});};
    sceneCanvas.getVisibleDecorationId=()=>[...decorationGroups].find(([,group])=>group.visible)?.[0]??null;
    return()=>{cancelAnimationFrame(raf);observer.disconnect();canvas.removeEventListener("webglcontextlost",onContextLost);canvas.removeEventListener("webglcontextrestored",onContextRestored);canvas.removeEventListener("pointerdown",onPointer);window.removeEventListener("ke-adventure-move-to",onMove);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",blur);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(v=>v.dispose());else m.dispose();}else if(o instanceof THREE.Sprite){o.material.map?.dispose();o.material.dispose();}});renderer.dispose();};
  },[]);
  useEffect(()=>{const canvas=canvasRef.current as (HTMLCanvasElement & {setPetVisible?:(id:string)=>void})|null;canvas?.setPetVisible?.(petId);},[petId]);
  useEffect(()=>{const canvas=canvasRef.current as (HTMLCanvasElement & {setDecorationVisible?:(id:string|null)=>void})|null;canvas?.setDecorationVisible?.(equippedDecorationId);},[equippedDecorationId]);
  useEffect(()=>{const listener=(event:Event)=>{const id=(event as CustomEvent<string>).detail;const n=NPCS.find(v=>v.id===id);if(n){targetRef.current=null;keys.current.clear();joystick.current={x:0,y:0};questOpenRef.current=true;setQuest(n.quest);setFeedback("");setAttempts(0);setHint(false);setShowEnglish(false);}};window.addEventListener("ke-adventure-interact",listener);return()=>window.removeEventListener("ke-adventure-interact",listener);},[]);
  useEffect(()=>{const listener=(event:Event)=>{const id=(event as CustomEvent<string>).detail;const location=LOCATIONS.find(v=>v.id===id);if(location)setActiveLocation(location);};window.addEventListener("ke-adventure-enter",listener);return()=>window.removeEventListener("ke-adventure-enter",listener);},[]);
  function closeQuest(){questOpenRef.current=false;targetRef.current=null;keys.current.clear();joystick.current={x:0,y:0};setQuest(null);}
  function openQuest(q:AdventureQuest){targetRef.current=null;keys.current.clear();joystick.current={x:0,y:0};questOpenRef.current=true;setQuest(q);setFeedback("");setAttempts(0);setHint(false);setShowEnglish(false);}
  function speakQuest(){if(!quest)return;if(!("speechSynthesis" in window)){setFeedback("当前浏览器不支持语音朗读，仍可显示文字完成任务。");return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(quest.greeting+" "+quest.prompt);utterance.lang="en-US";utterance.rate=.84;window.speechSynthesis.speak(utterance);}
  function answer(value:string){if(!quest)return;const correct=isAdventureAnswerCorrect(quest,value),n=attempts+1,createdAt=new Date().toISOString();const current=getProgressSnapshot();const event={id:`adventure:${quest.id}:attempt:${crypto.randomUUID()}`,orderId:`adventure:${quest.id}`,vocabularyId:quest.vocabularyId,selectedVocabularyId:correct?quest.vocabularyId:`${quest.vocabularyId}:incorrect`,correct,attemptNumber:n,hintLevel:hint?1:0,createdAt};let next=recordAttempt(current,event,quest.reward,"activity_reward",correct);let campaignJustCompleted=false;if(correct){const completedIds=next.learningEvents.filter(event=>event.correct&&event.orderId.startsWith("adventure:")).map(event=>event.orderId.slice("adventure:".length));if(getAdventureCampaignStatus(completedIds).complete&&!next.walletTransactions.some(t=>t.type==="activity_reward"&&t.referenceId===ADVENTURE_CAMPAIGN_ORDER_ID)){next=awardActivityReward(next,ADVENTURE_CAMPAIGN_REWARD,ADVENTURE_CAMPAIGN_ORDER_ID,createdAt);campaignJustCompleted=true;}}saveProgress(next);setAttempts(n);setFeedback(correct?(campaignJustCompleted?`任务完成！${quest.npcName} 已经准备好水果节啦！额外获得 ${ADVENTURE_CAMPAIGN_REWARD} 枚庆典金币！`:`任务完成！帮助了 ${quest.npcName}，获得 ${quest.reward} 金币！`):"再试一次吧！答错不会扣金币，可以看看提示。");}
  function done(id:string){return progress.learningEvents.some(event=>event.correct&&event.orderId===`adventure:${id}`);}
  const campaignQuestIds=progress.learningEvents.filter(event=>event.correct&&event.orderId.startsWith("adventure:")).map(event=>event.orderId.slice("adventure:".length));
  const campaignStatus=getAdventureCampaignStatus(campaignQuestIds);
  const campaignBonusEarned=progress.walletTransactions.some(t=>t.type==="activity_reward"&&t.referenceId===ADVENTURE_CAMPAIGN_ORDER_ID);
  useEffect(()=>{if(!campaignStatus.complete||campaignBonusEarned)return;const next=awardActivityReward(progress,ADVENTURE_CAMPAIGN_REWARD,ADVENTURE_CAMPAIGN_ORDER_ID);if(next!==progress)saveProgress(next);},[campaignStatus.complete,campaignBonusEarned,progress]);
  const ownedPetIds=new Set([...progress.ownedPetIds,...progress.walletTransactions.filter(transaction=>transaction.type==="pet_purchase").map(transaction=>transaction.referenceId)]);
  const selectedPet=COMPANIONS.find(p=>p.id===petId&&ownedPetIds.has(p.id));
  return <main className="adventure-shell" data-ready={isReady?"true":"false"}>
    <header className="adventure-topbar"><Link href="/adventure" className="adventure-brand">🏝️ 奇趣英语岛</Link><div className="adventure-wallet"><span>🪙 {progress.coins} 金币</span><Link href="/parents">家长中心 ↗</Link></div></header>
    <section className="adventure-heading"><div><p className="adventure-kicker">THREE.JS · FREE ROAM</p><h1>奇趣英语岛 · 3D 冒险</h1><p>走近岛上的朋友，听听他们需要什么帮助。</p></div><div className="adventure-controls-hint">电脑：W A S D / 方向键移动 · E 对话<br/>手机：使用屏幕左下角摇杆<br/>点击地面可以自由前往</div></section>
    <section className="adventure-stage"><canvas ref={canvasRef} aria-label="可探索的3D冒险世界"/>{sceneError&&<div className="adventure-scene-error" role="alert">{sceneError}</div>}
      <div className="adventure-scene-title">🏝️ <span><b>阳光中央岛</b><small>探索 · 交朋友 · 学英语</small>{equippedDecorationId&&<small>已装备：{MARKET_DECORATIONS.find(item=>item.id===equippedDecorationId)?.name}</small>}</span></div>
      <button className="adventure-game-menu" onClick={()=>{setGamePanel(value=>value?null:"companions");setPanelNotice("");}} aria-expanded={Boolean(gamePanel)}>🎒 游戏菜单</button>
      {gamePanel&&<aside className="adventure-game-panel" aria-label="冒险游戏菜单">
        <div className="adventure-game-panel-head"><div><p className="adventure-kicker">ISLAND MENU</p><h2>我的冒险背包</h2></div><button onClick={()=>setGamePanel(null)} aria-label="关闭游戏菜单">×</button></div>
        <nav className="adventure-game-tabs" aria-label="游戏菜单分类">
          <button className={gamePanel==="companions"?"active":""} onClick={()=>setGamePanel("companions")}>🐾 伙伴</button><button className={gamePanel==="quests"?"active":""} onClick={()=>setGamePanel("quests")}>📜 任务</button><button className={gamePanel==="decorations"?"active":""} onClick={()=>setGamePanel("decorations")}>🎏 装饰</button><button className={gamePanel==="places"?"active":""} onClick={()=>setGamePanel("places")}>🗺️ 地点</button>
        </nav>
        {gamePanel==="companions"&&<div className="adventure-game-panel-body">
          <p className="adventure-panel-summary">金币：🪙 {progress.coins} · 已领养 {ownedPetIds.size}/{COMPANIONS.length}</p>
          <label className="adventure-follow-select">当前跟随伙伴<select aria-label="选择跟随伙伴" value={petId} onChange={e=>setPetId(e.target.value)}><option value="">暂不携带伙伴</option>{COMPANIONS.filter(p=>ownedPetIds.has(p.id)).map(p=><option key={p.id} value={p.id}>{p.emoji} {p.name}</option>)}</select></label>
          <div className="adventure-collection-grid">{COMPANIONS.map(pet=>{const owned=ownedPetIds.has(pet.id);return <article key={pet.id} className={owned?"owned":""}><span>{pet.emoji}</span><div><b>{pet.name}</b><small>{pet.description}</small></div><button disabled={owned||progress.coins<pet.price} onClick={()=>{const result=purchasePet(getProgressSnapshot(),pet.id,pet.price);if(result.status==="purchased"){saveProgress(result.progress);setPanelNotice(pet.name+" 加入了你的冒险队伍！");}else if(result.status==="insufficient_funds")setPanelNotice("金币还不够，先完成岛上的任务赚取金币吧。");}}>{owned?"已领养":progress.coins<pet.price?"差 "+(pet.price-progress.coins)+" 金币":"领养 · "+pet.price+" 金币"}</button></article>})}</div>
          {selectedPet&&<p className="adventure-panel-summary">✨ {selectedPet.name} 正在 3D 岛屿中跟随你。</p>}
        </div>}
        {gamePanel==="quests"&&<div className="adventure-game-panel-body">
          <div className="adventure-panel-story"><b>🍉 主线：奇趣水果节</b><strong>{campaignStatus.completedCount}/{campaignStatus.total}</strong><div className="adventure-campaign-track"><span style={{width:(campaignStatus.completedCount/campaignStatus.total*100)+"%"}}/></div><small>{campaignBonusEarned?"水果节准备完成，庆典奖励已领取。":"拜访 Pip、Rex 和 Mimi，帮助他们准备庆典。"}</small></div>
          <div className="adventure-panel-list">{NPCS.map(n=><div key={n.id}><span>{n.emoji}</span><div><b>{n.name} 的请求</b><small>{done(n.quest.id)?"已完成 ✓":"完成可得 "+n.quest.reward+" 金币"}</small></div><button onClick={()=>{setGamePanel(null);window.dispatchEvent(new CustomEvent("ke-adventure-move-to",{detail:n.id}));}}>前往</button></div>)}</div>
          <div className="adventure-panel-story"><b>🦜 支线：Pip 的失落邀请函</b><strong>{getInvitationHuntStatus(collectedInvitations).collectedCount}/3</strong><small>收集邀请函、丝带和邮票，再交给 Pip。</small><button onClick={()=>setShowInvitationClues(v=>!v)}>{showInvitationClues?"隐藏英文线索":"显示英文线索"}</button></div>
          <div className="adventure-panel-list">{INVITATION_ITEMS.map(item=><div key={item.id}><span>{collectedInvitations.includes(item.id)?"✅":"🔎"}</span><div><b>{item.name}</b><small>{item.clueZh}{showInvitationClues?" · "+item.clue:""}</small></div><button disabled={collectedInvitations.includes(item.id)} onClick={()=>{setGamePanel(null);window.dispatchEvent(new CustomEvent("ke-adventure-move-to",{detail:item.id}));}}>{collectedInvitations.includes(item.id)?"已找到":"前往"}</button></div>)}</div>
          {progress.walletTransactions.some(t=>t.type==="activity_reward"&&t.referenceId===INVITATION_HUNT_ID)&&<p className="adventure-panel-summary">🎉 邀请函修复完成，获得 {INVITATION_HUNT_REWARD} 金币。</p>}
        </div>}
        {gamePanel==="decorations"&&<div className="adventure-game-panel-body"><p className="adventure-panel-summary">已收集 {getOwnedDecorationIds(progress).length}/{MARKET_DECORATIONS.length} 件。完成水果镇营业班次解锁装饰。</p><div className="adventure-collection-grid">{MARKET_DECORATIONS.map(item=>{const owned=getOwnedDecorationIds(progress).includes(item.id);const equipped=equippedDecorationId===item.id;return <article key={item.id} className={equipped?"owned":""}><span>{item.emoji}</span><div><b>{item.name}</b><small>{item.description}</small></div><button disabled={!owned||equipped} onClick={()=>{if(equipDecoration(getProgressSnapshot(),item.id))setPanelNotice("已装备："+item.name);}}>{!owned?"尚未解锁":equipped?"正在展示":"装备"}</button></article>})}</div></div>}
        {gamePanel==="places"&&<div className="adventure-game-panel-body"><p className="adventure-panel-summary">靠近岛上的建筑，或选择地点立即出发。</p><div className="adventure-panel-list">{LOCATIONS.map(location=><div key={location.id}><span>{location.emoji}</span><div><b>{location.name}</b><small>进入地点开展英语冒险</small></div><button onClick={()=>setActiveLocation(location)}>进入</button></div>)}</div></div>}
        {panelNotice&&<p className="adventure-panel-notice" role="status">{panelNotice}</p>}
      </aside>}
      <div className="adventure-npc-shortcuts">{NPCS.map(n=><button key={n.id} onClick={()=>window.dispatchEvent(new CustomEvent("ke-adventure-move-to",{detail:n.id}))}>前往 {n.name} {n.emoji}</button>)}{INVITATION_ITEMS.map(item=><button key={item.id} onClick={()=>window.dispatchEvent(new CustomEvent("ke-adventure-move-to",{detail:item.id}))}>寻找 {item.name}</button>)}</div>
      <div className="adventure-joystick" role="group" aria-label="移动摇杆" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);const r=e.currentTarget.getBoundingClientRect();joystick.current={x:Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.34))),y:Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height*.34)))}}} onPointerMove={e=>{if(e.buttons){const r=e.currentTarget.getBoundingClientRect();joystick.current={x:Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width*.34))),y:Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height*.34)))}}}} onPointerUp={()=>joystick.current={x:0,y:0}} onPointerCancel={()=>joystick.current={x:0,y:0}}><span>移动</span><i>✥</i></div>
      {nearbyInvitation&&<button className="adventure-interact adventure-collect" onClick={()=>window.dispatchEvent(new CustomEvent("ke-adventure-collect",{detail:nearbyInvitation}))}>拾取 {INVITATION_ITEMS.find(item=>item.id===nearbyInvitation)?.name} · E</button>}{nearby&&!nearbyInvitation&&<button className="adventure-interact" onClick={()=>{const n=NPCS.find(v=>v.id===nearby);if(n)openQuest(n.quest)}}>与 {NPCS.find(v=>v.id===nearby)?.name} 对话 · E</button>}{nearbyLocation&&<button className="adventure-enter-location" onClick={()=>{const location=LOCATIONS.find(v=>v.id===nearbyLocation);if(location)setActiveLocation(location)}}>进入 {LOCATIONS.find(v=>v.id===nearbyLocation)?.name} · E</button>}
      <div className="adventure-minimap"><span>🧑‍🚀 你</span><span>{selectedPet?selectedPet.emoji+" "+selectedPet.name:"🐾 未携带伙伴"}</span><span>🪙 {progress.coins}</span></div>
      {activeLocation&&<div className="adventure-location-overlay" role="dialog" aria-modal="true" aria-label={`${activeLocation.name}游戏`}><div className="adventure-location-overlay-head"><strong>{activeLocation.emoji} {activeLocation.name}</strong><button onClick={()=>setActiveLocation(null)} aria-label="返回3D冒险岛">返回岛屿 ✕</button></div><iframe title={`${activeLocation.name}游戏内容`} src={activeLocation.path} /></div>}
    </section>
    {quest&&<div className="adventure-dialog-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeQuest()}}><section className="adventure-dialog" role="dialog" aria-modal="true" aria-labelledby="adventure-dialog-title"><button className="adventure-dialog-close" aria-label="关闭对话" onClick={closeQuest}>×</button><div className="adventure-dialog-npc">{NPCS.find(n=>n.id===quest.npcId)?.emoji}</div><p className="adventure-kicker">NPC 对话任务</p><h2 id="adventure-dialog-title">{quest.npcName} 的小请求</h2><p className="adventure-english-line">{showEnglish?quest.greeting:`${quest.npcName} 正在向你打招呼。先听一听吧！`}</p><div className="adventure-dialog-tools"><button onClick={speakQuest}>🔊 听英语</button><button aria-pressed={showEnglish} onClick={()=>setShowEnglish(value=>!value)}>{showEnglish?"隐藏英文":"显示英文"}</button></div>
      {quest.npcId==="pip"&&getInvitationHuntStatus(collectedInvitations).complete&&!progress.walletTransactions.some(t=>t.type==="activity_reward"&&t.referenceId===INVITATION_HUNT_ID)&&<div className="adventure-feedback success"><p>你找齐了邀请函、丝带和邮票！</p><button onClick={()=>{const next=awardActivityReward(getProgressSnapshot(),INVITATION_HUNT_REWARD,INVITATION_HUNT_ID);saveProgress(next);setFeedback("交付成功！Pip 可以寄出邀请函啦，获得 8 枚金币！");}}>把物品交给 Pip · 领取 8 金币</button></div>}{quest.npcId==="pip"&&progress.walletTransactions.some(t=>t.type==="activity_reward"&&t.referenceId===INVITATION_HUNT_ID)&&<div className="adventure-feedback success" role="status">邀请函已经修复并交给 Pip！谢谢你的帮忙。🎉</div>}{done(quest.id)?<div className="adventure-feedback success" role="status">{feedback.startsWith("任务完成")?feedback:"这个任务已经完成啦！感谢你的帮助。🎉"}</div>:<><p className="adventure-question">{showEnglish?quest.prompt:quest.promptZh}</p><div className="adventure-answer-list">{quest.choices.map((choice,index)=><button key={choice} onClick={()=>answer(choice)}>{showEnglish?choice:quest.choiceTranslations[index]}</button>)}</div><button className="adventure-hint-button" onClick={()=>setHint(true)}>给我一点提示</button>{hint&&<p className="adventure-hint">{quest.hint}</p>}{feedback&&<div className={feedback.startsWith("任务完成")?"adventure-feedback success":"adventure-feedback"} role="status">{feedback}</div>}</>}
      <p className="adventure-reward-note">完成任务可获得 {quest.reward} 金币 · 答错不扣金币</p></section></div>}
  </main>;
}
