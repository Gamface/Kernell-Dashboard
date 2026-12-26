const $=s=>document.querySelector(s)
const paths={
 Overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Orders:'M5 5h14v17H5zM9 3h6v4H9zM9 12h6M9 16h4',
 Production:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v8H6zM17 11h1',
 Customers:'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 3 0 7M18 14q4 1 4 6',
 Sales:'M3 3v18h18M7 16v-5m6 5V5m6 11V8',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 cash:'M12 2v20M18 6H9a4 3 0 0 0 0 6h6a4 3 0 0 1 0 6H6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l4 4 6-7',
 mode:'M3 7h18M3 17h18M8 4v6M16 14v6'}
const icon=k=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const stages=['New','In production','Ready','Completed'],colors=['#f59b25','#3266f6','#805be7','#0abe92']
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2})
function date(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')}
const fmt=(s,options={month:'short',day:'numeric'})=>new Date(s+'T12:00').toLocaleDateString('en-US',options)
const demo=()=>Array.from({length:21},(_,i)=>({
 id:1048-i,customer:['Oak & Pine Co.','Northside Athletics','Studio Bloom','River City Run Club','Atlas Coffee','Eastview High','Harbor Supply','Mason & Co.'][i%8],
 product:['Logo T-shirts','Team hoodies','Canvas totes','Race jerseys','Embroidered caps','Class shirts','Work polos','Vinyl decals'][i%8],
 qty:[48,24,100,60,32,120,16,250][i%8],amount:[864,960,750,1440,576,1800,480,375,720,320,910,480,320,405,1100,840,960,360,288,760,480][i],
 stage:[1,2,0,1,2,1,0,2,1,0,1,1,3,3,3,3,3,3,3,3,3][i],
 created:date(-Math.floor(i/3)),due:date(i>=12?-1:Math.floor(i/2)),notes:''
}))
let sample=localStorage.getItem('cp-mode')!=='live',page='Overview',filter='All',period=7,customer='',orders
const key=()=>sample?'cp-sample':'cp-live'
function load(){orders=JSON.parse(localStorage.getItem(key()))??(sample?demo():[])}
function save(next){try{localStorage.setItem(key(),JSON.stringify(next));orders=next;return true}catch{alert('Browser storage is full or unavailable. Changes could not be saved.');return false}}
const active=()=>orders.filter(o=>o.stage!==3)
const total=a=>a.reduce((n,o)=>n+Math.round(o.amount*100),0)/100
const sales=()=>orders.filter(o=>o.created>=date(1-period)&&o.created<=date())
const due=o=>o.stage!==3&&o.due<=date()
const pill=i=>'<span class="pill" style="--c:'+colors[i]+'"><i class="dot"></i>'+stages[i]+'</span>'
function go(p,f='All',name=''){page=p;filter=f;customer=name;$('#search').value='';render();window.scrollTo(0,0)}
function render(){
 $('time').textContent=fmt(date(),{weekday:'short',month:'short',day:'numeric',year:'numeric'})
 $('#mode').innerHTML=icon('mode')+(sample?'Demo data':'My shop')
 $('nav').innerHTML=Object.keys(paths).slice(0,5).map(p=>`<button class="${page===p?'active':''}" onclick="go('${p}')">${icon(p)}${p}</button>`).join('')
 $('h1').textContent=page==='Overview'?'Shop overview':page
 const q=$('#search').value.trim().toLowerCase()
 const list=orders.filter(o=>(!customer||o.customer===customer)&&[o.customer,o.product,'#'+o.id].some(x=>x.toLowerCase().includes(q))&&(filter==='All'||(filter==='Active'?o.stage!==3:filter==='Due'?due(o):stages[o.stage]===filter)))
 $('#content').innerHTML=page==='Overview'?overview():page==='Production'?board():page==='Customers'?customers():page==='Sales'?'<div class="charts">'+chart()+mix(sales())+'</div>'+table(sales(),'Orders booked · '+money(total(sales()))):table(list,customer||'Orders ('+list.length+')')
}
function overview(){
 const cards=[['Order value',money(total(sales())),'Last '+period+' days','cash','Sales','All'],['Open orders',active().length,'All active jobs','Orders','Orders','Active'],['Due today',active().filter(due).length,'Includes overdue','clock','Orders','Due'],['Ready',orders.filter(o=>o.stage===2).length,'Awaiting pickup','check','Orders','Ready']]
 return '<div class="cards">'+cards.map(([title,n,sub,k,p,f],i)=>`<button class="panel metric" onclick="go('${p}','${f}')"><div class="row"><span class="tile" style="color:${colors[[1,2,0,3][i]]};background:color-mix(in srgb,currentColor 10%,white)">${icon(k)}</span>${title}</div><strong>${n}</strong><small>${sub}</small></button>`).join('')+'</div><div class="charts">'+chart()+mix(orders)+'</div>'+table(orders.slice(0,6),'Recent orders')
}
function chart(){
 const days=Array.from({length:period},(_,i)=>date(i-period+1))
 const values=days.map(d=>total(orders.filter(o=>o.created===d)))
 const top=Math.max(4,Math.ceil(Math.max(...values)/400)*400)
 const pts=values.map((v,i)=>[i*600/(period-1),150-v/top*150])
 let path='M'+pts[0]
 for(let i=1;i<pts.length;i++){let [x,y]=pts[i],[a,b]=pts[i-1],m=(a+x)/2;path+=' C'+m+' '+b+' '+m+' '+y+' '+x+' '+y}
 return `<section class="panel"><div class="bar"><h2>Sales trend</h2><select aria-label="Sales period" onchange="period=+this.value;render()">${[7,14,30].map(n=>'<option value="'+n+'" '+(n===period?'selected':'')+'>Last '+n+' days</option>').join('')}</select></div><div class="chart"><div class="axis">${[4,3,2,1,0].map(i=>'<span>'+money(top*i/4)+'</span>').join('')}</div><div class="plot"><svg viewBox="0 0 600 150" preserveAspectRatio="none"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#4383ff" stop-opacity=".29"/><stop offset="1" stop-color="#4383ff" stop-opacity=".01"/></linearGradient></defs><path d="${path} L600 150H0Z" fill="url(#fill)"/><path d="${path}" stroke="#2964f8" fill="none" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${days.map((d,i)=>`<span class="point" tabindex="0" style="left:${i*100/(period-1)}%;bottom:${values[i]/top*100}%" aria-label="${fmt(d)} · ${money(values[i])}"></span>${i%Math.ceil(period/7)===0?'<span class="day" style="left:'+i*100/(period-1)+'%">'+(period===7?fmt(d,{weekday:'short'}):fmt(d,{month:'numeric',day:'numeric'}))+'</span>':''}`).join('')}</div></div></section>`
}
function mix(rows){
 let start=0,counts=stages.map((_,i)=>rows.filter(o=>o.stage===i).length)
 const stops=counts.map((n,i)=>{if(!n)return '';let a=start;start+=n/rows.length*360;return colors[i]+' '+a+'deg '+(start-Math.min(2,(start-a)/6))+'deg,white 0 '+start+'deg'}).filter(Boolean)
 return `<section class="panel"><h2>Order status</h2><div class="row mix"><div class="ring" style="background:${rows.length?'conic-gradient('+stops.join(',')+')':'#edf1f6'}"><div>${rows.length}<small>Orders</small></div></div><div class="legend">${stages.map((s,i)=>`<button onclick="go('Orders','${s}')"><i class="dot" style="--c:${colors[i]}"></i>${s}<b>${counts[i]}</b></button>`).join('')}</div></div></section>`
}
function table(rows,title){
 const controls=page==='Overview'?`<button class="link" onclick="go('Orders')">View all orders</button>`:page==='Orders'?`<div class="actions">${customer?`<button class="link" onclick="go('Orders')">Clear customer</button>`:''}<select aria-label="Filter orders" onchange="filter=this.value;render()">${['All','Active','Due',...stages].map(s=>'<option '+(filter===s?'selected':'')+'>'+s+'</option>').join('')}</select><button class="secondary" onclick="download()">Export CSV</button></div>`:''
 window.visibleRows=rows
 return `<section class="panel table"><div class="bar"><h2>${escapeText(title)}</h2>${controls}</div><div class="scroll"><table><thead><tr>${['Order','Customer','Product','Qty','Due date','Status','Total'].map(s=>'<th>'+s+'</th>').join('')}</tr></thead><tbody>${rows.map(o=>`<tr onclick="edit(${o.id})"><td><button class="link">#${o.id}</button></td><td>${escapeText(o.customer)}</td><td>${escapeText(o.product)}</td><td>${o.qty}</td><td style="color:${due(o)&&o.due<date()?'#ba3347':'inherit'}">${o.due===date()?'Today':fmt(o.due)}</td><td>${pill(o.stage)}</td><td><b>${money(o.amount)}</b></td></tr>`).join('')}</tbody></table></div>${rows.length?'':'<div class="empty">No orders to show.</div>'}</section>`
}
function board(){return '<div class="board">'+stages.map((_,i)=>{const jobs=orders.filter(o=>o.stage===i).sort((a,b)=>a.due.localeCompare(b.due));return '<section><div class="row">'+pill(i)+'<b>'+jobs.length+'</b></div>'+jobs.map(o=>`<button class="panel job" onclick="edit(${o.id})"><span class="link">#${o.id}</span><strong>${escapeText(o.customer)}</strong>${o.qty} × ${escapeText(o.product)}<small>Due ${fmt(o.due)}</small>${i<3?`<span class="link">Update status</span>`:''}</button>`).join('')+(jobs.length?'':'<p class="empty">No jobs</p>')+'</section>'}).join('')+'</div>'}
function customers(){
 const names=[...new Set(orders.map(o=>o.customer))].sort()
 return '<section class="panel table"><div class="scroll"><table><thead><tr><th>Customer</th><th>Orders</th><th>Open</th><th>Order value</th></tr></thead><tbody>'+names.map(name=>{const rows=orders.filter(o=>o.customer===name);return `<tr onclick="go('Orders','All',this.querySelector('button').textContent)"><td><button class="link">${escapeText(name)}</button></td><td>${rows.length}</td><td>${rows.filter(o=>o.stage!==3).length}</td><td>${money(total(rows))}</td></tr>`}).join('')+'</tbody></table></div>'+(names.length?'':'<p class="empty">Customers appear when you add an order.</p>')+'</section>'
}
