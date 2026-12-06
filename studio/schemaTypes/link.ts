import { defineType, defineField } from 'sanity';

/** Link annotation used inside Portable Text (policy pages). */
export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({ name: 'href', title: 'URL', type: 'url', validation: (Rule) => Rule.required() }),
    defineField({ name: 'text', title: 'Link text', type: 'string' }),
  ],
});
