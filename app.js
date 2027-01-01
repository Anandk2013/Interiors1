const $=id=>document.getElementById(id)
const paths={
 logo:'M4 20V10h3v10z M11 20V4h3v16z M18 20V7h3v13z',
 reset:'M3 4v6h6 M3 10a9 9 0 1 1 1 7',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6M8 21h8',
 rupee:'M5 4h14M5 9h14M6 4c10 0 10 10 0 10l8 7',
 down:'M3 5l7 7 4-4 7 9 M14 17h7v-7',
 trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7',
 check:'M3 12l6 6L21 5',close:'M5 5l14 14M19 5L5 19'
}
function icon(key,size=17){
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
}
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.icon,20))
const key='quotecompare.v1'
const fresh=()=>({names:['',''],manual:['',''],items:[['','','']]})
let data=fresh()
try{data=JSON.parse(localStorage.getItem(key))||data}catch{}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const money=n=>'₹'+(n/100).toLocaleString('en-IN',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})
const valid=s=>/^\d{1,11}(\.\d{0,2})?$/.test(s.trim())
const parse=s=>valid(s)?Math.round(Number(s)*100):null
const nameAt=i=>data.names[i].trim()||'Vendor '+String.fromCharCode(65+i)
function field(value,label,id,amount=false,extra=''){
 return '<div class="field">'+(amount?'<span>₹</span>':'')+'<input id="'+id+'" aria-label="'+label+'" placeholder="'+(amount?'Amount':label)+'" '+(amount?'inputmode="decimal"':'maxlength="80"')+' value="'+escapeText(value)+'">'+extra+'</div>'
}
function removeButton(type,i){
 return '<button class="delete" aria-label="Remove '+type+' '+(i+1)+'" data-'+type+'="'+i+'">'+icon(type==='item'?'trash':'close')+'</button>'
}
function render(){
 const n=data.names.length
 $('addVendor').hidden=n===3
 $('quotes').style.minWidth=(155+n*190)+'px'
 const cols=fn=>data.names.map((_,i)=>'<td>'+fn(i)+'</td>').join('')
 $('quotes').innerHTML='<thead><tr><th>Item description</th>'+data.names.map((v,i)=>'<th>'+field(v,'Vendor '+String.fromCharCode(65+i),'name-'+i,false,n===3?removeButton('vendor',i):'')+'</th>').join('')+'</tr></thead><tbody>'+
 data.items.map((row,r)=>'<tr><td>'+field(row[0],'Item '+(r+1),'item-'+r,false,removeButton('item',r))+'</td>'+cols(i=>field(row[i+1],'Item '+(r+1)+' vendor '+(i+1),'price-'+r+'-'+i,true))+'</tr>').join('')+
 '<tr><td>Manual total <small>(optional)</small></td>'+cols(i=>field(data.manual[i],'Manual total vendor '+(i+1),'manual-'+i,true))+'</tr><tr class="summary" id="summary"></tr></tbody>'
 update()
}
function update(){
 try{localStorage.setItem(key,JSON.stringify(data));$('saved').innerHTML=icon('check')+'Saved locally'}catch{$('saved').textContent='Saving unavailable'}
 let invalid=false
 document.querySelectorAll('[inputmode]').forEach(el=>{
   const bad=!!el.value.trim()&&!valid(el.value)
   el.setAttribute('aria-invalid',bad)
   invalid ||= bad
 })
 $('status').textContent=invalid?'Enter non-negative amounts with up to 11 whole digits and 2 decimal places, without commas.':''
 const rows=data.items.filter(row=>row.some(v=>v.trim()))
 const totals=data.manual.map((v,i)=>{
   if(v.trim())return parse(v)
   const prices=rows.map(row=>parse(row[i+1]))
   return prices.length&&!prices.includes(null)?prices.reduce((a,b)=>a+b,0):null
 })
 const ready=totals.filter(v=>v!==null)
 const min=Math.min(...ready),compare=ready.length>=2
 const winners=totals.flatMap((v,i)=>v===min?[nameAt(i)]:[])
 const cards=[['trophy','Cheapest vendor',compare?winners.join(' & '):'—'],['rupee','Lowest quotation',ready.length?money(min):'—'],['down','Potential savings',compare?money(Math.max(...ready)-min):'—']]
 $('cards').innerHTML=cards.map(([pic,title,value])=>'<div class="card"><i>'+icon(pic,25)+'</i><div><span class="label">'+title+'</span><strong>'+escapeText(value)+'</strong></div></div>').join('')
 $('summary').innerHTML='<td><strong>Total quote</strong><small>Difference from lowest</small></td>'+totals.map((v,i)=>{
   const best=compare&&v===min
   let detail='<small>'+(v===null?'Enter a complete quote':'Awaiting another quote')+'</small>'
   if(best)detail='<em>✓ Best price'+(winners.length>1?' · Tie':'')+'</em>'
   else if(compare&&v!==null)detail='<small>+'+money(v-min)+(min?' (+'+((v-min)*100/min).toFixed(2)+'%)':'')+'</small>'
   return '<td class="'+(best?'winner':'')+'"><strong>'+(v===null?'—':money(v))+'</strong>'+detail+(data.manual[i].trim()?'<br><small>Manual total</small>':'')+'</td>'
 }).join('')
}
$('quotes').oninput=({target})=>{
 const [kind,a,b]=target.id.split('-')
 const v=target.value
 if(kind==='price')data.items[a][+b+1]=v
 if(kind==='item')data.items[a][0]=v
 if(kind==='manual')data.manual[a]=v
 if(kind==='name')data.names[a]=v
 update()
}
$('quotes').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const {vendor,item}=btn.dataset
 if(item!==undefined)data.items.splice(+item,1)
 else{
   if(!confirm('Remove '+nameAt(+vendor)+' and its prices?'))return
   data.names.splice(+vendor,1)
   data.manual.splice(+vendor,1)
   data.items.forEach(row=>row.splice(+vendor+1,1))
 }
 render()
}
$('addVendor').onclick=()=>{
 data.names.push('');data.manual.push('')
 data.items.forEach(row=>row.push(''))
 render();$('name-2').focus()
}
$('addItem').onclick=()=>{
 data.items.push(Array(data.names.length+1).fill(''))
 render();$('item-'+(data.items.length-1)).focus()
}
$('reset').onclick=()=>{
 if(confirm('Clear all vendor names, items and prices?')){data=fresh();render()}
}
render()
