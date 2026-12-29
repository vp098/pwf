import type { Access, FieldAccess } from 'payload'

export const isSuperAdmin = (user: unknown): boolean =>
  Boolean((user as { roles?: string[] } | null | undefined)?.roles?.includes('super-admin'))

export const superAdminOnly: Access = ({ req }) => isSuperAdmin(req.user)
export const superAdminField: FieldAccess = ({ req }) => isSuperAdmin(req.user)
/** Signed-in users. The multi-tenant plugin then narrows this to their own site. */
export const signedIn: Access = ({ req }) => Boolean(req.user)
