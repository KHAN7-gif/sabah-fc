const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function ageOnDate(birthDate,today){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate||'')||!/^\d{4}-\d{2}-\d{2}$/.test(today||'')||birthDate>today)return null;
 const parsed=new Date(birthDate+'T00:00:00Z');if(Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==birthDate)return null;
 const [year,month,day]=birthDate.split('-').map(Number),[nowYear,nowMonth,nowDay]=today.split('-').map(Number);
 return nowYear-year-(nowMonth<month||(nowMonth===month&&nowDay<day)?1:0);
}
function radar(metrics,maxima,t,partial=false){
 const axes=[['goals','G'],['assists','A'],['minutes','MIN'],['appearances','APP'],['yellow','YC'],['red','RC']];
 const point=(i,r)=>[110+Math.sin(i*Math.PI/3)*r,92-Math.cos(i*Math.PI/3)*r];
 const polygon=r=>axes.map((_,i)=>point(i,r).join(',')).join(' ');
 return `<svg class="bio-radar" viewBox="0 0 220 190" role="img" aria-label="${escape(t('Recorded season statistics','Statistik musim direkodkan'))}"><title>${escape(partial?t('Club figures where available','Angka kelab jika tersedia'):t('Actual totals; each axis is scaled to the highest Sabah squad total.','Jumlah sebenar; setiap paksi diskala mengikut jumlah tertinggi skuad Sabah.'))}</title>${[20,40,60].map(r=>`<polygon points="${polygon(r)}" fill="none" stroke="#9aa6d144"/>`).join('')}${axes.map((_,i)=>`<path d="M110 92 ${point(i,60).join(' ')}" stroke="#9aa6d144"/>`).join('')}${partial?axes.map(([key],i)=>{if(metrics[key]==null)return '';const [x,y]=point(i,60*Math.min(1,Math.max(0,metrics[key]/(maxima[key]||1))));return `<circle cx="${x}" cy="${y}" r="3.5" fill="#80f2e4"/>`;}).join(''):`<polygon points="${axes.map(([key],i)=>point(i,60*Math.min(1,Math.max(0,(metrics[key]||0)/(maxima[key]||1)))).join(',')).join(' ')}" fill="#69e4d57a" stroke="#80f2e4" stroke-width="2"/>`}${axes.map(([key,label],i)=>{const [x,y]=point(i,80);return `<text x="${x}" y="${y+4}" text-anchor="middle">${label} ${escape(partial?(metrics[key]??'—'):(metrics[key]||0))}</text>`}).join('')}</svg>`;
}
function pitch(position,t){
 const role={DF:'DEF',MF:'MID',FW:'FOR'}[position]||position;
 const zone={GK:[9,124,82,22],DEF:[9,88,82,34],MID:[9,50,82,36],FOR:[9,10,82,38]}[role];
 return `<svg class="bio-pitch" viewBox="0 0 100 156" role="img" aria-label="${escape(t('Squad role','Peranan skuad')+': '+role)}"><rect x="8" y="8" width="84" height="140" fill="#252451" stroke="#b9c2e5"/>${zone?`<rect x="${zone[0]}" y="${zone[1]}" width="${zone[2]}" height="${zone[3]}" fill="#8df5d8"/>`:''}<g fill="none" stroke="#9da6d7" stroke-width=".8"><path d="M8 78h84M36 8v19h28V8M36 148v-19h28v19M8 43h84M8 113h84M36 8v140M64 8v140"/><circle cx="50" cy="78" r="13"/></g></svg>`;
}
export function renderPlayerNationality(bio={},language='en'){
 const nation=typeof bio.nationality==='string'&&bio.nationality.trim()?bio.nationality:'—';
 const cc=String(bio.countryCode||'').toLowerCase();
 const flag=nation!=='—'&&/^[a-z]{2}$/.test(cc)?'<img class="bio-nationality-flag" src="assets/flags/'+cc+'.svg" width="22" height="16" alt="" onerror="this.hidden=true">':'';
 if(nation==='—')return '';
 const label=language==='bm'?'Warganegara / Wilayah':'Nationality / Region';
 return `<div class="player-feature-nationality" aria-label="${label}: ${escape(nation)}" data-no-translate>${flag}<span>${escape(nation)}</span></div>`;
}
export function renderPlayerInfo({player,bio={},metrics,maxima,today,language='en',photo='',tvCompact=false,partial=false}){
 const t=(en,bm)=>language==='bm'?bm:en;
 const role={DF:'DEF',MF:'MID',FW:'FOR'}[player.position]||player.position||'—';
 const footName={right:t('Right','Kanan'),left:t('Left','Kiri'),both:t('Both','Kedua-dua')};const footKey=String(bio.preferredFoot||'').trim().toLowerCase();const foot=footName[footKey]||'';
 return `<section class="player-info-game${tvCompact?' tv-player-infographic':''}" aria-labelledby="player-info-heading"><div class="bio-heading"><h2 id="player-info-heading">${t('Player Info','Info Pemain')}</h2>${tvCompact?'':`<p data-no-translate>${escape(player.name)}</p>`}</div><div class="bio-content"><div class="bio-visuals"><div class="bio-identity"><span class="bio-role">${escape(role)}</span><strong>${escape(player.number)}</strong><small>${t('SHIRT NUMBER','NOMBOR JERSI')}</small>${foot?`<svg class="bio-feet" data-dominant-foot="${footKey}" viewBox="0 0 72 64" aria-hidden="true"><path data-foot-side="left" d="M25 8C8 6 5 23 12 36l8 17c5 9 16 4 12-5l-6-14c-4-8 11-23-1-26Z"/><path data-foot-side="right" d="M47 8c17-2 20 15 13 28l-8 17c-5 9-16 4-12-5l6-14c4-8-11-23 1-26Z"/></svg><small class="bio-foot-label">${t('Foot','Kaki')}: <b>${escape(foot)}</b>${bio.preferredFootStatus==='provisional-fm26'?' · '+t('FM26, provisional','FM26, sementara'):''}</small>`:''}</div><div class="bio-chart">${radar(metrics,maxima,t,partial)}<small>${partial?t('Club figures · — not verified','Angka kelab · — belum disahkan'):t('Recorded match totals','Jumlah rekod perlawanan')}</small></div><div class="bio-position">${pitch(player.position,t)}<small>${t('Squad role','Peranan skuad')}</small></div></div></div>${tvCompact?'':`<aside class="bio-photo" aria-hidden="true">${photo}</aside><p class="bio-key">${t('G: Goals · A: Assists · MIN: Minutes · APP: Appearances · YC/RC: Cards','G: Gol · A: Bantuan gol · MIN: Minit · APP: Penampilan · YC/RC: Kad')}</p><details class="bio-sources"><summary>${t('Sources & verification','Sumber & pengesahan')}</summary><p>${t('— means the information has not been verified.','— bermaksud maklumat belum disahkan.')} ${t('Profile checked','Profil disemak')}: ${escape(bio.checkedOn||'—')}.</p><ul>${(bio.sources||[]).map(source=>`<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)} ↗</a></li>`).join('')}</ul></details>`}</section>`;
}
