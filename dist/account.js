// Arcade Hoops account UI
const accountClient=window.supabase.createClient('https://baheuzpiesrncxxfejhg.supabase.co','sb_publishable_0axOszXJ-UphJmYSZrCbGw_Fklw-A1C')
let creatingAccount=false, accountBusyFlag=false
function accountMessage(s){$('accountStatus').textContent=s}
function validUsername(s){return /^[A-Za-z0-9_]{3,20}$/.test(s)}
function renderAccountForm(){
 const email=creatingAccount&&$('accountEmailOpt').checked
 $('accountEmailOption').hidden=!creatingAccount
 $('accountEmailField').hidden=!email
 $('accountSignIn').hidden=creatingAccount
 $('accountCreateMode').hidden=creatingAccount
 $('accountSignUp').hidden=!creatingAccount
 $('accountSignInMode').hidden=!creatingAccount
 $('accountForgot').hidden=creatingAccount
 $('accountResetField').hidden=true
 $('accountPassword').autocomplete=creatingAccount?'new-password':'current-password'
}
async function refreshAccount(){
 const {data}=await accountClient.auth.getSession()
 const user=data.session?.user
 $('accountSignedOut').hidden=!!user
 $('accountSignedIn').hidden=!user
 if(!user)return
 const {data:p,error}=await accountClient.from('player_profiles').select('username').eq('id',user.id).maybeSingle()
 if(error){accountMessage('Could not load your profile.');return}
 let name=p?.username||user.user_metadata?.requested_username||''
 if(!p&&validUsername(name)){
  const saved=await accountClient.from('player_profiles').insert({id:user.id,username:name})
  if(saved.error)accountMessage('Choose another username and save it.')
 }
 $('accountWelcome').textContent='SIGNED IN: '+name
 $('profileUsername').value=name
}
async function passwordAccount(action){
 if(accountBusyFlag)return
 const username=$('accountUsername').value.trim(),password=$('accountPassword').value
 if(!validUsername(username)){accountMessage('Use 3–20 letters, numbers, or underscores.');return}
 if(password.length<8||password.length>128){accountMessage('Use a password of 8–128 characters.');return}
 accountBusyFlag=true;accountMessage(action==='login'?'Signing in…':'Creating account…')
 try{
  if(action==='signup'&&$('accountEmailOpt').checked){
   const email=$('accountEmail').value.trim()
   if(!email||!$('accountEmail').checkValidity()){accountMessage('Enter a valid email.');return}
   const redirect=location.hostname==='ah27.pages.dev'?'https://arcadehoops27.pages.dev/':location.origin+'/'
   const {data,error}=await accountClient.auth.signUp({email,password,options:{data:{requested_username:username},emailRedirectTo:redirect}})
   if(error){accountMessage(error.message);return}
   if(!data.session){accountMessage('Check your email to confirm, then sign in with your username.');return}
  }else{
   const res=await fetch('https://baheuzpiesrncxxfejhg.supabase.co/functions/v1/arcade-account',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_0axOszXJ-UphJmYSZrCbGw_Fklw-A1C'},body:JSON.stringify({action,username,password})})
   const body=await res.json()
   if(!res.ok){accountMessage(body.error||'Account request failed.');return}
   const {error}=await accountClient.auth.setSession({access_token:body.access_token,refresh_token:body.refresh_token})
   if(error){accountMessage('Could not start session. Try signing in.');return}
  }
  $('accountPassword').value='';accountMessage('Signed in.');await refreshAccount()
 }catch{accountMessage('Could not connect. Try again.')}finally{accountBusyFlag=false}
}
$('accountOpen').onclick=()=>{accountMessage('');showPage('accountPage');refreshAccount().catch(()=>accountMessage('Could not load account.'))}
$('accountBack').onclick=()=>showPage('front')
$('accountCreateMode').onclick=()=>{creatingAccount=true;$('accountEmailOpt').checked=false;accountMessage('');renderAccountForm()}
$('accountSignInMode').onclick=()=>{creatingAccount=false;accountMessage('');renderAccountForm()}
$('accountEmailOpt').onchange=renderAccountForm
$('accountSignIn').onclick=()=>passwordAccount('login')
$('accountSignUp').onclick=()=>passwordAccount('signup')
$('accountForgot').onclick=()=>{$('accountResetField').hidden=false;accountMessage('Enter the email linked to your account. Email-free accounts cannot be recovered by email.')}
$('accountSendReset').onclick=async()=>{const email=$('accountResetEmail').value.trim();if(!email||!$('accountResetEmail').checkValidity()){accountMessage('Enter a valid email.');return}try{const redirect=location.hostname==='ah27.pages.dev'?'https://arcadehoops27.pages.dev/':location.origin+'/';const {error}=await accountClient.auth.resetPasswordForEmail(email,{redirectTo:redirect});accountMessage(error?error.message:'If an account exists, check your inbox.')}catch{accountMessage('Could not send reset link.')}}
$('profileSave').onclick=async()=>{const username=$('profileUsername').value.trim();if(!validUsername(username)){accountMessage('Invalid username.');return}const {data}=await accountClient.auth.getUser();if(!data.user)return;const {error}=await accountClient.from('player_profiles').upsert({id:data.user.id,username});accountMessage(error?'Username unavailable or could not be saved.':'Username saved.');if(!error)await refreshAccount()}
$('accountSignOut').onclick=async()=>{const {error}=await accountClient.auth.signOut({scope:"local"});accountMessage(error?'Could not sign out.':'Signed out.');await refreshAccount()}
$('accountSetPassword').onclick=async()=>{const password=$('accountNewPassword').value;if(password.length<8){accountMessage('Use at least 8 characters.');return}const {error}=await accountClient.auth.updateUser({password});accountMessage(error?error.message:'Password updated.');if(!error){$('accountNewPassword').value='';$('accountRecovery').hidden=true;await refreshAccount()}}
accountClient.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY'){$('accountRecovery').hidden=false;$('accountSignedOut').hidden=true;$('accountSignedIn').hidden=true;showPage('accountPage');accountMessage('Choose a new password.')}})
renderAccountForm()

accountClient.auth.onAuthStateChange(event=>{if(event==='SIGNED_IN'||event==='INITIAL_SESSION')setTimeout(()=>refreshAccount().catch(()=>{}),0)})
