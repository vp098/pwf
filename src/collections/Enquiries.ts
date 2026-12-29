import type { CollectionConfig } from 'payload'
import { signedIn, superAdminOnly } from '../access'

export const ENQUIRY_STATUSES = ['new', 'contacted', 'qualified', 'closed'] as const

/** The built-in CRM: every enquiry from a published site lands here. */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'status', 'createdAt'] },
  access: { create: superAdminOnly, read: signedIn, update: signedIn, delete: signedIn },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', maxLength: 40 },
    { name: 'company', type: 'text', maxLength: 120 },
    { name: 'message', type: 'textarea', required: true, maxLength: 4000 },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', options: [...ENQUIRY_STATUSES] },
    { name: 'notes', type: 'textarea', maxLength: 4000 },
  ],
}
