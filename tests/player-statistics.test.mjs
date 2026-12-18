import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePlayerStats, lastSabahScoringMatchBadges, lastSabahContributionBadges } from '../player-statistics.mjs';
const roster = [
  { key:'20', number:20, name:'Mohd Fadzrul Danel bin Mohd Nizam', aliases:['MOHD FADZRUL DANIEL BIN MOHD NIZAM'] },
  { key:'18', number:18, name:'Abdul Halim bin Saari', aliases:['Halim Saari'] },
  { key:'extra:0', number:1, name:'Ramzi', aliases:[] }
];
const event = (type,player,team='Sabah FC',extra={}) => ({type,player,team,...extra});
const match = (refIndex,competition,events,status='FULL TIME') => ({refIndex,competition,events,status});
test('keeps competition totals separate and sums goals, assists, both cards exactly once',()=>{
  const matches=[match(0,'league',[event('assist','MOHD FADZRUL DANIEL BIN MOHD NIZAM'),event('goal','Halim Saari'),event('yellow','Halim Saari'),event('yellow','Halim Saari'),event('red','Halim Saari')]),match(22,'fa',[event('goal','Abdul Halim bin Saari'),event('assist','Halim Saari'),event('yellow','Halim Saari'),event('goal','Halim Saari','Selangor FC')])];
  const {players}=calculatePlayerStats(roster,matches);
  assert.deepEqual(players['18'].league,{goals:1,assists:0,yellow:2,red:1});
  assert.deepEqual(players['18'].fa,{goals:1,assists:1,yellow:1,red:0});
  assert.deepEqual(players['18'].all,{goals:2,assists:1,yellow:3,red:1});
  assert.equal(players['20'].league.assists,1);
  assert.deepEqual(players['extra:0'].all,{goals:0,assists:0,yellow:0,red:0});
});
test('counts live records, excludes preview fixtures and avoids duplicate match imports',()=>{
  const recorded=match(0,'league',[event('goal','Ramzi')]);
  const result=calculatePlayerStats(roster,[recorded,recorded,match(1,'league',[event('goal','Ramzi')],'PREVIEW'),match(2,'league',[event('goal','Ramzi')],'LIVE')]);
  assert.equal(result.players['extra:0'].all.goals,2);
});
test('does not guess ambiguous names, supports explicit jersey numbers and tracks unmatched events',()=>{
  const same=[...roster,{key:'99',number:99,name:'Another player',aliases:['Halim Saari']}];
  const result=calculatePlayerStats(same,[match(0,'fa',[event('goal','Halim Saari'),event('goal','Unknown player'),event('assist','Nickname','Sabah FC',{playerNumber:18}),event('yellow','Abdul Halim bin Saari')])]);
  assert.equal(result.unmatched,2);assert.equal(result.players['18'].all.goals,0);assert.equal(result.players['18'].all.assists,1);assert.equal(result.players['18'].fa.yellow,1);
});

const {parseGoalMinute,matchesGoalFilters} = await import('../player-statistics.mjs');
test('half filters include first-half and second-half stoppage time correctly',()=>{
 assert.deepEqual(parseGoalMinute('45+2′'),{minute:45,added:2,half:'first'});
 assert.deepEqual(parseGoalMinute('46'),{minute:46,added:0,half:'second'});
 assert.deepEqual(parseGoalMinute('90 + 4’'),{minute:90,added:4,half:'second'});
 assert.equal(parseGoalMinute('—'),null);assert.equal(parseGoalMinute('91'),null);
});
test('goal filters combine player aliases/search text, matchday and half',()=>{
 const goal={searchText:'Dane James Ingham DANE 23',matchday:1,half:'first'};
 assert.equal(matchesGoalFilters(goal,{player:'dane',matchday:'1',half:'first'}),true);
 assert.equal(matchesGoalFilters(goal,{player:'23',half:'all'}),true);
 assert.equal(matchesGoalFilters(goal,{matchday:'2'}),false);
 assert.equal(matchesGoalFilters(goal,{half:'second'}),false);
 assert.equal(matchesGoalFilters(goal,{player:'Park'}),false);
});


const {rankGoalContributions}=await import('../player-statistics.mjs');
test('G+A ranks only Sabah contributions and respects competition filters and goal tiebreaker',()=>{
 const squad=[{key:'a',name:'A'},{key:'b',name:'B'},{key:'c',name:'C'}];
 const matches=[match(1,'league',[event('assist','A'),event('assist','A'),event('goal','B'),event('assist','B'),event('goal','C','Opponent')]),match(2,'fa',[event('goal','A')])];
 const totals=calculatePlayerStats(squad,matches), roster=squad.map(p=>({...p,rosterKey:p.key}));
 const league=rankGoalContributions(roster,totals,'league');
 assert.deepEqual(league.map(x=>[x.p.name,x.goals,x.assists,x.value]),[['B',1,1,2],['A',0,2,2]]);
 assert.equal(rankGoalContributions(roster,totals,'all')[0].p.name,'A');
 assert.deepEqual(rankGoalContributions(roster,totals,'fa').map(x=>x.value),[1]);
 assert.deepEqual(rankGoalContributions(roster,totals,'malaysia'),[]);
});

test('G+A ranking prioritizes goals then assists regardless of combined total',()=>{
 const roster=['A','B','C'].map(name=>({name,rosterKey:name}));
 const totals={players:{A:{all:{goals:2,assists:0}},B:{all:{goals:1,assists:5}},C:{all:{goals:2,assists:1}}}};
 assert.deepEqual(rankGoalContributions(roster,totals).map(x=>[x.p.name,x.value]),[['C',3],['A',2],['B',6]]);
});


test('All badges keep every player’s latest scoring match, even after a scoreless match',()=>{
 const squad=[{key:'a',name:'Player A'},{key:'b',name:'Player B'}];
 const goal=(player,team='Sabah FC')=>({type:'goal',player,team});
 const league={date:'2026-12-05',home:'Sabah FC',away:'Melaka FC',status:'FULL TIME',competition:'league',events:[goal('Player A'),goal('Player A'),goal('Player B','Melaka FC')]};
 const fa={date:'2026-12-07',home:'Selangor FC',away:'Sabah FC',status:'FULL TIME',competition:'fa',events:[goal('Player B')]};
 const next={...league,date:'2026-12-20',status:'SCHEDULED',events:[]};
 const blank={...league,date:'2026-12-18',away:'JDT',events:[goal('Player A','JDT')]};
 const pastWithoutOneScorer={...blank,away:'Penang FC',events:[goal('Player A')]};
 assert.deepEqual(lastSabahScoringMatchBadges(squad,[fa,league,pastWithoutOneScorer]),{a:{goals:1,opponent:'Penang FC'},b:{goals:1,opponent:'Selangor FC'}});
 const newer={...blank,away:'Star City FC',events:[goal('Player A'),goal('Player A'),goal('Player B')]};
 assert.deepEqual(lastSabahScoringMatchBadges(squad,[next,fa,league,league]),{b:{goals:1,opponent:'Selangor FC'},a:{goals:2,opponent:'Melaka FC'}});
 assert.deepEqual(lastSabahScoringMatchBadges(squad,[next,fa,league,blank]),{b:{goals:1,opponent:'Selangor FC'},a:{goals:2,opponent:'Melaka FC'}});
 assert.deepEqual(lastSabahScoringMatchBadges(squad,[next,fa,league,newer]),{a:{goals:2,opponent:'Star City FC'},b:{goals:1,opponent:'Star City FC'}});
 assert.deepEqual(lastSabahScoringMatchBadges(squad,[next,fa,league,newer],'league'),{});
 assert.deepEqual(lastSabahScoringMatchBadges(squad,[next,fa,league,newer],'fa'),{});
});

test('last assist is independent of last goal; no badges outside All',()=>{
 const squad=[{key:'a',name:'Player A'},{key:'b',name:'Player B'}];
 const event=(type,player,team='Sabah FC')=>({type,player,team});
 const older={date:'2026-12-05',home:'Sabah FC',away:'Melaka FC',status:'FULL TIME',competition:'league',events:[event('assist','Player A'),event('assist','Player A'),event('assist','Player B','Melaka FC')]};
 const goal={...older,date:'2026-12-10',away:'Penang FC',events:[event('goal','Player A'),event('assist','Player B')]};
 const scoreless={...older,date:'2026-12-18',away:'JDT',events:[]};
 assert.deepEqual(lastSabahContributionBadges(squad,[goal,scoreless,older]),{
  goals:{a:{goals:1,opponent:'Penang FC'}},
  assists:{b:{assists:1,opponent:'Penang FC'},a:{assists:2,opponent:'Melaka FC'}},yellow:{},red:{},ga:{a:{ga:1,opponent:'Penang FC'},b:{ga:1,opponent:'Penang FC'}}
 });
 assert.deepEqual(lastSabahContributionBadges(squad,[older,goal],'league'),{goals:{},assists:{},yellow:{},red:{},ga:{}});
});

test('yellow and red preserve independent latest opponents and never show an opponent booking',()=>{
 const squad=[{key:'a',name:'Player A'}];
 const yellow={date:'2026-12-05',home:'Sabah FC',away:'Melaka FC',status:'FULL TIME',events:[{type:'yellow',team:'Sabah FC',player:'Player A'}]};
 const noRed={date:'2026-12-18',home:'JDT',away:'Sabah FC',status:'FULL TIME',events:[{type:'red',team:'JDT',player:'Player A'}]};
 assert.deepEqual(lastSabahContributionBadges(squad,[yellow,noRed]),{goals:{},assists:{},yellow:{a:{yellow:1,opponent:'Melaka FC'}},red:{},ga:{}});
 const red={...noRed,events:[{type:'red',team:'Sabah FC',player:'Player A'}]};
 assert.deepEqual(lastSabahContributionBadges(squad,[yellow,red]).red,{a:{red:1,opponent:'JDT'}});
});

test('G+A combines goals and assists in one match, never across opponents',()=>{
 const squad=[{key:'a',name:'Player A'},{key:'b',name:'Player B'}];
 const event=(type,player)=>({type,player,team:'Sabah FC'});
 const first={date:'2026-12-05',home:'Sabah FC',away:'Melaka FC',status:'FULL TIME',events:[event('goal','Player A'),event('goal','Player A'),event('assist','Player B')]};
 const later={...first,date:'2026-12-18',away:'JDT',events:[event('assist','Player A'),event('goal','Player B'),event('assist','Player B')]};
 assert.deepEqual(lastSabahContributionBadges(squad,[first,later]).ga,{a:{ga:1,opponent:'JDT'},b:{ga:2,opponent:'JDT'}});
 assert.deepEqual(lastSabahContributionBadges(squad,[first,later],'league').ga,{});
});
