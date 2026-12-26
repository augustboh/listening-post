'use strict';
const byId = id => document.getElementById(id);
const {rows, reports} = JSON.parse(byId('library').textContent);
const notes = new Map(rows.map(r => [r.id, r]));
const query = byId('query'), show = byId('show'), period = byId('period');
const report = byId('report'), results = byId('results');
const normalize = s => s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const dayText = day => new Date(day+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const unique = items => [...new Set(items)];
function add(parent,tag,text,cls) {
  const el=document.createElement(tag);
  el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);
  return el;
}
function source(parent,row,full) {
  const link=add(parent,'a',full ? row.episode+' ↗' : row.show+' · '+dayText(row.date)+' ↗');
  link.href=row.url;
  link.target='_blank';
  link.rel='noopener noreferrer';
}
for(const name of unique(rows.map(r=>r.show)).sort()) show.add(new Option(name,name));
let limit=15;
function selectTopic(topic) {
  query.value=topic;
  show.value='';
  period.value='0';
  render();
}
function drawReport(item) {
  const article=add(report,'section','');
  add(article,'div','Analysis · '+dayText(item.day),'label');
  add(article,'h2',item.title);
  for(const p of item.paragraphs) {
    add(article,'p',p.text);
    const citations=add(article,'div','','cite');
    const used=new Set();
    for(const id of p.refs) {
      const row=notes.get(id);
      if(row && !used.has(row.url))source(citations,row,false);
      if(row)used.add(row.url);
    }
  }
}
function render(append=false) {
  if(!append)limit=15;
  const text=query.value.trim(), key=normalize(text);
  const params=new URLSearchParams();
  if(text)params.set('q',text);
  if(show.value)params.set('show',show.value);
  if(+period.value)params.set('days',period.value);
  history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
  const cutoff=+period.value ? new Date(Date.now()-(+period.value-1)*86400000).toISOString().slice(0,10) : '';
  const topics=byId('topics');
  topics.replaceChildren();
  add(topics,'span','Deep dives','label');
  for(const topic of unique(reports.map(r=>r.topic)).slice(0,6)) {
    const button=add(topics,'button',topic);
    button.onclick=()=>selectTopic(topic);
    button.setAttribute('aria-pressed',String(normalize(topic)===key));
  }
  report.replaceChildren();
  const related=reports.filter(r=>normalize(r.topic)===key);
  const selected=related[0];
  const evidence=new Set(selected?.paragraphs.flatMap(p=>p.refs)||[]);
  if(selected && !show.value && !cutoff) {
    drawReport(selected);
    if(related.length>1){
      const older=add(report,'details','');
      add(older,'summary','Earlier analysis');
      for(const r of related.slice(1)) {
        const a=add(older,'details','');
        add(a,'summary',dayText(r.day)+' · '+r.title);
        for(const p of r.paragraphs)add(a,'p',p.text);
      }
    }
  }
  const terms=key.split(' ').filter(Boolean);
  const found=rows.filter(r=>{
    if((show.value && show.value!==r.show)||r.date<cutoff)return false;
    const corpus=normalize([r.topic,r.show,r.episode,r.text,...r.tags].join(' '));
    return evidence.has(r.id)||terms.every(t=>t.length<=2?corpus.split(' ').includes(t):corpus.includes(t));
  });
  const dates=unique(found.map(r=>r.date));
  const sources=unique(found.map(r=>r.url)).length;
  byId('count').textContent=found.length ? sources+' episode'+(sources===1?'':'s')+' · '+unique(found.map(r=>r.show)).length+' shows · '+dayText(dates.at(-1))+(dates.length>1?' – '+dayText(dates[0]):'') : 'No matches. Try fewer words or clear the filters.';
  results.replaceChildren();
  let prev='';
  for(const row of found.slice(0,limit)){
    if(prev!==row.date)add(results,'h3',dayText(row.date),'label');
    prev=row.date;
    const card=add(results,'section','');
    add(card,'div',row.show,'label');
    add(card,'h2',row.topic);
    add(card,'p',row.text);
    source(card,row,true);
  }
  byId('more').hidden=found.length<=limit;
}
const params=new URLSearchParams(location.search);
query.value=params.get('q')||'';
show.value=params.get('show')||'';
period.value=params.get('days')||'0';
query.oninput=show.onchange=period.onchange=()=>render();
byId('reset').onclick=()=>selectTopic('');
byId('more').onclick=()=>{limit+=15;render(true);};
render();
