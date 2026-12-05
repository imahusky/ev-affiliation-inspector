async function collect(){
 async function json(path,options={}){const r=await fetch(path,{credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(15000),...options});if(!r.ok)throw Error('HTTP '+r.status);try{return await r.json();}catch{throw Error('Expected JSON; sign in again or refresh the page.');}}
 const relationships=await json('/xapi/user-affiliations/ext/1.0/relationship/myTeams');
 if(!Array.isArray(relationships)||relationships.some(x=>!x||!Number.isInteger(x.teamId))||new Set(relationships.map(x=>x.teamId)).size!==relationships.length)throw Error('Unexpected affiliation response');
 const ids=[...new Set(relationships.map(x=>x.teamId).filter(Number.isInteger))];
 let teams=[],warning='';
 try{for(let i=0;i<ids.length;i+=20){const batch=ids.slice(i,i+20);const data=await json('/xapi/user-affiliations/ext/1.0/teams?size='+batch.length,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({includePrivate:true,includePrivateToProfile:true,teamIds:batch})});if(!Array.isArray(data.content)||data.content.some(x=>!x||!Number.isInteger(x.teamId)||!batch.includes(x.teamId)))throw Error('Unexpected team lookup response');teams.push(...data.content);if(batch.some(id=>!data.content.some(t=>t.teamId===id)))warning='Some class lookup records were not returned.';}}catch(e){warning='Some class lookups failed: '+e.message;}
 const known={7320:'Member',20218:'Staff',20219:'Volunteer',2633:'Legacy Staff',2634:'Legacy Volunteer'};
 const affiliations=relationships.map(r=>{const t=teams.find(x=>x.teamId===r.teamId);const ids=t?.latestApplication?.teamInfluencerClassIds??r.latestApplication?.teamInfluencerClassIds;const names=t?.teamInfluencerClasses??r.team?.teamInfluencerClasses??{};return {id:r.teamId,name:t?.name??r.team?.name??'Team '+r.teamId,status:r.affiliationStatus??'Unknown',application:t?.latestApplication?.applicationStatus??r.latestApplicationStatus??'Unknown',classes:Array.isArray(ids)?[...new Set(ids.filter(Number.isInteger))].map(id=>({id,name:typeof names[id]==='string'?names[id]:known[id]??'Unknown class'})):null};});
 let brands=null;
 try {
 const a=await json('/xapi/campaign/ext/v1/targetedContent/access');
 if(!Array.isArray(a)||a.some(x=>!x||!Number.isInteger(x.orgId)||!['targeted','shop','learn'].every(k=>typeof x[k]==='boolean'))||new Set(a.map(x=>x.orgId)).size!==a.length)throw Error('Unexpected brand response');
 let names=new Map();
 try {const d=await json('/xapi/organization/ext/1.0/brand-list/all?orgClientStatus=-1&size=-1&includeCategories=true');if(!Array.isArray(d.organizations))throw Error('Unexpected directory response');names=new Map(d.organizations.filter(x=>x&&Number.isInteger(x.orgId)&&typeof x.name==='string'&&x.name.trim()).map(x=>[x.orgId,x.name]));}catch(e){warning+=(warning?'\n':'')+'Brand names unavailable: '+e.message;}
 brands=a.filter(x=>Number.isInteger(x.orgId)).map(x=>({id:x.orgId,name:names.get(x.orgId)??'Brand '+x.orgId,targeted:x.targeted===true,shop:x.shop===true,learn:x.learn===true}));
 }catch(e){warning+=(warning?'\n':'')+'Brand lookup failed: '+e.message;}
 return {affiliations,brands,warning};
}

if(typeof module!=='undefined')module.exports={collect};
