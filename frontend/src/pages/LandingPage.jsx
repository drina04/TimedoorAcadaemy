import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { changeToNextLanguage, getLanguageCode, getLanguageToggleLabel } from '../utils/language';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } }
};

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'why', label: 'Why Coding' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'location', label: 'Lokasi' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
];

const solutions = [
  {
    icon: 'sync_alt',
    title: 'Mengalihkan minat anak',
    desc: 'Minat anak pada gadget bisa dialihkan kepada hal yang lebih produktif.',
    color: 'text-green-500 dark:text-green-400',
    bg: 'bg-green-100 dark:bg-green-500/20',
  },
  {
    icon: 'code',
    title: 'Belajar coding',
    desc: 'Anak belajar bahasa pemrograman dengan cara yang mudah dan menyenangkan.',
    color: 'text-blue-500 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-500/20',
  },
  {
    icon: 'rocket_launch',
    title: 'Membuat program sendiri',
    desc: 'Dengan kreativitasnya, anak bisa membuat produk digital sendiri seperti game atau aplikasi.',
    color: 'text-red-500 dark:text-red-400',
    bg: 'bg-red-100 dark:bg-red-500/20',
  },
];

const whyCodingPoints = [
  { icon: 'language', text: 'Coding adalah bahasa untuk memberi instruksi kepada komputer.' },
  { icon: 'school', text: 'Di era digital, coding sama pentingnya dengan Matematika atau Bahasa Inggris.' },
  { icon: 'work', text: 'Semua profesi akan makin membutuhkan pemahaman IT dan otomasi.' },
  { icon: 'psychology', text: 'Coding melatih logika, problem solving, kreativitas, dan kemandirian digital.' },
];

const professions = [
  {
    icon: 'query_stats',
    text: 'Manager & Konsultan',
    example: 'Membaca dashboard KPI, membuat laporan strategi, dan memakai data untuk mengambil keputusan.',
    color: 'text-blue-500 dark:text-blue-400',
  },
  {
    icon: 'calculate',
    text: 'Akuntansi & Administrasi',
    example: 'Mengolah spreadsheet, membuat invoice otomatis, dan merapikan arsip digital perusahaan.',
    color: 'text-yellow-500 dark:text-yellow-400',
  },
  {
    icon: 'precision_manufacturing',
    text: 'Teknik & Pabrik',
    example: 'Memantau mesin, membaca data produksi, dan memakai sistem otomasi untuk quality control.',
    color: 'text-purple-500 dark:text-purple-400',
  },
  {
    icon: 'agriculture',
    text: 'Usaha Perkebunan',
    example: 'Memakai sensor cuaca, mencatat panen digital, dan menganalisis kebutuhan air atau pupuk.',
    color: 'text-green-500 dark:text-green-400',
  },
  {
    icon: 'smart_toy',
    text: 'AI Engineer',
    example: 'Membangun chatbot, sistem rekomendasi, deteksi gambar, dan analisis data otomatis.',
    color: 'text-cyan-500 dark:text-cyan-400',
  },
];

const curriculumTopics = [
  {
    icon: 'drag_indicator',
    title: 'Visual Programming',
    desc: 'Drag and drop block code untuk memahami coding dengan lebih mudah.',
    color: 'bg-pink-100 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400 border-pink-200 dark:border-pink-500/30',
  },
  {
    icon: 'health_and_safety',
    title: 'Digital Literacy',
    desc: 'Etika digital, hoax, cyber bullying, dan hak cipta.',
    color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200 dark:border-blue-500/30',
  },
  {
    icon: 'view_in_ar',
    title: 'VR & AR',
    desc: 'Merancang dan memprogram dunia digital VR dan AR.',
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 border-purple-200 dark:border-purple-500/30',
  },
  {
    icon: 'developer_board',
    title: 'IoT & Micro:bit',
    desc: 'Belajar sensor, input-output, dan otomasi sederhana memakai Micro:bit.',
    color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400 border-cyan-200 dark:border-cyan-500/30',
  },
  {
    icon: 'html',
    title: 'HTML / CSS',
    desc: 'Membuat website sendiri dengan fondasi web.',
    color: 'bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400 border-orange-200 dark:border-orange-500/30',
  },
  {
    icon: 'stadia_controller',
    title: 'Game Programming',
    desc: 'Membuat game memakai Kodu, Construct 3, Pygame, dan Phaser.',
    color: 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-200 dark:border-green-500/30',
  },
  {
    icon: 'deployed_code',
    title: 'Roblox',
    desc: 'Modelling dan coding bertahap sampai game advance di Roblox Studio.',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30',
  },
  {
    icon: 'psychology',
    title: 'Artificial Intelligence',
    desc: 'Face recognition, data analysis, machine learning, dan computer vision.',
    color: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-400 border-fuchsia-200 dark:border-fuchsia-500/30',
  },
  {
    icon: 'terminal',
    title: 'Python',
    desc: 'Turtle, Tkinter, game, data science, dan project AI.',
    color: 'bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400 border-sky-200 dark:border-sky-500/30',
  },
];

const tracks = [
  {
    age: '5-7 Tahun',
    title: 'Junior Coder',
    desc: 'Fondasi coding untuk anak melalui visual coding, animasi, AR/VR, STEM dengan Micro:bit, dan website sederhana.',
    bg: 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-[#1A2B3C] dark:to-[#112236]',
    badge: 'bg-blue-500',
    text: 'text-blue-800 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-500/20',
    courses: [
      ['3D Animator', '24 lessons, ScratchJr, Kodu, VR in CoSpaces', '3D Game, Basic Animation Game, Basic VR World'],
      ['Website Designer', '16 lessons, AR in CoSpaces, Google Sites', 'Basic AR Project & Simple Website'],
      ['Virtual World Maker + STEM', '24 lessons, Scratch 3.0, VR in CoSpaces, Micro:bit', 'Advance Animation Game, Advance VR World, Micro:bit Sensor Project'],
      ['Little Programmer', '24 lessons, Scratch 3.0, VR in CoSpaces', 'Advanced Animation Project & Advanced AR Project'],
    ],
  },
  {
    age: '8-14 Tahun',
    title: 'Code Adventure',
    desc: 'Belajar coding lewat game, Android app, Roblox Studio, Blender, dan advanced Lua coding.',
    bg: 'bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-[#1A2B3C] dark:to-[#112236]',
    badge: 'bg-yellow-500',
    text: 'text-yellow-800 dark:text-yellow-400',
    border: 'border-yellow-200 dark:border-yellow-500/20',
    courses: [
      ['Coding Xplorer', '32 lessons, Tynker, Code.org, CoSpaces, Scratch, App Inventor', 'Game di Scratch dan app di App Inventor'],
      ['Game Dev with Construct', '24 lessons, Construct 3', 'Mobile game creation'],
      ['Code & Designer with Roblox', '24 lessons, Roblox Studio', 'Simple House, Village, Underwater, FarmHouse, Food Court'],
      ['Interactive Mechanics on Roblox', '24 lessons, Roblox Studio, Blender', 'Theme Park, Escape Building, Design Showcase, Find The Object'],
      ['Full Stack Programming for Roblox', '24 lessons, Roblox Studio', 'Island Obby, Mini Adventure, Galactic Treasure Hunt'],
      ['Advanced Lua Coding with Roblox', '24 lessons, Roblox Studio', 'Battle Royale, Cleaner Boat Simulator, Math Obby'],
    ],
  },
  {
    age: '10-15 Tahun',
    title: 'Python Developer',
    desc: 'Track Python dari dasar, game development, sampai pengenalan project AI.',
    bg: 'bg-gradient-to-br from-green-50 to-green-100 dark:from-[#1A2B3C] dark:to-[#112236]',
    badge: 'bg-green-500',
    text: 'text-green-800 dark:text-green-400',
    border: 'border-green-200 dark:border-green-500/20',
    courses: [
      ['Python Coder', '16 lessons, Visual Studio Code, Python', 'Python Turtle, Nickname Maker, Country Guessing, Food Ordering'],
      ['Python Game Dev', '16 lessons, Visual Studio Code, Python', 'Snake Game, Astro Man, Multiplayer Space Shooter, Runner Game'],
      ['Python for AI', '16 lessons, Visual Studio Code, Python', 'Cartoon Image, Face Detection, Highway Tracking, Virtual Painter'],
    ],
  },
  {
    age: '10-15 Tahun',
    title: 'IoT & Robotics',
    desc: 'Membangun sistem cerdas lewat Arduino, sensor, robot, dan prototipe IoT yang aplikatif.',
    bg: 'bg-gradient-to-br from-cyan-50 to-cyan-100 dark:from-[#1A2B3C] dark:to-[#112236]',
    badge: 'bg-cyan-500',
    text: 'text-cyan-800 dark:text-cyan-400',
    border: 'border-cyan-200 dark:border-cyan-500/20',
    courses: [
      ['Arduino Basics', '16 lessons, Arduino IDE, Tinkercad', 'LED Control, Sensor Reading, Basic Automation'],
      ['Robotics & Automation', '16 lessons, Micro:bit, Servo, Motor', 'Line Follower, Smart Car, Robot Movement'],
      ['IoT Prototype', '16 lessons, ESP32, IoT Dashboard', 'Smart Lamp, Sensor Monitoring, Remote Control'],
    ],
  },
  {
    age: '15-18 Tahun',
    title: 'Software Engineer',
    desc: 'Membangun dasar software modern: JavaScript, website interaktif, dan Android apps.',
    bg: 'bg-gradient-to-br from-purple-50 to-purple-100 dark:from-[#1A2B3C] dark:to-[#112236]',
    badge: 'bg-purple-500',
    text: 'text-purple-800 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-500/20',
    courses: [
      ['JavaScript Developer', '16 lessons, Visual Studio Code', 'Calculator, Trivia Program, Password Maker'],
      ['Website Developer', '24 lessons, Visual Studio Code', 'E-Commerce, Blog Project Website, Student Project'],
      ['Android Apps Developer', '16 lessons, Visual Studio Code, React Native', 'Guess The Country, Solar System, Movie Collection, Song Collection'],
    ],
  },
  {
    age: '15-18 Tahun',
    title: 'AI Engineer',
    desc: 'Track AI untuk data science, machine learning, dan computer vision dengan Python.',
    bg: 'bg-gradient-to-br from-pink-50 to-pink-100 dark:from-[#1A2B3C] dark:to-[#112236]',
    badge: 'bg-pink-500',
    text: 'text-pink-800 dark:text-pink-400',
    border: 'border-pink-200 dark:border-pink-500/20',
    courses: [
      ['Python for Data Science', '16 lessons, NumPy, OpenCV, Visual Studio Code', 'Password Maker, Jumbled Words, Discord Chatbot, Game War'],
      ['AI Machine Learning', '16 lessons, Python, VS Code, Jupyter Notebook', 'NLP Text Processing, Fake News Detection, Population & Sales Prediction'],
      ['AI Computer Vision', '16 lessons, Python, OpenCV, VS Code', 'Face Detection, Body Counter, OCR License Plate, Face Filter'],
    ],
  },
];

const monthlyPricing = [
  { language: 'Indonesia', once: '570.000 IDR / bulan', twice: '1.000.000 IDR / bulan' },
  { language: 'English', once: '600.000 IDR / bulan', twice: '1.050.000 IDR / bulan' },
];

const bundles = [
  {
    meetings: '16 Meetings',
    color: 'bg-[#1C2F70]',
    perks: ['Saves up to 150K', '50K Registration Fee Discount for new students', 'Free 1x emergency laptop rent if available'],
    indonesia: ['Rp2.180.000', 'Rp3.900.000'],
    english: ['Rp2.300.000', 'Rp4.100.000'],
  },
  {
    meetings: '24 Meetings',
    color: 'bg-purple-500',
    perks: ['Saves up to 250K', '100K Registration Fee Discount for new students', 'Free 2x emergency laptop rent if available'],
    indonesia: ['Rp3.270.000', 'Rp5.850.000'],
    english: ['Rp3.450.000', 'Rp6.150.000'],
  },
  {
    meetings: '32 Meetings',
    color: 'bg-[#10AF13]',
    perks: ['Saves up to 400K', '150K Registration Fee Discount for new students', 'Free 4x emergency laptop rent if available'],
    indonesia: ['Rp4.310.000', 'Rp7.750.000'],
    english: ['Rp4.550.000', 'Rp8.150.000'],
  },
];

const achievements = [
  {
    student: 'Kevin Yuwono',
    title: '1st Winner',
    event: 'Young Coder World Cup',
    category: 'AI Category',
    image: '/images/achievements/kevin-ai-category.jpg',
  },
  {
    student: 'Louis Kurniawan Tjong',
    title: '1st Winner',
    event: 'Coding Competition at 16th Royal Clinic Anniversary',
    category: 'Coding Competition',
    image: '/images/achievements/louis-royal-clinic.jpg',
  },
  {
    student: 'Wilson Bennet Sudjianto',
    title: '2nd Winner',
    event: 'Young Coder World Cup',
    category: 'Game Maker Beginner Category',
    image: '/images/achievements/wilson-game-maker-beginner.jpg',
  },
  {
    student: 'M. Abizar Irtaza Ghanim',
    title: '2nd Winner',
    event: 'Young Coder World Cup',
    category: 'Game Maker Category',
    image: '/images/achievements/abizar-game-maker-starter.jpg',
  },
  {
    student: 'Luke Caesar Njoto Imanuel',
    title: '3rd Winner',
    event: 'Young Coder World Cup',
    category: 'Game Maker Intermediate Category',
    image: '/images/achievements/luke-game-maker-intermediate.jpg',
  },
  {
    student: 'Luke Caesar Njoto Imanuel',
    title: 'Top 10',
    event: 'Tech Kids Grand Prix ASEAN Competition 2024',
    category: 'Programming Competition',
    image: '/images/achievements/luke-tech-kids-grand-prix.jpg',
  },
  {
    student: 'Joe Lukas Wili',
    title: 'Best Participant',
    event: 'Coding Camp',
    category: 'Certificate of Honor',
    image: '/images/achievements/joe-coding-camp.jpg',
  },
];

const faqs = [
  ['Akan ada berapa anak dalam 1 kelas?', 'Kelas kecil berisi 3-5 anak agar pembelajaran lebih efisien.'],
  ['Berapa lama durasi 1 sesi kelas?', '90 menit untuk Kids, Teens, dan Roblox, serta 60 menit untuk Junior.'],
  ['Apakah ada branch offline lain?', 'Ada lebih dari 30 branch offline di Bali, Jabodetabek, Surabaya, Bandung, Sumatera, Kalimantan, Filipina, hingga Mesir.'],
  ['Jika anak tidak hadir, apakah pertemuan hangus?', 'Tidak. Dengan sistem belajar adaptif, pertemuan bisa diganti ke hari berikutnya.'],
  ['Apakah anak bisa skip level?', 'Bisa. Metode belajar fleksibel disesuaikan dengan kemampuan dan pemahaman anak.'],
  ['Apakah ada trial class sebelum daftar?', 'Ya, tersedia free trial class untuk mengenal metode belajar dan melihat kesiapan anak sebelum mendaftar.'],
];

const testimonials = [
  {
    name: 'Zahra Erika Wardhani (11) - Sukomanunggal',
    text: 'Kelasnya menyenangkan, vibes dan gurunya baik. Saya bisa belajar hal baru dan membuat game untuk teman serta keluarga.',
  },
  {
    name: 'Bu Nenni & Abizar (5) - Sukomanunggal',
    text: 'Fasilitas lengkap, tim dan pengajar kompeten serta ramah. Anak saya mendapat progress luar biasa terutama di VR 3D.',
  },
];

const branches = [
  'Surabaya',
  'Bali',
  'Bogor',
  'Bekasi',
  'Jakarta',
  'Tangerang',
  'Bandung',
  'Pekanbaru',
  'Medan',
  'Batam',
];

const branchMapUrl = 'https://www.google.com/maps/search/?api=1&query=Timedoor%20Academy%20Sukomanunggal%20Ruko%20Satelite%20Town%20Square%20F-11%20Surabaya';
const branchMapEmbedUrl = 'https://www.google.com/maps?q=Timedoor%20Academy%20Sukomanunggal%2C%20Ruko%20Satelite%20Town%20Square%20F-11%2C%20Sukomanunggal%2C%20Surabaya&output=embed';

const landingText = {
  id: {
    "Home": "Beranda",
    "Why Coding": "Kenapa Coding",
    "Curriculum": "Kurikulum",
    "Pricing": "Biaya",
    "FAQ": "FAQ",
    "Don't Just Play a Game, Make One!": "Jangan cuma main game, buat gamemu sendiri!",
    "Daftar Free Trial": "Daftar Free Trial",
    "Lihat Roadmap": "Lihat Roadmap",
    "One-Stop Edutech Center": "Pusat Edutech Terpadu",
    "Future Skill": "Skill Masa Depan",
    "Visual Programming": "Pemrograman Visual",
    "Digital Literacy": "Literasi Digital",
    "Game Programming": "Pemrograman Game",
    "Artificial Intelligence": "Kecerdasan Buatan",
    "5-7 Tahun": "5-7 Tahun",
    "8-14 Tahun": "8-14 Tahun",
    "10-15 Tahun": "10-15 Tahun",
    "15-18 Tahun": "15-18 Tahun",
    "16 Meetings": "16 Pertemuan",
    "24 Meetings": "24 Pertemuan",
    "32 Meetings": "32 Pertemuan",
    "Saves up to 150K": "Hemat hingga 150K",
    "50K Registration Fee Discount for new students": "Diskon biaya registrasi 50K untuk siswa baru",
    "Free 1x emergency laptop rent if available": "Gratis 1x sewa laptop darurat jika tersedia",
    "Saves up to 250K": "Hemat hingga 250K",
    "100K Registration Fee Discount for new students": "Diskon biaya registrasi 100K untuk siswa baru",
    "Free 2x emergency laptop rent if available": "Gratis 2x sewa laptop darurat jika tersedia",
    "Saves up to 400K": "Hemat hingga 400K",
    "150K Registration Fee Discount for new students": "Diskon biaya registrasi 150K untuk siswa baru",
    "Free 4x emergency laptop rent if available": "Gratis 4x sewa laptop darurat jika tersedia",
    "English": "Inggris",
    "1x / Week": "1x / Minggu",
    "2x / Week": "2x / Minggu",
    "No refund. Laptop not included.": "Tidak ada refund. Laptop belum termasuk.",
    "Friend Referral": "Referral Teman",
    "Rp 200.000 / siswa": "Rp 200.000 / siswa",
    "Laptop Rent": "Sewa Laptop",
    "Prestasi Siswa": "Prestasi Siswa",
    "1st Winner": "Juara 1",
    "2nd Winner": "Juara 2",
    "3rd Winner": "Juara 3",
    "Best Participant": "Peserta Terbaik",
    "AI Category": "Kategori AI",
    "Coding Competition": "Kompetisi Coding",
    "Game Maker Beginner Category": "Kategori Game Maker Beginner",
    "Game Maker Category": "Kategori Game Maker",
    "Game Maker Intermediate Category": "Kategori Game Maker Intermediate",
    "Programming Competition": "Kompetisi Programming",
    "Certificate of Honor": "Sertifikat Kehormatan",
    "Frequently Asked Questions": "Pertanyaan yang Sering Diajukan",
    "Q": "T",
    "A": "J",
    "Programs": "Program",
    "Contact": "Kontak",
    "About Us": "Tentang Kami",
    "Timedoor Academy Sukomanunggal. Don't Just Play a Game, Make One.": "Timedoor Academy Sukomanunggal. Jangan cuma main game, buat gamemu sendiri.",
    "? 2026 Timedoor Academy. All rights reserved. | Created by Sandrina Bramudya": "(c) 2026 Timedoor Academy. Semua hak dilindungi. | Dibuat oleh Sandrina Bramudya",
    "?? 2026 Timedoor Academy. All rights reserved. | Created by Sandrina Bramudya": "(c) 2026 Timedoor Academy. Semua hak dilindungi. | Dibuat oleh Sandrina Bramudya",
    "? 2026 Timedoor Academy. All rights reserved. | Created by Sandrina Bramudya": "(c) 2026 Timedoor Academy. Semua hak dilindungi. | Dibuat oleh Sandrina Bramudya",
    "?? 2026 Timedoor Academy. All rights reserved. | Created by Sandrina Bramudya": "(c) 2026 Timedoor Academy. Semua hak dilindungi. | Dibuat oleh Sandrina Bramudya",
    "Output": "Hasil",
    "Top 10": "10 Besar",
    "Website Designer": "Desainer Website",
    "Virtual World Maker + STEM": "Pembuat Dunia Virtual + STEM",
    "Little Programmer": "Programmer Cilik",
    "Game Dev with Construct": "Pengembangan Game dengan Construct",
    "Code & Designer with Roblox": "Coding & Desain dengan Roblox",
    "Interactive Mechanics on Roblox": "Mekanika Interaktif di Roblox",
    "Full Stack Programming for Roblox": "Pemrograman Full Stack untuk Roblox",
    "Advanced Lua Coding with Roblox": "Coding Lua Lanjutan dengan Roblox",
    "Python Coder": "Coder Python",
    "Python Game Dev": "Pengembangan Game Python",
    "Python for AI": "Python untuk AI",
    "Arduino Basics": "Dasar Arduino",
    "Robotics & Automation": "Robotika & Otomasi",
    "IoT Prototype": "Prototipe IoT",
    "JavaScript Developer": "Pengembang JavaScript",
    "Website Developer": "Pengembang Website",
    "Android Apps Developer": "Pengembang Aplikasi Android",
    "Python for Data Science": "Python untuk Data Science",
    "AI Machine Learning": "AI Machine Learning",
    "AI Computer Vision": "AI Computer Vision",
    "24 lessons, ScratchJr, Kodu, VR in CoSpaces": "24 pertemuan, ScratchJr, Kodu, VR di CoSpaces",
    "3D Game, Basic Animation Game, Basic VR World": "Game 3D, game animasi dasar, dunia VR dasar",
    "16 lessons, AR in CoSpaces, Google Sites": "16 pertemuan, AR di CoSpaces, Google Sites",
    "Basic AR Project & Simple Website": "Project AR dasar & website sederhana",
    "24 lessons, Scratch 3.0, VR in CoSpaces, Micro:bit": "24 pertemuan, Scratch 3.0, VR di CoSpaces, Micro:bit",
    "Advance Animation Game, Advance VR World, Micro:bit Sensor Project": "Game animasi lanjutan, dunia VR lanjutan, project sensor Micro:bit",
    "24 lessons, Scratch 3.0, VR in CoSpaces": "24 pertemuan, Scratch 3.0, VR di CoSpaces",
    "Advanced Animation Project & Advanced AR Project": "Project animasi lanjutan & project AR lanjutan",
    "32 lessons, Tynker, Code.org, CoSpaces, Scratch, App Inventor": "32 pertemuan, Tynker, Code.org, CoSpaces, Scratch, App Inventor",
    "Game di Scratch dan app di App Inventor": "Game di Scratch dan aplikasi di App Inventor",
    "24 lessons, Construct 3": "24 pertemuan, Construct 3",
    "Mobile game creation": "Pembuatan game mobile",
    "24 lessons, Roblox Studio": "24 pertemuan, Roblox Studio",
    "Simple House, Village, Underwater, FarmHouse, Food Court": "Rumah sederhana, desa, dunia bawah air, rumah pertanian, food court",
    "24 lessons, Roblox Studio, Blender": "24 pertemuan, Roblox Studio, Blender",
    "Theme Park, Escape Building, Design Showcase, Find The Object": "Taman hiburan, escape building, showcase desain, find the object",
    "Island Obby, Mini Adventure, Galactic Treasure Hunt": "Island obby, petualangan mini, berburu harta galaksi",
    "Battle Royale, Cleaner Boat Simulator, Math Obby": "Battle royale, simulator kapal pembersih, math obby",
    "16 lessons, Visual Studio Code, Python": "16 pertemuan, Visual Studio Code, Python",
    "Python Turtle, Nickname Maker, Country Guessing, Food Ordering": "Python Turtle, pembuat nickname, tebak negara, pemesanan makanan",
    "Snake Game, Astro Man, Multiplayer Space Shooter, Runner Game": "Game Snake, Astro Man, space shooter multiplayer, runner game",
    "Cartoon Image, Face Detection, Highway Tracking, Virtual Painter": "Gambar kartun, deteksi wajah, pelacakan jalan raya, pelukis virtual",
    "16 lessons, Arduino IDE, Tinkercad": "16 pertemuan, Arduino IDE, Tinkercad",
    "LED Control, Sensor Reading, Basic Automation": "Kontrol LED, pembacaan sensor, otomasi dasar",
    "16 lessons, Micro:bit, Servo, Motor": "16 pertemuan, Micro:bit, servo, motor",
    "Line Follower, Smart Car, Robot Movement": "Line follower, mobil pintar, gerakan robot",
    "16 lessons, ESP32, IoT Dashboard": "16 pertemuan, ESP32, dashboard IoT",
    "Smart Lamp, Sensor Monitoring, Remote Control": "Lampu pintar, monitoring sensor, remote control",
    "16 lessons, Visual Studio Code": "16 pertemuan, Visual Studio Code",
    "Calculator, Trivia Program, Password Maker": "Kalkulator, program trivia, pembuat password",
    "24 lessons, Visual Studio Code": "24 pertemuan, Visual Studio Code",
    "E-Commerce, Blog Project Website, Student Project": "E-commerce, website project blog, project siswa",
    "16 lessons, Visual Studio Code, React Native": "16 pertemuan, Visual Studio Code, React Native",
    "Guess The Country, Solar System, Movie Collection, Song Collection": "Tebak negara, tata surya, koleksi film, koleksi lagu",
    "16 lessons, NumPy, OpenCV, Visual Studio Code": "16 pertemuan, NumPy, OpenCV, Visual Studio Code",
    "Password Maker, Jumbled Words, Discord Chatbot, Game War": "Pembuat password, jumbled words, chatbot Discord, game perang",
    "16 lessons, Python, VS Code, Jupyter Notebook": "16 pertemuan, Python, VS Code, Jupyter Notebook",
    "NLP Text Processing, Fake News Detection, Population & Sales Prediction": "Pemrosesan teks NLP, deteksi berita palsu, prediksi populasi & penjualan",
    "16 lessons, Python, OpenCV, VS Code": "16 pertemuan, Python, OpenCV, VS Code",
    "Face Detection, Body Counter, OCR License Plate, Face Filter": "Deteksi wajah, penghitung badan, OCR plat nomor, filter wajah"
  },
  en: {
    "Lokasi": "Location",
    "Mengalihkan minat anak": "Redirect children's interests",
    "Minat anak pada gadget bisa dialihkan kepada hal yang lebih produktif.": "Children's interest in gadgets can be redirected into something more productive.",
    "Belajar coding": "Learn coding",
    "Anak belajar bahasa pemrograman dengan cara yang mudah dan menyenangkan.": "Children learn programming languages in an easy and enjoyable way.",
    "Membuat program sendiri": "Create their own programs",
    "Dengan kreativitasnya, anak bisa membuat produk digital sendiri seperti game atau aplikasi.": "With creativity, children can build their own digital products such as games or applications.",
    "Coding adalah bahasa untuk memberi instruksi kepada komputer.": "Coding is a language for giving instructions to computers.",
    "Di era digital, coding sama pentingnya dengan Matematika atau Bahasa Inggris.": "In the digital era, coding is as important as Math or English.",
    "Semua profesi akan makin membutuhkan pemahaman IT dan otomasi.": "Every profession will increasingly need IT and automation literacy.",
    "Coding melatih logika, problem solving, kreativitas, dan kemandirian digital.": "Coding trains logic, problem solving, creativity, and digital independence.",
    "Manager & Konsultan": "Managers & Consultants",
    "Membaca dashboard KPI, membuat laporan strategi, dan memakai data untuk mengambil keputusan.": "Reading KPI dashboards, creating strategy reports, and using data to make decisions.",
    "Akuntansi & Administrasi": "Accounting & Administration",
    "Mengolah spreadsheet, membuat invoice otomatis, dan merapikan arsip digital perusahaan.": "Processing spreadsheets, creating automated invoices, and organizing company digital archives.",
    "Teknik & Pabrik": "Engineering & Manufacturing",
    "Memantau mesin, membaca data produksi, dan memakai sistem otomasi untuk quality control.": "Monitoring machines, reading production data, and using automation systems for quality control.",
    "Usaha Perkebunan": "Plantation Businesses",
    "Memakai sensor cuaca, mencatat panen digital, dan menganalisis kebutuhan air atau pupuk.": "Using weather sensors, recording harvests digitally, and analyzing water or fertilizer needs.",
    "AI Engineer": "AI Engineer",
    "Membangun chatbot, sistem rekomendasi, deteksi gambar, dan analisis data otomatis.": "Building chatbots, recommendation systems, image detection, and automated data analysis.",
    "Drag and drop block code untuk memahami coding dengan lebih mudah.": "Drag and drop code blocks to understand coding more easily.",
    "Etika digital, hoax, cyber bullying, dan hak cipta.": "Digital ethics, hoaxes, cyberbullying, and copyright.",
    "Merancang dan memprogram dunia digital VR dan AR.": "Designing and programming VR and AR digital worlds.",
    "Belajar sensor, input-output, dan otomasi sederhana memakai Micro:bit.": "Learning sensors, input-output, and simple automation with Micro:bit.",
    "Membuat website sendiri dengan fondasi web.": "Creating websites with solid web foundations.",
    "Membuat game memakai Kodu, Construct 3, Pygame, dan Phaser.": "Creating games with Kodu, Construct 3, Pygame, and Phaser.",
    "Modelling dan coding bertahap sampai game advance di Roblox Studio.": "Learning modeling and coding step by step up to advanced games in Roblox Studio.",
    "Face recognition, data analysis, machine learning, dan computer vision.": "Face recognition, data analysis, machine learning, and computer vision.",
    "Turtle, Tkinter, game, data science, dan project AI.": "Turtle, Tkinter, games, data science, and AI projects.",
    "Ubah kebiasaan main gadget menjadi skill produktif. Anak belajar coding, membuat game, website, aplikasi mobile, AI, dan IoT melalui kelas kecil, roadmap jelas, dan LMS digital.": "Turn gadget habits into productive skills. Children learn coding, build games, websites, mobile apps, AI, and IoT through small classes, a clear roadmap, and a digital LMS.",
    "orang tua sulit membuat anak lepas dari gadget.": "of parents find it hard to get children away from gadgets.",
    "Solusinya: arahkan gadget untuk berkarya.": "The solution: guide gadget use toward creating.",
    "Sulitkah membuat anak berhenti main gadget?": "Is it hard to stop children from playing with gadgets?",
    "Booklet Timedoor menekankan bahwa menjauhkan anak dari dunia digital bukanlah solusi. Anak perlu diarahkan agar minat terhadap gadget berubah menjadi kemampuan membuat produk digital sendiri.": "Timedoor's booklet emphasizes that keeping children away from the digital world is not the solution. Children need guidance so their interest in gadgets becomes the ability to create their own digital products.",
    "Semua profesi akan butuh IT.": "Every profession will need IT.",
    "Walaupun anak tidak menjadi programmer, skill IT menjadi bekal penting untuk berpikir logis, memahami teknologi, dan beradaptasi dengan masa depan.": "Even if children do not become programmers, IT skills are important foundations for logical thinking, understanding technology, and adapting to the future.",
    "Kurikulum Kami": "Our Curriculum",
    "Dari visual coding sampai AI dan IoT.": "From visual coding to AI and IoT.",
    "Topik belajar disusun bertahap dari dasar digital literacy sampai project coding yang bisa dipresentasikan.": "Learning topics are arranged gradually from digital literacy basics to coding projects students can present.",
    "Lokasi Cabang": "Branch Location",
    "Datang langsung ke Timedoor Academy Surabaya.": "Visit Timedoor Academy Surabaya directly.",
    "Cek lokasi cabang, buka rute di Google Maps, atau hubungi admin untuk jadwal free trial class.": "Check the branch location, open the route in Google Maps, or contact admin for the free trial schedule.",
    "Branch Surabaya": "Surabaya Branch",
    "Ruko Satelite Town Square, F-11, Sukomanunggal, Surabaya, Jawa Timur 60188.": "Ruko Satelite Town Square, F-11, Sukomanunggal, Surabaya, East Java 60188.",
    "Konsultasi jadwal trial bisa lewat WhatsApp sebelum datang.": "Trial schedule consultations are available through WhatsApp before visiting.",
    "Buka Rute": "Open Route",
    "Tanya Admin": "Ask Admin",
    "Timedoor Academy di Indonesia": "Timedoor Academy in Indonesia",
    "Belajar lebih fokus, mandiri, dan terpantau.": "Learn with more focus, independence, and visibility.",
    "LMS Timedoor digunakan untuk mengatur materi pembelajaran online, menampilkan course, quiz, progress, activity, dan membantu siswa mengakses materi kapan saja.": "Timedoor LMS is used to manage online learning materials, show courses, quizzes, progress, activity, and help students access materials anytime.",
    "Tanpa gangguan, siswa lebih fokus": "Fewer distractions, more student focus",
    "Materi digital bisa diakses kapan saja": "Digital materials can be accessed anytime",
    "Quiz dan assignment interaktif": "Interactive quizzes and assignments",
    "Progress dan activity tracking": "Progress and activity tracking",
    "Belajar lebih mandiri": "More independent learning",
    "Sertifikat di akhir level": "Certificate at the end of each level",
    "Roadmap Program": "Program Roadmap",
    "Jalur lengkap dari usia 5 sampai 18 tahun. Setiap course punya timeline, software, tujuan, dan output project.": "A complete path from ages 5 to 18. Each course has a timeline, software, goals, and project output.",
    "5-7 Tahun": "Ages 5-7",
    "8-14 Tahun": "Ages 8-14",
    "10-15 Tahun": "Ages 10-15",
    "15-18 Tahun": "Ages 15-18",
    "Fondasi coding untuk anak melalui visual coding, animasi, AR/VR, STEM dengan Micro:bit, dan website sederhana.": "Coding foundations for children through visual coding, animation, AR/VR, STEM with Micro:bit, and simple websites.",
    "Belajar coding lewat game, Android app, Roblox Studio, Blender, dan advanced Lua coding.": "Learning coding through games, Android apps, Roblox Studio, Blender, and advanced Lua coding.",
    "Track Python dari dasar, game development, sampai pengenalan project AI.": "A Python track from basics and game development to introductory AI projects.",
    "Membangun sistem cerdas lewat Arduino, sensor, robot, dan prototipe IoT yang aplikatif.": "Building smart systems through Arduino, sensors, robots, and practical IoT prototypes.",
    "Membangun dasar software modern: JavaScript, website interaktif, dan Android apps.": "Building modern software foundations: JavaScript, interactive websites, and Android apps.",
    "Track AI untuk data science, machine learning, dan computer vision dengan Python.": "An AI track for data science, machine learning, and computer vision with Python.",
    "Game di Scratch dan app di App Inventor": "Games in Scratch and apps in App Inventor",
    "Output": "Output",
    "Biaya Kelas Offline": "Offline Class Fees",
    "Pembayaran fleksibel": "Flexible payments",
    "Bisa dibayar per bulan atau bundle per level. Biaya registrasi Rp300.000 sudah termasuk class kit berupa LMS Subscription, T-shirt, dan sertifikat di akhir level.": "Pay monthly or choose a bundle per level. The Rp300,000 registration fee includes the class kit: LMS subscription, T-shirt, and certificate at the end of the level.",
    "Harga Kelas Per Bulan": "Monthly Class Price",
    "Bahasa": "Language",
    "1x / Minggu": "1x / Week",
    "2x / Minggu": "2x / Week",
    "570.000 IDR / bulan": "IDR 570,000 / month",
    "1.000.000 IDR / bulan": "IDR 1,000,000 / month",
    "600.000 IDR / bulan": "IDR 600,000 / month",
    "1.050.000 IDR / bulan": "IDR 1,050,000 / month",
    "Sibling Discount: cashback 50.000 IDR untuk masing-masing anak tiap bulan.": "Sibling Discount: IDR 50,000 cashback for each child every month.",
    "Daftar sebagai partner via WhatsApp, bagikan kode referral, temanmu daftar dan menyelesaikan pembayaran. Kamu mendapat cashback dan temanmu mendapat diskon Rp50.000.": "Register as a partner via WhatsApp, share your referral code, and when your friend registers and completes payment, you get cashback and your friend gets a Rp50,000 discount.",
    "1x seminggu: Rp100.000 / 4x pertemuan / bulan": "1x per week: Rp100,000 / 4 meetings / month",
    "2x seminggu: Rp150.000 / 8x pertemuan / bulan": "2x per week: Rp150,000 / 8 meetings / month",
    "Karya dan kompetisi yang membanggakan.": "Projects and competitions to be proud of.",
    "Beberapa pencapaian siswa Timedoor Academy Sukomanunggal di coding competition, game maker, AI, dan coding camp.": "Some achievements from Timedoor Academy Sukomanunggal students in coding competitions, game maker events, AI, and coding camp.",
    "Akan ada berapa anak dalam 1 kelas?": "How many children are in one class?",
    "Kelas kecil berisi 3-5 anak agar pembelajaran lebih efisien.": "Small classes contain 3-5 children so learning is more effective.",
    "Berapa lama durasi 1 sesi kelas?": "How long is one class session?",
    "90 menit untuk Kids, Teens, dan Roblox, serta 60 menit untuk Junior.": "90 minutes for Kids, Teens, and Roblox, and 60 minutes for Junior.",
    "Apakah ada branch offline lain?": "Are there other offline branches?",
    "Ada lebih dari 30 branch offline di Bali, Jabodetabek, Surabaya, Bandung, Sumatera, Kalimantan, Filipina, hingga Mesir.": "There are more than 30 offline branches in Bali, Greater Jakarta, Surabaya, Bandung, Sumatra, Kalimantan, the Philippines, and Egypt.",
    "Jika anak tidak hadir, apakah pertemuan hangus?": "If a child is absent, is the meeting forfeited?",
    "Tidak. Dengan sistem belajar adaptif, pertemuan bisa diganti ke hari berikutnya.": "No. With the adaptive learning system, the meeting can be rescheduled to another day.",
    "Apakah anak bisa skip level?": "Can children skip a level?",
    "Bisa. Metode belajar fleksibel disesuaikan dengan kemampuan dan pemahaman anak.": "Yes. The flexible learning method is adjusted to each child's ability and understanding.",
    "Apakah ada trial class sebelum daftar?": "Is there a trial class before registration?",
    "Ya, tersedia free trial class untuk mengenal metode belajar dan melihat kesiapan anak sebelum mendaftar.": "Yes, a free trial class is available to experience the learning method and assess readiness before registration.",
    "Daftar FREE Trial Class, Sekarang!": "Register for a FREE Trial Class Now!",
    "Lihat kelas, cara kami mengajar, dan apa yang akan siswa pelajari selama 60 menit. Gratis, slot terbatas.": "See the class, how we teach, and what students will learn in 60 minutes. Free, limited slots.",
    "Daftar via WhatsApp": "Register via WhatsApp",
    "Login ke Portal": "Login to Portal"
  }
};

export default function LandingPage() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState('home');
  const languageCode = getLanguageCode(i18n.language);
  const lt = (value) => landingText[languageCode]?.[value] || value;

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          let current = 'home';

          navItems.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el && scrollY >= el.offsetTop - 180) current = id;
          });

          setActiveSection(current);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-surface dark:bg-[#0D1B2A] text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container min-h-screen transition-colors duration-300">
      <header className="fixed top-0 w-full z-50 glass-header shadow-sm dark:shadow-none dark:bg-[#0D1B2A]/80 dark:backdrop-blur-xl dark:border-b dark:border-white/10 transition-colors duration-300">
        <div className="flex justify-between items-center px-6 py-3 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <img src="/images/logo.png" alt="Timedoor Academy" className="h-8 md:h-10 w-auto object-contain" />
          </div>

          <nav className="hidden xl:flex items-center gap-2">
            {navItems.map(item => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                className={`font-headline font-bold text-sm px-4 py-2 rounded-full transition-all duration-300 ${
                  activeSection === item.id
                    ? 'bg-primary/10 text-primary dark:bg-primary-fixed/20 dark:text-primary-fixed'
                    : 'text-on-surface-variant dark:text-white/70 hover:bg-surface-container-low dark:hover:bg-white/5'
                }`}
              >
                {lt(item.label)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-4">
            <button
              onClick={() => changeToNextLanguage(i18n)}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/60 dark:bg-[#1E3148]/60 hover:bg-white dark:hover:bg-[#1E3148] border border-outline-variant/20 dark:border-white/10 backdrop-blur-md shadow-sm transition-all active:scale-95 group"
              title={t('changeLanguage')}
            >
              <span className="material-symbols-outlined text-[18px] text-primary dark:text-primary-fixed group-hover:rotate-180 transition-transform duration-500">language</span>
              <span className="font-headline font-extrabold text-xs text-on-background dark:text-white tracking-wider">{getLanguageToggleLabel(i18n.language)}</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-10 h-10 hidden sm:flex items-center justify-center rounded-full bg-white/60 dark:bg-[#1E3148]/60 hover:bg-white dark:hover:bg-[#1E3148] border border-outline-variant/20 dark:border-white/10 backdrop-blur-md shadow-sm transition-all active:scale-95 text-yellow-500 dark:text-yellow-400 group"
              title={t('themeToggle')}
            >
              <span className="material-symbols-outlined text-[20px] group-hover:rotate-[360deg] transition-transform duration-500">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <Link to="/login" className="bg-gradient-primary text-white px-7 py-2.5 rounded-full font-headline font-bold text-sm shadow-[0_8px_16px_rgba(3,111,0,0.2)] dark:shadow-[0_8px_16px_rgba(62,231,45,0.15)] hover:-translate-y-1 hover:shadow-[0_12px_20px_rgba(3,111,0,0.3)] active:scale-95 transition-all flex items-center gap-2 ml-1 border border-white/20">
              <span className="material-symbols-outlined text-[18px]">login</span>
              {t('login')}
            </Link>
          </div>
        </div>
        <div className="bg-surface-container-low dark:bg-secondary-dim h-[1px] w-full"></div>
      </header>

      <main className="pt-20">
        <section id="home" className="relative px-6 py-20 md:py-32 overflow-hidden dark:bg-[#0D1B2A]">
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-primary-container/20 dark:bg-primary-fixed/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-tertiary-container/20 dark:bg-blue-500/10 rounded-full blur-[80px]"></div>

          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10">
            <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
              <span className="inline-block px-4 py-1.5 rounded-full bg-secondary-container dark:bg-[#1E3148] text-on-secondary-container dark:text-white font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-outline-variant/20 shadow-sm">
                Timedoor Academy Sukomanunggal
              </span>
              <h1 className="text-5xl md:text-7xl font-headline font-extrabold text-on-background dark:text-white leading-[1.1] mb-8 tracking-tight">
                {lt("Don't Just Play a Game, Make One!")}
              </h1>
              <p className="text-lg md:text-xl text-on-surface-variant dark:text-inverse-on-surface mb-10 max-w-xl leading-relaxed">
                {lt('Ubah kebiasaan main gadget menjadi skill produktif. Anak belajar coding, membuat game, website, aplikasi mobile, AI, dan IoT melalui kelas kecil, roadmap jelas, dan LMS digital.')}
              </p>
              <div className="flex flex-wrap gap-4">
                <a href="https://wa.me/6287780430543?text=Halo%20Admin%20Timedoor%20Academy%20Sukomanunggal,%20saya%20ingin%20daftar%20free%20trial%20class." target="_blank" rel="noreferrer" className="bg-gradient-primary text-white font-headline font-bold px-8 py-4 rounded-full shadow-[0_8px_30px_rgb(3,111,0,0.3)] hover:shadow-[0_8px_30px_rgb(3,111,0,0.5)] hover:-translate-y-1 active:scale-95 transition-all">
                  {lt('Daftar Free Trial')}
                </a>
                <a href="#roadmap" className="bg-surface-container-lowest dark:bg-surface-container-highest text-primary border-2 border-primary/10 font-headline font-bold px-8 py-4 rounded-full hover:bg-surface-container-low hover:-translate-y-1 transition-all">
                  {lt('Lihat Roadmap')}
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 2 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 dark:from-primary-fixed/20 to-transparent rounded-2xl transform rotate-3 blur-sm"></div>
              <div className="relative rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] border-4 border-white dark:border-[#1E3148] group hover:rotate-0 transition-all duration-500">
                <img alt={lt('One-Stop Edutech Center')} className="w-full h-[500px] object-cover group-hover:scale-105 transition-transform duration-700" src="/images/edutech.jpg" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <div className="absolute -bottom-6 -left-6 bg-surface-container-lowest dark:bg-[#1E3148] dark:border-[#38bdf8]/20 p-6 rounded-2xl shadow-xl dark:shadow-[0_10px_30px_rgba(0,0,0,0.8)] max-w-[250px] border border-outline-variant/15 animate-bounce-in">
                <div className="text-4xl font-headline font-extrabold text-primary mb-1">93%</div>
                <p className="text-sm font-bold text-on-surface dark:text-white">{lt('orang tua sulit membuat anak lepas dari gadget.')}</p>
                <p className="text-xs text-on-surface-variant dark:text-inverse-on-surface mt-2">{lt('Solusinya: arahkan gadget untuk berkarya.')}</p>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="why" className="py-24 px-6 bg-surface-container-low dark:bg-[#112236] rounded-[4rem] dark:border dark:border-white/5 relative z-10">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center"
          >
            <motion.div variants={fadeInUp}>
              <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-background dark:text-white mb-8 leading-tight">
                {lt('Sulitkah membuat anak berhenti main gadget?')}
              </h2>
              <p className="text-lg text-on-surface-variant dark:text-white/80 leading-relaxed mb-8">
                {lt('Booklet Timedoor menekankan bahwa menjauhkan anak dari dunia digital bukanlah solusi. Anak perlu diarahkan agar minat terhadap gadget berubah menjadi kemampuan membuat produk digital sendiri.')}
              </p>
              <div className="space-y-5">
                {solutions.map((point) => (
                  <div key={lt(point.title)} className="flex items-center gap-4 group">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${point.bg} ${point.color} group-hover:scale-110 transition-transform`}>
                      <span className="material-symbols-outlined text-2xl">{point.icon}</span>
                    </div>
                    <div>
                      <h3 className="font-headline font-extrabold text-on-background dark:text-white">{lt(point.title)}</h3>
                      <p className="text-sm text-on-surface-variant dark:text-white/70 leading-6">{lt(point.desc)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-6">
              {whyCodingPoints.map((item, idx) => (
                <motion.div
                  variants={fadeInUp}
                  key={lt(item.text)}
                  className="bg-surface-container-highest dark:bg-[#1E3148] p-7 rounded-3xl text-center shadow-lg dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] border border-outline-variant/10 dark:border-white/5 hover:-translate-y-2 hover:shadow-xl dark:hover:border-white/20 transition-all duration-300"
                >
                  <span className="material-symbols-outlined text-5xl mb-4 text-primary dark:text-primary-fixed">{item.icon}</span>
                  <div className="font-headline text-sm font-extrabold text-tertiary mb-2">0{idx + 1}</div>
                  <p className="text-sm font-bold leading-6 text-on-surface dark:text-white">{lt(item.text)}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="py-24 px-6 bg-surface-container-low/60 dark:bg-[#0D1B2A]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-14">
              <span className="inline-block px-4 py-1.5 rounded-full bg-secondary-container dark:bg-[#1E3148] text-on-secondary-container dark:text-white font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-outline-variant/20 shadow-sm">
                {lt('Future Skill')}
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-background dark:text-white">
                {lt('Semua profesi akan butuh IT.')}
              </h2>
              <p className="text-on-surface-variant dark:text-white/80 max-w-3xl mx-auto text-lg leading-relaxed mt-5">
                {lt('Walaupun anak tidak menjadi programmer, skill IT menjadi bekal penting untuk berpikir logis, memahami teknologi, dan beradaptasi dengan masa depan.')}
              </p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {professions.map((prof) => (
                <motion.div
                  variants={fadeInUp}
                  key={lt(prof.text)}
                  className="bg-surface-container-low dark:bg-[#1E3148] p-6 rounded-3xl flex flex-col items-center text-center shadow-md border border-outline-variant/10 dark:border-white/5 hover:-translate-y-2 hover:shadow-xl transition-all"
                >
                  <span className={`material-symbols-outlined text-5xl mb-4 ${prof.color}`}>{prof.icon}</span>
                  <h4 className="font-headline font-bold text-on-background dark:text-white text-sm">{lt(prof.text)}</h4>
                  <p className="text-xs leading-5 text-on-surface-variant dark:text-white/70 mt-3">{lt(prof.example)}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="py-20 px-6 dark:bg-[#0D1B2A] relative" id="curriculum">
          <div className="absolute top-1/2 left-0 w-full h-64 bg-purple-500/5 dark:bg-purple-500/10 -skew-y-3 pointer-events-none"></div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="max-w-6xl mx-auto relative z-10"
          >
            <motion.div variants={fadeInUp} className="text-center mb-10">
              <span className="inline-block px-4 py-1.5 rounded-full bg-secondary-container dark:bg-[#1E3148] text-on-secondary-container dark:text-white font-headline font-bold text-xs uppercase tracking-widest mb-5 border border-outline-variant/20 shadow-sm">
                {lt('Kurikulum Kami')}
              </span>
              <h2 className="text-3xl md:text-4xl font-headline font-extrabold text-on-background dark:text-white">
                {lt('Dari visual coding sampai AI dan IoT.')}
              </h2>
              <p className="text-on-surface-variant dark:text-white/80 max-w-2xl mx-auto text-base leading-relaxed mt-4">
                {lt('Topik belajar disusun bertahap dari dasar digital literacy sampai project coding yang bisa dipresentasikan.')}
              </p>
            </motion.div>

            <motion.div variants={staggerContainer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {curriculumTopics.map((item) => (
                <motion.div variants={fadeInUp} key={lt(item.title)} className={`flex items-start gap-3 p-5 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all ${item.color} border backdrop-blur-sm`}>
                  <span className="material-symbols-outlined mt-0.5 text-2xl">{item.icon}</span>
                  <div>
                    <span className="font-headline font-extrabold text-sm block">{lt(item.title)}</span>
                    <p className="text-xs leading-5 mt-1.5 opacity-80">{lt(item.desc)}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section className="py-20 px-6 bg-surface-container-low dark:bg-[#112236] border-y border-outline-variant/10 dark:border-white/5" id="location">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-6xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-10">
              <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300 font-headline font-bold text-xs uppercase tracking-widest mb-5 border border-green-200 dark:border-green-500/30 shadow-sm">
                {lt('Lokasi Cabang')}
              </span>
              <h2 className="text-3xl md:text-4xl font-headline font-extrabold text-on-background dark:text-white">
                {lt('Datang langsung ke Timedoor Academy Surabaya.')}
              </h2>
              <p className="text-on-surface-variant dark:text-white/80 max-w-2xl mx-auto text-base leading-relaxed mt-4">
                {lt('Cek lokasi cabang, buka rute di Google Maps, atau hubungi admin untuk jadwal free trial class.')}
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-5 items-stretch">
              <motion.div variants={fadeInUp} className="bg-surface-container-lowest dark:bg-[#1E3148] rounded-3xl overflow-hidden shadow-lg border border-outline-variant/10 dark:border-white/5 flex flex-col">
                <div className="relative h-48 md:h-56 overflow-hidden">
                  <img src="/images/17.png" alt={lt('Timedoor Academy Sukomanunggal branch')} className="w-full h-full object-cover" />
                </div>

                <div className="p-6 md:p-7 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 dark:bg-primary-fixed/20 text-primary dark:text-primary-fixed flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-2xl">location_on</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-headline font-extrabold text-2xl text-on-background dark:text-white mb-2">{lt('Branch Surabaya')}</h3>
                        <p className="text-sm text-on-surface-variant dark:text-white/75 leading-6 mb-5">
                          {lt('Ruko Satelite Town Square, F-11, Sukomanunggal, Surabaya, Jawa Timur 60188.')}
                        </p>
                      </div>
                    </div>
                  <div className="space-y-3 text-xs md:text-sm text-on-surface-variant dark:text-white/75">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary text-xl">call</span>
                      <span className="font-bold">Admin: +62 877-8043-0543 (Ms. Auliza)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary text-xl">schedule</span>
                      <span>{lt('Konsultasi jadwal trial bisa lewat WhatsApp sebelum datang.')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-6">
                  <a href={branchMapUrl} target="_blank" rel="noreferrer" className="bg-gradient-primary text-white font-headline font-bold px-5 py-2.5 rounded-full shadow-md hover:-translate-y-1 hover:shadow-lg transition-all flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-xl">directions</span>
                    {lt('Buka Rute')}
                  </a>
                  <a href="https://wa.me/6287780430543?text=Halo%20Ms.%20Auliza,%20saya%20ingin%20bertanya%20lokasi%20dan%20jadwal%20free%20trial%20Timedoor%20Academy%20Sukomanunggal." target="_blank" rel="noreferrer" className="bg-surface-container-low dark:bg-white/10 text-primary dark:text-primary-fixed font-headline font-bold px-5 py-2.5 rounded-full border border-primary/10 dark:border-white/10 hover:-translate-y-1 hover:shadow-md transition-all flex items-center gap-2 text-sm">
                    <span className="material-symbols-outlined text-xl">chat</span>
                    {lt('Tanya Admin')}
                  </a>
                </div>
                </div>
              </motion.div>

              <motion.div variants={fadeInUp} className="bg-surface-container-lowest dark:bg-[#1E3148] rounded-3xl overflow-hidden shadow-lg border border-outline-variant/10 dark:border-white/5 min-h-[260px] lg:min-h-0">
                <iframe
                  title="Google Maps Timedoor Academy Surabaya"
                  src={branchMapEmbedUrl}
                  className="w-full h-full min-h-[260px] border-0"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </motion.div>
            </div>

            <motion.div variants={fadeInUp} className="mt-6 bg-surface-container-lowest dark:bg-[#1E3148] rounded-2xl border border-outline-variant/10 dark:border-white/5 p-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary/10 dark:bg-primary-fixed/20 text-primary dark:text-primary-fixed flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-2xl">travel_explore</span>
                </div>
                <div>
                  <h3 className="font-headline font-extrabold text-base text-on-background dark:text-white">{lt('Timedoor Academy di Indonesia')}</h3>
                  <p className="text-sm text-on-surface-variant dark:text-white/75 leading-6 mt-1">
                    {branches.join(', ')}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section className="py-24 px-6 bg-surface-container-low dark:bg-[#112236] border-y border-outline-variant/10 dark:border-white/5">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center"
          >
            <motion.div variants={fadeInUp} className="order-2 md:order-1 relative">
              <div className="absolute -top-10 -left-10 w-72 h-72 bg-primary/20 dark:bg-primary-fixed/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 -right-10 w-72 h-72 bg-blue-500/20 dark:bg-blue-400/10 rounded-full blur-3xl"></div>
              <div className="relative rounded-3xl overflow-hidden shadow-2xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-4 border-white dark:border-[#1E3148] group">
                <img src="/images/lms-dashboard.png" alt="LMS Dashboard" className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            </motion.div>
            <motion.div variants={fadeInUp} className="order-1 md:order-2">
              <span className="inline-block px-4 py-1.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-blue-200 dark:border-blue-500/30 shadow-sm">
                Learning Management System
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-background dark:text-white mb-6 leading-tight">
                {lt('Belajar lebih fokus, mandiri, dan terpantau.')}
              </h2>
              <p className="text-lg text-on-surface-variant dark:text-inverse-on-surface mb-10 leading-relaxed">
                {lt('LMS Timedoor digunakan untuk mengatur materi pembelajaran online, menampilkan course, quiz, progress, activity, dan membantu siswa mengakses materi kapan saja.')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ['center_focus_strong', 'Tanpa gangguan, siswa lebih fokus'],
                  ['devices', 'Materi digital bisa diakses kapan saja'],
                  ['quiz', 'Quiz dan assignment interaktif'],
                  ['monitoring', 'Progress dan activity tracking'],
                  ['school', 'Belajar lebih mandiri'],
                  ['workspace_premium', 'Sertifikat di akhir level'],
                ].map(([icon, title]) => (
                  <motion.div variants={fadeInUp} key={title} className="flex items-center gap-4 bg-surface-container-lowest dark:bg-[#1E3148] p-5 rounded-2xl border border-outline-variant/10 dark:border-white/5 shadow-sm hover:shadow-md dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] transition-all hover:-translate-y-1">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 dark:bg-primary-fixed/20 text-primary dark:text-primary-fixed flex items-center justify-center">
                      <span className="material-symbols-outlined text-2xl">{icon}</span>
                    </div>
                    <span className="font-headline font-bold text-on-surface dark:text-white">{lt(title)}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section className="py-32 px-6 dark:bg-[#0D1B2A] rounded-t-[4rem] border-t border-outline-variant/10 dark:border-white/5 relative" id="roadmap">
          <div className="absolute top-0 right-0 w-full h-[500px] bg-gradient-to-b from-primary/5 dark:from-primary-fixed/5 to-transparent rounded-t-[4rem] pointer-events-none"></div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto relative z-10"
          >
            <motion.div variants={fadeInUp} className="text-center mb-20">
              <span className="inline-block px-4 py-1.5 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-purple-200 dark:border-purple-500/30 shadow-sm">
                Curriculum Roadmap
              </span>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-headline font-extrabold text-on-background dark:text-white mb-6">{lt('Roadmap Program')}</h2>
              <p className="text-on-surface-variant dark:text-white/80 max-w-3xl mx-auto text-lg md:text-xl leading-relaxed">
                {lt('Jalur lengkap dari usia 5 sampai 18 tahun. Setiap course punya timeline, software, tujuan, dan output project.')}
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
              {tracks.map((track) => (
                <motion.div
                  variants={fadeInUp}
                  key={lt(track.title)}
                  className={`h-full ${track.bg} rounded-[1.5rem] p-6 shadow-md dark:shadow-[0_12px_30px_rgba(0,0,0,0.45)] hover:-translate-y-2 hover:shadow-xl transition duration-500 border ${track.border} relative overflow-hidden group`}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-2xl -mr-10 -mt-10 ${track.badge}`}></div>
                  <div className="mb-5 relative z-10">
                    <span className={`${track.badge} text-white px-4 py-1.5 rounded-full text-xs font-headline font-bold shadow-md inline-block`}>{lt(track.age)}</span>
                  </div>
                  <h3 className={`text-2xl md:text-[1.5rem] font-headline font-extrabold ${track.text} mb-3 relative z-10`}>{lt(track.title)}</h3>
                  <p className="text-sm md:text-[0.95rem] text-on-surface-variant dark:text-white/80 mb-6 leading-relaxed relative z-10 font-body">{lt(track.desc)}</p>
                  <div className="space-y-3 text-on-surface-variant dark:text-white/90 relative z-10">
                    {track.courses.map(([name, meta, output]) => (
                      <div key={lt(name)} className="rounded-2xl bg-white/70 dark:bg-black/20 p-3.5 border border-white/60 dark:border-white/10">
                        <h4 className={`font-headline font-extrabold text-sm md:text-[0.95rem] ${track.text}`}>{lt(name)}</h4>
                        <p className="text-[0.68rem] md:text-xs leading-5 mt-1.5 font-bold">{lt(meta)}</p>
                        <p className="text-[0.68rem] md:text-xs leading-5 mt-1 opacity-80">{lt('Output')}: {lt(output)}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <section id="pricing" className="py-24 px-6 bg-surface-container-low dark:bg-[#112236] border-y border-outline-variant/10 dark:border-white/5">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300 font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-green-200 dark:border-green-500/30 shadow-sm">
                {lt('Biaya Kelas Offline')}
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-background dark:text-white">{lt('Pembayaran fleksibel')}</h2>
              <p className="text-on-surface-variant dark:text-white/80 max-w-3xl mx-auto text-lg leading-relaxed mt-5">
                {lt('Bisa dibayar per bulan atau bundle per level. Biaya registrasi Rp300.000 sudah termasuk class kit berupa LMS Subscription, T-shirt, dan sertifikat di akhir level.')}
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="bg-primary text-white rounded-[2rem] p-8 md:p-10 shadow-xl mb-10">
              <h3 className="font-headline font-extrabold text-3xl text-center mb-8">{lt('Harga Kelas Per Bulan')}</h3>
              <div className="grid grid-cols-3 gap-4 text-center font-headline font-extrabold border-b border-white/30 pb-4">
                <span>{lt('Bahasa')}</span>
                <span>{lt('1x / Minggu')}</span>
                <span>{lt('2x / Minggu')}</span>
              </div>
              {monthlyPricing.map(row => (
                <div key={lt(row.language)} className="grid grid-cols-3 gap-4 text-center py-6 border-b border-white/20">
                  <span className="font-bold">{lt(row.language)}</span>
                  <span>{lt(row.once)}</span>
                  <span>{lt(row.twice)}</span>
                </div>
              ))}
              <p className="text-center text-sm mt-6 opacity-90">{lt('Sibling Discount: cashback 50.000 IDR untuk masing-masing anak tiap bulan.')}</p>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-3">
              {bundles.map(bundle => (
                <motion.div variants={fadeInUp} key={lt(bundle.meetings)} className="bg-surface-container-lowest dark:bg-[#1E3148] rounded-3xl overflow-hidden shadow-lg border border-outline-variant/10 dark:border-white/5">
                  <div className={`${bundle.color} text-white text-center py-5 font-headline font-extrabold text-3xl`}>{lt(bundle.meetings)}</div>
                  <div className="p-6 space-y-4">
                    {bundle.perks.map(perk => (
                      <div key={lt(perk)} className="flex gap-3 text-sm font-bold text-on-surface-variant dark:text-white/80">
                        <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                        <span>{lt(perk)}</span>
                      </div>
                    ))}
                    <div className="rounded-2xl bg-surface-container-low dark:bg-black/20 p-4">
                      <h4 className="font-headline font-extrabold text-on-background dark:text-white mb-3">{lt('Indonesia')}</h4>
                      <div className="flex justify-between text-sm"><span>{lt('1x / Week')}</span><strong>{bundle.indonesia[0]}</strong></div>
                      <div className="flex justify-between text-sm mt-2"><span>{lt('2x / Week')}</span><strong>{bundle.indonesia[1]}</strong></div>
                    </div>
                    <div className="rounded-2xl bg-surface-container-low dark:bg-black/20 p-4">
                      <h4 className="font-headline font-extrabold text-on-background dark:text-white mb-3">{lt('English')}</h4>
                      <div className="flex justify-between text-sm"><span>{lt('1x / Week')}</span><strong>{bundle.english[0]}</strong></div>
                      <div className="flex justify-between text-sm mt-2"><span>{lt('2x / Week')}</span><strong>{bundle.english[1]}</strong></div>
                    </div>
                    <p className="text-xs text-on-surface-variant dark:text-white/60">{lt('No refund. Laptop not included.')}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div variants={fadeInUp} className="grid gap-6 md:grid-cols-2 mt-8">
              <div className="rounded-3xl bg-inverse-surface dark:bg-[#1A2B3C] text-white p-8 shadow-xl">
                <h3 className="font-headline font-extrabold text-3xl mb-4">{lt('Friend Referral')}</h3>
                <p className="text-4xl font-headline font-extrabold text-tertiary mb-4">{lt('Rp 200.000 / siswa')}</p>
                <p className="leading-relaxed opacity-90">{lt('Daftar sebagai partner via WhatsApp, bagikan kode referral, temanmu daftar dan menyelesaikan pembayaran. Kamu mendapat cashback dan temanmu mendapat diskon Rp50.000.')}</p>
              </div>
              <div className="rounded-3xl bg-primary text-white p-8 shadow-xl">
                <h3 className="font-headline font-extrabold text-3xl mb-4">{lt('Laptop Rent')}</h3>
                <p className="text-lg font-bold mb-2">{lt('1x seminggu: Rp100.000 / 4x pertemuan / bulan')}</p>
                <p className="text-lg font-bold">{lt('2x seminggu: Rp150.000 / 8x pertemuan / bulan')}</p>
              </div>
            </motion.div>
          </motion.div>
        </section>

        <section className="py-24 px-6 dark:bg-[#0D1B2A]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="max-w-3xl mx-auto text-center mb-14">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-yellow-200 dark:border-yellow-500/30 shadow-sm">
                <span className="material-symbols-outlined text-[18px]">emoji_events</span>
                {lt('Prestasi Siswa')}
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-background dark:text-white mb-6">
                {lt('Karya dan kompetisi yang membanggakan.')}
              </h2>
              <p className="text-lg text-on-surface-variant dark:text-white/80 leading-relaxed">
                {lt('Beberapa pencapaian siswa Timedoor Academy Sukomanunggal di coding competition, game maker, AI, dan coding camp.')}
              </p>
            </motion.div>

            <motion.div variants={staggerContainer} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {achievements.slice(0, 4).map((item) => (
                <motion.article
                  key={`${item.student}-${lt(item.event)}-${lt(item.category)}`}
                  variants={fadeInUp}
                  className="group overflow-hidden rounded-3xl bg-surface-container-lowest dark:bg-[#1E3148] border border-outline-variant/10 dark:border-white/5 shadow-md hover:-translate-y-1 hover:shadow-xl transition duration-300"
                >
                  <div className="bg-gradient-to-br from-green-50 via-white to-yellow-50 dark:from-[#102A24] dark:via-[#17263A] dark:to-[#2A2814] p-3">
                    <div className="h-[20rem] sm:h-[21rem] lg:h-[20.5rem] xl:h-[21rem] rounded-2xl overflow-hidden bg-[#10AF13]/10 dark:bg-black/20 border border-white/70 dark:border-white/10 flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={`${item.student} - ${lt(item.title)} ${lt(item.event)}`}
                        className="h-full w-full object-cover scale-[1.06] group-hover:scale-[1.14] transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  <div className="p-5 min-h-[11rem]">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center rounded-full bg-primary/10 dark:bg-primary-fixed/20 px-3 py-1 text-xs font-headline font-extrabold text-primary dark:text-primary-fixed">
                        {lt(item.title)}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-yellow-100 dark:bg-yellow-500/20 px-3 py-1 text-xs font-headline font-extrabold text-yellow-800 dark:text-yellow-300">
                        {lt(item.category)}
                      </span>
                    </div>
                    <h3 className="font-headline text-xl font-extrabold text-on-background dark:text-white leading-tight">
                      {item.student}
                    </h3>
                    <p className="mt-2 text-sm font-bold leading-6 text-on-surface-variant dark:text-white/75">
                      {lt(item.event)}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>

            <motion.div variants={staggerContainer} className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:max-w-[calc(75%-0.625rem)] lg:mx-auto">
              {achievements.slice(4).map((item) => (
                <motion.article
                  key={`${item.student}-${lt(item.event)}-${lt(item.category)}`}
                  variants={fadeInUp}
                  className="group overflow-hidden rounded-3xl bg-surface-container-lowest dark:bg-[#1E3148] border border-outline-variant/10 dark:border-white/5 shadow-md hover:-translate-y-1 hover:shadow-xl transition duration-300"
                >
                  <div className="bg-gradient-to-br from-green-50 via-white to-yellow-50 dark:from-[#102A24] dark:via-[#17263A] dark:to-[#2A2814] p-3">
                    <div className="h-[20rem] sm:h-[21rem] lg:h-[20.5rem] xl:h-[21rem] rounded-2xl overflow-hidden bg-[#10AF13]/10 dark:bg-black/20 border border-white/70 dark:border-white/10 flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={`${item.student} - ${lt(item.title)} ${lt(item.event)}`}
                        className="h-full w-full object-cover scale-[1.06] group-hover:scale-[1.14] transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                    </div>
                  </div>
                  <div className="p-5 min-h-[11rem]">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center rounded-full bg-primary/10 dark:bg-primary-fixed/20 px-3 py-1 text-xs font-headline font-extrabold text-primary dark:text-primary-fixed">
                        {lt(item.title)}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-yellow-100 dark:bg-yellow-500/20 px-3 py-1 text-xs font-headline font-extrabold text-yellow-800 dark:text-yellow-300">
                        {lt(item.category)}
                      </span>
                    </div>
                    <h3 className="font-headline text-xl font-extrabold text-on-background dark:text-white leading-tight">
                      {item.student}
                    </h3>
                    <p className="mt-2 text-sm font-bold leading-6 text-on-surface-variant dark:text-white/75">
                      {lt(item.event)}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </motion.div>
        </section>

        <section id="faq" className="py-24 px-6 bg-surface-container-low dark:bg-[#112236] border-y border-outline-variant/10 dark:border-white/5">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="text-center mb-14">
              <span className="inline-block px-4 py-1.5 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-headline font-bold text-xs uppercase tracking-widest mb-6 border border-blue-200 dark:border-blue-500/30 shadow-sm">
                FAQ
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-extrabold text-on-background dark:text-white">{lt('Frequently Asked Questions')}</h2>
            </motion.div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {faqs.map(([question, answer]) => (
                <motion.div key={question} variants={fadeInUp} className="bg-surface-container-lowest dark:bg-[#1E3148] rounded-3xl p-6 shadow-md border border-outline-variant/10 dark:border-white/5">
                  <h3 className="font-headline font-extrabold text-on-background dark:text-white">{lt('Q')}: {lt(question)}</h3>
                  <p className="text-sm leading-7 text-on-surface-variant dark:text-white/75 mt-3">{lt('A')}: {lt(answer)}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        <section className="py-24 px-6 relative overflow-hidden dark:bg-[#0D1B2A]">
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="max-w-5xl mx-auto bg-inverse-surface dark:bg-[#1A2B3C] text-on-primary dark:text-white p-12 md:p-20 rounded-[3rem] relative overflow-hidden text-center shadow-2xl dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)] dark:border dark:border-white/5"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/30 dark:bg-primary-fixed/20 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-secondary/30 dark:bg-blue-500/20 rounded-full blur-[80px] -ml-32 -mb-32 pointer-events-none"></div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-headline font-extrabold mb-8 relative z-10 leading-tight">
              {lt('Daftar FREE Trial Class, Sekarang!')}
            </h2>
            <p className="text-lg md:text-xl opacity-90 mb-12 max-w-3xl mx-auto relative z-10 font-body leading-relaxed">
              {lt('Lihat kelas, cara kami mengajar, dan apa yang akan siswa pelajari selama 60 menit. Gratis, slot terbatas.')}
            </p>
            <div className="flex flex-wrap justify-center gap-6 relative z-10">
              <a href="https://wa.me/6287780430543?text=Halo%20Ms.%20Auliza,%20saya%20ingin%20daftar%20free%20trial%20class%20Timedoor%20Academy%20Sukomanunggal." target="_blank" rel="noreferrer" className="bg-gradient-primary text-white font-headline font-bold px-10 py-5 rounded-full hover:-translate-y-1 hover:shadow-xl transition-all flex items-center gap-2 shadow-lg">
                <span className="material-symbols-outlined text-2xl">event_available</span>
                {lt('Daftar via WhatsApp')}
              </a>
              <Link to="/login" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-headline font-bold px-10 py-5 rounded-full border border-white/20 transition-all flex items-center gap-3 hover:-translate-y-1 hover:shadow-xl">
                <span className="material-symbols-outlined text-2xl">login</span>
                {lt('Login ke Portal')}
              </Link>
            </div>
          </motion.div>
        </section>

      </main>

      <footer className="bg-surface-container-high dark:bg-[#0A1628] py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <img src="/images/logo.png" alt="Timedoor Academy" className="h-10 md:h-12 w-auto object-contain mb-6" />
            <p className="text-on-surface-variant dark:text-white/70 max-w-md mb-8 leading-relaxed">
              {lt("Timedoor Academy Sukomanunggal. Don't Just Play a Game, Make One.")}
            </p>
          </div>
          <div>
            <h4 className="font-headline font-bold text-on-background dark:text-white mb-6">{lt('Programs')}</h4>
            <ul className="space-y-4 text-sm text-on-surface-variant dark:text-white/70">
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#roadmap">Junior Coder</a></li>
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#roadmap">Code Adventure</a></li>
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#roadmap">Python Developer</a></li>
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#roadmap">IoT & Robotics</a></li>
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#roadmap">Software Engineer</a></li>
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#roadmap">AI Engineer</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline font-bold text-on-background dark:text-white mb-6">{lt('Contact')}</h4>
            <ul className="space-y-4 text-sm text-on-surface-variant dark:text-white/70">
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#home">{lt('About Us')}</a></li>
              <li><a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="https://wa.me/6287780430543">WhatsApp</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-outline-variant/20 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-on-surface-variant dark:text-white/60">
          <p>© 2026 Timedoor Academy. All rights reserved. | Created by Sandrina Bramudya</p>
        </div>
      </footer>
    </div>
  );
}
