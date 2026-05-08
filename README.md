# Deva Teknik Servis PWA

Beyaz eşya teknik servisi için iki ortaklı gelir-gider takip sistemi.

## Teknolojiler

- Client: React + Vite + PWA
- Server: Node.js + Express
- Database: MongoDB Atlas
- Auth: JWT + bcrypt

## Klasör Yapısı

```txt
client/  Mobil PWA arayüz
server/  API ve MongoDB bağlantısı
```

## Lokal Kurulum

### 1. MongoDB Atlas

Atlas üzerinde bir cluster oluştur. Database user aç ve connection string al.

Örnek bağlantı:

```txt
mongodb+srv://kullanici:parola@cluster0.xxxxx.mongodb.net/deva_teknik_servis?retryWrites=true&w=majority
```

### 2. Server Kurulumu

```bash
cd server
npm install
cp .env.example .env
```

`.env` dosyasını düzenle:

```env
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=cok-gizli-bir-anahtar
CLIENT_URL=http://localhost:5173
```

İlk iki ortak hesabını oluştur:

```bash
npm run seed
```

API başlat:

```bash
npm run dev
```

Varsayılan kullanıcılar:

```txt
ortak1 / 123456
ortak2 / 123456
```

### 3. Client Kurulumu

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

`.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Yayınlama Önerisi

En kolay yöntem:

- Backend: Render, Railway veya VPS
- Frontend: Netlify veya Vercel
- Database: MongoDB Atlas

Yayınlamada dikkat edilecekler:

1. Backend ortam değişkenlerine `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` ekle.
2. Frontend ortam değişkenine `VITE_API_URL=https://backend-adresin.com/api` ekle.
3. Backend CORS içindeki `CLIENT_URL`, frontend domaini olmalı.
4. iPhone için Safari'den açıp Paylaş > Ana Ekrana Ekle yapılır.

## Sonradan Eklenebilecek Profesyonel Özellikler

- PDF/Excel rapor alma
- Kategori bazlı grafikler
- Müşteri ve servis kaydı takibi
- Personel sistemi
- Bildirimler
- Yedekleme ekranı
