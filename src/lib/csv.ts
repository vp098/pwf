/** Quotes a CSV cell and stops spreadsheets from running it as a formula. */
export const csvCell = (value: unknown): string => {
  let s = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}
