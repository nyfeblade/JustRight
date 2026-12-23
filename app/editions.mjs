import { rows, ranking, cleanAgency } from './agency.mjs'
const csv = (items) =>
  items
    .map((row) =>
      row
        .map((v) => '"' + (/^[\s]*[=+@-]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"')
        .join(','),
    )
    .join('\r\n')
export function editions(p) {
  const a = cleanAgency(p.agency),
    s = p.steps,
    out = {}
  if (a.market) {
    out['alternatives.csv'] = csv([
      ['Alternative', 'Reason', 'Weakness', 'Evidence'],
      ...rows(a.market.alternatives),
    ])
    out['segments.csv'] = csv([
      ['Buyer', 'Trigger', 'Friction', 'Objection', 'Evidence'],
      ...rows(a.market.customers),
    ])
    out['research.md'] = Object.entries(a.market)
      .map(([k, v]) => '## ' + k + '\n\n' + v)
      .join('\n\n')
  }
  if (a.jury)
    out['selection.json'] = JSON.stringify({ ...a.jury, weightedTotals: ranking(a.jury) }, null, 2)
  if (s[8]?.schedule)
    out['launch.csv'] = csv([
      ['Day', 'Owner', 'Channel', 'Deliverable', 'Success signal'],
      ...rows(s[8].schedule),
    ])
  if (a.packaging)
    out['print-notes.txt'] = [
      ...Object.values(a.packaging),
      'Concept only. Confirm the dieline, stock, typography and colour before production.',
    ].join('\n\n')
  if (a.cycle) {
    const q = a.cycle
    out['content-calendar.csv'] = csv([
      ['Week', 'Channel', 'Headline', 'Post', 'Action', 'KPI', 'Status', 'Result'],
      ...rows(q.plan).map((r, i) => [
        String(i + 1),
        ...r,
        a.tracker?.[i]?.status || 'Planned',
        a.tracker?.[i]?.result || '',
      ]),
    ])
    out['follow-up.txt'] = q.subject + '\n\n' + q.email
    out['campaign-plan.md'] = '# ' + q.name + '\n\n' + q.objective + '\n\n' + q.experiment
    rows(q.plan).forEach(([channel, h, post, cta], i) => {
      out['week-' + (i + 1) + '.txt'] = [channel, h, post, cta].join('\n\n')
    })
    if (a.archive?.length) out['campaign-archive.json'] = JSON.stringify(a.archive, null, 2)
  }
  return out
}
