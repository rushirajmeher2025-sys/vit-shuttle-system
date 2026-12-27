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
 const alice={id:'a'},bob={id:'b'},driver={id:'c',app_metadata:{role:'driver'}}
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
