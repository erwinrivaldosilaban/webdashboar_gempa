[README.md](https://github.com/user-attachments/files/37075530/README.md)
# Dasbor Gempa Indonesia (2023–2025)

> Dasbor interaktif yang memvisualisasikan 540 gempa bermagnitudo 5,0 ke atas di Indonesia dan sekitarnya selama 2023–2025, dengan data dari USGS Earthquake Catalog.

🌐 Demo: https://gempa-di-indonesia.vercel.app/

📁 Repository: https://github.com/erwinrivaldosilaban/webdashboar_gempa

## Isi Dashboard

- Peta: Peta Sebaran Gempa — lokasi 540 gempa menurut kedalaman dan magnitudo, beserta batas lempeng dan provinsi
- Chart 1: Jumlah Gempa per Bulan (line chart) — perbandingan jumlah gempa bulanan tahun 2023, 2024, dan 2025
- Chart 2: Proporsi Kedalaman (doughnut chart) — porsi gempa dangkal, menengah, dan dalam
- Chart 3: Jumlah per Provinsi Terdekat (bar chart) — peringkat jumlah gempa menurut provinsi terdekat dari episentrum
- Chart 4: Magnitudo dan Kedalaman (scatter plot) — hubungan magnitudo dengan kedalaman per kelompok wilayah
- Fitur interaktif: tooltip, filter (tahun, provinsi, kedalaman, magnitudo), klik legenda, layer peta, dan klik provinsi untuk memfilter grafik lain
- Animasi: entrance Chart.js, count-up angka KPI, CSS fade-in, dan pemutaran garis waktu pada peta

## Sumber Data

- Nama dataset: USGS Earthquake Catalog (gempa M5,0+, 1 Januari 2023 – 31 Desember 2025, waktu UTC)
- URL sumber: https://earthquake.usgs.gov/earthquakes/search/
- Batas lempeng: Bird (2003), PB2002 — https://github.com/fraxen/tectonicplates
- Peta wilayah: Natural Earth — https://www.naturalearthdata.com/

## Cara Jalankan di Lokal

Proyek ini berupa web statis, jadi tidak perlu `npm install`. Data JSON dimuat dengan `fetch()`, sehingga halaman harus dibuka lewat server lokal, bukan dengan klik dua kali `index.html`. Chart.js dan Leaflet sudah tersedia di folder `vendor`, jadi koneksi internet hanya dipakai untuk memuat font.

Unduh proyeknya terlebih dahulu:

```bash
git clone https://github.com/erwinrivaldosilaban/webdashboar_gempa.git
cd webdashboar_gempa
```

**Cara 1: VS Code**

Buka folder proyek, klik kanan `index.html`, lalu pilih **Open with Live Server**.

**Cara 2: Python**

```bash
python -m http.server 8000
# Buka http://localhost:8000
```

## Struktur File

```
├── index.html          ← halaman utama
├── css/
│   └── style.css       ← tampilan
├── js/
│   └── app.js          ← logika peta, grafik, dan filter
├── data/
│   ├── gempa.json      ← data 540 gempa
│   └── peta.json       ← batas negara, provinsi, dan lempeng
├── vendor/
│   ├── chart.js/       ← library Chart.js
│   └── leaflet/        ← library Leaflet dan Leaflet.heat
└── README.md
```

## Teknologi

- Chart.js 4.4.9 (visualisasi grafik)
- Leaflet 1.9.4 dan Leaflet.heat 0.2.0 (peta interaktif)
- HTML + CSS + JavaScript
- Vercel (deployment)

## Anggota Kelompok 9

- Afif Rijal Azzami (2311102235)
- Siti Madina Halim Siregar (2311102243)
- Erwin Rivaldo Silaban (2311102248)
- Afra Lintang Maharani (2311102258)
- Syahrul Romadhoni (2311102261)
