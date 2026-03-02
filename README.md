# BEUBlog
Modern, full-stack blog platformu. React frontend ve Node.js/Express backend ile gelistirilmis, Docker ile deploy edilmeye hazir bir uygulama.

## Teknoloji Yigini

### Frontend
- **React 18** + **Vite** - Hizli gelistirme ve build
- **React Router DOM** - SPA yonlendirme
- **React Quill** - Zengin metin editoru (WYSIWYG)
- **Axios** - HTTP istemcisi
- **Lucide React** - Ikon kutuphanesi

### Backend
- **Node.js** + **Express 5** - REST API
- **MongoDB** + **Mongoose** - Veritabani ve ODM
- **JWT** - Kimlik dogrulama
- **Multer** - Dosya yukleme
- **bcryptjs** - Parola sifreleme

### DevOps
- **Docker** + **Docker Compose** - Konteynerizasyon
- **Nginx** - Frontend sunucu (production)

## Hocanin Task Listesi (Tamamlandi)

- [x] Kullanici kayit, giris ve profil yonetimi (JWT)
- [x] Rol tabanli yetkilendirme (kullanici / admin)
- [x] Blog yazisi olusturma, duzenleme, silme
- [x] Zengin metin editoru ile icerik yazma
- [x] Kategori sistemi (admin tarafindan yonetim)
- [x] Yazi begenme sistemi
- [x] Yazi moderasyonu (admin onay / askiya alma)
- [x] Gorsel yukleme (JPEG, PNG, GIF, WebP, SVG - max 10MB)
- [x] Karanlik / Aydinlik tema destegi
- [x] Turkce arayuz

## Extra Yapilanlar (Tamamlandi)

- [x] Yorum sistemi (yorum ekleme/silme, admin yorum durumu yonetimi)
- [x] Gelismis arama + filtreleme + sayfalama (`q`, kategori, tarih, siralama, page/limit)
- [x] Bookmark (favorilere ekleme/cikarma) sistemi
- [x] Uygulama ici bildirimler (like/comment/moderasyon olaylari)
- [x] Okunma sayisi ve yazi bazli istatistik endpointi
- [x] SEO alanlari (`seoTitle`, `seoDescription`, `seoKeywords`, `canonicalUrl`, `ogImage`, `noIndex`)

## Kurulum

### Docker ile (Onerilen)
```bash
# Repoyu klonla
git clone https://github.com/MustafaKemal0146/web-hafta3.git
cd web-hafta3

# JWT secret ayarla
cp .env.example .env

# Servisleri baslat
docker compose up -d --build
```

Uygulama su adreslerde calisir:
- **Frontend:** http://localhost
- **Backend API:** http://localhost:5000
- **MongoDB:** localhost:27017

### Manuel Kurulum

#### Backend
```bash
cd backend
npm install

# .env dosyasi olustur
echo "PORT=5000" > .env
echo "MONGODB_URI=mongodb://localhost:27017/blogdb" >> .env
echo "JWT_SECRET=guclu-bir-secret-key" >> .env
echo "FRONTEND_ORIGIN=http://localhost:5173" >> .env

npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Proje Yapisi

```text
web-hafta3/
├── docker-compose.yml
├── backend/
│   ├── server.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Category.js
│   │   ├── Comment.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   ├── categories.js
│   │   ├── comments.js
│   │   ├── notifications.js
│   │   └── upload.js
│   ├── make-admin.js
│   └── migrate-slugs.js
└── frontend/
    └── src/
        ├── App.jsx
        ├── api.js
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── ThemeContext.jsx
        │   └── NotificationsContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── Footer.jsx
        └── pages/
            ├── Home.jsx
            ├── CreatePost.jsx
            ├── EditPost.jsx
            ├── PostDetail.jsx
            ├── Dashboard.jsx
            ├── Login.jsx
            └── Register.jsx
```

## API Endpointleri

### Kimlik Dogrulama
| Metot | Endpoint | Aciklama |
|-------|----------|----------|
| POST | `/api/auth/register` | Yeni kullanici kaydi |
| POST | `/api/auth/login` | Giris yapma |
| GET | `/api/auth/me` | Mevcut kullanici bilgisi |
| PUT | `/api/auth/me/profile` | Profil guncelleme |
| PUT | `/api/auth/me/password` | Parola degistirme |
| GET | `/api/auth/me/posts` | Kullanicinin yazilari |
| GET | `/api/auth/me/bookmarks` | Kullanicinin bookmark listesi |
| PUT | `/api/auth/me/bookmarks/:postId` | Bookmark ekle/cikar (toggle) |

### Yazilar
| Metot | Endpoint | Aciklama |
|-------|----------|----------|
| GET | `/api/posts` | Yazi listesi (arama/filtre/sayfalama) |
| POST | `/api/posts` | Yeni yazi olustur |
| GET | `/api/posts/by-slug/:slug` | Slug ile yazi getir |
| PUT | `/api/posts/:id` | Yazi guncelle |
| DELETE | `/api/posts/:id` | Yazi sil |
| PUT | `/api/posts/:id/like` | Yaziyi begen |
| PUT | `/api/posts/:id/status` | Yazi durumunu degistir (admin) |
| GET | `/api/posts/:id/stats` | Yazi istatistiklerini getir (owner/admin) |

### Yorumlar
| Metot | Endpoint | Aciklama |
|-------|----------|----------|
| GET | `/api/comments/post/:postId` | Yazinin yorumlarini listele |
| POST | `/api/comments/post/:postId` | Yaziya yorum ekle |
| DELETE | `/api/comments/:id` | Yorum sil |
| PUT | `/api/comments/:id/status` | Yorum durumu degistir (admin) |

### Bildirimler
| Metot | Endpoint | Aciklama |
|-------|----------|----------|
| GET | `/api/notifications` | Bildirimleri listele |
| PUT | `/api/notifications/:id/read` | Bildirimi okundu yap |
| PUT | `/api/notifications/read-all` | Tum bildirimleri okundu yap |

### Kategoriler
| Metot | Endpoint | Aciklama |
|-------|----------|----------|
| GET | `/api/categories` | Kategori listesi |
| POST | `/api/categories` | Kategori olustur (admin) |
| DELETE | `/api/categories/:id` | Kategori sil (admin) |

### Dosya Yukleme
| Metot | Endpoint | Aciklama |
|-------|----------|----------|
| POST | `/api/upload` | Gorsel yukle |

## Yardimci Scriptler
```bash
# Bir kullaniciyi admin yap
node backend/make-admin.js kullanici@mail.com

# Mevcut yazilara slug ekle (migrasyon)
node backend/migrate-slugs.js
```

## Ortam Degiskenleri
| Degisken | Aciklama | Varsayilan |
|----------|----------|------------|
| `PORT` | Backend sunucu portu | `5000` |
| `MONGODB_URI` | MongoDB baglanti adresi | `mongodb://localhost:27017/blogdb` |
| `JWT_SECRET` | JWT token imzalama anahtari | zorunlu |
| `FRONTEND_ORIGIN` | CORS izinli origin | `http://localhost` |

## Lisans
Bu proje egitim amacli gelistirilmistir.
