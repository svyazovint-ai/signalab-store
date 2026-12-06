const uah = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 })

export const formatPrice = (value?: number | null): string =>
  typeof value === 'number' ? `${uah.format(value)} ₴` : 'Ціну уточнюйте'

export const availabilityLabel = (a?: string | null, leadDays?: number | null): string => {
  if (a === 'in_stock') return 'Є на складі'
  if (a === 'on_order') return leadDays ? `Під замовлення, ${leadDays} дн.` : 'Під замовлення'
  return 'Немає в наявності'
}

export const schemaAvailability = (a?: string | null): string =>
  a === 'in_stock'
    ? 'https://schema.org/InStock'
    : a === 'on_order'
      ? 'https://schema.org/BackOrder'
      : 'https://schema.org/OutOfStock'
