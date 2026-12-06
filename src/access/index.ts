import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'manager' | 'editor'

const hasRole =
  (...roles: Role[]) =>
  (user: unknown): boolean => {
    const r = (user as { roles?: Role[] } | null)?.roles
    return Array.isArray(r) && r.some((x) => roles.includes(x))
  }

export const isAdmin: Access = ({ req }) => hasRole('admin')(req.user)
export const isAdminField: FieldAccess = ({ req }) => hasRole('admin')(req.user)
export const isStaff: Access = ({ req }) => Boolean(req.user)

/** Менеджер заявок: admin + manager. */
export const canHandleOrders: Access = ({ req }) => hasRole('admin', 'manager')(req.user)

/** Контент: admin + editor. */
export const canEditContent: Access = ({ req }) => hasRole('admin', 'editor')(req.user)

/** Опубліковане бачать усі, чернетки — тільки персонал. */
export const publishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true
