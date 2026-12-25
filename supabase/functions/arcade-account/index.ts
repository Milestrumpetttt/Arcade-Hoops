import {createClient} from "npm:@supabase/supabase-js@2.99.2";
const url=Deno.env.get("SUPABASE_URL")!;
const admin=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const auth=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const origins=new Set(["https://arcadehoops27.pages.dev","https://ah27.pages.dev","https://rbbl-hardwood-26.lustrousaisle256.chatgpt.site"]);
const hash=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":origins.has(origin)?origin:"null","Access-Control-Allow-Headers":"apikey, content-type, authorization","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin","Cache-Control":"no-store"};
 const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
 if(!origins.has(origin))return reply(403,{error:"Origin not allowed."});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405,{error:"Method not allowed."});
 try{
  if(Number(req.headers.get("content-length")||0)>2048)return reply(413,{error:"Request too large."});
  const raw=await req.text();if(raw.length>2048)return reply(413,{error:"Request too large."});
  const {action,username,password}=JSON.parse(raw);
  if(!["login","signup"].includes(action)||typeof username!=="string"||!/^[A-Za-z0-9_]{3,20}$/.test(username)||typeof password!=="string"||password.length<8||password.length>128)return reply(400,{error:"Use a valid username and a password of 8–128 characters."});
  const ip=(req.headers.get("x-forwarded-for")||req.headers.get("x-real-ip")||"unknown").split(",")[0].trim();
  for(const [bucket,max] of [["global",500],["ip:"+await hash(ip),30],["user:"+await hash(username.toLowerCase()),20]] as const){
   const {data,error}=await admin.rpc("arcade_auth_limit",{p_bucket:bucket,p_max:max});
   if(error||!data)return reply(429,{error:"Too many attempts. Try again in 10 minutes."});
  }
  let email:string;
  if(action==="signup"){
   const existing=await admin.rpc("arcade_login_email",{p_username:username});
   if(existing.error)return reply(503,{error:"Account service unavailable."});
   if(existing.data)return reply(409,{error:"Username unavailable."});
   email=(await hash(username.toLowerCase()))+"@accounts.arcadehoops.invalid";
   const created=await admin.auth.admin.createUser({email,password,email_confirm:true});
   if(created.error||!created.data.user)return reply(409,{error:"Username unavailable."});
   const user=created.data.user;
   const profile=await admin.from("player_profiles").insert({id:user.id,username});
   if(profile.error){await admin.auth.admin.deleteUser(user.id);return reply(409,{error:"Username unavailable."});}
  }else{
   const found=await admin.rpc("arcade_login_email",{p_username:username});
   if(found.error||!found.data)return reply(401,{error:"Invalid username or password."});
   email=found.data;
  }
  const result=await auth.auth.signInWithPassword({email,password});
  if(result.error||!result.data.session)return reply(401,{error:"Invalid username or password."});
  return reply(200,{access_token:result.data.session.access_token,refresh_token:result.data.session.refresh_token});
 }catch{return reply(400,{error:"Unable to complete account request."});}
});