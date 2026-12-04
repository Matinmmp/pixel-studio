const asHex = (value: number) => Math.round(value).toString(16).padStart(2, '0')

export function suggestSwatchColor(existing: string[]): string {
  const used = new Set(existing.map(color => color.toLowerCase()))
  const last = existing.at(-1) ?? '#8892a8'
  const digits = last.slice(1, 7)
  const expanded = digits.length === 3 ? [...digits].map(value => value + value).join('') : digits.padEnd(6, '0')
  const rgb = [0, 1, 2].map(channel => parseInt(expanded.slice(channel * 2, channel * 2 + 2), 16))
  const candidates = [0.2, 0.4, 0.6, 0.8, -0.2, -0.4, -0.6, -0.8].map(amount =>
    `#${rgb.map(value => asHex(value + (amount > 0 ? 255 - value : -value) * Math.abs(amount))).join('')}`)
  const distinct = candidates.find(color => !used.has(color))
  if (distinct) return distinct
  for (let value = 0; value <= 255; value++) {
    const gray = `#${asHex(value).repeat(3)}`
    if (!used.has(gray)) return gray
  }
  return '#8892a8'
}
