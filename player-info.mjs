const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function ageOnDate(birthDate,today){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate||'')||!/^\d{4}-\d{2}-\d{2}$/.test(today||'')||birthDate>today)return null;
 const parsed=new Date(birthDate+'T00:00:00Z');if(Number.isNaN(parsed.getTime())||parsed.toISOString().slice(0,10)!==birthDate)return null;
 const [year,month,day]=birthDate.split('-').map(Number),[nowYear,nowMonth,nowDay]=today.split('-').map(Number);
 return nowYear-year-(nowMonth<month||(nowMonth===month&&nowDay<day)?1:0);
}
function radar(metrics,maxima,t){
 const axes=[['goals','G'],['assists','A'],['minutes','MIN'],['appearances','APP'],['yellow','YC'],['red','RC']];
 const point=(i,r)=>[110+Math.sin(i*Math.PI/3)*r,92-Math.cos(i*Math.PI/3)*r];
 const polygon=r=>axes.map((_,i)=>point(i,r).join(',')).join(' ');
 return `<svg class="bio-radar" viewBox="0 0 220 190" role="img" aria-label="${escape(t('Recorded season statistics','Statistik musim direkodkan'))}"><title>${escape(t('Actual totals; each axis is scaled to the highest Sabah squad total.','Jumlah sebenar; setiap paksi diskala mengikut jumlah tertinggi skuad Sabah.'))}</title>${[20,40,60].map(r=>`<polygon points="${polygon(r)}" fill="none" stroke="#9aa6d144"/>`).join('')}${axes.map((_,i)=>`<path d="M110 92 ${point(i,60).join(' ')}" stroke="#9aa6d144"/>`).join('')}<polygon points="${axes.map(([key],i)=>point(i,60*Math.min(1,Math.max(0,(metrics[key]||0)/(maxima[key]||1)))).join(',')).join(' ')}" fill="#69e4d57a" stroke="#80f2e4" stroke-width="2"/>${axes.map(([key,label],i)=>{const [x,y]=point(i,80);return `<text x="${x}" y="${y+4}" text-anchor="middle">${label} ${escape(metrics[key]||0)}</text>`}).join('')}</svg>`;
}
function pitch(position,t){
 const role={DF:'DEF',MF:'MID',FW:'FOR'}[position]||position;
 const zone={GK:[9,124,82,22],DEF:[9,88,82,34],MID:[9,50,82,36],FOR:[9,10,82,38]}[role];
 return `<svg class="bio-pitch" viewBox="0 0 100 156" role="img" aria-label="${escape(t('Squad role','Peranan skuad')+': '+role)}"><rect x="8" y="8" width="84" height="140" fill="#252451" stroke="#b9c2e5"/>${zone?`<rect x="${zone[0]}" y="${zone[1]}" width="${zone[2]}" height="${zone[3]}" fill="#8df5d8"/>`:''}<g fill="none" stroke="#9da6d7" stroke-width=".8"><path d="M8 78h84M36 8v19h28V8M36 148v-19h28v19M8 43h84M8 113h84M36 8v140M64 8v140"/><circle cx="50" cy="78" r="13"/></g></svg>`;
}
export function renderPlayerInfo({player,bio={},metrics,maxima,today,language='en',photo=''}){
 const t=(en,bm)=>language==='bm'?bm:en;
 const age=ageOnDate(bio.dateOfBirth,today)??bio.ageSnapshot?.value??null;
 const date=bio.dateOfBirth?new Intl.DateTimeFormat(language==='bm'?'ms-MY':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(bio.dateOfBirth+'T00:00:00Z')):'—';
 const role={DF:'DEF',MF:'MID',FW:'FOR'}[player.position]||player.position||'—';
 const rows=[
  [t('Nationality / Region','Warganegara / Wilayah'),bio.nationality||'—'],
  [t('League','Liga'),'Malaysia Super League 2026/2027'],
  [t('Team','Pasukan'),'Sabah FC'],
  [t('Position','Posisi'),bio.squadPosition||(bio.positions?.length?bio.positions.join(' / '):role)],
  [t('Playing style','Gaya permainan'),bio.playingStyle||'—'],
  [t('Age','Umur'),age??'—'],
  [t('Date of birth','Tarikh lahir'),date],
  [t('Height','Tinggi'),bio.heightCm?bio.heightCm+' cm':'—'],
  [t('Preferred foot','Kaki dominan'),bio.preferredFoot||'—'],
  [t('Place of birth','Tempat lahir'),bio.birthPlace||'—']
 ];
 return `<section class="player-info-game" aria-labelledby="player-info-heading"><div class="bio-heading"><h2 id="player-info-heading">${t('Player Info','Info Pemain')}</h2><p data-no-translate>${escape(player.name)}</p></div><div class="bio-content"><div class="bio-visuals"><div class="bio-identity"><span class="bio-role">${escape(role)}</span><strong>${escape(player.number)}</strong><small>${t('SHIRT NUMBER','NOMBOR JERSI')}</small><svg class="bio-feet" viewBox="0 0 72 64" aria-hidden="true"><path d="M25 8C8 6 5 23 12 36l8 17c5 9 16 4 12-5l-6-14c-4-8 11-23-1-26Z"/><path d="M47 8c17-2 20 15 13 28l-8 17c-5 9-16 4-12-5l6-14c4-8-11-23 1-26Z"/></svg><small>${t('Foot','Kaki')}: ${escape(bio.preferredFoot||'—')}</small></div><div class="bio-chart">${radar(metrics,maxima,t)}<small>${t('Recorded match totals','Jumlah rekod perlawanan')}</small></div><div class="bio-position">${pitch(player.position,t)}<small>${t('Squad role','Peranan skuad')}</small></div></div><dl class="bio-facts">${rows.map(([label,value])=>`<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl></div><aside class="bio-photo" aria-hidden="true">${photo}</aside><p class="bio-key">${t('G: Goals · A: Assists · MIN: Minutes · APP: Appearances · YC/RC: Cards','G: Gol · A: Bantuan gol · MIN: Minit · APP: Penampilan · YC/RC: Kad')}</p><details class="bio-sources"><summary>${t('Sources & verification','Sumber & pengesahan')}</summary><p>${t('— means the information has not been verified.','— bermaksud maklumat belum disahkan.')} ${t('Profile checked','Profil disemak')}: ${escape(bio.checkedOn||'—')}.</p>${!bio.dateOfBirth&&bio.ageSnapshot?`<p>${t('Age follows the supplied MFL roster, recorded','Umur mengikut jadual MFL yang dibekalkan, direkodkan')} ${escape(bio.ageSnapshot.recordedOn)}.</p>`:''}${bio.conflicts?.length?`<p>${t('Conflicting sources:','Sumber bercanggah:')} ${bio.conflicts.map(key=>key==='dateOfBirth'?t('date of birth','tarikh lahir'):t('height','tinggi')).join(', ')}. ${t('These fields remain blank pending confirmation.','Medan ini dikosongkan sehingga disahkan.')}</p>`:''}<ul>${(bio.sources||[]).map(source=>`<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)} ↗</a></li>`).join('')}</ul></details></section>`;
}
