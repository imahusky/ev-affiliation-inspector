const $=id=>document.getElementById(id);let current=null;
let brandDirectory=null;
let searchTimer;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
function counts(a){return a===null?null:{targeted:a.filter(x=>x.targeted).length,shop:a.filter(x=>x.shop).length,learn:a.filter(x=>x.learn).length};}
function renderBrands() {
  const root = $('brands');
  brandDirectory = null;
  if (current.brands === null) {
    root.textContent = 'Brand data unavailable.';
    return;
  }

  const table = el('table');
  const header = table.createTHead().insertRow();
  header.append(...['Brand', 'Targeted', 'Shop', 'Learn'].map(label => el('th', label)));
  const body = table.createTBody();
  const brands = [...current.brands].sort((a, b) => a.name.localeCompare(b.name));
  const rows = brands.map(brand => {
    const row = body.insertRow();
    row.append(el('td', `${brand.name} (${brand.id})`));
    for (const access of ['targeted', 'shop', 'learn']) {
      row.append(el('td', brand[access] ? 'Yes' : 'No'));
    }
    return { brand, row };
  });
  const emptyMessage = el('p', 'No matching brands.');
  brandDirectory = { rows, emptyMessage };
  filterBrands();
  root.replaceChildren(table, emptyMessage);
}

function filterBrands() {
  clearTimeout(searchTimer);
  if (!current || !brandDirectory) return;

  const query = $('search').value.toLowerCase();
  const filter = $('filter').value;
  let hasMatches = false;
  for (const { brand, row } of brandDirectory.rows) {
    const matchesQuery = brand.name.toLowerCase().includes(query) || String(brand.id).includes(query);
    const matchesFilter = filter === 'all' || (filter === 'noShop' ? brand.targeted && !brand.shop : brand[filter]);
    const matches = matchesQuery && matchesFilter;
    if (row.hidden === matches) row.hidden = !matches;
    hasMatches ||= matches;
  }
  brandDirectory.emptyMessage.hidden = hasMatches;
  $('brands').scrollTop = 0;
}
function renderCounts(){const r=$('counts');r.replaceChildren();const c=counts(current.brands);if(!c){r.textContent='Unavailable';return;}const m=el('div',undefined,'metrics');for(const [k,v] of [['Targeted',c.targeted],['Shopping',c.shop],['Learning',c.learn]]){const d=el('div',undefined,'metric');d.append(el('strong',v),el('span',k));m.append(d);}r.append(m);}
function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type}));const a=el('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}

function resetExportFallback() {
  $('export-status').hidden = true;
  $('copy-export').hidden = true;
  $('copy-export').onclick = null;
}

async function exportFile(name, text, type) {
  resetExportFallback();
  const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (location.protocol !== 'safari-web-extension:' || !isAppleMobile) {
    download(name, text, type);
    return;
  }

  // iOS Safari can navigate away from the popup when following its blob URL.
  const files = [new File([text], name, { type })];
  if (!navigator.canShare?.({ files }) && type === 'application/json') {
    files[0] = new File([text], name, { type: 'text/plain' });
  }
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }

  const status = $('export-status');
  const copy = $('copy-export');
  status.textContent = 'Could not share the file. You can copy its contents instead.';
  status.hidden = false;
  copy.hidden = false;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'File contents copied.';
    } catch (error) {
      status.textContent = 'Copy failed: ' + error.message;
    }
  };
}

function selectedAffiliations(d,opts){return d.affiliations.filter(a=>(a.status==='ACTIVE'||(a.status==='EXPIRED'?opts.expired:opts.otherStatus))&&(!opts.limited||[1329,308973].includes(a.id)));}
function makeReport(d,opts){const affiliations=selectedAffiliations(d,opts);return {schema:'ev-inspector/2',captured:d.captured,affiliations,omittedAffiliations:d.affiliations.length-affiliations.length,additionalActiveAffiliations:d.affiliations.filter(a=>a.status==='ACTIVE'&&![1329,308973].includes(a.id)).length,brandCounts:counts(d.brands),brandDetailsIncluded:opts.detailed&&Array.isArray(d.brands),...(opts.detailed&&Array.isArray(d.brands)?{brands:d.brands}:{}),scope:'combined-account',warning:d.warning};}
function options(){return {limited:$('private').checked,expired:$('expired').checked,otherStatus:$('otherStatus').checked,detailed:$('detailed').checked};}
function report(){return makeReport(current,options());}
function renderAffiliations(root,items){root.replaceChildren();for(const a of items){const d=el('div',undefined,'aff'),head=el('div',undefined,'aff-head');head.append(el('strong',a.name),el('span',a.status,'aff-status'+(a.status==='ACTIVE'?'':' other')));d.append(head,el('div',`Team ${a.id} · Application: ${a.application}`,'muted'));const chips=el('div',undefined,'class-list');if(a.classes?.length){for(const c of a.classes)chips.append(el('span',`${c.name} (${c.id})`,'class-chip'));}else chips.append(el('span','Class IDs absent or empty (inconclusive)','muted'));d.append(chips);root.append(d);}if(!items.length)root.append(el('p','No matching affiliations returned.'));}
function renderAff(){renderAffiliations($('affiliations'),current.affiliations.filter(a=>a.status==='ACTIVE'));}
function renderDiagnostics(){if(!current)return;const d=report();renderAffiliations($('diagnosticAffiliations'),d.affiliations);$('diagnosticNote').textContent=`${d.omittedAffiliations} affiliation records omitted. Additional active non-Mountaineers affiliations: ${d.additionalActiveAffiliations}. Brand-level records: ${d.brandDetailsIncluded?'included in JSON and CSV':'not included'}.`;$('csv').disabled=!d.brandDetailsIncluded;}
function summary(d){const c=d.brandCounts;return ['ExpertVoice affiliation diagnostic',`Captured ${d.captured}`,...d.affiliations.flatMap(a=>['',a.name,`Team ${a.id} · ${a.status}`,`Application: ${a.application}`,a.classes?.map(c=>`${c.name} (${c.id})`).join(', ')||'Class IDs absent/empty (inconclusive)']),`\nOmitted affiliations: ${d.omittedAffiliations}`,`Additional active non-Mountaineers affiliations: ${d.additionalActiveAffiliations}`,c?`\n${c.targeted} targeted\n${c.shop} shopping-enabled\n${c.learn} learning-enabled`:'Brand data unavailable','Combined account access, not affiliation-specific','Summary does not include brand-level records.',d.warning].filter(x=>x!==undefined).join('\n');}
async function refresh(){current=null;for(const id of ['copy','export','csv','refresh'])$(id).disabled=true;for(const id of ['affiliations','brands','counts','diagnosticAffiliations'])$(id).replaceChildren();$('status').dataset.state='loading';$('status').textContent='Checking your ExpertVoice session…';try{const [tab]=await chrome.tabs.query({active:true,currentWindow:true});if(!tab?.url||new URL(tab.url).origin!=='https://www.expertvoice.com')throw Error('Open www.expertvoice.com and sign in first.');const [{result:d}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:collect});if(!d)throw Error('No response from page');current={...d,captured:new Date().toISOString()};$('status').dataset.state=d.warning?'warning':'ready';$('status').textContent=d.warning||'Diagnostic ready.';renderAff();renderCounts();renderBrands();renderDiagnostics();for(const id of ['copy','export'])$(id).disabled=false;}catch(e){current=null;for(const id of ['affiliations','brands','counts','diagnosticAffiliations'])$(id).replaceChildren();$('status').dataset.state='error';$('status').textContent='Unable to retrieve data: '+e.message;}finally{$('refresh').disabled=false;}}
function csvText(brands){const cell=x=>'"'+String(x).replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';return ['Brand ID,Brand,Targeted,Shopping,Learning',...brands.map(x=>[x.id,x.name,x.targeted,x.shop,x.learn].map(cell).join(','))].join('\r\n');}
if(typeof document!=='undefined'){
$('refresh').onclick=()=>{
  resetExportFallback();
  refresh();
};
$('brand-search').onsubmit=event=>{
  event.preventDefault();
  filterBrands();
};
$('filter').onchange=filterBrands;
const touchInput=matchMedia('(pointer: coarse)');
$('search').oninput=()=>{
  if (touchInput.matches) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(filterBrands, 150);
  } else {
    filterBrands();
  }
};
for(const id of ['expired','otherStatus','private','detailed'])$(id).onchange=renderDiagnostics;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary(report()));$('status').textContent='Summary copied.';}catch(e){$('status').textContent='Copy failed: '+e.message;}};
$('export').onclick=()=>exportFile('ev-report.json',JSON.stringify(report(),null,2),'application/json');
$('csv').onclick=()=>{const d=report();if(d.brandDetailsIncluded)exportFile('ev-brands.csv',csvText(d.brands),'text/csv');};
refresh();
}
if(typeof module!=='undefined')module.exports={counts,selectedAffiliations,makeReport,summary,csvText};
