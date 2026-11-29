import { defineType, defineField } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  // Singleton: hidden from "create new", enforced via Studio structure (singleInstance).
  initialValue: () => ({
    _type: 'siteSettings',
    storeName: 'Chronique Watch Co.',
    currencyLabel: 'Rs.',
    replicaDisclosure: 'Replica watch — not made or endorsed by the brand.',
  }),
  fields: [
    defineField({
      name: 'storeName',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'tagline', type: 'string' }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp Number',
      type: 'string',
      description: 'International format, e.g. 923XXXXXXXXX, no + or spaces',
      validation: (Rule) =>
        Rule.required().regex(/^\d{10,15}$/, {
          name: 'digits-only',
          invert: false,
          uriOnly: false,
        }),
    }),
    defineField({
      name: 'currencyLabel',
      type: 'string',
      initialValue: 'Rs.',
      description: 'Displayed before prices, e.g. Rs. or PKR',
    }),
    defineField({
      name: 'announcement',
      title: 'Announcement Bar Text',
      type: 'string',
    }),
    defineField({ name: 'heroHeadline', type: 'string' }),
    defineField({ name: 'heroSubline', type: 'string' }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image (desktop)',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', type: 'string' })],
    }),
    defineField({
      name: 'heroImageMobile',
      title: 'Hero Image (mobile, optional)',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', type: 'string' })],
    }),
    defineField({
      name: 'trustItems',
      title: 'Trust Items (3–5 short lines)',
      type: 'array',
      of: [{ type: 'string' }],
      validation: (Rule) => Rule.max(5),
    }),
    defineField({
      name: 'paymentTerms',
      title: 'Payment Terms (shown on product pages / checkout)',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'deliveryNote',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'replicaDisclosure',
      type: 'text',
      rows: 2,
      initialValue: 'Replica watch — not made or endorsed by the brand.',
    }),
    defineField({ name: 'contactPhone', type: 'string' }),
    defineField({ name: 'contactEmail', type: 'email' }),
    defineField({ name: 'address', type: 'text', rows: 2 }),
    defineField({ name: 'openingHours', type: 'string' }),
    defineField({ name: 'instagramUrl', type: 'url' }),
    defineField({ name: 'facebookUrl', type: 'url' }),
    defineField({ name: 'tiktokUrl', type: 'url' }),
    defineField({ name: 'youtubeUrl', type: 'url' }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title (default page title)',
      type: 'string',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'seoDescription',
      type: 'text',
      rows: 2,
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'ogImage',
      title: 'Default Social Share Image',
      type: 'image',
      fields: [defineField({ name: 'alt', type: 'string' })],
    }),
  ],
});
