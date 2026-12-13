const {extraDims,simulate,cycle,network,logEvent}=require('./systems.js')
const {fresh,bounds,open,count,dig,covered,migrate,unlock,expand}=require('./excavation.js')
const fs=require('fs'),assert=require('node:assert/strict'),src=fs.readFileSync('game.js','utf8')
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
eval(part('const dims','groups.Furnish.push')+part('const clamp','function save')+part('function size','function remove')+part('function region','function place')+`
let surface=false,level=0,flight=null,project={levels:[{},{}]},L=fresh(),moving=null,tool='Room'
assert(!canWalk(0,0));assert(!valid({k:"Bed",x:0,z:0}));dig(L,-6,-5,6,5)
L.items=region({x:-2.6,z:-2.6},{x:2.4,z:2.4}).arr
let door=L.items.find(o=>o.k==='Door')
assert.equal(door.x,-.5)
assert.equal(canWalk(-.5,-3),false)
door.on=true
assert.equal(canWalk(-.5,-3),true)
assert.equal(canWalk(.5,-3),false)
assert.equal(canWalk(-.5,-4.5),true)
assert.equal(canWalk(6,0),false)
L.items.push({x:0,z:0,k:'Bed',r:0})
assert.equal(canWalk(0,0),false)
assert.equal(canWalk(1.1,0),true)
assert.equal(valid({x:0,z:0,k:'Chair'}),false)
assert.equal(valid({x:2,z:0,k:'Chair'}),true)
assert.equal(canWalk(0,1.2),false)
L.items.at(-1).r=1
assert.equal(canWalk(0,1.2),true)
console.log('Passed door, wall, boundary, spawn, placement and furniture rotation checks')
`)
async function verify(){
 const {moveHall,side,defaults}=require('./access.js')
 const legacy={levels:[{items:[{k:'Bed'}]}]}
 assert.equal(defaults(legacy).entry.door,'Reinforced')
 assert.equal(legacy.levels[0].items[0].k,'Bed')
 let state={floor:0,flight:null,y:0},x=0,z=-5.8
 function go(X,Z){
  let a=x,b=z
  for(let i=1;i<=120;i++){
   x=a+(X-a)*i/120;z=b+(Z-b)*i/120
   let next=moveHall(x,z,state.floor,state.flight,100)
   assert(next,'blocked '+[x,z,state.floor])
   assert(Math.abs(state.y-next.y)<.1);state=next
  }
 }
 for(let i=0;i<99;i++){
  go(0,-5.8);go(side(i)*5.4,-5.8);go(side(i)*5.4,-7.4);go(0,-7.4)
  assert.equal(state.floor,i+1);assert.equal(state.y,-3*(i+1))
 }
 for(let i=98;i>=0;i--){
  go(0,-7.4);go(side(i)*5.4,-7.4);go(side(i)*5.4,-5.8);go(0,-5.8)
  assert.equal(state.floor,i)
 }
 assert(!moveHall(3,-6.6,0,0,2))
 assert(!moveHall(3,-5.8,0,null,1))
 assert(!moveHall(3,-7.4,0,null,2))
 console.log('Passed 100-floor descent and ascent, stair limits, divider and legacy save checks')
}
verify()
const legacy=migrate({levels:[{items:[{k:'Bed'}],paint:{}}]})
assert.equal(count(legacy.levels[0]),120)
assert(expand(legacy.levels[0]))
assert.equal(count(legacy.levels[0]),120)
assert.equal(legacy.levels[0].items[0].k,'Bed')
assert(!open(legacy.levels[0],7,6))
const p={levels:[fresh()]}
for(let i=0;i<100;i++){
 const l=p.levels[i]
 assert.equal(count(l),0)
 assert.equal(dig(l,-1,-5,1,0),10)
 assert(!unlock(p))
 assert.equal(dig(l,-1,-5,1,1),2)
 assert.equal(unlock(p),i<99)
 for(let j=0;j<5;j++)assert(expand(l))
 assert(!expand(l))
 assert.equal(dig(l,-16,-5,16,25),948)
 assert.equal(count(l),960)
 assert(covered(l,-16,-5,16,25))
}
assert(!unlock(p));assert.equal(p.levels.length,100)
assert.equal(count(JSON.parse(JSON.stringify(p)).levels[99]),960)
console.log('100 floors, 96,000 cells, fully dug layout bytes',JSON.stringify(p).length)
const device=k=>({k})
const source=device('Nuclear'),pump=device('Pump'),rack=device('Hydroponics'),lamp=device('Lamp')
const hub={levels:[{items:[source,pump]},{items:[lamp,rack,device('Pantry'),device('Console')]}]}
const net=network(hub),[utility,home]=hub.levels
const report=()=>simulate(hub,240)
assert.equal(report().power,16)
assert.equal(report().draw,0)
assert.equal(report().status.get(lamp),'Install power conduit')
assert.equal(report().yieldFood,0)
home.conduit=true
assert.equal(report().status.get(lamp),'Online')
assert.equal(report().status.get(rack),'Install water pipe')
home.pipe=true
assert.equal(report().status.get(rack),'Needs powered pump')
utility.conduit=true
assert.equal(report().draw,7)
assert.equal(report().used,2)
assert.equal(report().water,6)
assert.equal(report().yieldFood,4)
cycle(hub);assert.equal(net.food,4)
home.pipe=false
cycle(hub);assert.equal(net.food,4)
assert.equal(report().status.get(lamp),'Online')
home.pipe=true
source.on=false
assert.equal(report().draw,0)
assert.equal(report().yieldFood,0)
assert.equal(report().a.Console,0)
source.on=true
pump.on=false
assert.equal(report().status.get(lamp),'Online')
assert.equal(report().yieldFood,0)
pump.on=true
utility.items.push(device('Battery'),device('Ventilator'),device('Scrubber'),device('Cistern'),device('Purifier'))
home.rows=[];home.duct=true;dig(home,-6,-5,6,5)
assert.equal(report().filtered,120)
assert.equal(report().water,6)
cycle(hub);assert.equal(net.charge,6)
source.on=false
assert.equal(report().draw,6)
cycle(hub);assert.equal(net.charge,0)
net.solar=true;net.wind=true
assert.equal(report().power,12)
net.weather='Night';assert.equal(report().power,4)
source.on=true
for(let i=0;i<9;i++)logEvent(hub,'Visit '+i)
assert.equal(net.events.length,5)
home.conduit=false
assert.equal(report().yieldFood,0)
assert.equal(report().status.get(lamp),'Install power conduit')
home.conduit=true;lamp.on=false
assert.equal(report().status.get(lamp),'Off')
assert.equal(simulate(JSON.parse(JSON.stringify(hub))).yieldFood,4)
const crowded={levels:[{conduit:true,pipe:true,items:[device('Nuclear'),device('Pump'),...Array.from({length:5},()=>device('Hydroponics'))]}]}
assert.equal(simulate(crowded).yieldFood,12)
crowded.levels[0].items.push(device('Pump'))
assert.equal(simulate(crowded).yieldFood,16)
const deep={levels:Array.from({length:100},()=>({items:[]}))}
deep.levels[0].items.push(device('Nuclear'),device('Pump'));deep.levels[0].conduit=true
Object.assign(deep.levels[99],{items:[device('Orchard')],conduit:true,pipe:true})
assert.equal(simulate(deep).yieldFood,3)
console.log('Passed utility tests including supply loss, recovery, charge, overload, save/load and B1 to B100')
const garden=fresh(),plant=fresh(),farm={levels:[plant,garden]}
dig(garden,-6,-5,6,5);dig(plant,-6,-5,6,5)
Object.assign(plant,{conduit:true,items:['Nuclear','Pump','Cistern','Ventilator','Scrubber'].map(device)})
Object.assign(garden,{conduit:true,pipe:true,duct:true,items:[device('Hydroponics')]})
const gardenStats=()=>simulate(farm).floors[1]
for(let i=0;i<5;i++)cycle(farm)
assert.equal(garden.quality,100)
assert.equal(gardenStats().harvest,5)
assert.equal(network(farm).tank,18)
plant.duct=true
assert.equal(gardenStats().cover,.5)
assert.equal(gardenStats().harvest,4)
garden.duct=false
assert.equal(gardenStats().target,30)
plant.items[1].on=false
for(let i=0;i<9;i++){assert.equal(simulate(farm).used,2);cycle(farm)}
assert.equal(network(farm).tank,0)
assert.equal(garden.quality,30)
assert.equal(simulate(farm).used,0)
plant.items.push(device('Recycler'),device('Purifier'))
assert.equal(simulate(farm).treated,2)
assert.equal(simulate(farm).used,2)
const small={levels:[{conduit:true,items:['Lamp','Pump','Ventilator'].map(device)}]}
const mode=network(small);mode.wind=true
for(let [priority,k] of [['Water','Pump'],['Air','Ventilator'],['Lights','Lamp']]){
 mode.priority=priority
 const result=simulate(small)
 assert.equal(result.status.get(small.levels[0].items.find(o=>o.k===k)),'Online')
 assert(result.draw<=2)
}
mode.dynamic=true;cycle(small);assert.equal(mode.weather,'Wind');cycle(small);assert.equal(mode.weather,'Night')
console.log('Passed air quality, crop bonus, shared duct capacity, tank depletion, reuse, priorities and weather')
{
 const {readGame,checkpoint,addGame,removeSave}=require('./saves.js')
 const read=value=>readGame({getItem:()=>JSON.stringify(value)})
 assert.deepEqual(read(null).projects,[])
 const legacy=read({slot:2,projects:[{levels:[fresh()]},{levels:[fresh()],spawn:{}},{levels:[fresh()],entry:{style:'Hillside'}}]})
 assert.equal(legacy.projects[legacy.slot].name,'Plot 3')
 const original=legacy.projects[legacy.slot]
 legacy.saves.push(checkpoint(original,'Plot 3',42))
 original.entry.style='Hatch'
 const loaded=addGame(legacy,legacy.saves[0],'Plot 3')
 assert.equal(loaded.name,'Plot 3 (2)')
 assert.equal(loaded.entry.style,'Hillside')
 loaded.entry.style='Other'
 assert.equal(read(legacy).saves[0].entry.style,'Hillside')
 removeSave(legacy,legacy.projects,0)
 assert.equal(legacy.projects[legacy.slot],loaded)
 removeSave(legacy,legacy.saves,0)
 assert.equal(legacy.projects[legacy.slot],loaded)
 removeSave(legacy,legacy.projects,legacy.slot)
 assert.equal(legacy.projects[legacy.slot],original)
 console.log('Passed legacy migration, independent saves, duplicate names and active slot selection')
}
{
 const {connectFloors}=require('./systems.js')
 const live={levels:[fresh(),fresh()]}
 const [plant,room]=live.levels
 dig(room,-6,-5,6,5)
 plant.items=['Geothermal','Battery','Pump','Cistern','Ventilator'].map(device)
 room.items=['Hydroponics','Pantry'].map(device)
 connectFloors(live)
 const s=network(live)
 for(let i=0;i<10;i++)cycle(live)
 assert.deepEqual([s.food,s.charge,s.tank,room.quality],[4,1,4,60])
 plant.items[0].on=false
 cycle(live)
 assert.equal(s.charge,.3)
 for(let i=0;i<50;i++)cycle(live)
 // The battery funds one full second, then one more pump-only second.
 assert.equal(s.tank,5)
 assert.equal(simulate(live).draw,0)
 assert.equal(room.quality,30)
 plant.items[0].on=true
 room.pipe=false
 connectFloors(live)
 assert.equal(simulate(live).used,0)
 room.pipe=true
 for(let i=0;i<150;i++)cycle(live)
 assert.deepEqual([s.charge,s.tank,room.quality],[12,18,80])
 console.log('Passed live buffering, floor isolation, air, crops, outage and recovery')
}
{
 const {stickVector,pair,twist}=require('./touch.js')
 assert.deepEqual(stickVector(2,0,40),{x:0,y:0})
 assert.equal(stickVector(0,-100,40).y,-1)
 // Run the actual canvas handlers with a planar camera and synthetic pointers.
 let L={},canvas={setPointerCapture(){}},paused=false,walking=false,atTitle=false,surface=false,dlg={open:false}
 let $=()=>({firstElementChild:{style:{}}}),keys={},ghost={clear(){}},origin,drag,dirty,placed=0,opened=0
 let zoom=1,goal=1,angle=0,target=0,pan={x:0,z:0,add(v){this.x+=v.x;this.z+=v.z}}
 let clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),view=()=>{},bounds=()=>({half:200,end:200})
 let point=e=>({x:e.clientX/zoom+pan.x,z:e.clientY/zoom+pan.z,sub(v){return {x:this.x-v.x,z:this.z-v.z}}})
 let place=()=>placed++,design=()=>opened++
 eval(part('const fingers=new Map()', 'canvas.onpointerleave='))
 const ptr=(pointerId,clientX)=>({pointerId,clientX,clientY:50,pointerType:'touch',button:0})
 for(const first of [1,2]){
  zoom=goal=1;pan.x=pan.z=0
  canvas.onpointerdown(ptr(1,30));canvas.onpointerdown(ptr(2,70))
  canvas.onpointermove(ptr(2,110))
  assert.equal(zoom,2);assert.equal(point(ptr(2,70)).x,50)
  canvas.onpointerup(ptr(first,30));canvas.onpointermove(ptr(3-first,60));canvas.onpointerup(ptr(3-first,60))
  assert.equal(placed,0)
 }
 canvas.onpointerdown(ptr(1,30));canvas.onpointerup(ptr(1,30));assert.equal(placed,1)
 surface=true
 canvas.onpointerdown(ptr(1,30));canvas.onpointerdown(ptr(2,70))
 canvas.onpointercancel(ptr(1,30));canvas.onpointerup(ptr(2,70));assert.equal(opened,0)
 console.log('Passed joystick, anchored pinch zoom, both release orders, cancellation and single tap')
}
{
 const {moveHall}=require('./access.js')
 eval(part('const dims','groups.Furnish.push')+part('const clamp','function save')+part('function size','function remove')+part('function region','function place')+`
 let surface=false,level=0,flight=null,L=fresh(),project={levels:[L]},moving=null,tool='Room',sel=null,record=()=>{},refresh=()=>{},say=()=>{}
 assert(!canWalk(0,-5))
 assert(!entrancePlan().some(valid))
 dig(L,-5,-5,5,5)
 assert(entrancePlan().every(valid))
 assert.equal(region({x:-1.8,z:-4.9},{x:1.7,z:-2.3}).arr.filter(o=>o.z===-5&&Math.abs(o.x)<1).length,2)
 assert(canWalk(.5,-5));assert(!canWalk(.8,-5))
 L.items=entrancePlan()
 L.items[0].k='Window'
 assert(!canWalk(-.5,-5));assert(!canWalk(.5,-5.26))
 const opts={wide:true,frame:'Steel'}
 fitOpening(L.items[1],'Door',opts,{x:0,z:-5})
 assert.equal(L.items.length,2)
 L.items[0].k='Wall'
 fitOpening(L.items[1],'Door',opts,{x:0,z:-5})
 assert.equal(L.items.length,1)
 assert.equal(entrancePlan().length,0)
 const double=L.items[0]
 assert.deepEqual(size(double),[2,.14])
 for(const x of [-.6,0,.6])assert(!canWalk(x,-5))
 double.on=true
 for(const x of [-.6,0,.6])for(let z=-5.6;z<-4;z+=.02)assert(canWalk(x,z))
 fitOpening(double,'Window',{...opts,laminated:true},double)
 assert(!canWalk(-.5,-5));assert(!canWalk(.5,-5))
 assert(JSON.parse(JSON.stringify(L)).items[0].laminated)
 fitOpening(L.items[0],'Window',{wide:false,frame:'Wood'},L.items[0])
 assert.equal(L.items.length,2);assert.equal(L.items[1].k,'Wall')
 L.items=[{x:1,z:.5,r:1,k:'Wall'},{x:1,z:1.5,r:1,k:'Wall'}]
 fitOpening(L.items[0],'Window',opts,L.items[0])
 assert.deepEqual(size(L.items[0]),[.14,2])
 assert.equal(edgeAt(1,1.5,1),L.items[0])
 console.log('Passed B1 soil, fitted threshold, double-door traversal, window protection, resizing and rotated spans')
 `)
}
