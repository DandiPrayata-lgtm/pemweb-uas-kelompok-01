# 🖥️ AmbaNet — Sistem Manajemen Warnet

Project ini merupakan **Milestone 2 Proyek UAS (Integrasi Full-Stack)** yang melanjutkan hasil UTS dan Milestone 1 dengan menjembatani antarmuka **Vanilla JavaScript (ES6+)** ke server **Express.js** dan **MySQL** secara asinkronus menggunakan **RESTful JSON API**, **Fetch API (Zero-Reload)**, **5 UI State Asinkronus**, serta integrasi **Public REST API eksternal**.

- **Repositori UAS:** `https://github.com/DandiPrayata-lgtm/pemweb-uas-kelompok-01`
- **Git Tag / Rilis:** `v2.0-milestone2`

## 📌 Deskripsi Project

Sistem Manajemen Warnet (**AmbaNet**) membantu pengelola warnet mencatat data komputer, member, produk, dan transaksi rental secara terstruktur menggunakan arsitektur **Model-View-Controller (MVC)**. Pada Milestone 2, seluruh operasi utama (*Create, Read, Search/Filter, Update, Delete*) berjalan di latar belakang via `fetch()` tanpa muat ulang halaman penuh (*zero full-page reload*).

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| Dashboard | Halaman utama aplikasi (termasuk integrasi Public REST API eksternal). |
| Manajemen Komputer | CRUD data komputer (Nomor PC, Jenis PC, Spesifikasi, Status). |
| Manajemen Member | CRUD data member (Nama, No HP, Saldo, Tanggal Daftar) via `/api/members` dengan live search *debounce*, 5 UI State, & anti-XSS. |
| Manajemen Produk | CRUD data produk (Nama, Kategori, Harga, Stok). |
| Manajemen Rental | CRUD transaksi penggunaan komputer oleh member. |

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime JavaScript di sisi server. |
| Express.js | Framework server, routing EJS, dan RESTful JSON API (`express.json()`). |
| EJS | Template engine untuk merender kerangka halaman HTML. |
| MySQL & MySQL2 | Database relasional (`db_warnet`) dengan Prepared Statement `?` (anti-SQLi). |
| Vanilla JavaScript (ES6+) | `fetch()` (`async/await`), `DocumentFragment`, `textContent` (anti-XSS), Custom Modal, Event Delegation, Regex real-time, & 5 UI State. |
| Tailwind CSS | Styling antarmuka responsif. |
| Git & GitHub | Feature Branch Workflow, Pull Request, *Peer Code Review*, & Git Tag. |

## 🔌 Kontrak RESTful JSON API

Seluruh endpoint API menggunakan prefiks `/api/` dan amplop respons JSON konsisten:
- **Sukses (`200` / `201`):** `{ "sukses": true, "pesan": "...", "total": N, "data": ... }`
- **Galat (`400` / `404` / `500`):** `{ "sukses": false, "pesan": "..." }` *(tanpa membocorkan `err.sqlMessage` atau stack trace)*

## 🌐 Integrasi Public REST API Eksternal

- **Nama & URL API:** `[Isi nama & URL lengkap Public REST API yang dipakai tim]`
- **Alasan Pemilihan:** `[Jelaskan relevansi dengan tema AmbaNet / warnet]`
- **Cara Kerja:** `[Jelaskan dipanggil langsung dari client (fetch) atau melalui proxy Express (GET /api/eksternal/...), lengkap dengan Loading State, anti-XSS textContent, dan Error Boundary saat offline/CORS]`

## 📂 Struktur Direktori Project

```text
pemweb-uas-kelompok-01/
├── config/
│   └── database.js
├── controllers/
│   ├── computer.controller.js
│   ├── member.controller.js
│   ├── produk.controller.js
│   └── rental.controller.js
├── models/
│   ├── computer.model.js
│   ├── member.model.js
│   ├── produk.model.js
│   └── rental.model.js
├── routes/
│   ├── computer.routes.js
│   ├── member.routes.js
│   ├── produk.routes.js
│   └── rental.routes.js
├── views/
│   ├── pages/
│   │   ├── computers/
│   │   ├── members/
│   │   │   ├── index.ejs
│   │   │   ├── tambah.ejs
│   │   │   └── edit.ejs
│   │   ├── produk/
│   │   └── rentals/
│   └── partials/
│       ├── header.ejs
│       ├── sidebar.ejs
│       └── footer.ejs
├── public/
│   ├── css/
│   └── js/
│       ├── modul-members.js
│       ├── modul-produk.js
│       └── modul-rental.js
├── .env.example
├── .gitignore
├── app.js
├── db_warnet.sql
├── package.json
└── package-lock.json
```

## 🗄️ Database

Database MySQL bernama **`db_warnet`** dengan 4 tabel utama: `computer`, `member`, `produk`, dan `rental`.
- Tabel `rental` berelasi dengan `member` (`id_member`) dan `computer` (`id_computer`).

## 🚀 Panduan Menjalankan & Pengujian Lokal

### 1. Clone Repositori & Install Dependencies
```bash
git clone [https://github.com/DandiPrayata-lgtm/pemweb-uas-kelompok-01.git](https://github.com/DandiPrayata-lgtm/pemweb-uas-kelompok-01.git)
cd pemweb-uas-kelompok-01
npm install
```

### 2. Konfigurasi Environment (`.env`)
Salin dan sesuaikan `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL lokal Anda *(file `.env` dan `node_modules/` dilarang terunggah ke GitHub)*:
```env.example
PORT=3000
DB_HOST={your host name}
DB_USER={username for your db}
DB_PASSWORD={your db password}
DB_NAME={this is the name of your db}
DB_PORT=3306
```

### 3. Impor Database
Buat database `db_warnet` di MySQL (Laragon/XAMPP/phpMyAdmin), lalu impor file **`db_warnet.sql`**.

### 4. Jalankan Server
```bash
npm run dev
```
Jika berhasil, server aktif di `http://localhost:3000`.

### 5. Pengujian Mandiri
- **API Testing (Postman / Thunder Client):** Uji `GET`, `GET/:id`, `POST`, `PUT`, dan `DELETE` pada `/api/[modul]` dengan status code `200`, `201`, `400`, dan `404` serta header `Content-Type: application/json`.
- **Zero-Reload & 5 UI State (Chrome DevTools → Network → `Fetch/XHR`):** Pastikan halaman tidak reload penuh saat CRUD/search, serta aktifkan mode **Offline** (tanpa refresh halaman) untuk memverifikasi *Error State* + tombol **Coba Lagi**.
- **Keamanan:** Uji input `' OR '1'='1` (SQLi aman via Prepared Statement `?`) dan `<img src=x onerror=alert(1)>` (XSS aman via `textContent`).

## 🌿 Alur Kerja Git & Branching

| Branch | Fungsi |
|---|---|
| `main` | Rilis stabil (diberi tag `v2.0-milestone2`). |
| `development` | Branch integrasi seluruh fitur API melalui Pull Request. |
| `feature/api-member-dandi` | REST API & Fetch Zero-Reload modul Member. |
| `feature/api-rental-[nama]` | REST API & Fetch Zero-Reload modul Rental. |
| `feature/api-produk-[nama]` | REST API & Fetch Zero-Reload modul Produk. |
| `feature/api-computer-[nama]` | REST API & Fetch Zero-Reload modul Computer. |

Alur integrasi:
1. Buat branch fitur dari `development` → kerjakan & commit bertahap → push.
2. Buka **Pull Request** ke `development` + minimal 1 *Peer Code Review*.
3. Setelah semua modul tergabung dan diuji bersama, merge `development` ke `main` lalu buat tag:
   ```bash
   git checkout main
   git pull origin main
   git tag v2.0-milestone2
   git push origin --tags
   ```

## 👥 Anggota Kelompok & Pembagian Modul

| No | Nama Lengkap | NIM | Modul | GitHub |
|---|---|---|---|---|
| 1 | Dandi Prayata | 42530009 | Member (`/api/members`) | [@DandiPrayata-lgtm](https://github.com/DandiPrayata-lgtm) |
| 2 | [Nama Lengkap Ryan] | 42530033 | Rental (`/api/rentals`) | [@ryanthaaa](https://github.com/ryanthaaa) |
| 3 | [Nama Lengkap Bayu Trias] | 42530019 | Produk (`/api/produk`) | [@BayuuuTriasss](https://github.com/BayuuuTriasss) |
| 4 | [Nama Lengkap Rama] | 42530040 | Computer (`/api/computers`) | [@ramadiputra01](https://github.com/ramadiputra01) |

## 📄 Lisensi

Project ini dikembangkan untuk keperluan pembelajaran dan penyelesaian tugas perkuliahan.

**Developed by Kelompok 1 AmbaLord.**