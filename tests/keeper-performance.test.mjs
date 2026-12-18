import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeKeeperPerformance,rankKeeperConceded} from '../keeper-performance.mjs';
const jdt={date:'2026-12-18',home:"Johor Darul Ta'zim",away:'Sabah FC',homeScore:4,awayScore:0,status:'FULL TIME',competition:'league'};
const row={date:jdt.date,competition:'league',opponent:jdt.home,seconds:5400};
test('Damien full match includes four conceded and no clean sheet',()=>{
 assert.deepEqual(summarizeKeeperPerformance([row,row],[jdt]),{cleanSheets:0,goalsConceded:4,verifiedMatches:1,unverifiedMatches:0});
});
test('partial appearance with team goals conceded is not attributable without timings',()=>{
 for(const x of [{...row,seconds:2700},{...row,seconds:null,appeared:true}])
 assert.deepEqual(summarizeKeeperPerformance([x],[jdt]),{cleanSheets:null,goalsConceded:null,verifiedMatches:0,unverifiedMatches:1});
});
test('team shutout gives a full-match clean sheet but no clean sheet to a substitute',()=>{
 const shutout={...jdt,homeScore:'0'};
 assert.deepEqual(summarizeKeeperPerformance([row],[shutout]),{cleanSheets:1,goalsConceded:0,verifiedMatches:1,unverifiedMatches:0});
 assert.deepEqual(summarizeKeeperPerformance([{...row,seconds:1200}],[shutout]),{cleanSheets:null,goalsConceded:0,verifiedMatches:1,unverifiedMatches:0});
});
test('missing scores, unofficial matches and unused keepers do not invent records',()=>{
 assert.equal(summarizeKeeperPerformance([row],[{...jdt,homeScore:null}]).goalsConceded,null);
 assert.equal(summarizeKeeperPerformance([row],[{...jdt,status:'LIVE'}]).goalsConceded,null);
 assert.equal(summarizeKeeperPerformance([{...row,seconds:0}],[jdt]).verifiedMatches,0);
 assert.equal(summarizeKeeperPerformance([row],[jdt],'fa').verifiedMatches,0);
});

test('verified league splits attribute both Kuching goals and the Star City goal to Juan',()=>{
 const kuching={...jdt,date:'2026-09-05',home:'Sabah FC',away:'Kuching City FC',homeScore:0,awayScore:2};
 const star={...kuching,date:'2026-08-24',away:'Star City FC',homeScore:3,awayScore:1};
 const split={...row,date:kuching.date,opponent:kuching.away,seconds:4621};
 const damien={...split,seconds:778};
 assert.equal(summarizeKeeperPerformance([split],[kuching,star],'league',22).goalsConceded,3);
 assert.equal(summarizeKeeperPerformance([damien],[kuching,star],'league',31).goalsConceded,0);
 assert.equal(summarizeKeeperPerformance([split],[kuching,star],'fa',22).goalsConceded,null);
 assert.equal(summarizeKeeperPerformance([split],[{...kuching,awayScore:1}],'league',22).goalsConceded,null);
});

test('rank by verified goals per 90 minutes, with missing data unranked',()=>{
 const first={...jdt,date:'2026-12-17',homeScore:1};
 const keepers=[{p:{number:22},records:[row]},{p:{number:31},records:[{...row,date:first.date},{...row,date:'2026-12-19'}]},{p:{number:1},records:[]}];
 const ranked=rankKeeperConceded(keepers,[first,jdt]);
 assert.deepEqual(ranked.map(r=>[r.p.number,r.value,r.minutes]),[[31,'1.00',90],[22,'4.00',90],[1,null,0]]);
});
