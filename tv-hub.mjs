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
  const competitionArt={"league":"assets/competition-svg/liga-super-reference.webp","fa":"assets/competition-svg/piala-fa-reference.webp","malaysia":"assets/competition-svg/piala-malaysia.svg","shopee":"assets/competition-svg/shopee-cup-reference.webp","acle":"assets/competition-svg/afc-elite-trophy-reference.webp"};
  const internationalTeams={"Johor Darul Ta'zim":["my","Malaysia"],"Sabah FC":["my","Malaysia"],"Svay Rieng FC":["kh","Kemboja"],"Cong An Hanoi FC":["vn","Vietnam"],"Shan United FC":["mm","Myanmar"],"Persib Bandung":["id","Indonesia"],"Port FC":["th","Thailand"],"Lion City Sailors FC":["sg","Singapura"],"Buriram United":["th","Thailand"],"Pohang Steelers":["kr","Korea Selatan"],"Jeonbuk Hyundai Motors":["kr","Korea Selatan"],"Ratchaburi FC":["th","Thailand"],"Daejeon Hana Citizen":["kr","Korea Selatan"],"Newcastle Jets FC":["au","Australia"]};
  const isInternational=m=>m?.competition==='shopee'||m?.competition==='acle';
  const teamNation=(m,name)=>isInternational(m)?internationalTeams[name]:null;
  const teamFlag=(m,name)=>{const country=teamNation(m,name);return country?'<img class="tv-match-country-flag" src="assets/flags/'+country[0]+'.svg" alt="" title="'+e(country[1])+'" width="20" height="14" aria-hidden="true">':'';};
  const teamLabel=(m,name)=>{const country=teamNation(m,name);return name+(country?' ('+country[1]+')':'');};
  const tileTeamName=(m,name)=>'<span'+(teamNation(m,name)?' class="tv-tile-team-country"':'')+'>'+teamFlag(m,name)+e(name)+'</span>';
  const competitionLogo=m=>competitionArt[m.competition||'league']||'';
  const heroCompetitionMark=m=>{const url=competitionLogo(m);return url?'<img class="tv-hero-comp-logo" src="'+url+'" alt="" aria-hidden="true">':'';};
  const type=m=>isLeague(m)?'Super League 26/27':({fa:'FA Cup 26/27',malaysia:'Piala Malaysia',shopee:'Shopee Cup',acle:'AFC Elite'}[m.competition]||String(m.competition));
  // MFL's 2026/27 fixture calendar is numbered LS1–LS22.
  const seasonMatchdays=22;
  const round=m=>{
    if(m.competition==='fa')return [m.stage,m.leg?'Leg '+m.leg:''].filter(Boolean).join(' · ');
    const value=String(m.round??'').trim();
    if(!/^[1-9]\d*$/.test(value))return '';
    if(isLeague(m))return Number(value)<=seasonMatchdays?'Matchday '+value+'/'+seasonMatchdays:'';
    return ['shopee','acle'].includes(m.competition)?'Matchday '+value:'';
  };
  const club=d.clubHome;
  const matchAttrs=m=>club?club.matchAttrs(m):'data-open-match="'+matchIndex(m)+'"'+(hasHighlight(m)?' data-tv-highlight':'');
  const score=m=>['FULL TIME','LIVE'].includes(m.status)&&[m.homeScore,m.awayScore].every(v=>v!==null&&v!==''&&v!==undefined&&/^\d+$/.test(String(v)))?[m.homeScore,m.awayScore]:null;
  const status=m=>m.status==='FULL TIME'?'Final':m.status==='LIVE'?'Live':d.fixtureStatus(m);
  const date=(m,details=false)=>[m.date?formatDate(m.date):'',d.kickoffDisplay(m)||((details||m.status!=='FULL TIME')&&m.time&&(m.status!=='LIVE')?(formatTime(m.time)||m.time)+' MYT':'')].filter(Boolean).join(' · ');
  const hasHighlight=m=>m.status==='FULL TIME'&&!!d.matchVideoId(m);
  const match=(m,inPast=false,showMark=false)=>{const sc=score(m),compMark=showMark===true&&['home','matches'].includes(section)?m.competition||'league':'',markSrc=competitionLogo(m);return '<button type="button" class="tv-match-tile'+(m.status==='LIVE'?' tv-match-live':m.competition==='shopee'?' tv-match-shopee':m.competition==='acle'?' tv-match-acle':m.competition==='fa'&&(inPast===true||m.stage==='Final')?' tv-match-fa-past':'')+'" '+matchAttrs(m)+' data-match-competition="'+e(m.competition||'league')+'" data-tv-fixture-name="'+e(m.home+' vs '+m.away)+'" aria-label="'+e(teamLabel(m,m.home)+' vs '+teamLabel(m,m.away)+' · '+status(m))+'"><span class="tv-tile-meta"><b'+d.fixtureClockAttrs(m)+'>'+e(status(m))+'</b><span class="tv-tile-comp-mark'+(compMark&&markSrc?' has-competition-mark':'')+(compMark==='acle'?' tv-tile-comp-mark--acle':'')+'"><span class="tv-tile-competition"><span>'+e(type(m))+'</span>'+(round(m)?'<small>'+e(round(m))+'</small>':'')+'</span>'+(compMark==='acle'?'<span class="tv-acle-mark"><img class="tv-tile-comp-logo" src="'+markSrc+'" alt="" aria-hidden="true" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="tv-acle-text" hidden>AFC<br>ELITE</span></span>':markSrc&&compMark?'<img class="tv-tile-comp-logo" src="'+markSrc+'" alt="" aria-hidden="true"'+' loading="lazy"'+'>':'')+'</span></span><span class="tv-tile-clubs">'+clubLogo(m.home,'tv-tile-crest')+'<strong>'+(sc?e(sc.join(' – ')):'VS')+'</strong>'+clubLogo(m.away,'tv-tile-crest')+'</span><span class="tv-tile-names">'+tileTeamName(m,m.home)+tileTeamName(m,m.away)+'</span>'+(section==='matches'?'<span class="tv-tile-schedule"><small>'+e(date(m,true)||(club&&isLeague(m)&&!m.date?'TBC':'Date to be confirmed'))+'</small>'+(m.venue?'<small class="tv-tile-venue">'+e(m.venue)+'</small>':'')+'</span>':'<small>'+e(date(m)||'Date to be confirmed')+'</small>')+'</button>';};
  const featuredStat=p=>Object.prototype.hasOwnProperty.call(p,'featuredCleanSheets')?e(p.featuredCleanSheets)+(p.featuredCleanSheets===1?' clean sheet':' clean sheets'):p.featuredGoals>0?e(p.featuredGoals)+(p.featuredGoals===1?' goal':' goals'):'';
  const player=(p,featured=false)=>'<button type="button" class="tv-player-tile" aria-label="'+e(p.name)+'" '+(club?'data-jdt-view="players"':'data-player-number="'+e(p.rosterKey??p.number)+'"')+'>'+playerPhoto(p,'tv-tile-portrait')+'<span class="tv-player-tag">'+(featured?'<strong class="tv-featured-jersey" aria-label="Number '+e(p.number)+'">'+e(p.number)+'</strong>':'')+'<span class="tv-featured-player-copy">'+(featured?'<span class="tv-featured-player-name">':'')+'<b>'+e(String(p.nickname||p.name).trim())+'</b>'+(featured?'<span class="tv-featured-nationality">'+playerFlags(p)+'</span></span>':'')+'<small>'+(featured?(positionIcon?.(p.position)||''):'#'+e(p.number)+' · ')+e(positionLabel(p.position))+'</small>'+(featured&&featuredStat(p)?'<strong class="tv-featured-count">'+featuredStat(p)+'</strong>':'')+'</span></span></button>';
  const teams=d.clubs.map((name,i)=>'<button type="button" class="tv-club-tile" style="--club-tone:'+clubColors[i%clubColors.length]+'" '+(club?club.clubAttrs(name):'data-go="'+(name==='Sabah FC'?'players':name==="Johor Darul Ta'zim"?'club-jdt':'standing')+'"')+' aria-label="'+e(name+(name==='Sabah FC'?' · Players':name==="Johor Darul Ta'zim"?' · Club profile':' · League table'))+'">'+clubLogo(name,'tv-club-mark')+'<span>'+e(name)+'</span></button>').join('');
  // Season-tagged assets: archive art is allowed for Honours and the approved venue photo.
  const featuredSeason='2026/27';
  const featurePhotos=Object.freeze({"matches":["assets/featured/sabah-match-rain.jpg","Sabah FC","Pemain Sabah berebut bola semasa hujan","2026/27"],"players":["assets/featured/sabah-di-renzo-with-ball.jpg","Sabah FC","Di Renzo bersama bola dalam jersi Sabah FC nombor 7","2026/27"],"tree-goals":["assets/featured/sabah-goal-celebration.jpg","Sabah FC","Tiga pemain Sabah FC meraikan gol","2026/27"],"honor-roll":["https://web14.bernama.com/storage/photos/782630a63a58d6e4d8ef2b6c5cfdf56869e52819c04e3","BERNAMA","Sabah FC menjulang Piala Cabaran","2025/26"],"standing":["assets/trophies/tv-stadium-likas-grandstand.jpg","Sabah FC","Deretan kerusi Stadium Likas di sebalik jaring gol","venue-archive"],"stats":["assets/featured/sabah-keeper-at-crossbar.jpg","Sabah FC","Penjaga gol Sabah mencapai bola di palang dalam hujan","2026/27"]});
  const tile=(page,label,description,i)=>{
    const entry=club?null:featurePhotos[page];
    const photo=entry&&(page==='honor-roll'||(page==='standing'&&entry[3]==='venue-archive')||entry[3]===featuredSeason)?entry:null;
    const art=photo?'<img class="tv-collection-photo" src="'+e(photo[0])+'" alt="" title="'+e(photo[2])+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.hidden=true;this.parentNode.classList.remove(\'has-feature-photo\')">':'';
    const credit=photo?'<span class="tv-collection-credit" aria-hidden="true">'+'Photo: '+e(photo[1])+'</span>':'';
    return '<button type="button" class="tv-collection-tile tv-collection-'+i+(photo?' has-feature-photo':'')+'" '+(club?club.featureAttrs(page):'data-go="'+page+'"')+'>'+art+icon(page)+'<b>'+label+credit+'</b><small>'+description+'</small></button>';
  };
  const upcoming=d.upcoming.map(({m})=>m).sort(section==='matches'?(a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||String(a.time||'99:99').localeCompare(String(b.time||'99:99')):()=>0), past=d.past.map(m=>{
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
  const upcomingFaFinal=club?upcoming.find(m=>m.competition==='fa'&&m.stage==='Final'):null;
  const featuredMatches=[...new Set([d.featuredWatch,nextMatch,latestResult,upcomingFaFinal||followingMatch].filter(Boolean))].slice(0,3);
  if(!featuredMatches.length&&live[0])featuredMatches.push(live[0]);
  const nextShopeeMatch=club&&section==='home'?upcoming.find(m=>m.competition==='shopee'):null;
  const nextAfcMatch=club&&section==='home'?upcoming.find(m=>m.competition==='acle'):null;
  const nextInternational=[nextShopeeMatch,nextAfcMatch].filter(Boolean).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  for(const fixture of nextInternational)if(!featuredMatches.includes(fixture))featuredMatches.push(fixture);
  const heroLine=(name,value,m)=>'<span class="tv-hero-line'+(value==null?'':' tv-hero-line--scored')+'">'+clubLogo(name,'tv-hero-crest')+'<span class="tv-hero-team-country">'+teamFlag(m,name)+e(name)+'</span>'+(value==null?'':'<strong class="tv-hero-score">'+e(value)+'</strong>')+'</span>';
  const heroArt=m=>club&&m.competition==='shopee'
    ?'<figure class="tv-hero-split tv-hero-trophy tv-hero-shopee-art"><img src="assets/trophies/tv-shopee-cup-hero.jpg" alt="Trofi ASEAN Club Championship Shopee Cup"></figure>'
    :club&&m.competition==='acle'
    ?'<figure class="tv-hero-split tv-hero-trophy tv-hero-afc-art"><img src="assets/trophies/tv-afc-elite-hero.jpg" alt="Trofi AFC Champions League Elite"></figure>'
    :club&&m.competition==='fa'
    ?'<figure class="tv-hero-split tv-hero-trophy tv-fa-mfl-art"><img src="assets/trophies/tv-fa-cup-mfl.jpg?v=1" alt="Trofi Piala FA Malaysia"><figcaption><strong>Piala FA</strong><small>Photo: MFL</small></figcaption></figure>'
    :club&&!isLeague(m)?'<div class="tv-hero-split tv-jdt-shared-art" aria-hidden="true">'+clubLogo(club.name,'tv-hero-crest')+'</div>':isLeague(m)
    ?'<figure class="tv-hero-split tv-hero-trophy"><img src="assets/trophies/tv-liga-super.jpg?v=1" alt="Malaysia Super League trophy"><figcaption>Photo: GOAL</figcaption></figure>'
    :'<div class="tv-hero-split" aria-hidden="true"><strong>'+(score(m)?e(score(m).join(' – ')):'VS')+'</strong></div>';
  const heroScorers=m=>{
    if(!isLeague(m)||m.status!=='FULL TIME')return '';
    if(m.date==='2026-12-18'&&m.home==="Johor Darul Ta'zim"&&m.away==='Sabah FC')return '';
    const goals=(Array.isArray(m.events)?m.events:[]).filter(g=>g.type==='goal'&&g.player&&g.minute&&g.minute!=='—');
    if(!goals.length)return '';
    return '<div class="tv-hero-scorers" aria-label="Goalscorers"><span class="tv-hero-scorers-title">Goalscorers</span><ul>'+goals.map(g=>'<li><b>'+e(g.minute)+'</b><span>'+e(g.player==='Irazabal J.'?'Jon Irazábal':g.player)+'</span></li>').join('')+'</ul></div>';
  };
  const heroSlide=(featured,i)=>{const result=score(featured);return '<section class="tv-feature-match tv-feature-compact tv-feature-slide'+(featured.status==='LIVE'?' tv-match-live':'')+'" data-tv-slide="'+i+'"'+(i?' hidden':'')+' aria-label="'+e(featured.home+' vs '+featured.away)+'"><div class="tv-hero-copy"><div class="tv-hero-top"><span class="tv-hub-kicker">'+heroCompetitionMark(featured)+e(type(featured))+(round(featured)?' · '+e(round(featured)):'')+' · '+'<span'+d.fixtureClockAttrs(featured,featured===nextMatch?'Next match':'Upcoming match')+'>'+e(featured.status==='PREVIEW'?(featured===nextShopeeMatch?'Next Shopee Cup Match':featured===nextAfcMatch?'Next AFC Elite Match':d.fixtureStatus(featured,featured===nextMatch?'Next match':'Upcoming match')):featured.status==='FULL TIME'?'Latest result':status(featured))+'</span>'+'</span>'+'</div><h1>'+heroLine(featured.home,result?.[0],featured)+heroLine(featured.away,result?.[1],featured)+'</h1><p>'+e((date(featured)||'Fixture to be confirmed')+(featured.venue?' · '+featured.venue:''))+'</p>'+(featured.status==='LIVE'&&featured.liveScoreChecked?'<p>'+e('Score checked '+(formatTime(featured.liveScoreChecked)||featured.liveScoreChecked)+' MYT')+'</p>':'')+(featured===nextMatch?d.fixtureCountdown(featured,'tv-next-hero-countdown'):'')+heroScorers(featured)+'<button type="button" class="tv-hero-button'+(featured.status==='LIVE'?' match-live-red':'')+'" '+matchAttrs(featured)+(featured.status==='LIVE'?' aria-label="LIVE: Open match details"':'')+'">'+(featured.status==='LIVE'?'<span aria-hidden="true">●</span> LIVE':hasHighlight(featured)?'Highlights':'Match Details')+' <span aria-hidden="true">›</span></button>'+d.externalLiveButton(featured)+'</div>'+heroArt(featured)+'</section>';};
  // This archive slide is not a current-season fixture or a league result.
  const faArchive={home:'Piala FA 2025/26',away:'JDT vs Sabah FC'};
  const faHero=i=>'<section class="tv-feature-match tv-feature-compact tv-feature-slide tv-hero-fa-archive" data-tv-slide="'+i+'"'+(i?' hidden':'')+' aria-label="Piala FA Final 2025/26: JDT vs Sabah FC"><div class="tv-hero-copy"><span class="tv-hub-kicker">'+heroCompetitionMark({competition:'fa'})+'PIALA FA 2025/26 · FINAL</span><h1>'+heroLine("Johor Darul Ta'zim",5)+heroLine('Sabah FC',0)+'</h1><p>14 DEC 2025 · Stadium Nasional Bukit Jalil</p><button type="button" class="tv-hero-button tv-hero-fa-watch" data-tv-fa-highlight="M28kPkmRYFk" aria-label="Watch highlights: JDT vs Sabah FC, Piala FA Final 2025/26">▶ Highlights <span aria-hidden="true">›</span></button></div><figure class="tv-hero-split tv-hero-trophy tv-fa-mfl-art"><img src="assets/trophies/tv-fa-cup-mfl.jpg?v=1" alt="Trofi Piala FA Malaysia pada pentas merah, foto Malaysian Football League"><figcaption><strong>Piala FA</strong><small>Photo: MFL</small></figcaption></figure></section>';
  const heroSlides=section==='home'&&!club?[...featuredMatches,faArchive]:featuredMatches;
  const hero=heroSlides.length?'<section class="tv-feature-carousel" aria-label="Featured matches">'+heroSlides.map((m,i)=>m===faArchive?faHero(i):heroSlide(m,i)).join('')+(heroSlides.length>1?'<div class="tv-carousel-controls" aria-label="Featured match controls">'+heroSlides.map((m,i)=>'<button type="button" class="tv-carousel-dot" data-tv-slide-select="'+i+'" aria-label="'+e('Slide '+(i+1)+': '+(m===faArchive?m.home+' · '+m.away:m.home+' vs '+m.away))+'"'+(i===0?' aria-current="true"':'')+'><span aria-hidden="true"></span></button>').join('')+'<button type="button" class="tv-carousel-pause" data-tv-carousel-pause aria-label="Pause automatic slides" title="Pause automatic slides"><span aria-hidden="true">Ⅱ</span></button></div>':'')+'</section>':'';

  // The two official bracket graphics are different seasons. Only the played final has video.
  const extras=section==='home'?shelf('Featured',(club?[tile('matches','Matches','All results and fixtures',0),tile('standing','Table','League standings',0),tile('players','Players','Meet the squad',1)]:[
    tile('matches','Matches','All results and fixtures',0),tile('standing','Table','League standings',0),tile('players','Players','Meet the squad',1),
    tile('stats','Stats','Team and player numbers',2),tile('tree-goals','Goals','Goals and assists',3),
    tile('honor-roll','Honours','Club achievements',4)
  ]).join(''),'tv-collection-shelf')+shelf('Featured Players',d.featuredPlayers.map(p=>player(p,true)).join(''),'tv-player-shelf tv-featured-player-grid')+shelf('All Clubs',teams,'tv-club-shelf'):'';
  return '<div class="tv-hub'+(section==='matches'?' tv-matches-grid':'')+'">'+(section==='home'?hero:'')+shelf('Live',live.map(match).join(''),'tv-match-shelf')+shelf('Upcoming Matches',upcoming.slice(0,section==='home'?6:undefined).map(m=>match(m,false,true)).join(''),'tv-match-shelf')+shelf('Past Matches',past.slice(0,section==='home'?8:undefined).map(m=>match(m,true,true)).join(''),'tv-match-shelf') +extras+shelf('Delayed / Postponed',d.postponed.filter(m=>section==='matches'||m.date===new Date(Date.now()+8*3600000).toISOString().slice(0,10)).map(match).join(''),'tv-match-shelf')+'</div>';
}
