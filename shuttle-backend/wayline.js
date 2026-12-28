const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),QR=require('qrcode');
const buses=['vit_general_bus_101','vit_general_bus_102','vit_faculty_shuttle_201'];
const valid=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
async function razorpay(id,order){
 const auth=Buffer.from(process.env.RAZORPAY_KEY_ID+':'+process.env.RAZORPAY_KEY_SECRET).toString('base64');
 const response=await fetch('https://api.razorpay.com/v1/payment_links'+(id?'/'+encodeURIComponent(id):''),{
  headers:{Authorization:'Basic '+auth,'Content-Type':'application/json'},method:id?'GET':'POST',body:order?JSON.stringify(order):undefined,signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Payment provider unavailable');
 return response.json();
}
const {alerts,webKey,mobile}=require('./alerts')
function browserKey(){
 const k=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY||''
 if(k.startsWith('sb_publishable_'))return k
 try{if(JSON.parse(Buffer.from(k.split('.')[1],'base64url')).role==='anon')return k}catch{}
 return ''
}
function campusRole(user){
 if(!user?.id||!user.email_confirmed_at||!user.email)return null
 const trusted=user.app_metadata?.role
 if(['driver','admin'].includes(trusted))return trusted
 const match=/^[^@\s]+@(vitstudent|vit)\.ac\.in$/i.exec(user.email)
 return match?(match[1].toLowerCase()==='vit'?'faculty':'student'):null
}
function createApi({supabase,positions,provider=razorpay,dir=process.env.TICKET_DIR}){
 const reminders=alerts();
 const enabled=!!dir&&provider!==razorpay;
 if(enabled)fs.mkdirSync(dir,{recursive:true,mode:0o700});
 async function user(token){
  if(!token)return null;
  const {data,error}=await supabase.auth.getUser(token);
  return error||!campusRole(data.user)?null:data.user;
 }
 async function route(action,body,account){
 const fail=(error,status=400)=>({status,error});
 const role=campusRole(account);
 if(action==='config')return {url:process.env.SUPABASE_URL,key:browserKey(),webKey,mobile};
 if(action==='fleet')return {payments:enabled,vehicles:Object.values(positions).filter(s=>Date.now()-Date.parse(s.lastUpdated)<90000)};
 if(!account)return fail('Sign in required',401);
 if(!role)return fail('Verified campus account required',403);
 if(action==='me')return {id:account.id,role:role||'rider'};
 if(action==='alert')return reminders.set(account.id,body);
 if(!enabled)return fail('Payments are not configured',503);
 if(action==='checkout'){
  if(![101,102].includes(body.bus))return fail('Invalid bus');
  const code=crypto.randomBytes(16).toString('hex');
  const pay=await provider(null,{amount:2000,currency:'INR',upi_link:true,accept_partial:false,reference_id:code,description:'Wayline bus '+body.bus,expire_by:Math.floor(Date.now()/1000)+1200});
  if(!pay.id||!pay.short_url?.startsWith('https://'))return fail('Unable to create order',502);
  fs.writeFileSync(path.join(dir,code+'.json'),JSON.stringify({owner:account.id,bus:body.bus,link:pay.id,url:pay.short_url}),{flag:'wx',mode:0o600});
  return {code,url:pay.short_url};
 }
 const code=body.code;
 if(!valid(code)||!['ticket','redeem'].includes(action))return fail('Invalid ticket');
 const file=path.join(dir,code);
 if(!fs.existsSync(file+'.json'))return fail('Ticket not found',404);
 const record=JSON.parse(fs.readFileSync(file+'.json'));
 if(action==='redeem'){
  if(role!=='driver'&&role!=='admin')return fail('Staff access required',403);
  if(body.bus!==record.bus)return fail('Wrong bus');
 }else if(record.owner!==account.id)return fail('Ticket not found',404);
 if(fs.existsSync(file+'.used'))return fail('Already used',409);
 const result=await provider(record.link);
 if(result.reference_id!==code||result.currency!=='INR'||result.amount_paid!==2000||result.status!=='paid')
  return fail(['expired','cancelled'].includes(result.status)?'Payment link closed':'Payment not confirmed',402);
 const paidAt=Number(result.payments?.[0]?.created_at)*1000;
 const expires=paidAt+30*60000;
 if(!Number.isFinite(expires)||expires<=Date.now())return fail('Ticket expired',410);
 if(action==='redeem'){
  try{fs.writeFileSync(file+'.used',JSON.stringify({at:Date.now(),by:account.id}),{flag:'wx',mode:0o600});}
  catch(e){if(e.code==='EEXIST')return fail('Already used',409);throw e}
  return {accepted:true,bus:record.bus};
 }
 return {bus:record.bus,expires,qr:await QR.toDataURL(code,{width:240,margin:4})};
 }
 async function handle(req,res,action){
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
 try{
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4096){res.statusCode=413;return res.end('{}')}}
 const account=action==='fleet'?null:await user(req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]);
 const result=await route(action,JSON.parse(raw||'{}'),account);
 res.statusCode=result.status||200;res.end(JSON.stringify(result));
 }catch{res.statusCode=502;res.end(JSON.stringify({error:'Service unavailable. Try again.'}))}
 }
 return {route,handle,user,reminders};
}
module.exports={createApi,buses,campusRole};
