import {createClient} from "npm:@supabase/supabase-js@2.99.2";
const url=Deno.env.get("SUPABASE_URL")!;
const admin=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const client=()=>createClient(url,Deno.env.get("SUPABASE_ANON_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const sites=new Set(["https://arcadehoops27.pages.dev","https://ah27.pages.dev"]);
const hex=(b:Uint8Array)=>Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
const hash=async(s:string)=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))));
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Access-Control-Allow-Origin":sites.has(origin)?origin:"null","Access-Control-Allow-Headers":"authorization,apikey,content-type","Access-Control-Allow-Methods":"POST,OPTIONS","Vary":"Origin"};
 const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
 if(!sites.has(origin))return reply(403,{error:"Site not allowed."});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed."});
 try{
  const raw=await req.text();if(raw.length>1500)return reply(413,{error:"Request too large."});
  const body=JSON.parse(raw);
  const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
  const limit=await admin.rpc("arcade_auth_limit",{p_bucket:"handoff:ip:"+await hash(ip),p_max:60});
  if(limit.error||!limit.data)return reply(429,{error:"Try again later."});
  if(body.action==="create"){
   if(!sites.has(body.target)||body.target===origin)return reply(400,{error:"Invalid destination."});
   const token=(req.headers.get("authorization")||"").replace(/^Bearer /,"");
   const {data,error}=await admin.auth.getUser(token);
   if(error||!data.user)return reply(401,{error:"Sign in again."});
   const code=hex(crypto.getRandomValues(new Uint8Array(32)));
   await admin.from("arcade_login_handoffs").delete().lt("expires_at",new Date().toISOString());
   const saved=await admin.from("arcade_login_handoffs").insert({code_hash:await hash(code),user_id:data.user.id,target:body.target,expires_at:new Date(Date.now()+60000).toISOString()});
   if(saved.error)throw saved.error;
   return reply(200,{code});
  }
  if(body.action==="redeem"){
   if(typeof body.code!=="string"||!/^[a-f0-9]{64}$/.test(body.code))return reply(400,{error:"Invalid code."});
   const consumed=await admin.from("arcade_login_handoffs").delete().eq("code_hash",await hash(body.code)).eq("target",origin).gt("expires_at",new Date().toISOString()).select("user_id").maybeSingle();
   if(consumed.error||!consumed.data)return reply(401,{error:"Code expired. Try again from the other site."});
   const {data:ud,error:ue}=await admin.auth.admin.getUserById(consumed.data.user_id);
   if(ue||!ud.user?.email)return reply(401,{error:"Account unavailable."});
   const link=await admin.auth.admin.generateLink({type:"magiclink",email:ud.user.email});
   if(link.error||!link.data.properties?.hashed_token)return reply(503,{error:"Sign-in unavailable."});
   const session=await client().auth.verifyOtp({token_hash:link.data.properties.hashed_token,type:"magiclink"});
   if(session.error||!session.data.session)return reply(503,{error:"Sign-in unavailable."});
   return reply(200,{access_token:session.data.session.access_token,refresh_token:session.data.session.refresh_token});
  }
  return reply(400,{error:"Invalid action."});
 }catch{return reply(503,{error:"Sign-in unavailable. Try again."})}
});
