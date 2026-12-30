(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)], keys=Object.keys(catalog), labels=['許せない','泣いた','スカッと','怖すぎる','いいね']
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let shelf='urakoi-export-bookshelf-v1', saved=get(shelf,[]).filter(k=>keys.includes(k)), history=get('uHistory',[]).filter(k=>keys.includes(k)), pos=get('uPos',{}), votes=get('uVotes',{}),user=get('uID',''),stats=null,mode=2
if(!user){user=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');save('uID',user)}
function theme(d){document.documentElement.classList.toggle('dark',d);$('#theme').textContent=d?'☀':'☾';save('uDark',d)}
theme(get('uDark',false));$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('dark'))
const link=(k,txt='',suffix='')=>'<a class="item" href="/article/'+k+suffix+'">'+catalog[k].short+'<span>'+txt+' ›</span></a>'
const mark=k=>pos[k]?.done?'読了済み':pos[k]?.y>0?'途中':''
if($('#saved')){
 const draw=()=>{$('#saved').innerHTML=saved.map(k=>link(k,mark(k))+'<button data-del="'+k+'">本棚から外す</button>').join('')||'<p>まだ保存した物語はありません。</p>';$('#history').innerHTML=history.map(k=>link(k,mark(k),mark(k)==='途中'?'#resume':'')).join('')||'閲覧履歴はありません。'
 all('[data-del]').forEach(b=>b.onclick=()=>{saved=saved.filter(k=>k!==b.dataset.del);save(shelf,saved);draw()})}
 draw();$('#erase').onclick=()=>{history=[];pos={};save('uHistory',[]);save('uPos',{});draw()}
}
async function api(obj){
 if(window.preview||!location.protocol.startsWith('http'))return null
 try{let r=await fetch('/api/data',obj?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...obj,user})}:{cache:'no-store'});if(r.ok)return await r.json()}catch{}return null
}
const press=(b,value)=>b.setAttribute('aria-pressed',String(value))
if($('#cards')){
 if(location.hash==='#guides')requestAnimationFrame(()=>$('#guides').scrollIntoView())
 
 const q=$('#query'),params=new URLSearchParams(window.previewQuery||location.search)
 let tag=params.get('tag')||'すべて'
 let limit=5
 const more=$('#more')
 more.onclick=()=>{limit+=5;filter()}
 let bodies=null,loading=null
 const loadBodies=()=>loading??=fetch('/search.json').then(r=>r.ok?r.json():Promise.reject()).then(b=>{bodies=b;if(q.value.trim())filter()}).catch(()=>{loading=null})
 const filter=()=>{
 const initial=tag==='すべて'&&!q.value.trim()
 if(!initial)limit=5
 let n=0
 all('#cards .card').forEach(b=>{let k=b.dataset.id,d=catalog[k];b.hidden=!(['すべて','創作',d.cat,...d.tags].includes(tag)&&(JSON.stringify(d)+(bodies?.[k]||'')).toLowerCase().includes(q.value.trim().toLowerCase()));if(!b.hidden){n++;if(initial&&n>limit)b.hidden=true};b.querySelector('.mark').textContent=mark(k)})
 more.hidden=!initial||n<=limit;more.textContent='もっと読む　＋　'+Math.min(5,n-limit)+'話（全'+n+'話）'
 all('[data-filter]').forEach(b=>press(b,b.dataset.filter===tag))
 $('#results').innerHTML=tag==='体験談'?'体験談は募集準備中です。<a href="/submit">募集について</a>':n?(tag==='すべて'?'':(all('[data-filter]').some(b=>b.dataset.filter===tag)?tag+'　':''))+n+'作品 ・ 掲載中の物語はすべて創作です。':'該当する作品はありません。検索条件を変えてみてください。'
 }
 all('[data-filter]').forEach(b=>b.onclick=()=>{tag=b.dataset.filter;limit=5;q.value='';filter();$('#stories').scrollIntoView()})
 q.onfocus=loadBodies;q.oninput=()=>{loadBodies();filter()};$('#clear').onclick=()=>{limit=5;q.value='';tag='すべて';filter();q.focus()};filter()
 let last=history.find(k=>mark(k)==='途中');if(last)$('#resume').innerHTML='続きから読む'+link(last,'','#resume')
 let film=$('#ranks');for(let n of ['prev','next'])$('#'+n).onclick=()=>film.scrollBy({left:(film.firstChild.offsetWidth+10)*(n==='prev'?-1:1),behavior:'smooth'})
 all('[data-list]').forEach(btn=>btn.onclick=()=>{
 const week=btn.dataset.list==='weekly'
 $('#weekly').hidden=!week;$('#byFeel').hidden=week
 all('[data-list]').forEach(b=>press(b,b===btn))
 })
 $('#emotion').onchange=e=>{mode=labels.indexOf(e.target.value);ranking()}
 function ranking(){
 const available=keys.some(k=>stats?.[k]?.views||labels.some((_,i)=>stats?.[k]?.['r'+i]))
 $('#ranking h2').lastChild.textContent=available?'人気ランキング':'編集部のおすすめ'
 $('#ranking .switch').hidden=!available
 if(!available){
 $('#weekly').hidden=false;$('#byFeel').hidden=true
 $('#weekly').innerHTML=['f6','d5','b5'].map(k=>'<a class="pick" href="/article/'+k+'"><img loading="lazy" alt="" src="/images/'+catalog[k].pic+'.webp"><span>'+catalog[k].short+'</span></a>').join('')
 return
 }
 for(let [id,col,unit] of [['weekly','views','閲覧'],['feel','r'+mode,'票']]){
 let num=k=>Number(stats?.[k]?.[col])||0
 let list=keys.filter(num).sort((a,b)=>num(b)-num(a))
 $('#'+id).innerHTML=list.map((k,i)=>link(k,(list.findIndex(x=>num(x)===num(k))+1)+'位 · '+num(k)+unit)).join('')||((id==='weekly'?'週間':'「'+labels[mode]+'」の')+'ランキングは'+(stats?'集計中です。':'準備中です。'))
 }}
 ranking();api().then(d=>{stats=d?.stats;ranking()})
}
const k=$('article[data-story]')?.dataset.story
if(k){
 const d=catalog[k],box=$('.prose'),btn=$('#bookmark'),cont=$('#continue')
 history=[k,...history.filter(i=>i!==k)];save('uHistory',history)
 function refresh(){btn.textContent=saved.includes(k)?'本棚に保存済み':'本棚に保存';press(btn,saved.includes(k))}
 btn.onclick=()=>{saved=saved.includes(k)?saved.filter(x=>x!==k):[k,...saved];save(shelf,saved);refresh()};refresh()
 let size=get('uSize',18)
 function resize(n){size=Math.min(26,Math.max(14,n));box.style.setProperty('--size',size+'px');save('uSize',size);$('#larger').disabled=size>=26;$('#smaller').disabled=size<=14}
 resize(size);$('#larger').onclick=()=>resize(size+2);$('#smaller').onclick=()=>resize(size-2)
 const original=pos[k]?.y||0;cont.hidden=!original||pos[k]?.done
 cont.onclick=()=>{window.scrollTo(0,original*box.offsetHeight+box.offsetTop);cont.hidden=true}
 if((window.previewHash||location.hash)==='#resume'&&original)requestAnimationFrame(()=>cont.click())
 function paintMeter(){
 const r=box.getBoundingClientRect()
 const percent=Math.max(0,Math.min(100,(innerHeight-r.top)/r.height*100))
 $('#meter').value=percent
 $('.ending').classList.toggle('shown',r.bottom<innerHeight-15)
 }
 paintMeter()
 window.addEventListener('resize',paintMeter)
 if('ResizeObserver' in window)new ResizeObserver(paintMeter).observe(box)
 function progress(){
 paintMeter()
 const y=(scrollY-box.offsetTop)/box.offsetHeight
 if(box.getBoundingClientRect().bottom<=innerHeight+30)pos[k]={done:true,y:0}
 else if(y>0&&!pos[k]?.done)pos[k]={y}
 else return
 save('uPos',pos)
 }
 window.addEventListener('scroll',progress,{passive:true});window.addEventListener('pagehide',progress)
 const url=document.querySelector('link[rel=canonical]').href
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('#notice').textContent='リンクをコピーしました。'}catch{$('#notice').textContent=url}}
 $('#share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'【創作】'+d.title,url})}catch{}}else $('#copy').click()}
 function paint(){
 all('[data-vote]').forEach(b=>{let j=+b.dataset.vote;press(b,votes[k]?.includes(j)||false);b.querySelector('b').textContent=stats?(stats[k]?.['r'+j]||0):''})
 $('#status').textContent=stats?'感情は一つ選べます。いいねも一緒に押せます。':'反応はこのブラウザに保存されます。'
 }
 paint();let seq=0
 api({type:'view',k}).then(r=>{if(!seq&&r){stats=r.stats;votes[k]=r.mine;save('uVotes',votes);paint()}})
 all('[data-vote]').forEach(b=>b.onclick=async()=>{
 seq++;const j=+b.dataset.vote,old=votes[k]||[],on=!old.includes(j)
 votes[k]=old.filter(x=>j===4?x!==4:x===4);if(on)votes[k].push(j)
 save('uVotes',votes);paint();all('[data-vote]').forEach(x=>x.disabled=true)
 const r=await api({type:'vote',k,j,on});stats=r?.stats;if(r){votes[k]=r.mine;save('uVotes',votes)}paint();all('[data-vote]').forEach(x=>x.disabled=false)
 })
}
if(!window.preview&&location.hash==='#bookshelf')location.replace('/shelf')
if(!window.preview&&keys.includes(location.hash.slice(9))&&location.hash.startsWith('#article-'))location.replace('/article/'+location.hash.slice(9))
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()
