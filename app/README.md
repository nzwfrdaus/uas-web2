# KostHub - Boarding House Management System

Aplikasi web *full-stack* modern yang dirancang khusus untuk mempermudah pengelolaan rumah kos (kost/kosan). Sistem ini memfasilitasi pemilik kos dalam memantau kamar, data penyewa, fasilitas, riwayat pembayaran bulanan, hingga melihat laporan keuangan secara *real-time* dan interaktif.

Aplikasi ini dibangun menggunakan kombinasi teknologi modern: **React 19** (Frontend), **Express.js** (Backend), **Prisma ORM** (Database Access), dan **SQLite** (Database bawaan untuk kemudahan pengembangan).

---

## 💻 Panduan Menjalankan Aplikasi di Lokal

Ikuti langkah-langkah di bawah ini untuk memasang dan menjalankan backend dan frontend di lingkungan lokal Anda.

### 1. Prasyarat (Prerequisites)
Pastikan komputer Anda sudah terpasang:
- **Node.js** (versi 18 ke atas)
- **npm** (biasanya otomatis terpasang bersama Node.js)

### 2. Kloning Repositori & Masuk ke Direktori
Buka terminal/command prompt Anda, arahkan ke folder proyek, dan masuk ke sub-direktori `app`:
```bash
cd app
```

### 3. Pemasangan Dependensi (Dependency Installation)
Instal seluruh paket dependensi yang dibutuhkan oleh frontend dan backend secara bersamaan:
```bash
npm install
```

### 4. Konfigurasi Variabel Lingkungan (Environment Variables)
Salin berkas template `.env.example` menjadi `.env` di dalam folder `app`:
```bash
# Untuk OS Windows (CMD)
copy .env.example .env

# Untuk OS Windows (PowerShell) atau Linux/macOS
cp .env.example .env
```
Secara bawaan, isi berkas `.env` adalah sebagai berikut:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="kosthub_secret_key_12345"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV="development"
UPLOAD_PATH="./uploads"
```

### 5. Inisialisasi Database (Prisma & SQLite)
Inisialisasi database lokal SQLite, jalankan migrasi skema tabel, dan masukkan data simulasi (seeding) untuk akun demo:
```bash
# 1. Menghasilkan Prisma Client
npx prisma generate

# 2. Membuat tabel dan menyinkronkan skema ke SQLite
npx prisma db push

# 3. Mengisi database dengan data awal (seed data)
node prisma/seed.js
```

### 6. Menjalankan Aplikasi

Aplikasi KostHub mendukung opsi untuk dijalankan secara bersamaan (*concurrently*) maupun dijalankan di terminal terpisah secara mandiri.

---

#### 📌 OPSI A: Menjalankan Backend & Frontend Bersamaan (Direkomendasikan)
Gunakan satu perintah terintegrasi berikut untuk langsung mengaktifkan server backend (Express) dan server frontend (Vite dev server) sekaligus:
```bash
npm run dev
```
Setelah perintah berhasil dijalankan:
- **Frontend** dapat diakses di: [http://localhost:3000](http://localhost:3000)
- **Backend API** berjalan di: [http://localhost:5000](http://localhost:5000)

---

#### 📌 OPSI B: Menjalankan Backend & Frontend Secara Terpisah
Jika Anda ingin memantau log backend atau memodifikasi sisi frontend secara terpisah, gunakan dua terminal yang berbeda:

*   **Terminal 1 (Jalankan Backend Server):**
    ```bash
    npm run server
    ```
    *Server backend akan aktif di port `5000` (http://localhost:5000).*

*   **Terminal 2 (Jalankan Frontend Client):**
    ```bash
    npx vite
    ```
    *Client frontend akan berjalan di port `3000` (http://localhost:3000).*

---

## 🔑 Kredensial Akun Demo
Setelah melakukan langkah pengisian data awal (*seeding*), masuklah ke aplikasi menggunakan akun administrator berikut:
- **Email**: `admin@kosthub.com`
- **Password**: `admin123`

---

## 🛠️ Teknologi yang Digunakan

### Frontend
- **React 19 & TypeScript**
- **Vite** (Build Tool super cepat)
- **Tailwind CSS & shadcn/ui** (Kerangka visual & komponen premium)
- **React Router DOM** (Navigasi halaman)
- **Axios** (Klien HTTP untuk komunikasi API)
- **Recharts** (Visualisasi grafik & statistik)
- **React Hot Toast & Sonner** (Notifikasi toast interaktif)
- **Lucide React** (Ikonografi modern)

### Backend
- **Node.js & Express.js** (Server framework)
- **Prisma ORM** (Akses database aman & fleksibel)
- **SQLite** (Database bawaan) / **MySQL** (Siap produksi)
- **JSON Web Token (JWT)** (Autentikasi sesi aman)
- **bcryptjs** (Hashing kata sandi)
- **Multer** (Pengelolaan upload gambar kamar)
- **Helmet & CORS** (Keamanan header HTTP & kebijakan lintas asal)
- **Express Rate Limit** (Proteksi dari *brute force*)

---

## 📦 Struktur Proyek

```
app/
  prisma/
    schema.prisma       # Skema database Prisma
    seed.js             # Skrip data awal (seed)
  server/
    config/
      database.js       # Inisialisasi klien Prisma
    controllers/        # Logika bisnis/kontroler API
    middleware/         # Middleware Express (Auth, Error, Upload)
    routes/             # Router endpoint API
    index.js            # Entry point Express server
  src/
    components/         # Komponen UI/UX reusable (shadcn)
    contexts/           # State global (Auth, Theme)
    pages/              # Halaman web aplikasi
    services/           # Integrasi API client (api.ts)
    App.tsx             # Pengaturan routing utama
    main.tsx            # Entry point aplikasi frontend
  uploads/              # Penyimpanan gambar kamar yang diunggah
  .env                  # Variabel lingkungan
```

---

## 📊 Integrasi MySQL (Untuk Produksi)
Secara *default*, aplikasi ini memakai SQLite agar mudah dipasang tanpa konfigurasi database tambahan. Jika Anda ingin beralih ke MySQL:
1. Ganti provider database pada file `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
2. Perbarui variabel `DATABASE_URL` di file `.env` lokal Anda:
   ```env
   DATABASE_URL="mysql://username:password@localhost:3306/kosthub"
   ```
3. Jalankan migrasi Prisma untuk membuat tabel di MySQL:
   ```bash
   npx prisma migrate dev --name init
   ```
