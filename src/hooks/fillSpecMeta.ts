import type { CollectionBeforeChangeHook } from 'payload'

type SpecDef = { key: string; label?: string; unit?: string | null; type?: string | null }
type SpecRow = { key?: string; label?: string; unit?: string | null; valueText?: string | null; valueNumber?: number | null }

/**
 * Підтягує назву й одиницю характеристики зі схеми категорії
 * і переносить числове значення з тексту, якщо його не задано.
 */
export const fillSpecMeta: CollectionBeforeChangeHook = async ({ data, req }) => {
  const categoryId = typeof data.category === 'object' ? data.category?.id : data.category
  if (!categoryId || !Array.isArray(data.specs)) return data
  const category = await req.payload.findByID({ collection: 'categories', id: categoryId, depth: 0, req })
  const defs = new Map<string, SpecDef>(
    ((category?.specFields as SpecDef[] | undefined) ?? []).map((d) => [d.key, d]),
  )
  data.specs = (data.specs as SpecRow[]).map((row) => {
    const def = row.key ? defs.get(row.key) : undefined
    if (!def) return row
    const next = { ...row, label: row.label || def.label, unit: row.unit ?? def.unit }
    if (def.type === 'number' && (next.valueNumber === null || next.valueNumber === undefined) && next.valueText) {
      const n = Number(String(next.valueText).replace(',', '.').replace(/[^0-9.\-]/g, ''))
      if (Number.isFinite(n)) next.valueNumber = n
    }
    return next
  })
  return data
}
