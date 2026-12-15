export function digest(summary, rows) {
 if (summary?.schemaVersion !== 1 || summary.demo !== false || summary.builtInSource !== 'Jobicy') throw Error('Unexpected or demo summary');
 if (!Number.isSafeInteger(summary.alerts) || summary.alerts < 0 || !Array.isArray(rows) || rows.length > 100) throw Error('Invalid result');
 const seen = new Set(), matches=[];
 const clean = x=>String(x??'').replace(/[\r\n\u0000-\u001f\u007f]/g,' ').slice(0,200);
 for (const row of rows) {
  if(row?.notify!==true)continue;
  if(row.eligibility!=='in'||!['NEW_MATCH','NOW_MATCHES'].includes(row.status)||typeof row.notificationKey!=='string'||!/^[a-f0-9]{64}$/.test(row.notificationKey)||seen.has(row.notificationKey))throw Error('Invalid or duplicate notification');
  let u; try{u=new URL(row.url)}catch{throw Error('Invalid listing URL')}
  if(u.origin!=='https://jobicy.com'||!u.pathname.startsWith('/jobs/')||u.username||u.password)throw Error('Unexpected listing URL');
  seen.add(row.notificationKey); matches.push({notificationKey:row.notificationKey,title:clean(row.title),company:clean(row.company),status:row.status,url:u.href});
 }
 if(matches.length!==summary.alerts)throw Error('Summary does not match rows');
 const top=matches.slice(0,10);
 return {total:matches.length,shown:top.length,matches:top,text:top.length?'New remote job matches: '+matches.length+'\n\n'+top.map(r=>r.title+' — '+r.company+'\n'+r.url).join('\n\n')+'\n\nSource: Jobicy via KioLabs. Verify eligibility on the original listing.':'No new confirmed matches.'};
}

