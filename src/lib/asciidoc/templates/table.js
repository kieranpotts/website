/**
 * Custom rendering of tables. Emits a bare `<table>` – no `.tableblock`
 * class soup or per-cell `class="tableblock halign-left valign-top"`/
 * `<p class="tableblock">` wrapper. Column alignment is only emitted as
 * an inline style when it diverges from the (left, top) default, so
 * plain tables stay attribute-free. The `stripes` attribute (eg.
 * `stripes=even`), when set, is carried through as a `stripes-<value>`
 * class on the `<table>` – mirroring how the stock converter surfaces it
 * – for the row-banding rules in asciidoc.css to match against. A
 * `<colgroup>` is only emitted when the author explicitly sets `cols`
 * (eg. `cols="1,2,1,2"`) – Asciidoctor resolves that ratio to a
 * `colpcwidth` percentage per column, which becomes each `<col>`'s width;
 * an autowidth table (no `cols`) stays free of it, left to the browser.
 */
module.exports = ({ node }) => {
  const id = node.getId()
  const rows = node.getRows()
  const title = node.getTitle()
  const stripes = node.getAttribute('stripes')
  const hasColumnWidths = node.hasAttribute('cols')
  let html = ''

  if (title) html += `<div class="title">${title}</div>`

  const idAttr = id ? ` id="${id}"` : ''
  const classAttr = stripes ? ` class="stripes-${stripes}"` : ''
  html += `<table${idAttr}${classAttr}>`
  if (hasColumnWidths) {
    html += '<colgroup>'
    node.getColumns().forEach((column) => {
      html += `<col style="width:${column.getAttribute('colpcwidth')}%">`
    })
    html += '</colgroup>'
  }
  if (rows.head.length) {
    html += '<thead>'
    rows.head.forEach((row) => (html += renderRow(row, 'th')))
    html += '</thead>'
  }
  html += '<tbody>'
  rows.body.forEach((row) => (html += renderRow(row, 'td')))
  html += '</tbody>'
  if (rows.foot.length) {
    html += '<tfoot>'
    rows.foot.forEach((row) => (html += renderRow(row, 'td')))
    html += '</tfoot>'
  }
  html += '</table>'

  return html
}

function renderRow (row, tag) {
  let html = '<tr>'
  row.forEach((cell) => (html += renderCell(cell, tag)))
  html += '</tr>'
  return html
}

function renderCell (cell, tag) {
  const colspan = cell.getColumnSpan()
  const rowspan = cell.getRowSpan()
  const column = cell.getColumn()
  const halign = column ? column.getHorizontalAlign() : 'left'
  const valign = column ? column.getVerticalAlign() : 'top'

  const attrs = []
  if (colspan) attrs.push(`colspan="${colspan}"`)
  if (rowspan) attrs.push(`rowspan="${rowspan}"`)

  const styles = []
  if (halign !== 'left') styles.push(`text-align:${halign}`)
  if (valign !== 'top') styles.push(`vertical-align:${valign}`)
  if (styles.length) attrs.push(`style="${styles.join(';')}"`)

  const attrString = attrs.length ? ` ${attrs.join(' ')}` : ''

  return `<${tag}${attrString}>${renderCellContent(cell)}</${tag}>`
}

function renderCellContent (cell) {
  const style = cell.getStyle()

  if (style === 'literal') return `<pre>${cell.getText()}</pre>`
  if (style === 'asciidoc' && cell.getInnerDocument) return cell.getInnerDocument().convert()

  /* Default (and header/strong/emphasis/monospaced) cell styles: one <p>
  per paragraph in the cell's source. */
  const content = cell.getContent()
  if (Array.isArray(content)) return content.map((p) => `<p>${p}</p>`).join('')

  return `<p>${cell.getText()}</p>`
}
