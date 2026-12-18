const fields = { goal: 'goals', assist: 'assists', yellow: 'yellow', red: 'red' };
const empty = () => ({ goals: 0, assists: 0, yellow: 0, red: 0 });
export const normalizeName = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// Count entered match events once; never add historical summary totals to those events.
export function calculatePlayerStats(roster, matches) {
  const result = Object.fromEntries(roster.map(p => [p.key, { league: empty(), fa: empty(), all: empty() }]));
  const names = new Map();
  for (const p of roster) for (const name of [p.name, ...(p.aliases || [])]) {
    const normalized = normalizeName(name);
    if (!normalized) continue;
    if (!names.has(normalized)) names.set(normalized, new Set());
    names.get(normalized).add(p.key);
  }
  const seen = new Set();
  let unmatched = 0;
  for (const match of matches) {
    if (!['FULL TIME', 'LIVE'].includes(match.status)) continue;
    const competition = match.competition === 'fa' ? 'fa' : 'league';
    const identity = match.refIndex != null ? 'ref:' + match.refIndex : JSON.stringify([competition, match.home, match.away, match.date, match.round, match.leg]);
    if (seen.has(identity)) continue;
    seen.add(identity);
    for (const event of match.events || []) {
      const field = fields[event.type];
      if (!field || normalizeName(event.team) !== 'SABAHFC') continue;
      let candidates;
      if (event.playerNumber != null && String(event.playerNumber).trim()) {
        candidates = roster.filter(p => String(p.number) === String(event.playerNumber)).map(p => p.key);
      } else candidates = [...(names.get(normalizeName(event.player)) || [])];
      if (candidates.length !== 1) { unmatched++; continue; }
      const stats = result[candidates[0]];
      stats[competition][field]++;
      stats.all[field]++;
    }
  }
  return { players: result, unmatched };
}

export function parseGoalMinute(value) {
  const parts = String(value ?? '').trim().match(/^(\d{1,2})(?:\s*\+\s*(\d{1,2}))?\s*['′’]?$/);
  if (!parts) return null;
  const minute = Number(parts[1]);
  if (minute < 1 || minute > 90) return null;
  return { minute, added: Number(parts[2] || 0), half: minute <= 45 ? 'first' : 'second' };
}
export function matchesGoalFilters(record, { player = '', matchday = 'all', half = 'all' } = {}) {
  return (!player.trim() || normalizeName(record.searchText).includes(normalizeName(player))) &&
    (matchday === 'all' || String(record.matchday) === String(matchday)) &&
    (half === 'all' || record.half === half);
}


// Roster and totals come from the Sabah-only event calculation above.
export function rankGoalContributions(roster, totals, competition = 'all') {
  return roster.map(p => {
    const stats = totals.players[p.rosterKey]?.[competition];
    const goals = Number(stats?.goals || 0), assists = Number(stats?.assists || 0);
    return { p, goals, assists, value: goals + assists };
  }).filter(row => row.value > 0).sort((a,b) => b.goals-a.goals || b.assists-a.assists || String(a.p.name).localeCompare(String(b.p.name)));
}


// All shows each player's latest contributing match, independently for each metric.
export function lastSabahContributionBadges(roster,matches,competition='all') {
  const fields=['goals','assists','yellow','red','ga'];
  const badges=Object.fromEntries(fields.map(field=>[field,new Map()]));
  if(competition!=='all')return Object.fromEntries(fields.map(field=>[field,{}]));
  const sabah=team=>normalizeName(team)==='SABAHFC';
  const eligible=matches.filter(m=>m.date&&['LIVE','FULL TIME'].includes(m.status)&&sabah(m.home)!==sabah(m.away))
    .sort((a,b)=>(b.date+' '+(b.time||'')).localeCompare(a.date+' '+(a.time||'')));
  for(const match of eligible){
    const opponent=sabah(match.home)?match.away:match.home;
    const {players}=calculatePlayerStats(roster,[match]);
    for(const [key,p] of Object.entries(players)){
      const values={...p.all,ga:p.all.goals+p.all.assists};
      for(const field of fields)if(values[field]>0&&!badges[field].has(key))badges[field].set(key,{[field]:values[field],opponent});
    }
  }
  return Object.fromEntries(fields.map(field=>[field,Object.fromEntries(badges[field])]));
}
export const lastSabahScoringMatchBadges=(roster,matches,competition='all')=>
  lastSabahContributionBadges(roster,matches,competition).goals;
