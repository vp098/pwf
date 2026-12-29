export const FONTS = {
  system: { label: 'System default', stack: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' },
  inter: { label: 'Inter', stack: "'Inter Variable', system-ui, sans-serif" },
  'source-sans': { label: 'Source Sans', stack: "'Source Sans 3 Variable', system-ui, sans-serif" },
  montserrat: { label: 'Montserrat', stack: "'Montserrat Variable', system-ui, sans-serif" },
  poppins: { label: 'Poppins', stack: "'Poppins', system-ui, sans-serif" },
  lora: { label: 'Lora (serif)', stack: "'Lora Variable', Georgia, serif" },
  merriweather: { label: 'Merriweather (serif)', stack: "'Merriweather Variable', Georgia, serif" },
  custom: { label: 'My own font (upload)', stack: 'system-ui, sans-serif' },
} as const

export type FontKey = keyof typeof FONTS

export const isFontKey = (v: unknown): v is FontKey => typeof v === 'string' && v in FONTS

export const isHexColor = (v: unknown): v is string =>
  typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)

/** Black or white, whichever reads better on the given background. */
export const readableOn = (hex: string): string => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.179 ? '#000000' : '#ffffff'
}
