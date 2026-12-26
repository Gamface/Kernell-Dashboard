const dialog=$('dialog'),form=$('form')
function modal(title,body,submit){
 form.innerHTML='<div class="bar"><h2>'+title+'</h2><button type="button" class="close" onclick="dialog.close()" aria-label="Close">×</button></div>'+body
 form.onsubmit=e=>{e.preventDefault();submit(new FormData(form))}
 dialog.showModal()
}
function settings(){
 modal('Shop workspace',`<p>${sample?'You are viewing sample orders. Switch to My shop to start entering your own orders.':'You are viewing My shop. Demo orders are stored separately.'}</p><p>Orders are stored only in this browser on this device. Export a CSV from Orders before clearing browser data.</p><button class="primary">Switch to ${sample?'My shop':'demo data'}</button>`,()=>{
 localStorage.setItem('cp-mode',sample?'live':'demo');sample=!sample;load();dialog.close();go('Overview')
 })
}
function edit(id){
 const old=orders.find(o=>o.id===id)
 const o=old||{id:Math.max(1000,Number(localStorage.getItem(key()+'-last')),...orders.map(o=>o.id))+1,customer,product:'',qty:1,amount:'',created:date(),due:date(3),stage:0,notes:''}
 modal((old?'Order #'+id:'New order')+(sample?' · Demo':''),`
 <div class="fields"><label class="wide">Customer<input name="customer" required pattern=".*\\S.*" list="names" maxlength="100" value="${escapeText(o.customer)}"></label>
 <datalist id="names">${[...new Set(orders.map(o=>o.customer))].map(s=>'<option value="'+escapeText(s)+'"></option>').join('')}</datalist>
 <label class="wide">Product<input name="product" required pattern=".*\\S.*" maxlength="120" value="${escapeText(o.product)}"></label>
 <label>Quantity<input type="number" required min="1" max="9999999" name="qty" value="${o.qty}"></label>
 <label>Order total ($)<input type="number" required min="0" max="99999999" step=".01" name="amount" value="${o.amount}"></label>
 <label>Order date<input type="date" name="created" required max="${date()}" value="${o.created}"></label>
 <label>Due date<input type="date" name="due" required value="${o.due}"></label>
 <label class="wide">Status<select name="stage">${stages.map((s,i)=>'<option value="'+i+'" '+(i===o.stage?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <label class="wide">Print instructions<textarea name="notes" rows="2" maxlength="3000">${escapeText(o.notes)}</textarea></label></div>
 <div class="actions">${old?'<button type="button" class="danger" id="remove">Delete</button>':''}<button type="button" class="secondary" onclick="dialog.close()">Cancel</button><button class="primary">Save order</button></div>`,data=>{
 const v=Object.fromEntries(data)
 if(v.due<v.created){alert('Due date must be on or after the order date.');return}
 const next={...o,...v,customer:v.customer.trim(),product:v.product.trim(),qty:+v.qty,stage:+v.stage,amount:+v.amount}
 if(!save(old?orders.map(x=>x.id===id?next:x):[next,...orders]))return
 if(!old)localStorage.setItem(key()+'-last',next.id)
 dialog.close();if(!old)go('Orders');else render()
 })
 if(old)$('#remove').onclick=()=>{if(confirm('Delete order #'+id+'?')&&save(orders.filter(x=>x.id!==id))){dialog.close();render()}}
}
function download(){
 const rows=[['Order','Customer','Product','Quantity','Order total USD','Order date','Due date','Status','Instructions'],...window.visibleRows.map(o=>[o.id,o.customer,o.product,o.qty,o.amount,o.created,o.due,stages[o.stage],o.notes])]
 const csv=rows.map(row=>row.map(x=>'"'+String(x).replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download=key()+'-'+date()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('#search').oninput=()=>{page='Orders';filter='All';customer='';render()}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dialog.open&&document.activeElement!==$('#search')){e.preventDefault();$('#search').focus()}})
$('#mode').onclick=settings
$('[data-icon]').innerHTML=icon('search')
load();render()
