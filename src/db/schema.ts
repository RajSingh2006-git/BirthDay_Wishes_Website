import {
  boolean,
  customType,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('viewer'), // 'owner' | 'manager' | 'viewer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const authorizedEmails = pgTable('authorized_emails', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  addedByUid: text('added_by_uid'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const memories = pgTable('memories', {
  id: text('id').primaryKey(),
  storageKey: text('storage_key').notNull().unique(),
  originalFilename: text('original_filename').notNull(),
  caption: text('caption').notNull().default(''),
  mimeType: text('mime_type').notNull(),
  fileSize: integer('file_size').notNull(),
  width: integer('width'),
  height: integer('height'),
  approved: boolean('approved').notNull().default(true),
  uploadedByUserId: integer('uploaded_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  uploadedByEmail: text('uploaded_by_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const memoryBlobs = pgTable('memory_blobs', {
  memoryId: text('memory_id')
    .primaryKey()
    .references(() => memories.id, { onDelete: 'cascade' }),
  data: bytea('data').notNull(),
});
