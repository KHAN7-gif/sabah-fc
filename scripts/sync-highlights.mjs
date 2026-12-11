import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const CHANNEL='UCrntP7CFbs1oaD4uQJ5SVPQ';
const ID=/^[\w-]{11}$/;
const DAY=86400000;
const norm=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const club=s=>norm(s).replace(/\bfootball club\b|\bfc\b/g,'').replace(/\s+/g,' ').trim().replace(/^kl city$/,'kuala lumpur city').replace(/^jdt$/,'johor darul tazim');
export const key=m=>JSON.stringify([m.competition||'league',m.date,m.home,m.away,Number(m.homeScore),Number(m.awayScore)]);
const validScore=n=>n!=null&&n!==''&&Number.isInteger(Number(n))&&Number(n)>=0;
const completed=m=>m.status==='FULL TIME'&&validScore(m.homeScore)&&validScore(m.awayScore)&&(club(m.home)==='sabah'||club(m.away)==='sabah')&&/^\d{4}-\d\d-\d\d$/.test(m.date);
const eligible=m=>completed(m)&&!String(m.videoUrl??'').trim();
export function matchesVideo(m,v){
 if(!eligible(m)||v.channelId!==CHANNEL||!ID.test(v.id)||v.public===false) return false;
 const title=String(v.title??'').trim();
 const [scoreLine,...metaParts]=title.split('|');
 const match=scoreLine.match(/^(.+?)\s+(\d+)\s*[-–—:]\s*(\d+)\s+(.+)$/);
 if(!match||club(match[1])!==club(m.home)||club(match[4])!==club(m.away)||Number(match[2])!==Number(m.homeScore)||Number(match[3])!==Number(m.awayScore))return false;
 const meta=norm(metaParts.join(' '));
 if(!/\bhighlights\b/.test(meta)||/\b(extended|tepi padang|shorts|penalties)\b/.test(meta))return false;
 const matchDate=Date.parse(m.date+'T00:00:00+08:00');
 const published=Date.parse(v.publishedAt);
 if(!Number.isFinite(published)||published<matchDate||published>=matchDate+8*DAY)return false;
 switch(m.competition||'league'){
  case 'league':return /\bliga super\b/.test(meta)&&Number(meta.match(/\bls\s*(\d+)\b/)?.[1])===Number(m.round)&&Number(m.round)>0;
  case 'fa':return /\bpiala fa\b/.test(meta);
  case 'malaysia':return /\bpiala malaysia\b/.test(meta);
  default:return false;
 }
}
export function build(matches,videos,previous={}){
 const out={};
 for(const m of matches.filter(eligible)){
  const ids=[...new Set(videos.filter(v=>matchesVideo(m,v)).map(v=>v.id))];
  if(ids.length===1)out[key(m)]=ids[0];
  else if(ids.length>1&&ids.includes(previous[key(m)]))out[key(m)]=previous[key(m)];
 }
 return Object.fromEntries(Object.entries(out).sort(([a],[b])=>a.localeCompare(b)));
}
async function api(resource,params,secret){
 const url=new URL('https://www.googleapis.com/youtube/v3/'+resource);
 for(const [k,v] of Object.entries(params))url.searchParams.set(k,String(v));
 // Send the key in a header and never print the response or request.
 const r=await fetch(url,{headers:{'X-Goog-Api-Key':secret},signal:AbortSignal.timeout(17000)});
 if(!r.ok)throw new Error('YouTube API returned HTTP '+r.status+' for '+resource);
 const j=await r.json();
 if(!Array.isArray(j.items))throw new Error('Unexpected YouTube API response');
 return j;
}
async function main(){
 const secret=process.env.YOUTUBE_API_KEY;
 if(!secret){console.log('YOUTUBE_API_KEY not configured; existing highlights unchanged.');return;}
 const [dataPath,outPath]=process.argv.slice(2);
 const data=JSON.parse(await readFile(dataPath,'utf8'));
 if(!Array.isArray(data.matches))throw new Error('Invalid published matches');
 const prev=JSON.parse(await readFile(outPath,'utf8'));
 const channel=(await api('channels',{part:'contentDetails',id:CHANNEL},secret)).items[0];
 const uploads=channel?.contentDetails?.relatedPlaylists?.uploads;
 if(!uploads)throw new Error('MFL uploads playlist unavailable');
 const ids=new Set(Object.values(prev).filter(id=>ID.test(id)));
 let pageToken;
 for(let page=0;page<3;page++){
  const j=await api('playlistItems',{playlistId:uploads,maxResults:50,part:'contentDetails',...(pageToken?{pageToken}:{})},secret);
  for(const v of j.items){const id=v.contentDetails?.videoId;if(ID.test(id??''))ids.add(id);}
  pageToken=j.nextPageToken;if(!pageToken)break;
 }
 const list=[...ids];const videos=[];
 for(let i=0;i<list.length;i+=50){
  const j=await api('videos',{part:'snippet,status',id:list.slice(i,i+50).join(',')},secret);
  for(const v of j.items)videos.push({id:v.id,title:v.snippet?.title,publishedAt:v.snippet?.publishedAt,channelId:v.snippet?.channelId,public:v.status?.privacyStatus==='public'&&v.snippet?.liveBroadcastContent==='none'});
 }
 if(!videos.length)throw new Error('MFL returned no video records; existing data kept');
 const next=build(data.matches,videos,prev);
 await writeFile(outPath,JSON.stringify(next,null,2)+'\n');
 console.log(Object.keys(next).length+' official highlights matched.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
