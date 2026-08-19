import { buildConfig } from 'payload/config';
import { postgresAdapter } from '@payloadcms/db-postgres';
import path from 'path';
import Users from './collections/Users';
import Articles from './collections/Articles';
import Pages from './collections/Pages';
import Protocols from './collections/Protocols';

export default buildConfig({
  serverURL: process.env.CMS_URL ?? 'http://localhost:3001',
  admin: {
    user: Users.slug,
  },
  collections: [Users, Articles, Pages, Protocols],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI,
    },
  }),
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  cors: [process.env.WEB_URL ?? 'http://localhost:3000'],
});
