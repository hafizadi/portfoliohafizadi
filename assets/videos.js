/* Daftar video portfolio.
   Menambah video: taruh file di assets/video/, thumbnail di assets/poster/,
   preview pendek (opsional) di assets/preview/, semuanya dengan nama = id,
   lalu tambahkan satu entri di bawah. */
/* sec = section halaman ("motion" atau "editing"). vertical = video 9:16. */
window.VIDEO_GROUPS = [
  { sec: "motion", key: "opening", label: "Opening & Event" },
  { sec: "motion", key: "kv", label: "Key Visual & LED" },
  { sec: "motion", key: "promo", label: "Iklan & Promo" },
  { sec: "motion", key: "explainer", label: "Explainer" },
  { sec: "motion", key: "story", label: "Story Vertikal", vertical: true },
  { sec: "editing", key: "event", label: "After Event" },
  { sec: "editing", key: "company", label: "Video Perusahaan & Booth" },
  { sec: "editing", key: "drone", label: "Drone & Aerial" },
  { sec: "editing", key: "ai", label: "AI Video Editing" },
  { sec: "editing", key: "reels", label: "Konten Vertikal", vertical: true }
];

window.VIDEOS = [
  { id: "telkomsel-iqiyi-opening", g: "opening", t: "Telkomsel × iQIYI Opening", dur: 75, d: "Video pembuka untuk kolaborasi Telkomsel dan iQIYI." },
  { id: "opening-dj-moskilove", g: "opening", t: "Opening DJ Moskilove", dur: 51, d: "Video pembuka dengan visual luar angkasa, bawah laut, dan lautan, dipandu teks narasi." },
  { id: "parrot-opening-ceremony", g: "opening", t: "Parrot Opening Ceremony", dur: 61, d: "Opening ceremony Parrot: partikel emas, teks pembuka, dan perkenalan tim chef." },
  { id: "telkomsel-enterprise-opening", g: "opening", t: "Telkomsel Enterprise Opening", dur: 52, d: "Video pembuka Telkomsel Enterprise untuk acara kolaborasi ekosistem keuangan digital di Bali, 2024." },
  { id: "asosiasi-mbg-opening", g: "opening", t: "Asosiasi MBG Opening", dur: 31, d: "Animasi pembuka Halal Bi Halal Asosiasi MBG Indonesia bertema lentera dan awan." },

  { id: "kv-telkomsel-iqiyi", g: "kv", t: "KV Telkomsel × iQIYI", dur: 10, d: "Key visual bergerak untuk acara Shining Collaboration, 2025." },
  { id: "kv-pln-nusantara", g: "kv", t: "KV PLN Nusantara", dur: 15, fit: true, d: "Key visual animasi Excellence Fest untuk PLN Nusantara Power Services." },
  { id: "kv-telkomsel-pandawa", g: "kv", t: "KV Telkomsel Pandawa", dur: 14, d: "Key visual Pandawa Project 2025 #TerdepanDanJuara, Yogyakarta." },
  { id: "kv-mbg", g: "kv", t: "KV Asosiasi MBG", dur: 15, d: "Key visual animasi Halal bi Halal Asosiasi MBG Indonesia, Surabaya 2026." },
  { id: "walikota-malang-funwalk", g: "kv", t: "Sambutan Walikota Malang", dur: 18, fit: true, d: "Visual layar lebar untuk sesi sambutan Walikota Malang." },

  { id: "animasi-food", g: "promo", t: "Food Motion Promo", dur: 15, d: "Promo makanan dengan burger, donat, dan bahan yang beterbangan." },
  { id: "animasi-product", g: "promo", t: "Product Showcase", dur: 29, d: "Showcase produk seperti headset, sneakers, dan jam tangan dalam satu gaya kartu." },
  { id: "shoes-promo", g: "promo", t: "Jonson Shoes Promo", dur: 5, d: "Iklan singkat sepatu dengan tipografi besar dan latar oranye." },

  { id: "explainer-top-mama", g: "explainer", t: "Top Mama Explainer", dur: 62, d: "Menjelaskan alur dan ekosistem Top Mama, dari brand dan pesanan sampai Mom Jastiper." },
  { id: "explainer-vpn", g: "explainer", t: "Cara Kerja VPN", dur: 30, d: "Menjelaskan bagaimana VPN melindungi data dari peretas." },
  { id: "explainer-edutech", g: "explainer", t: "EduTech Explainer", dur: 77, d: "Explainer tentang kendala kuliah daring dan aktivitas perkuliahan online." },
  { id: "explainer-dental-care", g: "explainer", t: "OrthoSmile Dental Care", dur: 544, d: "Edukasi pasien: panduan sebelum, saat, dan sesudah tindakan gigi." },
  { id: "explainer-kansai-paint", g: "explainer", t: "Kansai Paint", dur: 93, d: "Panduan penyimpanan material: cold storage, gudang tertutup, dan aturan susun." },

  { id: "story-open-flow", g: "story", t: "Open Flow · Ramadhan Holiday", dur: 10, d: "Versi story bergerak dari flyer program Ramadhan Holiday di Open Flow Bali." },
  { id: "story-alun-alun-ramadhan", g: "story", t: "Alun-Alun Ramadhan 2024", dur: 15, d: "Story animasi untuk acara Alun-Alun Ramadhan 2024." },
  { id: "story-bocoa-jimbaran", g: "story", t: "Bocoa Jimbaran", dur: 10, d: "Story promosi villa Bocoa di Jimbaran, Bali." },
  { id: "story-gym-direct-teaser", g: "story", t: "Gym Direct · Showroom Teaser", dur: 25, d: "Story teaser showroom Gym Direct dengan transisi glitch, sorotan rak dan mesin, ditutup logo brand." },
  { id: "story-gym-direct-discover", g: "story", t: "Gym Direct · Discover Harison", dur: 30, d: "Story pengenalan peralatan Harison: rangka baja, detail produk, dan caption penjelas." },

  { id: "after-event-telkomsel-rajawali", g: "event", t: "Telkomsel Divisi Rajawali", dur: 194, d: "Aftermovie divisi Rajawali: konvoi Simpati, footage drone persawahan, dan sesi kebersamaan." },
  { id: "after-event-telkomsel-area-2", g: "event", t: "Telkomsel Area 2", dur: 260, d: "Dokumentasi acara: sesi dalam ruangan, kegiatan luar ruang di kebun teh, dan foto bersama." },
  { id: "after-event-gojek", g: "event", t: "After Event Gojek", dur: 226, d: "Aftermovie dengan suasana mitra driver, footage udara, dan wawancara." },
  { id: "after-event-hipmi", g: "event", t: "After Event HIPMI", dur: 91, d: "Dokumentasi #HIPMIJATIMAKSI: kedatangan tamu, panggung, dan suasana ballroom." },
  { id: "after-event-outing-pln", g: "event", t: "Outing PLN", dur: 308, d: "Aftermovie outing: perjalanan, sesi bersama, malam hiburan, senam, dan foto bersama." },
  { id: "after-event-pln", g: "event", t: "Fit Walk PLN Nusantara", dur: 136, d: "Dokumentasi Fit Walk dan LiveFit PLN Nusantara Power Services." },
  { id: "after-event-soffel-enesis", g: "event", t: "Soffel × Enesis", dur: 102, d: "Dokumentasi acara launching gerakan berantas nyamuk." },

  { id: "video-clip-pln-nusantara", g: "company", t: "Video Klip PLN Nusantara", dur: 206, fit: true, d: "Video klip paduan suara karyawan dengan lirik di layar." },
  { id: "hut-pln-nusantara", g: "company", t: "HUT PLN Nusantara", dur: 60, d: "Video perjalanan perusahaan untuk HUT ke-24 PLN Nusantara Power Services." },
  { id: "video-asosiasi-mbg", g: "company", t: "Opening Asosiasi MBG", dur: 162, d: "Video pembuka dengan footage produksi, kegiatan lapangan, dan sebaran lokasi." },
  { id: "booth-dunia-games", g: "company", t: "Booth Dunia Games Telkomsel", dur: 51, d: "Video booth development Dunia Games Telkomsel di Cooltura Cirebon." },

  { id: "drone-olive-branch", g: "drone", t: "The Olive Branch · Drone View", dur: 43, d: "Pengambilan gambar drone di The Olive Branch, Taman Dayu: bangunan di punggung bukit, hutan hijau, dan cakrawala berkabut." },
  { id: "drone-tawangmangu", g: "drone", t: "Tawangmangu · Drone View", dur: 52, d: "Pengambilan gambar drone di Tawangmangu: sawah terasering, permukiman, dan perbukitan." },

  { id: "ai-produk-menyebar", g: "ai", ai: true, t: "Kenapa Produk Bisa Menyebar", dur: 419, d: "Video edukasi marketing dari buku The Tipping Point: kisah Hush Puppies, orang yang tepat, pesan yang nempel, dan konteks. Grafik, ikon, dan teks mengikuti pembicara." },
  { id: "ai-kebiasaan-baik", g: "ai", ai: true, t: "Kenapa Kebiasaan Baik Susah Bertahan", dur: 508, d: "Video edukasi dari buku Atomic Habits: goal dan sistem, habit loop, habit stacking, dan aturan dua menit, dengan motion graphic di tiap poin." },

  { id: "reel-c2-basic", g: "reels", t: "C2 Basic Outfitters", dur: 15, d: "Konten fashion vertikal untuk C2 Basic Outfitters." },
  { id: "reel-bakmie-saudagar", g: "reels", t: "Toko Bakmie Saudagar", dur: 21, d: "Reels kuliner: rekomendasi bakmie di Surabaya." },
  { id: "reel-bakmie-saudagar-pov", g: "reels", t: "Bakmie Saudagar · After Rain", dur: 16, d: "Reels POV makan di Toko Bakmie Saudagar setelah hujan." },
  { id: "reel-lets-play-christmas", g: "story", t: "Let's Play · Christmas", dur: 19, d: "Story vertikal bertema Natal: tas berjatuhan di atas latar kota bersalju, dibuka dengan teks pixel \"Let's Play\"." },
  { id: "reel-talking-head", g: "reels", t: "Talking Head · Infinite Creations", dur: 66, d: "Video talking head vertikal untuk Infinite Creations dengan caption kinetik per kata, tipografi serif aksen, dan sisipan layout poster hitam-putih." },
  { id: "reel-gym-direct-equipment", g: "reels", t: "Gym Direct · Equipment Detail", dur: 28, d: "Reels sorotan detail alat gym: plat beban, kabel, dan rak, dengan transisi cepat." },
  { id: "reel-gym-direct-showroom", g: "reels", t: "Gym Direct · New Showroom Journey", dur: 45, d: "Reels perjalanan showroom baru Gym Direct, dari persiapan hingga instalasi alat satu per satu." },
  { id: "reel-gym-direct-expo", g: "reels", t: "Gym Direct · AusFitness Expo", dur: 19, d: "Reels rekap booth Gym Direct di AusFitness Expo beserta info jam buka showroom." },
  { id: "reel-gym-direct-mag-grip", g: "reels", t: "Gym Direct · Power Mag Grip Pulldowns", dur: 40, d: "Reels review Harison Power Mag Grip untuk lat pulldown: detail pegangan, demo gerakan, dan caption per kata." },
  { id: "reel-gym-direct-gravix-rm9", g: "reels", t: "Gym Direct · RMC Gravix RM9", dur: 46, d: "Reels tur alat RMC Gravix RM9: rak multifungsi dengan smith machine, dual cable, dan weight stack." },
  { id: "reel-gym-direct-hr-g1070d", g: "reels", t: "Gym Direct · Harison HR-G1070-D", dur: 42, d: "Reels penjelasan home gym Harison HR-G1070-D: chest press, pull up, kabel, dan dip dalam satu unit." },
  { id: "reel-gym-direct-muscle-wall", g: "reels", t: "Gym Direct · Muscle Motion Wall", dur: 39, d: "Reels pengenalan Muscle Motion Wall: dual cable di dinding dengan cermin, desain ringkas, dan dua weight stack." },
  { id: "reel-telkomsel-madura", g: "reels", t: "Telkomsel Goes to Madura", dur: 60, d: "Rekap touring Seduluran Jatim Looping de Madura: konvoi motor, footage drone jalan raya, dan jembatan di atas laut." }
];

/* Urutan potongan di showreel (sesuai file assets/video/showreel.mp4). */
window.REEL = ["telkomsel-iqiyi-opening", "animasi-food", "opening-dj-moskilove", "kv-telkomsel-iqiyi", "animasi-product",
  "parrot-opening-ceremony", "shoes-promo", "kv-pln-nusantara", "explainer-vpn", "asosiasi-mbg-opening"];
