import {normalize,key,joinPlaces} from './shared-model.mjs';

const $=id=>document.getElementById(id);
const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
const link=(text,url)=>{const node=el('a',text);node.href=url;return node};
const names={BC:'British Columbia',NB:'New Brunswick',NL:'Newfoundland and Labrador',NS:'Nova Scotia',NU:'Nunavut',ON:'Ontario',QC:'Quebec'};
const count=(n,noun)=>n.toLocaleString('en-CA')+' '+noun+(n===1?'':noun.endsWith('match')?'es':'s');
const params=new URLSearchParams(location.search);
const cache=new Map();
let marine,inventory,groups,requested,sites=[],limit=12,version=0;
async function read(url){
  const response=await fetch(url);
  if(!response.ok)throw Error('Missing record file');
  return response.json();
}
function options(id,items,value){
  const field=$(id);
  field.replaceChildren(...items.map(([v,label])=>new Option(label,v)));
  if(items.some(([v])=>v===value))field.value=value;
}
function cases(rows,kind){
  for(const r of rows){
    const card=el('article','');
    card.className='claim';
    const title=el('h3',r.name+' · '+r.date);
    const detail='../?incident='+encodeURIComponent(r.key)+'#detail';
    card.append(title,el('strong',r.place+' · '+kind),el('p',r.description),
      el('p',count(r.claims,'claim row')+'. '+r.summary),
      link('Inspect the claims',r.profile?'../records/incidents/'+r.key+'/':detail),
      document.createTextNode(' · '),link('Report p. '+r.page,marine.source+'#page='+r.page));
    $('marine').append(card);
  }
}
function renderSites(){
  const terms=normalize($('search-sites').value).split(/\s+/).filter(Boolean);
  const status=$('site-status').value;
  const matches=sites.filter(r=>(!status||r.status===status)&&terms.every(t=>normalize([r.id,r.title,r.owner,...r.media.flat()].join(' ')).includes(t)));
  $('site-count').textContent=matches.length+' of '+sites.length+' site records match these filters.';
  $('sites').replaceChildren();
  for(const r of matches.slice(0,limit)){
    const card=el('article','');
    card.className='claim';
    const title=el('h3','');
    if(r.id===params.get('site'))card.append(el('strong','Selected in Toxic Ground'));
    title.append(link(r.title,'/toxic-ground/?'+new URLSearchParams({region:r.group,id:r.id})+'#detail'));
    const years=[...new Set(r.years.map(y=>y[0]))].sort();
    const span=years.length?'First fiscal entry '+years[0]+(years.length>1?' · latest '+years.at(-1):''):'No fiscal entries in this extract';
    card.append(title,el('strong',r.status+' · '+r.id),el('p',r.owner+' · '+r.place),el('p',span),
      el('p',r.media.length?r.media.map(pair=>pair.join(' / ')).join(' · '):'No substance and medium pair in this extract.'));
    $('sites').append(card);
  }
  $('more-sites').hidden=matches.length<=limit;
}
function inputs(disabled){
  $('search-sites').disabled=$('site-status').disabled=disabled;
}
async function show(){
  const token=++version;
  const group=groups.find(g=>g.id===$('place').value);
  const area=$('region').value;
  const selected=requested&&$('place').value==='unmatched'?requested:null;
  const url=new URLSearchParams();
  if(area)url.set('region',area);
  if(selected)url.set('incident',selected.key);
  if(group){
    url.set('region',group.region);url.set('place',group.place);
    if(params.has('site')&&group.id===key(params.get('region'),params.get('place')||''))url.set('site',params.get('site'));
  }
  history.replaceState(null,'','?'+url);
  $('marine').replaceChildren();
  $('map-link').replaceChildren();
  $('sites').replaceChildren();
  $('search-sites').value='';
  $('site-status').replaceChildren();
  $('more-sites').hidden=true;
  inputs(true);
  if(!group){
    if(selected)cases([selected],'reported location');
    $('match-note').textContent=selected?'No shared label for '+selected.place+' in '+names[selected.region]+'. Try another place above or search the regional inventory.':'No shared place in this selection.';
    $('site-count').textContent='Different geographic labels can prevent a match.';
    $('map-link').append(link('Search the regional inventory','/toxic-ground/?region='+(area||'all')+'#filters'));
    return;
  }
  $('match-note').textContent=group.place+', '+names[group.region]+' · '+count(group.full.length,'full label match')+
    ' · '+count(group.suffix.length,'partial label match')+' · '+count(group.count,'inventory site')+'. These are place comparisons only.';
  cases(group.full,'full place label');
  cases(group.suffix,'last part of the location only');
  for(const place of group.labels)$('map-link').append(link('Open '+place+' in Toxic Ground →','/toxic-ground/?'+new URLSearchParams({region:group.region,place})+'#filters'),el('br',''));
  $('site-count').textContent='Reading the regional inventory…';
  try{
    if(!cache.has(group.region))cache.set(group.region,read('/toxic-ground/data/'+group.region+'.json'));
    const rows=await cache.get(group.region);
    if(token!==version)return;
    const pinned=url.get('site')||(group.id==='NS|lunenburg'?'00012632':'');
    sites=rows.filter(r=>key(r.group,r.place)===group.id).sort((a,b)=>(b.id===pinned)-(a.id===pinned)||a.title.localeCompare(b.title));
    if(sites.length!==group.count)throw Error('Edition changed');
    options('site-status',[['','All statuses'],...[...new Set(sites.map(r=>r.status))].sort().map(s=>[s,s])]);
    limit=12;
    inputs(false);
    renderSites();
  }catch{
    cache.delete(group.region);
    if(token===version)$('site-count').textContent='The regional records could not be verified against the index. Reload or open the inventory directly.';
  }
}
function populate(preferred){
  const region=$('region').value;
  const choices=groups.filter(g=>!region||g.region===region).map(g=>[g.id,g.place+' · '+g.region+' · '+count(g.full.length+g.suffix.length,'incident')+' / '+count(g.count,'site')]);
  if(requested&&preferred==='unmatched')choices.unshift(['unmatched',requested.place+' · no shared label']);
  else if(preferred&&!choices.some(([id])=>id===preferred))
    choices.unshift([preferred,'Requested place unavailable']);
  options('place',choices,preferred);
  show();
}
try{
  [marine,inventory]=await Promise.all([read('../data/places.json'),read('/toxic-ground/data/places.json')]);
  groups=joinPlaces(marine.incidents,inventory.places);
  const full=groups.filter(g=>g.full.length);
  const sum=(items,fn)=>items.reduce((n,g)=>n+fn(g),0);
  $('availability').textContent='Full labels overlap in '+count(full.length,'place')+', covering '+count(sum(full,g=>g.full.length),'marine incident')+' and '+count(sum(full,g=>g.count),'inventory site')+'. Another '+count(sum(groups,g=>g.suffix.length),'incident')+' share only the final part of a location label.';
  $('editions').textContent='Fund report '+marine.report+', checked '+marine.retrieved+' UTC. Inventory retrieved '+inventory.retrieved+' UTC, with fiscal entries from '+inventory.firstFiscal+' to '+inventory.lastFiscal+'.';
  requested=marine.incidents.find(r=>r.key===params.get('incident'));
  const region=requested?.region||params.get('region')||'';
  options('region',[['','All report sections'],...Object.entries(names)],region);
  const preferred=requested?(groups.find(g=>[...g.full,...g.suffix].includes(requested))?.id||'unmatched'):
    params.has('incident')?'unavailable':params.has('place')?key(region,params.get('place')):region?null:key('NS','Lunenburg');
  populate(preferred);
  $('region').onchange=()=>populate();
  $('place').onchange=show;
  $('search-sites').oninput=$('site-status').onchange=()=>{limit=12;renderSites()};
  $('more-sites').onclick=()=>{limit+=24;renderSites()};
}catch{
  $('availability').textContent='Both public indexes are needed for the comparison. Reload or use the direct record links above.';
  inputs(true);
}
