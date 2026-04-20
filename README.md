# E-Exam SMK Prima Unggul

Aplikasi ujian online modern dan production-ready untuk SMK Prima Unggul.

## Fitur Utama

- **Authentication**: Login menggunakan Supabase Auth dengan proteksi route berdasarkan role (Admin, Guru, Siswa).
- **Dashboard**: Statistik real-time sesuai role user.
- **Manajemen User**: Admin dapat mengelola akun guru dan siswa secara penuh.
- **Bank Soal**: Guru dapat mengelola koleksi soal per mata pelajaran.
- **Sistem Ujian**: Pembuatan jadwal ujian, durasi, dan pemilihan soal dari bank soal.
- **Pengerjaan Ujian**: Antarmuka pengerjaan ujian dengan timer countdown, navigasi soal, dan autosave.
- **Penilaian Otomatis**: Hasil ujian langsung dihitung dan disimpan ke database setelah selesai.

## Teknologi

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Database & Auth**: Supabase
- **Icons**: Lucide React
- **Animations**: Motion

## Persiapan Database (Supabase)

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** dan jalankan isi dari file `supabase_schema.sql`.
3. Buka **Authentication > Providers** dan pastikan **Email** provider aktif.
4. Salin **Project URL** dan **Anon Key** ke file `.env` atau panel Secrets.

## Cara Menjalankan

1. Install dependensi:
   ```bash
   npm install
   ```
2. Konfigurasi environment variables di `.env`:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. Jalankan aplikasi:
   ```bash
   npm run dev
   ```

## Langkah Deploy ke Vercel

1. Hubungkan repository GitHub Anda ke Vercel.
2. Tambahkan Environment Variables (`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`) di dashboard Vercel.
3. Klik **Deploy**. Vercel akan otomatis mendeteksi konfigurasi Vite dan melakukan build.

## Ketentuan Role

- **User pertama** yang mendaftar melalui aplikasi otomatis akan menjadi **Admin**.
- Admin kemudian dapat membuat akun untuk Guru dan Siswa lainnya.
