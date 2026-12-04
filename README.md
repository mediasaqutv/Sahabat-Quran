# WEB SAQU

Struktur dasar proyek web menggunakan **React**, **JavaScript**, **Vite**, **React Router**, dan **Tailwind CSS v4**.

## Struktur Folder

```text
WEB-SAQU/
├── public/                 # Aset statis publik (favicon, robots.txt, dll.)
├── src/
│   ├── assets/             # Gambar, font, atau ikon lokal yang di-import di kode
│   │   └── images/
│   ├── components/
│   │   ├── common/         # Komponen UI reusable (Button, Container, Card, dll.)
│   │   ├── layout/         # Kerangka halaman (MainLayout, Navbar, Footer)
│   │   └── sections/       # Bagian/section halaman (HeroSection, dll.)
│   ├── context/            # State global menggunakan React Context
│   ├── data/               # Data statis / konfigurasi menu & konten awal
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Halaman utama sesuai route
│   ├── routes/             # Konfigurasi routing aplikasi
│   ├── services/           # Integrasi API / HTTP client
│   ├── styles/             # Stylesheet global & konfigurasi tema Tailwind
│   ├── utils/              # Fungsi helper (formatter, validator, dll.)
│   ├── App.jsx             # Root component
│   └── main.jsx            # Entry point aplikasi
├── .env.example            # Contoh environment variables
├── index.html              # Template HTML Vite
├── jsconfig.json           # Alias path `@/*` untuk editor
├── package.json            # Dependencies & npm scripts
└── vite.config.js          # Konfigurasi Vite + React + Tailwind CSS
```

## Menjalankan Proyek

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
npm run preview
```
