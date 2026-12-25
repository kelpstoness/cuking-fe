import type { Faq, FaqCategory } from '@/types/domain';
import type {
  AdoptionApplication,
  Article,
  Cat,
  CatPhoto,
  Feedback,
  Knowledge,
  Menu,
  MenuVariant,
  Promo,
  Reservation,
  SecurityLog,
  Shelter,
  SiteSettings,
  User,
} from '@/types/domain';
import { localDate } from '@/lib/format';

/** Data awal mode mock: profil dan menu dari materi resmi, status dan skor isian contoh. */

const now = new Date('2026-11-20T09:00:00+07:00');
const iso = (daysAgo = 0) => new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
/** Tanggal YYYY-MM-DD beberapa hari ke depan, untuk jadwal wawancara contoh. */
const day = (daysAhead: number) => iso(-daysAhead).slice(0, 10);

export const shelterSeed: Shelter = {
  id: 'shl-01',
  name: 'Foster home Bilik Kucing',
  story:
    'Kucing rescue yang belum punya rumah tinggal sementara di foster home Bilik Kucing, dirawat sampai siap diadopsi.',
  photo_url: '/media/cafe/interior-2.webp',
  contact_info: 'WhatsApp 0899 0819 994',
  address: 'Jl. Kukusan Raya No. 18, Beji, Depok, Jawa Barat',
  google_maps_url: 'https://maps.google.com/?q=Bilik+Kucing+Kukusan+Depok',
  donation_accounts: [
    {
      bank_name: 'BCA',
      account_number: '5460123498',
      account_name: 'Bilik Kucing Foster',
    },
    {
      bank_name: 'GoPay',
      account_number: '08990819994',
      account_name: 'Bilik Kucing Depok',
    },
  ],
  is_active: true,
};

/** Dua mitra dari seed cuking-be. Fotonya tautan luar, jadi dikosongkan di mode contoh. */
export const sheltersSeed: Shelter[] = [
  shelterSeed,
  {
    id: 'shl-02',
    name: 'Rumah Singgah Kucing Bandung',
    story:
      'Didirikan sejak 2019, Rumah Singgah Kucing Bandung merawat lebih dari 80 kucing jalanan yang diselamatkan dari kondisi terlantar dan memberikan perawatan medis lengkap sebelum siap diadopsi.',
    photo_url: null,
    contact_info: '0812-2233-4455 / @rumahsinggahkucing.bdg',
    address: 'Jl. Cisitu Lama No. 42, Coblong, Bandung, Jawa Barat',
    google_maps_url: 'https://maps.google.com/?q=Coblong+Bandung',
    donation_accounts: [
      {
        bank_name: 'Mandiri',
        account_number: '1300018877665',
        account_name: 'Rumah Singgah Kucing Bandung',
      },
    ],
    is_active: true,
  },
  {
    id: 'shl-03',
    name: 'PawFriends Rescue Jakarta',
    story:
      'Komunitas penyelamat kucing domestik dan ras campuran di Jakarta Selatan yang fokus pada sterilisasi, vaksinasi, dan program adopsi bertanggung jawab bersama Bilik Kucing.',
    photo_url: null,
    contact_info: '0813-8899-7766 / @pawfriends.jkt',
    address: 'Jl. Kemang Timur No. 9B, Mampang Prapatan, Jakarta Selatan',
    google_maps_url: 'https://maps.google.com/?q=Kemang+Timur+Jakarta+Selatan',
    donation_accounts: [
      {
        bank_name: 'BCA',
        account_number: '2170998811',
        account_name: 'Komunitas PawFriends Rescue',
      },
    ],
    is_active: true,
  },
];

const photo = (catId: string, url: string): CatPhoto => ({
  id: `ph-${catId}`,
  cat_id: catId,
  photo_url: url,
  is_primary: true,
  display_order: 1,
});

export const catSeed: Cat[] = [
  {
    id: 'cat-tuna',
    cat_code: 'BK001',
    shelter_id: null,
    name: 'Tuna',
    age_display: 'Dewasa',
    age_months: 48,
    age_category: 'Dewasa',
    gender: 'Jantan',
    story:
      'Tuna adalah salah satu kucing pertama yang direscue pemilik Bilik Kucing. Dia ditemukan saat masih berusia 3 bulan di tengah jalan raya dengan wajah penuh jamur. Karena energinya banyak, Tuna dilatih beberapa trik: lompat, high-five, dan datang saat dipanggil. Setelah steril dia jadi lebih santai, beratnya 5 kg, dan sekarang lebih suka dipangku orang favoritnya.',
    personality_tags: ['Ramah', 'Manja', 'Rakus'],
    health_notes:
      'Sudah vaksin dan steril. Porsi makan perlu dijaga karena berat badannya mudah naik.',
    status: 'Hanya di Kafe',
    is_vaccinated: true,
    is_sterilized: true,
    is_hypoallergenic: false,
    energy_score: 2,
    sociability_score: 5,
    is_simulated: false,
    created_at: iso(300),
    updated_at: iso(12),
    photos: [photo('cat-tuna', '/media/cats/tuna.webp')],
  },
  {
    id: 'cat-loki',
    cat_code: 'BK002',
    shelter_id: 'shl-01',
    name: 'Loki',
    age_display: 'Dewasa',
    age_months: 30,
    age_category: 'Dewasa',
    gender: 'Jantan',
    story:
      'Loki ditemukan bersama tiga saudaranya oleh Ibu Tiara, seorang cat lover di Jakarta Timur. Waktu ditemukan, Loki belum genap 3 bulan sehingga harus dirawat dulu. Meski sedikit pemalu dengan manusia, Loki ramah dengan kucing lain. Kalau sudah kenal, sifat manjanya keluar dan dia senang sekali dapat perhatian.',
    personality_tags: ['Pemalu', 'Manja', 'Vokal'],
    health_notes: 'Sudah vaksin dan steril.',
    status: 'Tersedia',
    is_vaccinated: true,
    is_sterilized: true,
    is_hypoallergenic: false,
    energy_score: 3,
    sociability_score: 4,
    is_simulated: false,
    created_at: iso(210),
    updated_at: iso(9),
    photos: [photo('cat-loki', '/media/cats/loki.webp')],
  },
  {
    id: 'cat-boncil',
    cat_code: 'BK003',
    shelter_id: 'shl-01',
    name: 'Boncil',
    age_display: 'Kitten',
    age_months: 7,
    age_category: 'Kitten',
    gender: 'Jantan',
    story:
      'Boncil tiba-tiba muncul di depan rumah pemilik Bilik Kucing tengah malam. Kemungkinan dia sengaja diletakkan di sana oleh tetangga sekitar supaya selamat. Boncil sangat ramah, periang, dan suka bermain. Energinya tinggi, jadi dia butuh teman sesama kitten. Di Bilik Kucing dia dekat dengan Inez.',
    personality_tags: ['Ramah', 'Manja', 'Suka Bermain'],
    health_notes: 'Sudah vaksin, belum steril karena masih kitten.',
    status: 'Tersedia',
    is_vaccinated: true,
    is_sterilized: false,
    is_hypoallergenic: false,
    energy_score: 5,
    sociability_score: 5,
    is_simulated: false,
    created_at: iso(120),
    updated_at: iso(3),
    photos: [photo('cat-boncil', '/media/cats/boncil.webp')],
  },
  {
    id: 'cat-merry',
    cat_code: 'BK004',
    shelter_id: 'shl-01',
    name: 'Merry',
    age_display: 'Dewasa',
    age_months: 42,
    age_category: 'Dewasa',
    gender: 'Betina',
    story:
      'Merry diselamatkan dari peternakan kucing yang tidak bertanggung jawab. Sejak kecil dia dikurung di kandang untuk dijadikan indukan, sampai akhirnya diselamatkan seorang cat lover dan mendapat tempat tinggal yang nyaman. Merry lebih suka menyendiri, pemalu, tapi sangat manis dan penyayang. Dia suka disikat dan mendengkur saat dibelai.',
    personality_tags: ['Soliter', 'Manja', 'Pemalu'],
    health_notes: 'Sudah vaksin dan steril. Butuh tempat tenang tanpa terlalu banyak kucing lain.',
    status: 'Dalam proses',
    is_vaccinated: true,
    is_sterilized: true,
    is_hypoallergenic: false,
    energy_score: 2,
    sociability_score: 2,
    is_simulated: false,
    created_at: iso(180),
    updated_at: iso(7),
    photos: [photo('cat-merry', '/media/cats/merry.webp')],
  },
  {
    id: 'cat-dusty',
    cat_code: 'BK005',
    shelter_id: 'shl-01',
    name: 'Dusty',
    age_display: 'Kitten',
    age_months: 8,
    age_category: 'Kitten',
    gender: 'Jantan',
    story:
      'Dusty ditemukan di pinggir jalan tanpa tanda keberadaan ibu atau saudaranya. Diperkirakan dia berasal dari peternakan kucing ras, lalu dibuang karena ada kelainan pada telinganya. Dusty kitten yang sangat lembut dan tidak punya banyak energi. Dia lebih suka bersantai dan berpelukan dengan pemiliknya daripada bermain seperti anak kucing lain.',
    personality_tags: ['Ramah', 'Manja', 'Kalem'],
    health_notes:
      'Sudah vaksin dan steril. Ada kelainan bentuk telinga, tidak mengganggu pendengaran menurut pemeriksaan dokter hewan.',
    status: 'Tersedia',
    is_vaccinated: true,
    is_sterilized: true,
    is_hypoallergenic: false,
    energy_score: 1,
    sociability_score: 4,
    is_simulated: false,
    created_at: iso(95),
    updated_at: iso(5),
    photos: [photo('cat-dusty', '/media/cats/dusty.webp')],
  },
  {
    id: 'cat-maya',
    cat_code: 'BK006',
    shelter_id: null,
    name: 'Maya',
    age_display: 'Dewasa',
    age_months: 36,
    age_category: 'Dewasa',
    gender: 'Betina',
    story:
      'Maya diadopsi dari seorang cat lover asal Jakarta bersama induknya, Shello, yang merupakan indukan kucing munchkin. Karena karakternya ramah, Maya bergabung dengan kucing-kucing di Bilik Kucing. Bulunya putih dan halus, dan dia senang menemani pengunjung yang duduk lama.',
    personality_tags: ['Ramah', 'Manja', 'Kalem'],
    health_notes: 'Sudah vaksin dan steril. Rutin disisir karena bulunya panjang.',
    status: 'Hanya di Kafe',
    is_vaccinated: true,
    is_sterilized: true,
    is_hypoallergenic: false,
    energy_score: 2,
    sociability_score: 5,
    is_simulated: false,
    created_at: iso(240),
    updated_at: iso(20),
    photos: [photo('cat-maya', '/media/cats/maya.webp')],
  },
  {
    id: 'cat-micah',
    cat_code: 'BK007',
    shelter_id: 'shl-01',
    name: 'Micah',
    age_display: 'Kitten',
    age_months: 9,
    age_category: 'Kitten',
    gender: 'Jantan',
    story:
      'Micah tiba di Bilik Kucing setelah tiga hari tanpa tempat tinggal. Saat ditemukan dia memakai kalung merah, tapi tidak ada orang di sekitar kafe yang mengenali dia. Micah sangat ramah, suka digendong dan dielus, dan selalu mencari perhatian pengunjung. Dia senang bermain dengan Spot yang sebaya dengannya.',
    personality_tags: ['Ramah', 'Manja', 'Suka Bermain'],
    health_notes: 'Sudah vaksin, belum steril karena masih kitten.',
    status: 'Tersedia',
    is_vaccinated: true,
    is_sterilized: false,
    is_hypoallergenic: false,
    energy_score: 4,
    sociability_score: 5,
    is_simulated: false,
    created_at: iso(60),
    updated_at: iso(2),
    photos: [photo('cat-micah', '/media/cats/micah.webp')],
  },
  {
    id: 'cat-petsy',
    cat_code: 'BK008',
    shelter_id: null,
    name: 'Petsy',
    age_display: 'Dewasa',
    age_months: 27,
    age_category: 'Dewasa',
    gender: 'Betina',
    story:
      'Petsy tiba di foster home Bilik Kucing setelah ditemukan berkeliaran di perumahan lebih dari seminggu. Setelah dirawat, diketahui dia hamil meski masih sangat muda, jadi kehamilannya berisiko tinggi dan dia harus disterilkan. Di luar jam bermain, Petsy lebih senang bersantai di tempat tinggi seperti cat tree atau kabinet sambil mengamati sekeliling.',
    personality_tags: ['Kalem', 'Manja', 'Soliter'],
    health_notes: 'Sudah vaksin dan steril. Riwayat kehamilan berisiko, sekarang sehat.',
    status: 'Hanya di Kafe',
    is_vaccinated: true,
    is_sterilized: true,
    is_hypoallergenic: false,
    energy_score: 2,
    sociability_score: 3,
    is_simulated: false,
    created_at: iso(150),
    updated_at: iso(14),
    photos: [photo('cat-petsy', '/media/cats/petsy.webp')],
  },
];

const menuRow = (
  id: string,
  name: string,
  category: string,
  price: number,
  is_available = true,
  is_best_seller = false,
  image_url: string | null = null,
  description: string | null = null,
  variants: MenuVariant[] = [],
): Menu => ({
  id,
  name,
  category,
  price,
  variants,
  is_available,
  is_best_seller,
  description,
  image_url,
  created_at: iso(200),
  updated_at: iso(30),
});

export const menuSeed: Menu[] = [
  menuRow(
    'mn-01',
    'Gula Aren',
    'Kopi Signature',
    18000,
    true,
    true,
    '/media/menu/drink-1.webp',
    'Espresso, susu segar, dan gula aren.',
    [
      { label: 'Regular', price: 18000 },
      { label: 'Large', price: 23000 },
    ],
  ),
  menuRow('mn-02', 'Spice Rum', 'Kopi Signature', 15000),
  menuRow(
    'mn-03',
    'Caramel Macchiato',
    'Kopi Signature',
    18000,
    true,
    true,
    '/media/menu/drink-3.webp',
    'Espresso dengan susu hangat dan sirup karamel.',
    [
      { label: 'Hot', price: 18000 },
      { label: 'Iced', price: 21000 },
    ],
  ),
  menuRow('mn-04', 'Latte', 'Espresso', 28000, true, false, null, null, [
    { label: 'Regular', price: 28000 },
    { label: 'Large', price: 33000 },
  ]),
  menuRow('mn-05', 'Americano', 'Espresso', 25000),
  menuRow('mn-06', 'Affogato', 'Espresso', 18000),
  menuRow('mn-07', 'Lychee Iced Tea', 'Tea & Fruity', 18000),
  menuRow('mn-08', 'Lemon Mojito', 'Tea & Fruity', 15000),
  menuRow('mn-09', 'Lemontea', 'Tea & Fruity', 15000),
  menuRow('mn-10', 'Ice Tea', 'Tea & Fruity', 10000),
  menuRow('mn-11', "Mac n' Cheese", 'Makanan', 38000),
  menuRow('mn-12', 'Spaghetti Carbonara', 'Makanan', 35000),
  menuRow('mn-13', 'Chilli Aglio Olio', 'Makanan', 22000),
  menuRow('mn-14', 'Popcorn Chicken M', 'Makanan', 20000),
  menuRow('mn-15', 'Popcorn Chicken XL', 'Makanan', 30000),
  menuRow('mn-16', 'Honey Butter Waffle', 'Snack & Dessert', 22000),
  menuRow('mn-17', 'Ice Cream Waffle', 'Snack & Dessert', 27000),
  menuRow('mn-18', 'Choco Chip Waffle', 'Snack & Dessert', 22000),
  menuRow('mn-19', 'Banana Pancake', 'Snack & Dessert', 25000),
  menuRow('mn-20', 'Banana Sundae', 'Snack & Dessert', 22000),
  menuRow('mn-21', 'Pisang Goreng Coklat Keju', 'Snack & Dessert', 20000),
  menuRow('mn-22', 'Fries Platter', 'Snack & Dessert', 23000),
  menuRow('mn-23', 'Animal Style Fries', 'Snack & Dessert', 20000),
  menuRow('mn-24', 'Churros', 'Snack & Dessert', 8000),
];

export const promoSeed: Promo[] = [
  {
    id: 'pr-01',
    title: 'Topping tambahan 4rb untuk semua minuman',
    image_url: '/media/menu/drink-1.webp',
    start_date: '2026-11-01',
    end_date: '2026-12-31',
    is_active: false,
    created_at: iso(19),
    updated_at: iso(19),
  },
  {
    id: 'pr-02',
    title: 'Paket ngopi sore, berlaku Selasa sampai Kamis',
    image_url: '/media/menu/drink-2.webp',
    start_date: '2026-11-10',
    end_date: '2026-12-10',
    is_active: false,
    created_at: iso(10),
    updated_at: iso(10),
  },
];

export const articleSeed: Article[] = [
  {
    id: 'ar-01',
    author_id: 'usr-admin',
    title: 'Sebelum mengadopsi, siapkan lima hal ini',
    slug: 'sebelum-mengadopsi-siapkan-lima-hal-ini',
    cover_image_url: '/media/cafe/interior-3.webp',
    excerpt:
      'Adopsi kucing bukan kejutan sehari. Ini daftar singkat yang biasanya ditanyakan pengelola sebelum pengajuan diproses.',
    content:
      'Pengajuan adopsi di Bilik Kucing selalu ditinjau dulu. Bukan untuk mempersulit, tapi supaya kucing tidak bolak-balik pindah rumah.\n\nPertama, izin penghuni rumah. Kalau kamu masih tinggal dengan keluarga atau di kos, pastikan pemilik rumah setuju ada kucing. Ini pertanyaan pertama yang kami tanyakan karena paling sering jadi alasan kucing dikembalikan.\n\nKedua, kesediaan biaya rutin. Pakan, pasir, vaksin tahunan, dan dana darurat ke dokter hewan. Nominalnya berbeda per kucing, tapi anggarannya harus ada setiap bulan, bukan hanya bulan pertama.\n\nKetiga, waktu di rumah. Kucing yang manja butuh ditemani. Kalau kamu sering keluar kota, siapkan pengasuh atau keluarga yang bisa merawat saat kamu pergi.\n\nKeempat, rencana sterilisasi. Untuk kitten, sterilisasi dijadwalkan setelah usia dan beratnya memenuhi syarat. Ini bagian dari komitmen adopsi, bukan opsional.\n\nKelima, kesabaran masa adaptasi. Dua minggu pertama kucing baru biasanya sembunyi, susah makan, atau mengeong malam. Itu normal. Sediakan satu ruangan kecil, kotak pasir, dan tempat sembunyi sebelum dia datang.\n\nKalau lima hal ini sudah siap, isi kuis kecocokan dulu. Hasil kuis membantu kami menyarankan kucing yang karakternya paling dekat dengan keseharianmu.',
    status: 'Terbit',
    meta_title: 'Lima hal yang perlu disiapkan sebelum mengadopsi kucing',
    meta_description:
      'Izin rumah, biaya rutin, waktu, sterilisasi, dan masa adaptasi. Lima hal yang ditanyakan pengelola sebelum pengajuan adopsi diproses.',
    focus_keyword: 'persiapan adopsi kucing',
    tags: ['adopsi kucing', 'persiapan'],
    is_noindex: false,
    published_at: iso(18),
    created_at: iso(20),
    updated_at: iso(18),
  },
  {
    id: 'ar-02',
    author_id: 'usr-admin',
    title: 'Kenapa kucing rescue di sini banyak yang pemalu',
    slug: 'kenapa-kucing-rescue-banyak-yang-pemalu',
    cover_image_url: '/media/cafe/interior-4.webp',
    excerpt:
      'Riwayat jalanan dan kandang membuat sebagian kucing lebih hati-hati. Ada cara membaca dan mendekatinya.',
    content:
      'Sebagian kucing di Bilik Kucing datang dari jalanan, sebagian dari peternakan yang tidak bertanggung jawab. Dua asal itu memberi pengalaman yang mirip: jarang disentuh manusia dengan lembut.\n\nKucing seperti Loki butuh waktu untuk mengenali orang. Awalnya dia menghindar, lalu duduk di jarak aman, baru kemudian mau didekati. Kalau kamu memaksanya keluar dari tempat sembunyi, prosesnya mundur lagi.\n\nYang bisa dilakukan: duduk diam di ruangan yang sama, biarkan dia datang sendiri, dan beri camilan dari jarak yang dia nyaman. Jangan angkat kalau dia belum siap.\n\nKucing pemalu biasanya jadi sangat manja setelah percaya. Merry, misalnya, lebih suka menyendiri hampir sepanjang hari, tapi mendengkur puas saat disikat.\n\nKalau kamu mencari kucing yang langsung naik ke pangkuan, kucing pemalu mungkin bukan pilihan pertama. Kalau kamu sabar dan tenang di rumah, mereka justru paling lengket.',
    status: 'Terbit',
    meta_title: 'Mengapa kucing rescue sering pemalu, dan cara mendekatinya',
    meta_description:
      'Riwayat jalanan dan kandang membuat kucing rescue lebih hati-hati. Ini cara mendekati kucing pemalu tanpa membuatnya mundur.',
    focus_keyword: 'kucing pemalu',
    tags: ['kucing rescue', 'perilaku kucing'],
    is_noindex: false,
    published_at: iso(9),
    created_at: iso(11),
    updated_at: iso(9),
  },
  {
    id: 'ar-03',
    author_id: 'usr-admin',
    title: 'Menu mana yang paling sering dipesan di kafe',
    slug: 'menu-paling-sering-dipesan',
    cover_image_url: '/media/menu/drink-3.webp',
    excerpt: 'Dari papan menu: tiga minuman dan dua makanan yang paling sering keluar dari dapur.',
    content:
      'Papan menu Bilik Kucing berisi kopi signature, espresso, teh dan minuman buah, makanan, serta snack dan dessert.\n\nUntuk minuman, Gula Aren dan Caramel Macchiato paling sering dipesan. Keduanya 18 ribu. Kalau kamu tidak minum kopi, Lemon Mojito dan Lychee Iced Tea jadi pilihan yang sering diambil pengunjung sore.\n\nUntuk makanan, Mac n Cheese dan Spaghetti Carbonara yang paling banyak keluar. Porsinya cukup untuk satu orang, dan biasanya dipesan berpasangan dengan Churros yang harganya 8 ribu.\n\nSemua topping, mulai whipcream, ice cream, caramel, sampai grass jelly, harganya 4 ribu.\n\nMenu bisa berubah. Kalau kamu datang untuk menu tertentu, tanya dulu lewat WhatsApp sebelum berangkat.',
    status: 'Terbit',
    meta_title: 'Menu favorit di Bilik Kucing, dari kopi sampai dessert',
    meta_description:
      'Gula Aren, Caramel Macchiato, Mac n Cheese, Spaghetti Carbonara, dan Churros. Menu yang paling sering dipesan di Bilik Kucing.',
    focus_keyword: null,
    tags: ['menu'],
    is_noindex: false,
    published_at: iso(3),
    created_at: iso(5),
    updated_at: iso(3),
  },
  {
    id: 'ar-04',
    author_id: 'usr-admin',
    title: 'Catatan operasional November',
    slug: 'catatan-operasional-november',
    cover_image_url: null,
    excerpt: 'Draf internal untuk pengumuman jam buka akhir tahun.',
    content: 'Draf. Belum diisi.',
    status: 'Draf',
    meta_title: null,
    meta_description: null,
    focus_keyword: null,
    tags: [],
    is_noindex: false,
    published_at: null,
    created_at: iso(1),
    updated_at: iso(1),
  },
];

export const userSeed: User[] = [
  {
    id: 'usr-admin',
    full_name: 'Pengelola Bilik Kucing',
    email: 'admin@bilikkucing.test',
    whatsapp_number: '628990819994',
    city_or_address: 'Kukusan, Beji, Depok',
    avatar_url: null,
    role: 'admin',
    is_email_verified: true,
    is_simulated: false,
    created_at: iso(300),
  },
  {
    id: 'usr-adopter',
    full_name: 'Pemohon Simulasi',
    email: 'adopter@bilikkucing.test',
    whatsapp_number: '6281234567890',
    city_or_address: 'Depok',
    avatar_url: null,
    role: 'user',
    is_email_verified: true,
    is_simulated: true,
    created_at: iso(30),
  },
];

export const applicationSeed: AdoptionApplication[] = [
  {
    id: 'app-01',
    user_id: 'usr-adopter',
    cat_id: 'cat-boncil',
    cat_name: 'Boncil',
    preference_id: null,
    applicant_name: 'Pemohon Simulasi Satu',
    whatsapp_number: '6281234567890',
    city_or_address: 'Beji, Depok',
    question_3_answer: 'Rumah sendiri, ada halaman berpagar',
    question_4_answer:
      'Sudah pernah merawat kitten. Siap menyediakan satu kamar untuk masa adaptasi.',
    is_consent_agreed: true,
    ai_match_score: 88.4,
    status: 'Menunggu Konfirmasi WA',
    ticket_code: 'ADP-2026-BNC01',
    occupation: 'Karyawan Swasta',
    adoption_reason:
      'Sudah pernah merawat kitten. Siap menyediakan satu kamar untuk masa adaptasi.',
    financial_readiness: 'Ya',
    existing_cats_sterilized: 'Tidak punya',
    readiness_level: 'Sangat siap',
    proposed_interview_date: day(3),
    proposed_interview_time: '14:00',
    risk_level: 'Aman',
    source: 'live',
    return_reason: null,
    admin_notes: null,
    reviewed_at: null,
    is_simulated: true,
    created_at: iso(2),
    updated_at: iso(2),
  },
  {
    id: 'app-02',
    user_id: 'usr-pemohon-lain',
    cat_id: 'cat-merry',
    cat_name: 'Merry',
    preference_id: null,
    applicant_name: 'Pemohon Simulasi Dua',
    whatsapp_number: '6281234567890',
    city_or_address: 'Margonda, Depok',
    question_3_answer: 'Sewa apartemen, sudah izin pemilik',
    question_4_answer: 'Tinggal sendiri dan bekerja dari rumah.',
    is_consent_agreed: true,
    ai_match_score: 71.2,
    status: 'Jadwal Wawancara Disepakati',
    ticket_code: 'ADP-2026-MRY02',
    occupation: 'Wiraswasta / Pengusaha / Pemilik Usaha',
    adoption_reason: 'Teman keluarga',
    financial_readiness: 'Ya',
    existing_cats_sterilized: 'Sudah',
    readiness_level: 'Jangka dekat',
    proposed_interview_date: day(2),
    proposed_interview_time: '10:00',
    scheduled_interview_date: day(2),
    scheduled_interview_time: '10:00',
    risk_level: 'Perlu Konfirmasi',
    source: 'live',
    return_reason: null,
    admin_notes: 'Minta foto ruangan sebelum keputusan.',
    reviewed_at: iso(1),
    is_simulated: true,
    created_at: iso(6),
    updated_at: iso(1),
  },
];

export const feedbackSeed: Feedback[] = [];

export const settingsSeed: SiteSettings = {
  id: 'set-01',
  cafe_name: 'Bilik Kucing',
  tagline:
    'Cat cafe dan eatery di Kukusan, Beji, Depok. Ngopi, main dengan kucing, atau cari kucing yang cocok buat diadopsi.',
  hero_image_url: '/media/cafe/hero-people.webp',
  address: 'Jl. K.H.M. Usman No.80A, Kukusan, Beji, Depok',
  opening_hours: 'Selasa sampai Minggu, 12.00 sampai 21.00, Senin tutup',
  whatsapp_number: '628990819994',
  instagram_handle: '@bilik.kucing',
  default_meta_title: 'Bilik Kucing, cat cafe dan program adopsi di Depok',
  default_meta_description:
    'Menu, jam buka, profil kucing, dan program adopsi Bilik Kucing di Kukusan, Beji, Depok.',
  cat_area_htm: null,
  cat_area_htm_promos: [],
  cat_area_htm_note: null,
  cat_area_max_guests: null,
  cat_area_rules: [
    {
      title: 'Wajib Melepas Alas Kaki & Memakai Kaos Kaki',
      description:
        'Lepas sepatu atau sandal sebelum masuk Catroom. Kaos kaki dan sandal khusus tersedia di area masuk.',
    },
    {
      title: 'Cuci Tangan Sebelum & Sesudah Bermain',
      description:
        'Gunakan sabun cuci tangan atau hand sanitizer yang disediakan demi kesehatan pengunjung dan anabul.',
    },
    {
      title: 'Dilarang Menggunakan Flash Kamera',
      description:
        'Silakan berfoto bersama kucing tanpa lampu kilat (flash) agar tidak membuat kucing kaget atau stres.',
    },
    {
      title: 'Dilarang Menggendong Paksa atau Membangunkan Kucing',
      description:
        'Biarkan kucing mendekat dengan nyaman dan jangan mengganggu kucing yang sedang tidur atau makan.',
    },
    {
      title: 'Dilarang Memberi Makanan Manusia',
      description:
        'Jangan memberikan makanan atau minuman kafe kepada kucing. Gunakan hanya snack kucing resmi dari staf.',
    },
  ],
  updated_at: iso(4),
};

/** Tanggal relatif terhadap hari ini supaya daftar admin selalu ada isinya. */
const hariKe = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return localDate(date);
};

const reservationRow = (
  row: Pick<
    Reservation,
    | 'id'
    | 'reservation_code'
    | 'customer_name'
    | 'whatsapp_number'
    | 'reservation_date'
    | 'reservation_time'
    | 'guest_count'
    | 'table_area'
    | 'status'
  > &
    Partial<Reservation>,
): Reservation => ({
  user_id: null,
  customer_email: null,
  special_requests: null,
  table_number: null,
  admin_notes: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...row,
});

export const reservationSeed = (): Reservation[] => [
  reservationRow({
    id: 'rsv-01',
    reservation_code: `RSV-${new Date().getFullYear()}-0001`,
    customer_name: 'Nadia Putri',
    whatsapp_number: '6281299887766',
    customer_email: 'nadia.putri@example.com',
    reservation_date: hariKe(0),
    reservation_time: '14:00',
    guest_count: 3,
    table_area: 'Catroom Area',
    special_requests: 'Mohon dekat area kucing yang ramah',
    status: 'Menunggu Konfirmasi',
  }),
  reservationRow({
    id: 'rsv-02',
    reservation_code: `RSV-${new Date().getFullYear()}-0002`,
    customer_name: 'Bima Pratama',
    whatsapp_number: '6281355443322',
    reservation_date: hariKe(0),
    reservation_time: '16:30',
    guest_count: 2,
    table_area: 'Indoor',
    status: 'Dikonfirmasi',
    table_number: 'Meja 04',
    admin_notes: 'Sudah dikonfirmasi via WhatsApp',
  }),
  reservationRow({
    id: 'rsv-03',
    reservation_code: `RSV-${new Date().getFullYear()}-0003`,
    user_id: 'usr-adopter',
    customer_name: 'Pemohon Simulasi',
    whatsapp_number: '6281234567890',
    reservation_date: hariKe(2),
    reservation_time: '13:00',
    guest_count: 4,
    table_area: 'Catroom Area',
    status: 'Menunggu Konfirmasi',
  }),
];

export const knowledgeSeed: Knowledge[] = [
  {
    id: 'kb-01',
    title: 'Peraturan Masuk Catroom Bilik Kucing',
    category: 'Aturan Kafe',
    content:
      'Pengunjung yang masuk ke area Catroom Bilik Kucing wajib melepas alas kaki (tersedia kaus kaki/sandal khusus), mencuci tangan atau menggunakan hand sanitizer, dilarang menggunakan flash kamera saat memotret kucing, dilarang menggendong kucing secara paksa atau membangunkan kucing yang sedang tidur, serta dilarang memberi makanan manusia kepada kucing.',
    tags: ['catroom', 'aturan', 'pengunjung', 'anak-anak'],
    is_active: true,
    created_at: iso(20),
    updated_at: iso(3),
  },
  {
    id: 'kb-02',
    title: 'Alur & Syarat Adopsi Kucing di Bilik Kucing',
    category: 'Panduan Adopsi',
    content:
      'Calon adopter wajib login dan mengisi kuesioner preferensi untuk melihat rekomendasi kucing yang paling cocok. Setelah tiket adopsi terbentuk, calon adopter mengonfirmasi jadwal wawancara offline bersama admin melalui WhatsApp.',
    tags: ['adopsi', 'syarat', 'wawancara'],
    is_active: true,
    created_at: iso(20),
    updated_at: iso(1),
  },
];

/** IP memakai rentang dokumentasi (RFC 5737), bukan alamat sungguhan. */
export const securityLogSeed = (): SecurityLog[] => {
  const at = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60_000).toISOString();
  return [
    {
      timestamp: at(12),
      level: 'error',
      event: 'SUSPICIOUS_PROBE',
      ip: '203.0.113.24',
      method: 'GET',
      url: '/.env',
      status: 404,
      strikes_15m: 6,
      message: 'Probe for sensitive .env file',
    },
    {
      timestamp: at(13),
      level: 'warn',
      event: 'SUSPICIOUS_PROBE',
      ip: '203.0.113.24',
      method: 'GET',
      url: '/wp-admin',
      status: 404,
      strikes_15m: 2,
      message: 'CMS/Admin scanner probe',
    },
    {
      timestamp: at(42),
      level: 'warn',
      event: 'AUTH_FAILED',
      ip: '198.51.100.7',
      method: 'POST',
      url: '/api/v1/auth/login',
      status: 401,
      strikes_15m: 1,
      message: 'Invalid email or password',
    },
    {
      timestamp: at(96),
      level: 'warn',
      event: 'ACCESS_FORBIDDEN',
      ip: '192.0.2.88',
      method: 'GET',
      url: '/api/v1/users',
      status: 403,
      strikes_15m: 1,
      message: 'Access forbidden',
    },
  ];
};

/** FAQ contoh. Isinya sama dengan FAQ bawaan beranda sebelum modul FAQ cuking-be dipakai. */
export const faqSeed: Faq[] = [
  [
    'Perlu reservasi sebelum datang?',
    'Tidak wajib. Kamu bisa langsung datang, atau pesan meja lewat halaman Reservasi. Kode reservasi muncul setelah formulir terkirim.',
    'Kafe & Reservasi',
  ],
  [
    'Apakah semua kucing di kafe bisa diadopsi?',
    'Tidak. Sebagian adalah penghuni tetap kafe dan tidak dibuka untuk adopsi. Kucing yang bisa diajukan berstatus Tersedia di galeri.',
    'Adopsi',
  ],
  [
    'Bagaimana cara mengadopsi kucing di Bilik Kucing?',
    'Pilih kucing di galeri, kirim pengajuan dari profilnya, lalu tunggu pengelola meninjau. Pengelola menghubungimu lewat WhatsApp untuk mengatur jadwal bertemu.',
    'Adopsi',
  ],
  [
    'Apakah ada pembayaran di situs?',
    'Tidak. Situs ini hanya untuk pengajuan dan reservasi. Hal lain dibicarakan langsung dengan pengelola.',
    'Umum',
  ],
].map(([question, answer, category], index) => ({
  id: `faq-${index + 1}`,
  question,
  answer,
  category: category as FaqCategory,
  display_order: index + 1,
  is_active: true,
  created_at: '2026-11-01T08:00:00.000Z',
  updated_at: '2026-11-01T08:00:00.000Z',
}));
