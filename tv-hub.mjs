const clubColors=['#8f203e','#3659b1','#276e47','#7034a1','#2c5898','#a05e20','#168182','#a93141','#4835a4','#226ba0','#8b5427','#8a254f'];
const symbols={matches:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M7 3v4m10-4v4M4 10h16"/>',standing:'<path d="M4 19h16M6 15v-3m6 3V8m6 7V4"/>',stats:'<path d="M3 13h4l3-6 4 11 3-5h4"/>','tree-goals':'<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-2 5h-4l-2-5zM12 8V3m4 8 5-1m-7 6 3 4m-7-4-3 4m1-9-5-1"/>','honor-roll':'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',players:'<circle cx="10" cy="8" r="4"/><path d="M2 21v-2a8 8 0 0 1 16 0v2m1-17a4 4 0 0 1 0 8m1 3a5 5 0 0 1 2 4v2"/>'};
// TV card metadata, matched by league fixture date and home/away clubs.
// Sabah–DPMM: MFL fixture calendar LS4. Negeri Sembilan–Sabah: nsfc1923.com/event/negeri-sembilan-fc-vs-sabah-fc/.
const verifiedTvPast=new Map([
  ['2026-11-28|Sabah FC|Selangor FC',{time:'17:00',venue:'Stadium Likas'}], // MFL fixture calendar LS8
  ['2026-09-13|Sabah FC|DPMM FC',{time:'19:30',venue:'Stadium Likas'}],
  ['2026-10-17|Negeri Sembilan FC|Sabah FC',{time:'17:00',venue:'Stadium Tuanku Abdul Rahman, Paroi'}],
]);
export function renderTvHub(section,d){
  const {escape:e,clubLogo,matchIndex,formatDate,formatTime,playerPhoto,positionLabel,positionIcon,playerFlags}=d;
  const icon=id=>'<svg class="tv-hub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true">'+symbols[id]+'</svg>';
  const shelf=(title,body,kind='')=>body?'<section class="tv-shelf"><h2>'+e(title)+'</h2><div class="tv-shelf-cards '+kind+'">'+body+'</div></section>':'';
  const isLeague=m=>!m.competition||m.competition==='league';
  const type=m=>isLeague(m)?'Super League 26/27':({fa:'FA Cup 26/27',malaysia:'Piala Malaysia'}[m.competition]||String(m.competition));
  // MFL's 2026/27 fixture calendar is numbered LS1–LS22.
  const seasonMatchdays=22;
  const round=m=>{
    if(m.competition==='fa')return [m.stage,m.leg?'Leg '+m.leg:''].filter(Boolean).join(' · ');
    const value=String(m.round??'').trim();
    return isLeague(m)&&/^[1-9]\d*$/.test(value)&&Number(value)<=seasonMatchdays?'Matchday '+value+'/'+seasonMatchdays:'';
  };
  const score=m=>['FULL TIME','LIVE'].includes(m.status)&&[m.homeScore,m.awayScore].every(v=>v!==null&&v!==''&&v!==undefined&&/^\d+$/.test(String(v)))?[m.homeScore,m.awayScore]:null;
  const status=m=>m.status==='FULL TIME'?'Final':m.status==='LIVE'?'Live':d.fixtureStatus(m);
  const date=(m,details=false)=>[m.date?formatDate(m.date):'',d.kickoffDisplay(m)||((details||m.status!=='FULL TIME')&&m.time&&(m.status!=='LIVE')?(formatTime(m.time)||m.time)+' MYT':'')].filter(Boolean).join(' · ');
  const match=(m)=>{const sc=score(m);return '<button type="button" class="tv-match-tile" data-open-match="'+matchIndex(m)+'"'+(m.status==='FULL TIME'?' data-tv-highlight':'')+' data-tv-fixture-name="'+e(m.home+' vs '+m.away)+'" aria-label="'+e(m.home+' vs '+m.away+' · '+status(m))+'"><span class="tv-tile-meta"><b'+d.fixtureClockAttrs(m)+'>'+e(status(m))+'</b><span class="tv-tile-competition"><span>'+e(type(m))+'</span>'+(round(m)?'<small>'+e(round(m))+'</small>':'')+'</span></span><span class="tv-tile-clubs">'+clubLogo(m.home,'tv-tile-crest')+'<strong>'+(sc?e(sc.join(' – ')):'VS')+'</strong>'+clubLogo(m.away,'tv-tile-crest')+'</span><span class="tv-tile-names"><span>'+e(m.home)+'</span><span>'+e(m.away)+'</span></span>'+(section==='matches'?'<span class="tv-tile-schedule"><small>'+e(date(m,true)||'Date to be confirmed')+'</small>'+(m.venue?'<small class="tv-tile-venue">'+e(m.venue)+'</small>':'')+'</span>':'<small>'+e(date(m)||'Date to be confirmed')+'</small>')+'</button>';};
  const featuredStat=p=>Object.prototype.hasOwnProperty.call(p,'featuredCleanSheets')?e(p.featuredCleanSheets)+(p.featuredCleanSheets===1?' clean sheet':' clean sheets'):p.featuredGoals>0?e(p.featuredGoals)+(p.featuredGoals===1?' goal':' goals'):'';
  const player=(p,featured=false)=>'<button type="button" class="tv-player-tile" aria-label="'+e(p.name)+'" data-player-number="'+e(p.rosterKey??p.number)+'">'+playerPhoto(p,'tv-tile-portrait')+'<span class="tv-player-tag">'+(featured?'<strong class="tv-featured-jersey" aria-label="Number '+e(p.number)+'">'+e(p.number)+'</strong>':'')+'<span class="tv-featured-player-copy">'+(featured?'<span class="tv-featured-player-name">':'')+'<b>'+e(String(p.nickname||p.name).trim())+'</b>'+(featured?'<span class="tv-featured-nationality">'+playerFlags(p)+'</span></span>':'')+'<small>'+(featured?(positionIcon?.(p.position)||''):'#'+e(p.number)+' · ')+e(positionLabel(p.position))+'</small>'+(featured&&featuredStat(p)?'<strong class="tv-featured-count">'+featuredStat(p)+'</strong>':'')+'</span></span></button>';
  const teams=d.clubs.map((name,i)=>'<button type="button" class="tv-club-tile" style="--club-tone:'+clubColors[i%clubColors.length]+'" data-go="'+(name==='Sabah FC'?'players':'standing')+'" aria-label="'+e(name+(name==='Sabah FC'?' · Players':' · League table'))+'">'+clubLogo(name,'tv-club-mark')+'<span>'+e(name)+'</span></button>').join('');
  const tile=(page,label,description,i)=>'<button type="button" class="tv-collection-tile tv-collection-'+i+'" data-go="'+page+'">'+icon(page)+'<b>'+label+'</b><small>'+description+'</small></button>';
  const upcoming=d.upcoming.map(({m})=>m), past=d.past.map(m=>{
    const info=isLeague(m)?verifiedTvPast.get([m.date,m.home,m.away].join('|')):null;
    return info?{...m,time:m.time||info.time,venue:m.venue||info.venue}:m;
  }), live=d.live;
  if(section==='players'){
    const positions=['Goalkeeper','Defender','Midfielder','Forward'];
    const known=Object.fromEntries(positions.map(position=>[position,[]]));
    const other=[];
    d.players.forEach(p=>(known[positionLabel(p.position)]||other).push(p));
    const groups=positions.map(position=>[position+'s',known[position]]);
    if(other.length)groups.push(['Other players',other]);
    return '<div class="tv-hub tv-squad-hub tv-position-pages">'+groups.map(([title,list],i)=>
      '<section class="tv-shelf tv-position-page" data-tv-position-page="'+i+'" aria-label="'+e(title)+'"'+(i?' hidden':'')+'>'+
      '<h2><span class="tv-position-heading-icon">'+(positionIcon?.(positions[i]||'ALL')||'')+'</span>'+e(title)+'</h2><span class="tv-position-index" aria-hidden="true">'+(i+1)+' / '+groups.length+'</span>'+
      '<div class="tv-shelf-cards tv-player-shelf tv-position-strip">'+(list.length?list.map(p=>player(p)).join(''):'<button type="button" class="tv-position-empty" aria-disabled="true">No players listed</button>')+'</div>'+
      '<p class="tv-position-help">'+(i>0?'↑ '+e(groups[i-1][0])+' &nbsp; ':'')+(i+1<groups.length?'↓ '+e(groups[i+1][0]):'')+'</p></section>').join('')+'</div>';
  }
  const latestResult=past.find(m=>score(m));
  const [nextMatch,followingMatch]=upcoming.filter(m=>d.fixturePhase(m)!=='awaiting');
  const featuredMatches=[...new Set([d.featuredWatch,nextMatch,latestResult,followingMatch].filter(Boolean))].slice(0,3);
  if(!featuredMatches.length&&live[0])featuredMatches.push(live[0]);
  const heroLine=(name,value)=>'<span class="tv-hero-line'+(value==null?'':' tv-hero-line--scored')+'">'+clubLogo(name,'tv-hero-crest')+'<span>'+e(name)+'</span>'+(value==null?'':'<strong class="tv-hero-score">'+e(value)+'</strong>')+'</span>';
  const dec18SabahResult=m=>isLeague(m)&&m.status==='FULL TIME'&&m.date==='2026-12-18'&&m.home==="Johor Darul Ta'zim"&&m.away==='Sabah FC';
  const resultGoals=m=>{
    const goals=(m.events||[]).filter(event=>event.type==='goal'&&event.player&&event.minute);
    if(!goals.length)return '';
    return '<section class="tv-hero-goals" aria-label="Match goals"><div class="tv-hero-goals-title"><span aria-hidden="true">⚽</span> Goals</div><ol>'+goals.map(event=>'<li><b>'+e(event.minute)+'</b><span>'+e(event.player==='Irazabal J.'?'Jon Irazábal':event.player)+'</span></li>').join('')+'</ol></section>';
  };
  const heroArt=m=>(dec18SabahResult(m)&&resultGoals(m))||(isLeague(m)
    ?'<figure class="tv-hero-split tv-hero-trophy"><img src="assets/trophies/tv-liga-super.jpg?v=1" alt="Malaysia Super League trophy"><figcaption>Photo: GOAL</figcaption></figure>'
    :'<div class="tv-hero-split" aria-hidden="true"><strong>'+(score(m)?e(score(m).join(' – ')):'VS')+'</strong></div>');
  const heroSlide=(featured,i)=>{const result=score(featured);return '<section class="tv-feature-match tv-feature-compact tv-feature-slide" data-tv-slide="'+i+'"'+(i?' hidden':'')+' aria-label="'+e(featured.home+' vs '+featured.away)+'"><div class="tv-hero-copy"><div class="tv-hero-top"><span class="tv-hub-kicker">'+e(type(featured))+(round(featured)?' · '+e(round(featured)):'')+' · '+'<span'+d.fixtureClockAttrs(featured,featured===nextMatch?'Next match':'Upcoming match')+'>'+e(featured.status==='PREVIEW'?d.fixtureStatus(featured,featured===nextMatch?'Next match':'Upcoming match'):featured.status==='FULL TIME'?'Latest result':status(featured))+'</span>'+'</span>'+'</div><h1>'+heroLine(featured.home,result?.[0])+heroLine(featured.away,result?.[1])+'</h1><p>'+e((date(featured)||'Fixture to be confirmed')+(featured.venue?' · '+featured.venue:''))+'</p>'+(featured.status==='LIVE'&&featured.liveScoreChecked?'<p>'+e('Score checked '+(formatTime(featured.liveScoreChecked)||featured.liveScoreChecked)+' MYT')+'</p>':'')+(featured===nextMatch?d.fixtureCountdown(featured,'tv-next-hero-countdown'):'')+'<button type="button" class="tv-hero-button'+(featured.status==='LIVE'?' match-live-red':'')+'" data-open-match="'+matchIndex(featured)+'"'+(featured.status==='FULL TIME'?' data-tv-highlight':'')+(featured.status==='LIVE'?' aria-label="LIVE: Open match details"':'')+'">'+(featured.status==='LIVE'?'<span aria-hidden="true">●</span> LIVE':featured.status==='FULL TIME'?'Highlights / Match Details':'Match Details')+' <span aria-hidden="true">›</span></button>'+d.externalLiveButton(featured)+'</div>'+heroArt(featured)+'</section>';};
  const hero=featuredMatches.length?'<section class="tv-feature-carousel" aria-label="Featured matches">'+featuredMatches.map(heroSlide).join('')+(featuredMatches.length>1?'<div class="tv-carousel-controls" aria-label="Featured match controls">'+featuredMatches.map((m,i)=>'<button type="button" class="tv-carousel-dot" data-tv-slide-select="'+i+'" aria-label="'+e('Slide '+(i+1)+': '+m.home+' vs '+m.away)+'"'+(i===0?' aria-current="true"':'')+'><span aria-hidden="true"></span></button>').join('')+'<button type="button" class="tv-carousel-pause" data-tv-carousel-pause aria-label="Pause automatic slides" title="Pause automatic slides"><span aria-hidden="true">Ⅱ</span></button></div>':'')+'</section>':'';

  // The two official bracket graphics are different seasons. Only the played final has video.
  const faRoad=section==='home'?'<section class="tv-shelf tv-fa-road" aria-labelledby="tv-fa-road-title"><h2 id="tv-fa-road-title">Piala FA · Road to the Final</h2><div class="tv-fa-road-stage">'+
    '<a class="tv-fa-road-card" data-fa-road-slide href="https://www.youtube.com/watch?v=Gt580BPhCsk" aria-label="Watch official highlights: JDT vs Sabah FC, Piala FA Final 2025/26"><img src="assets/featured/fa-road-jdt-sabah-2526.jpeg" width="739" height="415" alt="Piala FA 2025/26 bracket: JDT vs Sabah FC" loading="lazy"><span class="tv-fa-road-control-space" aria-hidden="true"></span><span class="tv-fa-road-caption"><strong>JDT vs Sabah FC</strong><small>2025/26 · ▶ Highlights</small></span></a>'+
    '<article class="tv-fa-road-card" data-fa-road-slide hidden><img src="assets/featured/fa-road-jdt-kuching-2627.jpeg" width="739" height="415" alt="Piala FA 2026/27 bracket: JDT vs Kuching City FC" loading="lazy"><span class="tv-fa-road-control-space" aria-hidden="true"></span><span class="tv-fa-road-caption"><strong>JDT vs Kuching City FC</strong><small>2026/27 · Video not yet available</small></span></article><div class="tv-carousel-controls tv-fa-road-nav" role="group" aria-label="Piala FA slide controls"><button type="button" class="tv-carousel-dot" data-fa-road-select="0" aria-label="JDT vs Sabah FC poster" aria-current="true"><span aria-hidden="true"></span></button><button type="button" class="tv-carousel-dot" data-fa-road-select="1" aria-label="JDT vs Kuching City FC poster"><span aria-hidden="true"></span></button><button type="button" class="tv-carousel-pause" data-fa-road-pause aria-label="Pause automatic Piala FA slides"><span aria-hidden="true">Ⅱ</span></button></div></div></section>':'';
  const extras=section==='home'?shelf('Featured',[
    tile('matches','Matches','All results and fixtures',0),tile('standing','Table','League standings',0),tile('players','Player Profiles','Meet the squad',1),
    tile('stats','Stats','Team and player numbers',2),tile('tree-goals','Tree Goals','Goals and assists',3),
    tile('honor-roll','Honor Roll','Club achievements',4)
  ].join(''),'tv-collection-shelf')+shelf('Featured Players',d.featuredPlayers.map(p=>player(p,true)).join(''),'tv-player-shelf tv-featured-player-grid')+shelf('All Clubs',teams,'tv-club-shelf'):'';
  return '<div class="tv-hub'+(section==='matches'?' tv-matches-grid':'')+'">'+(section==='home'?hero:'')+shelf('Live',live.map(match).join(''),'tv-match-shelf')+shelf('Upcoming Matches',upcoming.slice(0,section==='home'?6:undefined).map(match).join(''),'tv-match-shelf')+shelf('Past Matches',past.slice(0,section==='home'?8:undefined).map(match).join(''),'tv-match-shelf')+faRoad+extras+shelf('Delayed / Postponed',d.postponed.filter(m=>section==='matches'||m.date===new Date(Date.now()+8*3600000).toISOString().slice(0,10)).map(match).join(''),'tv-match-shelf')+'</div>';
}
