export function resultTable(table, escape) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="SQL result table"><table>
    <caption>${table.rows.length} result ${table.rows.length === 1 ? 'row' : 'rows'}</caption>
    <thead><tr>${table.columns.map(name => `<th scope="col">${escape(name)}</th>`).join('')}</tr></thead>
    <tbody>${table.rows.map(row => `<tr>${row.map(value => `<td>${value === null ? '<em>NULL</em>' : escape(value)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`
}

export function sourcePanel(sources, escape) {
  return `<section class="card source-panel" aria-label="Fictional practice sources"><h2>Fictional practice sources</h2>
    ${sources.map(source => `<article><h3>${escape(source.title)}</h3>${source.lines.map(([id, text]) =>
      `<p class="passage" id="passage-${escape(id)}" tabindex="-1"><b>${escape(id)}</b> <span>${escape(text)}</span></p>`).join('')}</article>`).join('')}</section>`
}

