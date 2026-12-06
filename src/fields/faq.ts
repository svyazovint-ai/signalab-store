import type { Field } from 'payload'

/** FAQ-блок для читачів і GEO. Rich results для FAQ Google прибрав у 2026, розмітку не додаємо. */
export const faqField: Field = {
  name: 'faq',
  label: 'Часті питання',
  type: 'array',
  localized: true,
  labels: { singular: 'Питання', plural: 'Питання' },
  fields: [
    { name: 'question', label: 'Питання', type: 'text', required: true },
    { name: 'answer', label: 'Відповідь', type: 'textarea', required: true },
  ],
}
