import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaStructure } from './structure';
import { schemaTypes } from './schemaTypes';

// Replace with your Sanity Project ID (from https://sanity.io/manage) before running `npm run dev`.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? '6orr4mxc';
const dataset = process.env.SANITY_STUDIO_DATASET ?? 'production';

export default defineConfig({
  name: 'chronique-watch-co',
  title: 'Chronique Watch Co. — Admin',
  projectId,
  dataset,
  plugins: [structureTool({ structure: schemaStructure }), visionTool()],
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev,
      {
        id: 'product-original',
        title: 'Original watch',
        schemaType: 'product',
        value: {
          _type: 'product',
          type: 'original',
          chronograph: false,
          condition: 'new',
          inStock: true,
          featured: false,
        },
      },
      {
        id: 'product-master-grade',
        title: 'Master Grade watch',
        schemaType: 'product',
        value: {
          _type: 'product',
          type: 'master-grade',
          chronograph: false,
          condition: 'new',
          inStock: true,
          featured: false,
        },
      },
    ],
  },
});
