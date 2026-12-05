const {test}=require('node:test');
const assert=require('node:assert/strict');
const {makeReport,summary,csvText,counts}=require('../extension/popup.js');
const {collect}=require('../extension/collect.js');
const fixture={captured:'2026-01-01T00:00:00Z',warning:'',affiliations:[
{id:308973,name:'The Mountaineers',status:'ACTIVE',application:'APPROVED',classes:[{id:7320,name:'Member'},{id:20219,name:'Volunteer'}]},
{id:1329,name:'Legacy team',status:'EXPIRED',classes:[{id:2634,name:'Legacy Volunteer'}]},
{id:999001,name:'Synthetic private affiliation',status:'ACTIVE',classes:null},
{id:999002,name:'Synthetic other team',status:'NO_STATUS',classes:null}],
brands:[{id:999003,name:'Synthetic brand',targeted:true,shop:true,learn:false},{id:999004,name:'Synthetic learning brand',targeted:true,shop:false,learn:true}]};
const defaults={limited:true,expired:false,otherStatus:false,detailed:false};
test('default report omits detailed brands and unrelated affiliations',()=>{const r=makeReport(fixture,defaults);assert.equal(r.schema,'ev-inspector/2');assert.deepEqual(r.affiliations.map(a=>a.id),[308973]);assert.equal(r.additionalActiveAffiliations,1);assert.equal(r.omittedAffiliations,3);assert.equal(r.brandDetailsIncluded,false);assert.equal('brands' in r,false);assert.deepEqual(r.brandCounts,{targeted:2,shop:1,learn:1});assert.doesNotMatch(JSON.stringify(r),/Synthetic private|Synthetic brand/);});
test('optional exports honor filters',()=>{const r=makeReport(fixture,{...defaults,expired:true,otherStatus:true,limited:false,detailed:true});assert.equal(r.affiliations.length,4);assert.equal(r.brands.length,2);assert.equal(r.brandDetailsIncluded,true);assert.doesNotMatch(summary(r),/Synthetic brand/);});
test('missing brand data is not reported as zero access',()=>{const r=makeReport({...fixture,brands:null},{...defaults,detailed:true});assert.equal(r.brandCounts,null);assert.equal(r.brandDetailsIncluded,false);assert.match(summary(r),/Brand data unavailable/);assert.equal(counts(null),null);});
test('CSV escapes quotes and neutralizes formula prefixes',()=>{const csv=csvText([{id:1,name:'=1+1',targeted:true,shop:false,learn:false},{id:2,name:'A "quoted" brand',targeted:true,shop:true,learn:false}]);assert.ok(csv.includes('"\'=1+1"'));assert.ok(csv.includes('"A ""quoted"" brand"'));});
test('collector joins classes and brands using synthetic responses',async(t)=>{t.mock.method(globalThis,'fetch',async(path)=>({ok:true,json:async()=>path.includes('myTeams')?[{teamId:308973,affiliationStatus:'ACTIVE'}]:path.includes('/teams?')?{content:[{teamId:308973,name:'The Mountaineers',latestApplication:{applicationStatus:'APPROVED',teamInfluencerClassIds:[7320,20219]}}]}:path.includes('targetedContent')?[{orgId:999003,targeted:true,shop:true,learn:false}]:{organizations:[{orgId:999003,name:'Synthetic brand'}]}}));const r=await collect();assert.deepEqual(r.affiliations[0].classes.map(c=>c.id),[7320,20219]);assert.equal(r.brands[0].name,'Synthetic brand');assert.equal(r.warning,'');});
test('collector rejects duplicate access records rather than inflating counts',async(t)=>{t.mock.method(globalThis,'fetch',async(path)=>({ok:true,json:async()=>path.includes('myTeams')?[]:[{orgId:1,targeted:true,shop:true,learn:false},{orgId:1,targeted:true,shop:true,learn:false}]}));const r=await collect();assert.equal(r.brands,null);assert.match(r.warning,/Brand lookup failed/);});
