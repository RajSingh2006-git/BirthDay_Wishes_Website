const DB_NAME = 'jyoti-birthday-scrapbook';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';

const CAPTIONS_KEY = 'jyoti_birthday_captions_v1';
const WISHES_KEY = 'jyoti_birthday_wishes_v1';
const EXTRA_SLOTS_KEY = 'jyoti_birthday_extra_slots_v1';

export interface WishItem {
  id: string;
  message: string;
  author: string;
  isCustom?: boolean;
}

export interface ExtraPhotoSlot {
  id: string;
  filename: string;
  caption: string;
  note: string;
  aspect: 'portrait' | 'landscape' | 'square';
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
          db.createObjectStore(STORE_PHOTOS);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveUploadedPhoto(id: string, dataUrl: string): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).put(dataUrl, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function getAllUploadedPhotos(): Promise<Record<string, string>> {
  const db = await openDatabase();
  if (!db) return {};
  return new Promise((resolve) => {
    const results: Record<string, string> = {};
    const tx = db.transaction(STORE_PHOTOS, 'readonly');
    const store = tx.objectStore(STORE_PHOTOS);
    const request = store.openCursor();
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
          results[cursor.key] = cursor.value;
        }
        cursor.continue();
      } else {
        resolve(results);
      }
    };
    request.onerror = () => resolve({});
  });
}

export async function removeUploadedPhoto(id: string): Promise<void> {
  const db = await openDatabase();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

/**
 * Downsizes large camera photos client-side while preserving crisp quality
 * so IndexedDB stays fast and smooth even with 15 family photos.
 */
export function compressImageFile(file: File, maxDimension = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        if (scale >= 1 && file.size < 1_500_000) {
          resolve(src);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function loadSavedCaptions(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CAPTIONS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function saveCaptions(captions: Record<string, string>): void {
  try {
    localStorage.setItem(CAPTIONS_KEY, JSON.stringify(captions));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function loadSavedExtraSlots(): ExtraPhotoSlot[] {
  try {
    const raw = localStorage.getItem(EXTRA_SLOTS_KEY);
    return raw ? (JSON.parse(raw) as ExtraPhotoSlot[]) : [];
  } catch {
    return [];
  }
}

export function saveExtraSlots(slots: ExtraPhotoSlot[]): void {
  try {
    localStorage.setItem(EXTRA_SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function loadSavedWishes(defaults: WishItem[]): WishItem[] {
  try {
    const raw = localStorage.getItem(WISHES_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as WishItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaults;
  } catch {
    return defaults;
  }
}

export function saveWishes(wishes: WishItem[]): void {
  try {
    localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
  } catch {
    // Ignore storage quota issues silently
  }
}
