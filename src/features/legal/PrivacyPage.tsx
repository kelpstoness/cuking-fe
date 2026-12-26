import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { LegalContact, LegalLayout, LegalLink, type LegalSection } from './LegalLayout';
import { LEGAL_EFFECTIVE_DATE, RETENTION } from './legalConfig';

const sections: LegalSection[] = [
  {
    id: 'pengelola',
    title: 'Siapa yang mengelola datamu',
    body: (
      <>
        <p>
          Situs bilikkucing.com dikelola oleh Bilik Kucing, kafe kucing dan tempat adopsi di
          Kukusan, Beji, Depok. Dalam kebijakan ini, Bilik Kucing disebut <strong>kami</strong>, dan
          kamu sebagai pengunjung atau pemilik akun disebut <strong>kamu</strong>.
        </p>
        <p>
          Kami adalah pengendali data pribadi sebagaimana dimaksud dalam Undang-Undang Nomor 27
          Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Kontak kami ada di bagian terakhir
          halaman ini.
        </p>
      </>
    ),
  },
  {
    id: 'data',
    title: 'Data yang kami kumpulkan',
    body: (
      <>
        <p>Kami hanya mengumpulkan data yang kamu isi sendiri saat memakai fitur berikut.</p>
        <ul>
          <li>
            <strong>Akun.</strong> Nama lengkap, email, kata sandi (disimpan dalam bentuk
            terenkripsi satu arah, bukan teks asli), nomor WhatsApp, kota atau alamat, dan foto
            profil kalau kamu mengunggahnya. Kalau kamu masuk dengan Google, kami menerima nama,
            email, dan foto profil akun Google-mu.
          </li>
          <li>
            <strong>Reservasi meja.</strong> Nama, nomor WhatsApp, email (opsional), tanggal, jam,
            jumlah tamu, area, dan catatan untuk kafe.
          </li>
          <li>
            <strong>Screening dan pengajuan adopsi.</strong> Jawaban soal tempat tinggal, area
            perawatan, jumlah kucing di rumah, ada tidaknya anak kecil, pengalaman merawat kucing,
            lama rumah kosong per hari, preferensi kucing, pekerjaan, kesiapan biaya, alasan adopsi,
            dan usulan jadwal wawancara.
          </li>
          <li>
            <strong>Ulasan.</strong> Nama yang kamu tulis, nilai bintang, dan komentar.
          </li>
          <li>
            <strong>Chatbot.</strong> Pertanyaan yang kamu ketik di kotak Tanya kafe.
          </li>
        </ul>
        <p>
          Kami tidak meminta nomor KTP, data kesehatan, data keuangan, atau data biometrik. Mohon
          jangan menuliskannya di kolom catatan, ulasan, atau chatbot.
        </p>
      </>
    ),
  },
  {
    id: 'tujuan',
    title: 'Untuk apa data dipakai',
    body: (
      <>
        <ul>
          <li>Membuat dan mengamankan akunmu, termasuk mengirim kode verifikasi ke email.</li>
          <li>
            Mencatat reservasi dan mengabarimu lewat WhatsApp atau email kalau reservasinya
            dikonfirmasi atau berubah.
          </li>
          <li>
            Menyarankan kucing yang cocok dengan kondisi rumahmu, menilai pengajuan adopsi, dan
            menghubungimu untuk wawancara.
          </li>
          <li>
            Membaca ulasan untuk memperbaiki layanan kafe. Ulasan dianalisis secara otomatis untuk
            mengelompokkan nada positif, netral, atau negatif.
          </li>
          <li>Menjawab pertanyaan lewat chatbot.</li>
        </ul>
        <p>
          Dasar pemrosesannya adalah persetujuanmu saat mengirim formulir, pelaksanaan layanan yang
          kamu minta (misalnya reservasi), dan kepentingan sah kami untuk menjaga keamanan situs.
          Kami tidak memakai datamu untuk iklan dan tidak menjualnya kepada siapa pun.
        </p>
      </>
    ),
  },
  {
    id: 'otomatis',
    title: 'Rekomendasi dan penilaian otomatis',
    body: (
      <>
        <p>
          Jawaban screening diolah oleh model AI untuk mengurutkan kucing yang paling cocok dan
          memberi tanda pada hal yang perlu dibicarakan saat wawancara. Untuk menulis alasan
          rekomendasi, profil jawabanmu (tanpa nama dan kontak) dikirim ke layanan Google Gemini.
        </p>
        <p>
          Hasil otomatis ini hanya bahan pertimbangan.{' '}
          <strong>Keputusan adopsi selalu diambil oleh pengelola Bilik Kucing</strong> setelah
          wawancara, bukan oleh sistem. Kalau kamu keberatan dengan hasil penilaian otomatis,
          sampaikan kepada kami lewat kontak di bawah.
        </p>
      </>
    ),
  },
  {
    id: 'pihak-lain',
    title: 'Pihak lain yang ikut memproses data',
    body: (
      <>
        <p>
          Datamu bisa dilihat oleh pengelola Bilik Kucing yang punya akses admin. Untuk menjalankan
          situs, kami juga memakai penyedia layanan berikut. Mereka hanya menerima data yang
          diperlukan untuk tugasnya.
        </p>
        <ul>
          <li>Penyedia server dan basis data, tempat situs dan datanya disimpan.</li>
          <li>Google, untuk masuk dengan akun Google dan untuk model AI Gemini.</li>
          <li>OpenAI dan Google Gemini, untuk membuat jawaban chatbot dari pertanyaanmu.</li>
          <li>Cloudinary, untuk menyimpan foto profil dan foto yang diunggah.</li>
          <li>Penyedia layanan email, untuk mengirim kode verifikasi dan kabar reservasi.</li>
          <li>WhatsApp, untuk mengirim kabar reservasi dan adopsi ke nomormu.</li>
        </ul>
        <p>
          Sebagian penyedia di atas menyimpan atau memproses data di luar Indonesia. Kami memilih
          penyedia yang menerapkan pelindungan data yang memadai. Kami juga akan memberikan data
          kepada aparat penegak hukum kalau diwajibkan oleh peraturan.
        </p>
      </>
    ),
  },
  {
    id: 'penyimpanan',
    title: 'Berapa lama data disimpan',
    body: (
      <>
        <ul>
          <li>
            <strong>Akun:</strong> {RETENTION.account}
          </li>
          <li>
            <strong>Reservasi:</strong> {RETENTION.reservation}
          </li>
          <li>
            <strong>Pengajuan adopsi:</strong> {RETENTION.adoption}
          </li>
          <li>
            <strong>Ulasan:</strong> {RETENTION.feedback}
          </li>
          <li>
            <strong>Chatbot:</strong> {RETENTION.chat}
          </li>
        </ul>
        <p>
          Setelah masa simpan berakhir, data dihapus atau diubah sehingga tidak lagi menunjuk ke
          dirimu.
        </p>
      </>
    ),
  },
  {
    id: 'perangkat',
    title: 'Data di perangkatmu',
    body: (
      <p>
        Situs ini tidak memakai cookie iklan atau pelacak pihak ketiga. Browser-mu hanya menyimpan
        token masuk supaya kamu tidak perlu login ulang, dan penanda reservasi terakhir supaya
        halaman konfirmasi bisa dibuka lagi. Keduanya hilang saat kamu keluar dari akun atau
        menghapus data situs di browser.
      </p>
    ),
  },
  {
    id: 'keamanan',
    title: 'Keamanan data',
    body: (
      <>
        <p>
          Koneksi ke situs memakai HTTPS. Kata sandi disimpan dalam bentuk hash. Hanya admin yang
          masuk dengan akunnya sendiri yang bisa membuka data pengajuan dan reservasi.
        </p>
        <p>
          Kalau terjadi kegagalan pelindungan data pribadi, kami akan memberitahumu secara tertulis
          paling lambat 3 x 24 jam. Pemberitahuan itu memuat data apa yang terungkap, kapan dan
          bagaimana kejadiannya, serta langkah yang kami ambil.
        </p>
      </>
    ),
  },
  {
    id: 'hak',
    title: 'Hakmu atas data pribadi',
    body: (
      <>
        <p>Sesuai UU PDP, kamu berhak untuk:</p>
        <ul>
          <li>mendapat penjelasan soal data apa yang kami simpan dan untuk apa;</li>
          <li>memperbaiki atau memperbarui data yang keliru;</li>
          <li>meminta salinan datamu;</li>
          <li>meminta datamu dihapus atau pemrosesannya dihentikan;</li>
          <li>menarik persetujuan yang sudah kamu berikan;</li>
          <li>menolak keputusan yang hanya didasarkan pada pemrosesan otomatis;</li>
          <li>meminta pemrosesan ditunda atau dibatasi;</li>
          <li>menggugat dan meminta ganti rugi kalau datamu disalahgunakan.</li>
        </ul>
        <p>
          Nama, nomor WhatsApp, dan alamat bisa kamu ubah sendiri di halaman{' '}
          <LegalLink to="/akun">Akun saya</LegalLink>. Untuk permintaan lain, hubungi kami lewat
          kontak di bawah. Permintaan perbaikan, salinan data, penghentian pemrosesan, dan penarikan
          persetujuan kami tanggapi paling lambat 3 x 24 jam setelah diterima. Kami mungkin meminta
          kamu membuktikan bahwa akun atau data itu memang milikmu.
        </p>
      </>
    ),
  },
  {
    id: 'anak',
    title: 'Pengguna di bawah umur',
    body: (
      <p>
        Pengajuan adopsi hanya bisa dilakukan oleh orang yang berusia {RETENTION.minAge} tahun ke
        atas. Pengguna di bawah {RETENTION.minAge} tahun yang membuat akun atau reservasi perlu izin
        orang tua atau wali. Kalau kami tahu ada data anak yang terkirim tanpa izin, data itu akan
        kami hapus.
      </p>
    ),
  },
  {
    id: 'perubahan',
    title: 'Perubahan kebijakan',
    body: (
      <p>
        Kebijakan ini bisa kami perbarui kalau ada fitur baru atau perubahan peraturan. Tanggal di
        bagian atas halaman menunjukkan versi yang berlaku. Untuk perubahan yang mengubah cara
        datamu dipakai, kami akan memberi tahu lewat email atau pemberitahuan di situs sebelum
        perubahan berlaku.
      </p>
    ),
  },
  {
    id: 'kontak',
    title: 'Kontak',
    body: (
      <>
        <p>Pertanyaan atau permintaan soal datamu bisa dikirim ke:</p>
        <LegalContact />
      </>
    ),
  },
];

export function PrivacyPage() {
  const meta = pageMeta['/kebijakan-privasi'];
  usePageMeta(meta.title, meta.description);
  return (
    <LegalLayout
      title="Kebijakan Privasi"
      description="Data apa yang kami kumpulkan saat kamu memakai bilikkucing.com, untuk apa dipakai, dan bagaimana kamu bisa mengaturnya."
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      sections={sections}
      related={{ to: '/syarat-ketentuan', label: 'Baca Syarat dan Ketentuan' }}
    />
  );
}
