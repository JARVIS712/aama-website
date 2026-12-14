import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Services } from './collections/Services'
import { Setups } from './collections/Setups'
import { Platforms } from './collections/Platforms'
import { Enquiries } from './collections/Enquiries'
import { GuideDownloads } from './collections/GuideDownloads'
import { Posts } from './collections/Posts'
import { Authors } from './collections/Authors'
import { Categories } from './collections/Categories'
import { SiteSettings } from './globals/SiteSettings'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Leave unset to serve on any address (the Roar URL, cms.aads.lk and the old cms.aads.aama.lk all work).
const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || undefined

// Sites allowed to call the API from the browser (the admin itself, the AADS contact form).
const allowedOrigins = [
  serverURL,
  'https://cms.aads.lk',
  'https://aads.lk',
  'https://www.aads.lk',
  // Old addresses, kept while they redirect to aads.lk.
  'https://cms.aads.aama.lk',
  'https://aads.aama.lk',
  ...(process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()),
].filter((o): o is string => Boolean(o))

// Email over SMTP (Zoho Mail, Google Workspace, Resend, ...). Off until SMTP_HOST is set:
// Payload then writes emails to the log instead of sending them.
const smtpPort = Number(process.env.SMTP_PORT || 465)
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.SMTP_FROM || process.env.SMTP_USER || '',
      defaultFromName: process.env.SMTP_FROM_NAME || 'AADS',
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        connectionTimeout: 10_000,
      },
    })
  : undefined

// Roar AI gives the app an S3-compatible bucket (add_app_storage) and these variables.
const useS3 = Boolean(process.env.S3_BUCKET)

export default buildConfig({
  serverURL,
  cors: allowedOrigins,
  csrf: allowedOrigins,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' | AADS CMS' },
    importMap: { baseDir: path.resolve(dirname) },
    livePreview: {
      collections: ['posts'],
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [Posts, Categories, Authors, Services, Setups, Platforms, Media, Enquiries, GuideDownloads, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  email,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Schema changes ship as migrations (src/migrations) and run when the server starts.
    push: false,
    prodMigrations: migrations,
  }),
  sharp,
  // Needed for scheduled publishing: runs due jobs every minute inside the server.
  jobs: {
    autoRun: [{ cron: '* * * * *', queue: 'default' }],
    shouldAutoRun: () => process.env.NODE_ENV === 'production' || process.env.PAYLOAD_JOBS === '1',
  },
  plugins: [
    s3Storage({
      enabled: useS3,
      // Add the plugin's columns even when S3 is off, so local and production share one schema.
      alwaysInsertFields: true,
      collections: {
        // Roar buckets are private: downloads redirect to a short-lived signed URL.
        media: { signedDownloads: { shouldUseSignedURL: () => true } },
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
