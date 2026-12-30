// 提携が決まったらサービス名、紹介文、リンク先を入力します。
const promotion={name:"",summary:"",url:""}
if(promotion.name&&promotion.url.startsWith('https://')){
 const target=document.querySelector('#guides,article .prose')
 if(target){
 const box=document.createElement('aside'),tag=document.createElement('small'),link=document.createElement('a'),p=document.createElement('p')
 box.className='ad';tag.textContent='PR　浮気調査の相談先';link.textContent=promotion.name+' ↗';link.href=promotion.url;link.rel='sponsored noopener';p.textContent=promotion.summary;box.append(tag,p,link)
 if(target.id)target.after(box);else target.parentElement.append(box)
 }
}
