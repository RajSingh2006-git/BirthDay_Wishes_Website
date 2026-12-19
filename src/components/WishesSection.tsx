import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Check, Plus, Trash2, X } from 'lucide-react';
import type { WishItem } from '../utils/scrapbookStorage';

interface WishesSectionProps {
  heading: string;
  hindiSubtitle: string;
  wishes: WishItem[];
  onUpdateWish: (id: string, message: string, author: string) => void;
  onAddWish: (message: string, author: string) => void;
  onDeleteWish: (id: string) => void;
}

export const WishesSection: React.FC<WishesSectionProps> = ({
  heading,
  hindiSubtitle,
  wishes,
  onUpdateWish,
  onAddWish,
  onDeleteWish,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState('');
  const [editAuthor, setEditAuthor] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [newAuthor, setNewAuthor] = useState('');

  const startEdit = (wish: WishItem) => {
    setEditingId(wish.id);
    setEditMessage(wish.message);
    setEditAuthor(wish.author);
  };

  const commitEdit = (id: string) => {
    if (!editMessage.trim()) return;
    onUpdateWish(id, editMessage.trim(), editAuthor.trim() || 'With love');
    setEditingId(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    onAddWish(newMessage.trim(), newAuthor.trim() || 'With love, family');
    setNewMessage('');
    setNewAuthor('');
    setShowAddForm(false);
  };

  return (
    <section id="wishes" className="relative px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mb-12 max-w-xl text-center sm:mb-16"
        >
          <p className="font-hand text-3xl text-[#A66A77] sm:text-4xl">
            {hindiSubtitle}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(2rem,4vw,3.15rem)] font-medium tracking-[-0.015em] text-[#51423F]">
            {heading}
          </h2>
          <div className="editorial-divider mt-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rotate-45 border border-[#C8A96A]" />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
          {wishes.map((wish, idx) => {
            const isEditing = editingId === wish.id;
            return (
              <motion.article
                key={wish.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.6,
                  delay: Math.min(idx * 0.08, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="paper-surface photo-mat-shadow group relative flex flex-col justify-between rounded-[22px] border border-[#C8A96A]/40 p-7 sm:p-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-6 font-serif text-5xl leading-none text-[#F4DDE2]"
                >
                  &ldquo;
                </span>

                <div className="relative z-10 flex flex-1 flex-col pt-5">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitEdit(wish.id);
                      }}
                      className="flex flex-1 flex-col gap-3"
                    >
                      <textarea
                        value={editMessage}
                        onChange={(e) => setEditMessage(e.target.value)}
                        rows={4}
                        autoFocus
                        aria-label="Edit wish message"
                        className="w-full resize-none rounded-xl border border-[#C8A96A]/65 bg-[#FFFDF8] p-3 text-sm leading-relaxed text-[#51423F] focus:border-[#A66A77] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editAuthor}
                        onChange={(e) => setEditAuthor(e.target.value)}
                        placeholder="Signed by..."
                        aria-label="Wish author"
                        className="w-full rounded-full border border-[#C8A96A]/55 bg-[#FFFDF8] px-3.5 py-1.5 text-xs text-[#51423F] focus:border-[#A66A77] focus:outline-none"
                      />
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          type="submit"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#51423F] px-4 py-1.5 text-xs font-medium text-[#FFFDF8] hover:bg-[#614F4B]"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-[#76645F] hover:text-[#51423F]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="flex-1 font-serif text-[1.42rem] leading-[1.55] text-[#51423F]">
                        {wish.message}
                      </p>

                      <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#C8A96A]/30 pt-4">
                        <span className="font-hand text-[1.35rem] text-[#A66A77]">
                          — {wish.author}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(wish)}
                            aria-label="Edit this wish"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#76645F]/75 transition-colors hover:bg-[#F4DDE2]/60 hover:text-[#51423F]"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                          {wish.isCustom && (
                            <button
                              type="button"
                              onClick={() => onDeleteWish(wish.id)}
                              aria-label="Delete this custom wish"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#76645F]/75 transition-colors hover:bg-[#F4DDE2]/60 hover:text-[#A66A77]"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Add a Family Wish control */}
        <div className="mt-10 flex flex-col items-center">
          <AnimatePresence mode="wait">
            {!showAddForm ? (
              <motion.button
                key="open-btn"
                type="button"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                onClick={() => setShowAddForm(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#C8A96A]/65 bg-[#FFFBF4] px-6 py-2.5 text-sm font-medium text-[#51423F] transition-colors hover:border-[#C98F9B] hover:bg-[#F9EBEE]"
              >
                <Plus className="h-4 w-4 text-[#A66A77]" />
                <span>Add a Family Wish</span>
              </motion.button>
            ) : (
              <motion.form
                key="wish-form"
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                onSubmit={handleAdd}
                className="paper-surface photo-mat-shadow w-full max-w-xl rounded-[22px] border border-[#C8A96A]/50 p-6 sm:p-8"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-serif text-2xl font-medium text-[#51423F]">
                    Write a Birthday Wish
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    aria-label="Close wish form"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#76645F] hover:bg-[#F4DDE2]/60 hover:text-[#51423F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={3}
                  required
                  placeholder="Write your heartfelt message for Jyoti Aunty..."
                  className="w-full resize-none rounded-2xl border border-[#C8A96A]/55 bg-[#FFFDF8] p-4 text-sm leading-relaxed text-[#51423F] placeholder:text-[#9A8882] focus:border-[#A66A77] focus:outline-none"
                />
                <input
                  type="text"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="Your name (e.g., With love, Priya & Rohan)"
                  className="mt-3 w-full rounded-full border border-[#C8A96A]/55 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#51423F] placeholder:text-[#9A8882] focus:border-[#A66A77] focus:outline-none"
                />
                <div className="mt-5 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="cursor-pointer rounded-full px-4 py-2 text-xs font-medium text-[#76645F] hover:text-[#51423F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C8A96A] bg-[#51423F] px-6 py-2.5 text-xs font-medium text-[#FFFDF8] transition-colors hover:bg-[#614F4B]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Add Wish</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
