const normalized = value => String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const score = value => /^(0|[1-9]\d*)$/.test(String(value??'').trim()) ? Number(value) : null;

// Do not attribute team goals to a keeper unless they played the whole game,
// or no goal was conceded by the team while any keeper was on the field.
export function summarizeKeeperPerformance(records,matches,competition='all') {
 const sabah=normalized('Sabah FC');
 let cleanSheets=0, goalsConceded=0, verifiedMatches=0, fullMatches=0, unverifiedMatches=0;
 const seen=new Set();
 for(const r of records){
  if(!(r.seconds>0||r.appeared)||(competition!=='all'&&r.competition!==competition))continue;
  const opp=normalized(r.opponent);
  const id=JSON.stringify([r.date,r.competition,opp]);
  if(seen.has(id))continue;
  seen.add(id);
  const candidates=matches.filter(m=>{
   const home=normalized(m.home),away=normalized(m.away);
   return m.date===r.date&&(m.competition||'league')===r.competition&&m.status==='FULL TIME'&&
    ((home===sabah&&away===opp)||(away===sabah&&home===opp));
  });
  if(candidates.length!==1){unverifiedMatches++;continue;}
  const m=candidates[0], conceded=score(normalized(m.home)===sabah?m.awayScore:m.homeScore);
  const full=typeof r.seconds==='number'&&r.seconds>=5400;
  if(conceded===null||(!full&&conceded!==0)){unverifiedMatches++;continue;}
  verifiedMatches++;
  goalsConceded+=conceded;
  if(full){fullMatches++;if(conceded===0)cleanSheets++;}
 }
 return {cleanSheets:fullMatches?cleanSheets:null,goalsConceded:verifiedMatches?goalsConceded:null,verifiedMatches,unverifiedMatches};
}
