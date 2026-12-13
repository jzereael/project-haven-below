import {stickVector,pair,twist} from './touch.js'
import {readGame,uniqueName,checkpoint,addGame,removeSave} from './saves.js'
import {connectFloors,isDevice,switched,catalog,equipment,fixtures,domestic,extraDims,notes,network,simulate,cycle,logEvent} from './systems.js'
import {fresh,bounds,open,count,dig,covered,ready,unlock,expand,migrate,MAX_LEVELS,MAX_GROWTH,GOAL} from './excavation.js'
import {rise,start,side,split,moveHall,defaults} from './access.js'
import * as T from 'three'
import {createElement,Menu,Save,House,FolderOpen,CircleHelp,ArrowLeft,Wind,Play,Pause,Zap,Droplet,Settings2,Pickaxe,LockOpen,Lock,Expand,Layers,Undo2,Redo2,ChevronDown,ChevronUp,Volume2,VolumeX,Settings,Footprints,MousePointer2,Hammer,Sofa,Leaf,Lightbulb,Eraser,RotateCcw,RotateCw,Plus,Minus,Scan,Grid2x2,Box,CloudCheck,Move,Trash2,Eye,ArrowUp} from 'lucide'
const $=q=>document.querySelector(q),canvas=$('canvas'),dlg=$('dialog'),icon=i=>createElement(i).outerHTML
const R=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.05,120),fp=new T.PerspectiveCamera(72,1,.035,85),V=T.Vector3,world=new T.Group(),land=new T.Group(),ray=new T.Raycaster()
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true
const hemi=new T.HemisphereLight(0xfffbea,0xc4bdce,1.66),sun=new T.DirectionalLight(0xffedcf,2.12)
sun.position.set(-7,15,6);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.019
scene.add(hemi,sun,land,world)
const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,12),pine=new T.ConeGeometry(.5,1,8),mats={}
function mesh(g,c,x,y,z,w,h,d,geo=cube){
let m=new T.Mesh(geo,c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true}))
m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;g.add(m);return m}
let seed=7;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const dark='#344342',wood='#aa7049',oak='#d5a46d',ivory='#f6ebce',gold='#eca746',glow=new T.MeshBasicMaterial({color:0xffea9a})
const base=(...a)=>mesh(land,...a)
base('#524940',0,-1.13,0,15.8,1.65,13.8)
base('#82705b',0,-.49,0,16,.48,14)
base('#91ab60',0,-.19,0,16.06,.26,14.06)
base('#555c54',0,-.12,0,12.32,.21,10.32)
for(let i=0;i<4;i++){
let g=new T.Group();land.add(g);g.rotation.y=i*Math.PI/2
let n=i%2?7:8
for(let x=-n+.45;x<n;x+=.87){
let z=15-n
for(let j=0;j<2;j++)mesh(g,['#615548','#786455','#514b45','#90745b'][Math.floor(rand()*4)],-x,-1.47+j*.78+rand()*.19,z-.21,.55+rand()*.27,.54+rand()*.18,.39+rand()*.22,stone).rotation.z=rand()
mesh(g,rand()<.5?'#91ab60':'#839e56',x,-.19,z-.23,.62,.22,.43,stone)
for(let j=0;j<3;j++){
let s=rand()*.29+.08
mesh(g,['#697f42','#a4b951','#658649','#c2c75b'][j],x+rand()*.45,0,z-rand()*1.16-.28,s,s*.84,s,stone)}
if(rand()<.4)mesh(g,'#938b77',x,.04,z-.8,.42,.33,.38,stone)
}
}
function tree(x,z,s){
base(wood,x,s*.2,z,.18*s,.55*s,.18*s,cyl)
for(let i=0;i<3;i++)base(['#285f4c','#34775a','#57905d'][i],x,s*(.53+i*.29),z,(1.03-.16*i)*s,.88*s,(1.03-.16*i)*s,pine).rotation.y=i*.4}
for(let [x,z,s] of [[-7,-5,2.4],[-5.6,-6,1.7],[-7,-2,1.5],[-7,2.2,2],[-6.9,4,1.2],[6.85,-5.7,2.5],[5,-6,1.55],[7,-3,1.3],[7,4,1.2],[-4,6,1.1],[2.6,-6,1.2],[-3,-6,1.6]])tree(x,z,s)
for(let x of [-6.36,6.36])for(let z of [-5.34,5.34,0]){
base(dark,x,.33,z,.22,.7,.22);base(glow,x,.75,z,.24,.28,.24);base(dark,x,.92,z,.32,.09,.32)}
const scenery=land.children.slice(1)
const core=new T.Group(),outside=new T.Group(),structure=new T.Group()
scene.add(core,outside);structure.add(land,world);scene.add(structure)
const signCache=new Map()
function sign(g,text,x,y,z,w,h,color='#23473f'){
 let id=text+color
 if(!signCache.has(id)){
 let c=document.createElement('canvas');c.width=512;c.height=128
 let ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,128);ctx.fillStyle='#fff4cd';ctx.font='bold 78px Arial';ctx.textAlign='center';ctx.fillText(text,256,91,470)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 signCache.set(id,new T.MeshBasicMaterial({map}))}
 mesh(g,signCache.get(id),x,y,z,w,h,.015)
}
let surface=false,flight=null,ground=0
const concrete='#94a097',steel='#344744',trim='#f7b64e',tread='#be8c58'
function door(g,x,z,entry,exterior=false){
 let {paint,style,door}=entry,b=(c,dx,y,dz,w,h,d,geo)=>mesh(g,c,x+dx,y,z+dz,w,h,d,geo)
 b(steel,0,1.19,0,1.74,2.38,.14)
 b(paint,0,1.12,.09,1.44,2.24,.12)
 for(let s of [-1,1]){
 b(trim,s*.79,1.16,.09,.045,2.25,.07)
 if(door==='Reinforced')for(let j=0;j<4;j++){
 b(steel,s*.57,.32+j*.51,.2,.32,.1,.12)
 b('#a4b5ae',s*.62,.32+j*.51,.27,.05,.05,.04)}
 }
 if(door==='Vault'){
 for(let [r,d,c] of [[1.38,.18,steel],[1.16,.24,concrete],[.89,.27,paint],[.28,.42,trim]])b(c,0,1.19,.17,r,d,r,cyl).rotation.x=Math.PI/2
 for(let i=0;i<3;i++)b(steel,0,1.19,.4,.72,.06,.06).rotation.z=i*Math.PI/3
 }else{
 b(steel,0,1.6,.16,.83,.43,.04);b('#a7d3ce',0,1.6,.19,.71,.32,.04);b(trim,.34,1,.22,.35,.08,.14)
 if(door==='Reinforced')for(let y of [.53,1.97])b(steel,0,y,.17,1.4,.11,.07)}
 b(glow,0,2.43,.11,1.18,.07,.13)
 sign(g,exterior?'HAVEN':'SURFACE',x,2.63,z+.13,1.1,.23)
}
function buildSurface(){
 outside.clear()
 let e=project.entry,b=(...a)=>mesh(outside,...a)
 renewables(b)
 b('#85a655',0,-.13,0,16,.25,14)
 for(let i=0;i<10;i++)b(i%2?'#c3bc9f':'#b4b59b',0,.003,4.8-i*.87,1.88,.03,.8)
 if(e.style==='Manhole'){
 for(let [r,y,c] of [[2.6,.07,concrete],[2.16,.16,steel],[1.91,.23,e.paint]])b(c,0,y,-4.5,r,.14,r,cyl)
 for(let i=-3;i<=3;i++)b(steel,0,.32,-4.5+i*.2,1.5-Math.abs(i)*.14,.06,.075)
 for(let i of [-1,1])b(trim,i*.39,.39,-4.5,.14,.12,.54)
 }else{
 let wide=e.style==='Hillside'
 b(concrete,0,1.37,-5.15,3.5,2.75,2.7)
 b(wide?'#719146':steel,0,2.82,-5.15,3.84,.24,3)
 for(let s of [-1,1]){
 b('#687b71',s*1.48,1.39,-3.73,.44,2.78,.43)
 if(wide)for(let j=0;j<4;j++)b(j%2?'#698c46':'#80a655',s*(2+j*.51),.1,-5.14,1.24,2.62-j*.53,1.69,stone)
 else for(let j=0;j<4;j++)b(steel,s*1.46,.8+j*.19,-3.5,.31,.08,.05)}
 door(outside,0,-3.72,e,true)
 }
 b(steel,4.6,.06,3.7,1.72,.12,1.68);b('#719783',4.6,.15,3.7,1.47,.09,1.44)
 for(let i of [-1,1])b(trim,4.6+i*.58,.21,3.7,.09,.06,1.32)
 for(let s of [-1,1])for(let j=0;j<4;j++){let x=s*1.32,z=-3+j*2.6;b(steel,x,.32,z,.14,.64,.14);b(glow,x,.71,z,.19,.2,.19)}
}
function stair(i){
 let g=new T.Group();core.add(g);g.position.y=-i*rise;g.scale.x=side(i)
 const b=(...a)=>mesh(g,...a)
 for(let n=0;n<8;n++)for(let back of [false,true]){
 let x=start+.15+n*.3,z=back?-7.4:-5.8,y=-(back?16-n:n+1)*rise/16
 b(steel,x,y-.14,z,.31,.23,1.58);b(tread,x,y-.028,z,.305,.056,1.53);b(trim,x-.12,y+.005,z,.04,.012,1.52)
 if(n%2===0)b(steel,x,y+.46,split,.055,.97,.055)
 }
 for(let h of [-.75,-2.25])b(trim,3.6,h+.91,split,Math.hypot(2.4,1.5),.082,.082).rotation.z=Math.atan2(h===-.75?-1.5:1.5,2.4)
 b(concrete,5.475,-1.6,split,1.35,.2,3.2)
 b(steel,3.59,-.26,split,2.4,2.55,.08)
 if(walking){
 b(steel,4.3,-3.18,split,3.8,.2,3.2)
 b(concrete,4.28,-.1,-8.25,3.78,6,.1)
 b('#715c4d',4.28,-.1,-5.04,3.78,6,.08)
 b(concrete,6.2,-.1,split,.1,6,3.24);b(steel,4.29,2.86,split,3.8,.14,3.2)
 b(glow,5.8,1.25,split,.2,.08,2.3)
 }else b(steel,6.15,-1.23,split,.1,.55,3.2)
}
function lobby(i){
 let g=new T.Group();core.add(g);g.position.y=-i*rise
 let b=(...a)=>mesh(g,...a)
 b('#90745b',0,-.1,split,4.8,.2,3.2)
 b(concrete,0,1.4,-8.27,4.8,2.8,.14)
 if(walking)b('#8d978f',0,2.87,split,4.8,.14,3.2)
 for(let s of [-1,1]){
 let down=s===side(i)&&i<project.levels.length-1,up=s!==side(i)&&i>0
 for(let [on,z] of [[down,-5.8],[up,-7.4]]){
 if(!on)b(concrete,s*2.42,walking?1.4:.22,z,.07,walking?2.8:.44,1.6)
 else{b(trim,s*2.32,.015,z,.1,.03,1.45)
 for(let j=-1;j<=1;j++)b(trim,s*(1.52+j*.22),.02,z,.09,.035,.52)}
 }
 }
 // Lift bay, entry bulkhead and a separate one-way ladder.
 b(steel,-1.64,1.17,-8.12,1.38,2.34,.16)
 for(let j of [-1,1])b('#78908b',-1.64+j*.295,1.12,-8,.56,2.19,.1)
 sign(g,'LIFT',-1.64,2.54,-8,1.04,.27)
 b(glow,-1.1,1.25,-7.93,.09,.18,.07)
 if(!i)door(g,0,-8.07,project.entry)
 else{b(steel,0,1.42,-8.1,1.64,2.76,.19);sign(g,'B'+(i+1),0,1.62,-7.99,1.3,.65)}
 for(let j of [-1,1])b(trim,1.62+j*.39,1.39,-7.97,.07,2.78,.09)
 for(let j=0;j<9;j++)b(steel,1.62,.2+j*.29,-7.96,.83,.07,.09)
 sign(g,'EXIT ↑',1.62,2.52,-7.87,1.07,.29,'#227d54')
 if(walking){
 let light=new T.PointLight('#ffe0ab',5,6);light.position.set(0,2.47,-6.15);g.add(light)
 for(let [x,z] of [[side(i)*1.71,-5.8],[-side(i)*1.71,-7.4]]){
 if(z===-5.8?i<project.levels.length-1:i>0){mesh(g,steel,x,2.39,z,.07,.32,1.2)
 let tag=new T.Group();tag.position.set(x,2.39,z);tag.rotation.y=x>0?-Math.PI/2:Math.PI/2;g.add(tag)
 sign(tag,z===-5.8?'↓ B'+(i+2):'↑ B'+i,0,0,.047,1.15,.28)}
 }
 }
}
function accessView(){
 defaults(project);core.clear();outside.visible=surface;structure.visible=!surface
 structure.position.y=walking?-level*rise:0
 if(surface){buildSurface();for(let m of scenery)outside.add(m);scene.background=walking?sky:null}
 else{
 for(let m of scenery)land.add(m)
 scene.background=null
 for(let i=Math.max(0,level-1);i<=Math.min(project.levels.length-1,level+1);i++){
 if(walking||i===level)lobby(i)
 if(i<project.levels.length-1&&i<=level)stair(i)}
 if(!walking)core.position.y=level*rise
 }
 if(walking||surface)core.position.y=0
}
const sky=new T.Color('#c5ded9')
const soil=land.children.slice(0,4)
const strata=new T.Group();scene.add(strata)
function geology(){
 const b=(...a)=>mesh(strata,...a)
 b('#51483e',0,-1.22,.55,14.5,1.98,11.1)
 b('#706256',0,-.31,.55,14.58,.35,11.13)
 b('#705c4c',0,-.18,0,12.26,.19,10.08)
 for(let i=0;i<3;i++){
  const g=new T.Group();strata.add(g);g.rotation.y=[0,Math.PI/2,-Math.PI/2][i]
  let z=i?6.58:5.55, n=i?5:7
  for(let j=-n;j<=n;j++){
   let x=j+(i===1?-.54:i===2?.54:0)
   for(let k=0;k<3;k++){
    let color=['#514942','#695c50','#7e7061','#92816e'][Math.floor(rand()*2)+k]
    mesh(g,color,x,-1.93+k*.77+rand()*.13,z+rand()*.24,.8,.51+rand()*.24,.72,stone).rotation.y=rand()*3
   }
   mesh(g,'#b3a28b',x+.17,.09,z+.04,.28,.19,.27,stone)
  }
 }
}
geology()
const grid=new T.Group(),terrain=new T.Group()
const banks=new T.Group()
structure.add(grid,terrain,banks)
const earthLayers=[[.36,.72,'#695346'],[1.18,.92,'#806752'],[2.02,.76,'#8d745f'],[2.6,.4,'#745e4c']]
for(const sign of [-1,1]){
 const bank=new T.Group()
 bank.position.x=sign*1.7
 for(const [y,h,tint] of earthLayers)mesh(bank,tint,0,y,-5.12,1.4,h,.24)
 banks.add(bank)
}
const rockColors=['#807265','#8d7f6f','#8a7968','#766b63','#8b7b6f','#918170','#827367']
const batchMat=new T.MeshStandardMaterial({color:0xffffff,flatShading:true})
function batch(group,geo,list){
 if(!list.length)return
 const inst=new T.InstancedMesh(geo,batchMat,list.length),temp=new T.Object3D(),color=new T.Color()
 list.forEach(([c,x,y,z,w,h,d,a=0],i)=>{
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.y=a;temp.updateMatrix()
  inst.setMatrixAt(i,temp.matrix);inst.setColorAt(i,color.set(c))
 })
 inst.castShadow=geo!==stone&&group!==grid;inst.receiveShadow=true;group.add(inst)
}
function terrainView(){
 for(let g of [terrain,grid]){for(let m of g.children)m.dispose();g.clear()}
 banks.visible=!surface&&!walking
 for(const bank of banks.children)bank.userData.fitted=!!edgeAt(Math.sign(bank.position.x)*.5,-5,0)
 if(surface)return
 const {width,depth,half,end}=bounds(L),mid=(end-5)/2
 strata.scale.set(width/12,1,depth/10);strata.position.z=mid
 const blocks=[],flecks=[],linesList=[]
 for(let i=-half;i<half;i++)for(let j=-5;j<end;j++){
  let x=i+.5,z=j+.5
  if(!open(L,i,j)){
   let n=Math.abs(Math.sin(31.8*i+j*87.12+level+.2)*12183),h=walking?2.81:.19+(n%1)*.055
   blocks.push([rockColors[Math.floor(n)%7],x,h/2-.065,z,walking?1:.986,h+.13,walking?1:.986])
   if(!walking){
    for(let k=0;k<3;k++){
     let a=n+k*2.2,r=.045+.068*(a%1)
     flecks.push([k===0&&n%5<1?'#daa866':k%2?'#b0a18e':'#645b54',x+.27*Math.cos(a),h+.004,z+.28*Math.sin(a),r,.018,r*.56,a])
    }
   }
   continue
  }
  let f=L.paint[[x,z]]
  const soilTone=Math.abs(i*47+j*17+i*j*3)%4
  blocks.push([floors[f]||['#96795c','#997c60','#9c8063','#96785b'][soilTone],x,-.06,z,1,.12,1])
  if(!f)for(let k=0;k<3;k++){
   const t=i*11+j*29+k*7.3
   flecks.push([k?'#80674f':'#b59979',x+.38*Math.sin(t),.001,z+.36*Math.cos(t*3),.033,.004,.019,t])
  }
  if(f==='Oak')for(let k=1;k<5;k++)blocks.push(['#b98a5d',x,.001,z-.5+k*.2,1,.002,.009])
 }
 if(walking){
  // The landing meets exactly two one-metre cells. All other faces are soil.
  blocks.push(['#7b6552',0,2.87,mid,width,.14,depth])
  for(const [y,h,tint] of earthLayers){
   blocks.push([tint,0,y,end+.11,width,h,.22])
   for(let sign of [-1,1])blocks.push([tint,sign*(half+.11),y,mid,.22,h,depth],[tint,sign*(half+1)/2,y,-5.12,half-1,h,.24])
  }
 }else{
  for(let i=-half;i<=half;i++)linesList.push(['#939e94',i,.003,mid,.019,.004,depth])
  for(let j=-5;j<=end;j++)linesList.push(['#939e94',0,.003,j,width,.004,.019])
  if(!count(L))for(let i of [-.5,.5])for(let n of [-1,1])blocks.push(['#ffda83',i+n*.102,.278,-4.5,.28,.018,.066,n*.68])
 }
 batch(terrain,cube,blocks);batch(terrain,stone,flecks);batch(grid,cube,linesList)
}
const groups={Select:[],Build:['Dig','Room','Wall','Door','Window','Floor','Spawn'],Furnish:['Bed','Sofa','Table','Chair','Cabinet','Stove','Bench'],Decor:['Plant','Rug','Bookshelf','Planter'],Lights:['Lamp','Ceiling','Strip',...fixtures],Systems:equipment,Erase:[]}
const dims={Bed:[1.6,2.1],Sofa:[2,.87],Table:[1.6,.9],Chair:[.52,.55],Cabinet:[1.2,.6],Stove:[.8,.7],Bench:[1.8,.75],Plant:[.6,.6],Bookshelf:[1.25,.4],Planter:[1.4,.5],Lamp:[.44,.44],Wall:[1,.14],Door:[1,.14],Window:[1,.14]}
Object.assign(dims,extraDims)
groups.Furnish.push(...domestic)
let wallBuild='Plaster'
const styles={Door:{frame:'Wood',wide:false},Window:{frame:'Wood',wide:false,laminated:false}}
const floors={Oak:'#d7a978',Slate:'#7e9290',Stone:'#c3c4b6',Clay:'#cd876b',Moss:'#8da678'}
let flowState
function model(o,thumb=false){
const state=flowState?.status.get(o)
let on=state?state==='Online':o.on!==false
let {k,x=0,z=0,r=0,c}=o,g=new T.Group(),b=(...a)=>mesh(g,...a),t=c||wood
g.position.set(x,0,z);g.rotation.y=r*Math.PI/2;g.userData.item=o
function legs(w,d,h){for(let a of [-1,1])for(let v of [-1,1])b(wood,a*w,h/2,v*d,.08,h,.08)}
if(k=='Dig'){
 b(wood,-.16,.89,0,.155,2.12,.155).rotation.z=-.62
 b(steel,.38,1.69,0,1.28,.25,.23).rotation.z=.54
 for(let j of [-1,1])b('#84938d',.38+j*.64,1.61+j*.39,0,.44,.19,.18).rotation.z=.54-j*.55
 b(gold,.21,1.4,0,.2,.29,.21).rotation.z=-.62}
if(k=='Room'){b(oak,0,.05,0,3,.1,3);b(ivory,0,.8,-1.4,3,1.6,.2);b('#d5c7aa',-1.4,.8,0,.2,1.6,3);b(wood,1.4,.25,0,.2,.5,3);b(wood,0,.25,1.4,3,.5,.2)}
if(k==='Wall'||k==='Door'||k==='Window'){
 const w=o.wide?2:thumb?(k==='Wall'?2.5:k==='Window'?2:1):1
 const reinforced=o.build==='Reinforced',slab=reinforced||o.build==='Concrete'
 const face=c||(slab?(reinforced?'#828e90':'#a7aaa3'):'#e5d6b9')
 const metal=openingStyle(o).frame==='Steel',casing=metal?steel:wood
 if(k==='Wall'){
  b(face,0,1.4,0,w,2.8,.14)
  if(!slab)for(const y of [.07,2.73])b(wood,0,y,0,w,.14,.17)
  else{
   for(const y of [.92,1.87])b('#77807c',0,y,0,w,.018,.144)
   for(const x of [-.34,.34])for(const y of [.24,2.54])b('#68726f',x,y,0,.035,.035,.15)
  }
 }else{
  // Continuous jambs and lintel span the same full cell as a solid wall.
  for(const a of [-1,1])b(casing,a*(w/2-.035),1.4,0,.07,2.8,.18)
  b(face,0,2.55,0,w-.12,.5,.15)
  if(k==='Door'){
   const span=w-.14,n=o.wide?2:1,leaf=span/n
   if(!o.on)for(let j=0;j<n;j++){
    const center=(j-(n-1)/2)*leaf,dir=j===0?1:-1
    b(c||(metal?'#52686b':'#ad7149'),center,1.15,0,leaf+.002,2.3,.12)
    for(const dx of [-1,1])b(casing,center+dx*(leaf/2-.033),1.15,0,.065,2.3,.145)
    if(metal){
     for(const y of [.28,.91,2.07]){
      b(steel,center,y,0,leaf,.105,.16)
      for(const dx of [-1,1])b('#b8c0bd',center+dx*(leaf/2-.084),y,0,.04,.04,.175)
     }
     b(dark,center,1.55,0,.58,.42,.14);b('#93b7b9',center,1.55,0,.46,.3,.155)
    }else{
     for(const [y,h] of [[.57,.72],[1.64,1.03]]){
      b('#774833',center,y,0,leaf-.25,h,.135)
      b(c||'#c58b5d',center,y,0,leaf-.32,h-.07,.15)
     }
    }
    b(gold,center+dir*(leaf/2-.128),1.08,0,.062,.22,.23)
   }else{
    for(const side of o.wide?[-1,1]:[-1])b(gold,side*(span/2-.015),1.1,0,.035,2.2,.2)
    b(portal,0,1.13,0,span,2.26,.03).castShadow=false
   }
  }else{
   b(face,0,.46,0,w-.12,.92,.15)
   for(const y of [.94,2.3])b(casing,0,y,0,w,.1,.2)
   b(casing,0,1.62,0,.05,1.32,.12)
   b(thumb?'#95c2ce':o.laminated?safetyGlass:glass,0,1.62,0,w-.13,1.36,o.laminated?.086:.04)
   if(o.laminated){
    for(const a of [-1,1]){
     b('#719c9d',a*(w/2-.087),1.62,0,.035,1.28,.105)
     for(const y of [1.045,2.195])b('#b4d9d4',a*(w/2-.139),y,0,.096,.055,.11)
    }
   }
  }
 }
 if(k==='Wall'?reinforced:metal){
  for(const x of [-w/2+.04,w/2-.04])b(steel,x,1.4,0,.08,2.8,.196)
  for(const y of k==='Wall'?[.12,1.4,2.68]:[2.68]){
   b(steel,0,y,0,w,.11,.202)
   for(const x of [-w/2+.05,w/2-.05])b('#c6c8bd',x,y,0,.044,.044,.217)
  }
 }
}
if(k=='Floor')for(let i=0;i<5;i++)b(i%2?oak:'#bc895d',0,.06,(i-2)*.4,2,.12,.39)
if(k=='Spawn'){b(dark,0,.05,0,.68,.1,.68,cyl);b(wood,0,.7,0,.06,1.4,.06);b('#f29947',.37,1.13,0,.72,.47,.05)}
if(k=='Bed'){legs(.7,.95,.28);b(wood,0,.84,-.98,1.6,.92,.13);b(wood,0,.29,0,1.6,.2,2.1);b(ivory,0,.49,0,1.56,.24,2);b(c||'#679d89',0,.58,.28,1.59,.18,1.5);b('#efbc71',0,.68,.65,1.6,.04,.37);for(let a of [-1,1])b(ivory,a*.37,.69,-.65,.65,.17,.39)}
if(k=='Sofa'||k=='Chair'){let w=k=='Chair'?.52:2,d=k=='Chair'?.55:.87;legs(w*.41,d*.38,.37);b(t,0,.37,0,w,.13,d);b(c||'#db9458',0,.71,-d*.4,w,.63,.14);for(let i of [-1,1]){b(c||'#edb26e',i*w/4,.49,.07,w*.49,.14,d*.78);if(w>1){b(c||'#d88a52',i*.92,.6,0,.16,.33,d);b(ivory,i*.63,.72,-.1,.34,.32,.16).rotation.z=i*.22}}}
if(k=='Table'||k=='Bench'){legs(.69,.31,.76);b(c||oak,0,.78,0,k=='Bench'?1.8:1.6,.1,k=='Bench'?.75:.9);if(k=='Bench'){b(dark,0,1.29,-.32,1.8,.94,.08);for(let i=0;i<5;i++)b(gold,i*.29-.58,1.3,-.25,.06,.21+i*.04,.07);b('#a54d36',.46,.94,.05,.53,.25,.31)}}
if(k=='Cabinet'||k=='Bookshelf'){
let h=k=='Cabinet'?1.1:2,d=h>1.2?.4:.6;b(t,0,h/2,-d*.44,1.2,h,.04)
for(let a of [-1,1])b(t,a*.57,h/2,0,.06,h,d)
for(let i=0;i<5;i++){b(c||oak,0,.05+i*h*.24,0,1.2,.07,d);if(i==4)break
if(h>1.2){for(let j=0;j<9;j++)b(['#49786f',ivory,'#a95136',gold][(j+i)%4],-.47+j*.105,.25+i*.48,0,.09,.31+.055*Math.sin(j),.26)}
else{b(t,0,.18+i*.26,0,1.06,.21,.56);b(gold,0,.18+i*.26,.29,.22,.04,.04)}}}
if(k=='Stove'){b(c||'#607270',0,.47,0,.8,.94,.7);b(dark,0,.42,.35,.66,.53,.04);b(ivory,0,.69,.4,.61,.04,.06);for(let a of [-1,1])for(let v of [-1,1])b(on?glow:dark,a*.19,.95,v*.17,.27,.025,.27,cyl)}
if(k=='Plant'||k=='Planter'){let n=k=='Plant'?1:3;b(c||'#bd694b',0,.22,0,n==1?.51:1.4,.44,.47,n==1?cyl:cube)
for(let j=0;j<n;j++)for(let i=0;i<8;i++){let a=i*2.4;b(i%2?'#448157':'#83a64a',(j-1)*(n>1?.44:0)+.19*Math.cos(a),.6+i*.04,.19*Math.sin(a),.14,.28,.13,stone).rotation.z=Math.cos(a)*.75}}
if(k=='Rug'){b(c||'#ae5f45',0,.012,0,2.3,.023,1.6);for(let a of [-1,1])for(let j=0;j<2;j++)b(ivory,a*(.97-j*.09),.025,0,.04,.005,1.57)}
let status=on?glow:dark,body=c||'#62877d'
if(k==='Desk'||k==='Console'){
 legs(.65,.29,.76);b(k==='Desk'?t:steel,0,.78,0,1.52,.09,.75)
 b(steel,0,1,-.21,.1,.41,.09)
 b(dark,0,1.26,-.22,1.15,.64,.07);b(on?'#246572':dark,0,1.26,-.175,1.06,.55,.02)
 if(on)for(let i=0;i<8;i++)b(i%3?ivory:trim,i*.12-.43,1.18,-.159,.073,.17+.11*Math.sin(i*4),.01)
 b(steel,0,.845,.12,.67,.05,.23);for(let j=0;j<3;j++)b(ivory,0,.874,.05+j*.065,.6,.01,.025)
}
if(k==='Lounger'||k==='Ottoman'){
 legs(.3,.25,.22);b(wood,0,.22,0,.73,.15,.63);b(c||'#c97d58',0,.38,0,.76,.24,.65)
 if(k==='Lounger'){b(c||'#c97d58',0,.74,-.35,.91,.91,.23).rotation.x=-.14
 for(let a of [-1,1])b(c||'#dc936d',a*.39,.51,0,.17,.32,.88);b(ivory,0,.71,-.13,.49,.33,.18).rotation.x=-.2}}
if(k==='Bunks'){
 for(let s of [-1,1])for(let v of [-1,1])b(t,.51*s,1,v*.99,.09,2,.09)
 for(let h of [.27,1.51]){b(t,0,h,0,1.1,.15,2.05);b(ivory,0,h+.12,0,.97,.14,1.94);b(body,0,h+.19,.28,.98,.1,1.35);b(ivory,0,h+.26,-.71,.78,.13,.36)}
 for(let i=0;i<6;i++)b(wood,0,.23+i*.27,1,.99,.06,.08)}
if(k==='Wardrobe'||k==='Fridge'){
 let fridge=k==='Fridge',w=fridge?.82:1.5,h=fridge?1.86:2.18
 b(fridge?steel:wood,0,h/2,0,w,h,.58)
 for(let v of [-1,1]){
 b(c||(fridge?ivory:oak),fridge?0:v*.37,h/2+(fridge?v*.46:0),.3,fridge?.8:.72,fridge?.895:h-.06,.06)
 b(steel,fridge?-.28:v*.09,h/2+(fridge?v*.32:0),.35,.045,.38,.05)}
}
if(k==='Sink'||k==='Bathtub'){
 let bath=k==='Bathtub',w=bath?1.78:1.2,h=bath?.57:.94,d=bath?.84:.66
 b(body,0,h*.4,0,w-.03,h*.8,d-.03);b(ivory,0,h-.09,0,w,.18,d)
 b(on?'#79bbbf':'#c9c3b1',0,h+.004,0,w-.19,.01,d-.19);b(steel,0,h+.13,-d*.4,.055,.26,.055)
 b(steel,0,h+.26,-.14,.055,.05,.27)}
if(k==='Piano'){
 b(c||'#553c34',0,.61,-.1,1.43,1.22,.43);b(wood,0,.69,.15,1.44,.12,.34)
 for(let i=0;i<24;i++){b(ivory,-.66+i*.057,.78,.17,.054,.06,.28);if(i%7!=2&&i%7!=6)b(dark,-.635+i*.057,.83,.1,.026,.05,.14)}
 for(let i of [-1,1])b(t,.66*i,.34,.23,.09,.68,.09)}
if(k==='Aquarium'){
 b(t,0,.39,0,1.43,.78,.51);b(on?'#297c8b':'#304444',0,1.15,-.24,1.43,.75,.05);b(steel,0,1.55,0,1.46,.1,.56)
 for(let j=0;j<6;j++){b(j%2?gold:ivory,.45*Math.sin(j*3.8),.94+j*.086,.07,.12,.055,.045,stone);b('#7ca15d',j*.24-.57,.91,-.1,.06,.16,.05,stone)}
 b(glass,0,1.15,0,1.42,.73,.5)}
if(fixtures.includes(k)){
 let y={Pendant:2.15,Neon:2.64,Lantern:.49,Globe:1.19}[k],col=c||({Pendant:'#ffb560',Neon:'#86cdff',Lantern:'#ff9756',Globe:'#ffddb0'})[k]
 let bright=on?(mats['lit'+col]??=new T.MeshBasicMaterial({color:col})):steel
 if(k==='Pendant'){b(steel,0,2.51,0,.04,.55,.04,cyl);b(t,0,2.29,0,.62,.31,.62,pine);b(bright,0,2.1,0,.16,.14,.16,stone)}
 if(k==='Neon'){for(let v of [-1,1]){b(steel,0,2.74,v*.14,1.66,.09,.08);b(bright,0,y,v*.14,1.58,.12,.07)}}
 if(k==='Lantern'){b(bright,0,.44,0,.3,.64,.3,cyl);for(let h of [.1,.8])b(steel,0,h,0,.4,.1,.4,cyl);for(let v of [-1,1])b(steel,.16*v,.45,0,.03,.76,.03)}
 if(k==='Globe'){b(steel,0,.04,0,.4,.08,.4,cyl);b(wood,0,.55,0,.06,1.1,.06,cyl);b(bright,0,y,0,.21,.21,.21,stone)}
 if(on&&!thumb){let l=new T.PointLight(col,8,5,1.5);l.position.y=y-.14;g.add(l)}
}
if(k==='Pump'){
 b(steel,0,.085,0,1.12,.17,.77)
 b(body,-.19,.43,0,.57,.51,.59)
 for(let i=0;i<5;i++)b(steel,-.41+i*.105,.45,0,.042,.58,.62)
 b('#428db2',.25,.5,.04,.61,.42,.61,cyl).rotation.x=Math.PI/2
 b(steel,.25,.5,.27,.42,.09,.42,cyl).rotation.x=Math.PI/2
 b(status,.25,.5,.33,.22,.055,.22,cyl).rotation.x=Math.PI/2
 b('#67adbf',.26,.96,0,.16,.58,.16,cyl)
 b('#67adbf',.04,1.22,0,.16,.59,.16,cyl).rotation.z=Math.PI/2
 for(let y of [.86,1.14])b(steel,.26,y,0,.23,.061,.23,cyl)
 b(steel,-.23,.92,0,.41,.33,.32)
 b(status,-.23,.95,.166,.27,.109,.035)
}
if(k==='Cistern'||k==='Nuclear'||k==='Scrubber'){
 let w={Nuclear:1.61,Cistern:1.2,Scrubber:.74}[k]
 b(body,0,1.1,0,w,2.14,w,cyl)
 for(let y of [.15,.65,1.57,2.09])b(steel,0,y,0,w+.04,.115,w+.04,cyl)
 for(let i=0;i<12;i++) {let a=i*Math.PI/6;b(on?(k==='Cistern'?'#80cfe3':glow):dark,Math.sin(a)*w*.5,1.1,Math.cos(a)*w*.5,.07,.76,.06).rotation.y=a}
 b(steel,0,2.27,0,w*.76,.18,w*.76,cyl)
 if(k==='Cistern'){
  b(steel,0,1.1,.63,.29,1.52,.075)
  for(let i=0;i<9;i++)b(on&&(!state||flowState.tank*9>i*flowState.tankSize)?'#62dbff':'#192e3d',0,.48+i*.155,.68,.205,.113,.035)
 }
}
if(['Ventilator','Battery','Geothermal','Recycler','Purifier'].includes(k)){
 let w=extraDims[k][0]-.04,d=extraDims[k][1]-.08
 b(body,0,.77,0,w,1.54,d);b(steel,0,1.55,0,w+.04,.09,d+.03)
 b(steel,0,1.31,d/2,w*.9,.25,.05);for(let i=-1;i<=1;i++)b(status,i*.19,1.31,d/2+.032,.12,.07,.03)
 if(k==='Ventilator')for(let v of [-1,1]){
 b(steel,v*.345,.71,d/2,.64,.08,.64,cyl).rotation.x=Math.PI/2
 for(let n=0;n<4;n++){
 let blade=b(concrete,v*.345,.71,d/2+.05,.58,.055,.038)
 blade.userData.phase=blade.rotation.z=n*Math.PI/4
 if(state==='Online'&&!thumb)rotors.push(blade)
 }
 }else if(k==='Battery')for(let j=0;j<5;j++){b(dark,0,.2+.2*j,d/2,.84,.16,.05);b(on&&(!state||flowState.charge*5>j*flowState.capacity)?glow:steel,-.29,.2+.2*j,d/2+.03,.13,.04,.015)}
 else for(let j=-1;j<=1;j++){b(k==='Geothermal'?trim:'#89c0c8',j*w*.28,.66,d*.4,.21,.97,.21,cyl);for(let y of [.24,1])b(steel,j*w*.28,y,d*.4,.225,.09,.225,cyl)}
}
if(k==='Intercom'){b(steel,0,.55,0,.14,1.1,.14);b(steel,0,.04,0,.53,.08,.44);b(body,0,1.31,0,.52,.61,.23);b(dark,0,1.38,.12,.4,.29,.04);b(status,0,1.16,.13,.16,.055,.04)}
if(k==='Hydroponics'||k==='Orchard'||k==='Pantry'){
 let food=k==='Pantry',w=extraDims[k][0]-.09
 for(let v of [-1,1])b(food?t:steel,v*w/2,1,0,.07,2,.58)
 for(let h of [.2,1,1.91]){
 b(food?t:body,0,h,0,w,.13,.61)
 if(!food)b(status,0,h-.08,0,w*.88,.032,.29)
 if(h>1)continue
 for(let j=-2;j<=2;j++){
 let x=j*w*.18
 if(food){b(j%2?gold:body,x,h+.25,0,.18,.35,.22,cyl);b(ivory,x,h+.44,0,.18,.05,.22,cyl)}
 else{b(wood,x,h+.17,0,.21,.19,.21,cyl)
 for(let v of [-1,1])b(on?'#72ac4b':'#526c49',x+.07*v,h+.39,0,.115,.22,.15,stone).rotation.z=-v*.49
 if(k==='Orchard')b(gold,x,h+.43,.13,.09,.09,.09,stone)}
 }}}

if(['Lamp','Ceiling','Strip'].includes(k)){
let h=k=='Lamp'?1.55:2.61,w=k=='Strip'?1.44:.44
if(k=='Lamp'){b(dark,0,.05,0,.4,.1,.4,cyl);b(wood,0,.75,0,.055,1.5,.055,cyl)}
else b(dark,0,2.74,0,w+.06,.12,.34)
b(on?glow:dark,0,h,0,w,k=='Lamp'?.39:.15,.34,k=='Strip'?cube:cyl)
if(on&&!thumb){let l=new T.PointLight(c||(k=='Strip'?'#b2e7ff':'#ffb859'),9,5,1.6);l.position.y=h-.22;g.add(l)}}
return g}
const safetyGlass=new T.MeshStandardMaterial({color:'#659ca3',transparent:true,opacity:.47,roughness:.18})
const portal=new T.MeshBasicMaterial({visible:false}),glass=new T.MeshStandardMaterial({color:'#95c2ce',transparent:true,opacity:.27})
const thumbs={},studio=new T.Scene(),lens=new T.OrthographicCamera(-1.25,1.25,1,-1,.01,40)
studio.add(hemi.clone(),sun.clone());R.setSize(192,154)
function thumb(k){if(thumbs[k])return thumbs[k]
let g=model({k},true);studio.add(g);let box=new T.Box3().setFromObject(g),mid=box.getCenter(new V())
lens.position.copy(mid).add(new V(4,3.1,7));lens.lookAt(mid);lens.updateMatrixWorld()
let bound=new T.Box3().setFromObject(g).applyMatrix4(lens.matrixWorldInverse).getSize(new V());lens.zoom=Math.min(2.32/bound.x,1.82/bound.y);lens.updateProjectionMatrix()
R.render(studio,lens);studio.remove(g);return thumbs[k]=canvas.toDataURL()}
Object.values(groups).flat().forEach(thumb)
let section='Power',pageIndex=0
const delta=n=>(n>0?'+':'')+Number(n.toFixed(1))
let elapsed=0,lastTick=0,previousProject,rotors=[]
function meterBar(){
 const r=flowState,f=r.floors[level],s=network(project)
 const e=clear('#meters')
 for(let [name,pic,value] of [['Power',Zap,r.draw+'/'+r.load],['Water',Droplet,r.used+'/'+r.need],['Air',Wind,surface?'Outside':f.quality+'%']]){
  let b=button(e,name+' details',pic,()=>systems(name),value)
  if(name==='Power'&&r.draw<r.load||name==='Water'&&r.used<r.need||name==='Air'&&f.area&&f.cover<1&&!surface)b.classList.add('limited')
 }
 button(e,'Live systems',Settings2,()=>systems('Power'),'Live')
}
function floorLink(parent,i,key,report,action){
 const l=project.levels[i],active=!!l[key],f=report.floors[i]
 const [label,pic,live,missing]={
  conduit:['Conduit',Zap,report.power+report.charge,'No power'],
  pipe:['Water pipe',Droplet,report.water+report.tank,'No supply'],
  duct:['Air duct',Wind,report.a.Ventilator,'No airflow']
 }[key]
 const subtitle=!active?'+ Install':!live?missing:key==='duct'&&f.area?Math.round(f.cover*100)+'% served':'Connected'
 let b=button(parent,(active?'Remove ':'Install ')+(key==='conduit'?'power conduit':label.toLowerCase())+' B'+(i+1),pic,()=>action(()=>l[key]=!active),'<span>'+label+'<small>'+subtitle+'</small></span>',active)
 b.classList.add('linkbox');if(active&&!live)b.classList.add('standby')
}
function floorReading(f,i){
 return 'B'+(i+1)+' · '+f.draw+'/'+f.load+' power · '+f.flow+'/'+f.need+' water · '+f.quality+'% air'+(f.waiting?' · '+f.waiting+' waiting':'')
}
function systems(name=section){
 section=name
 const s=network(project),r=flowState,a=r.a,f=r.floors[level]
 popup('Shelter systems','')
 dlg.classList.add('systems')
 const row=()=>{let e=document.createElement('div');e.className='row';dlg.append(e);return e}
 let tabs=row()
 for(let key of ['Floors',...Object.keys(catalog)])button(tabs,key,null,()=>systems(key),key,key===section)
 const act=fn=>{let scroll=dlg.scrollTop;record();fn();refresh();systems();dlg.scrollTop=scroll}
 dlg.insertAdjacentHTML('beforeend','<small id="tickLabel"></small>')
 clockLabel()
 const floorPanel=i=>{
  const fl=r.floors[i]
  let header=document.createElement('div');header.className='floorline'
  header.dataset.floor=i;header.textContent=floorReading(fl,i)
  dlg.append(header)
  let linkRow=row()
  for(let key of ['conduit','pipe','duct'])floorLink(linkRow,i,key,r,act)
  const issues=new Set()
  for(let o of project.levels[i].items){
   let reason=r.status.get(o)
   if(reason&&reason!=='Online'&&reason!=='Off'&&reason!=='Idle')issues.add(o.k+' · '+reason)
  }
  if(issues.size){let note=document.createElement('small');note.textContent=[...issues].join(' / ');dlg.append(note)}
 }
 if(section==='Floors'){
  button(dlg,'Done',null,()=>dlg.close(),'Done')
  project.levels.forEach((_,i)=>floorPanel(i));return
 }
 floorPanel(level)
 const summary={
 Power:[['Generation · '+s.weather,r.power+' units'],['Served / requested',r.draw+' / '+r.load],['Battery',r.charge+' / '+r.capacity],['Battery / sec',delta(r.nextCharge-r.charge)]],
 Air:[['Ducted / dug',r.connected+' / '+r.area+' m²'],['Airflow / ducted',r.air+' / '+r.connected+' m²'],['Filtered air',r.filtered+' m²'],['B'+(level+1)+' air target',f.target+'%']],
 Water:[['Pump + recycled',6*a.Pump+' + '+r.treated],['Served / requested',r.used+' / '+r.need],['Cistern',r.tank+' / '+r.tankSize],['Tank / sec',delta(r.nextTank-r.tank)]],
 Food:[['Harvest / 10s',r.yieldFood],['Pantry',Math.min(s.food,r.storage)+' / '+r.storage]],
 Security:[['Visitor chime',a.Intercom?'On':'Off'],['Entry log',a.Console?'On':'Off']]
 }
 dlg.insertAdjacentHTML('beforeend','<div class="floorline">Shelter totals · All floors</div>');let stats=document.createElement('div');stats.className='stats';dlg.append(stats)
 for(let [key,value] of summary[section])stats.insertAdjacentHTML('beforeend','<div>'+key+'<strong>'+value+'</strong></div>')
 if(section==='Power'){
  let weather=row()
  for(let w of ['Sun','Wind','Night'])button(weather,w,null,()=>act(()=>{s.weather=w;s.dynamic=false}),w,!s.dynamic&&s.weather===w)
  button(weather,'Weather rotation',null,()=>act(()=>{s.dynamic=!s.dynamic}), 'Rotate',s.dynamic)
  let sources=row()
  for(let k of ['solar','wind'])button(sources,k==='solar'?'Solar array':'Wind turbine',null,()=>act(()=>s[k]=!s[k]),(k==='solar'?'Solar':'Wind')+' · '+(s[k]?r[k]+' units':'+ Install'),s[k])
  dlg.insertAdjacentHTML('beforeend','<small>Power priority during shortages</small>')
  const priorities=row()
  for(let priority of ['Water','Air','Lights'])button(priorities,priority+' first',null,()=>act(()=>s.priority=priority),priority+' first',(s.priority||'Water')===priority)
  dlg.insertAdjacentHTML('beforeend','<small>Generators share power. Batteries store surplus and discharge before devices pause. Rotate changes weather every 10 seconds. Supply and demand are shown per 10 seconds.</small>')
 }
 if(section==='Air'){
  dlg.insertAdjacentHTML('beforeend','<small>Place a ventilator. Floors connect automatically. Airflow is shared by dug area. Full coverage targets 80% air quality. Scrubbers raise the target to 100%. Quality changes by up to 1 point per second.</small>')
 }
 if(section==='Food'||section==='Air')dlg.insertAdjacentHTML('beforeend','<small>At 80% air quality with full airflow, crops gain 25% yield, rounded up per floor. B'+(level+1)+' bonus · '+(f.harvest-f.crops)+(f.harvest-f.crops===1?' portion':' portions')+'.</small>')
 if(section==='Security'){
  let row1=row()
  for(let k of ['Welcome','Private'])button(row1,k,null,()=>act(()=>s.access=k),k,(s.access||'Welcome')===k).disabled=!a.Intercom
  button(dlg,'Ring intercom',null,()=>{tone(660,.6);act(()=>logEvent(project,s.access==='Private'?'Visitor · Privacy mode':'Visitor · Welcome chime'))},a.Intercom?'Simulate a visitor':'Place an intercom to manage visitors').disabled=!a.Intercom
  if(a.Console)dlg.insertAdjacentHTML('beforeend','<small>'+ (s.events.length?s.events.join(' · '):'No visits logged yet')+'</small>')
 }
 if(section==='Water')dlg.insertAdjacentHTML('beforeend','<small>Pumps feed all piped floors. Cisterns save unused water. A recycler and purifier return the previous second’s used water. Available to recycle · '+r.waste+' units.</small>')
 let list=document.createElement('div');list.className='kits';dlg.append(list)
 for(let k of catalog[section]){
  button(list,'Place '+k,null,()=>{dlg.close();if(surface)setFloor(0);choose('Systems',k);if(!count(L))say('Dig an area first, then choose Systems')},'<img src="'+thumbs[k]+'"><span><b>'+k+' · '+a[k]+' active in shelter</b>'+notes[k]+'</span><strong>+</strong>')
 }
 let controls=row()
 button(controls,'Done',null,()=>dlg.close(),'Done')

}
function renewables(b){
 let s=network(project)
 if(s.solar)for(let x of [-4.68,-2.85]){
  for(let z of [-.35,1.25]){
   b(steel,x,.57,z,.12,1.15,.12)
   b(steel,x,1.14,z,1.78,.1,1.5).rotation.x=.25
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)b(j?'#284976':'#426690',x+i*.335,1.21-j*.114,z+j*.454,.312,.048,.443).rotation.x=.25
  }
 }
 if(s.wind){
  b(steel,4,.17,-.95,.86,.34,.86,cyl);b(ivory,4,2.16,-.95,.24,4.22,.24,cyl)
  b(steel,4,4.27,-.95,.46,.43,.74)
  for(let i=0;i<3;i++){let a=i*2*Math.PI/3+.2;b(ivory,4+Math.sin(a)*.91,4.27+Math.cos(a)*.91,-.52,.18,1.86,.09).rotation.z=-a}
  b(trim,4,4.27,-.46,.19,.19,.19,stone)
 }
}

const blank=()=>({levels:[fresh()],spawn:null})
let db,storageFault=false,atTitle=true
try{db=readGame(localStorage)}catch{storageFault=true;db=readGame({getItem:()=>null})}
let project=blank(),level=0,L=project.levels[0],past=[],future=[],cat='Build',tool='Room',rot=0,finish='Oak',sel,moving,cut=1,lines=true,walking=false,paused=false,dirty=true
let angle=.67,target=angle,zoom=1,goal=1,pan=new V(),yaw=0,pitch=0,height=0,vy=0,keys={},vx=0,vz=0,focus,origin,drag,ghost=new T.Group(),lastStep=0,top=false
scene.add(ghost)
db.projects.forEach(migrate)
if(!count(L))tool='Dig'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),edge=o=>['Wall','Door','Window'].includes(o.k),snap=n=>Math.floor(n)+.5,copy=structuredClone
let menuBack=null
const where=p=>p.view?.surface?'Surface':'B'+((p.view?.level||0)+1)
function capture(){
 if(atTitle)return
 project.view={level,surface,walking,angle,zoom,top,cut,lines,pan:pan.toArray(),elapsed,
  ...(walking?{pos:fp.position.toArray(),yaw,pitch,flight,ground,buildLevel,buildSurfaceMode}:{})}
 project.modified=Date.now()
}
function storeGame(){
 if(storageFault)return false
 try{localStorage.setItem('haven',JSON.stringify(db));return true}catch{return false}
}
function save(){
 capture()
 const ok=storeGame()
 $('#info').innerHTML=ok?icon(CloudCheck)+'Autosaved':'Save unavailable'
 if(!ok&&!atTitle)say('Unable to save locally. Check browser storage.')
 return ok
}
function notice(message){
 dlg.querySelector('.warning')?.remove()
 const note=document.createElement('p');note.className='warning';note.textContent=message;note.role='alert';dlg.prepend(note)
}
function commit(action){
 const oldSlot=db.slot,oldProjects=db.projects.slice(),oldSaves=db.saves.slice()
 action()
 if(storeGame())return true
 db.slot=oldSlot;db.projects=oldProjects;db.saves=oldSaves
 notice('Could not save. Check available browser storage. Your current game is still open.')
 return false
}
function launch(slot){
 dlg.close();menuBack=null;atTitle=false;paused=false;keys={};drag=origin=sel=moving=focus=flight=null
 past=[];future=[];db.slot=slot;project=db.projects[slot]
 const v=project.view||{}
 level=Math.min(v.level||0,project.levels.length-1);L=project.levels[level]
 surface=!!v.surface;walking=!!v.walking
 cat='Build';tool=count(L)?'Room':'Dig';rot=0;pageIndex=0;finish='Oak';section='Power'
 zoom=goal=v.zoom||1;angle=target=v.angle??.67;top=!!v.top;cut=v.cut??1;lines=v.lines??true
 pan.fromArray(v.pan||[0,0,0]);elapsed=(v.elapsed||0)%1;previousProject=project;lastTick=performance.now()
 document.body.classList.remove('titleScreen','photo')
 $('main').hidden=walking;$('#walk').hidden=!walking;$('#prompt').textContent=''
 if(walking){
  buildLevel=v.buildLevel??level;buildSurfaceMode=!!v.buildSurfaceMode;ground=v.ground??-level*rise
  flight=v.flight??null;yaw=v.yaw;pitch=v.pitch;vy=vx=vz=height=0
  fp.position.fromArray(v.pos);fp.position.y=ground+1.62;lock()
 }else document.exitPointerLock?.()
 refresh();fade();audio()
 if(!storageFault)say(project.name+' · '+where(project))
}
function titleScreen(){
 if(!atTitle&&!save()){notice('Could not autosave. Free some browser storage before leaving.');return}
 atTitle=true;paused=true;walking=false;keys={};document.exitPointerLock?.()
 document.body.classList.remove('photo');document.body.classList.add('titleScreen')
 $('main').hidden=true;$('#walk').hidden=true;$('#toast').textContent=''
 // Render the title screen from a disposable diorama, separate from saved projects.
 project=blank();network(project).solar=true;network(project).wind=true
 project.entry={style:'Hillside',paint:'#366d5f',door:'Vault'}
 level=0;surface=true;pan.set(0,0,0);zoom=goal=1;angle=target=.58;top=false;rebuild()
 mainMenu()
}
function menuPage(heading,back,body=''){
 popup(heading,body);dlg.classList.add('menuPage');menuBack=back;dlg.scrollTop=0
}
function menuItem(label,pic,fn,primary=false,detail=''){
 const b=button(dlg,label,pic,fn)
 b.className='action'+(primary?' primary':'')
 const span=document.createElement('span');span.textContent=label
 if(detail){const small=document.createElement('small');small.textContent=detail;span.append(small)}
 b.append(span);return b
}
function mainMenu(){
 menuPage('',()=>{});dlg.classList.add('splash')
 dlg.innerHTML='<div class="identity">'+icon(Layers)+'<span>Haven Below</span></div>'
 const current=db.projects[db.slot]
 if(current)menuItem('Continue',Play,()=>launch(db.slot),true,current.name+' · '+where(current))
 menuItem('New Game',Plus,newGame,!current)
 menuItem('Load Game',FolderOpen,()=>libraryMenu(false)).disabled=!db.projects.length&&!db.saves.length
 menuItem('Settings',Settings,()=>settings(mainMenu))
 menuItem('How to Play',CircleHelp,()=>helpMenu(mainMenu))
 if(storageFault)notice('Browser saves could not be read. Saving is disabled to protect your data.')
}
function resumeGame(){
 menuBack=null;dlg.close();paused=false;keys={};lastTick=performance.now()
 if(walking)resume()
}
function gameMenu(){
 cancelInput()
 paused=true;keys={};origin=drag=null;ghost.clear();dirty=true;document.exitPointerLock?.()
 document.body.classList.remove('photo')
 menuPage('Game paused',resumeGame)
 menuItem('Resume',Play,resumeGame,true,project.name+' · '+(surface?'Surface':'B'+(level+1)))
 if(walking)menuItem('Return to Build',Hammer,()=>{paused=false;menuBack=null;leave()})
 menuItem('Save Game',Save,()=>libraryMenu(true))
 menuItem('Load Game',FolderOpen,()=>libraryMenu(false))
 menuItem('New Game',Plus,newGame)
 menuItem('Settings',Settings,()=>settings(gameMenu))
 menuItem('How to Play',CircleHelp,()=>helpMenu(gameMenu))
 menuItem('Main Menu',House,titleScreen)
}
function rootMenu(){if(atTitle)mainMenu();else gameMenu()}
function helpMenu(back){
 menuPage('How to play',back)
 dlg.insertAdjacentHTML('beforeend','<p><b>Build</b> · Drag Dig from the gold markers, then place rooms and furnishings. Dig both gold tiles and choose Wall → Fit entrance for a door and wall. Choose the wall material to add concrete or reinforcement. Use the options above Door or Window to change width, frame and glazing. Dig 12 m² to unlock another basement. On touchscreens, pinch to zoom, slide two fingers to pan or twist to rotate. Tap View for camera controls. On desktop use R to rotate, right-drag to pan and scroll to zoom.</p><p><b>Systems</b> · Place a generator, pump and ventilator. Every floor connects automatically. Add batteries and cisterns to buffer shortages. Tap Systems to inspect demand or disconnect a floor.</p><p><b>Explore</b> · Walk with WASD, look with the mouse, interact with E and return with B. On touchscreens, use the left stick to walk and swipe to look. Tap Jump or Interact.</p><p><b>Menu</b> · Press Esc or tap the menu icon. Ctrl / ⌘ + S opens Save Game. Your saves stay in this browser.</p>')
 menuItem('Back',ArrowLeft,back)
}
function nameForm(heading,prompt,initial,confirm,fn,back){
 menuPage(heading,back,prompt)
 const field=document.createElement('input');field.type='text';field.maxLength=40;field.setAttribute('aria-label','Name');field.value=initial;field.autocomplete='off';dlg.append(field)
 const submit=()=>{const name=field.value.trim();if(!name){notice('Choose a name first.');field.focus();return}fn(name)}
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}}
 menuItem(confirm,heading==='New Game'?Play:Save,submit,true);menuItem('Cancel',ArrowLeft,back);field.focus();field.select()
}
function newGame(){
 nameForm('New Game','Name your shelter. Your other games will stay in Load Game.',uniqueName(db.projects,'My shelter'),'Start Game',name=>{
  if(!atTitle)capture()
  if(commit(()=>addGame(db,blank(),name)))launch(db.slot)
 },rootMenu)
}
function describe(p){
 const size=p.levels.reduce((n,l)=>n+count(l),0)
 const date=p.modified?new Date(p.modified).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Earlier save'
 return where(p)+' · '+size+' m² · '+date
}
function libraryMenu(writing){
 const back=()=>libraryMenu(writing)
 menuPage(writing?'Save Game':'Load Game',rootMenu,writing?'Manual saves keep a separate copy of your shelter.':'Autosaves resume your game. A manual save opens in a new copy.')
 if(writing)menuItem('New Save',Plus,()=>nameForm('Save Game','Choose a name for this checkpoint.',uniqueName(db.saves,project.name),'Save',name=>writeSave(name),back),true)
 menuItem('Back',ArrowLeft,rootMenu)
 function entries(title,list){
  if(!list.length)return
  const group=document.createElement('h3');group.textContent=title;dlg.append(group)
  for(let p of [...list].sort((a,b)=>(b.modified||0)-(a.modified||0))){
   const index=list.indexOf(p),manual=list===db.saves
   const line=document.createElement('div');line.className='saveLine'
   const pick=menuItem(p.name,manual?Save:CloudCheck,()=>{
    if(writing){
     menuPage('Overwrite save?',back,'Replace “'+escapeText(p.name)+'” with your current game?')
     menuItem('Overwrite',Save,()=>writeSave(p.name,index),true);menuItem('Cancel',ArrowLeft,back);return
    }
    if(!atTitle)capture()
    if(manual){
     if(commit(()=>addGame(db,p,p.name)))launch(db.slot)
    }else if(commit(()=>{db.slot=index}))launch(index)
   },false,describe(p))
   line.append(pick)
   if(!writing&&(atTitle||manual||index!==db.slot)){
    button(line,'Delete '+p.name,Trash2,()=>{
     menuPage('Delete save?',back,'Permanently delete “'+escapeText(p.name)+'” from this browser?')
     menuItem('Cancel',ArrowLeft,back,true)
     menuItem('Delete save',Trash2,()=>{if(commit(()=>removeSave(db,list,index)))back()})
    })
   }
   dlg.append(line)
  }
 }
 if(!writing)entries('Autosaves',db.projects)
 entries('Manual saves',db.saves)
}
function escapeText(str){let node=document.createElement('span');node.textContent=str;return node.innerHTML}
function writeSave(name,index=-1){
 capture()
 if(commit(()=>{
  const item=checkpoint(project,index<0?uniqueName(db.saves,name):name)
  if(index<0)db.saves.unshift(item);else db.saves[index]=item
 })){resumeGame();say('Game saved · '+name)}
}
function record(){past.push(copy(project));past.splice(0,Math.max(0,past.length-Math.max(2,Math.min(80,Math.floor(3000000/JSON.stringify(project).length)))));future=[]}
function rewind(a,b){if(!a.length)return;b.push(project);project=db.projects[db.slot]=a.pop();level=Math.min(level,project.levels.length-1);sel=moving=null;refresh()}
let timer
function say(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2700)}
let ac,hum
function audio(){if(!ac){ac=new AudioContext();hum=ac.createGain();hum.connect(ac.destination);for(let f of [55,82,111]){let u=ac.createOscillator();u.frequency.value=f;u.connect(hum);u.start()}}
hum.gain.setTargetAtTime((db.mute?0:db.vol)*(walking?.00042:.00012),ac.currentTime,.15)}
function tone(f=480,d=.15,v=.045,end=f*1.25){if(!ac||db.mute)return;let a=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,t+d);a.connect(g).connect(ac.destination);a.start();a.stop(t+d)}
document.addEventListener('pointerdown',audio,true)
function view(){R.shadowMap.needsUpdate=true;
let {width,depth,end}=bounds(L)
let factor=surface?1:Math.max(width/12,depth/10)
let scale=Math.max(24/innerWidth,16.6/Math.max(260,innerHeight-195))*factor/zoom
let w=innerWidth*scale/2,h=innerHeight*scale/2,offset=(innerWidth<700?23:43)*scale
if(!atTitle&&compact.matches){
 const short=innerHeight<=610
 scale=Math.max(20/innerWidth,14/Math.max(185,innerHeight-(short?146:330)))*factor/zoom
 w=innerWidth*scale/2;h=innerHeight*scale/2;offset=(short?19:16)*scale
}
if(atTitle){
 const mobile=innerWidth<760&&innerHeight>610
 const unit=mobile?Math.max(23/innerWidth,21/innerHeight):Math.max(31/innerWidth,18/innerHeight)
 w=innerWidth*unit/2;h=innerHeight*unit/2
 offset=mobile?h*.48:0
}
Object.assign(cam,{left:-w,right:w,top:h-offset+(surface?0:1.1),bottom:-h-offset+(surface?0:1.1)})
if(atTitle&&(innerWidth>=760||innerHeight<=610)){cam.left-=.32*w;cam.right-=.32*w}
let center=pan.clone();if(!surface)center.z+=(end-5)/2
cam.position.set(Math.sin(angle)*28,top?220:22,Math.cos(angle)*28).multiplyScalar(factor).add(center);cam.far=950;cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld()
for(const bank of banks.children)bank.scale.y=bank.userData.fitted?(!cut?1:cut===2?.07:Math.cos(angle)<0?.15:1):.08
world.children.forEach(g=>{let o=g.userData.item;if(o&&edge(o))g.scale.y=walking||!cut?1:cut==2?.07:(o.r%2?Math.sin(angle)*o.x:Math.cos(angle)*o.z)>0?.15:1})
dirty=true}
const compact=matchMedia('(max-width: 760px), (max-height: 610px), (pointer: coarse)')
const touchUI=()=>compact.matches||navigator.maxTouchPoints>0
function resize(){$('#back').textContent=touchUI()?'Build':'Build · B';R.setPixelRatio(Math.min(devicePixelRatio,1.65));R.setSize(innerWidth,innerHeight);fp.aspect=innerWidth/innerHeight;fp.updateProjectionMatrix();view()}
onresize=()=>{cancelInput();resize();if(!atTitle&&!walking)ui()};resize()
let lamps=[]
function nearbyLights(){
 if(lamps.length<=8)return
 let x=walking?fp.position.x:pan.x,z=walking?fp.position.z:pan.z+(bounds(L).end-5)/2
 const dist=m=>(m.parent.position.x-x)**2+(m.parent.position.z-z)**2
 lamps.sort((a,b)=>dist(a)-dist(b)).forEach((m,i)=>m.visible=i<8)
}
function rebuild(){
connectFloors(project);flowState=simulate(project);rotors=[]
L=project.levels[level];world.clear();ghost.clear()
lamps=[]
for(let o of L.items){let g=model(o);world.add(g);for(let child of g.children)if(child.isPointLight)lamps.push(child)}
nearbyLights()
if(project.spawn?.level===level)world.add(model(project.spawn))
terrainView()
modeView()}
function modeView(){strata.visible=!walking&&!surface;accessView();soil.forEach(m=>m.visible=false);scenery.forEach(m=>m.visible=surface);ghost.clear();for(let g of world.children)if(g.userData.item?.k=='Spawn')g.visible=!walking;grid.visible=!walking&&lines
hemi.intensity=walking&&!surface?1.2:1.66;sun.intensity=walking&&!surface?.35:2.12
$('#shadow').hidden=walking;view()}
function refresh(){rebuild();save();ui()}
function button(parent,name,i,fn,label='',active=false,id=''){
let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.innerHTML=(i?icon(i):'')+label;b.className=active?'active':'';if(id)b.id=id;b.onclick=()=>{tone();fn();b.blur()};parent.append(b);return b}
function clear(q){let e=$(q);e.replaceChildren();return e}
function choose(c,k=groups[c][0]||c){pageIndex=Math.floor(Math.max(0,groups[c].indexOf(k))/7);cat=c;tool=k;sel=moving=null;ghost.clear();dirty=true;ui()}
function ui(){
meterBar()
let e=clear('#logo');button(e,'Game menu',Menu,gameMenu,'Haven Below'+icon(ChevronDown),false,'brand')
e=clear('#history');button(e,'Undo',Undo2,()=>rewind(past,future)).disabled=!past.length;button(e,'Redo',Redo2,()=>rewind(future,past)).disabled=!future.length
e=clear('#right');let p=document.createElement('div');p.className='panel row';e.append(p)
button(p,'Sound',db.mute?VolumeX:Volume2,()=>{db.mute=!db.mute;audio();save();ui()},'',false,'sound')
if(compact.matches)button(p,'Camera controls',Eye,()=>{
 popup('View','Pinch to zoom · Slide two fingers to pan · Twist to rotate')
 for(const b of document.querySelectorAll('nav button')){
  const name=b.getAttribute('aria-label')
  button(dlg,name,null,()=>{dlg.close();b.click()},b.innerHTML+name,b.classList.contains('active'))
 }
 button(dlg,'Done',null,()=>dlg.close(),'Done')
},'View')
else button(p,'Settings',Settings,settings);button(e,'Explore',Footprints,enter,'Explore').className='primary'
e=clear('#level')
button(e,'Up a floor',ChevronUp,()=>change(-1)).disabled=surface
button(e,'Levels',Layers,levelsMenu,surface?'Surface':'Level B'+(level+1))
let add=!surface&&level+1===project.levels.length
button(e,add?'Unlock next basement':'Down a floor',add?(ready(project)?LockOpen:Lock):ChevronDown,()=>change(1)).disabled=add&&level+1>=MAX_LEVELS
button(e,'Customize entrance',Box,design,'Entrance')
document.body.classList.toggle('surface',surface)
let digUI=clear('#earth');digUI.hidden=surface
if(!surface){
 let {width,depth}=bounds(L),n=count(L),deep=level+1===project.levels.length
 button(digUI,'Expand floor',Expand,grow,width+' × '+depth+' m'+(L.growth<MAX_GROWTH?' · Expand':' · Max')).disabled=L.growth===MAX_GROWTH
 if(deep&&level+1<MAX_LEVELS)button(digUI,'Unlock B'+(level+2),ready(project)?LockOpen:Lock,nextFloor,ready(project)?'Unlock B'+(level+2):'B'+(level+2)+' · '+n+' / 12 m²',ready(project))
 else button(digUI,'Excavated area',Pickaxe,()=>choose('Build','Dig'),n+' m² dug')
}
e=clear('aside');Object.keys(groups).forEach((c,i)=>button(e,c,[MousePointer2,Hammer,Sofa,Leaf,Lightbulb,Settings2,Eraser][i],()=>c==='Systems'?systems():choose(c),c,cat==c))
e=clear('nav')
for(let list of [[['Zoom in',Plus,()=>magnify(1.2)],['Zoom out',Minus,()=>magnify(.83)],['Center',Scan,()=>{pan.set(0,0,0);goal=1;target=.67;top=false;view()}]],[['Rotate left',RotateCcw,()=>target-=Math.PI/2],['Rotate right',RotateCw,()=>target+=Math.PI/2],['Top view',ArrowUp,()=>{top=!top;view();ui()},top]],[['Grid',Grid2x2,()=>{lines=!lines;rebuild();ui()},lines],['Wall cutaway',Box,()=>{cut=(cut+1)%3;view();ui();say(['Full walls','Cutaway','Low walls'][cut])},!!cut]]]){
let d=document.createElement('div');d.className='panel col';e.append(d);for(let [name,i,fn,a] of list)button(d,name,i,fn,'',a)}
let scrollX=$('footer').scrollLeft;e=clear('footer');e.hidden=!groups[cat].length
let visible=groups[cat]
if(cat==='Systems'){visible=Object.values(catalog).find(k=>k.includes(tool))||catalog.Power;button(e,'Systems panel',Settings2,()=>systems(),'Overview')}
if(visible.length>7){
 let pages=Math.ceil(visible.length/7)
 button(e,'Next furniture page',Layers,()=>{pageIndex=(pageIndex+1)%pages;tool=visible[pageIndex*7];ui()},'More '+(pageIndex+1)+'/'+pages)
 visible=visible.slice(pageIndex*7,pageIndex*7+7)
}
for(let k of visible)button(e,k,null,()=>choose(cat,k),'<img src="'+thumbs[k]+'">'+k,k===tool)
e.scrollLeft=scrollX
 const active=e.querySelector('.active')
 if(active&&(active.offsetLeft<scrollX||active.offsetLeft+active.offsetWidth>scrollX+e.clientWidth))e.scrollLeft=active.offsetLeft-e.clientWidth/2+active.offsetWidth/2
 e=clear('#edit')
if(tool=='Dig'){
 let {half,end,width,depth}=bounds(L)
 button(e,'Dig entire floor',Pickaxe,()=>excavate(-half,-5,half,end),'Dig all · '+(width*depth-count(L))+' m²').disabled=count(L)===width*depth
}
const opening=sel?.k||tool
if(opening==='Door'||opening==='Window'){
 const opts=sel?openingStyle(sel):styles[opening]
 const label=opts.wide?(opening==='Door'?'Double':'Wide'):'Single'
 button(e,'Opening options',Settings2,()=>{
  const draft={...opts}
  const show=()=>{
   popup(opening+' options','Choose the width and frame. Wide openings use two adjacent wall sections.')
   function options(title,key,list){
    const heading=document.createElement('h4');heading.textContent=title;dlg.append(heading)
    const row=document.createElement('div');row.className='row';dlg.append(row)
    for(const [text,value] of list)button(row,text,null,()=>{draft[key]=value;show()},text,draft[key]===value)
   }
   options('Width','wide',[['Single · 1 m',false],[opening==='Door'?'Double · 2 m':'Wide · 2 m',true]])
   options(opening==='Door'?'Door & frame':'Frame','frame',[['Wood','Wood'],['Reinforced steel','Steel']])
   if(opening==='Window')options('Glass','laminated',[['Clear',false],['Reinforced glass',true]])
   button(dlg,'Apply',null,()=>{
    dlg.close()
    if(sel)fitOpening(sel,opening,draft,sel)
    else{styles[opening]=draft;ui()}
   },'Apply',true)
   button(dlg,'Cancel',null,()=>dlg.close(),'Cancel')
  }
  show()
 },label+' · '+opts.frame+(opts.laminated?' · Reinforced':''))
 if(!sel&&opts.wide&&open(L,-.5,-4.5)&&open(L,.5,-4.5))button(e,'Fit entrance',Hammer,()=>fitWideAtLanding(opening,opts),'Fit entrance')
}
if(tool==='Wall'||tool==='Room'||sel?.k==='Wall'){
 const chosen=sel?.build||(sel?'Plaster':wallBuild)
 button(e,'Wall material',Layers,()=>{
  popup('Wall material',sel?'Change this section, including its frame.':'Choose a finish before drawing. Trace an existing wall to upgrade it.')
  for(const type of ['Plaster','Concrete','Reinforced'])button(dlg,type,Box,()=>{
   dlg.close()
   if(sel){record();sel.build=type;delete sel.c;refresh()}
   else{wallBuild=type;ui()}
  },type==='Reinforced'?'Reinforced concrete':type,type===chosen)
  button(dlg,'Cancel',null,()=>dlg.close(),'Cancel')
 },chosen)
 if(tool==='Wall'&&open(L,-.5,-4.5)&&open(L,.5,-4.5))button(e,'Fit entrance',Hammer,fitEntrance,'Fit entrance')
}
if(tool=='Floor')for(let f in floors)button(e,f,null,()=>{finish=f;ui()},f,f===finish).style.borderBottom='5px solid '+floors[f]
if(sel){if(!edge(sel))e.append(sel.k)
if(sel.k!=='Spawn'){
if(!edge(sel)){button(e,'Move',Move,()=>{moving=sel;rot=sel.r;ui()});button(e,'Rotate',RotateCw,rotate)}
let color=document.createElement('input');color.type='color';color.value=sel.c||'#78a18d';color.onchange=()=>{record();sel.c=color.value;refresh()};e.append(color)
if(toggleable(sel))button(e,'Toggle',Lightbulb,()=>{record();toggle(sel)})}
button(e,'Delete',Trash2,()=>remove(sel))}
else if(dims[tool]&&!['Wall','Window','Door'].includes(tool)||tool=='Rug')button(e,'Rotate',RotateCw,rotate,'Rotate · R')
$('#hint').textContent=moving?'Click a new position · Esc cancels':({Dig:'Drag to dig · Start at the gold entrance markers',Room:'Drag on the grid to build a room',Wall:'Drag along a grid line · Tap a seam to fill one section',Door:'Click a wall · Choose Single or Double',Window:'Click a wall · Choose width, frame and glass',Floor:'Drag to paint the floor',Select:'Select an object to edit it',Erase:'Click an object to remove it',Spawn:'Click a clear spot in your starting room'})[tool]||'Click to place · R to rotate'

if(tool==='Dig'&&count(L))$('#hint').textContent='Drag to dig · '+count(L)+' m² excavated'
if(cat==='Systems')$('#hint').textContent=tool+' · Click to place · R to rotate'
if(!surface&&!count(L)&&tool!=='Dig')$('#hint').textContent='Choose Build → Dig to clear space first'
if(sel&&!moving&&flowState.status.has(sel))$('#hint').textContent=sel.k+' · '+flowState.status.get(sel)
if(touchUI()){
 const hint=$('#hint')
 hint.textContent=moving?'Tap to move · Select to cancel':hint.textContent.replace('Click','Tap').replace('R to rotate','tap Rotate to turn')
 if(hint.textContent.startsWith('Drag to dig · Start'))hint.textContent='Drag to dig · Pinch to zoom'
 const turn=e.querySelector('[aria-label="Rotate"]')
 if(turn&&!sel)turn.innerHTML=icon(RotateCw)+'Rotate'
}
if(surface)$('#hint').textContent='Customize the entrance or select B1 to build underground'
}
function setFloor(i){
 surface=i<0;level=Math.max(i,0);sel=moving=null;pan.set(0,0,0);zoom=goal=1
 if(!surface&&!count(project.levels[level])){cat='Build';tool='Dig'}
 refresh();say(surface?'Surface':'Level B'+(level+1))
}
function change(d){
 const i=surface?0:level+d
 if(i>=project.levels.length)return nextFloor()
 setFloor(i)
}
function nextFloor(){
 let n=project.levels.length
 if(n>=MAX_LEVELS)return say('B100 is the deepest level')
 if(!ready(project)){
  if(level!==n-1||surface)setFloor(n-1)
  choose('Build','Dig');return say('Dig '+(GOAL-count(project.levels.at(-1)))+' more m² on B'+n+' to unlock B'+(n+1))
 }
 record();unlock(project);setFloor(n)
}
function grow(){
 if(L.growth>=MAX_GROWTH)return say('Maximum floor size reached')
 record();expand(L);pan.set(0,0,0);zoom=goal=1;cat='Build';tool='Dig';sel=moving=null
 refresh();say('Expanded to '+bounds(L).width+' × '+bounds(L).depth+' m')
}
function excavate(x,z,u,v){
 if(covered(L,x,z,u,v))return say('Already excavated')
 let was=ready(project);record();let added=dig(L,x,z,u,v)
 tone(155,.32,.09,57);refresh()
 say(!was&&ready(project)?'B'+(project.levels.length+1)+' ready to unlock':added+' m² excavated')
}
function levelsMenu(){
 let n=project.levels.length
 popup('Levels · '+n+' / '+MAX_LEVELS,'Dig '+GOAL+' m² on the deepest level to unlock the next basement. Stairs and elevator stops connect automatically.')
 if(!surface)button(dlg,'Expand floor',Expand,()=>{dlg.close();grow()},'Expand · '+bounds(L).width+' × '+bounds(L).depth+' m').disabled=L.growth===MAX_GROWTH
 if(n<MAX_LEVELS)button(dlg,'Unlock basement',ready(project)?LockOpen:Lock,()=>{dlg.close();nextFloor()},ready(project)?'Unlock B'+(n+1):'B'+(n+1)+' locked · '+count(project.levels.at(-1))+' / 12 m²',ready(project))
 button(dlg,'Surface',ArrowUp,()=>{dlg.close();setFloor(-1)},'Surface',surface)
 project.levels.forEach((l,i)=>button(dlg,'B'+(i+1),Layers,()=>{dlg.close();setFloor(i)},'B'+(i+1)+'  ·  '+count(l)+' / '+bounds(l).width*bounds(l).depth+' m²',!surface&&level===i))
 button(dlg,'Done',null,()=>dlg.close(),'Done')}
function design(){
 if(!surface){setFloor(-1)}
 popup('Main entrance','One surface entrance leads to B1. The green escape hatch opens from below only.')
 dlg.classList.add('design')
 const e=project.entry
 for(let [key,title,choices] of [['style','Entrance',['Bunker','Hillside','Manhole']],['door','Inner door',['Steel','Reinforced','Vault']],['paint','Finish',['#437565','#48576d','#af5533','#cba453','#823f51']]]){
 let h=document.createElement('h4');h.textContent=title;dlg.append(h)
 let row=document.createElement('div');row.className='row';dlg.append(row)
 for(let value of choices){
 let b=button(row,value,null,()=>{record();e[key]=value;refresh();design()},key==='paint'?'':value,e[key]===value)
 if(key==='paint'){b.style.background=value;if(e[key]===value)b.textContent='✓'}
 }}
 button(dlg,'Done',null,()=>dlg.close(),'Done').className='primary'
 button(dlg,'Build B1',Layers,()=>{dlg.close();change(1)},'Build B1')}
function magnify(f){goal=clamp(goal*f,.55,5)}
function popup(title,body){cancelInput();menuBack=null;dlg.classList.remove('design','systems','menuPage','splash');dlg.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';if(!dlg.open)dlg.showModal()}
function settings(back=null){
 const done=typeof back==='function'?back:()=>{dlg.close();if(!atTitle)ui()}
 menuPage('Settings',done,'Movement and sound preferences apply to all shelters.')
for(let [k,name,max,min] of [['speed','Walk speed',6,1],['sense','Look sensitivity',6,1],['vol','Ambience',100,0]]){let l=document.createElement('label');l.innerHTML=name+'<input type=range min='+min+' max='+max+' value='+db[k]+'>';l.lastChild.oninput=e=>{db[k]=+e.target.value;audio();save()};dlg.append(l)}
button(dlg,'Sound effects',null,()=>{db.mute=!db.mute;audio();save();settings(back)},db.mute?'Enable audio':'Mute all audio')
menuItem('Done',ArrowLeft,done,true)}
function size(o){let [a,b]=o.wide?[2,.14]:dims[o.k]||({Rug:[2.3,1.6],Ceiling:[.44,.34],Strip:[1.44,.34],Neon:[1.66,.38],Pendant:[.62,.62]})[o.k]||[.1,.1];return o.r%2?[b,a]:[a,b]}
function overlap(a,b,pad=0){let [w,d]=size(a),[u,v]=size(b);return Math.abs(a.x-b.x)<(w+u)/2+pad-.001&&Math.abs(a.z-b.z)<(d+v)/2+pad-.001}
function valid(o){
let [w,d]=size(o),{half,end}=bounds(L)
if(o.wide)return [-.5,.5].every(d=>valid({...o,...shifted(o,d),wide:false}))
let clear=edge(o)?(o.r%2?open(L,o.x-.5,o.z)||open(L,o.x+.5,o.z):open(L,o.x,o.z-.5)||open(L,o.x,o.z+.5)):covered(L,o.x-w/2,o.z-d/2,o.x+w/2,o.z+d/2)
return clear&&Math.abs(o.x)+w/2<=half+.1&&o.z+d/2<=end+.1&&o.z-d/2>=-5.1&&(edge(o)||!(o.z<=-4.8&&Math.abs(o.x)<1))&&(!dims[o.k]||!L.items.some(b=>b!==moving&&b!==o&&dims[b.k]&&!(edge(b)&&edge(o))&&overlap(o,b)))}
function canWalk(x,z){
if(surface){
 if(Math.abs(x)>5.74||Math.abs(z)>4.72)return false
 let e=project.entry
 if(project.network?.solar&&x > -5.8&&x < -1.73&&z> -1.34&&z<2.25)return false
 if(project.network?.wind&&Math.hypot(x-4,z+.95)<.66)return false
 return e.style==='Manhole'||z>-2.98||Math.abs(x)>(e.style==='Hillside'?5:2.12)}
 if(z < -4.72){
 if(z> -5.24&&z< -4.765&&Math.abs(x)>.765)return false
 if(z<=-5.24&&!moveHall(x,z,level,flight,project.levels.length))return false
 if(z<=-5.31)return true
 }else if(Math.abs(x)>bounds(L).half-.26||z>bounds(L).end-.28)return false
if(z> -5.235&&!covered(L,x-.235,Math.max(-5,z-.235),x+.235,z+.235))return false
return !L.items.some(o=>{if(!dims[o.k]||o.k=='Door'&&o.on)return false
let [w,d]=size(o);return Math.abs(x-o.x)<w/2+.235&&Math.abs(z-o.z)<d/2+.235})}
function remove(o){if(!o)return;record();if(o===project.spawn)project.spawn=null;else L.items.splice(L.items.indexOf(o),1);sel=moving=null;refresh()}
function rotate(){if(sel&&!edge(sel)&&sel.k!='Spawn'&&!moving){let a={...sel,r:(sel.r+1)%4};if(!validIgnoring(a,sel))return say('Make a little more space');record();sel.r=a.r;refresh()}else rot=(rot+1)%4}
function validIgnoring(a,b){let old=moving;moving=b;let ok=valid(a);moving=old;return ok}
function point(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),tool==='Dig'?-.22:0),new V())}
function hit(){return ray.intersectObjects(world.children,true).find(h=>h.object.parent.userData.item)?.object.parent.userData.item}
function region(a,b){
let {half,end}=bounds(L)
let x=clamp(Math.floor(Math.min(a.x,b.x)),-half,half-1),z=clamp(Math.floor(Math.min(a.z,b.z)),-5,end-1),u=clamp(Math.ceil(Math.max(a.x,b.x)),x+1,half),v=clamp(Math.ceil(Math.max(a.z,b.z)),z+1,end)
if(tool=='Room'&&u-x==1&&v-z==1){x=clamp(x-1,-half,half-4);z=clamp(z-1,-5,end-3);u=x+4;v=z+3}
let entry=clamp(-1,x,u-1);let arr=[],across=Math.abs(a.x-b.x)>=Math.abs(a.z-b.z)
if(tool==='Wall'){
 if(Math.hypot(a.x-b.x,a.z-b.z)<.1)across=Math.abs(a.z-Math.round(a.z))<=Math.abs(a.x-Math.round(a.x))
 if(across)z=Math.round(a.z);else x=Math.round(a.x)
}
if(z===-5)entry=x<=0&&u>0?0:x<=-1&&u>-1?-1:null
for(let i=x;i<u;i++)if(tool!='Wall'||across){arr.push({x:i+.5,z,r:0,k:tool=='Room'&&i===entry?'Door':'Wall'});if(tool=='Room')arr.push({x:i+.5,z:v,r:0,k:z===-5&&entry===null&&i===Math.floor((x+u)/2)?'Door':'Wall'})}
for(let i=z;i<v;i++)if(tool!='Wall'||!across){arr.push({x,z:i+.5,r:1,k:'Wall'});if(tool=='Room')arr.push({x:u,z:i+.5,r:1,k:'Wall'})}
return {x,z,u,v,arr}}
function edgeAt(x,z,r){
 return L.items.find(o=>edge(o)&&o.r%2===r%2&&
  (r%2?o.x===x&&Math.abs(o.z-z)<(o.wide?1:.5):o.z===z&&Math.abs(o.x-x)<(o.wide?1:.5)))
}
function shifted(o,d){
 return {x:o.x+(o.r%2?0:d),z:o.z+(o.r%2?d:0),r:o.r}
}
function extension(o,point){
 const axis=o.r%2?'z':'x'
 const first=point[axis]<o[axis]?-1:1
 for(const d of [first,-first]){
  const p=shifted(o,d),neighbor=edgeAt(p.x,p.z,o.r)
  if(neighbor?.k!=='Wall')continue
  const mid=shifted(o,d/2)
  if(L.items.some(b=>edge(b)&&b.r%2!==o.r%2&&
    Math.abs(b.x-mid.x)+Math.abs(b.z-mid.z)===.5))continue
  return {mid,neighbor}
 }
}
function openingStyle(o){
 return {wide:!!o.wide,frame:o.frame||(o.build==='Concrete'||o.build==='Reinforced'?'Steel':'Wood'),laminated:!!o.laminated}
}
function fitOpening(o,k,config,p){
 if(!o||!edge(o))return say('Tap a wall section first')
 if(config.wide&&o.k!=='Wall'&&o.k!==k&&!o.wide)return say('Choose a pair of wall sections clear of other openings')
 const next={...o,k,...config}
 if(k!=='Window')delete next.laminated
 let extra,restore
 if(config.wide&&!o.wide){
  const join=extension(o,p)
  if(!join)return say('Needs two adjoining wall sections · Keep corners and openings clear')
  extra=join.neighbor;Object.assign(next,join.mid)
 }else if(!config.wide&&o.wide){
  const axis=o.r%2?'z':'x',offset=p[axis]<o[axis]?-.5:.5
  Object.assign(next,shifted(o,offset))
  restore={...shifted(o,-offset),k:'Wall',build:o.build}
 }
 if(k!==o.k||config.wide!==!!o.wide)delete next.on
 if(config.frame!==openingStyle(o).frame||o.k!==k)delete next.c
 record()
 if(extra)L.items.splice(L.items.indexOf(extra),1)
 if(restore)L.items.push(restore)
 L.items[L.items.indexOf(o)]=next
 if(sel===o)sel=next
 refresh()
}
function fitWideAtLanding(k,config){
 const plan={k,x:0,z:-5,r:0,build:wallBuild,...config}
 const old=[-.5,.5].map(x=>edgeAt(x,-5,0)).filter(Boolean)
 if(old.some(o=>o.k!=='Wall'))return say('Select the existing opening to edit it')
 if(!valid(plan)||L.items.some(o=>edge(o)&&o.r%2&&o.x===0&&o.z===-4.5))return say('Clear both entrance tiles first')
 record();L.items=L.items.filter(o=>!old.includes(o));L.items.push(plan);refresh()
}
function entrancePlan(){
 const cells=[-.5,.5].map(x=>edgeAt(x,-5,0))
 const hasDoor=cells.some(o=>o?.k==='Door')
 const doorIndex=cells[1]?0:1
 return cells.flatMap((o,i)=>o?[]:[{x:i-.5,z:-5,r:0,k:!hasDoor&&i===doorIndex?'Door':'Wall'}])
}
function fitEntrance(){
 const plan=entrancePlan()
 if(!plan.length)return say('Entrance filled · Tap Door on a wall to change it')
 if(!plan.every(valid))return say('Clear the entrance first')
 record()
 for(const o of plan)L.items.push({...o,build:wallBuild})
 refresh();say('Entrance fitted · '+wallBuild)
}
function place(p){
if(tool==='Dig'){let {x,z,u,v}=region(origin,p);return excavate(x,z,u,v)}
let o=hit(),placed
if(!count(L)&&tool!=='Select'&&tool!=='Erase')return say('Use Dig to clear the soil first')
if(moving||!['Room','Wall','Floor','Select','Erase','Door','Window','Spawn'].includes(tool)){
let item={...(moving||{k:tool}),x:Math.round(p.x*4)/4,z:Math.round(p.z*4)/4,r:rot}
if(['Ceiling','Strip','Neon','Pendant'].includes(item.k)){if(L.items.some(o=>['Ceiling','Strip','Neon','Pendant'].includes(o.k)&&Math.hypot(o.x-item.x,o.z-item.z)<.45&&o!==moving))return say('A light is already here')}
if(!valid(item))return say('Choose clear, excavated floor space')
record();if(moving){Object.assign(moving,item);moving=null}else {L.items.push(item);placed=item}
}else if(tool=='Select'){sel=o;ui();return}
else if(tool=='Erase')return remove(o)
else if(tool=='Spawn'){if(!open(L,p.x,p.z)||!canWalk(p.x,p.z))return say('Choose a clear spot');record();project.spawn={k:'Spawn',level,x:p.x,z:p.z}}
else if(['Door','Window'].includes(tool))return fitOpening(o,tool,styles[tool],p)
else{
let {x,z,u,v,arr}=region(origin,p)
if(tool!=='Wall'&&!covered(L,x,z,u,v))return say('Dig the entire area first')
if(tool=='Room'&&(u-x<2||v-z<2))return say('Drag at least two squares in each direction')
if(tool!=='Floor'&&arr.some(a=>L.items.some(o=>o.wide&&o.r%2!==a.r%2&&Math.abs(o.x-a.x)+Math.abs(o.z-a.z)===.5)))return say('Leave the double opening clear')
if(tool!='Floor'&&arr.some(a=>!valid(a)))return say('Build on dug ground clear of furniture')
record()
if(tool!='Wall')for(let i=x;i<u;i++)for(let j=z;j<v;j++)L.paint[[i+.5,j+.5]]=finish
if(tool!='Floor')for(let a of arr){let b=edgeAt(a.x,a.z,a.r);if(!b)L.items.push({...a,build:wallBuild});else if(tool==='Wall'){b.build=wallBuild;delete b.c}else if(a.k==='Door'&&b.k==='Wall')b.k=a.k}
}
tone(295,.25);refresh()
if(placed&&flowState.status.has(placed))say(placed.k+' · '+flowState.status.get(placed))
}
const preview=new T.MeshBasicMaterial({color:0x61d299,transparent:true,opacity:.46,depthWrite:false})
canvas.oncontextmenu=e=>e.preventDefault()
const fingers=new Map(),stick=$('#stick')
let refreshAfterDrag=false,pinch=null,look=null,thumbId=null,axis={x:0,y:0},turn=0
function neutral(){
 thumbId=null;axis={x:0,y:0};stick.firstElementChild.style.transform=''
}
function cancelInput(){
 neutral();look=pinch=drag=origin=null;fingers.clear();ghost.clear();dirty=true
}
function steer(e){
 if(e.pointerId!==thumbId)return
 const r=stick.getBoundingClientRect(),radius=r.width*.33
 axis=stickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,radius)
 stick.firstElementChild.style.transform='translate('+axis.x*radius+'px,'+axis.y*radius+'px)'
}
stick.onpointerdown=e=>{
 if(thumbId!==null||paused)return
 thumbId=e.pointerId;stick.setPointerCapture(thumbId);steer(e)
}
stick.onpointermove=steer
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(thumbId===e.pointerId)neutral()}
$('#jump').onclick=()=>{if(!paused&&height===0)vy=3.4}
function aimBy(x,y){
 yaw-=x*db.sense*.0012;pitch=clamp(pitch-y*db.sense*.0012,-1.5,1.5)
}
function navigate(){
 const next=pair([...fingers.values()]),anchor=point(pinch)
 zoom=goal=clamp(zoom*next.span/pinch.span,.55,5)
 turn+=twist(pinch.angle,next.angle)
 if(Math.abs(turn)>.1){angle=target=angle+turn;turn=0}
 view();pan.add(anchor.sub(point(next)));view();pinch=next
}
canvas.onpointerdown=e=>{
 if(atTitle||paused||dlg.open)return
 const touch=e.pointerType==='touch'
 if(walking){
  if(touch){if(!look){canvas.setPointerCapture(e.pointerId);look=e}}
  else if(!document.pointerLockElement)lock()
  return
 }
 canvas.setPointerCapture(e.pointerId)
 if(touch){
  fingers.set(e.pointerId,e)
  if(fingers.size>1){
   origin=null;drag='camera';ghost.clear();dirty=true
   pinch=pair([...fingers.values()]);turn=0;return
  }
 }
 if(surface&&e.button===0&&!keys.Space){if(touch)drag='entrance';else design();return}
 origin=point(e);drag=e.button!==0||keys.Space?'pan':'draw'
 if(Math.abs(origin.x)>bounds(L).half+.06||origin.z< -5.06||origin.z>bounds(L).end+.06)drag=hit()&&['Select','Erase','Door','Window'].includes(tool)?'draw':'pan'
}
canvas.onpointermove=e=>{
 if(atTitle||paused||dlg.open)return
 if(walking){
  if(e.pointerType==='touch'){
   if(look?.pointerId===e.pointerId){aimBy(e.clientX-look.clientX,e.clientY-look.clientY);look=e}
  }else if(document.pointerLockElement||e.buttons)aimBy(e.movementX,e.movementY)
  return
 }
 if(e.pointerType==='touch'){
  if(!fingers.has(e.pointerId))return
  if(drag==='camera'){
   fingers.set(e.pointerId,e)
   if(fingers.size===2)navigate()
   return
  }
  const start=fingers.get(e.pointerId)
  if(drag==='entrance'&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>9){origin=point(start);drag='pan'}
 }
if(surface&&drag!=='pan')return;let p=point(e);ghost.clear();dirty=true
if(drag=='pan'){pan.add(origin.clone().sub(p));view();return}
if(!origin&&(Math.abs(p.x)>bounds(L).half||p.z< -5||p.z>bounds(L).end))return
let {x,z,u,v,arr}=region(origin||p,p)
if(['Dig','Room','Wall','Floor'].includes(tool)){
if(tool=='Wall'){for(let a of arr)mesh(ghost,preview,a.x,.1,a.z,...[size(a)[0],.2,size(a)[1]])}
else mesh(ghost,preview,(x+u)/2,tool==='Dig'?.27:.03,(z+v)/2,u-x,.04,v-z)
}else if(moving||!['Select','Erase','Door','Window'].includes(tool)){
let g=model({k:moving?.k||tool,r:rot,x:Math.round(p.x*4)/4,z:Math.round(p.z*4)/4});g.children.filter(m=>m.isMesh).forEach(m=>m.material=preview);ghost.add(g)}}
function finishPointer(e,cancel=false){
 if(look?.pointerId===e.pointerId)look=null
 if(walking)return
 if(e.pointerType==='touch'){
  if(!fingers.delete(e.pointerId))return
  if(fingers.size){
   pinch=fingers.size===2?pair([...fingers.values()]):null;turn=0;return
  }
 }
 if(!cancel&& !dlg.open&&!atTitle){
  if(drag==='draw')place(point(e))
  else if(drag==='entrance')design()
 }
 pinch=drag=origin=null;ghost.clear();dirty=true
}
canvas.onpointerup=e=>finishPointer(e)
canvas.onpointercancel=e=>finishPointer(e,true)
canvas.onlostpointercapture=e=>{if(fingers.has(e.pointerId)||look?.pointerId===e.pointerId)finishPointer(e,true)}
canvas.onpointerleave=()=>{ghost.clear();dirty=true}
canvas.onwheel=e=>{if(!walking)magnify(e.deltaY>0?.9:1.11)}
const toggleable=o=>isDevice(o.k)||o.k==='Door'
function toggle(o){if(o.k=='Door'&&o.on&&walking&&overlap(o,{x:fp.position.x,z:fp.position.z,k:'Chair'}))return say('Step away from the doorway')
o.on=o.k==='Door'?!o.on:!switched(o);tone(o.on?170:310,.41,.07,o.on?440:120);refresh()}
function lock(){if(touchUI())return;try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}}
function resume(){paused=false;lock()}
function pause(){if(walking&&!paused)gameMenu()}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&walking&&!paused)pause()}
dlg.oncancel=e=>{if(menuBack){e.preventDefault();menuBack();return}if(walking){e.preventDefault();dlg.close();resume()}}
function spawn(s){
let a=[s,{x:0,z:-5.68}];for(let j=-4.5;j<bounds(L).end;j++)for(let i=-bounds(L).half+.5;i<bounds(L).half;i++)a.push({x:i,z:j})
let q=a.find(p=>p&&canWalk(p.x,p.z));if(!q)return false
fp.position.set(q.x,1.62,q.z);yaw=q.z<0?Math.PI:0;pitch=-.16;height=vy=vx=vz=0;return true}
function fade(){canvas.animate([{opacity:.3},{opacity:1}],{duration:360})}
let buildLevel,buildSurfaceMode
function enter(){
keys={};
buildLevel=level;buildSurfaceMode=surface;flight=null
level=surface?0:project.spawn?.level??0;L=project.levels[level]
if(!spawn(surface?{x:0,z:-1.7}:project.spawn||{x:L.items.find(o=>o.k==='Door'&&o.z===-5&&Math.abs(o.x)<1)?.x??0,z:-6.65})){level=buildLevel;L=project.levels[level];return say('Clear some space for walking')}
if(surface)yaw=0;ground=-rise*level;fp.position.y=ground+1.62;focus=null
walking=true;paused=false;$('main').hidden=true;$('#walk').hidden=false;save();rebuild();audio();fade();lock();say(touchUI()?'Left stick to walk · Swipe to look':surface?'Approach the entrance · E to enter':'WASD to walk · E to interact · B to build')}
function leave(){cancelInput();walking=false;dlg.close();document.exitPointerLock?.();surface=buildSurfaceMode;flight=null;level=buildLevel;keys={};$('main').hidden=false;$('#walk').hidden=true;$('#toast').textContent='';document.body.classList.remove('photo');refresh();audio();fade()}
function travel(i,exit=false){
 if(surface||i<0){
 logEvent(project,exit?'Hatch exit':surface?'B1 arrival':'Main exit')
 if(surface&&flowState.a.Intercom&&network(project).access!=='Private')tone(755,.7)
 save()
 }
 surface=i<0;level=Math.max(i,0);ground=-rise*level;flight=null;keys={};focus=null
 fp.position.set(exit?4.6:0,ground+1.62,surface?(exit?2.55:-1.8):-6.68)
 yaw=(surface && exit) ? .52 : Math.PI;pitch=-.13;vx=vz=vy=height=0
 rebuild();fade();tone(270,.45);say(exit?'Surface · Return through the main entrance':surface?'Surface':'B'+(level+1)+' · Landing')}
function liftMenu(){
 cancelInput()
 paused=true;keys={};document.exitPointerLock?.()
 popup('Elevator','Select a basement. Surface access is through B1.')
 project.levels.forEach((_,i)=>button(dlg,'Go to B'+(i+1),Layers,()=>{dlg.close();travel(i);resume()},'B'+(i+1)+(i===level?' · Here':''),i===level))
 button(dlg,'Cancel',null,()=>{dlg.close();resume()},'Cancel')}
const descriptions={...notes,Cabinet:'Four drawers with brass pulls',Bed:'Timber frame with a woven throw',Chair:'Upholstered timber chair',Table:'Dining table for four',Bookshelf:'A collection of well-loved books',Sofa:'Two seats with linen cushions',Plant:'A shade-loving fern',Bench:'Workshop with tool storage',Planter:'A small indoor garden',Rug:'Woven wool with a striped border',Window:'Interior observation glass'}
function interact(){
if(!focus)return
if(focus.k==='Lift')liftMenu()
else if(focus.k==='Exit')travel(-1,true)
else if(focus.k==='Entry')travel(surface?0:-1)
else if(focus.k==='Piano'){tone([330,392,440,523][Math.floor(Math.random()*4)],1,.06,395)}
else if(toggleable(focus)){toggle(focus);say(focus.k+' · '+(flowState.status.get(focus)||(focus.on?'Open':'Closed')))}
else if(focus.k==='Window')say(openingStyle(focus).frame+' frame · '+(focus.laminated?'Reinforced glass':'Clear glass'))
else say(focus.k+' · '+descriptions[focus.k])}
onkeydown=e=>{
if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'&&!atTitle){e.preventDefault();if(!dlg.open){gameMenu();libraryMenu(true)}return}
if(dlg.open||atTitle)return
keys[e.code]=1;if(e.repeat)return
if(e.code=='KeyH')document.body.classList.toggle('photo')
if(walking){
if(e.code=='ArrowLeft')yaw+=Math.PI/4
if(e.code=='ArrowRight')yaw-=Math.PI/4
if(e.code=='KeyB')leave()
if(e.code=='Escape'){e.preventDefault();pause()}
if(e.code=='KeyE')interact()
if(e.code=='Space'&&height===0)vy=3.4
}else{
if(e.code=='Escape'){e.preventDefault();if(moving||drag){origin=drag=null;choose('Select')}else gameMenu()}
if(e.code=='KeyR')rotate()
if(e.code=='KeyQ')target-=Math.PI/2
if(e.code=='KeyE')target+=Math.PI/2
if(e.code=='Delete'&&sel)remove(sel)
if((e.ctrlKey||e.metaKey)&&e.code=='KeyZ'){e.preventDefault();e.shiftKey?rewind(future,past):rewind(past,future)}
}}
onkeyup=e=>delete keys[e.code];onblur=()=>{cancelInput();keys={};if(walking)pause()}
function step(dt,time){
let a=axis.x+(keys.KeyD||0)-(keys.KeyA||0),b=axis.y+(keys.KeyS||0)-(keys.KeyW||0),s=db.speed*(keys.ShiftLeft||keys.ShiftRight?1.55:1)/Math.max(1,Math.hypot(a,b)),p=fp.position
let mix=1-Math.exp(-dt*14)
vx+=((a*Math.cos(yaw)+b*Math.sin(yaw))*s-vx)*mix;vz+=((b*Math.cos(yaw)-a*Math.sin(yaw))*s-vz)*mix
let old=p.clone()
for(let i=0;i<4;i++){for(let axis of ['x','z']){
 let x=p.x+(axis==='x'?vx*dt/4:0),z=p.z+(axis==='z'?vz*dt/4:0)
 if(!canWalk(x,z))continue
 if(!surface&&z<=-5.24){
 let next=moveHall(x,z,level,flight,project.levels.length)
 if(!next||Math.abs(next.y-ground)>.15)continue
 flight=next.flight;ground=next.y
 if(next.floor!==level){level=next.floor;rebuild();say('B'+(level+1)+' · Landing')}
 }
 p.x=x;p.z=z
}}
if(!height&&p.distanceTo(old)>.005&&time-lastStep>1350/s){tone(({Oak:134,Slate:238,Moss:85,Clay:165})[L.paint[[snap(p.x),snap(p.z)]]]||195,.12,.06,50);lastStep=time}
vy-=dt*12;height=Math.max(0,height+vy*dt);if(!height)vy=0;p.y=ground+1.62+height
fp.rotation.set(pitch,yaw,0,'YXZ');fp.updateMatrixWorld()
ray.setFromCamera({x:0,y:0},fp);let h=ray.intersectObjects(world.children.filter(g=>g.visible),true)[0];focus=h&&h.distance<3.25?h.object.parent.userData.item:null
if(focus?.k=='Wall')focus=null
if(surface||p.z<-5.25&&focus?.z!==-5)focus=null
let lookup=''
if(surface&&Math.hypot(p.x,p.z+4.2)<3.1&&Math.cos(yaw)>.32){
 focus={k:'Entry'};lookup='Enter B1 · '+project.entry.style
}else if(surface&&Math.hypot(p.x-4.6,p.z-3.7)<1.45)lookup='Emergency hatch · Exit only'
else if(!surface&&p.z<-5.28&&Math.abs(p.x)<2.4&&Math.cos(yaw)>.4){
 let aim=p.x-Math.tan(yaw)*(8+p.z)
 if(Math.abs(aim+1.64)<.76){focus={k:'Lift'};lookup='Elevator'}
 else if(Math.abs(aim-1.62)<.7){focus={k:'Exit'};lookup='Emergency exit to surface'}
 else if(!level&&Math.abs(aim)<.88){focus={k:'Entry'};lookup='Exit through '+project.entry.door.toLowerCase()+' door'}
}
let hint=focus?.k==='Piano'?'E · Play piano':lookup?(focus?'E · ':'')+lookup:focus?'E · '+(toggleable(focus)?(focus.k=='Door'?(focus.on?'Close ':'Open '):'Toggle '):'Inspect ')+focus.k:''
if(focus?.k==='Window')hint='E · '+(focus.wide?'Wide window':'Window')+' · '+(focus.laminated?'Reinforced glass':'Clear glass')
if(focus&&flowState.status.has(focus)){
 hint+=' · '+flowState.status.get(focus)
 if(focus.k==='Battery')hint+=' · '+flowState.charge+'/'+flowState.capacity+' stored'
 if(focus.k==='Cistern')hint+=' · '+flowState.tank+'/'+flowState.tankSize+' stored'
 if(focus.k==='Ventilator'||focus.k==='Scrubber')hint+=' · B'+(level+1)+' air '+flowState.floors[level].quality+'%'
 }
if(touchUI()){
 hint=hint.replace(/^E · /,'')
 $('#use').classList.toggle('ready',!!focus)
}
if($('#prompt').textContent!==hint)$('#prompt').textContent=hint}
function clockLabel(){
 const el=$('#tickLabel'),r=flowState
 if(!el)return
 el.textContent='Live · Supply vs demand per 10s · Power '+r.power+' / '+r.load+' · Water '+r.water+' / '+r.need
}
function advance(time){
 if(atTitle)return
 if(project!==previousProject){elapsed=0;previousProject=project;lastTick=time}
 const seconds=clamp((time-lastTick)/1000,0,1);lastTick=time
 if(document.hidden||paused||dlg.open&&!dlg.classList.contains('systems'))return
 elapsed+=seconds
 if(elapsed<1)return
 elapsed-=1
 const old=flowState,before=old.floors[level].waiting,food=network(project).food,weather=network(project).weather
 cycle(project)
 flowState=simulate(project)
 const r=flowState
 const changed=r.power!==old.power||r.water!==old.water||r.charge!==old.charge||r.tank!==old.tank||
  [...r.status].some(([o,value])=>old.status.get(o)!==value)
 if(changed||refreshAfterDrag){refreshAfterDrag=!!drag;if(!drag)rebuild()}
 if(!network(project).progress)save()
 if(walking&&!surface&&flowState.floors[level].waiting!==before){
  const n=flowState.floors[level].waiting
  say('B'+(level+1)+' · '+(n?n+' devices waiting for utilities':'Utilities restored'))
 }
 if(!walking){
  if(changed||old.floors[level].quality!==r.floors[level].quality)meterBar()
  if(sel&&flowState.status.has(sel)&&!moving)$('#hint').textContent=sel.k+' · '+flowState.status.get(sel)}
 if(dlg.open){
  // Keep touch targets and scroll position stable while air quality settles.
  if(!changed&&weather===network(project).weather&&food===network(project).food&&old.yieldFood===r.yieldFood&&old.waste===r.waste){
   for(const line of dlg.querySelectorAll('[data-floor]')){
    const i=+line.dataset.floor
    if(old.floors[i].quality!==r.floors[i].quality)line.textContent=floorReading(r.floors[i],i)
   }
   return
  }
  const focused=document.activeElement?.getAttribute('aria-label')
  const scroll=dlg.scrollTop
  systems()
  if(focused)Array.from(dlg.querySelectorAll('button')).find(b=>b.getAttribute('aria-label')===focused)?.focus({preventScroll:true})
  dlg.scrollTop=scroll
 }
}
document.addEventListener('visibilitychange',()=>lastTick=performance.now())
let last=0
function frame(time){let dt=Math.min(.05,(time-last)/1000);last=time
advance(time)
if(rotors.length&&!surface&&!paused&&!dlg.open&&Math.floor(time/85)!==Math.floor((time-dt*1000)/85)){
 for(let blade of rotors)blade.rotation.z=blade.userData.phase+time*.003
 dirty=true
}
if(walking&&!paused){
let x=fp.position.x,y=fp.position.y,z=fp.position.z,rx=fp.rotation.x,ry=fp.rotation.y
step(dt,time)
if(Math.abs(x-fp.position.x)+Math.abs(y-fp.position.y)+Math.abs(z-fp.position.z)+Math.abs(rx-pitch)+Math.abs(ry-yaw)>.00001)dirty=true
}
if(!atTitle&&!walking&&(Math.abs(angle-target)+Math.abs(goal-zoom)>.0001)){let f=1-Math.exp(-dt*12);angle+=(target-angle)*f;zoom+=(goal-zoom)*f;view()}
if(dirty){nearbyLights();R.render(scene,walking?fp:cam);dirty=false}requestAnimationFrame(frame)}
$('#back').onclick=leave
addEventListener('pagehide',()=>{if(!atTitle)save()})
document.addEventListener('visibilitychange',()=>{if(!atTitle&&document.hidden)save()})
titleScreen();frame(0)

$('#use').onclick=interact;$('#pause').onclick=pause
