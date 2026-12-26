import { usePageMeta } from '@/lib/usePageMeta';
import pageMeta from '@/seo/pages.json';
import { LegalContact, LegalLayout, LegalLink, type LegalSection } from './LegalLayout';
import { LEGAL_EFFECTIVE_DATE, RETENTION } from './legalConfig';

const sections: LegalSection[] = [
  {
    id: 'umum',
    title: 'Ketentuan umum',
    body: (
      <>
        <p>
          Syarat dan Ketentuan ini mengatur pemakaian situs bilikkucing.com yang dikelola oleh Bilik
          Kucing, kafe kucing dan tempat adopsi di Kukusan, Beji, Depok. Dengan membuka situs,
          membuat akun, memesan meja, atau mengajukan adopsi, kamu dianggap sudah membaca dan
          menyetujui ketentuan ini serta{' '}
          <LegalLink to="/kebijakan-privasi">Kebijakan Privasi</LegalLink>.
        </p>
        <p>Kalau kamu tidak setuju, mohon tidak memakai fitur yang memerlukan data pribadi.</p>
      </>
    ),
  },
  {
    id: 'akun',
    title: 'Akun',
    body: (
      <ul>
        <li>Isi data akun dengan benar. Data ini dipakai pengelola untuk menghubungimu.</li>
        <li>
          Jaga kerahasiaan kata sandimu. Semua aktivitas lewat akunmu dianggap dilakukan olehmu.
        </li>
        <li>Satu akun untuk satu orang. Akun tidak boleh dipindahtangankan.</li>
        <li>
          Pengelola bisa menonaktifkan atau menghapus akun yang memakai data palsu atau melanggar
          ketentuan ini.
        </li>
      </ul>
    ),
  },
  {
    id: 'reservasi',
    title: 'Reservasi meja',
    body: (
      <ul>
        <li>
          Reservasi baru berlaku setelah statusnya dikonfirmasi oleh pengelola. Status bisa kamu cek
          di halaman <LegalLink to="/reservasi/cek">Cek reservasi</LegalLink> dengan kode
          reservasimu.
        </li>
        <li>
          Pengelola bisa menolak atau mengubah jadwal reservasi kalau kafe penuh, tutup, atau ada
          keadaan lain di luar rencana. Kamu akan dikabari lewat WhatsApp.
        </li>
        <li>Kalau batal datang, mohon kabari kafe lewat WhatsApp secepatnya.</li>
        <li>
          HTM Catroom Area dan pesanan makanan dibayar langsung di kasir. Situs ini tidak menerima
          pembayaran.
        </li>
        <li>
          Tamu Catroom Area wajib mematuhi aturan yang tertera di halaman{' '}
          <LegalLink to="/tentang">Tentang</LegalLink> dan di kafe. Pengelola boleh meminta tamu
          yang membahayakan kucing untuk keluar dari area.
        </li>
      </ul>
    ),
  },
  {
    id: 'adopsi',
    title: 'Adopsi kucing',
    body: (
      <ul>
        <li>
          Pengajuan adopsi hanya bisa dilakukan oleh orang berusia {RETENTION.minAge} tahun ke atas,
          dengan kesiapan perlengkapan perawatan, finansial untuk kebutuhan makan dan kesehatan
          kucing, serta izin dari orang yang serumah.
        </li>
        <li>
          Kucing yang dibuka untuk adopsi berada dalam kondisi sehat, rutin diberi obat kutu dan
          obat cacing, telah divaksin, serta telah disteril atau sudah dijadwalkan untuk steril
          dalam waktu dekat.
        </li>
        <li>
          Adopsi tidak dipungut biaya dalam bentuk uang. Sebagai bentuk transparansi dan dukungan
          bagi shelter independen di Depok dan sekitarnya, adopter diharapkan berdonasi pakan
          kucing Life Cat Dry Food sebanyak 7 kg (untuk kucing bulu pendek) atau 10 kg (untuk kucing
          bulu panjang) yang seluruhnya disalurkan kepada shelter. Ketentuan ini sudah mencakup
          vaksin, steril, obat cacing, dan obat kutu selama kucing dirawat di Bilik Kucing.
        </li>
        <li>
          Mengirim pengajuan tidak menjamin kucingnya bisa langsung kamu adopsi. Pengelola
          menyeleksi berdasarkan kecocokan dan banyaknya pengajuan yang masuk, dengan rata-rata
          waktu respons sekitar 2 minggu (beberapa kucing mungkin membutuhkan proses seleksi lebih
          lama). Proses seleksi mencakup wawancara lewat obrolan video dan kunjungan langsung.
        </li>
        <li>
          Rekomendasi kucing dan penilaian otomatis hanya saran. Keputusan akhir ada di tangan
          pengelola, dan pengelola boleh menolak pengajuan demi kesejahteraan kucing.
        </li>
        <li>
          Jawab screening dan formulir pengajuan dengan jujur. Jawaban yang tidak sesuai kenyataan
          bisa menjadi alasan pengajuan ditolak atau dibatalkan.
        </li>
      </ul>
    ),
  },
  {
    id: 'chatbot',
    title: 'Chatbot',
    body: (
      <p>
        Jawaban chatbot dibuat otomatis oleh model AI dari informasi kafe. Jawabannya bisa keliru
        atau belum diperbarui. Untuk hal penting seperti jadwal, harga, atau status adopsi, pastikan
        lewat WhatsApp kafe. Jangan mengetik data pribadi yang sensitif di chatbot.
      </p>
    ),
  },
  {
    id: 'konten',
    title: 'Ulasan dan konten dari pengguna',
    body: (
      <ul>
        <li>
          Ulasan, catatan, dan foto yang kamu kirim harus milikmu sendiri dan tidak melanggar hak
          orang lain.
        </li>
        <li>
          Konten tidak boleh berisi ujaran kebencian, pornografi, ancaman, spam, atau data pribadi
          orang lain.
        </li>
        <li>Pengelola boleh menghapus konten yang melanggar tanpa pemberitahuan lebih dulu.</li>
      </ul>
    ),
  },
  {
    id: 'larangan',
    title: 'Hal yang tidak boleh dilakukan',
    body: (
      <ul>
        <li>Membuat reservasi atau pengajuan palsu.</li>
        <li>Mencoba masuk ke akun orang lain atau ke panel admin tanpa izin.</li>
        <li>
          Mengganggu kerja situs, misalnya dengan mengirim permintaan otomatis dalam jumlah besar.
        </li>
        <li>Menyalin isi situs untuk dijual atau dipakai secara komersial tanpa izin.</li>
      </ul>
    ),
  },
  {
    id: 'hak-cipta',
    title: 'Hak atas isi situs',
    body: (
      <p>
        Logo, nama, foto kucing, foto kafe, dan artikel di situs ini milik Bilik Kucing atau pihak
        yang memberi izin. Kamu boleh membagikan tautan halaman, tapi tidak boleh memakai isinya
        untuk kepentingan komersial tanpa izin tertulis.
      </p>
    ),
  },
  {
    id: 'tanggung-jawab',
    title: 'Batas tanggung jawab',
    body: (
      <>
        <p>
          Kami berusaha menjaga informasi di situs tetap benar dan situs tetap bisa diakses. Meski
          begitu, situs bisa sesekali tidak tersedia, misalnya saat perbaikan atau gangguan server.
        </p>
        <p>
          Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian yang timbul karena
          gangguan situs, kesalahan informasi yang sudah kami perbaiki, atau pemakaian situs yang
          melanggar ketentuan ini.
        </p>
      </>
    ),
  },
  {
    id: 'hukum',
    title: 'Hukum yang berlaku',
    body: (
      <p>
        Ketentuan ini tunduk pada hukum Republik Indonesia. Perselisihan akan diselesaikan lebih
        dulu secara musyawarah. Kalau musyawarah tidak berhasil, penyelesaian mengikuti peraturan
        perundang-undangan yang berlaku.
      </p>
    ),
  },
  {
    id: 'perubahan',
    title: 'Perubahan ketentuan',
    body: (
      <p>
        Ketentuan ini bisa diperbarui sewaktu-waktu. Tanggal di bagian atas halaman menunjukkan
        versi yang berlaku. Dengan tetap memakai situs setelah perubahan, kamu dianggap menyetujui
        versi terbaru.
      </p>
    ),
  },
  {
    id: 'kontak',
    title: 'Kontak',
    body: (
      <>
        <p>Pertanyaan soal ketentuan ini bisa dikirim ke:</p>
        <LegalContact />
      </>
    ),
  },
];

export function TermsPage() {
  const meta = pageMeta['/syarat-ketentuan'];
  usePageMeta(meta.title, meta.description);
  return (
    <LegalLayout
      title="Syarat dan Ketentuan"
      description="Aturan memakai bilikkucing.com, mulai dari akun, reservasi meja, sampai pengajuan adopsi kucing."
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      sections={sections}
      related={{ to: '/kebijakan-privasi', label: 'Baca Kebijakan Privasi' }}
    />
  );
}
