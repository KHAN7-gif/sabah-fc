import test from 'node:test';
import assert from 'node:assert/strict';
import {rankPlayingTime} from '../player-playing-time.mjs';
const players=[
 {name:'RUSDI BIN ROSLAN',rosterKey:'88'},
 {name:'JUAN FLERE',rosterKey:'22'},
 {name:'DOMINIC JUN JIN TAN',rosterKey:'33'},
 {name:'OSKARI JOHANNES KEKKONEN',rosterKey:'5'}
];
test('minutes ranking sorts by total playing time and excludes unused players',()=>{
 const ranked=rankPlayingTime(players,'league');
 assert.deepEqual(ranked.map(row=>[row.p.rosterKey,row.value]),[['33',978],['5',874],['22',614]]);
 assert.equal(ranked[0].seconds,58652);
 assert.deepEqual(rankPlayingTime(players,'league'),ranked);
 assert.deepEqual(rankPlayingTime(players,'fa').map(row=>row.value),[180,156,45]);
 assert.deepEqual(rankPlayingTime(players,'malaysia'),[]);
 assert.equal(rankPlayingTime(players)[0].value,1158);
 assert.equal(players[0].name,'RUSDI BIN ROSLAN');
});

const {faPlayingTime}=await import('../fa-playing-time.mjs');
const {playingTimeRecords,playingTimeSummary}=await import('../player-playing-time.mjs');
test('FA Cup includes every starter and substitute, isolates competitions and documents estimated stoppage time',()=>{
 const records=Object.values(faPlayingTime).flat();
 for(const date of ['2026-09-02','2026-09-09']){
  const leg=records.filter(r=>r.date===date);
  assert.equal(leg.length,16);
  assert.equal(leg.reduce((sum,r)=>sum+(r.seconds??0),0),(date==='2026-09-02'?991:990)*60);
  assert.ok(leg.every(r=>r.competition==='fa'));
 }
 const farhan=playingTimeRecords({name:'MUHAMMAD FARHAN BIN ROSLAN'}).filter(r=>r.competition==='fa');
 assert.equal(farhan.length,2);
 assert.equal(farhan[0].seconds,60);
 assert.match(farhan[0].minutesNote,/90\+3/);
 assert.equal(playingTimeSummary(farhan).pending,0);
 assert.equal(playingTimeSummary(farhan).seconds,67*60);
});

test('ranking includes the recorded stoppage-time estimate',()=>{
 const [farhan]=rankPlayingTime([{name:'MUHAMMAD FARHAN BIN ROSLAN'}],'fa');
 assert.equal(farhan.pending,0);
 assert.equal(farhan.value,67);
 assert.equal(rankPlayingTime([{name:'MUHAMMAD FARHAN BIN ROSLAN'}],'league')[0].pending,0);
});


test('MFL LS11 records every listed Sabah player once and includes bookings',()=>{
 const expected=[["DAMIENCHIENKHAILIM",90],["DINESHALRAJASINGAM",45],["JOSEANGELALONSOMARTIN",90],["DANEJAMESINGHAM",90],["DOMINICJUNJINTAN",90],["ENRIQUELOPEZFERNANDEZ",90],["MOHDSHAHRULNIZAMABDULLAH",45],["OSKARIJOHANNESKEKKONEN",84],["JUNGBINPARK",58],["ABDULHALIMBINSAARI",45],["GONZALOIGNACIODIRENZO",90],["JUANFLERE",0],["ABDULHANAFIEBINTOKYOABDULHASIM",45],["RAWILSONBATUIL",45],["ROZACKLYEYANAM",0],["MUHAMMADFARHANBINROSLAN",0],["MOHAMMADFAYADHBINMOHDZULKIFLIAMIN",45],["MUHAMMADFAKRULIMANBINNASZARI",6],["RUSDIBINROSLAN",0],["DARRENYEEDENGLOK",32]];
 const rows=expected.map(([name,minutes])=>{
  const records=playingTimeRecords({name}).filter(row=>row.date==='2026-12-18');
  assert.equal(records.length,1,name);
  const [r]=records;
  assert.deepEqual([r.round,r.competition,r.opponent,r.seconds,r.goals,r.assists,r.yellow,r.red],[11,'league',"Johor Darul Ta'zim",minutes*60,0,0,name==='DINESHALRAJASINGAM'?1:0,0],name);
  return r;
 });
 assert.equal(rows.filter(r=>r.seconds>0).length,16);
 assert.equal(rows.reduce((sum,r)=>sum+r.seconds,0),990*60);
});

test('All minutes badge follows the latest appearance, not a later unused bench listing',async()=>{
 const {lastPlayingMinutesBadge}=await import('../player-playing-time.mjs');
 assert.deepEqual(lastPlayingMinutesBadge({name:'DAMIEN CHIEN KHAI LIM'}),{minutes:90,opponent:"Johor Darul Ta'zim"});
 assert.deepEqual(lastPlayingMinutesBadge({name:'JUAN FLERE'}),{minutes:90,opponent:'Kuala Lumpur City FC'});
 assert.equal(lastPlayingMinutesBadge({name:'DAMIEN CHIEN KHAI LIM'},'league'),null);
 assert.equal(lastPlayingMinutesBadge({name:'NOT A PLAYER'}),null);
});
