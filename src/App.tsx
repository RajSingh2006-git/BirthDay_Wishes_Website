import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { birthdayData } from './data/birthdayData.js';
import { HeroSection } from './components/HeroSection';
import { LetterSection } from './components/LetterSection';
import { MemoryGallery } from './components/MemoryGallery';
import { AppreciationSection } from './components/AppreciationSection';
import { WishesSection } from './components/WishesSection';
import { ForeverMemoriesSection } from './components/ForeverMemoriesSection';
import { GiftSurpriseSection } from './components/GiftSurpriseSection';
import { FinalSection } from './components/FinalSection';
import { PetalShower } from './components/PetalShower';
import { MusicToggle } from './components/MusicToggle';
import {
  ExtraPhotoSlot,
  WishItem,
  compressImageFile,
  getAllUploadedPhotos,
  loadSavedCaptions,
  loadSavedExtraSlots,
  loadSavedWishes,
  removeUploadedPhoto,
  saveCaptions,
  saveExtraSlots,
  saveUploadedPhoto,
  saveWishes,
} from './utils/scrapbookStorage';
import type { GalleryPhotoView } from './components/PhotoLightbox';

const MAX_GALLERY_PHOTOS = 15;
const HERO_PHOTO_ID = 'jyoti-hero';

export default function App() {
  const [uploadedPhotos, setUploadedPhotos] = useState<Record<string, string>>({});
  const [savedCaptions, setSavedCaptions] = useState<Record<string, string>>({});
  const [extraSlots, setExtraSlots] = useState<ExtraPhotoSlot[]>([]);
  const [wishes, setWishes] = useState<WishItem[]>(birthdayData.wishes.items);

  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const [petalVariant, setPetalVariant] = useState<'drift' | 'celebration'>('drift');

  useEffect(() => {
    setSavedCaptions(loadSavedCaptions());
    setExtraSlots(loadSavedExtraSlots());
    setWishes(loadSavedWishes(birthdayData.wishes.items));
    getAllUploadedPhotos().then(setUploadedPhotos);
  }, []);

  const triggerPetals = (variant: 'drift' | 'celebration') => {
    setPetalVariant(variant);
    setPetalBurstKey((k) => k + 1);
  };

  const handleOpenSurprise = () => {
    triggerPetals('drift');
    const letterEl = document.getElementById('letter');
    if (letterEl) {
      letterEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleUploadPhoto = async (id: string, file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      await saveUploadedPhoto(id, dataUrl);
      setUploadedPhotos((prev) => ({ ...prev, [id]: dataUrl }));
    } catch {
      // Ignore unreadable files cleanly
    }
  };

  const handleResetPhoto = async (id: string) => {
    await removeUploadedPhoto(id);
    setUploadedPhotos((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    setSavedCaptions((prev) => {
      const next = { ...prev, [id]: caption };
      saveCaptions(next);
      return next;
    });
  };

  const handleAddMemorySlot = () => {
    const currentTotal = birthdayData.gallery.photos.length + extraSlots.length;
    if (currentTotal >= MAX_GALLERY_PHOTOS) return;
    const nextNum = currentTotal + 1;
    const aspects: ExtraPhotoSlot['aspect'][] = ['portrait', 'square', 'landscape'];
    const newSlot: ExtraPhotoSlot = {
      id: `memory-${String(nextNum).padStart(2, '0')}`,
      filename: `memory-${String(nextNum).padStart(2, '0')}.jpg`,
      caption: 'A cherished memory with family ❤️',
      note: 'Add a special family photograph',
      aspect: aspects[nextNum % aspects.length],
    };
    const next = [...extraSlots, newSlot];
    setExtraSlots(next);
    saveExtraSlots(next);
  };

  const handleUpdateWish = (id: string, message: string, author: string) => {
    setWishes((prev) => {
      const next = prev.map((w) =>
        w.id === id ? { ...w, message, author } : w
      );
      saveWishes(next);
      return next;
    });
  };

  const handleAddWish = (message: string, author: string) => {
    const newWish: WishItem = {
      id: `custom-${Date.now()}`,
      message,
      author,
      isCustom: true,
    };
    setWishes((prev) => {
      const next = [...prev, newWish];
      saveWishes(next);
      return next;
    });
  };

  const handleDeleteWish = (id: string) => {
    setWishes((prev) => {
      const next = prev.filter((w) => w.id !== id);
      saveWishes(next);
      return next;
    });
  };

  const galleryPhotos = useMemo<GalleryPhotoView[]>(() => {
    const base = birthdayData.gallery.photos.map((photo, idx) => ({
      id: photo.id,
      src: uploadedPhotos[photo.id] || photo.src,
      filename: photo.filename,
      caption: savedCaptions[photo.id] ?? photo.caption,
      note: photo.note,
      featured: Boolean(photo.featured),
      aspect: photo.aspect as GalleryPhotoView['aspect'],
      hasUploaded: Boolean(uploadedPhotos[photo.id]),
      index: idx,
    }));

    const extras = extraSlots.map((slot, idx) => ({
      id: slot.id,
      src: uploadedPhotos[slot.id] || `/images/${slot.filename}`,
      filename: slot.filename,
      caption: savedCaptions[slot.id] ?? slot.caption,
      note: slot.note,
      featured: false,
      aspect: slot.aspect,
      hasUploaded: Boolean(uploadedPhotos[slot.id]),
      index: base.length + idx,
    }));

    return [...base, ...extras];
  }, [uploadedPhotos, savedCaptions, extraSlots]);

  const heroPortraitSrc =
    uploadedPhotos[HERO_PHOTO_ID] || birthdayData.person.heroPhoto;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#FFFDF8] text-[#51423F]">
        <PetalShower burstKey={petalBurstKey} variant={petalVariant} />

        <main>
          <HeroSection
            kicker={birthdayData.hero.kicker}
            heading={birthdayData.hero.heading}
            greeting={birthdayData.hero.greeting}
            hindiSubtitle={birthdayData.hero.hindiSubtitle}
            supportingText={birthdayData.hero.supportingText}
            ctaLabel={birthdayData.hero.ctaLabel}
            floralFrameSrc={birthdayData.assets.floralHeroFrame}
            portraitSrc={heroPortraitSrc}
            portraitFilename={birthdayData.person.heroPhotoFilename}
            portraitAlt={birthdayData.person.heroPhotoAlt}
            hasCustomPortrait={Boolean(uploadedPhotos[HERO_PHOTO_ID])}
            onUploadPortrait={(file) => handleUploadPhoto(HERO_PHOTO_ID, file)}
            onResetPortrait={() => handleResetPhoto(HERO_PHOTO_ID)}
            onOpenSurprise={handleOpenSurprise}
          />

          <LetterSection
            heading={birthdayData.letter.heading}
            hindiHeading={birthdayData.letter.hindiHeading}
            salutation={birthdayData.letter.salutation}
            paragraphs={birthdayData.letter.paragraphs}
            closing={birthdayData.letter.closing}
            signature={birthdayData.letter.signature}
            accentFlowerSrc={birthdayData.assets.floralIcons.smile}
          />

          <MemoryGallery
            heading={birthdayData.gallery.heading}
            hindiSubtitle={birthdayData.gallery.hindiSubtitle}
            photos={galleryPhotos}
            onUpdateCaption={handleUpdateCaption}
            onUploadPhoto={handleUploadPhoto}
            onResetPhoto={handleResetPhoto}
            onAddSlot={handleAddMemorySlot}
            canAddMore={galleryPhotos.length < MAX_GALLERY_PHOTOS}
          />

          <AppreciationSection
            heading={birthdayData.appreciation.heading}
            hindiSubtitle={birthdayData.appreciation.hindiSubtitle}
            items={birthdayData.appreciation.items}
            floralIcons={birthdayData.assets.floralIcons}
          />

          <WishesSection
            heading={birthdayData.wishes.heading}
            hindiSubtitle={birthdayData.wishes.hindiSubtitle}
            wishes={wishes}
            onUpdateWish={handleUpdateWish}
            onAddWish={handleAddWish}
            onDeleteWish={handleDeleteWish}
          />

          <ForeverMemoriesSection
            heading={birthdayData.foreverMemories.heading}
            hindiSubtitle={birthdayData.foreverMemories.hindiSubtitle}
            uploadButtonLabel={birthdayData.foreverMemories.uploadButtonLabel}
          />

          <GiftSurpriseSection
            heading={birthdayData.surprise.heading}
            subtitle={birthdayData.surprise.subtitle}
            buttonLabel={birthdayData.surprise.buttonLabel}
            salutation={birthdayData.surprise.salutation}
            lines={birthdayData.surprise.lines}
            englishLine={birthdayData.surprise.englishLine}
            closing={birthdayData.surprise.closing}
            onGiftOpened={() => triggerPetals('celebration')}
          />
        </main>

        <FinalSection
          eyebrow={birthdayData.final.eyebrow}
          name={birthdayData.final.name}
          hindiMessage={birthdayData.final.hindiMessage}
          englishMessage={birthdayData.final.englishMessage}
          closingLine={birthdayData.final.closingLine}
          backdropSrc={birthdayData.assets.floralClosingBackdrop}
        />

        <MusicToggle audioUrl={birthdayData.assets.optionalAudioUrl} />
      </div>
    </MotionConfig>
  );
}
