/**
 * Centralized Birthday Website Content & Photo Configuration
 * ---------------------------------------------------------
 * Replace placeholder images by placing your real family photographs
 * inside the `public/images/` folder using the filenames listed below,
 * or update the paths right here without touching any React component.
 */

export const birthdayData = {
  siteTitle: 'A Beautiful Day for Jyoti Aunty',
  siteSubtitle: 'A little celebration of love, laughter and beautiful memories.',

  person: {
    fullName: 'Mrs. Jyoti Pramod Pandey',
    shortName: 'Jyoti Aunty',
    heroPhoto: '/images/jyoti-hero.jpg',
    heroPhotoFilename: 'jyoti-hero.jpg',
    heroPhotoAlt: 'Portrait of Jyoti Aunty',
  },

  assets: {
    floralHeroFrame: '/src/assets/images/floral_hero_frame_1797718197260.jpg',
    floralClosingBackdrop: '/src/assets/images/floral_closing_backdrop_1797718197477.jpg',
    floralIcons: {
      smile: '/src/assets/images/floral_icon_smile_1797718199368.jpg',
      heart: '/src/assets/images/floral_icon_heart_1797718199468.jpg',
      warmth: '/src/assets/images/floral_icon_warmth_1797718199838.jpg',
      soul: '/src/assets/images/floral_icon_soul_1797718201013.jpg',
    },
    optionalAudioUrl: '/music/birthday-piano.mp3',
  },

  hero: {
    kicker: 'A Special Day  ·  A Special Person',
    heading: 'Today Is All About You',
    greeting: 'Happy Birthday, Jyoti Aunty',
    hindiSubtitle: 'Aaj ka din hai ek bahut hi khaas insaan ke naam...',
    supportingText:
      'Celebrating the beautiful soul who makes every moment warmer and every memory more special.',
    ctaLabel: 'Open Your Little Surprise',
  },

  letter: {
    heading: 'A Few Words From The Heart',
    hindiHeading: 'Kuch dil se...',
    salutation: 'Dear Jyoti Aunty,',
    paragraphs: [
      'Kuch log apni presence se hi har jagah khushiyan bhar dete hain. Aap bhi unhi khaas logon mein se ek hain.',
      'Aapki smile, aapka pyaar aur aapki warmth har kisi ke liye bahut special hai.',
      'On your special day, we wish you endless happiness, good health, countless beautiful memories and all the love you truly deserve.',
      'May your life always bloom like the most beautiful flowers.',
      'Aap hamesha aise hi muskurati rahein.',
    ],
    closing: 'Wishing you a very Happy Birthday, Jyoti Aunty! ❤️',
    signature: 'With endless love, your family',
  },

  gallery: {
    heading: 'Beautiful Moments, Forever Memories',
    hindiSubtitle: 'Har tasveer mein chhupi hai ek khoobsurat kahaani...',
    photos: [
      {
        id: 'memory-01',
        src: '/images/memory-01.jpg',
        filename: 'memory-01.jpg',
        caption: 'Family — where love begins.',
        note: 'Featured family photograph',
        featured: true,
        aspect: 'landscape',
      },
      {
        id: 'memory-02',
        src: '/images/memory-02.jpg',
        filename: 'memory-02.jpg',
        caption: 'Little moments, endless happiness ❤️',
        note: 'Replace with your favorite candid smile',
        featured: false,
        aspect: 'portrait',
      },
      {
        id: 'memory-03',
        src: '/images/memory-03.jpg',
        filename: 'memory-03.jpg',
        caption: 'Smiles that make memories unforgettable.',
        note: 'A celebration together',
        featured: false,
        aspect: 'square',
      },
      {
        id: 'memory-04',
        src: '/images/memory-04.jpg',
        filename: 'memory-04.jpg',
        caption: 'Some memories stay in our hearts forever.',
        note: 'Warm family gathering',
        featured: false,
        aspect: 'landscape',
      },
      {
        id: 'memory-05',
        src: '/images/memory-05.jpg',
        filename: 'memory-05.jpg',
        caption: 'Together is always a beautiful place to be.',
        note: 'Evening laughter & stories',
        featured: false,
        aspect: 'portrait',
      },
      {
        id: 'memory-06',
        src: '/images/memory-06.jpg',
        filename: 'memory-06.jpg',
        caption: 'A quiet moment full of warmth and grace.',
        note: 'Festive morning portrait',
        featured: false,
        aspect: 'square',
      },
      {
        id: 'memory-07',
        src: '/images/memory-07.jpg',
        filename: 'memory-07.jpg',
        caption: 'Ghar ki asli khushi aapke saath hi hai.',
        note: 'Around the dinner table',
        featured: false,
        aspect: 'landscape',
      },
      {
        id: 'memory-08',
        src: '/images/memory-08.jpg',
        filename: 'memory-08.jpg',
        caption: 'Every picture carries a thousand blessings.',
        note: 'With loved ones',
        featured: false,
        aspect: 'portrait',
      },
      {
        id: 'memory-09',
        src: '/images/memory-09.jpg',
        filename: 'memory-09.jpg',
        caption: 'Days filled with laughter and light.',
        note: 'Travel or outing memory',
        featured: false,
        aspect: 'square',
      },
      {
        id: 'memory-10',
        src: '/images/memory-10.jpg',
        filename: 'memory-10.jpg',
        caption: 'Har tyohaar aapki muskaan se aur khoobsurat hai.',
        note: 'Festival celebration',
        featured: false,
        aspect: 'landscape',
      },
      {
        id: 'memory-11',
        src: '/images/memory-11.jpg',
        filename: 'memory-11.jpg',
        caption: 'Love grows sweeter with every passing year.',
        note: 'Golden hour snapshot',
        featured: false,
        aspect: 'portrait',
      },
      {
        id: 'memory-12',
        src: '/images/memory-12.jpg',
        filename: 'memory-12.jpg',
        caption: 'A chapter worth cherishing always.',
        note: 'Special family keepsake',
        featured: false,
        aspect: 'square',
      },
    ],
  },

  appreciation: {
    heading: 'What Makes You So Special',
    hindiSubtitle: 'Woh chhoti chhoti baatein jo aapko sabse khaas banati hain...',
    items: [
      {
        id: 'smile',
        title: 'Your Beautiful Smile',
        text: 'Ek smile jo har kisi ka din bana de.',
        iconKey: 'smile',
      },
      {
        id: 'heart',
        title: 'Your Kind Heart',
        text: 'A heart that makes everyone feel loved.',
        iconKey: 'heart',
      },
      {
        id: 'warmth',
        title: 'Your Warm Presence',
        text: 'Jahan aap hoti hain, wahan apnapan hota hai.',
        iconKey: 'warmth',
      },
      {
        id: 'soul',
        title: 'Your Beautiful Soul',
        text: 'A personality that deserves endless happiness.',
        iconKey: 'soul',
      },
    ],
  },

  wishes: {
    heading: 'With Love & Best Wishes',
    hindiSubtitle: 'Dher saara pyaar aur shubhkaamnayein...',
    items: [
      {
        id: 'wish-1',
        message:
          'May every new morning bring you happiness and every evening bring you peace.',
        author: 'With heartfelt prayers',
      },
      {
        id: 'wish-2',
        message:
          'Aapki zindagi khushiyon, pyaar aur khoobsurat palon se hamesha bhari rahe.',
        author: 'Dher saare pyaar ke saath',
      },
      {
        id: 'wish-3',
        message:
          'May you always stay healthy, happy and surrounded by people who love you.',
        author: 'Always wishing the best for you',
      },
    ],
  },

  foreverMemories: {
    heading: 'Our Forever Memories ❤️',
    hindiSubtitle:
      'Apni pasandida tasveerein yahan save karein aur jab chahein dobara dekhein.',
    uploadButtonLabel: 'Upload Your Memories 📸',
  },

  surprise: {
    heading: 'Ek Chhota Sa Surprise Aapke Liye...',
    subtitle: 'Tap the ribbon below to open a little keepsake note.',
    buttonLabel: 'Open Your Gift',
    salutation: 'Jyoti Aunty,',
    lines: [
      'Aapki smile hamesha aise hi bani rahe.',
      'Aapki har wish poori ho.',
      'Aapko zindagi mein har woh khushi mile jiski aap haqdar hain.',
    ],
    englishLine: 'You deserve all the happiness in the world.',
    closing: 'With lots of love, Happy Birthday! ❤️',
  },

  final: {
    eyebrow: 'Happy Birthday',
    name: 'Mrs. Jyoti Pramod Pandey',
    hindiMessage:
      'Muskurate rahiye, khush rahiye aur hamesha yunhi chamakti rahiye.',
    englishMessage:
      'May your life always be as beautiful as the love you share with everyone around you.',
    closingLine: 'Made with love, especially for you. ❤️',
  },
};
