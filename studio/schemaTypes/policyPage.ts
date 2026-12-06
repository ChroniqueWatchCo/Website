import { defineType, defineField } from 'sanity';

export const policyPage = defineType({
  name: 'policyPage',
  title: 'Policy Page',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      type: 'string',
      options: {
        list: [
          { title: 'General', value: 'general' },
          { title: 'Originals only', value: 'original' },
          { title: 'Master Grade only', value: 'master-grade' },
        ],
        layout: 'radio',
      },
      initialValue: 'general',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'array',
      validation: (Rule) => Rule.required().min(1),
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal text', value: 'normal' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' },
          ],
          lists: [
            { title: 'Bullet', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (Rule) => Rule.required(),
                  }),
                  defineField({ name: 'text', title: 'Link text', type: 'string' }),
                ],
              },
            ],
          },
        },
      ],
    }),
    defineField({
      name: 'sortOrder',
      type: 'number',
      description: 'Lower numbers appear first in policy lists.',
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'category' },
  },
});
