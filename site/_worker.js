const ids=["a5", "c6", "d5", "f6", "b5", "a6", "b6", "c5", "d6", "e6", "f5", "a2", "b1", "f2", "d2", "e2", "c1", "e1", "d1", "f1", "c2", "b2", "a1", "e5", "wedding", "rain"]
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {async fetch(request,env){
 const u=new URL(request.url)
 if(u.pathname!='/api/data')return env.ASSETS.fetch(request)
 const db=env.DB
 if(!db)return reply({},503)
 const day=Math.floor((Date.now()+9*3600000)/86400000)
 const sql=(q,...x)=>db.prepare(q).bind(...x)
 let mine=[]
 try{
 if(request.method==='POST'){
 if(request.headers.get('Origin')!==u.origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({},403)
 if(Number(request.headers.get('Content-Length'))>20000)return reply({},413)
 const {type,k,user,j,on}=await request.json()
 if(!/^[a-f0-9]{32}$/.test(user)||typeof user!=='string')return reply({},400)
 if(!ids.includes(k))return reply({},400)
 if(type==='view'){
 await db.batch([sql('DELETE FROM views WHERE day<?',day-6),sql('INSERT OR IGNORE INTO views VALUES(?,?,?)',day,k,user)])
 }else if(type==='vote'&&Number.isInteger(j)&&j>=0&&j<5&&typeof on==='boolean'){
 const slot=j===4?1:0
 if(on)await sql('INSERT OR REPLACE INTO reactions VALUES(?,?,?,?)',k,user,slot,j).run()
 else await sql('DELETE FROM reactions WHERE k=? AND visitor=? AND slot=?',k,user,slot).run()
 }else return reply({},400)
 mine=(await sql('SELECT j FROM reactions WHERE k=? AND visitor=?',k,user).all()).results.map(x=>x.j)
 }else if(request.method!=='GET')return reply({},405)
 const stats=Object.fromEntries(ids.map(k=>[k,{}]))
 const [views,votes]=await db.batch([sql('SELECT k,count(*) n FROM views WHERE day>=? GROUP BY k',day-6),db.prepare('SELECT k,j,count(*) n FROM reactions GROUP BY k,j')])
 for(const row of views.results)if(ids.includes(row.k))stats[row.k].views=row.n
 for(const row of votes.results)if(ids.includes(row.k))stats[row.k]['r'+row.j]=row.n
 return reply({stats,mine})
 }catch{return reply({},503)}
}}
