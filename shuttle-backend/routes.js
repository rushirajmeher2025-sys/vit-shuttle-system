// Provisional stop geometry. Never infer an official timetable from these points.
const coords=[[12.97381,79.164065],[12.968634,79.156367],[12.968807,79.15694],[12.971847,79.163585],[12.9705,79.1592],[12.969718,79.158588],[12.9698,79.1578],[12.968256,79.159605],[12.972287,79.16609]]
const lines={101:[0,5,2,8,3,4,6,1],102:[7,8,3,4,2,5,0,1,6]}
const xy=([lat,lng])=>[lng*108390,lat*111195]
function project(fix,line){
 const [x,y]=xy([fix.lat,fix.lng])
 let best,offset=0
 const distances=[0]
 for(let i=1;i<line.length;i++){
  const [a,b]=xy(coords[line[i-1]]),[c,d]=xy(coords[line[i]])
  const dx=c-a,dy=d-b,len=Math.hypot(dx,dy)
  const t=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(len*len)))
  const gap=Math.hypot(x-a-dx*t,y-b-dy*t)
  if(!best||gap<best.gap)best={gap,along:offset+t*len,segment:i-1,fraction:t}
  distances.push(offset+=len)
 }
 return {...best,distances}
}
function fresh(v,now=Date.now()){
 const age=now-Date.parse(v.lastUpdated)
 return age>=-5000&&age<60000
}
function validFix(fix,last,now=Date.now()){
 if(!Number.isFinite(fix.lat)||!Number.isFinite(fix.lng)||!Number.isFinite(fix.speed)||fix.speed<0||fix.speed>80)return false
 if(fix.accuracy!=null&&(!Number.isFinite(fix.accuracy)||fix.accuracy<0||fix.accuracy>100))return false
 if(fix.capturedAt!=null&&(!Number.isFinite(fix.capturedAt)||fix.capturedAt<now-30000||fix.capturedAt>now+10000||fix.capturedAt<last?.capturedAt))return false
 if(!last)return true
 const seconds=(now-Date.parse(last.lastUpdated))/1000
 return Math.hypot((last.lat-fix.lat)*111195,(last.lng-fix.lng)*108390)<=60+Math.max(0,seconds)*23
}
function prediction(v,last){
 const line=lines[v.shuttleId.slice(-3)]
 if(!line)return null
 const point=project(v,line)
 if(point.gap>120)return null
 const old=fresh(last||{})?last.prediction:null
 const origin=old?.anchor??point.along
 const delta=point.along-origin
 const moving=Math.abs(delta)>18
 const direction=moving?Math.sign(delta):old?.direction||0
 const anchor=moving?point.along:origin
 const arrivals={}
 if(direction&&v.speed>=3){
  const rate=Math.min(30,Math.max(6,v.speed))*1000/60
  for(const [i,s] of line.entries()){
   const metres=(point.distances[i]-point.along)*direction
   if(metres < -25)continue
   const intermediate=point.distances.filter(x=>(x-point.along)*direction>0&&(point.distances[i]-x)*direction>0).length
   arrivals[s]=Math.max(0,Math.ceil(metres*1.15/rate+intermediate*.4))
  }
 }
 return {anchor,direction,arrivals,from:line[point.segment],to:line[point.segment+1],fraction:point.fraction}
}
module.exports={coords,lines,project,prediction,fresh,validFix}

