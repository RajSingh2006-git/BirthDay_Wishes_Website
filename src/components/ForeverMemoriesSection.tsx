import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  WifiOff,
  X,
  AlertCircle,
  CheckCircle2,
  Maximize2,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per photograph
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

interface CloudMemory {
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

interface AccountAccess {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'manager' | 'viewer';
  canManage: boolean;
}

interface AuthorizedEmailEntry {
  email: string;
  createdAt: string;
  isOwner: boolean;
}

interface QueuedPhoto {
  localId: string;
  file: File;
  previewUrl: string;
  caption: string;
  width: number | null;
  height: number | null;
  status: 'ready' | 'uploading' | 'done' | 'error';
  progress: number;
  error?: string;
}

interface ForeverMemoriesSectionProps {
  heading: string;
  hindiSubtitle: string;
  uploadButtonLabel: string;
}

function formatUploadDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readImageDimensions(
  previewUrl: string,
): Promise<{ width: number | null; height: number | null }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || null, height: img.naturalHeight || null });
    };
    img.onerror = () => resolve({ width: null, height: null });
    img.src = previewUrl;
  });
}

function uploadPhotoWithProgress(
  token: string,
  item: QueuedPhoto,
  onProgress: (pct: number) => void,
): Promise<CloudMemory> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/memories');
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.timeout = 90_000;

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    xhr.onload = () => {
      let payload: { memory?: CloudMemory; error?: string } = {};
      try {
        payload = JSON.parse(xhr.responseText || '{}');
      } catch {
        // Fallback error below
      }
      if (xhr.status >= 200 && xhr.status < 300 && payload.memory) {
        onProgress(100);
        resolve(payload.memory);
      } else {
        reject(
          new Error(
            payload.error ||
              'Upload failed. Please check your connection and try again.',
          ),
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          'Internet connection interrupted while uploading. Please try again.',
        ),
      );
    };

    xhr.ontimeout = () => {
      reject(new Error('Upload timed out. Please try again on a steady connection.'));
    };

    const formData = new FormData();
    formData.append('file', item.file);
    formData.append('caption', item.caption.trim());
    if (item.width) formData.append('width', String(item.width));
    if (item.height) formData.append('height', String(item.height));
    xhr.send(formData);
  });
}

export const ForeverMemoriesSection: React.FC<ForeverMemoriesSectionProps> = ({
  heading,
  hindiSubtitle,
  uploadButtonLabel,
}) => {
  const [memories, setMemories] = useState<CloudMemory[]>([]);
  const [loadingMemories, setLoadingMemories] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [account, setAccount] = useState<AccountAccess | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);

  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [showAccessPanel, setShowAccessPanel] = useState(false);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  const [queue, setQueue] = useState<QueuedPhoto[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const [authorizedList, setAuthorizedList] = useState<AuthorizedEmailEntry[]>([]);
  const [newAuthEmail, setNewAuthEmail] = useState('');
  const [accessBusy, setAccessBusy] = useState(false);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingCaption, setSavingCaption] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CloudMemory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const queueRef = useRef<QueuedPhoto[]>([]);
  queueRef.current = queue;

  // Cleanup preview object URLs on unmount
  useEffect(() => {
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  // Track online / offline connectivity
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const fetchMemories = useCallback(async () => {
    setLoadingMemories(true);
    setLoadError(null);
    if (!navigator.onLine) {
      setLoadError(
        'You appear to be offline. Please check your internet connection to view saved memories.',
      );
      setLoadingMemories(false);
      return;
    }
    try {
      const res = await fetch('/api/memories', { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as {
        memories?: CloudMemory[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not load saved memories right now.');
      }
      setMemories(Array.isArray(data.memories) ? data.memories : []);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Unable to reach the server. Please check your connection and try again.',
      );
    } finally {
      setLoadingMemories(false);
    }
  }, []);

  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  // Monitor Firebase Auth session and sync role from server
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAccount(null);
        setShowAccessPanel(false);
        setAuthLoading(false);
        return;
      }
      try {
        const res = await authFetch('/api/memories/me');
        const data = (await res.json().catch(() => ({}))) as {
          user?: AccountAccess;
          error?: string;
        };
        if (res.ok && data.user) {
          setAccount(data.user);
        } else {
          setAccount(null);
        }
      } catch {
        setAccount(null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const fetchAuthorizedEmails = useCallback(async () => {
    try {
      const res = await authFetch('/api/memories/authorized-emails');
      const data = (await res.json().catch(() => ({}))) as {
        emails?: AuthorizedEmailEntry[];
      };
      if (res.ok && Array.isArray(data.emails)) {
        setAuthorizedList(data.emails);
      }
    } catch {
      // Quietly ignore
    }
  }, []);

  useEffect(() => {
    if (account?.canManage && showAccessPanel) {
      fetchAuthorizedEmails();
    }
  }, [account?.canManage, showAccessPanel, fetchAuthorizedEmails]);

  const handleSignIn = async () => {
    if (!navigator.onLine) {
      setFeedback({
        type: 'error',
        text: 'No internet connection. Please reconnect and try signing in again.',
      });
      return;
    }
    setSigningIn(true);
    setFeedback(null);
    try {
      await signInWithGoogle();
      setShowSignInPrompt(false);
      setShowUploadPanel(true);
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setFeedback({
          type: 'error',
          text: 'Could not complete sign-in. Please allow pop-ups and try again.',
        });
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setShowUploadPanel(false);
    setShowAccessPanel(false);
    setFeedback({ type: 'info', text: 'You have signed out safely.' });
  };

  const handleUploadButtonClick = () => {
    setFeedback(null);
    if (!firebaseUser) {
      setShowSignInPrompt(true);
      return;
    }
    if (!account?.canManage) {
      setShowUploadPanel(true);
      return;
    }
    setShowUploadPanel(true);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (fileList.length === 0) return;

    const errors: string[] = [];
    const additions: QueuedPhoto[] = [];

    for (const file of fileList) {
      const typeOk =
        ALLOWED_MIME_TYPES.has(file.type.toLowerCase()) ||
        ALLOWED_EXTENSIONS.test(file.name);
      if (!typeOk) {
        errors.push(`"${file.name}" is not a supported format (use JPG, JPEG, PNG, or WEBP).`);
        continue;
      }
      if (file.size === 0) {
        errors.push(`"${file.name}" appears to be empty.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.push(
          `"${file.name}" is ${formatFileSize(file.size)}, which exceeds the 10 MB limit.`,
        );
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      const dims = await readImageDimensions(previewUrl);
      additions.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        caption: '',
        width: dims.width,
        height: dims.height,
        status: 'ready',
        progress: 0,
      });
    }

    if (additions.length > 0) {
      setQueue((prev) => [...prev, ...additions]);
    }
    if (errors.length > 0) {
      setFeedback({ type: 'error', text: errors.join(' ') });
    } else if (additions.length > 0) {
      setFeedback(null);
    }
  };

  const removeQueueItem = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((item) => item.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.localId !== localId);
    });
  };

  const handleUploadAll = async () => {
    if (!firebaseUser || !account?.canManage) return;
    if (!navigator.onLine) {
      setFeedback({
        type: 'error',
        text: 'No internet connection detected. Please reconnect before uploading your photographs.',
      });
      return;
    }

    const pending = queue.filter((item) => item.status === 'ready' || item.status === 'error');
    if (pending.length === 0) return;

    setUploadingBatch(true);
    setFeedback(null);

    let successCount = 0;
    let failCount = 0;
    let token = '';

    try {
      token = await firebaseUser.getIdToken();
    } catch {
      setFeedback({
        type: 'error',
        text: 'Your sign-in session could not be verified. Please sign out and sign in again.',
      });
      setUploadingBatch(false);
      return;
    }

    for (const item of pending) {
      setQueue((prev) =>
        prev.map((entry) =>
          entry.localId === item.localId
            ? { ...entry, status: 'uploading', progress: 4, error: undefined }
            : entry,
        ),
      );
      try {
        const saved = await uploadPhotoWithProgress(token, item, (pct) => {
          setQueue((prev) =>
            prev.map((entry) =>
              entry.localId === item.localId ? { ...entry, progress: pct } : entry,
            ),
          );
        });
        setMemories((prev) => [saved, ...prev]);
        setQueue((prev) =>
          prev.map((entry) =>
            entry.localId === item.localId
              ? { ...entry, status: 'done', progress: 100 }
              : entry,
          ),
        );
        successCount += 1;
      } catch (error) {
        failCount += 1;
        setQueue((prev) =>
          prev.map((entry) =>
            entry.localId === item.localId
              ? {
                  ...entry,
                  status: 'error',
                  progress: 0,
                  error:
                    error instanceof Error
                      ? error.message
                      : 'Upload failed. Please try again.',
                }
              : entry,
          ),
        );
      }
    }

    setUploadingBatch(false);

    if (successCount > 0 && failCount === 0) {
      setFeedback({
        type: 'success',
        text:
          successCount === 1
            ? 'Your photograph has been saved permanently! ❤️'
            : `${successCount} photographs have been saved permanently! ❤️`,
      });
      // Clean finished items gently after brief moment
      setTimeout(() => {
        setQueue((prev) => {
          prev.forEach((item) => {
            if (item.status === 'done') URL.revokeObjectURL(item.previewUrl);
          });
          return prev.filter((item) => item.status !== 'done');
        });
      }, 1800);
    } else if (successCount > 0 && failCount > 0) {
      setFeedback({
        type: 'info',
        text: `${successCount} uploaded successfully, and ${failCount} could not be uploaded. You can retry the failed items below.`,
      });
    } else if (failCount > 0) {
      setFeedback({
        type: 'error',
        text: 'Could not upload the selected photographs. Please check the error notes below and try again.',
      });
    }
  };

  const handleSaveCaption = async (id: string) => {
    if (!account?.canManage) return;
    setSavingCaption(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/memories/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ caption: editDraft.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        memory?: CloudMemory;
        error?: string;
      };
      if (!res.ok || !data.memory) {
        throw new Error(data.error || 'Could not update caption.');
      }
      setMemories((prev) =>
        prev.map((m) => (m.id === id ? data.memory! : m)),
      );
      setEditingId(null);
      setFeedback({ type: 'success', text: 'Caption updated.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Could not save caption right now. Please try again.',
      });
    } finally {
      setSavingCaption(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !account?.canManage) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await authFetch(
        `/api/memories/${encodeURIComponent(deleteTarget.id)}`,
        { method: 'DELETE' },
      );
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not delete photograph.');
      }
      setMemories((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (lightboxIndex !== null) {
        setLightboxIndex(null);
      }
      setDeleteTarget(null);
      setFeedback({ type: 'success', text: 'Photograph removed from the gallery.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Could not delete photograph right now. Please try again.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleAddAuthorizedEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthEmail.trim()) return;
    setAccessBusy(true);
    setFeedback(null);
    try {
      const res = await authFetch('/api/memories/authorized-emails', {
        method: 'POST',
        body: JSON.stringify({ email: newAuthEmail.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        entry?: AuthorizedEmailEntry;
        error?: string;
      };
      if (!res.ok || !data.entry) {
        throw new Error(data.error || 'Could not add that email.');
      }
      setNewAuthEmail('');
      await fetchAuthorizedEmails();
      setFeedback({
        type: 'success',
        text: `${data.entry.email} can now upload and manage memories.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Could not update access.',
      });
    } finally {
      setAccessBusy(false);
    }
  };

  const handleRemoveAuthorizedEmail = async (email: string) => {
    setAccessBusy(true);
    try {
      const res = await authFetch(
        `/api/memories/authorized-emails/${encodeURIComponent(email)}`,
        { method: 'DELETE' },
      );
      if (res.ok) {
        await fetchAuthorizedEmails();
      }
    } finally {
      setAccessBusy(false);
    }
  };

  const activeLightboxPhoto =
    lightboxIndex !== null ? memories[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (!activeLightboxPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (editingId && e.key !== 'Escape') return;
      if (e.key === 'Escape') {
        if (editingId) setEditingId(null);
        else setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + memories.length) % memories.length,
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % memories.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeLightboxPhoto, editingId, memories.length]);

  const readyCount = queue.filter(
    (q) => q.status === 'ready' || q.status === 'error',
  ).length;

  return (
    <section
      id="forever-memories"
      className="relative border-t border-[#C8A96A]/25 px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
            {hindiSubtitle}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(2.1rem,4.2vw,3.35rem)] font-medium tracking-[-0.015em] text-[#51423F]">
            {heading}
          </h2>
          <div className="editorial-divider mt-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rotate-45 border border-[#C8A96A]" />
          </div>
        </motion.div>

        {/* Primary Action Bar */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleUploadButtonClick}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#C8A96A] bg-[#51423F] px-7 py-3.5 text-sm font-medium tracking-wide text-[#FFFDF8] shadow-[0_14px_30px_-14px_rgba(81,66,63,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#614F4B] whitespace-nowrap shrink-0"
          >
            <Camera className="h-4 w-4 text-[#E5D4B1]" strokeWidth={1.75} />
            <span>{uploadButtonLabel}</span>
          </button>

          {!authLoading && firebaseUser && account?.canManage && (
            <button
              type="button"
              onClick={() => setShowAccessPanel((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C8A96A]/60 bg-[#FFFBF4] px-5 py-3 text-xs font-medium text-[#51423F] transition-colors hover:border-[#C98F9B] hover:bg-[#F9EBEE] whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-4 w-4 text-[#A66A77]" strokeWidth={1.75} />
              <span>Manage Access</span>
            </button>
          )}

          {!authLoading && firebaseUser && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium text-[#76645F] transition-colors hover:text-[#51423F] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>

        {/* Quiet signed-in note */}
        {!authLoading && firebaseUser && (
          <p className="mt-3 text-center text-xs text-[#76645F]">
            Signed in as {firebaseUser.email}
            {account?.canManage ? ' · Authorized to upload & manage' : ' · Viewing access'}
          </p>
        )}

        {/* Offline Banner */}
        {!isOnline && (
          <div
            role="status"
            className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-2xl border border-[#C98F9B]/55 bg-[#F9EBEE] px-4 py-3 text-xs text-[#51423F]"
          >
            <WifiOff className="h-4 w-4 shrink-0 text-[#A66A77]" />
            <span>You are currently offline. Uploads will resume when your internet returns.</span>
          </div>
        )}

        {/* Feedback Banner */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mx-auto mt-6 flex max-w-2xl items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
                feedback.type === 'success'
                  ? 'border-[#A7AD91]/60 bg-[#F4F6EF] text-[#3F4531]'
                  : feedback.type === 'error'
                    ? 'border-[#C98F9B]/80 bg-[#FBECEF] text-[#6B3743]'
                    : 'border-[#C8A96A]/55 bg-[#FFFBF4] text-[#51423F]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6E7659]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A66A77]" />
                )}
                <span>{feedback.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Dismiss message"
                className="shrink-0 cursor-pointer text-[#76645F] hover:text-[#51423F]"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Access Management Panel (Authorized managers only) */}
        <AnimatePresence>
          {showAccessPanel && account?.canManage && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="paper-surface photo-mat-shadow mx-auto mt-8 max-w-xl rounded-[22px] border border-[#C8A96A]/45 p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-[#51423F]">
                    Family Upload Access
                  </h3>
                  <p className="text-xs text-[#76645F]">
                    Add Jyoti Aunty’s or family members’ Google email addresses so they can upload and manage photos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAccessPanel(false)}
                  aria-label="Close access panel"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#76645F] hover:bg-[#F4DDE2]/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddAuthorizedEmail} className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  required
                  value={newAuthEmail}
                  onChange={(e) => setNewAuthEmail(e.target.value)}
                  placeholder="family-member@gmail.com"
                  className="flex-1 rounded-full border border-[#C8A96A]/60 bg-[#FFFDF8] px-4 py-2 text-sm text-[#51423F] placeholder:text-[#9A8882] focus:border-[#A66A77] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={accessBusy}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#51423F] px-5 py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#614F4B] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Allow Upload</span>
                </button>
              </form>

              <ul className="mt-4 divide-y divide-[#C8A96A]/25">
                {authorizedList.map((entry) => (
                  <li
                    key={entry.email}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <span className="truncate text-[#51423F]">
                      {entry.email}
                      {entry.isOwner && (
                        <span className="ml-2 text-xs text-[#A66A77]">(Organizer)</span>
                      )}
                    </span>
                    {!entry.isOwner && (
                      <button
                        type="button"
                        disabled={accessBusy}
                        onClick={() => handleRemoveAuthorizedEmail(entry.email)}
                        className="cursor-pointer text-xs text-[#76645F] hover:text-[#A66A77]"
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Drawer */}
        <AnimatePresence>
          {showUploadPanel && firebaseUser && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="paper-surface photo-mat-shadow mx-auto mt-8 max-w-3xl rounded-[24px] border border-[#C8A96A]/50 p-6 sm:p-8"
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-[#51423F] sm:text-3xl">
                    Add Photographs to the Album
                  </h3>
                  <p className="mt-1 text-xs text-[#76645F]">
                    Select JPG, JPEG, PNG, or WEBP photographs · Up to 10 MB each · Saved permanently across all devices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUploadPanel(false)}
                  aria-label="Close upload panel"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#76645F] hover:bg-[#F4DDE2]/60 hover:text-[#51423F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!account?.canManage ? (
                <div className="rounded-2xl border border-[#C98F9B]/55 bg-[#FBF4F6] p-6 text-center">
                  <p className="font-serif text-xl text-[#51423F]">
                    Viewing Access Only
                  </p>
                  <p className="mt-2 text-sm text-[#76645F]">
                    Your account ({firebaseUser.email}) can enjoy all shared photographs. To upload or manage memories, please ask the family organizer to grant upload access to your email.
                  </p>
                </div>
              ) : (
                <>
                  {/* File picker dropzone */}
                  <button
                    type="button"
                    disabled={uploadingBatch}
                    onClick={() => fileInputRef.current?.click()}
                    className="group flex w-full cursor-pointer flex-col items-center justify-center rounded-[18px] border border-dashed border-[#C98F9B]/75 bg-[#FFFDF8] px-6 py-10 text-center transition-colors hover:border-[#A66A77] hover:bg-[#FBF3F5] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F4DDE2]/75 text-[#A66A77] transition-transform duration-200 group-hover:scale-105">
                      <ImagePlus className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="font-serif text-xl text-[#51423F]">
                      Choose Photographs From Your Phone or Computer
                    </span>
                    <span className="mt-1 text-xs text-[#76645F]">
                      You can select multiple photos at once (JPG, PNG, WEBP · Max 10 MB each)
                    </span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handleFilesSelected}
                    className="sr-only"
                    aria-label="Select multiple photographs to upload"
                  />

                  {/* Preview Queue */}
                  {queue.length > 0 && (
                    <div className="mt-6 space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {queue.map((item) => (
                          <div
                            key={item.localId}
                            className="flex gap-3 rounded-2xl border border-[#C8A96A]/35 bg-[#FFFDF8] p-3"
                          >
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FAF2E8]">
                              <img
                                src={item.previewUrl}
                                alt={item.file.name}
                                className="h-full w-full object-cover"
                              />
                              {item.status === 'done' && (
                                <span className="absolute inset-0 flex items-center justify-center bg-[#51423F]/45 text-[#FFFDF8]">
                                  <Check className="h-5 w-5" />
                                </span>
                              )}
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <p className="truncate text-xs font-medium text-[#51423F]">
                                  {item.file.name}
                                </p>
                                {item.status !== 'uploading' && (
                                  <button
                                    type="button"
                                    onClick={() => removeQueueItem(item.localId)}
                                    aria-label={`Remove ${item.file.name}`}
                                    className="shrink-0 cursor-pointer text-[#76645F] hover:text-[#A66A77]"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>

                              <p className="text-[11px] text-[#76645F] tabular-nums">
                                {formatFileSize(item.file.size)}
                              </p>

                              {item.status === 'uploading' ? (
                                <div className="mt-2">
                                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4DDE2]">
                                    <div
                                      className="h-full rounded-full bg-[#A66A77] transition-all duration-150"
                                      style={{ width: `${item.progress}%` }}
                                    />
                                  </div>
                                  <p className="mt-1 text-[11px] text-[#76645F] tabular-nums">
                                    Saving… {item.progress}%
                                  </p>
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  value={item.caption}
                                  disabled={item.status === 'done'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setQueue((prev) =>
                                      prev.map((entry) =>
                                        entry.localId === item.localId
                                          ? { ...entry, caption: val }
                                          : entry,
                                      ),
                                    );
                                  }}
                                  placeholder="Optional caption..."
                                  className="mt-1.5 w-full rounded-full border border-[#C8A96A]/45 bg-[#FFFBF4] px-3 py-1 text-xs text-[#51423F] placeholder:text-[#9A8882] focus:border-[#A66A77] focus:outline-none disabled:opacity-60"
                                />
                              )}

                              {item.error && (
                                <p className="mt-1 text-[11px] text-[#8E3F50]">
                                  {item.error}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          disabled={uploadingBatch}
                          onClick={() => {
                            queue.forEach((q) => URL.revokeObjectURL(q.previewUrl));
                            setQueue([]);
                          }}
                          className="cursor-pointer rounded-full px-4 py-2 text-xs font-medium text-[#76645F] hover:text-[#51423F] disabled:opacity-50"
                        >
                          Clear List
                        </button>
                        <button
                          type="button"
                          disabled={uploadingBatch || readyCount === 0}
                          onClick={handleUploadAll}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C8A96A] bg-[#51423F] px-6 py-2.5 text-xs font-medium text-[#FFFDF8] transition-colors hover:bg-[#614F4B] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {uploadingBatch ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Uploading Memories…</span>
                            </>
                          ) : (
                            <>
                              <Upload className="h-3.5 w-3.5" />
                              <span>
                                Save {readyCount} {readyCount === 1 ? 'Photograph' : 'Photographs'}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Gallery Content */}
        <div className="mt-12 sm:mt-16">
          {loadingMemories ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#C98F9B]" />
              <p className="mt-3 font-serif text-lg italic text-[#76645F]">
                Loading saved memories…
              </p>
            </div>
          ) : loadError ? (
            <div className="paper-surface mx-auto max-w-lg rounded-[22px] border border-[#C98F9B]/55 p-8 text-center">
              <AlertCircle className="mx-auto h-6 w-6 text-[#A66A77]" />
              <p className="mt-3 text-sm text-[#51423F]">{loadError}</p>
              <button
                type="button"
                onClick={fetchMemories}
                className="mt-4 cursor-pointer rounded-full border border-[#C8A96A] bg-[#FFFDF8] px-5 py-2 text-xs font-medium text-[#51423F] hover:bg-[#F9EBEE]"
              >
                Try Again
              </button>
            </div>
          ) : memories.length === 0 ? (
            <div className="paper-surface mx-auto max-w-xl rounded-[24px] border border-dashed border-[#C8A96A]/55 px-6 py-14 text-center">
              <p className="font-hand text-3xl text-[#A66A77]">
                Pehli yaad yahin se shuru hoti hai
              </p>
              <p className="mt-2 font-serif text-2xl text-[#51423F]">
                No uploaded photographs yet
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#76645F]">
                When Jyoti Aunty or family members upload photographs, they are saved permanently and appear here on every phone and computer.
              </p>
            </div>
          ) : (
            <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3 lg:gap-7 lg:space-y-7">
              {memories.map((memory, idx) => (
                <motion.figure
                  key={memory.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="photo-mat-shadow group break-inside-avoid overflow-hidden rounded-[22px] border border-[#C8A96A]/35 bg-[#FFFBF4] p-3 sm:p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setLightboxIndex(idx);
                    }}
                    aria-label={
                      memory.caption
                        ? `Open photograph: ${memory.caption}`
                        : `Open photograph from ${formatUploadDate(memory.createdAt)}`
                    }
                    className="relative block w-full cursor-zoom-in overflow-hidden rounded-[15px] bg-[#FAF2E8]"
                  >
                    <img
                      src={memory.imageUrl}
                      alt={memory.caption || 'Saved birthday memory photograph'}
                      loading="lazy"
                      className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3D312E]/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="pointer-events-none absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF8]/90 text-[#51423F] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </button>

                  <figcaption className="mt-3 px-1 pb-0.5">
                    {memory.caption && (
                      <p className="font-serif text-lg italic leading-snug text-[#51423F]">
                        {memory.caption}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] tracking-wide text-[#76645F]">
                        {formatUploadDate(memory.createdAt)}
                      </span>
                      {account?.canManage && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setLightboxIndex(idx);
                              setEditDraft(memory.caption);
                              setEditingId(memory.id);
                            }}
                            aria-label="Edit caption"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#76645F] transition-colors hover:bg-[#F4DDE2]/60 hover:text-[#51423F]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(memory)}
                            aria-label="Delete photograph"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#76645F] transition-colors hover:bg-[#F4DDE2]/60 hover:text-[#A66A77]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sign-In Prompt Modal */}
      <AnimatePresence>
        {showSignInPrompt && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Sign in to manage memories"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSignInPrompt(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#322826]/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-surface relative w-full max-w-md rounded-[24px] border border-[#C8A96A]/55 p-8 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setShowSignInPrompt(false)}
                aria-label="Close sign-in dialog"
                className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#76645F] hover:bg-[#F4DDE2]/60"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-hand text-3xl text-[#A66A77]">Private Family Album</p>
              <h3 className="mt-1 font-serif text-3xl font-medium text-[#51423F]">
                Sign In to Upload Memories
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#76645F]">
                Anyone visiting can view these photographs, while uploading, editing captions, and removing photos are safely protected for authorized family members.
              </p>

              <button
                type="button"
                disabled={signingIn}
                onClick={handleSignIn}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#C8A96A] bg-[#51423F] px-6 py-3.5 text-sm font-medium text-[#FFFDF8] transition-colors hover:bg-[#614F4B] disabled:opacity-60"
              >
                {signingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogIn className="h-4 w-4 text-[#E5D4B1]" />
                )}
                <span>{signingIn ? 'Signing in…' : 'Continue with Google'}</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Viewer */}
      <AnimatePresence>
        {activeLightboxPhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Saved memory photograph viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setEditingId(null);
              setLightboxIndex(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#322826]/84 p-4 backdrop-blur-md sm:p-8"
          >
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setLightboxIndex(null);
              }}
              aria-label="Close photograph viewer"
              className="absolute top-4 right-4 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5D4B1]/60 bg-[#FFFDF8] text-[#51423F] shadow-md hover:bg-[#F9EBEE] sm:top-6 sm:right-6"
            >
              <X className="h-5 w-5" />
            </button>

            {memories.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingId(null);
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev - 1 + memories.length) % memories.length,
                    );
                  }}
                  aria-label="Previous photograph"
                  className="absolute top-1/2 left-3 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5D4B1]/60 bg-[#FFFDF8]/92 text-[#51423F] shadow-md sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingId(null);
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev + 1) % memories.length,
                    );
                  }}
                  aria-label="Next photograph"
                  className="absolute top-1/2 right-3 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5D4B1]/60 bg-[#FFFDF8]/92 text-[#51423F] shadow-md sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={activeLightboxPhoto.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[22px] border border-[#C8A96A]/55 bg-[#FFFDF8] p-3 shadow-2xl sm:p-5"
            >
              <div className="flex max-h-[68vh] items-center justify-center overflow-hidden rounded-[14px] bg-[#FAF4EA]">
                <img
                  src={activeLightboxPhoto.imageUrl}
                  alt={activeLightboxPhoto.caption || 'Saved birthday memory photograph'}
                  className="max-h-[68vh] w-full object-contain"
                />
              </div>

              <div className="mt-4 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium tracking-[0.16em] text-[#76645F] uppercase tabular-nums">
                    {String((lightboxIndex ?? 0) + 1).padStart(2, '0')} /{' '}
                    {String(memories.length).padStart(2, '0')}
                    <span className="mx-2 text-[#C8A96A]">·</span>
                    <span className="normal-case tracking-normal">
                      Saved {formatUploadDate(activeLightboxPhoto.createdAt)}
                    </span>
                  </p>

                  {editingId === activeLightboxPhoto.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSaveCaption(activeLightboxPhoto.id);
                      }}
                      className="mt-2 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        autoFocus
                        placeholder="Add a caption for this memory..."
                        className="flex-1 rounded-full border border-[#C8A96A]/70 bg-[#FFFBF4] px-4 py-1.5 text-sm text-[#51423F] focus:border-[#A66A77] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={savingCaption}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#51423F] px-4 py-1.5 text-xs font-medium text-[#FFFDF8] hover:bg-[#614F4B] disabled:opacity-60"
                      >
                        {savingCaption ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        <span>Save</span>
                      </button>
                    </form>
                  ) : (
                    <p className="mt-1 font-serif text-xl italic text-[#51423F] sm:text-2xl">
                      {activeLightboxPhoto.caption || 'A cherished family memory'}
                    </p>
                  )}
                </div>

                {account?.canManage && editingId !== activeLightboxPhoto.id && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditDraft(activeLightboxPhoto.caption);
                        setEditingId(activeLightboxPhoto.id);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A96A]/55 bg-[#FFFBF4] px-3.5 py-1.5 text-xs font-medium text-[#51423F] hover:bg-[#F9EBEE]"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#A66A77]" />
                      <span>Edit Caption</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(activeLightboxPhoto)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C98F9B]/65 bg-[#FBF3F5] px-3.5 py-1.5 text-xs font-medium text-[#7B3B48] hover:bg-[#F4DDE2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm photograph deletion"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !deleting && setDeleteTarget(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#322826]/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="paper-surface w-full max-w-sm rounded-[22px] border border-[#C98F9B]/70 p-6 text-center shadow-2xl"
            >
              <h3 className="font-serif text-2xl font-medium text-[#51423F]">
                Remove This Photograph?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#76645F]">
                {deleteTarget.caption
                  ? `“${deleteTarget.caption}” will be permanently removed from the shared album.`
                  : 'This photograph will be permanently removed from the shared album.'}
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="cursor-pointer rounded-full border border-[#C8A96A]/55 bg-[#FFFDF8] px-5 py-2 text-xs font-medium text-[#51423F] hover:bg-[#FAF4EA]"
                >
                  Keep Photo
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8E4353] px-5 py-2 text-xs font-medium text-[#FFFDF8] hover:bg-[#7A3846] disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>{deleting ? 'Removing…' : 'Yes, Delete'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
