import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access/content'

export const Speakers: CollectionConfig = {
  slug: 'speakers',
  labels: {
    singular: 'Speaker',
    plural: 'Speakers',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'topic', 'order', 'updatedAt'],
    group: 'Content',
  },
  defaultSort: 'order',
  fields: [
    { name: 'imageCredit', type: 'text' },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'sortSurname',
      label: 'Sort under',
      type: 'text',
      admin: {
        description: 'Leave blank to sort by the last word of the name. For a compound or family-first surname, enter it here (e.g. García Márquez). The displayed name stays the same.',
      },
    },
    {
      name: 'topic',
      type: 'text',
    },
    {
      name: 'bio',
      type: 'textarea',
    },
    {
      name: 'image',
      type: 'text',
      label: 'Image URL',
    },
    {
      name: 'twitter',
      type: 'text',
      label: 'Twitter URL',
    },
    {
      name: 'linkedin',
      type: 'text',
      label: 'LinkedIn URL',
    },
    {
      name: 'website',
      type: 'text',
      label: 'Website URL',
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      index: true,
    },
  ],
}
