# Portofolio Ahmad Zakky Nurfauzan (@ZakNong7)

Situs portofolio web pribadi milik **Ahmad Zakky Nurfauzan**, mahasiswa D4 Teknik Informatika di Universitas Logistik dan Bisnis Internasional (ULBI), Bandung Barat, Jawa Barat.

Situs langsung (GitHub Pages): https://zaknong7.github.io/Portofolio/

## Apa yang Ada di Situs Ini

Setiap proyek, peran, grafik riset, dan batasan teknis pada portofolio ini ditautkan langsung ke kode publik di GitHub [@ZakNong7](https://github.com/ZakNong7) tanpa angka rekaan atau testimoni buatan.

- **Tema Siang dan Malam (*Kertas Siang* / *Tinta Malam*):** Enam bagian halaman memakai pasangan latar *Shin-Hanga* siang dan malam yang selaras piksel per piksel (Gunung Fuji & Danau Kawaguchiko, Hutan Bambu Arashiyama, Pegunungan & Pagoda Hakone, Taman Zen Kyoto, Kabut Sungai Sumida, serta Cakrawala Tokyo).
- **WebGL & Kanvas Interaktif:** Shader GLSL Gunung Fuji dengan riak air waktu nyata, kabut pegunungan, dan 340 kelopak sakura 3D; galeri horizontal dengan 5 demo proyek langsung; serta kanvas pantulan Sungai Sumida di bagian kontak.
- **Mode Ringkas HR & Cetak CV PDF:** Tampilan tabel eksekutif untuk memindai seluruh proyek secara cepat dan lembar ringkasan CV A4 siap cetak (`window.print()`).
- **Audio Lofi Siang & Malam:** Mesin Web Audio akustik Jepang (Koto Karplus-Strong, felt Rhodes, dan efek suara *shoji* pembuka) yang bisa dimatikan atau diganti dengan berkas `.mp3` lokal melalui `public/audio/manifest.json`.

## Lima Studi Kasus Utama

| Proyek | Fokus | Stack Utama | Repositori |
| :--- | :--- | :--- | :--- |
| **cyber-log-evaluation** | Audit statistik 40.000 log keamanan siber tanpa kebocoran temporal (JuTISI, SINTA 3) | Python, Chi-Square & KS, Walk-Forward CV, LaTeX | [ZakNong7/cyber-log-evaluation](https://github.com/ZakNong7/cyber-log-evaluation) |
| **Airus** | Pemutar audio lossless Android dengan decoder native C++ `libFLAC` | Kotlin, Java, C++, JNI/NDK, Jetpack Compose, Room | [ZakNong7/Airus](https://github.com/ZakNong7/Airus) |
| **Decko** | Ruang kerja Kanban real-time dengan otorisasi RBAC 4 peran di server | React, Vite, Express, Socket.io, PostgreSQL, Docker | [ZakNong7/Decko](https://github.com/ZakNong7/Decko) |
| **kost-zone** | Aplikasi pengelolaan kos full-stack dengan guard `owner` dan `Admin` terpisah | Laravel, PHP, Blade, JavaScript, CSS | [ZakNong7/kost-zone](https://github.com/ZakNong7/kost-zone) |
| **Bullet_Hell** | Porting game shooter 5 stage dari desktop Greenfoot ke Android layar sentuh | Java, LibGDX, Android, Gradle | [ZakNong7/Bullet_Hell](https://github.com/ZakNong7/Bullet_Hell) |

Catatan atribusi: repositori kelompok `panetra` dipisahkan secara eksplisit pada bagian arsip agar batasan kontribusi tetap transparan.

## Stack Teknis Portofolio

- React 19 + TypeScript + Vite 7
- Tailwind CSS v4
- Framer Motion 12 + Lenis (smooth scroll)
- Three.js (GLSL fragment shader & instanced 3D sakura petals)
- Web Audio API (soundscape prosedural + dukungan trek `.mp3` lokal)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi dan pratinjau lokal:

```bash
npm run build
npm run preview
```

Untuk mengganti musik latar dengan rekaman `.mp3` sendiri, simpan `day.mp3` dan `night.mp3` di folder `public/audio/` lalu isi jalurnya di `public/audio/manifest.json`.

## Deployment Otomatis (GitHub Pages)

Workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) otomatis menjalankan build produksi (`VITE_BASE_URL=/Portofolio/`) dan men-deploy ke GitHub Pages setiap kali ada push ke cabang `main`.

Jika GitHub Pages belum aktif pada repositori, buka **Settings > Pages > Build and deployment > Source** lalu pilih **GitHub Actions**.

## Kontak

- Email: ahmadzakky2862@gmail.com
- LinkedIn: https://www.linkedin.com/in/ahmad-zakky-nurfauzan-95a230334/
- GitHub: https://github.com/ZakNong7
