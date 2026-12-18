import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeKeeperPerformance} from '../keeper-performance.mjs';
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
