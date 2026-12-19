import crypto from 'node:crypto';
import { desc, eq, and } from 'drizzle-orm';
import { db } from './index.ts';
import { authorizedEmails, memories, memoryBlobs, users } from './schema.ts';

const INITIAL_OWNER_EMAIL = 'rajsing9576@gmail.com';

export type UserRole = 'owner' | 'manager' | 'viewer';

export interface MemoryRecordDTO {
  id: string;
  storageKey: string;
  originalFilename: string;
  caption: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  approved: boolean;
  uploadedByEmail: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

function getEnvAuthorizedEmails(): Set<string> {
  const raw = process.env['AUTHORIZED_MANAGER_EMAILS'] ?? '';
  const list = raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0);
  list.push(INITIAL_OWNER_EMAIL.toLowerCase());
  return new Set(list);
}

export async function syncUserAndCheckAccess(
  uid: string,
  email: string,
  displayName: string,
): Promise<{
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  canManage: boolean;
}> {
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const envManagers = getEnvAuthorizedEmails();
    const isOwnerEmail = normalizedEmail === INITIAL_OWNER_EMAIL.toLowerCase();

    let isAllowedManager = envManagers.has(normalizedEmail);
    if (!isAllowedManager && normalizedEmail) {
      const [match] = await db
        .select({ email: authorizedEmails.email })
        .from(authorizedEmails)
        .where(eq(authorizedEmails.email, normalizedEmail))
        .limit(1);
      if (match) {
        isAllowedManager = true;
      }
    }

    const desiredRole: UserRole = isOwnerEmail
      ? 'owner'
      : isAllowedManager
        ? 'manager'
        : 'viewer';

    // Ensure initial owner is always seeded inside authorized_emails
    if (isOwnerEmail) {
      await db
        .insert(authorizedEmails)
        .values({ email: normalizedEmail, addedByUid: uid })
        .onConflictDoNothing({ target: authorizedEmails.email });
    }

    const [user] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName.slice(0, 120),
        role: desiredRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName: displayName.slice(0, 120),
          role: desiredRole,
        },
      })
      .returning();

    const role = (user.role as UserRole) || 'viewer';
    return {
      id: user.id,
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role,
      canManage: role === 'owner' || role === 'manager',
    };
  } catch (error) {
    console.error('Database user sync failed:', error);
    throw new Error('Could not verify account access right now. Please try again.', {
      cause: error,
    });
  }
}

export async function listApprovedMemories(): Promise<MemoryRecordDTO[]> {
  try {
    const rows = await db
      .select({
        id: memories.id,
        storageKey: memories.storageKey,
        originalFilename: memories.originalFilename,
        caption: memories.caption,
        mimeType: memories.mimeType,
        fileSize: memories.fileSize,
        width: memories.width,
        height: memories.height,
        approved: memories.approved,
        uploadedByEmail: memories.uploadedByEmail,
        createdAt: memories.createdAt,
        updatedAt: memories.updatedAt,
      })
      .from(memories)
      .where(eq(memories.approved, true))
      .orderBy(desc(memories.createdAt));

    return rows.map((row) => ({
      id: row.id,
      storageKey: row.storageKey,
      originalFilename: row.originalFilename,
      caption: row.caption,
      mimeType: row.mimeType,
      fileSize: row.fileSize,
      width: row.width,
      height: row.height,
      approved: row.approved,
      uploadedByEmail: row.uploadedByEmail,
      imageUrl: `/api/memories/${encodeURIComponent(row.id)}/image`,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to list memories:', error);
    throw new Error('Could not load saved memories right now. Please try again.', {
      cause: error,
    });
  }
}

export async function getApprovedMemoryImage(id: string): Promise<{
  mimeType: string;
  data: Buffer;
  updatedAt: Date;
} | null> {
  try {
    const [row] = await db
      .select({
        mimeType: memories.mimeType,
        data: memoryBlobs.data,
        updatedAt: memories.updatedAt,
      })
      .from(memories)
      .innerJoin(memoryBlobs, eq(memories.id, memoryBlobs.memoryId))
      .where(and(eq(memories.id, id), eq(memories.approved, true)))
      .limit(1);

    if (!row) return null;
    const buffer = Buffer.isBuffer(row.data) ? row.data : Buffer.from(row.data);
    return {
      mimeType: row.mimeType,
      data: buffer,
      updatedAt: row.updatedAt,
    };
  } catch (error) {
    console.error('Failed to load memory image:', error);
    throw new Error('Could not retrieve image right now.', { cause: error });
  }
}

export async function createMemoryWithBlob(input: {
  originalFilename: string;
  caption: string;
  mimeType: string;
  extension: string;
  buffer: Buffer;
  width: number | null;
  height: number | null;
  uploadedByUserId: number;
  uploadedByEmail: string;
}): Promise<MemoryRecordDTO> {
  const id = crypto.randomUUID();
  const storageKey = `birthday-memories/${id}.${input.extension}`;
  const now = new Date();

  try {
    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(memories)
        .values({
          id,
          storageKey,
          originalFilename: input.originalFilename.slice(0, 180),
          caption: input.caption.slice(0, 400),
          mimeType: input.mimeType,
          fileSize: input.buffer.length,
          width: input.width,
          height: input.height,
          approved: true,
          uploadedByUserId: input.uploadedByUserId,
          uploadedByEmail: input.uploadedByEmail,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      await tx.insert(memoryBlobs).values({
        memoryId: id,
        data: input.buffer,
      });

      return row;
    });

    return {
      id: created.id,
      storageKey: created.storageKey,
      originalFilename: created.originalFilename,
      caption: created.caption,
      mimeType: created.mimeType,
      fileSize: created.fileSize,
      width: created.width,
      height: created.height,
      approved: created.approved,
      uploadedByEmail: created.uploadedByEmail,
      imageUrl: `/api/memories/${encodeURIComponent(created.id)}/image`,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to save memory:', error);
    throw new Error('Could not save this photograph right now. Please try again.', {
      cause: error,
    });
  }
}

export async function updateMemoryCaption(
  id: string,
  caption: string,
): Promise<MemoryRecordDTO | null> {
  try {
    const [updated] = await db
      .update(memories)
      .set({
        caption: caption.slice(0, 400),
        updatedAt: new Date(),
      })
      .where(eq(memories.id, id))
      .returning();

    if (!updated) return null;

    return {
      id: updated.id,
      storageKey: updated.storageKey,
      originalFilename: updated.originalFilename,
      caption: updated.caption,
      mimeType: updated.mimeType,
      fileSize: updated.fileSize,
      width: updated.width,
      height: updated.height,
      approved: updated.approved,
      uploadedByEmail: updated.uploadedByEmail,
      imageUrl: `/api/memories/${encodeURIComponent(updated.id)}/image`,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error('Failed to update memory caption:', error);
    throw new Error('Could not update the caption right now. Please try again.', {
      cause: error,
    });
  }
}

export async function deleteMemoryById(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(memories)
      .where(eq(memories.id, id))
      .returning({ id: memories.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete memory:', error);
    throw new Error('Could not delete this photograph right now. Please try again.', {
      cause: error,
    });
  }
}

export async function listAuthorizedEmails(): Promise<
  Array<{ email: string; createdAt: string; isOwner: boolean }>
> {
  try {
    const rows = await db
      .select({
        email: authorizedEmails.email,
        createdAt: authorizedEmails.createdAt,
      })
      .from(authorizedEmails)
      .orderBy(authorizedEmails.createdAt);

    const seen = new Set<string>();
    const combined: Array<{ email: string; createdAt: string; isOwner: boolean }> = [];

    for (const row of rows) {
      const lower = row.email.toLowerCase();
      seen.add(lower);
      combined.push({
        email: lower,
        createdAt: row.createdAt.toISOString(),
        isOwner: lower === INITIAL_OWNER_EMAIL.toLowerCase(),
      });
    }

    for (const envEmail of getEnvAuthorizedEmails()) {
      if (!seen.has(envEmail)) {
        combined.push({
          email: envEmail,
          createdAt: new Date(0).toISOString(),
          isOwner: envEmail === INITIAL_OWNER_EMAIL.toLowerCase(),
        });
      }
    }

    return combined;
  } catch (error) {
    console.error('Failed to list authorized emails:', error);
    throw new Error('Could not load authorized email list.', { cause: error });
  }
}

export async function addAuthorizedEmail(
  email: string,
  addedByUid: string,
): Promise<{ email: string; createdAt: string; isOwner: boolean }> {
  const normalized = email.trim().toLowerCase();
  try {
    const [row] = await db
      .insert(authorizedEmails)
      .values({ email: normalized, addedByUid })
      .onConflictDoUpdate({
        target: authorizedEmails.email,
        set: { addedByUid },
      })
      .returning();

    return {
      email: row.email,
      createdAt: row.createdAt.toISOString(),
      isOwner: row.email === INITIAL_OWNER_EMAIL.toLowerCase(),
    };
  } catch (error) {
    console.error('Failed to add authorized email:', error);
    throw new Error('Could not add that email right now. Please try again.', {
      cause: error,
    });
  }
}

export async function removeAuthorizedEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (normalized === INITIAL_OWNER_EMAIL.toLowerCase()) {
    return false;
  }
  try {
    const deleted = await db
      .delete(authorizedEmails)
      .where(eq(authorizedEmails.email, normalized))
      .returning({ email: authorizedEmails.email });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to remove authorized email:', error);
    throw new Error('Could not remove that email right now. Please try again.', {
      cause: error,
    });
  }
}
