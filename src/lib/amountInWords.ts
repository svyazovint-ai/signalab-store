/** Сума прописом українською для рахунку: "Одна тисяча двісті гривень 50 копійок". */
const onesM = ['', 'один', 'два', 'три', 'чотири', "п'ять", 'шість', 'сім', 'вісім', "дев'ять"]
const onesF = ['', 'одна', 'дві', 'три', 'чотири', "п'ять", 'шість', 'сім', 'вісім', "дев'ять"]
const teens = ['десять', 'одинадцять', 'дванадцять', 'тринадцять', 'чотирнадцять', "п'ятнадцять", 'шістнадцять', 'сімнадцять', 'вісімнадцять', "дев'ятнадцять"]
const tens = ['', '', 'двадцять', 'тридцять', 'сорок', "п'ятдесят", 'шістдесят', 'сімдесят', 'вісімдесят', "дев'яносто"]
const hundreds = ['', 'сто', 'двісті', 'триста', 'чотириста', "п'ятсот", 'шістсот', 'сімсот', 'вісімсот', "дев'ятсот"]

const plural = (n: number, forms: [string, string, string]) => {
  const a = n % 100, b = n % 10
  if (a >= 11 && a <= 19) return forms[2]
  if (b === 1) return forms[0]
  if (b >= 2 && b <= 4) return forms[1]
  return forms[2]
}

const triad = (n: number, feminine: boolean): string[] => {
  const out: string[] = []
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10
  if (h) out.push(hundreds[h])
  if (t === 1) out.push(teens[o])
  else {
    if (t) out.push(tens[t])
    if (o) out.push((feminine ? onesF : onesM)[o])
  }
  return out
}

const scales: { forms: [string, string, string]; feminine: boolean }[] = [
  { forms: ['', '', ''], feminine: true }, // гривня — жіночий рід
  { forms: ['тисяча', 'тисячі', 'тисяч'], feminine: true },
  { forms: ['мільйон', 'мільйони', 'мільйонів'], feminine: false },
  { forms: ['мільярд', 'мільярди', 'мільярдів'], feminine: false },
]

export const amountInWords = (amount: number): string => {
  const rounded = Math.round(amount * 100)
  let uah = Math.floor(rounded / 100)
  const kop = rounded % 100
  const words: string[] = []
  if (uah === 0) words.push('нуль')
  for (let i = 0; uah > 0 && i < scales.length; i++) {
    const n = uah % 1000
    if (n) {
      const part = triad(n, scales[i].feminine)
      if (i > 0) part.push(plural(n, scales[i].forms))
      words.unshift(...part)
    }
    uah = Math.floor(uah / 1000)
  }
  const whole = Math.floor(rounded / 100)
  const text = `${words.join(' ')} ${plural(whole, ['гривня', 'гривні', 'гривень'])} ${String(kop).padStart(2, '0')} ${plural(kop, ['копійка', 'копійки', 'копійок'])}`
  return text.charAt(0).toUpperCase() + text.slice(1)
}
