import type { Field, FieldHook } from 'payload'

const map: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i',
  ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
  ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e',
  ё: 'e', ъ: '', "'": '', 'ʼ': '', '’': '',
}

// На початку слова КМУ-2010 пише є→ye, ї→yi, й→y, ю→yu, я→ya.
const initial: Record<string, string> = { є: 'ye', ї: 'yi', й: 'y', ю: 'yu', я: 'ya' }

/** Транслітерація за КМУ-2010 і нормалізація в URL-slug. */
export const slugify = (input: string): string =>
  input
    .toLowerCase()
    .split('')
    .map((ch, i, arr) => {
      const wordStart = i === 0 || !/[a-zа-яіїєґ0-9'ʼ’]/i.test(arr[i - 1])
      if (wordStart && ch in initial) return initial[ch]
      return ch in map ? map[ch] : ch
    })
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const source = data?.[fallbackField] ?? originalDoc?.[fallbackField]
    return typeof source === 'string' ? slugify(source) : value
  }

export const slugField = (fallbackField = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  label: 'URL (slug)',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: 'Заповнюється автоматично з назви. Після публікації не змінюйте без редиректу.',
  },
  hooks: { beforeValidate: [formatSlug(fallbackField)] },
})
