import { defineType, defineField } from 'sanity';

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  initialValue: () => ({
    _type: 'product',
    chronograph: false,
    condition: 'new',
    inStock: true,
    featured: false,
    // NOTE: `type` intentionally has NO default — owner must choose honestly.
  }),
  initialValueTemplates: [
    {
      templateId: 'product-original',
      title: 'Original watch',
      parameters: [{ name: 'type', type: 'string' }],
      schemaType: 'product',
      value: () => ({
        _type: 'product',
        type: 'original',
        chronograph: false,
        condition: 'new',
        inStock: true,
        featured: false,
      }),
    },
    {
      templateId: 'product-replica',
      title: 'Replica watch',
      parameters: [{ name: 'type', type: 'string' }],
      schemaType: 'product',
      value: () => ({
        _type: 'product',
        type: 'replica',
        chronograph: false,
        condition: 'new',
        inStock: true,
        featured: false,
      }),
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'type',
      price: 'price',
      media: 'images',
    },
    prepare({ title, subtitle, price, media }) {
      return {
        title,
        subtitle: `${subtitle === 'replica' ? 'REPLICA' : 'ORIGINAL'} · Rs. ${
          typeof price === 'number' ? price.toLocaleString('en-PK') : '?'
        }`,
        media: Array.isArray(media) ? media[0] : undefined,
      };
    },
  },
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'name', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'type',
      title: 'Product Type',
      description: 'Choose honestly. Replica products must be labelled Replica.',
      type: 'string',
      options: {
        list: [
          { title: 'Original', value: 'original' },
          { title: 'Replica', value: 'replica' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'brand',
      type: 'reference',
      to: [{ type: 'brand' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'gender',
      title: 'Gender',
      type: 'string',
      options: {
        list: [
          { title: "Men's", value: 'men' },
          { title: "Women's", value: 'women' },
          { title: 'Unisex', value: 'unisex' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'movement',
      type: 'string',
      options: {
        list: [
          { title: 'Automatic', value: 'automatic' },
          { title: 'Quartz', value: 'quartz' },
          { title: 'Manual', value: 'manual' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'chronograph',
      title: 'Chronograph',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'condition',
      type: 'string',
      options: {
        list: [
          { title: 'New', value: 'new' },
          { title: 'Pre-owned', value: 'pre-owned' },
        ],
      },
      initialValue: 'new',
    }),
    defineField({
      name: 'price',
      title: 'Price (PKR)',
      type: 'number',
      description: 'Integer, e.g. 4500 for Rs. 4,500',
      validation: (Rule) => Rule.required().integer().positive(),
    }),
    defineField({
      name: 'oldPrice',
      title: 'Old Price (for discount badge)',
      type: 'number',
      description: 'Optional. Must be greater than the price.',
      validation: (Rule) =>
        Rule.integer().positive().custom((value, context) => {
          if (value == null) return true;
          const price = context.parent?.price;
          if (typeof price === 'number' && value <= price) {
            return Rule.error({ message: 'Old price must be greater than the current price.', path: 'oldPrice' });
          }
          return true;
        }),
    }),
    defineField({
      name: 'images',
      title: 'Images (first = main photo)',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true }, fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          validation: (Rule) => Rule.required(),
        }),
      ] }],
      validation: (Rule) => Rule.required().min(1).max(8),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short Description',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.max(300),
    }),
    defineField({
      name: 'specs',
      title: 'Specifications',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          { name: 'label', type: 'string' },
          { name: 'value', type: 'string' },
        ],
      }],
    }),
    defineField({
      name: 'accessories',
      title: 'Accessories Included',
      description: 'e.g. Box, Papers, Warranty Card — one per line item',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'inStock',
      title: 'In Stock',
      type: 'boolean',
      initialValue: true,
      description: 'Turn OFF when sold. The page stays live but ordering is disabled.',
    }),
    defineField({
      name: 'featured',
      title: 'Featured / Best Seller',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'paymentNoteOverride',
      title: 'Payment Note Override',
      description: 'Optional per-product note shown at checkout instead of the global payment terms.',
      type: 'string',
    }),
    defineField({
      name: 'sortOrder',
      title: 'Sort Order',
      description: 'Lower numbers appear first. Leave blank for default ordering.',
      type: 'number',
    }),
  ],
});
