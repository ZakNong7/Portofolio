export type Discipline = 'semua' | 'web' | 'mobile' | 'riset'

export interface ArchitectureNode {
  label: string
  detail: string
}

export interface TradeoffItem {
  decision: string
  reason: string
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  discipline: Exclude<Discipline, 'semua'>
  disciplineLabel: string
  year: string
  repoUrl: string
  liveUrl?: string
  stack: string[]
  plateKind: 'cyber-flow' | 'airus-audio' | 'decko-rbac' | 'kost-mvc' | 'bullet-trajectory'
  role: string
  verifiedProof: string
  summary: string
  problem: string
  solution: string[]
  tradeoffs: TradeoffItem[]
  architectureNodes: ArchitectureNode[]
  contribution: string[]
  limits: string
  layout: 'feature' | 'wide' | 'narrow'
}

export interface ContributionPillar {
  id: string
  area: string
  howIHelp: string
  evidenceLabel: string
  projectId: string
}

export interface ArchiveEntry {
  name: string
  stack: string
  note: string
  repoUrl: string
  liveUrl?: string
}

export const PROFILE = {
  fullName: 'Ahmad Zakky Nurfauzan',
  shortName: 'Zakky Nurfauzan',
  roleHeadline: 'Full-Stack Web, Android Native & Data Engineering',
  handle: '@ZakNong7',
  githubUrl: 'https://github.com/ZakNong7',
  linkedinUrl: 'https://www.linkedin.com/in/ahmad-zakky-nurfauzan-95a230334/',
  email: 'ahmadzakky2862@gmail.com',
  location: 'Bandung Barat, Jawa Barat',
  education: 'D4 Teknik Informatika, Universitas Logistik dan Bisnis Internasional (ULBI)',
  availability: 'Terbuka untuk magang, kerja penuh waktu, dan kolaborasi proyek.',
} as const

export const VERIFIED_COUNTS = [
  { label: 'Repositori publik GitHub', value: '19' },
  { label: 'Studi kasus utama terverifikasi', value: '5' },
  { label: 'Proyek arsip terbuka', value: '4' },
] as const

export const DISCIPLINES: { id: Discipline; label: string }[] = [
  { id: 'semua', label: 'Semua karya' },
  { id: 'riset', label: 'Riset & data' },
  { id: 'web', label: 'Web & sistem' },
  { id: 'mobile', label: 'Android & game' },
]

export const CONTRIBUTIONS: ContributionPillar[] = [
  {
    id: 'backend-web',
    area: 'Aplikasi web dan kontrol akses',
    howIHelp:
      'Membangun fitur web utuh dari skema basis data, otorisasi peran di sisi server, hingga antarmuka kerja yang bisa dipakai tim sehari-hari.',
    evidenceLabel: 'Lihat Decko & kost-zone',
    projectId: 'decko',
  },
  {
    id: 'android-native',
    area: 'Android dan integrasi native C++',
    howIHelp:
      'Menghubungkan antarmuka Jetpack Compose dengan pemrosesan tingkat rendah via JNI/NDK serta memporting logika game ke perangkat mobile.',
    evidenceLabel: 'Lihat Airus',
    projectId: 'airus',
  },
  {
    id: 'data-rigor',
    area: 'Evaluasi dataset dan validasi model',
    howIHelp:
      'Memeriksa kualitas data, mencegah kebocoran latih-uji pada deret waktu, dan membandingkan model terhadap baseline naif sebelum mengambil kesimpulan.',
    evidenceLabel: 'Lihat cyber-log-evaluation',
    projectId: 'cyber-log-evaluation',
  },
  {
    id: 'reproducibility',
    area: 'Reproducibility dan kesiapan rilis',
    howIHelp:
      'Menyiapkan skrip replikasi, migrasi otomatis database, konfigurasi Docker Compose, dan berkas deployment agar rekan tim bisa menjalankan proyek tanpa menebak.',
    evidenceLabel: 'Lihat arsitektur Decko',
    projectId: 'decko',
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cyber-log-evaluation',
    title: 'cyber-log-evaluation',
    subtitle: 'Evaluasi kritis dataset keamanan siber publik (JuTISI, SINTA 3)',
    discipline: 'riset',
    disciplineLabel: 'Riset & data',
    year: '2026',
    repoUrl: 'https://github.com/ZakNong7/cyber-log-evaluation',
    stack: ['Python', 'Chi-Square & KS', 'Walk-Forward CV', 'LaTeX'],
    plateKind: 'cyber-flow',
    role: 'Penulis & peneliti tunggal',
    verifiedProof: '17 commit @ZakNong7, naskah PDF/DOCX, 4 grafik publikasi',
    summary:
      'Pipeline audit statistik dan peramalan deret waktu pada 40.000 log keamanan siber Kaggle selama 1.380 hari kalender, dirancang tanpa kebocoran data latih-uji.',
    problem:
      'Banyak laporan memakai pengacakan data temporal sehingga menghasilkan estimasi performa semu pada log keamanan siber publik.',
    solution: [
      'Memisahkan data secara kronologis 80/20 (1.104 hari latih, 276 hari uji) tanpa pengacakan dan menghitung batas IQR serta skala fitur hanya dari data latih.',
      'Menjalankan uji Chi-Square dan Kolmogorov-Smirnov dengan koreksi Bonferroni (alpha 0,0038), uji dispersi Poisson, ACF, Ljung-Box, Mann-Kendall, dan Kruskal-Wallis.',
      'Membandingkan regresi polinomial derajat 1 sampai 3 serta Random Forest (300 pohon) terhadap baseline naif konstan dan tebakan acak seragam.',
    ],
    tradeoffs: [
      {
        decision: 'Pembagian kronologis 80/20 (tanpa shuffling)',
        reason: 'Lebih ketat dan realistis untuk deret waktu dibandingkan random split yang membocorkan pola masa depan ke data latih.',
      },
      {
        decision: 'Koreksi Bonferroni pada 13 uji univariat',
        reason: 'Menekan peluang false positive saat menguji banyak fitur sekaligus meski ambang signifikansi menjadi lebih konservatif (alpha 0,0038).',
      },
    ],
    architectureNodes: [
      {
        label: '1. Audit distribusi',
        detail: 'Memeriksa 40.000 log (0 duplikat, 0 timestamp rusak) dan menguji keseragaman 13 fitur terhadap distribusi acak.',
      },
      {
        label: '2. Uji struktur temporal',
        detail: 'Agregasi frekuensi serangan harian, uji dispersi Poisson, autokorelasi ACF lag 1 sampai 40, Ljung-Box, Mann-Kendall, dan Kruskal-Wallis.',
      },
      {
        label: '3. Split train-only murni',
        detail: 'Data latih 1.104 hari dan data uji 276 hari. Batas clipping IQR serta skala fitur dihitung murni dari data latih.',
      },
      {
        label: '4. Uji vs baseline naif',
        detail: 'Regresi polinomial (walk-forward 5-lipatan) dan Random Forest 300 pohon dibanding tebakan acak seragam 1/3.',
      },
    ],
    contribution: [
      'Seluruh 17 commit kode sumber, skrip gambar publikasi, dan naskah LaTeX/DOCX dikerjakan langsung pada repositori ini.',
      'Temuan tercatat: 12 dari 13 fitur konsisten dengan distribusi seragam acak, R² out-of-sample polinomial negatif, dan akurasi Random Forest (~0,33) setara tebakan acak (uji binomial p > 0,35).',
    ],
    limits:
      'Hasil audit terbatas pada satu dataset publik (Team Incribo). Metode yang sama bisa diterapkan pada log produksi nyata yang memiliki korelasi serangan asli.',
    layout: 'feature',
  },
  {
    id: 'airus',
    title: 'Airus',
    subtitle: 'Pemutar musik lossless Android dengan decoder native libFLAC',
    discipline: 'mobile',
    disciplineLabel: 'Android & game',
    year: '2026',
    repoUrl: 'https://github.com/ZakNong7/Airus',
    stack: ['Kotlin', 'Java', 'C++', 'JNI / NDK', 'Jetpack Compose', 'Room'],
    plateKind: 'airus-audio',
    role: 'Pengembang Android & native tunggal',
    verifiedProof: '6 commit @ZakNong7 (Kotlin, Java, C++, CMake)',
    summary:
      'Pemutar musik Android yang memisahkan antarmuka deklaratif Jetpack Compose dari mesin decoding audio C++ berbasis libFLAC melalui jembatan JNI.',
    problem:
      'Pemutaran audio lossless membutuhkan jalur decoding yang stabil dan hemat sumber daya tanpa membebani lapisan antarmuka pengguna.',
    solution: [
      'Menempatkan implementasi native decoder di app/src/main/cpp memakai libFLAC dan kompilasi Android NDK dengan CMake.',
      'Menyusun metadata lagu, album, artis, genre, dan playlist kustom menggunakan Room Persistence Library dengan arsitektur MVVM.',
      'Menambahkan equalizer multi-band dengan penyimpanan preset dan antarmuka Material 3.',
    ],
    tradeoffs: [
      {
        decision: 'Decoder C++ libFLAC via JNI/NDK',
        reason: 'Memberi efisiensi pemrosesan audio lossless tingkat rendah, dengan konsekuensi setup build membutuhkan NDK dan CMake.',
      },
      {
        decision: 'Jetpack Compose + MVVM + Room',
        reason: 'Memisahkan state layar dari sinkronisasi metadata media lokal sehingga kode lebih mudah diuji dan dirawat.',
      },
    ],
    architectureNodes: [
      {
        label: 'FLAC source',
        detail: 'Berkas audio lossless dibaca dari penyimpanan perangkat tanpa kompresi ulang.',
      },
      {
        label: 'libFLAC C++ (JNI)',
        detail: 'Mesin decoding di app/src/main/cpp dikompilasi via Android NDK dan CMake untuk menjaga integritas bit sinyal.',
      },
      {
        label: 'Equalizer',
        detail: 'Penyesuaian multi-band dengan preset kustom sebelum sinyal dikirim ke output perangkat.',
      },
      {
        label: 'Compose & Room DB',
        detail: 'Antarmuka deklaratif Material 3 membaca katalog lagu, album, artis, genre, dan playlist dari database lokal.',
      },
    ],
    contribution: [
      'Seluruh 6 commit di repositori ini ditulis langsung oleh Ahmad Zakky Nurfauzan, mencakup integrasi Kotlin, Java, C++, dan CMake.',
    ],
    limits:
      'Proyek Android lokal yang membutuhkan Android Studio, SDK 34+, dan NDK untuk kompilasi; berkas APK rilis publik belum ditautkan di repositori.',
    layout: 'wide',
  },
  {
    id: 'decko',
    title: 'Decko',
    subtitle: 'Ruang kerja Kanban real-time dengan RBAC 4 tingkat',
    discipline: 'web',
    disciplineLabel: 'Web & sistem',
    year: '2026',
    repoUrl: 'https://github.com/ZakNong7/Decko',
    stack: ['React', 'Vite', 'Node.js', 'Express', 'Socket.io', 'PostgreSQL', 'Docker'],
    plateKind: 'decko-rbac',
    role: 'Pengembang full-stack',
    verifiedProof: 'Repo publik @ZakNong7 lengkap dengan Dockerfile & skrip setup',
    summary:
      'Aplikasi manajemen tugas visual berhierarki Workspace, Board, List, dan Card dengan otorisasi empat peran di server serta sinkronisasi real-time.',
    problem:
      'Kolaborasi papan tugas mudah mengalami konflik urutan kartu dan kebocoran hak akses jika validasi hanya ditaruh di antarmuka.',
    solution: [
      'Menegakkan peran Owner, Admin, Member, dan Observer di sisi backend dengan JWT dan Bcrypt.',
      'Mengelola pembaruan urutan drag-and-drop massal di dalam transaksi PostgreSQL (BEGIN, COMMIT, ROLLBACK) dan menyebarkan perubahan lewat Socket.io.',
      'Menyertakan auto-migration saat server hidup, skrip start-decko.sh, serta Docker Compose dengan reverse proxy Nginx.',
    ],
    tradeoffs: [
      {
        decision: 'Validasi RBAC kaku di backend',
        reason: 'Menutup celah perubahan data oleh akun Observer atau Member melalui request API langsung, bukan hanya menyembunyikan tombol di UI.',
      },
      {
        decision: 'Transaksi PostgreSQL pada batch-update',
        reason: 'Mencegah anomali urutan kartu saat beberapa perubahan dikirim berdekatan sebelum di-broadcast lewat Socket.io.',
      },
    ],
    architectureNodes: [
      {
        label: 'Client React + DnD',
        detail: 'Antarmuka Kanban berbasis React, Vite, Axios, dan @hello-pangea/dnd yang dijalankan di balik Nginx.',
      },
      {
        label: 'Backend RBAC & JWT',
        detail: 'Express.js memvalidasi peran Owner, Admin, Member, dan Observer pada tiap mutasi workspace, list, dan card.',
      },
      {
        label: 'Socket.io Sync',
        detail: 'Perubahan kartu, kolom, dan komentar langsung disebarkan ke seluruh anggota papan yang sedang terbuka.',
      },
      {
        label: 'PostgreSQL + Docker',
        detail: 'Auto-migration skema saat server mulai dan stack produksi terisolasi dalam docker-compose.',
      },
    ],
    contribution: [
      'Seluruh struktur kode dan dokumentasi setup tim pada repositori ini diunggah oleh akun ZakNong7.',
    ],
    limits:
      'Checklist subtask, pencarian global workspace, audit log aktivitas, pengingat tenggat, dan soft delete masih tertulis di daftar rencana pengembangan README.',
    layout: 'narrow',
  },
  {
    id: 'kost-zone',
    title: 'kost-zone',
    subtitle: 'Aplikasi web pengelolaan kos full-stack berbasis Laravel',
    discipline: 'web',
    disciplineLabel: 'Web & sistem',
    year: '2026',
    repoUrl: 'https://github.com/ZakNong7/kost-zone',
    stack: ['Laravel', 'PHP', 'Blade', 'JavaScript', 'CSS'],
    plateKind: 'kost-mvc',
    role: 'Pengembang full-stack tunggal',
    verifiedProof: '15 commit @ZakNong7 (routes, guards, Admin, Procfile)',
    summary:
      'Platform web pencarian dan pengelolaan kos dengan pemisahan guard autentikasi pemilik, area admin, CRUD unit kos, dan konfigurasi deployment.',
    problem:
      'Pengelola kos membutuhkan satu alur web sederhana untuk menambah, mengubah, mengaktifkan, dan menonaktifkan daftar hunian secara rapi dari perangkat seluler maupun desktop.',
    solution: [
      'Memisahkan rute publik, guard guest:owner dan auth:owner, serta namespace controller Admin di Laravel.',
      'Menerapkan CRUD KostController lengkap dengan aksi toggleActive, modal konfirmasi baru, dan penyesuaian tampilan responsif.',
      'Menyiapkan Procfile, pemaksaan HTTPS produksi, serta penyesuaian penyimpanan gambar cloud untuk deployment Railway.',
    ],
    tradeoffs: [
      {
        decision: 'Guard terpisah guest:owner & auth:owner',
        reason: 'Memisahkan sesi pemilik kos dari pengunjung publik dan controller Admin sehingga hak akses lebih mudah diaudit.',
      },
      {
        decision: 'Server-rendered Blade + responsif mobile',
        reason: 'Cepat dibangun dan dirawat untuk aplikasi CRUD katalog hunian tanpa kompleksitas API terpisah.',
      },
    ],
    architectureNodes: [
      {
        label: 'Rute publik',
        detail: 'HomeController menyajikan daftar kos aktif bagi calon penyewa tanpa kewajiban login.',
      },
      {
        label: 'Auth pemilik',
        detail: 'Middleware guest:owner mengatur login dan register sebelum masuk ke area pengelolaan pemilik.',
      },
      {
        label: 'CRUD Kost & toggle',
        detail: 'KostController di balik auth:owner menangani tambah, ubah, hapus, dan aktif/nonaktif unit hunian.',
      },
      {
        label: 'Namespace Admin',
        detail: 'Controller terpisah khusus moderasi dan konfigurasi Procfile dengan HTTPS produksi.',
      },
    ],
    contribution: [
      'Seluruh 15 commit di repositori ini ditulis oleh akun ZakNong7.',
    ],
    limits:
      'Tautan demo Railway aktif tidak tercantum di metadata repositori saat audit, jadi bukti utama tersedia pada kode sumber dan riwayat commit.',
    layout: 'narrow',
  },
  {
    id: 'bullet-hell',
    title: 'Bullet_Hell',
    subtitle: 'Porting game arcade dari Greenfoot ke Android LibGDX',
    discipline: 'mobile',
    disciplineLabel: 'Android & game',
    year: '2026',
    repoUrl: 'https://github.com/ZakNong7/Bullet_Hell',
    stack: ['Java', 'LibGDX', 'Android', 'Gradle'],
    plateKind: 'bullet-trajectory',
    role: 'Pengembang game & porting Android',
    verifiedProof: '8 commit porting Android + 4 commit versi Greenfoot awal',
    summary:
      'Adaptasi game shooter bullet-hell portrait 5 stage dari proyek desktop Greenfoot ke Android dengan mekanik slow motion dan bos 3 fase.',
    problem:
      'Kontrol keyboard WASD dan Shift dari versi Greenfoot tidak cocok dimainkan dengan satu jari di layar sentuh.',
    solution: [
      'Memetakan ulang siklus Actor/World Greenfoot ke Screen dan metode update() / render() pada LibGDX.',
      'Mengganti kontrol desktop dengan drag sentuh di bagian bawah layar, tembakan otomatis, dan tombol tahan slow motion berenergi.',
      'Menyusun 5 stage bertingkat, pemulihan HP antar stage, audio latar per adegan, dan bos akhir tiga fase.',
    ],
    tradeoffs: [
      {
        decision: 'Auto-shoot + tombol tahan slow motion',
        reason: 'Menjaga layar sentuh tetap nyaman dimainkan dengan satu tangan saat pola peluru padat.',
      },
      {
        decision: 'Orientasi portrait & kelas render ringan',
        reason: 'Menyesuaikan rasio ponsel umum dan menjaga performa tetap stabil di perangkat Android spesifikasi rendah.',
      },
    ],
    architectureNodes: [
      {
        label: 'Loop Screen LibGDX',
        detail: 'Menggantikan Greenfoot.setWorld() dan act() menjadi game.setScreen() dengan siklus update() / render().',
      },
      {
        label: 'Input sentuh',
        detail: 'Input.isTouched() dan Unproject dipakai untuk menerjemahkan drag jari menjadi gerakan pesawat.',
      },
      {
        label: '5 stage & bos 3 fase',
        detail: 'Progresi kesulitan meningkat dengan jenis musuh berbeda, pemulihan HP antar stage, dan bos puncak.',
      },
      {
        label: 'Audio per adegan',
        detail: 'GreenfootSound diganti Music & Sound LibGDX untuk musik latar dan efek tiap scene.',
      },
    ],
    contribution: [
      'Konsep awal Greenfoot dan seluruh 8 commit porting Android LibGDX dikerjakan oleh Ahmad Zakky Nurfauzan. Aset suara dan visual pendukung tercatat berasal dari Pixabay dan alat bantu eksternal di README.',
    ],
    limits:
      'Papan skor tertinggi, efek getar, partikel, dan power-up masih berstatus rencana lanjutan di README.',
    layout: 'wide',
  },
]

export const ARCHIVE_ENTRIES: ArchiveEntry[] = [
  {
    name: 'retroplayz',
    stack: 'HTML, CSS',
    note: 'Situs katalog game arcade retro dengan demo langsung di GitHub Pages.',
    repoUrl: 'https://github.com/ZakNong7/retroplayz',
    liveUrl: 'https://zaknong7.github.io/retroplayz/',
  },
  {
    name: 'bullet-hell-greenfoot',
    stack: 'Java, Greenfoot',
    note: 'Versi desktop awal sebelum diporting ke Android LibGDX.',
    repoUrl: 'https://github.com/ZakNong7/bullet-hell-greenfoot',
  },
  {
    name: 'Bubble-binary',
    stack: 'Java',
    note: 'Implementasi algoritma Bubble Sort berflag optimasi dan Binary Insertion Sort.',
    repoUrl: 'https://github.com/ZakNong7/Bubble-binary',
  },
  {
    name: 'zackproject2',
    stack: 'HTML, CSS, JavaScript',
    note: 'Eksperimen landing page statis dengan slider galeri dan tata letak responsif.',
    repoUrl: 'https://github.com/ZakNong7/zackproject2',
  },
]

export interface TimelineStep {
  period: string
  title: string
  context: string
  detail: string
  projectIds: string[]
}

export interface SkillGroup {
  category: string
  skills: { name: string; projectId: string; proof: string }[]
}

export const JOURNEY_TIMELINE: TimelineStep[] = [
  {
    period: 'Fondasi Akademik',
    title: 'D4 Teknik Informatika, ULBI',
    context: 'Bandung Barat, Jawa Barat',
    detail:
      'Membangun fondasi rekayasa perangkat lunak, struktur data, algoritma pengurutan (Bubble-binary), antarmuka web dasar (retroplayz), serta logika pemrograman berorientasi objek (bullet-hell-greenfoot).',
    projectIds: [],
  },
  {
    period: 'Sistem Web & Mobile',
    title: 'Full-Stack Web, RBAC & Porting Android',
    context: 'Decko, kost-zone, Bullet_Hell',
    detail:
      'Merancang aplikasi manajemen tugas real-time (React, Express, Socket.io, PostgreSQL, Docker) dengan otorisasi 4 peran di backend, aplikasi Laravel multi-guard, serta porting game arcade dari Greenfoot ke Android LibGDX.',
    projectIds: ['decko', 'kost-zone', 'bullet-hell'],
  },
  {
    period: 'Native C++ & Riset',
    title: 'Audio Lossless JNI/NDK & Evaluasi Dataset SINTA 3',
    context: 'Airus, cyber-log-evaluation (2026)',
    detail:
      'Menghubungkan Jetpack Compose dengan decoder C++ libFLAC lewat Android NDK/JNI, serta menyusun audit statistik 40.000 log keamanan siber menggunakan pembagian kronologis 80/20 murni untuk publikasi JuTISI.',
    projectIds: ['airus', 'cyber-log-evaluation'],
  },
]

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Web & Backend',
    skills: [
      { name: 'React & Vite', projectId: 'decko', proof: 'Antarmuka Kanban real-time Decko' },
      { name: 'Node.js & Express', projectId: 'decko', proof: 'REST API + validasi RBAC 4 peran' },
      { name: 'PostgreSQL', projectId: 'decko', proof: 'Transaksi batch-update & auto-migration' },
      { name: 'Socket.io', projectId: 'decko', proof: 'Sinkronisasi papan kolaborasi live' },
      { name: 'Laravel & PHP', projectId: 'kost-zone', proof: 'Multi-guard auth:owner & Admin' },
    ],
  },
  {
    category: 'Android & Native',
    skills: [
      { name: 'Kotlin & Compose', projectId: 'airus', proof: 'UI Material 3 + arsitektur MVVM' },
      { name: 'C++ & JNI / NDK', projectId: 'airus', proof: 'Decoder audio lossless libFLAC native' },
      { name: 'Room Database', projectId: 'airus', proof: 'Katalog lagu, album, artis, playlist' },
      { name: 'Java & LibGDX', projectId: 'bullet-hell', proof: 'Porting 5-stage shooter ke Android' },
    ],
  },
  {
    category: 'Riset & Validasi Data',
    skills: [
      { name: 'Python Statistik', projectId: 'cyber-log-evaluation', proof: 'Audit 40.000 log & 13 fitur' },
      { name: 'Walk-Forward CV', projectId: 'cyber-log-evaluation', proof: 'Split kronologis 80/20 tanpa leak' },
      { name: 'Chi-Square & KS', projectId: 'cyber-log-evaluation', proof: 'Koreksi Bonferroni (alpha 0,0038)' },
      { name: 'LaTeX & Grafik', projectId: 'cyber-log-evaluation', proof: 'Naskah publikasi JuTISI SINTA 3' },
    ],
  },
  {
    category: 'Rilis & Reproducibility',
    skills: [
      { name: 'Docker Compose', projectId: 'decko', proof: 'Stack produksi + reverse proxy Nginx' },
      { name: 'JWT & Bcrypt', projectId: 'decko', proof: 'Autentikasi & otorisasi sisi server' },
      { name: 'CMake & Gradle', projectId: 'airus', proof: 'Kompilasi silang native Android NDK' },
      { name: 'Railway / Procfile', projectId: 'kost-zone', proof: 'Konfigurasi HTTPS & deploy web' },
    ],
  },
]

export const HONEST_NOTE = {
  repoName: 'panetra',
  repoUrl: 'https://github.com/ZakNong7/panetra',
  text: 'Repo panetra tidak dimasukkan sebagai karya solo. Riwayat commit menampilkan v1 dari akun @ZakNong7, sementara v2 di-push oleh akun dikafvee dan README-nya mencantumkan dua nama anggota Kelompok 7 lain.',
}
