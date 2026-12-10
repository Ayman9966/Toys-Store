import { snapshot, publish } from '../lib/publish.mjs';

const ADMIN = String.raw`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>TinyToys Manager</title>
  <style>
    :root{
      color-scheme:light;
      --bg:#f7f5fa;
      --card:#ffffff;
      --accent:#7662a0;
      --accent-2:#9077bf;
      --ink:#30283f;
      --muted:#796d88;
      --line:#e8e1f0;
      --soft:#f3eff8;
      --danger:#a22645;
      --success:#1f7a46;
      --radius:22px;
      font-family:system-ui,Tahoma,sans-serif;
    }
    *{box-sizing:border-box}
    html,body{margin:0;background:var(--bg);color:var(--ink);scrollbar-width:none;-ms-overflow-style:none}
    html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{display:none;width:0;height:0}
    body{overflow-x:hidden}
    main{max-width:1180px;margin:auto;padding:22px 14px 42px}
    .topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
    h1{margin:0;font-size:clamp(28px,4vw,44px);letter-spacing:-1px}
    .lead{margin:8px 0 0;color:var(--muted);line-height:1.8;font-size:15px}
    .stack{display:grid;gap:16px}
    .card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px;box-shadow:0 10px 30px #30283f08}
    .card h2{margin:0 0 16px;font-size:clamp(22px,3vw,34px)}
    .muted{color:var(--muted)}
    .grid2,.grid3{display:grid;gap:14px}
    .grid2{grid-template-columns:repeat(2,minmax(0,1fr))}
    .grid3{grid-template-columns:repeat(3,minmax(0,1fr))}
    label{display:block;font-weight:700;color:var(--ink)}
    .hint{display:block;color:var(--muted);font-size:12px;margin-top:5px;font-weight:500}
    input:not([type=checkbox]):not([type=file]),textarea,select{
      width:100%;margin-top:7px;min-height:46px;border:1px solid #dad2e8;border-radius:14px;
      padding:11px 13px;background:white;color:var(--ink);font:inherit
    }
    textarea{min-height:160px;resize:vertical;direction:ltr}
    input:focus,textarea:focus,select:focus{outline:2px solid #baaadf;outline-offset:1px}
    input[type=checkbox]{accent-color:var(--accent);width:18px;height:18px;vertical-align:middle}
    .checkline{display:flex;align-items:center;gap:10px;padding-top:8px}
    button{
      font:inherit;border:0;border-radius:14px;cursor:pointer;min-height:46px;padding:11px 16px;
      background:var(--accent);color:white;font-weight:700;transition:transform .15s ease,opacity .15s ease,background .15s ease
    }
    button:hover{background:#66518e}
    button:active{transform:scale(.98)}
    button.secondary{background:var(--soft);color:var(--accent)}
    button.ghost{background:transparent;color:var(--accent);border:1px solid var(--line)}
    button:disabled{opacity:.45;cursor:default;transform:none}
    .actions{display:flex;flex-wrap:wrap;gap:10px}
    .scroll{overflow:auto;border:1px solid var(--line);border-radius:18px;background:white}
    table{width:100%;border-collapse:collapse;min-width:1220px}
    th,td{padding:10px 8px;border-bottom:1px solid #eee;text-align:right;vertical-align:top}
    th{position:sticky;top:0;background:#f4f0f9;z-index:1;white-space:nowrap}
    td input:not([type=checkbox]){min-width:95px;min-height:40px;padding:8px 10px;border-radius:10px}
    td:nth-child(2) input{min-width:190px}
    td:nth-child(6) input, td:nth-child(7) input, td:nth-child(10) input{min-width:170px}
    td:last-child{width:82px}
    .status{margin-top:10px;min-height:24px;line-height:1.6}
    .status.error{color:var(--danger)}
    .status.success{color:var(--success)}
    .status.info{color:var(--muted)}
    .summary-strip{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px}
    .pill{background:#f5f1fa;color:var(--accent);border-radius:999px;padding:8px 12px;font-size:13px;font-weight:700}
    .publish-box{display:flex;flex-direction:column;gap:10px}
    .publish-box button{width:fit-content;min-width:250px}
    .danger{background:#fff0f4;color:var(--danger);border:1px solid #f0c3d0}
    .inline{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .count{font-size:13px;color:var(--muted)}
    @media(max-width:900px){.grid2,.grid3{grid-template-columns:1fr}.topbar{align-items:flex-start;flex-direction:column}.publish-box button{width:100%}}

    /* Compact dashboard: constrain grid min-content sizes instead of clipping page. */
    :root{--radius:14px;font-size:14px}body{overflow-x:visible}main{width:100%;max-width:1100px;padding:18px 16px 130px} .topbar{flex-direction:row;align-items:center;margin-bottom:12px;flex-wrap:wrap}h1{font-size:24px;letter-spacing:0}.lead{font-size:12px;margin-top:3px}.stack{grid-template-columns:minmax(0,1fr);gap:10px}.card{min-width:0;padding:15px;box-shadow:none}.card h2,dialog h2{font-size:17px;margin:0 0 10px}.grid2{gap:10px 16px}.grid2>*{min-width:0}label{font-size:13px}input:not([type=checkbox]):not([type=file]),textarea,select{min-width:0;max-width:100%;min-height:36px;padding:7px 10px;border-radius:9px;margin-top:5px}input[type=file]{max-width:100%;font:inherit}textarea{min-height:120px}button{min-height:36px;border-radius:9px;padding:7px 12px;font-size:13px}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}.stats>div{background:white;border:1px solid var(--line);border-radius:12px;padding:10px;color:var(--muted);font-size:12px}.stats b{display:block;font-size:22px;color:var(--ink)}.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.tabs button{background:white;color:var(--accent);border:1px solid var(--line)}.tabs button.active{background:var(--accent);color:white}.productlist{margin-top:8px}.productrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(65px,auto) auto;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.productrow:last-child{border:0}.productrow strong,.productrow small{display:block;overflow-wrap:anywhere}.productrow small{color:var(--muted);font-size:12px}.productrow .actions{gap:5px}.productrow .actions button{padding:6px 10px}.publish-box{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,1100px);z-index:4;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px 12px;align-items:center;border-radius:14px 14px 0 0;box-shadow:0 -4px 24px #30283f10;padding:10px 15px max(10px,env(safe-area-inset-bottom))}.publish-box button{min-width:0;width:auto}.publish-box .status{grid-column:1/-1;margin:0;min-height:0;font-size:12px;overflow-wrap:anywhere}.status{font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 0;min-height:0}dialog{width:min(560px,calc(100% - 24px));max-height:85dvh;overflow:auto;border:1px solid var(--line);border-radius:16px;padding:16px;color:var(--ink)}dialog::backdrop{background:#30283f65}[hidden]{display:none!important}button:focus-visible{outline:2px solid #9275bb;outline-offset:2px}@media(max-width:600px){main{padding:12px 10px 145px}.card{padding:12px}.grid2{grid-template-columns:minmax(0,1fr)}.productrow{grid-template-columns:minmax(0,1fr) auto;gap:6px}.productrow .actions{grid-column:1/-1}.publish-box{width:100%}.stats>div{padding:8px}.topbar h1{font-size:20px}input:not([type=checkbox]):not([type=file]),textarea{font-size:16px}.tabs button{flex:1 1 auto}} 
  
/* Mobile focus zoom fix: keep pinch zoom accessible. */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
button,a,summary{touch-action:manipulation}
@media (max-width: 768px), (hover: none) and (pointer: coarse){
  input,select,textarea{font-size:16px!important}
}
</style>
</head>
<body>
  <main>
    <div class="topbar">
      <div>
        <h1 id="storetitle">Store Manager</h1>
        <p class="lead">إدارة المنتجات وإعدادات المتجر</p>
      </div>
      <form method="post" action="/api/admin?action=logout">
        <button type="submit" class="secondary">تسجيل الخروج</button>
      </form>
    </div>

    <div class="stats"><div>المنتجات <b id="statall">0</b></div><div>متوفر <b id="statavailable">0</b></div><div>غير متوفر <b id="statunavailable">0</b></div></div>
<nav class="tabs" aria-label="أقسام الإدارة"><button type="button" data-tab="products">المنتجات</button><button type="button" data-tab="import">استيراد CSV</button><button type="button" data-tab="images">الصور</button><button type="button" data-tab="settings">الإعدادات</button></nav><div class="stack">
      <section class="card panel" data-panel="settings" hidden>
        <h2>إعدادات المتجر والواتساب</h2>
        <div class="grid2">
          <label>اسم المتجر
            <input id="brand" type="text" placeholder="tinytoys.">
          </label>
          <label>رقم واتساب لاستقبال الطلبات
            <input id="whatsapp" type="tel" dir="ltr" placeholder="201012345678">
            <span class="hint">هيظهر للعميل في زر الطلب عبر واتساب.</span>
          </label>
          <label>رسالة ختامية للطلب
            <input id="ordermessage" type="text" placeholder="لو الطلب متاح، ياريت تأكيد الحجز.">
          </label>
          <label>مكان البازار
            <input id="location" type="text" placeholder="مثال: النادي الأهلي - الشيخ زايد">
          </label>
        </div>
        <label class="checkline"><input id="waenabled" type="checkbox"> <span>تفعيل استقبال الطلبات عبر واتساب</span></label>
        <p id="configstatus" class="status info" role="status"></p>
      </section>

      <section class="card panel" data-panel="import" hidden>
        <h2>استيراد المنتجات</h2>
        <div class="grid2">
          <label>استيراد ملف CSV
            <input type="file" id="file" accept=".csv,text/csv,.tsv">
            <span class="hint">لو جاي من Excel احفظ الملف بصيغة CSV UTF-8.</span>
          </label>
          <div class="inline" style="align-items:end;justify-content:flex-start">
            <button id="parse" type="button">استيراد ومعاينة</button>
            
          </div>
        </div>
        <label>أو الصق البيانات من Excel مع صف العناوين
          <textarea id="source" spellcheck="false">ID,Name,Category,Price,OldPrice,Image,Available
T001,عربية ريموت,عربيات,150,180,T001.svg,TRUE
T002,كاميرا فقاعات,ترفيهية,65,,T002.svg,TRUE</textarea>
        </label>
        <p id="errors" class="status" role="status"></p>
      </section>

      <section class="card panel" data-panel="products">
        <div class="inline" style="justify-content:space-between">
          <h2 style="margin:0">المنتجات</h2>
          <div class="count" id="count"></div><button id="blank" type="button">+ إضافة منتج</button>
        </div>
        <div class="inline" style="margin-bottom:12px">
          <label style="margin:0">تعديل كل الأسعار بنسبة مئوية
            <input id="percent" type="number" value="0" step="any" style="max-width:170px">
          </label>
          <button id="bulk" type="button" class="secondary">تطبيق النسبة</button>
        </div>
        <input id="productsearch" type="search" placeholder="بحث بالاسم أو الكود أو التصنيف" aria-label="بحث المنتجات">
        <div id="rows" class="productlist"></div>
      </section>

      <section class="card panel" data-panel="images" hidden>
        <h2>رفع الصور</h2>
        <div class="grid2">
          <label>اختار صور المنتجات
            <input id="images" type="file" accept="image/*" multiple>
            <span class="hint">سمّي كل صورة بكود اللعبة: <strong>T001.jpg</strong> أو <strong>T001.png</strong>.</span>
          </label>
          <div>
            <div class="summary-strip">
              <span class="pill" id="imgcount">0 صور جاهزة للنشر</span>
              <span class="pill" id="pendingcount">0 تعديل محلي</span>
            </div>
            <p id="imgstatus" class="status info" role="status"></p>
          </div>
        </div>
      </section>

      <section class="card publish-box" aria-label="حفظ التعديلات">
        
        <span id="dirtylabel" class="muted">جاري التحميل…</span>
        <button id="publish" type="button" disabled>حفظ ونشر جميع التعديلات</button>
        <p id="publishstatus" class="status info" role="status" aria-live="polite"></p>
      </section>
    </div>
  </main><dialog id="editdialog"><form id="editform"><div class="inline" style="justify-content:space-between"><h2>بيانات المنتج</h2><button type="button" class="secondary" id="editcancel">إغلاق</button></div><div id="editfields" class="grid2"></div><p id="editerror" class="status error"></p><button type="submit">تطبيق التعديل</button></form></dialog>

  <script src="/config.js"></script>
  <script src="/csv.js"></script>
  <script>
    const $ = (id) => document.getElementById(id);
    let products = [];
    let failed = false;
    let ready = false;
    let working = false;
    let revision = '';
    let baseline = '';
    function stateKey(){return JSON.stringify([TinyCSV.encode(products),currentConfig()]);}
    const pending = new Map();
    const fields = ['id','name','category','price','oldPrice','image','description','minAge','maxAge','gallery'];

    function setStatus(id, message, type = 'info') {
      const node = $(id);
      node.textContent = message || '';
      node.className = 'status ' + type;
    }

    function updateCounters() {
      $('count').textContent = products.length + ' منتجات';
      $('statall').textContent=products.length;$('statavailable').textContent=products.filter(p=>p.available).length;$('statunavailable').textContent=products.filter(p=>!p.available).length;
      $('storetitle').textContent=($('brand').value.trim()||'Toys Store')+' · Manager';
      $('dirtylabel').textContent=!ready?'جاري تحميل البيانات…':countDirty()?'تعديلات غير محفوظة':'لا توجد تعديلات معلقة';
      $('imgcount').textContent = pending.size + ' صور جاهزة للنشر';
      $('pendingcount').textContent = countDirty() + ' تعديل محلي';
    }

    function countDirty() {
      let n = 0;
      if (pending.size) n += pending.size;
      try { if (baseline && stateKey() !== baseline) n += 1; } catch { n += 1; }
      return n;
    }

    function normalizeEmpty(value) {
      return value === '' ? '' : value;
    }

    const names={id:'الكود',name:'اسم المنتج',category:'التصنيف',price:'السعر',oldPrice:'السعر القديم',image:'الصورة أو الرابط',description:'الوصف',minAge:'أقل عمر',maxAge:'أكبر عمر',gallery:'صور إضافية ( | )'};
    let editing=null;
    function switchTab(name){document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==name);document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===name);b.setAttribute('aria-pressed',String(b.dataset.tab===name));});}
    document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
    switchTab('products');
    function openEditor(product){if(!ready||working)return; editing=product;const draft=product||{id:nextId(),name:'',category:'أخرى',price:'',available:true};const holder=$('editfields');holder.replaceChildren();for(const key of fields){const label=document.createElement('label');label.textContent=names[key];const input=document.createElement('input');input.name=key;input.value=draft[key]??'';if(['price','oldPrice','minAge','maxAge'].includes(key)){input.type='number';input.min='0';input.step='any';}if(['id','name','price'].includes(key))input.required=true;label.append(input);holder.append(label);}const label=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.name='available';c.checked=!!draft.available;label.append(c,document.createTextNode(' متاح للبيع'));holder.append(label);$('editerror').textContent='';$('editdialog').showModal();}
    function nextId(){let i=1;while(products.some(p=>p.id==='T'+String(i).padStart(3,'0')))i++;return 'T'+String(i).padStart(3,'0');}
    $('editcancel').onclick=()=>$('editdialog').close();
    $('editform').onsubmit=e=>{e.preventDefault();const form=new FormData(e.currentTarget);const draft={};for(const key of fields)draft[key]=String(form.get(key)||'').trim();draft.available=form.has('available');const test=products.map(p=>p===editing?draft:p);if(!editing)test.push(draft);const result=TinyCSV.validate(TinyCSV.encode(test));if(result.errors.length){$('editerror').textContent=result.errors.join('؛ ');return;}products=result.products;$('editdialog').close();show();};
    function show(){const rows=$('rows');rows.replaceChildren();const q=$('productsearch').value.trim().toLowerCase();for(const p of products){if(![p.id,p.name,p.category].join(' ').toLowerCase().includes(q))continue;const row=document.createElement('article');row.className='productrow';const info=document.createElement('div');const title=document.createElement('strong');title.textContent=p.name||'منتج بدون اسم';const sub=document.createElement('small');sub.textContent=p.id+' · '+p.category+' · '+(p.available?'متوفر':'غير متوفر');info.append(title,sub);const price=document.createElement('b');price.textContent=p.price+' ج.م';const actions=document.createElement('div');actions.className='actions';const edit=document.createElement('button');edit.type='button';edit.className='secondary';edit.textContent='تعديل';edit.onclick=()=>openEditor(p);const del=document.createElement('button');del.type='button';del.className='ghost danger';del.textContent='حذف';del.onclick=()=>{if(!ready||working)return;if(confirm('حذف '+p.name+'؟')){products=products.filter(x=>x!==p);show();}};actions.append(edit,del);row.append(info,price,actions);rows.append(row);}if(!rows.children.length)rows.textContent='لا توجد منتجات مطابقة.';updateCounters();}
    $('productsearch').oninput=show;

    function parse() {
      try {
        const result = TinyCSV.validate($('source').value);
        failed = !!result.errors.length;
        if(!failed) products = result.products;
        setStatus('errors', result.errors.join('\n'), failed ? 'error' : 'success');
        if (!failed && products.length) setStatus('errors', 'تم استيراد البيانات بنجاح ويمكنك تعديلها الآن.', 'success');
        show();
      } catch (e) {
        failed = true;
        setStatus('errors', e.message, 'error');
        show();
      }
    }

    function currentConfig() {
      let n = $('whatsapp').value.trim().replace(/[\s()+-]/g,'');
      if (n.startsWith('00')) n = n.slice(2);
      if (/^01[0125]\d{8}$/.test(n)) n = '20' + n.slice(1);
      if (n && !/^[1-9]\d{7,14}$/.test(n)) throw Error('رقم واتساب غير صالح');
      return {
        brand: $('brand').value.trim() || 'tinytoys.',
        whatsapp: n,
        currency: (window.STORE_CONFIG && window.STORE_CONFIG.currency) || 'ج.م',
        whatsappEnabled: $('waenabled').checked,
        orderMessage: $('ordermessage').value.trim(),
        location: $('location').value.trim()
      };
    }

    async function api(action, data) {
      const r = await fetch('/api/admin?action=' + action, {
        method: data ? 'POST' : 'GET',
        cache: 'no-store',
        headers: data ? { 'Content-Type': 'application/json' } : {},
        body: data ? JSON.stringify(data) : undefined
      });
      let out;
      try { out = await r.json(); }
      catch { throw Error('تعذر الاتصال أو انتهت الجلسة. رمز ' + r.status); }
      if (!r.ok) throw Error(out.error || 'تعذر تنفيذ العملية');
      return out;
    }

    function base64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }

    async function load() {
      try {
        const snap = await api('snapshot');
        revision = snap.revision;
        $('source').value = snap.csv;
        parse();
        for (const [id,key] of [['brand','brand'],['whatsapp','whatsapp'],['ordermessage','orderMessage'],['location','location']]) $(id).value = snap.config[key] || '';
        $('waenabled').checked = snap.config.whatsappEnabled !== false;
        ready = true;
        baseline = stateKey();
        $('publish').disabled = false;
        setStatus('publishstatus', 'تم تحميل أحدث بيانات GitHub. عدّل ثم اضغط حفظ ونشر.', 'success');
        setStatus('configstatus', 'الإعدادات دي هتتحفظ تلقائياً مع زر الحفظ الرئيسي.', 'info');
        updateCounters();
      } catch (e) {
        setStatus('publishstatus', e.message, 'error');
      }
    }

    $('parse').onclick = () => {if(ready&&!working&&confirm('استبدال قائمة المنتجات بالبيانات المستوردة؟')){parse();if(!failed)switchTab('products');}};
    $('file').onchange = async (e) => {
      if (!e.target.files[0]) return;
      $('source').value = await e.target.files[0].text();
      setStatus('errors','الملف جاهز. اضغط استيراد ومعاينة لتأكيد الاستبدال.','info');
    };

    $('blank').onclick = () => openEditor(null);

    $('bulk').onclick = () => {
      const n = Number($('percent').value);
      if (!Number.isFinite(n) || n < -100) return;
      for (const p of products) {
        if (p.price !== '' && Number.isFinite(Number(p.price))) p.price = Math.round(Number(p.price) * (1 + n / 100) * 100) / 100;
        if (p.oldPrice !== null && p.oldPrice !== '' && Number.isFinite(Number(p.oldPrice))) p.oldPrice = Math.round(Number(p.oldPrice) * (1 + n / 100) * 100) / 100;
      }
      show();
      updateCounters();
    };

    $('images').onchange = async (e) => {
      working = true;
      $('publish').disabled = true;
      let errors = [];
      let done = 0;
      for (const file of e.target.files) {
        const id = file.name.replace(/\.[^.]+$/, '');
        const p = products.find((x) => x.id.toLowerCase() === id.toLowerCase());
        if (!p || !/^[a-z0-9_-]+$/i.test(p.id)) {
          errors.push(file.name + ' : كود غير مطابق أو غير صالح');
          continue;
        }
        try {
          const u = URL.createObjectURL(file);
          const img = new Image();
          try {
            img.src = u;
            await img.decode();
            const scale = Math.min(1, 800 / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', .82));
            if (!blob) throw Error('image');
            const name = p.id + (blob.type === 'image/webp' ? '.webp' : '.png');
            p.image = name;
            pending.set(name, blob);
            done++;
          } finally {
            URL.revokeObjectURL(u);
          }
        } catch {
          errors.push(file.name + ' : تعذر ضغط الصورة');
        }
      }
      setStatus('imgstatus', 'تم تجهيز ' + done + ' صورة.' + (errors.length ? ' ' + errors.join('؛ ') : ''), errors.length ? 'error' : 'success');
      show();
      updateCounters();
      working = false;
      $('publish').disabled = !ready;
    };

    $('publish').onclick = async () => {
      if (!ready || working) return;
      working = true;
      $('publish').disabled = true;
      const controls = [...document.querySelectorAll('input,textarea,button')].filter((node) => !node.disabled && node.id !== 'publish');
      controls.forEach((node) => { node.disabled = true; });
      try {
        if (failed) throw Error('صحح أخطاء الاستيراد أولاً');
        const csv = TinyCSV.encode(products);
        const validated = TinyCSV.validate(csv);
        if (validated.errors.length) throw Error(validated.errors.join('؛ '));
        if(!validated.products.length&&!confirm('نشر متجر بدون منتجات؟'))return;
        const config = currentConfig();
        const images = [];
        for (const [name, blob] of pending) {
          if (products.some((p) => p.image === name)) images.push({ name, base64: await base64(blob) });
        }
        const data = { revision, csv, config, images };
        if (new Blob([JSON.stringify(data)]).size > 3800000) throw Error('حجم الدفعة كبير. انشر الصور على دفعات أصغر.');
        setStatus('publishstatus', 'جاري الحفظ على GitHub…', 'info');
        const result = await api('publish', data);
        revision = result.revision;
        pending.clear();
        baseline = stateKey();
        setStatus('publishstatus', 'تم الحفظ على GitHub. النشر على Vercel لم يتم التحقق منه بعد. الإصدار: ' + result.revision.slice(0,7), 'success');
        setStatus('configstatus', 'تم حفظ إعدادات المتجر والواتساب ضمن آخر نشر.', 'success');
        setStatus('imgstatus', 'لا توجد صور معلقة حالياً.', 'info');
        updateCounters();
      } catch (e) {
        setStatus('publishstatus', e.message, 'error');
      } finally {
        controls.forEach((node) => { node.disabled = false; });
        working = false;
        $('publish').disabled = !ready;
      }
    };

    for(const id of ['brand','whatsapp','ordermessage','location','waenabled']) $(id).addEventListener('input',updateCounters);
    window.addEventListener('beforeunload',e=>{if(ready&&countDirty()){e.preventDefault();e.returnValue='';}});
    load();
  </script>
</body>
</html>`;

const LOGIN = String.raw`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TinyToys Admin</title><style>*{box-sizing:border-box}body{margin:0;background:#f7f5fa;color:#30283f;font:16px system-ui,sans-serif;display:grid;place-items:center;min-height:100dvh;padding:20px}main{width:min(100%,390px);background:white;border:1px solid #e7e0ef;border-radius:24px;padding:30px}h1{text-align:center;color:#7662a0}p{color:#746585}input,button{width:100%;font:inherit;padding:14px;border-radius:12px;margin:8px 0}input{border:1px solid #ded7e8}button{background:#7662a0;color:white;border:0;cursor:pointer}small{color:#746585}.error{color:#a22645}
/* Mobile focus zoom fix: keep pinch zoom accessible. */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
button,a,summary{touch-action:manipulation}
@media (max-width: 768px), (hover: none) and (pointer: coarse){
  input,select,textarea{font-size:16px!important}
}
</style><main><h1>tinytoys.</h1><h2>لوحة الإدارة 🔒</h2><p>ادخل كلمة المرور الخاصة بالمتجر.</p>__ERROR__<form method="post" action="/api/admin?action=login"><label for="pw">كلمة المرور</label><input id="pw" name="password" type="password" autocomplete="current-password" required maxlength="512" autofocus><button>تسجيل الدخول</button></form><small>دخول الإدارة فقط</small></main></html>`;

const enc = new TextEncoder();
const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};
const response = (body, status = 200, extra = {}) => new Response(body, { status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', ...extra } });
const redirect = (cookieValue) => response(null, 303, { 'Location': '/admin', ...(cookieValue ? { 'Set-Cookie': cookieValue } : {}) });
const cookie = (value, max) => `tt_session=${value}; Path=/; Max-Age=${max}; HttpOnly; Secure; SameSite=Strict`;

async function sign(secret, value) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(value))), (b) => b.toString(16).padStart(2, '0')).join('');
}
function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function authorized(req, secret) {
  const token = (req.headers.get('cookie') || '').match(/(?:^|;\s*)tt_session=([^;]+)/)?.[1] || '';
  const [exp, nonce, sig, ...rest] = token.split('.');
  if (rest.length || !/^\d{10}$/.test(exp || '') || !/^[a-f0-9-]{36}$/.test(nonce || '') || !/^[a-f0-9]{64}$/.test(sig || '') || Number(exp) <= Date.now() / 1000) return false;
  return equal(sig, await sign(secret, exp + '.' + nonce));
}

async function admin(req, env, action) {
  const password = env.ADMIN_PASSWORD;
  const secret = env.ADMIN_SESSION_SECRET;
  if (!password || password.length < 12 || !secret || secret.length < 32) return response('Admin unavailable: configure secure environment secrets.', 503);
  const signing = await sign(secret, password);

  if (action === 'snapshot' || action === 'publish') {
    const out = (obj, status = 200) => response(JSON.stringify(obj), status, { 'Content-Type': 'application/json; charset=utf-8' });
    if (!await authorized(req, signing)) return out({ error: 'انتهت الجلسة، سجل الدخول مجدداً' }, 401);
    try {
      if (action === 'snapshot' && req.method === 'GET') return out(await snapshot(env));
      if (action === 'publish' && req.method === 'POST') {
        if (req.headers.get('origin') !== new URL(req.url).origin) return out({ error: 'Forbidden' }, 403);
        if (!req.headers.get('content-type')?.startsWith('application/json')) return out({ error: 'Invalid content type' }, 415);
        const body = await req.text();
        if (Buffer.byteLength(body) > 3800000) return out({ error: 'حجم الدفعة كبير' }, 413);
        return out(await publish(env, JSON.parse(body)));
      }
      return out({ error: 'Method not allowed' }, 405);
    } catch (e) {
      return out({ error: e.publicMessage || 'تعذر إتمام العملية. راجع إعدادات GitHub وحاول مجدداً.' }, e.status || 500);
    }
  }

  if (req.method === 'POST') {
    if (req.headers.get('origin') !== new URL(req.url).origin) return response('Forbidden', 403);
    if (action === 'logout') return redirect(cookie('', 0));
    if (action !== 'login') return response('Not found', 404);
    if (!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) return response('Unsupported content type', 415);
    const length = Number(req.headers.get('content-length') || 0);
    if (length > 4096) return response('Too large', 413);
    const body = await req.text();
    if (body.length > 4096) return response('Too large', 413);
    const input = new URLSearchParams(body).get('password') || '';
    if (!equal(await sign(secret, input), signing)) return response(LOGIN.replace('__ERROR__', '<p class="error" role="alert">كلمة المرور غير صحيحة.</p>'), 401);
    const value = Math.floor(Date.now() / 1000 + 86400) + '.' + crypto.randomUUID();
    return redirect(cookie(value + '.' + await sign(signing, value), 86400));
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return response('Method not allowed', 405);
  if (action === 'login' || action === 'logout') return redirect();
  if (action !== 'home') return response('Not found', 404);
  return response(await authorized(req, signing) ? ADMIN : LOGIN.replace('__ERROR__', ''), 200);
}

export default async function handler(req, res) {
  const action = typeof req.query.action === 'string' ? req.query.action : 'home';
  const host = req.headers.host;
  const h = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) h.set(k, Array.isArray(v) ? v.join(', ') : v);
  let body;
  if (req.method === 'POST') {
    if (typeof req.body === 'string') body = req.body;
    else if (Buffer.isBuffer(req.body)) body = req.body.toString();
    else if (req.body && typeof req.body === 'object') body = action === 'publish' ? JSON.stringify(req.body) : new URLSearchParams(req.body).toString();
    else {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
        if (chunks.reduce((n, b) => n + b.length, 0) > (action === 'publish' ? 3800000 : 4096)) {
          res.statusCode = 413;
          return res.end();
        }
      }
      body = Buffer.concat(chunks).toString();
    }
  }
  const r = await admin(new Request('https://' + host + '/admin/', { method: req.method, headers: h, body }), process.env, action);
  res.statusCode = r.status;
  for (const [k, v] of r.headers) res.setHeader(k, v);
  res.end(await r.text());
}
