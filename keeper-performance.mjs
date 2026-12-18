const normalized = value => String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const score = value => /^(0|[1-9]\d*)$/.test(String(value??'').trim()) ? Number(value) : null;

// Confirmed league matches with keeper-specific evidence.
// Star City match report and lineup: https://www.bernama.com/en/region/news.php?id=2598606
// https://www.sofascore.com/football/match/star-city-fc-sabah-fc/EqbsfVKd
// Kuching scored at 5′ and 21′; Damien replaced Juan at 78′:
// https://www.bernama.com/tv/news.php?id=2603500
// https://www.scorestv.com/en/match/sabah-fc-kuching-city-fc-50919/lineups
const verifiedLeagueAttribution=[
 {date:'2026-08-24',opponent:'Star City FC',teamConceded:1,keepers:{22:1}},
 {date:'2026-09-05',opponent:'Kuching City FC',teamConceded:2,keepers:{22:2,31:0}}
];

// Do not attribute team goals to a keeper unless they played the whole game,
// or no goal was conceded by the team while any keeper was on the field.
export function summarizeKeeperPerformance(records,matches,competition='all',keeperNumber=null) {
 const sabah=normalized('Sabah FC');
 let cleanSheets=0, goalsConceded=0, verifiedMatches=0, fullMatches=0, unverifiedMatches=0;
 const seen=new Set();
 const keeperAssignments=verifiedLeagueAttribution.filter(m=>Object.prototype.hasOwnProperty.call(m.keepers,keeperNumber));
 const recorded=records.filter(r=>r.seconds>0||r.appeared);
 // Verified goal attribution need not supply or change minutes in a player's game log.
 const extras=keeperAssignments.filter(m=>!recorded.some(r=>r.date===m.date&&r.competition==='league'&&normalized(r.opponent)===normalized(m.opponent)))
   .map(m=>({date:m.date,competition:'league',opponent:m.opponent,appeared:true}));
 for(const r of [...recorded,...extras]){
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
  const split=r.competition==='league'?keeperAssignments.find(x=>x.date===r.date&&normalized(x.opponent)===opp&&x.teamConceded===conceded):null;
  if(conceded===null||(!split&&!full&&conceded!==0)){unverifiedMatches++;continue;}
  verifiedMatches++;
  goalsConceded+=split?split.keepers[keeperNumber]:conceded;
  if(full){fullMatches++;if(conceded===0)cleanSheets++;}
 }
 return {cleanSheets:fullMatches?cleanSheets:null,goalsConceded:verifiedMatches?goalsConceded:null,verifiedMatches,unverifiedMatches};
}
