// 문지기 : 구글로 로그인한 사람 가운데 명단에 있는 사람에게만 열쇠를 건넨다.
// 저장소에 있는 파일은 모두 잠겨 있어서, 열쇠가 없으면 읽을 수 없다.
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const CONF={"apiKey": "AIzaSyBcJesQJG0aVYP-RuNNxg5NLJJ-YNyrXIk", "authDomain": "magic-skool.firebaseapp.com", "projectId": "magic-skool", "storageBucket": "magic-skool.firebasestorage.app", "messagingSenderId": "272627187984", "appId": "1:272627187984:web:dd0278fb985f8659b12595"};
const KEY='ddungi-key',$=i=>document.getElementById(i),say=(t,b='')=>{$('say').textContent=t;$('act').innerHTML=b};
let files={},aes=null,auth=null,au=null,fs=null,db=null,known;
const ready=(async()=>{
 const [a,b,c]=await Promise.all(['app','auth','firestore'].map(n=>import(FB+'firebase-'+n+'.js')));au=b;fs=c;
 const app=a.initializeApp(CONF,'ddungi');auth=au.getAuth(app);db=fs.getFirestore(app);
 await new Promise(r=>au.onAuthStateChanged(auth,u=>{known=u;r()}));return known
})();
ready.catch(()=>{});
const imp=k=>crypto.subtle.importKey('raw',Uint8Array.from(atob(k.trim().replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
async function unlock(name,key=aes){
 const r=await fetch0(name,{cache:'no-cache'});if(!r.ok)throw Error('http '+r.status);
 const b=new Uint8Array(await r.arrayBuffer()),out=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(1,13)},key,b.subarray(13));
 return b[0]?new Response(new Blob([out]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():out
}
const fetch0=window.fetch.bind(window),kind=p=>p.endsWith('.mp3')?'audio/mpeg':'application/json';
window.fetch=async(u,o)=>typeof u==='string'&&files[u]?new Response(await unlock(files[u]),{headers:{'content-type':kind(u)}}):fetch0(u,o);
window.vault={url:async p=>URL.createObjectURL(new Blob([await unlock(files[p])],{type:kind(p)})),
 out:async()=>{try{localStorage.removeItem(KEY)}catch{}try{await ready;await au.signOut(auth)}catch{}location.reload()}};
// 앱이 쓰는 저장 공간 모양에 Firestore를 맞춘다
const fix=e=>({code:e?.code==='permission-denied'?'invalid_argument':e?.code==='resource-exhausted'?'quota_exceeded':'unavailable'});
const soon=p=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n({code:'unavailable'}),12000))]).catch(e=>{throw fix(e)});
const snap=q=>({docs:q.docs.map(x=>({id:x.id,exists:true,data:()=>x.data()})),metadata:q.metadata});
window.claude={use:async n=>{
 if(n==='user')return{id:async()=>(await ready,auth.currentUser?.uid||null)};
 if(n!=='db')return null;await ready;
 return{collection:p=>{const c=fs.collection(db,'ddungi',p.split('/').pop(),'rec');return{
  doc:id=>({set:d=>soon(fs.setDoc(fs.doc(c,id),d))}),get:async()=>snap(await soon(fs.getDocsFromServer(c))),
  onSnapshot:(f,e)=>fs.onSnapshot(c,{includeMetadataChanges:true},q=>f(snap(q)),x=>e?.(fix(x)))}}}
}};
async function enter(k){
 const key=await imp(k),box=JSON.parse(new TextDecoder().decode(await unlock('app.bin',key)));
 aes=key;files=box.files;try{localStorage.setItem(KEY,k.trim())}catch{}
 document.open();document.write(box.html);document.close()
}
const LOGIN='<button id="in">구글로 로그인</button><p class="s"><span>카카오톡에서는 로그인이 안 돼.</span><span>메뉴에서 ‘다른 브라우저로 열기’를 눌러 줘.</span></p>';
function door(t){say(t,LOGIN);$('in').onclick=async()=>{
 try{const p=new au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await au.signInWithPopup(auth,p);await pass()}
 catch(e){if(/closed-by-user|cancelled/.test(e?.code))return;door(/blocked/.test(e?.code)?'로그인 창이 막혔어. 팝업을 허용하고 다시 눌러 줘.':'로그인하지 못했어. 크롬으로 열어서 다시 해 봐. ('+String(e?.code||e?.message||'').slice(0,60)+')')}}}
async function pass(){
 say('열쇠를 찾는 중…');let q;
 try{q=await fs.getDoc(fs.doc(db,'ddungi','key'))}catch(e){
  if(e?.code==='permission-denied')return door((auth.currentUser?.email||'이 계정')+'은 명단에 없어. 다른 계정으로 로그인해 줘.');throw e}
 const k=q.exists()&&q.data().k;if(k)try{return await enter(k)}catch(e){if(/^http|fetch/i.test(e?.message||''))throw e}
 // 처음 한 번 : 만든 사람이 열쇠를 넣는다
 say(k?'열쇠가 바뀌었어요. 새 열쇠를 넣어 주세요.':'처음 한 번만, 열쇠를 넣어 주세요.','<textarea id="k" rows="3" aria-label="열쇠" spellcheck="false"></textarea><button id="put">열쇠 넣기</button><p class="s" id="no" role="alert"></p>');
 $('put').onclick=async()=>{const v=$('k').value.trim();try{await unlock('app.bin',await imp(v))}catch{return $('no').textContent='맞지 않는 열쇠예요. 파일에 있는 줄을 그대로 붙여 넣어 주세요.'}
  try{await fs.setDoc(fs.doc(db,'ddungi','key'),{k:v})}catch{return $('no').textContent='이 계정으로는 열쇠를 넣을 수 없어요. 규칙에 적은 관리자 계정으로 로그인해 주세요.'}
  enter(v)}
}
(async()=>{
 let k=null;try{k=localStorage.getItem(KEY)}catch{}
 if(k)try{return await enter(k)}catch(e){if(/^http|fetch|network/i.test(e?.message||''))return say('인터넷에 연결되면 다시 열어 줘.','<button onclick="location.reload()">다시 열기</button>');try{localStorage.removeItem(KEY)}catch{}}
 try{(await ready)?await pass():door('초대받은 사람만 들어올 수 있어.')}catch(e){say('문을 여는 데 실패했어. 잠시 뒤에 다시 열어 줘. ('+String(e?.code||e?.message||'').slice(0,60)+')','<button onclick="location.reload()">다시 열기</button>')}
})();
