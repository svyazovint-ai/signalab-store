import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminField } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Користувач', plural: 'Користувачі' },
  admin: { useAsTitle: 'email', group: 'Налаштування', defaultColumns: ['email', 'name', 'roles'] },
  auth: true,
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: ({ req }) => (req.user ? true : false),
    update: ({ req, id }) =>
      Boolean(req.user && ((req.user as { roles?: string[] }).roles?.includes('admin') || req.user.id === id)),
  },
  fields: [
    { name: 'name', label: 'Імʼя', type: 'text' },
    {
      name: 'roles',
      label: 'Ролі',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      access: { update: isAdminField, create: isAdminField },
      options: [
        { label: 'Адміністратор', value: 'admin' },
        { label: 'Менеджер заявок', value: 'manager' },
        { label: 'Редактор контенту', value: 'editor' },
      ],
    },
  ],
}
