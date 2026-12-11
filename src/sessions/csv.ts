export function parseCsv(text: string): { header: string[]; rows: Record<string, string>[] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  if (lines.at(-1) === '') lines.pop()
  const header = splitLine(lines[0] ?? '')
  const rows = lines.slice(1).map((line) => {
    const fields = splitLine(line)
    return Object.fromEntries(header.map((name, i) => [name, fields[i] ?? '']))
  })
  return { header, rows }
}

function splitLine(line: string): string[] {
  const fields: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted && c === '"' && line[i + 1] === '"') {
      field += '"'
      i++
    } else if (c === '"') {
      quoted = !quoted
    } else if (c === ',' && !quoted) {
      fields.push(field)
      field = ''
    } else {
      field += c
    }
  }
  fields.push(field)
  return fields.map((f) => f.trim())
}
