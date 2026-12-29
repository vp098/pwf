import type { CollectionConfig } from 'payload'
import { isSuperAdmin, superAdminField, superAdminOnly } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: { maxLoginAttempts: 8, lockTime: 10 * 60 * 1000 },
  admin: { useAsTitle: 'email' },
  access: {
    // The Payload admin panel is for the platform owner. Customers use /dashboard.
    admin: ({ req }) => isSuperAdmin(req.user),
    create: superAdminOnly,
    delete: superAdminOnly,
    read: ({ req }) => (isSuperAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) =>
      isSuperAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false,
  },
  hooks: {
    beforeChange: [
      // Payload's open "create first user" endpoint skips access control, so never
      // take roles or site membership from a request that is not trusted.
      ({ data, operation, req }) => {
        if (operation === 'create' && !req.context.trusted && !isSuperAdmin(req.user)) {
          data.roles = ['user']
          data.tenants = []
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['user'],
      options: ['super-admin', 'user'],
      access: { create: superAdminField, update: superAdminField },
    },
  ],
}
