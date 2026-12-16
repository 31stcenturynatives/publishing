const ORIGIN='https://natives-cms-test.pages.dev';
const CALLBACK=ORIGIN+'/api/callback';
const COOKIE='__Host-natives-oauth';
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const clear=COOKIE+'=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0';
function result(ok, payload){
 const nonce=hex();
 const message='authorization:github:'+(ok?'success':'error')+':'+JSON.stringify(payload);
 const safe=JSON.stringify(message).replace(/</g,'\\u003c');
 return new Response('<!doctype html><html><meta charset="utf-8"><title>CMS login</title><p id="status">'+(ok?'Login complete. Return to the editor.':'Login failed. Close this window and try again.')+'</p><script nonce="'+nonce+'">const origin='+JSON.stringify(ORIGIN)+';const message='+safe+';const status=document.getElementById("status");if(window.opener){const send=()=>window.opener.postMessage("authorizing:github",origin);const timer=setInterval(send,500);window.addEventListener("message",function receive(e){if(e.origin!==origin||e.source!==window.opener)return;clearInterval(timer);window.removeEventListener("message",receive);window.opener.postMessage(message,origin);status.textContent="Login response sent. Return to the editor.";});send();setTimeout(()=>{clearInterval(timer);if(status.textContent!=="Login response sent. Return to the editor.")status.textContent="Editor did not respond. Open the CMS in Safari directly, then retry.";},15000);}else{status.textContent="No editor window detected. Open /admin/ in Safari directly and start login there.";}</script></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Set-Cookie':clear,'Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; frame-ancestors 'none'; base-uri 'none'"}});
}
export async function onRequestGet({request,env,params}){
 const url=new URL(request.url);
 if(url.origin!==ORIGIN)return new Response('Use the canonical CMS site.',{status:403,headers});
 if(!env.GITHUB_CLIENT_ID||!env.GITHUB_CLIENT_SECRET)return new Response('OAuth environment not configured.',{status:503,headers});
 if(params.action==='auth'){
   if(url.searchParams.get('provider')!=='github')return new Response('Unsupported provider',{status:400,headers});
   const state=hex();
   const target=new URL('https://github.com/login/oauth/authorize');
   target.search=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:CALLBACK,scope:'public_repo',state}).toString();
   return new Response(null,{status:302,headers:{...headers,Location:target.href,'Set-Cookie':COOKIE+'='+state+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=600'}});
 }
 if(params.action!=='callback')return new Response('Not found',{status:404,headers});
 const state=url.searchParams.get('state'),code=url.searchParams.get('code');
 const cookie=(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
 if(!state||!cookie||state!==cookie||!/^[a-f0-9]{64}$/.test(state)||!code)return result(false,{message:'Invalid or expired authorization. Please retry.'});
 try{
 const response=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:CALLBACK})});
 const token=await response.json();
 if(!response.ok||!token.access_token)return result(false,{message:'GitHub authorization failed.'});
 const check=await fetch('https://api.github.com/repos/31stcenturynatives/publishing',{headers:{Authorization:'Bearer '+token.access_token,Accept:'application/vnd.github+json','User-Agent':'Natives-CMS'}});
 const repo=await check.json();
 if(!check.ok||repo.permissions?.push!==true)return result(false,{message:'Repository write access required.'});
 return result(true,{token:token.access_token,provider:'github'});
 }catch{return result(false,{message:'Authentication service unavailable.'})}
}
