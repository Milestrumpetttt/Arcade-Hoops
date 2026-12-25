// Arcade Hoops accounts use Supabase Auth; publishable key is safe for browsers.
const accountClient=window.supabase.createClient('https://baheuzpiesrncxxfejhg.supabase.co','sb_publishable_0axOszXJ-UphJmYSZrCbGw_Fklw-A1C')
const accountStatus=$('accountStatus')
const guestKey='arcadehoops.guest'
function getGuest(){try{return localStorage.getItem(guestKey)||''}catch{return ''}}
function setGuest(name){try{if(name)localStorage.setItem(guestKey,name);else localStorage.removeItem(guestKey);return true}catch{return false}}
function accountMessage(message){accountStatus.textContent=message}
function accountBusy(busy){for(const id of ['accountSignIn','accountSignUp','accountForgot','accountSignOut','profileSave','accountSetPassword'])$(id).disabled=busy}
function validUsername(value){return /^[A-Za-z0-9_]{3,20}$/.test(value)}
async function refreshAccount(){
 const guest=getGuest()
 if(guest){$('accountSignedOut').hidden=true;$('accountSignedIn').hidden=false;$('accountWelcome').textContent='LOCAL GUEST: '+guest;$('profileUsername').value=guest;return}
 const {data,error}=await accountClient.auth.getUser()
 const user=error?null:data.user
 $('accountSignedOut').hidden=!!user;$('accountSignedIn').hidden=!user
 if(!user)return
 $('accountWelcome').textContent='SIGNED IN: '+user.email
 const result=await accountClient.from('player_profiles').select('username').eq('id',user.id).maybeSingle()
 if(result.error){accountMessage('Could not load profile. Please try again.');return}
 $('profileUsername').value=result.data?.username||user.user_metadata?.requested_username||''
 if(!result.data&&validUsername($('profileUsername').value))await saveAccountProfile(user)
}
$('accountGuest').onclick=async()=>{
 const username=$('accountUsername').value.trim();if(!validUsername(username)){accountMessage('Enter a username of 3–20 letters, numbers, or underscores.');return}
 if(!setGuest(username)){accountMessage('Device storage is unavailable.');return}accountMessage('Local guest profile saved.');await refreshAccount()
}
async function saveAccountProfile(user){
 const username=$('profileUsername').value.trim()
 if(!validUsername(username)){accountMessage('Username must be 3–20 letters, numbers, or underscores.');return}
 const {error}=await accountClient.from('player_profiles').upsert({id:user.id,username})
 accountMessage(error?(error.code==='23505'?'Username is taken. Choose another.':'Could not save username. Try again.'):'Username saved.')
}
$('accountOpen').onclick=()=>{accountMessage('');showPage('accountPage');refreshAccount()}
$('accountBack').onclick=()=>showPage('front')
$('accountSignIn').onclick=async()=>{
 accountBusy(true);accountMessage('Signing in…')
 try{const {error}=await accountClient.auth.signInWithPassword({email:$('accountEmail').value.trim(),password:$('accountPassword').value})
 if(error){accountMessage(error.message);return} $('accountPassword').value='';accountMessage('Signed in.');await refreshAccount()
 }catch{accountMessage('Could not connect. Check your connection and try again.')}finally{accountBusy(false)}
}
$('accountSignUp').onclick=async()=>{
 const username=$('accountUsername').value.trim(),password=$('accountPassword').value
 if(!validUsername(username)){accountMessage('Username must be 3–20 letters, numbers, or underscores.');return}
 if(password.length<8){accountMessage('Use at least 8 characters for your password.');return}
 accountBusy(true);accountMessage('Creating account…')
 try{const {data,error}=await accountClient.auth.signUp({email:$('accountEmail').value.trim(),password,options:{data:{requested_username:username},emailRedirectTo:(location.hostname==='ah27.pages.dev'?'https://arcadehoops27.pages.dev':location.origin)+'/'}})
 if(error){accountMessage(error.message);return}
 $('accountPassword').value=''
 if(data.session){accountMessage('Account created.');await refreshAccount()}else accountMessage('Check your email to confirm your account, then return here to sign in.')
 }catch{accountMessage('Could not connect. Check your connection and try again.')}finally{accountBusy(false)}
}
$('accountForgot').onclick=async()=>{
 const email=$('accountEmail').value.trim();if(!email){accountMessage('Enter your email first.');return}
 accountBusy(true)
 try{const {error}=await accountClient.auth.resetPasswordForEmail(email,{redirectTo:(location.hostname==='ah27.pages.dev'?'https://arcadehoops27.pages.dev':location.origin)+'/'})
 accountMessage(error?error.message:'If an account exists for that email, check your inbox for a reset link.')
 }catch{accountMessage('Could not connect. Try again.')}finally{accountBusy(false)}
}
$('profileSave').onclick=async()=>{if(getGuest()){const name=$('profileUsername').value.trim();if(!validUsername(name)){accountMessage('Invalid username.');return}if(setGuest(name)){await refreshAccount();accountMessage('Guest profile saved.')}else accountMessage('Could not save locally.');return}accountBusy(true);try{const {data}=await accountClient.auth.getUser();if(data.user)await saveAccountProfile(data.user)}catch{accountMessage('Could not save username.')}finally{accountBusy(false)}}
$('accountSignOut').onclick=async()=>{if(getGuest()){setGuest('');$('accountSignedIn').hidden=true;$('accountSignedOut').hidden=false;accountMessage('Guest profile closed.');return}accountBusy(true);try{const {error}=await accountClient.auth.signOut();if(error){accountMessage(error.message);return}accountMessage('Signed out.');await refreshAccount()}catch{accountMessage('Could not sign out.')}finally{accountBusy(false)}}
$('accountSetPassword').onclick=async()=>{
 const password=$('accountNewPassword').value
 if(password.length<8){accountMessage('Use at least 8 characters.');return}
 accountBusy(true)
 try{const {error}=await accountClient.auth.updateUser({password});if(error){accountMessage(error.message);return}$('accountNewPassword').value='';$('accountRecovery').hidden=true;accountMessage('Password updated.')}catch{accountMessage('Could not update password.')}finally{accountBusy(false)}
}
accountClient.auth.onAuthStateChange((event)=>{
 if(event==='PASSWORD_RECOVERY'){
  $('accountRecovery').hidden=false;$('accountSignedOut').hidden=true
  showPage('accountPage');accountMessage('Choose a new password.')
 }
})

 // Account form modes
 let creatingAccount=false
 function renderAccountForm(){
  const emailEnabled=!creatingAccount||$('accountEmailOpt').checked
  $('accountEmailField').hidden=!emailEnabled
  $('accountPasswordField').hidden=!emailEnabled
  $('accountUsernameField').hidden=!creatingAccount
  $('accountEmailOption').hidden=!creatingAccount
  $('accountEmailOption').style.display=creatingAccount?'block':'none'
  $('accountSignIn').hidden=creatingAccount
  $('accountCreateMode').hidden=creatingAccount
  $('accountSignUp').hidden=!creatingAccount
  $('accountGuest').hidden=true
  $('accountForgot').hidden=creatingAccount
  $('accountSignInMode').hidden=!creatingAccount
  $('guestNote').hidden=!creatingAccount||emailEnabled
  $('accountSignUp').textContent=emailEnabled?'CREATE ACCOUNT':'CREATE LOCAL PROFILE'
  $('accountPassword').autocomplete=creatingAccount?'new-password':'current-password'
 }
 $('accountCreateMode').onclick=()=>{creatingAccount=true;$('accountEmailOpt').checked=false;accountMessage('');renderAccountForm()}
 $('accountSignInMode').onclick=()=>{creatingAccount=false;accountMessage('');renderAccountForm()}
 $('accountEmailOpt').onchange=renderAccountForm
 const emailSignup=$('accountSignUp').onclick
 $('accountSignUp').onclick=()=>creatingAccount&&!$('accountEmailOpt').checked?$('accountGuest').click():emailSignup()
 renderAccountForm()
