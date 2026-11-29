import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaStructure } from './structure';
import { schemaTypes } from './schemaTypes';

// Replace with your Sanity Project ID (from https://sanity.io/manage) before running `npm run dev`.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? 'REPLACE_WITH_YOUR_PROJECT_ID';
const dataset = process.env.SANITY_STUDIO_DATASET ?? 'production';

export default defineConfig({
  name: 'chronique-watch-co',
  title: 'Chronique Watch Co. — Admin',
  projectId,
  dataset,
  plugins: [structureTool({ structure: schemaStructure }), visionTool()],
  schema: { types: schemaTypes },
});
