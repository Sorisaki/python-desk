// Look up scholarly works and their open-access copies through OpenAlex.
//
// OpenAlex is a public bibliographic index. This script prints one line per
// result so a human or agent can pick an authorised open copy to acquire. It
// does not download anything and never bypasses a paywall.
//
// Usage: node library/tools/find-open-copy.mjs "search terms" [limit]
const [query, limit = '5'] = process.argv.slice(2)
if (!query) {
  console.error('usage: node find-open-copy.mjs "search terms" [limit]')
  process.exit(1)
}
const url = 'https://api.openalex.org/works?' + new URLSearchParams({
  search: query, 'per-page': limit, mailto: 'python-desk-library@example.invalid'
})
const response = await fetch(url)
if (!response.ok) {
  console.error('lookup failed', response.status)
  process.exit(1)
}
const body = await response.json()
for (const work of body.results ?? []) {
  const pdf = work.best_oa_location?.pdf_url ?? work.open_access?.oa_url ?? ''
  const doi = (work.doi ?? '').replace('https://doi.org/', '')
  console.log([work.display_name, work.publication_year, work.type, doi, work.cited_by_count, pdf].join(' | '))
}
