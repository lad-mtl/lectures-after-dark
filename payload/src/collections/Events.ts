import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '../access/content'

export const Events: CollectionConfig = {
  slug: 'events',
  labels: {
    singular: 'Event',
    plural: 'Events',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startsAt', 'locationLabel', 'updatedAt'],
    group: 'Content',
  },
  defaultSort: 'startsAt',
  fields: [
    { name: 'description', type: 'textarea' },
    { name: 'topic', type: 'text' },
    { name: 'recordingUrl', type: 'text' },
    { name: 'resourcesUrl', type: 'text' },
    { name: 'speakerIds', type: 'json', admin: { description: 'Array of public Payload speaker IDs (strings).' } },
    { name: 'speakerNames', type: 'json', admin: { description: 'Array of speaker display names.' } },
    { name: 'speakerRole', type: 'text', admin: { description: 'Shown under the speaker name, for example "Computational chemist".' } },
    {
      name: 'artworkUrl',
      type: 'text',
      label: 'Artwork URL',
      admin: { description: 'Public URL of the transparent collage cutout for this talk.' },
    },
    { name: 'gallery', type: 'json', admin: { description: 'Array of public image URLs.' } },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'startsAt',
      type: 'date',
      required: true,
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'locationLabel',
      type: 'text',
    },
    {
      name: 'priceLabel',
      type: 'text',
    },
    {
      name: 'imageUrl',
      type: 'text',
      label: 'Image URL',
    },
    {
      name: 'eventbriteUrl',
      type: 'text',
      label: 'Eventbrite URL',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
    },
  ],
}
