import type { StructureResolver } from 'sanity/structure';

/**
 * Studio left menu (spec Section 10.3):
 * Products → Original, Products → Master Grade, All products, Brands,
 * Site settings (singleton), Policy pages.
 */
export const schemaStructure: StructureResolver = (S) =>
  S.list()
    .title('Chronique Watch Co.')
    .items([
      S.divider(),
      S.listItem()
        .id('products-original')
        .title('Products — Original')
        .child(
          S.documentTypeList('product')
            .title('Products — Original')
            .filter('type == "original"')
            .initialValueTemplates([S.initialValueTemplateItem('product-original')])
        ),
      S.listItem()
        .id('products-master-grade')
        .title('Products — Master Grade')
        .child(
          S.documentTypeList('product')
            .title('Products — Master Grade')
            .filter('type == "master-grade"')
            .initialValueTemplates([S.initialValueTemplateItem('product-master-grade')])
        ),
      S.documentTypeListItem('product').id('products-all').title('All Products'),
      S.divider(),
      S.documentTypeListItem('brand').title('Brands'),
      S.divider(),
      // Singleton: always shows the one existing doc; creates it if missing.
      S.listItem()
        .title('Site Settings')
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('site-settings')
            .title('Site Settings')
        ),
      S.divider(),
      S.listItem()
        .title('Policy Pages')
        .child(
          S.documentTypeList('policyPage')
            .title('Policy Pages')
            .defaultOrdering([{ field: 'sortOrder', direction: 'asc' }])
        ),
    ]);
