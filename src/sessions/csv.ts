const splitLine = (line: string): string[] => {
  const fields: string[] = []
  let field = ''
  let quoted = false
  for (let index = 0; index < line.length; index++) {
    const char = line[index]
    if (quoted && char === '"' && line[index + 1] === '"') {
      field += '"'
      index++
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      fields.push(field)
      field = ''
    } else {
      field += char
    }
  }
  fields.push(field)
  return fields.map((value) => value.trim())
}

export const parseCsv = (text: string): { header: string[]; rows: (Record<string, string> | null)[] } => {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  if (lines.at(-1) === '') lines.pop()
  const header = splitLine(lines[0] ?? '')
  const rows = lines.slice(1).map((line) => {
    const fields = splitLine(line)
    if (fields.every((value) => value === '')) return null
    return Object.fromEntries(header.map((name, index) => [name, fields[index] ?? '']))
  })
  return { header, rows }
}
