export const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase().trim().replace(/\s+/g,' ');
export const key=(region,place)=>region+'|'+normalize(place);

export function joinPlaces(incidents,places){
  const groups=new Map();
  for(const p of places){
    const id=key(p.region,p.place);
    if(!normalize(p.place))continue;
    if(!groups.has(id))groups.set(id,{id,region:p.region,place:p.place,labels:[],count:0,full:[],suffix:[]});
    const group=groups.get(id);
    group.labels.push(p.place);
    group.count+=p.count;
  }
  for(const r of incidents){
    const full=groups.get(key(r.region,r.place));
    if(full)full.full.push(r);
    else if(r.place.includes(','))groups.get(key(r.region,r.place.split(',').at(-1)))?.suffix.push(r);
  }
  return [...groups.values()].filter(g=>g.full.length+g.suffix.length).sort((a,b)=>a.place.localeCompare(b.place,'en-CA'));
}
