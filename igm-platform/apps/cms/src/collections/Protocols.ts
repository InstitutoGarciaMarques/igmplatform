import { CollectionConfig } from 'payload/types';

const Protocols: CollectionConfig = {
  slug: 'protocols',
  admin: { useAsTitle: 'title' },
  access: { read: () => true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true },
    { name: 'description', type: 'textarea' },
    { name: 'isFree', type: 'checkbox', defaultValue: true },
    { name: 'category', type: 'text' },
    { name: 'pdfFile', type: 'upload', relationTo: 'media' },
  ],
};

export default Protocols;
