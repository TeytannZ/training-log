// The digits ٠١٢٣ for people who prefer them. Every word of the app passes here once, so no screen has to think about it.
export const arabicDigits = (text: string): string =>
  text.replace(/(\d)\.(?=\d)/g, '$1٫').replace(/(\d),(?=\d{3})/g, '$1٬').replace(/(\d)%/g, '$1٪').replace(/\d/g, (d) => String.fromCharCode(0x660 + Number(d)))

/** The same words, and also what their functions answer. Numbers and everything else stay as they are */
export const withArabicDigits = <T>(x: T): T => {
  const change = (y: unknown): unknown => {
    if (typeof y === 'string') return arabicDigits(y)
    if (typeof y === 'function') return (...all: unknown[]) => change((y as (...a: unknown[]) => unknown)(...all))
    if (Array.isArray(y)) return y.map(change)
    return y && typeof y === 'object' ? Object.fromEntries(Object.entries(y).map(([k, v]) => [k, change(v)])) : y
  }
  return change(x) as T
}
