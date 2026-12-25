import { createClient } from "npm:@supabase/supabase-js@2.99.2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const origins = new Set(["https://arcadehoops27.pages.dev", "https://ah27.pages.dev", "https://rbbl-hardwood-26.lustrousaisle256.chatgpt.site"]);
const digest = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))), x => x.toString(16).padStart(2,"0")).join("");
const uuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const bounded = (value: unknown, min: number, max: number) => typeof value === "string" && value.trim().length >= min && value.trim().length <= max ? value.trim() : null;
const feedbackCols = "id,author_name,subject,body,status,created_at,updated_at,submitted_by,guest_hash";
const publicThread = (row: any, userId: string | null, guestHash: string | null) => {
  const { submitted_by, guest_hash, ...rest } = row;
  return { ...rest, mine: Boolean((userId && submitted_by === userId) || (guestHash && guest_hash === guestHash)) };
};

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  const headers = {"Content-Type":"application/json","Access-Control-Allow-Origin":origins.has(origin)?origin:"null","Access-Control-Allow-Headers":"apikey,content-type,authorization","Access-Control-Allow-Methods":"POST,OPTIONS","Vary":"Origin","Cache-Control":"no-store"};
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), {status, headers});
  if (!origins.has(origin)) return reply(403,{error:"Origin not allowed."});
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (req.method !== "POST") return reply(405,{error:"Method not allowed."});
  try {
    if (Number(req.headers.get("content-length") || 0) > 14000) return reply(413,{error:"Request too large."});
    const raw = await req.text();
    if(raw.length > 14000) return reply(413,{error:"Request too large."});
    const input = JSON.parse(raw);
    const token = req.headers.get("authorization");
    let uid: string | null = null, name = "Guest", role = "guest";
    if (token) {
      if (!token.startsWith("Bearer ")) return reply(401,{error:"Sign in again."});
      const {data,error} = await admin.auth.getUser(token.slice(7));
      if (error || !data.user) return reply(401,{error:"Sign in again."});
      uid = data.user.id;
      const [profile, rank] = await Promise.all([
        admin.from("player_profiles").select("username").eq("id",uid).maybeSingle(),
        admin.from("arcade_staff_roles").select("role").eq("user_id",uid).maybeSingle()
      ]);
      if (profile.error || rank.error) return reply(503,{error:"Account service unavailable."});
      name = profile.data?.username || "Player";
      role = rank.data?.role || "player";
    }
    const staff = ["owner","admin","tester"].includes(role);
    const moderator = ["owner","admin"].includes(role);
    const guestHash = typeof input.guestKey === "string" && /^[a-f0-9]{64}$/.test(input.guestKey) ? await digest(input.guestKey) : null;
    const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    const identity = uid || guestHash || await digest(ip);
    const rate = async (purpose:string, max:number, ipMax:number) => {
      for (const [bucket,limit] of [["community:"+purpose+":id:"+identity,max],["community:"+purpose+":ip:"+await digest(ip),ipMax]] as const) {
        const {data,error} = await admin.rpc("arcade_auth_limit",{p_bucket:bucket,p_max:limit});
        if(error || !data) return false;
      }
      return true;
    };
    const must = (result: any) => { if (result.error) throw new Error("database"); return result.data; };
    if (input.action === "me") return reply(200,{role,name});
    if (input.action === "submit") {
      const subject = bounded(input.subject,3,100), body = bounded(input.body,5,4000);
      if (!subject || !body || (!uid && !guestHash)) return reply(400,{error:"Enter a subject and feedback."});
      if (!(await rate("submit",8,40))) return reply(429,{error:"Too many submissions. Try again in 10 minutes."});
      const t = must(await admin.from("arcade_feedback").insert({subject,body,author_name:name,submitted_by:uid,guest_hash:uid?null:guestHash}).select(feedbackCols).single());
      return reply(200,{thread:publicThread(t,uid,guestHash)});
    }
    if (input.action === "list") {
      if (input.staff && !staff) return reply(403,{error:"Staff access required."});
      if (!input.staff && !uid && !guestHash) return reply(200,{threads:[]});
      let q=admin.from("arcade_feedback").select(feedbackCols).order("updated_at",{ascending:false}).limit(100);
      if (!input.staff) {
        if (uid && guestHash) q=q.or("submitted_by.eq."+uid+",guest_hash.eq."+guestHash);
        else if(uid) q=q.eq("submitted_by",uid);
        else q=q.eq("guest_hash",guestHash!);
      }
      return reply(200,{threads:must(await q).map((t:any)=>publicThread(t,uid,guestHash))});
    }
    if (["thread","reply","status"].includes(input.action)) {
      if(!uuid(input.id)) return reply(400,{error:"Invalid feedback ID."});
      const t = must(await admin.from("arcade_feedback").select(feedbackCols).eq("id",input.id).maybeSingle());
      const own = t && ((uid && t.submitted_by===uid) || (guestHash && t.guest_hash===guestHash));
      if (!t || (!own && !staff)) return reply(404,{error:"Feedback not found."});
      if (input.action==="thread") {
        const messages = must(await admin.from("arcade_feedback_replies").select("id,author_name,author_role,body,created_at").eq("feedback_id",t.id).order("created_at",{ascending:true}).limit(300));
        return reply(200,{thread:publicThread(t,uid,guestHash),messages});
      }
      if (input.action==="status") {
        if (!moderator) return reply(403,{error:"Moderator access required."});
        if (!["open","resolved"].includes(input.status)) return reply(400,{error:"Invalid status."});
        must(await admin.from("arcade_feedback").update({status:input.status,updated_at:new Date().toISOString()}).eq("id",t.id));
        return reply(200,{ok:true});
      }
      if (!own && !moderator) return reply(403,{error:"Only admins and the owner can reply to other players' feedback."});
      const body=bounded(input.body,1,4000);
      if(!body) return reply(400,{error:"Enter a reply."});
      if(!(await rate("reply",35,100))) return reply(429,{error:"Too many replies. Try again later."});
      const author_role=moderator?role:uid?"player":"guest";
      must(await admin.from("arcade_feedback_replies").insert({feedback_id:t.id,author_name:name,author_role,body}));
      must(await admin.from("arcade_feedback").update({updated_at:new Date().toISOString(),...(!moderator?{status:"open"}:{})}).eq("id",t.id));
      return reply(200,{ok:true});
    }
    if (["chat","chat_send","chat_remove"].includes(input.action)) {
      if (!staff) return reply(403,{error:"Staff access required."});
      if(input.action==="chat") {
        const messages=must(await admin.from("arcade_staff_chat").select("id,author_name,author_role,body,created_at").is("removed_at",null).order("created_at",{ascending:false}).limit(100));
        return reply(200,{messages:messages.reverse()});
      }
      if(input.action==="chat_remove") {
        if(!moderator || !uuid(input.id)) return reply(403,{error:"Moderator access required."});
        must(await admin.from("arcade_staff_chat").update({removed_at:new Date().toISOString()}).eq("id",input.id));
        return reply(200,{ok:true});
      }
      const body=bounded(input.body,1,2000);
      if(!body) return reply(400,{error:"Enter a message."});
      if(!(await rate("chat",45,100))) return reply(429,{error:"Slow down before sending another message."});
      must(await admin.from("arcade_staff_chat").insert({author_id:uid,author_name:name,author_role:role,body}));
      return reply(200,{ok:true});
    }
    if (["rank_request", "rank_requests", "rank_decide"].includes(input.action)) {
      if (!uid) return reply(401,{error:"Sign in to request a rank."});
      if (input.action === "rank_request") {
        const reason=bounded(input.reason,20,2000), experience=bounded(input.experience,5,1000), availability=bounded(input.availability,3,300);
        if (!reason || !experience || !availability || !["tester","admin"].includes(input.requested_role)) return reply(400,{error:"Complete all fields."});
        if (staff) return reply(403,{error:"Your account already has staff access."});
        if (!(await rate("rank",3,15))) return reply(429,{error:"Too many requests. Try later."});
        const result=await admin.from("arcade_rank_requests").insert({user_id:uid,username:name,requested_role:input.requested_role,reason,experience,availability});
        if(result.error) return reply(400,{error:"You may already have a pending request."});
        return reply(200,{ok:true});
      }
      if(role!=="owner") return reply(403,{error:"Owner access required."});
      if(input.action==="rank_requests") return reply(200,{requests:must(await admin.from("arcade_rank_requests").select("id,user_id,username,requested_role,reason,experience,availability,status,created_at").order("created_at",{ascending:false}).limit(100))});
      if(!uuid(input.id) || !["approved","declined"].includes(input.status)) return reply(400,{error:"Invalid request."});
      const request=must(await admin.from("arcade_rank_requests").select("*").eq("id",input.id).eq("status","pending").maybeSingle());
      if(!request) return reply(404,{error:"Pending request not found."});
      if(input.status==="approved") {
        const existing=must(await admin.from("arcade_staff_roles").select("role").eq("user_id",request.user_id).maybeSingle());
        if(existing) return reply(409,{error:"This account already has a staff rank. Manage it in Ranks."});
        must(await admin.from("arcade_staff_roles").insert({user_id:request.user_id,role:request.requested_role}));
        must(await admin.from("arcade_role_audit").insert({actor_id:uid,target_id:request.user_id,role:request.requested_role}));
      }
      must(await admin.from("arcade_rank_requests").update({status:input.status}).eq("id",request.id).eq("status","pending"));
      return reply(200,{ok:true});
    }
    if (["roles","set_role"].includes(input.action)) {
      if(role!=="owner") return reply(403,{error:"Owner access required."});
      if(input.action==="roles") {
        const ranks=must(await admin.from("arcade_staff_roles").select("user_id,role,assigned_at").order("assigned_at",{ascending:true}).limit(200));
        const names=ranks.length?must(await admin.from("player_profiles").select("id,username").in("id",ranks.map((r:any)=>r.user_id))):[];
        return reply(200,{roles:ranks.map((r:any)=>({username:names.find((p:any)=>p.id===r.user_id)?.username||"Deleted profile",role:r.role}))});
      }
      const username=bounded(input.username,3,20);
      if(!username || !/^[A-Za-z0-9_]+$/.test(username) || !["admin","tester","player"].includes(input.role)) return reply(400,{error:"Enter an exact username and select a rank."});
      // Match exactly so '_' cannot act as a wildcard.
      const target=must(await admin.from("player_profiles").select("id,username").eq("username",username).maybeSingle());
      if(!target) return reply(404,{error:"Username not found. Use the exact capitalization."});
      const current=must(await admin.from("arcade_staff_roles").select("role").eq("user_id",target.id).maybeSingle());
      if(current?.role==="owner") return reply(403,{error:"The owner rank cannot be changed."});
      if(input.role==="player") must(await admin.from("arcade_staff_roles").delete().eq("user_id",target.id));
      else must(await admin.from("arcade_staff_roles").upsert({user_id:target.id,role:input.role,assigned_at:new Date().toISOString()}));
      must(await admin.from("arcade_role_audit").insert({actor_id:uid,target_id:target.id,role:input.role}));
      return reply(200,{ok:true});
    }
    return reply(400,{error:"Unknown action."});
  } catch {
    return reply(503,{error:"Could not complete the request. Try again."});
  }
});
