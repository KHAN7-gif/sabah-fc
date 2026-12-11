import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ageOnDate,renderPlayerInfo} from '../player-info.mjs';
const data=JSON.parse(readFileSync(new URL('../player-bio-data.json',import.meta.url)));
test('age uses verified date of birth and handles birthdays and missing data',()=>{
 assert.equal(ageOnDate('1995-12-30','2026-12-11'),30);
 assert.equal(ageOnDate('1995-12-30','2026-12-30'),31);
 assert.equal(ageOnDate(null,'2026-12-11'),null);
 assert.equal(ageOnDate('2026-02-31','2026-12-11'),null);
 assert.equal(ageOnDate('2027-01-01','2026-12-11'),null);
});
test('all 24 profiles link to sources and conflicting fields stay blank',()=>{
 assert.equal(Object.keys(data).length,24);
 for(const bio of Object.values(data)){
  assert.ok(bio.sources.length);
  for(const source of bio.sources)assert.equal(new URL(source.url).protocol,'https:');
  for(const key of bio.conflicts)assert.equal(bio[key],null);
 }
 assert.equal(data['7'].dateOfBirth,'1995-12-30');
 assert.equal(data['7'].heightCm,187);
 assert.equal(data['1'].dateOfBirth,null);
});
test('card uses actual match metrics, sources and unavailable facts without invented game ratings',()=>{
 const html=renderPlayerInfo({player:{name:'<Player>',number:7,position:'FOR'},bio:data['7'],metrics:{goals:8,assists:0,minutes:891,appearances:11,yellow:1,red:0},maxima:{goals:8,minutes:1068,appearances:12,yellow:4},today:'2026-12-11'});
 assert.match(html,/Player Info/);assert.match(html,/&lt;Player&gt;/);assert.match(html,/G 8/);assert.match(html,/MIN 891/);assert.match(html,/187 cm/);assert.match(html,/Sources & verification/);assert.doesNotMatch(html,/SHO|RWF|Overall rating/);
});
