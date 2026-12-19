# 🎂 A Beautiful Day for Jyoti Aunty

A personalized birthday website and digital scrapbook created to celebrate **Jyoti Aunty** with heartfelt wishes, family photographs, and memories that can be revisited long after the birthday.

The experience combines an elegant, floral design with interactive sections, photo galleries, and a shared **Forever Memories** album.

🔗 **Live project:** https://github.com/RajSingh2006-git/BirthDay_Wishes_Website

---

## ✨ Features

- **Personalized birthday experience** – a welcoming hero section, birthday greeting, and surprise interaction.
- **A letter from the heart** – thoughtful birthday wishes in English and Hindi.
- **Interactive photo gallery** – upload or replace photographs, edit captions, open images in a lightbox, and add memory frames (up to 15).
- **Local scrapbook saving** – gallery uploads, captions, extra frames, and editable wishes are saved in the browser using IndexedDB and localStorage.
- **Forever Memories album** – a shared photo album backed by a server and PostgreSQL database, so approved uploads can be viewed again from other visits and devices.
- **Google sign-in** – authenticate before managing the shared album.
- **Access management** – authorized family managers can upload photographs, update captions, remove memories, and manage access for other email addresses.
- **Photo upload validation** – supports JPG/JPEG, PNG, and WEBP images, with a 10 MB limit per photograph.
- **Animated details** – subtle transitions, falling petals, a gift surprise, and optional background music.
- **Responsive layout** – designed to work across desktop and mobile screens.

## 🛠️ Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion |
| Icons | Lucide React |
| Authentication | Firebase Authentication (Google provider) |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL with Drizzle ORM |
| Image handling | Browser Canvas, IndexedDB, Multer |

## 📁 Project Structure

```text
BirthDay_Wishes_Website/
├── public/
│   ├── images/                 # Birthday and gallery photographs
│   └── music/                  # Optional background audio
├── src/
│   ├── components/             # Birthday sections and reusable UI
│   ├── data/
│   │   └── birthdayData.js     # Personalization and page content
│   ├── db/                     # PostgreSQL schema and database queries
│   ├── lib/                    # Firebase client/admin setup
│   ├── middleware/             # Authentication middleware
│   ├── utils/
│   │   └── scrapbookStorage.ts # Browser scrapbook persistence
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── server.ts                   # Express API and Vite development server
├── package.json
├── vite.config.ts
└── .env.example
```

## 🚀 Getting Started

### Prerequisites

- Node.js (a current LTS release is recommended)
- npm
- PostgreSQL database for the shared Forever Memories album
- Firebase project with Google Authentication enabled (for shared-album sign-in and management)

### 1. Clone the repository

```bash
git clone https://github.com/RajSingh2006-git/BirthDay_Wishes_Website.git
cd BirthDay_Wishes_Website
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root. The server reads its PostgreSQL connection settings from these variables:

```env
PORT=3000
NODE_ENV=development

SQL_HOST=localhost
SQL_USER=your_postgres_user
SQL_PASSWORD=your_postgres_password
SQL_DB_NAME=your_database_name

# Optional: comma-separated additional family manager email addresses
AUTHORIZED_MANAGER_EMAILS=
```

The PostgreSQL database must be provisioned with the tables expected by the Drizzle schema in `src/db/schema.ts`. Database credentials and Firebase service credentials should be kept private and must never be committed.

### 4. Configure Firebase

The application imports its Firebase project configuration from the root-level `firebase-applet-config.json` file.

- Create or select a Firebase project.
- Enable **Google** as a sign-in provider in Firebase Authentication.
- Configure the Firebase web app settings in `firebase-applet-config.json`.
- Configure server-side Firebase Admin credentials using the credential mechanism supported by your deployment environment.

Do not commit private service-account keys or other secrets.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL printed in your terminal (the server defaults to **http://localhost:3000**).

## 📦 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express server with Vite development middleware |
| `npm run build` | Build the frontend for production |
| `npm run start` | Start the server |
| `npm run preview` | Preview the Vite production build |
| `npm run lint` | Run TypeScript type-checking |
| `npm run clean` | Remove generated build output |

For production, set `NODE_ENV=production`, provide the required database and Firebase configuration, build the app, and run `npm start`. The production server serves the generated `dist/` directory.

## 📸 How Photo Saving Works

This project has two photo experiences:

### Personal scrapbook gallery

The main gallery stores uploaded photos in the browser's **IndexedDB** database. Captions, custom memory frames, and editable wishes are stored in **localStorage**.

This is convenient for a personal scrapbook on the same browser and device. Browser storage is not a substitute for a cloud backup and may not automatically appear on another device.

### Shared Forever Memories album

The Forever Memories section uses the Express API and PostgreSQL:

- Visitors can view approved shared memories.
- A signed-in, authorized family manager can upload JPG, PNG, or WEBP photographs (up to 10 MB each).
- Uploaded image data and its metadata are stored in PostgreSQL.
- Authorized managers can edit captions and delete photographs.
- Managers can grant or revoke management access for other email addresses.

A working deployment of this feature requires the backend, PostgreSQL database, and Firebase Authentication/Admin configuration to be set up correctly.

## 🎨 Personalization

Most birthday text and gallery defaults are centralized in:

`src/data/birthdayData.js`

You can edit the greeting, letter, wishes, appreciation messages, surprise note, image filenames, and other page content there.

To use your own default photographs, place the image files in `public/images/` and update the corresponding paths in `birthdayData.js`. Optional background music can be configured through the audio path in the same file.

## 🔐 Security Notes

- Never commit `.env`, Firebase service-account credentials, database passwords, or API keys.
- Restrict manager access to trusted family members.
- Use HTTPS in production.
- Configure database backups if the shared memories are important to preserve.
- Browser-based scrapbook data is local to that browser; use the shared album for cross-device storage.

## 🤝 Contributing

Suggestions and improvements are welcome. To contribute:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add your feature"`.
4. Push the branch and open a pull request.

## 💖 Made with Love

A small digital keepsake made to celebrate **Jyoti Aunty** — bringing together family wishes, photographs, and moments worth remembering.

If this project makes you smile, consider giving the repository a ⭐ on GitHub.
