<div align="center">

<pre>
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║  ____  ______  __  ____   __               __                                ║
║ / __ )/ ____/ / / / / /  / /   ____  ____ / /__                              ║
║/ __  / __/   / / / / /  / /   / __ \/ __ `/ //_/                             ║
║/ /_/ / /___  / /_/ / /__/ /___/ /_/ / /_/ / ,<                                ║
║/_____/_____/  \____/_____/_____/\____/\__, /_/|_|                              ║
║                                      /____/                                   ║
║                                                                               ║
║  "Modern Full-Stack Blog Platform"                                           ║
║  React + Node.js/Express + MongoDB + Docker                                 ║
║                                                                               ║
║  Created by: Mustafa Kemal Cingil                                            ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
</pre>

<strong>Modern, full-stack blog platformu - production deploy'a hazir.</strong>

<br/><br/>

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](#)
[![Express](https://img.shields.io/badge/Express-5-black?style=for-the-badge&logo=express&logoColor=white)](#)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](#)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](#)

</div>

<br/>

---

## Features

| Feature | Description |
|--------|-------------|
| Authentication | JWT tabanli kayit, giris, profil ve parola guncelleme |
| Authorization | Rol tabanli yetkilendirme (user/admin) |
| Post Management | Blog yazisi olusturma, duzenleme, silme, moderasyon |
| Rich Text | React Quill ile WYSIWYG editor |
| Categories | Admin tarafindan kategori ekleme/silme |
| Likes | Yazilar icin begeni/geri alma akisi |
| Comments | Yorum ekleme/silme ve admin yorum durumu guncelleme |
| Search & Filter | `q`, kategori, tarih, siralama, sayfalama destekli post listeleme |
| Bookmarks | Kullaniciya ozel favori yazi kaydetme |
| Notifications | Begeni/yorum temelli uygulama ici bildirimler |
| Reading Stats | Post okunma sayisi ve yazi bazli istatistik endpointi |
| SEO Fields | `seoTitle`, `seoDescription`, `seoKeywords`, `canonicalUrl`, `ogImage`, `noIndex` |
| Media Upload | JPEG, PNG, GIF, WebP, SVG (max 10MB) |
| UI/UX | Turkce arayuz + karanlik/aydinlik tema |

---

## Tech Stack

### Frontend
- React 18 + Vite
- React Router DOM
- React Quill
- Axios
- Lucide React

### Backend
- Node.js + Express 5
- MongoDB + Mongoose
- JWT
- Multer
- bcryptjs

### DevOps
- Docker + Docker Compose
- Nginx

---

## Quick Start

### 1) Clone

```bash
git clone https://github.com/MustafaKemal0146/web-hafta3.git
cd web-hafta3
```

### 2) Docker ile Calistir (onerilen)

```bash
cp .env.example .env
docker compose up -d --build
```

Uygulama adresleri:
- Frontend: `http://localhost`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`

### 3) Manuel Kurulum (opsiyonel)

Backend:
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

---

## API Overview

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/me/profile`
- `PUT /api/auth/me/password`
- `GET /api/auth/me/posts`
- `GET /api/auth/me/bookmarks`
- `PUT /api/auth/me/bookmarks/:postId` (toggle)

### Posts
- `GET /api/posts`
- `POST /api/posts`
- `GET /api/posts/by-slug/:slug`
- `PUT /api/posts/:id`
- `DELETE /api/posts/:id`
- `PUT /api/posts/:id/like`
- `PUT /api/posts/:id/status` (admin)
- `GET /api/posts/:id/stats` (owner/admin)

### Comments
- `GET /api/comments/post/:postId`
- `POST /api/comments/post/:postId`
- `DELETE /api/comments/:id`
- `PUT /api/comments/:id/status` (admin)

### Notifications
- `GET /api/notifications`
- `PUT /api/notifications/:id/read`
- `PUT /api/notifications/read-all`

### Categories
- `GET /api/categories`
- `POST /api/categories` (admin)
- `DELETE /api/categories/:id` (admin)

### Upload
- `POST /api/upload`

---

## Project Structure

```text
web-hafta3/
├── docker-compose.yml
├── backend/
│   ├── server.js
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── make-admin.js
│   └── migrate-slugs.js
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── components/
│       ├── context/
│       └── pages/
└── nginx/
    └── default.conf
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend port | `5000` |
| `MONGODB_URI` | MongoDB baglanti adresi | `mongodb://localhost:27017/blogdb` |
| `JWT_SECRET` | JWT imzalama anahtari | required |
| `FRONTEND_ORIGIN` | CORS izinli origin | `http://localhost` |

---

## Author

**Mustafa Kemal Cingil**

---

## License

Bu proje egitim amacli gelistirilmistir.
