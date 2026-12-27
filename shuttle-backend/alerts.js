const coords=[[12.97381,79.164065],[12.968634,79.156367],[12.968807,79.15694],[12.971847,79.163585],[12.9705,79.1592],[12.969718,79.158588],[12.9698,79.1578],[12.968256,79.159605],[12.972287,79.16609]]
const {VAPID_PUBLIC_KEY:publicKey,VAPID_PRIVATE_KEY:privateKey,VAPID_SUBJECT:subject,GOOGLE_APPLICATION_CREDENTIALS}=process.env
const webKey=publicKey&&privateKey&&subject?publicKey:''
const mobile=!!GOOGLE_APPLICATION_CREDENTIALS
function webTarget(s){
 try{
 const u=new URL(s.endpoint)
 return ['https://fcm.googleapis.com','https://updates.push.services.mozilla.com','https://web.push.apple.com'].includes(u.origin)&&!u.username&&!u.password&&typeof s.keys.auth==='string'&&typeof s.keys.p256dh==='string'
 }catch{return false}
}
async function deliver(target,body){
 if(typeof target==='string'){
 const admin=require('firebase-admin')
 if(!admin.apps.length)admin.initializeApp()
 return admin.messaging().send({token:target,notification:{title:'Wayline',body},android:{ttl:60000},apns:{headers:{'apns-expiration':String(Math.floor(Date.now()/1000)+60)}}})
 }
 return require('web-push').sendNotification(target,JSON.stringify({body}),{TTL:60,timeout:8000,vapidDetails:{publicKey,privateKey,subject}})
}
function alerts(send=deliver,now=Date.now){
 const queue=new Map()
 if(send===deliver)setInterval(()=>{for(const [id,r] of queue)if(now()>=r.until)queue.delete(id)},60000).unref()
 function set(id,{bus,stop,arrival,target,lang,cancel}){
 if(cancel){queue.delete(id);return {active:false}}
 if(![101,102,201].includes(bus)||!Number.isInteger(stop)||!coords[stop])return {status:400,error:'Invalid stop or bus'}
 const native=typeof target==='string'
 if(native?!/^[\w:.-]{32,1024}$/.test(target):!webTarget(target))return {status:400,error:'Invalid device'}
 if(send===deliver&&!(native?mobile:webKey))return {status:503,error:'Push unavailable'}
 queue.set(id,{bus,stop,arrival:!!arrival,target,lang:[1,2].includes(lang)?lang:0,until:now()+3600000})
 return {active:true}
 }
 async function fix(v){
 for(const [id,r] of queue){
 if(now()>=r.until){queue.delete(id);continue}
 if(!v.shuttleId.endsWith(String(r.bus))||r.sending||r.retry>now())continue
 const [lat,lng]=coords[r.stop]
 if(Math.hypot((v.lat-lat)*111195,(v.lng-lng)*108390)>(r.arrival?220:400))continue
 r.sending=true
 const msg=r.arrival?['Approaching your destination','இலக்கு அருகில் உள்ளது','गंतव्य पास है']:['Near your pickup stop','பேருந்து அருகில் உள்ளது','बस पास है']
 try{await send(r.target,r.bus+' · '+msg[r.lang]);if(queue.get(id)===r)queue.delete(id)}
 catch{r.sending=false;r.retry=now()+30000}
 }
 }
 return {set,fix}
}
module.exports={alerts,webKey,mobile}
