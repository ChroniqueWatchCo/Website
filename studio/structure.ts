import { defineStructure } from 'sanity/structure';

/**
 * Studio left menu (spec Section 10.3):
 * Products → Original, Products → Replica, All products, Brands,
 * Site settings (singleton), Policy pages.
 */
export const schemaStructure = defineStructure((S) =>
  S.list()
    .title('Chronique Watch Co.')
    .items([
      S.divider(),
      S.documentTypeListItem('product')
        .id('products-original')
        .title('Products — Original')
        .filter('_type == "product" && type == "original"')
        .initialValueTemplates([
          S.document.initialValueTemplateItem('product-original'),
        ]),
      S.documentTypeListItem('product')
        .id('products-replica')
        .title('Products — Replica')
        .filter('_type == "product" && type == "replica"')
        .initialValueTemplates([
          S.document.initialValueTemplateItem('product-replica'),
        ]),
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
      S.documentTypeListItem('policyPage')
        .title('Policy Pages')
        .sort(S.sort({ field: 'sortOrder', direction: 'asc' })),
    ])
);
