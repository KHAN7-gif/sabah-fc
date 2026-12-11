import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build,key} from '../scripts/sync-highlights.mjs';
const melaka={competition:'league',home:'Sabah FC',away:'Melaka FC',date:'2026-12-05',round:9,homeScore:3,awayScore:0,status:'FULL TIME'};
const video={channelId:'UCrntP7CFbs1oaD4uQJ5SVPQ',id:'QiZtLY8fVNQ',title:'SABAH FC 3-0 MELAKA FC | HIGHLIGHTS | UNIFI LIGA SUPER 2026-2027 | LS9',publishedAt:'2026-12-05T16:00:00Z',public:true};
test('confirmed MFL video matches one completed fixture',()=>assert.deepEqual(build([melaka],[video]),{[key(melaka)]:video.id}));
test('manual links and incomplete fixtures are untouched',()=>{for(const m of [{...melaka,videoUrl:'https://youtu.be/5HAWq7WukTs'},{...melaka,status:'PREVIEW'},{...melaka,homeScore:''}])assert.deepEqual(build([m],[video]),{});});
test('reject unofficial channels, non-highlights, wrong opponent, competition, round, date or score',()=>{for(const v of [{...video,channelId:'different'},{...video,title:video.title.replace('HIGHLIGHTS','TEPI PADANG')},{...video,title:video.title.replace('MELAKA','SELANGOR')},{...video,title:video.title.replace('LIGA SUPER','PIALA FA')},{...video,title:video.title.replace('LS9','LS10')},{...video,publishedAt:'2025-12-05T16:00:00Z'},{...video,title:video.title.replace('3-0','2-0')},{...video,public:false}])assert.deepEqual(build([melaka],[v]),{});});
test('ambiguous new videos are not guessed; confirmed mapping persists if still valid',()=>{const vs=[video,{...video,id:'ABCDEFGHIJK'}];assert.deepEqual(build([melaka],vs),{});assert.deepEqual(build([melaka],vs,{[key(melaka)]:video.id}),{[key(melaka)]:video.id});assert.deepEqual(build([melaka],[],{[key(melaka)]:video.id}),{});});
