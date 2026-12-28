const {createApi}=require('./wayline')
const assert=require('node:assert/strict')
const test=require('node:test')
test('paid tickets are bound to owner, bus and single entry',async()=>{
 let state='pending',order,age=0
 const provider=async(id,data)=>{
 if(!id){order=data;return {id:'fixture',short_url:'https://example.invalid/pay'}}
 return {status:state,currency:'INR',amount_paid:2000,reference_id:order.reference_id,payments:[{created_at:Math.floor(Date.now()/1000)-age}]}
 }
 const dir=require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'wayline-test-'))
 const {route}=createApi({provider,dir,positions:{}})
 const alice={id:'a',email:'test@vitstudent.ac.in',email_confirmed_at:'2026-01-01'},bob={...alice,id:'b'},driver={...alice,id:'c',app_metadata:{role:'driver'}}
 assert.equal((await route('checkout',{},null)).status,401)
 assert.equal((await route('checkout',{bus:201},alice)).status,400)
 const {code}=await route('checkout',{bus:101},alice)
 assert.equal(order.amount,2000)
 assert.equal((await route('ticket',{code},bob)).status,404)
 assert.equal((await route('ticket',{code},alice)).status,402)
 state='paid';age=2000
 assert.equal((await route('ticket',{code},alice)).status,410)
 age=0
 assert.match((await route('ticket',{code},alice)).qr,/^data:image\/png/)
 assert.equal((await route('redeem',{code,bus:101},alice)).status,403)
 assert.equal((await route('redeem',{code,bus:102},driver)).status,400)
 const results=await Promise.all([1,2].map(()=>route('redeem',{code,bus:101},driver)))
 assert.equal(results.filter(r=>r.accepted).length,1)
 assert.equal((await route('ticket',{code},alice)).status,409)
})
test('stale vehicles are excluded',async()=>{
 const {route}=createApi({positions:{a:{lastUpdated:new Date(0)},b:{lastUpdated:new Date()}}})
 assert.equal((await route('fleet')).vehicles.length,1)
})
const {alerts}=require('./alerts')
test('pickup, arrival, cancellation, expiry and untrusted destinations',async()=>{
 let time=0,sent=[]
 const a=alerts(async(t,m)=>sent.push(m),()=>time)
 const v={shuttleId:'vit_general_bus_101',lat:12.97381,lng:79.164065}
 const b={bus:101,stop:0,target:'x'.repeat(48)}
 assert.equal(a.set('u',{...b,target:{endpoint:'https://example.org'}}).status,400)
 a.set('u',b)
 await a.fix({...v,lat:12.96})
 assert.equal(sent.length,0)
 await Promise.all([a.fix(v),a.fix(v)])
 assert.equal(sent.length,1)
 a.set('u',{...b,arrival:true})
 await a.fix(v)
 assert.match(sent[1],/destination/)
 a.set('u',b);a.set('u',{cancel:true});await a.fix(v)
 a.set('u',b);time+=3600001;await a.fix(v)
 assert.equal(sent.length,2)
})

test('verified campus accounts only, staff by managed metadata, no real checkout',async()=>{
 const {route}=createApi({positions:{}})
 const student={id:'a',email:'a@vitstudent.ac.in',email_confirmed_at:'2026-01-01',user_metadata:{role:'driver'}}
 assert.equal((await route('me',{},student)).role,'student')
 assert.equal((await route('me',{},{...student,email:'A@VIT.AC.IN'})).role,'faculty')
 assert.equal((await route('me',{},{...student,email_confirmed_at:null})).status,403)
 assert.equal((await route('me',{},{...student,email:'a@vit.ac.in.example'})).status,403)
 assert.equal((await route('me',{},{...student,app_metadata:{role:'driver'}})).role,'driver')
 assert.equal((await route('checkout',{bus:101},student)).status,503)
})
