const $=s=>document.querySelector(s), app=$('#app');
const cfg=window.MS_NAMKEEN_SUPABASE||{};
const ready=cfg.url&&cfg.anonKey&&!cfg.url.includes('PASTE_')&&!cfg.anonKey.includes('PASTE_');
const client=ready&&window.supabase?window.supabase.createClient(cfg.url,cfg.anonKey):null;
const productFallback=['Kali','Sev','Fafdi','Gathiya'];
let user=null,profile=null,page='home',products=[],materials=[],activeTrip=null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleName=r=>({owner:'Owner',production:'Production',packing:'Packing',feri:'Feri'}[r]||r);
function msg(text){const el=$('#flash');if(el){el.textContent=text;el.hidden=false;setTimeout(()=>{if(el)el.hidden=true},4500)}else alert(text)}
function shell(html){app.innerHTML=`<div id="flash" class="notice" hidden></div>${html}`;}
function field(label,id,type='text',placeholder='',extra=''){return `<label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}" ${extra}>`}
function select(label,id,opts){return `<label for="${id}">${label}</label><select id="${id}">${opts.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>`}
function btn(label,id='save'){return `<button class="primary" id="${id}">${label}</button>`}
function login(){ $('#nav').style.display='none';$('#logoutTop').hidden=true;if(!ready){shell(`<div class="welcome"><div class="welcome-top">CLOUD SETUP</div><h1>Connect MS Namkeen</h1><p>તમારા ધંધાનો સરળ હિસાબ</p></div><div class="card"><h2 class="page-title">Supabase setup required</h2><p class="page-subtitle">Open <b>supabase-config.js</b> in your GitHub repository and add your Project URL and Publishable key.</p><div class="notice">Use only the publishable key (starts with sb_publishable_). Never use a service_role or secret key in the app.</div></div>`);return}
 shell(`<div class="welcome"><div class="welcome-top">NAMKEEN BUSINESS • MANAGEMENT</div><h1>Welcome to MS Namkeen 🥨</h1><p>તમારા ધંધાનો સરળ હિસાબ</p></div><div class="card"><h2 class="page-title">Login / પ્રવેશ</h2><p class="page-subtitle">Sign in with the account created in Supabase Authentication</p>${field('Email / ઈમેલ','email','email','name@example.com','autocomplete="username"')}${field('Password / પાસવર્ડ','password','password','Your password','autocomplete="current-password"')}<button class="primary" id="loginBtn">Sign in / પ્રવેશ કરો</button><p class="small muted">Worker accounts must be created by the Owner in Supabase Authentication and assigned a role profile.</p></div>`);
 $('#loginBtn').onclick=async()=>{const email=$('#email').value.trim(),password=$('#password').value;if(!email||!password)return msg('Enter email and password');const b=$('#loginBtn');b.disabled=true;b.textContent='Signing in…';const {data,error}=await client.auth.signInWithPassword({email,password});b.disabled=false;b.textContent='Sign in / પ્રવેશ કરો';if(error)return msg(error.message);await loadProfile(data.user)};
}
async function loadProfile(authUser){user=authUser;const {data,error}=await client.from('user_profiles').select('user_id,full_name,role,active').eq('user_id',user.id).maybeSingle();if(error){msg(error.message);await client.auth.signOut();user=null;return login()}if(!data||!data.active){msg('No active MS Namkeen role found. Ask the owner to assign your profile.');await client.auth.signOut();user=null;return login()}profile=data;$('#logoutTop').hidden=false;$('#logoutTop').onclick=logout;await loadMasters();page='home';render()}
async function loadMasters(){let p=await client.from('products').select('id,name').eq('active',true).order('name');if(!p.error)products=p.data||[];let m=await client.from('raw_materials').select('id,name,unit').eq('active',true).order('name');if(!m.error)materials=m.data||[]}
async function logout(){await client.auth.signOut();user=null;profile=null;$('#logoutTop').hidden=true;render()}
function nav(){ $('#nav').style.display='flex';$('#nav').querySelectorAll('button').forEach(b=>{const k=b.getAttribute('data');const allowed=profile.role==='owner'||k==='home'||k==='more'||(k==='work'&&['production','packing'].includes(profile.role))||(k==='sales'&&profile.role==='feri');b.hidden=!allowed;b.classList.toggle('active',k===page);b.onclick=()=>{page=k;render()}})}
function actions(){let a=profile.role==='owner'?[['🧂','Raw materials','Purchase & usage','materials'],['👨‍🍳','Production','Finished namkeen','production'],['📦','Packing','Brands & packet sizes','packing'],['₹','Sales','Direct & loose sales','sales'],['🛵','Feri','Load & trip records','feri'],['👥','Workers','Account setup guide','workers']]:profile.role==='production'?[['👨‍🍳','Production entry','Record finished kg','production'],['🧂','Material usage','Record ingredients used','materials']]:profile.role==='packing'?[['📦','Packing entry','Record packets','packing']]:[['🛵','Feri sales','Record customer sales','sales'],['↩️','Feri trip','Start or close a trip','feri']];return a.map(x=>`<button class="action-card" data-page="${x[3]}"><span class="action-icon">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></button>`).join('')}
async function home(){shell(`<section class="welcome"><div class="welcome-top">${roleName(profile.role).toUpperCase()} DASHBOARD</div><h1>નમસ્તે, ${esc(profile.full_name)}!</h1><p>Cloud business overview • લાઇવ હિસાબ</p></section><div class="metric-grid"><div class="metric-card"><div class="metric-icon">₹</div><div class="metric-value" id="salesTotal">…</div><div class="metric-label">Recorded sales</div></div><div class="metric-card"><div class="metric-icon">👨‍🍳</div><div class="metric-value" id="productionTotal">…</div><div class="metric-label">Production kg</div></div><div class="metric-card"><div class="metric-icon">📦</div><div class="metric-value" id="packingTotal">…</div><div class="metric-label">Packets packed</div></div><div class="metric-card"><div class="metric-icon">🛵</div><div class="metric-value" id="tripsTotal">…</div><div class="metric-label">Feri trips</div></div></div><div class="section-head"><h2>Quick activities / ઝડપી કામગીરી</h2><span class="subtle">Open module</span></div><div class="action-grid">${actions()}</div><div class="notice">Cloud mode is connected. Records entered here are saved in your Supabase project. Access is controlled by your assigned role.</div>`);
 const [s,p,k,t]=await Promise.all([client.from('sales').select('total'),client.from('production_batches').select('finished_kg'),client.from('packing_batches').select('packets_made,damaged_packets'),client.from('feri_trips').select('id')]);$('#salesTotal').textContent=s.error?'—':'₹'+(s.data||[]).reduce((a,x)=>a+Number(x.total||0),0).toFixed(0);$('#productionTotal').textContent=p.error?'—':(p.data||[]).reduce((a,x)=>a+Number(x.finished_kg||0),0).toFixed(1)+' kg';$('#packingTotal').textContent=k.error?'—':(k.data||[]).reduce((a,x)=>a+Number(x.packets_made||0)-Number(x.damaged_packets||0),0);$('#tripsTotal').textContent=t.error?'—':(t.data||[]).length;bindPageLinks();}
function bindPageLinks(){app.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=b.dataset.page;render()})}
function productOptions(){return products.map(p=>({value:p.id,label:p.name}))}
async function formPage(kind){let html='',title='';if(kind==='materials'){title='Raw materials / કાચો માલ';html=select('Material / સામગ્રી','material',materials.map(m=>({value:m.id,label:`${m.name} (${m.unit})`})))+select('Transaction / વ્યવહાર','direction',[{value:'in',label:'Purchase IN / ખરીદી'},{value:'out',label:'Used OUT / વપરાશ'}])+field('Quantity / જથ્થો','qty','number','0.00','min="0.001" step="0.001"')+field('Rate ₹ / ભાવ','rate','number','0.00','min="0" step="0.01"')+field('Supplier / Notes','notes','text','Optional');}
 if(kind==='production'){title='Production entry / ઉત્પાદન';html=select('Product / વસ્તુ','product',productOptions())+field('Finished quantity (kg) / તૈયાર માલ','qty','number','0.00','min="0.001" step="0.001"')+field('Besan used (kg) / બેસન','besan','number','0','min="0" step="0.001"')+field('Oil used (litre) / તેલ','oil','number','0','min="0" step="0.001"')+field('Wastage (kg) / બગાડ','waste','number','0','min="0" step="0.001"')+field('Notes','notes','text','Optional');}
 if(kind==='packing'){title='Packing entry / પેકિંગ';html=select('Product / વસ્તુ','product',productOptions())+select('Brand / બ્રાન્ડ','brand',['Plain','Own Brand','Other Brand'].map(x=>({value:x,label:x})))+select('Packet size / વજન','size',[{value:'500',label:'500 g'},{value:'1000',label:'1 kg'}])+field('Packets made / પેકેટ','qty','number','1','min="1" step="1"')+field('Damaged packets / ખરાબ પેકેટ','damaged','number','0','min="0" step="1"')+field('Notes','notes','text','Optional');}
 shell(`<button class="secondary" data-page="home">← Home</button><h2 class="page-title" style="margin-top:15px">${title}</h2><p class="page-subtitle">Entries are saved to the shared cloud database.</p><div class="card">${html}${btn('Save entry / નોંધો')}</div>`);$('#save').onclick=async()=>{let payload={created_by:user.id};if(kind==='materials'){payload.material_id=$('#material').value;payload.direction=$('#direction').value;payload.quantity=Number($('#qty').value);payload.rate=Number($('#rate').value||0);payload.notes=$('#notes').value;if(!payload.material_id||payload.quantity<=0)return msg('Select material and enter quantity');let {error}=await client.from('material_transactions').insert(payload);if(error)return msg(error.message)}if(kind==='production'){payload.product_id=$('#product').value;payload.finished_kg=Number($('#qty').value);payload.besan_kg=Number($('#besan').value||0);payload.oil_litre=Number($('#oil').value||0);payload.wastage_kg=Number($('#waste').value||0);payload.notes=$('#notes').value;if(!payload.product_id||payload.finished_kg<=0)return msg('Select product and enter quantity');let {error}=await client.from('production_batches').insert(payload);if(error)return msg(error.message)}if(kind==='packing'){payload.product_id=$('#product').value;payload.brand=$('#brand').value;payload.packet_size_g=Number($('#size').value);payload.packets_made=Number($('#qty').value);payload.damaged_packets=Number($('#damaged').value||0);payload.notes=$('#notes').value;if(!payload.product_id||payload.packets_made<=0||payload.damaged_packets>payload.packets_made)return msg('Check packet and damaged quantities');let {error}=await client.from('packing_batches').insert(payload);if(error)return msg(error.message)}msg('Saved to cloud successfully / ક્લાઉડમાં નોંધાયું');page='home';render()};bindPageLinks()}
async function salesPage(){let tripOpts=[{value:'',label:'Direct sale / સીધું વેચાણ'}];if(profile.role==='feri'){const {data}=await client.from('feri_trips').select('id,trip_date,status').eq('seller_id',user.id).in('status',['loading','on_route']).order('created_at',{ascending:false});(data||[]).forEach(t=>tripOpts.push({value:t.id,label:`Feri ${t.trip_date} • ${t.status}`}))}
 const opts=productOptions();shell(`<h2 class="page-title">Sales / વેચાણ</h2><p class="page-subtitle">Customer-specific negotiated price can be entered here.</p><div class="card">${field('Customer name / ગ્રાહક','customer','text','Walk-in')}${select('Product / વસ્તુ','product',opts)}${select('Sale type / વેચાણ','saleType',[{value:'loose',label:'Loose / છૂટક'},{value:'packed',label:'Packed / પેકેટ'}])}${field('Quantity / જથ્થો','qty','number','0.00','min="0.001" step="0.001"')}${field('Unit price ₹ / ભાવ','price','number','0.00','min="0" step="0.01"')}${field('Amount received ₹ / મળેલ રકમ','paid','number','Leave blank for full payment','min="0" step="0.01"')}${select('Payment / ચુકવણી','payment',[{value:'cash',label:'Cash'},{value:'upi',label:'UPI'},{value:'credit',label:'Credit'},{value:'partial',label:'Partial'}])}${profile.role==='feri'?select('Feri trip / ફેરો','trip',tripOpts):''}${btn('Save sale / વેચાણ નોંધો')}</div><div class="card"><h3>Recent sales</h3><div id="recentSales" class="empty">Loading…</div></div>`);
 $('#save').onclick=async()=>{const qty=Number($('#qty').value),price=Number($('#price').value),saleType=$('#saleType').value;if(qty<=0||price<0)return msg('Enter valid quantity and price');const pay=$('#payment').value;let payload={customer_name:$('#customer').value.trim()||'Walk-in',product_id:$('#product').value,sale_type:saleType,quantity:qty,unit:saleType==='loose'?'kg':'packet',unit_price:price,paid:$('#paid').value===''?(pay==='credit'?0:qty*price):Number($('#paid').value),payment_mode:pay==='cash'?'cash':pay==='upi'?'upi':pay==='credit'?'credit':'partial',source:profile.role==='feri'?'feri':'direct',trip_id:profile.role==='feri'?($('#trip').value||null):null,created_by:user.id};if(profile.role==='feri'&&!payload.trip_id)return msg('Start a Feri trip first');const {error}=await client.from('sales').insert(payload);if(error)return msg(error.message);msg('Sale saved to cloud');salesPage()};
 const {data,error}=profile.role==='owner'?await client.from('sales').select('customer_name,quantity,unit,unit_price,total,created_at').order('created_at',{ascending:false}).limit(8):{data:[],error:null};$('#recentSales').innerHTML=error?`<span class="danger">${esc(error.message)}</span>`:(data||[]).length?(data||[]).map(x=>`<div class="list-row"><span><b>${esc(x.customer_name||'Walk-in')}</b><small>${x.quantity} ${x.unit} • ₹${x.unit_price}/unit</small></span><b>₹${Number(x.total).toFixed(2)}</b></div>`).join(''):'No sales yet';bindPageLinks()}
async function feriPage(){let {data:trips,error}=await client.from('feri_trips').select('id,trip_date,status,opening_cash,cash_submitted,upi_submitted,seller_id').order('created_at',{ascending:false}).limit(20);shell(`<h2 class="page-title">Feri / ફેરિયો</h2><p class="page-subtitle">Load, travel, sales and return records</p>${profile.role==='owner'||profile.role==='feri'?`<div class="card"><h3>Start trip / ફેરો શરૂ કરો</h3>${field('Opening cash ₹ / શરૂઆતની રોકડ','cash','number','0','min="0" step="0.01"')}${btn('Start my trip')}</div>`:''}<div class="card"><h3>Recent trips</h3><div id="tripList">${error?esc(error.message):(trips||[]).map(t=>`<div class="list-row"><span><b>${esc(t.trip_date)}</b><small>${esc(t.status)} • Opening ₹${t.opening_cash}</small></span><span class="tag">${t.status}</span></div>`).join('')||'<div class="empty">No trips recorded</div>'}</div></div>`);if($('#save'))$('#save').onclick=async()=>{const {error}=await client.from('feri_trips').insert({seller_id:user.id,opening_cash:Number($('#cash').value||0)});if(error)return msg(error.message);msg('Feri trip started');feriPage()};bindPageLinks()}
async function async function stockPage(){
  if(profile.role!=='owner'){
    shell('<div class="card"><h2>Owner access only</h2><p class="muted">Finished stock overview is available to the owner.</p></div>');
    return;
  }
  let [p,k,s]=await Promise.all([
    client.from('production_batches').select('product_id,finished_kg'),
    client.from('packing_batches').select('product_id,packet_size_g,packets_made,damaged_packets'),
    client.from('sales').select('product_id,sale_type,quantity,unit')
  ]);
  const errs=[p.error?.message,k.error?.message,s.error?.message].filter(Boolean);
  let map={};
  products.forEach(x=>map[x.id]={name:x.name,loose:0,packed:0});
  (p.data||[]).forEach(x=>{if(map[x.product_id])map[x.product_id].loose+=Number(x.finished_kg)});
  (k.data||[]).forEach(x=>{
    if(map[x.product_id]){
      let good=Number(x.packets_made)-Number(x.damaged_packets);
      map[x.product_id].loose-=good*Number(x.packet_size_g)/1000;
      map[x.product_id].packed+=good;
    }
  });
  (s.data||[]).forEach(x=>{
    if(map[x.product_id]){
      if(x.unit==='kg')map[x.product_id].loose-=Number(x.quantity);
      else map[x.product_id].packed-=Number(x.quantity);
    }
  });

  const matOpts=materials.map(m=>({value:m.id,label:`${m.name} (${m.unit})`}));
  const unitOpts=['kg','litre','piece','packet'].map(u=>({value:u,label:u}));

  shell(`
    <h2 class="page-title">Finished stock / તૈયાર સ્ટોક</h2>
    <p class="page-subtitle">Estimated from cloud production, packing and sales records.</p>
    ${errs.length?`<div class="notice danger">Data load issue: ${esc(errs.join(' | '))}</div>`:''}
    ${Object.values(map).map(x=>`
      <div class="card">
        <b>${esc(x.name)}</b>
        <div class="two-col" style="margin-top:12px">
          <div><div class="metric-value">${x.loose.toFixed(2)} kg</div><div class="metric-label">Loose estimate</div></div>
          <div><div class="metric-value">${x.packed.toFixed(0)}</div><div class="metric-label">Packed packets</div></div>
        </div>
      </div>
    `).join('')||'<div class="empty">No product records</div>'}

    <div class="card">
      <h3>Add new product / નવી વસ્તુ ઉમેરો</h3>
      ${field('Product name / વસ્તુનું નામ','newProdName','text','e.g. Chavana')}
      <button class="primary" id="addProdBtn">Add product</button>
    </div>

    <div class="card">
      <h3>Add raw material / નવો કાચો માલ</h3>
      ${field('Material name / સામગ્રીનું નામ','newMatName','text','e.g. Ajwain')}
      ${select('Unit / એકમ','newMatUnit',unitOpts)}
      <button class="primary" id="addMatBtn">Add material</button>
    </div>

    <div class="card">
      <h3>Material stock adjustment / સ્ટોક એડજસ્ટમેન્ટ</h3>
      ${select('Material / સામગ્રી','adjMat',matOpts)}
      ${field('Adjustment quantity / જથ્થો','adjQty','number','0.00','min="0.001" step="0.001"')}
      ${field('Notes / નોંધ','adjNotes','text','Opening balance or physical count adjustment')}
      <button class="primary" id="addAdjBtn">Save adjustment</button>
    </div>

    <div class="notice">Important: this is a preliminary estimate. It does not yet reconcile opening stock, approved batches, Feri load/returns, damaged stock or stock adjustments. Verify before using for business decisions.</div>
  `);

  $('#addProdBtn').onclick=async()=>{
    const name=$('#newProdName').value.trim();
    if(!name)return msg('Enter a product name');
    const {error}=await client.from('products').insert({name,active:true});
    if(error)return msg(error.message);
    await loadMasters();
    msg('Product added');
    stockPage();
  };

  $('#addMatBtn').onclick=async()=>{
    const name=$('#newMatName').value.trim();
    const unit=$('#newMatUnit').value;
    if(!name)return msg('Enter a material name');
    const {error}=await client.from('raw_materials').insert({name,unit,active:true});
    if(error)return msg(error.message);
    await loadMasters();
    msg('Material added');
    stockPage();
  };

  $('#addAdjBtn').onclick=async()=>{
    const material_id=$('#adjMat').value;
    const quantity=Number($('#adjQty').value);
    const notes=$('#adjNotes').value.trim()||'Stock adjustment';
    if(!material_id||quantity<=0)return msg('Select material and enter valid quantity');
    const {error}=await client.from('material_transactions').insert({
      material_id,
      direction:'adjustment',
      quantity,
      rate:0,
      notes,
      created_by:user.id
    });
    if(error)return msg(error.message);
    msg('Stock adjustment saved');
    stockPage();
  };
}

async function workPage(){if(profile.role==='packing')return formPage('packing');if(profile.role==='production')return formPage('production');let [p,k]=await Promise.all([client.from('production_batches').select('id,finished_kg,status,created_at,products(name)').order('created_at',{ascending:false}).limit(30),client.from('packing_batches').select('id,packets_made,damaged_packets,brand,packet_size_g,status,created_at,products(name)').order('created_at',{ascending:false}).limit(30)]);shell(`<h2 class="page-title">Work review / કામની સમીક્ષા</h2><p class="page-subtitle">Owner can approve or reject submitted work.</p><div class="card"><h3>Production entries</h3>${p.error?esc(p.error.message):(p.data||[]).map(x=>`<div class="list-row"><span><b>${esc(x.products?.name||'Product')} • ${x.finished_kg} kg</b><small>${new Date(x.created_at).toLocaleString()} • ${esc(x.status)}</small></span>${x.status==='submitted'?`<span><button class="secondary" data-approve="production_batches|${x.id}|approved">Approve</button></span>`:`<span class="tag">${esc(x.status)}</span>`}</div>`).join('')||'<div class="empty">No production entries</div>'}</div><div class="card"><h3>Packing entries</h3>${k.error?esc(k.error.message):(k.data||[]).map(x=>`<div class="list-row"><span><b>${esc(x.products?.name||'Product')} • ${x.packets_made} packets</b><small>${x.brand} • ${x.packet_size_g}g • ${esc(x.status)}</small></span>${x.status==='submitted'?`<button class="secondary" data-approve="packing_batches|${x.id}|approved">Approve</button>`:`<span class="tag">${esc(x.status)}</span>`}</div>`).join('')||'<div class="empty">No packing entries</div>'}</div>`);app.querySelectorAll('[data-approve]').forEach(b=>b.onclick=async()=>{let [table,id,status]=b.dataset.approve.split('|');let {error}=await client.from(table).update({status,approved_by:user.id}).eq('id',id);if(error)return msg(error.message);msg('Entry approved');workPage()})}
function workersPage(){shell(`<h2 class="page-title">Worker accounts / કર્મચારી</h2><div class="card"><h3>Create worker login safely</h3><ol class="small"><li>In Supabase Dashboard open Authentication → Users → Add user.</li><li>Create their email and temporary password. Ask them to change it after first sign-in.</li><li>Copy that user's UUID.</li><li>Run the SQL below in SQL Editor, replacing UUID, name and role.</li></ol><pre style="white-space:pre-wrap;background:#f5f7f3;padding:12px;border-radius:10px;font-size:11px">insert into public.user_profiles(user_id,full_name,role,active) values ('USER-UUID','Worker Name','production',true);</pre><p class="small muted">Allowed roles: production, packing, feri. Never share the owner's password.</p></div>`)}
async function morePage(){shell(`<h2 class="page-title">More / વધુ</h2><div class="card"><div class="list-row"><span><b>Signed in as</b><small>${esc(profile.full_name)} • ${esc(profile.role)}</small></span><span class="tag">Active</span></div><div class="list-row"><span><b>Database</b><small>Supabase cloud</small></span><span class="tag">Connected</span></div><button class="primary" id="signout">Sign out / બહાર નીકળો</button><div class="notice">Your data is stored in the Supabase project. Keep your project credentials private. Only the publishable key belongs in the website.</div></div>`);$('#signout').onclick=logout}
async function render(){if(!client){login();return}if(!user){const {data}=await client.auth.getSession();if(data.session){await loadProfile(data.session.user);return}login();return}nav();try{await loadMasters();if(page==='home')await home();else if(page==='stock')await stockPage();else if(page==='work')await workPage();else if(page==='sales')await salesPage();else if(page==='more')await morePage();else if(['materials','production','packing'].includes(page))await formPage(page);else if(page==='feri')await feriPage();else if(page==='workers')workersPage();}catch(e){shell(`<div class="card"><h2>Something went wrong</h2><p class="danger">${esc(e.message||e)}</p><button class="primary" id="retry">Try again</button></div>`);$('#retry').onclick=render}}
if(client){client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){user=null;profile=null;login()} });}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
