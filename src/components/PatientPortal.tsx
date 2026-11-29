import { useState, FormEvent } from 'react';
import { Pasien, Poliklinik } from '../types';
import RoomDashboard from './RoomDashboard';
import Logo from './Logo';
import DoctorSchedule from './DoctorSchedule';
import PatientIdCardModal from './PatientIdCardModal';
import {
  Heart,
  Calendar,
  CreditCard,
  History,
  Activity,
  FileText,
  User,
  LogOut,
  Stethoscope,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  MapPin,
  QrCode,
  ClipboardList,
  Bed,
  CalendarCheck2,
  Download,
  Printer,
  TrendingUp,
  Info,
  X,
  Home,
  BookOpen,
  Sparkles,
  Baby,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
} from 'recharts';

interface PatientPortalProps {
  nik: string;
  nama: string;
  patients: Pasien[];
  onLogout: () => void;
  onBookAppointment: (kamar: string, keluhan: string) => void;
}

export default function PatientPortal({
  nik,
  nama,
  patients,
  onLogout,
  onBookAppointment,
}: PatientPortalProps) {
  const [activeMenu, setActiveMenu] = useState<'Dashboard' | 'Kesehatan' | 'Daftar' | 'Riwayat' | 'Kamar' | 'Jadwal'>('Dashboard');
  const [keluhan, setKeluhan] = useState('');
  const [selectedPoli, setSelectedPoli] = useState('Poli Umum');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [chartType, setChartType] = useState<'Harian' | 'Bulanan' | 'Tahunan'>('Harian');
  const [selectedReceipt, setSelectedReceipt] = useState<Pasien | null>(null);
  const [showIdCardModal, setShowIdCardModal] = useState<boolean>(false);

  // New States for Upgraded Patient Experience
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);
  const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
  const [showEmergencyGuide, setShowEmergencyGuide] = useState(false);

  // Health Articles Data
  const healthArticles = [
    {
      id: 'art-1',
      title: 'Pencegahan dan Pengelolaan Diabetes Melitus Sejak Dini',
      category: 'Penyakit Dalam',
      author: 'dr. Budi, Sp.PD',
      authorTitle: 'Kepala Ruang Poli Penyakit Dalam',
      readTime: '4 Menit Baca',
      excerpt: 'Pahami cara memantau kadar gula darah secara mandiri, pentingnya aktivitas fisik teratur, serta panduan nutrisi harian yang tepat.',
      content: [
        'Diabetes Melitus tipe 2 seringkali berkembang secara lambat tanpa gejala yang dramatis di awal. Kurangnya pemahaman membuat banyak pasien baru terdiagnosis setelah terjadi komplikasi pada organ vital.',
        'Kunci utama pencegahan terletak pada pengendalian asupan karbohidrat sederhana, berolahraga minimal 150 menit per minggu, menjaga berat badan ideal, dan menghindari kebiasaan merokok.',
        'Bagi yang sudah terdiagnosis, pemantauan gula darah berkala secara mandiri di rumah (glukometer) sangat penting untuk menghindari lonjakan ekstrem (hiperglikemia) maupun penurunan drastis (hipoglikemia).'
      ],
      tips: 'Perbanyak konsumsi serat alami dari sayur-mayur, batasi konsumsi nasi putih dan ganti dengan karbohidrat kompleks, serta lakukan jalan kaki santai 30 menit setiap pagi.'
    },
    {
      id: 'art-2',
      title: 'Menjaga Kesehatan Paru-paru di Tengah Polusi Udara',
      category: 'Poli Paru',
      author: 'dr. H. Raharjo, Sp.P',
      authorTitle: 'Spesialis Paru & Pernapasan',
      readTime: '3 Menit Baca',
      excerpt: 'Langkah taktis melindungi saluran pernapasan dari partikulat berbahaya dan cara mendeteksi dini gejala gangguan paru kronis.',
      content: [
        'Polusi udara perkotaan mengandung partikel halus PM2.5 yang dapat menembus saluran napas terdalam hingga ke pembuluh darah, memicu iritasi saluran napas, asma, bahkan bronkitis kronis.',
        'Penggunaan masker standar medis (seperti KF94 atau N95) saat berada di luar ruangan sangat direkomendasikan untuk meminimalkan paparan partikulat beracun.',
        'Meningkatkan imunitas paru juga dapat didukung dengan mengonsumsi air putih yang cukup untuk menjaga kelembapan mukosa saluran napas, membantu menyaring partikel asing secara alami.'
      ],
      tips: 'Lakukan olahraga di dalam ruangan saat indeks kualitas udara buruk, gunakan pembersih udara (Air Purifier) di rumah, dan segera lakukan rontgen dada atau konsultasi spesialis jika batuk tidak sembuh lebih dari 2 minggu.'
    },
    {
      id: 'art-3',
      title: 'Panduan Imunisasi Dasar Lengkap & Tumbuh Kembang Anak',
      category: 'Poli Anak',
      author: 'dr. Susi, Sp.A',
      authorTitle: 'Spesialis Kesehatan Anak',
      readTime: '5 Menit Baca',
      excerpt: 'Cari tahu jadwal wajib imunisasi anak untuk melindunginya dari bahaya Polio, Campak, Pertusis, dan Tetanus.',
      content: [
        'Imunisasi adalah salah satu investasi kesehatan terbaik bagi masa depan anak. Melalui imunisasi, tubuh anak diajarkan untuk memproduksi antibodi pelindung tanpa harus sakit terlebih dahulu.',
        'Melewatkan jadwal imunisasi dasar tidak hanya membahayakan si kecil, tetapi juga meningkatkan risiko penyebaran wabah penyakit menular di lingkungan perumahan (menurunkan herd immunity).',
        'Selain imunisasi, pemantauan tumbuh kembang anak (berat badan, tinggi badan, lingkar kepala, dan kemampuan motorik) wajib dicatat secara berkala sesuai usia tumbuh kembangnya.'
      ],
      tips: 'Selalu bawa Buku KIA (Kesehatan Ibu dan Anak) setiap berkunjung ke poli anak, dan jangan tunda imunisasi hanya karena pilek ringan atau batuk tanpa demam tinggi pada anak.'
    },
    {
      id: 'art-4',
      title: 'Nutrisi Penting dan USG Berkala untuk Ibu Hamil',
      category: 'Poli Kandungan',
      author: 'dr. Rika, Sp.OG',
      authorTitle: 'Spesialis Kebidanan & Kandungan',
      readTime: '4 Menit Baca',
      excerpt: 'Tips menjalani masa kehamilan yang sehat melalui pemenuhan zat besi, asam folat, serta deteksi posisi plasenta via USG.',
      content: [
        'Masa kehamilan membutuhkan perhatian nutrisi dua kali lipat lebih disiplin. Kekurangan mikronutrisi penting seperti asam folat di awal kehamilan berisiko memicu kelainan tabung saraf bayi.',
        'Pemeriksaan ultrasonografi (USG) berkala minimal 1 kali di trimester pertama, 2 kali di trimester kedua, dan 3 kali di trimester ketiga diperlukan untuk mendeteksi posisi bayi, air ketuban, serta kesehatan plasenta.',
        'Ibu hamil juga disarankan membatasi kafein, menghindari paparan asap rokok pasif, serta mengonsumsi suplemen penambah darah (zat besi) secara rutin guna menghindari anemia pasca persalinan.'
      ],
      tips: 'Konsumsi makanan kaya protein seperti telur, ikan, dan kacang-kacangan, penuhi kebutuhan hidrasi minimal 2.5 liter air per hari, serta lakukan gerakan senam hamil ringan di bawah pengawasan bidan.'
    }
  ];

  // Symptom Checker Data
  const symptomsList = [
    {
      id: 'sym-1',
      label: 'Demam, Batuk, Pilek, Sakit Tenggorokan',
      icon: 'thermometer',
      clinic: 'Poli Umum',
      fee: 'Rp 50.000',
      description: 'Gejala flu ringan, pusing, masuk angin, atau sakit tenggorokan biasa.',
      prep: 'Catat suhu tubuh Anda secara berkala, gunakan masker medis saat memasuki area klinik, dan minum air hangat yang cukup.',
      recommendation: 'Disarankan mendaftar ke Poli Umum untuk pemeriksaan awal oleh dokter umum.'
    },
    {
      id: 'sym-2',
      label: 'Sesak Napas, Batuk Berdahak >2 Minggu, Nyeri Dada',
      icon: 'lungs',
      clinic: 'Poli Paru',
      fee: 'Rp 80.000',
      description: 'Batuk membandel yang tidak kunjung sembuh, sesak napas berat, atau ada riwayat asma/TBC.',
      prep: 'Gunakan masker pelindung ekstra, bawa inhaler pribadi jika ada, dan hindari paparan asap rokok atau debu sebelum pemeriksaan.',
      recommendation: 'Disarankan langsung melakukan janji temu dengan Dokter Spesialis Paru untuk diagnosis akurat.'
    },
    {
      id: 'sym-3',
      label: 'Lemas Ekstrem, Sering Pipis Malam, Luka Sulit Sembuh',
      icon: 'internal-med',
      clinic: 'Poli Penyakit Dalam (Diabetes, dll.)',
      fee: 'Rp 80.000',
      description: 'Gejala kelelahan kronis, peningkatan nafsu makan/minum ekstrem, berat badan turun drastis, atau riwayat diabetes.',
      prep: 'Sangat disarankan berpuasa selama 8 - 10 jam (hanya boleh minum air putih) sebelum pemeriksaan jika Anda juga berencana melakukan cek lab gula darah.',
      recommendation: 'Direkomendasikan berkonsultasi dengan Dokter Spesialis Penyakit Dalam (Sp.PD) untuk skrining diabetes.'
    },
    {
      id: 'sym-4',
      label: 'Anak Demam Tinggi, Rewel, Muntah, Menolak Makan',
      icon: 'baby',
      clinic: 'Poli Anak',
      fee: 'Rp 75.000',
      description: 'Gejala infeksi, demam, diare, ruam kulit, atau konsultasi tumbuh kembang anak usia 0-14 tahun.',
      prep: 'Bawa serta buku KIA (kesehatan anak), siapkan susu formula/ASI, serta mainan kesukaan anak agar anak merasa nyaman di ruang tunggu.',
      recommendation: 'Sangat penting diperiksa oleh Dokter Spesialis Anak (Sp.A) demi dosis obat yang presisi sesuai berat badan anak.'
    },
    {
      id: 'sym-5',
      label: 'Telat Datang Bulan, USG Kehamilan, Nyeri Kandungan',
      icon: 'pregnancy',
      clinic: 'Poli Kandungan',
      fee: 'Rp 90.000',
      description: 'Pemeriksaan kehamilan rutin, konsultasi program hamil, USG kandungan, atau keluhan nyeri haid berlebih.',
      prep: 'Minum air putih 2-3 gelas sekitar 1 jam sebelum USG abdominal agar kandung kemih terisi penuh (membantu memperjelas visualisasi rahim).',
      recommendation: 'Konsultasikan dengan Dokter Spesialis Obstetri & Ginekologi (Sp.OG) untuk pemeriksaan organ reproduksi.'
    },
    {
      id: 'sym-6',
      label: 'Nyeri Dada Kiri Menjalar, Pendarahan Hebat, Kecelakaan',
      icon: 'alert',
      clinic: 'IGD (Instalasi Gawat Darurat) - Rawat Jalan',
      fee: 'Rp 60.000',
      description: 'Kondisi gawat darurat yang mengancam nyawa, sesak napas akut tiba-tiba, patah tulang, atau cedera kepala.',
      prep: 'TIDAK PERLU MENUNGGU! Segera datangi lobi IGD klinik untuk mendapatkan penanganan triase darurat prioritas utama.',
      recommendation: 'Segera lakukan pendaftaran IGD. Pasien kritis akan ditangani langsung di ranjang tindakan darurat 24 jam.'
    }
  ];

  // Helper to parse date string formatted as "DD/MM/YYYY HH:MM"
  const parseDateString = (dateStr: string): Date => {
    if (!dateStr || dateStr === '-') return new Date();
    const parts = dateStr.split(' ');
    if (!parts[0]) return new Date();
    const dateParts = parts[0].split('/');
    if (dateParts.length < 3) return new Date();
    const day = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1;
    const year = parseInt(dateParts[2], 10);
    return new Date(year, month, day);
  };

  const handleDownloadReceipt = (record: Pasien) => {
    const fileContent = `==================================================
           KLINIK UTAMA RAWAT INAP RAHAYU
==================================================
STRUK RESMI PEMBAYARAN & BUKTI CHECKOUT PASIEN
==================================================

Nomor Invoice : INV-${record.id}
Tanggal Keluar: ${record.waktuKeluar}
Nama Pasien   : ${record.nama}
NIK KTP       : ${record.nik}
Unit/Poliklinik: ${record.kamar}
Status Billing: LUNAS (PAID)

--------------------------------------------------
RINCIAN BIAYA PENGOBATAN
--------------------------------------------------
1. Tindakan / Diagnosa: 
   \t${record.diagnosa}

2. Rincian Tagihan:
   - Jasa Awal / Kamar Inap: Rp ${(record.totalTagihan ? record.totalTagihan - record.biaya : 0).toLocaleString('id-ID')}
   - Tindakan & Obat Medis : Rp ${record.biaya.toLocaleString('id-ID')}
   
   -----------------------------------------------
   TOTAL TAGIHAN           : Rp ${(record.totalTagihan || record.biaya).toLocaleString('id-ID')}
   -----------------------------------------------

Metode Pembayaran: ${record.metodePembayaran || 'Tunai / Cash'}
Rujukan Penjamin : ${record.jenisPenjamin || 'Umum / Mandiri'}

==================================================
Kontrol Ulang Rutin Wajib: 
📅 ${record.tanggalKontrol || '-'} (1 Bulan Pasca Pemulangan)
==================================================
Struk ini disimpan secara elektronik di Portal Pasien
Klinik Utama Rawat Inap Rahayu.
==================================================`;

    const element = document.createElement("a");
    const file = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Struk_Rahayu_${record.nik}_INV-${record.id}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Filter patient's records
  const myRecords = patients.filter((p) => p.nik === nik);
  
  // Find current active care record (if any)
  const activeCare = myRecords.find((p) => p.status === 'Dirawat');
  
  // Completed history
  const historyRecords = myRecords.filter((p) => p.status === 'Keluar / Sembuh');

  // Calculate real-time queue position for active care
  let queuePosition = 0;
  if (activeCare) {
    // Count how many patients are active in the same polyclinic with a smaller ID (registered earlier)
    const activeInSamePoli = patients.filter(
      (p) => p.status === 'Dirawat' && p.kamar === activeCare.kamar && p.id <= activeCare.id
    );
    queuePosition = activeInSamePoli.length;
  }

  // Active or base profile for Patient ID Card
  const activePatientProfile: Pasien = activeCare || myRecords[0] || patients.find((p) => p.nik === nik) || {
    id: 1001,
    nama,
    nik,
    kamar: 'Poli Umum',
    keluhan: 'Pemeriksaan Rutin',
    waktuMasuk: new Date().toLocaleDateString('id-ID'),
    waktuKeluar: '-',
    status: 'Keluar / Sembuh',
    biaya: 0,
    diagnosa: '-',
    jenisPenjamin: 'Umum / Mandiri',
    golonganDarah: 'Tidak Tahu',
  };

  const handleBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!keluhan.trim()) return;

    onBookAppointment(selectedPoli, keluhan.trim());
    setKeluhan('');
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setActiveMenu('Kesehatan');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased font-sans flex flex-col">
      
      {/* Patient Portal Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={42} showText={false} className="shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-slate-900 tracking-tight">Portal Pasien Klinik Rahayu</h1>
                <span className="px-2 py-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 rounded-md border border-emerald-100">
                  Pasien Terverifikasi
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Selamat Datang kembali, <span className="font-semibold text-slate-800">{nama}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Nomor NIK KTP</p>
              <p className="text-xs font-semibold text-slate-700 font-mono">{nik}</p>
            </div>
            <div className="h-8 w-px bg-slate-100 hidden sm:block"></div>
            <button
              onClick={() => setShowIdCardModal(true)}
              className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-95"
              title="Lihat & Cetak Kartu Identitas Pasien (QR Code)"
            >
              <QrCode size={13} />
              <span>Kartu Pasien (QR)</span>
            </button>
            <button
              onClick={onLogout}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5"
            >
              <LogOut size={13} />
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap bg-white p-1 rounded-2xl border border-slate-200/60 shadow-xs max-w-4xl gap-1">
          <button
            onClick={() => setActiveMenu('Dashboard')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Dashboard'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Home size={15} />
            Beranda Dasbor
          </button>
          <button
            onClick={() => setActiveMenu('Kesehatan')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Kesehatan'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Activity size={15} />
            Perawatan Aktif
          </button>
          <button
            onClick={() => setActiveMenu('Jadwal')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Jadwal'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <CalendarCheck2 size={15} />
            Jadwal & Cuti Dokter
          </button>
          <button
            onClick={() => setActiveMenu('Daftar')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Daftar'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <PlusCircle size={15} />
            Daftar Poli Baru
          </button>
          <button
            onClick={() => setActiveMenu('Kamar')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Kamar'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Bed size={15} />
            Info Kamar & Bed
          </button>
          <button
            onClick={() => setActiveMenu('Riwayat')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Riwayat'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <History size={15} />
            Riwayat Medis & Bill ({historyRecords.length})
          </button>
          <button
            onClick={() => setActiveMenu('Edukasi')}
            className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMenu === 'Edukasi'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Sparkles size={15} />
            Cek Gejala & Edukasi
          </button>
        </div>

        {/* 0. HOME DASHBOARD / BERANDA DASBOR */}
        {activeMenu === 'Dashboard' && (
          <div className="space-y-6 animate-fade-in">
            {/* Elegant Welcome Banner Card with Live Health Tip */}
            <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full blur-2xl -z-0"></div>
              <div className="absolute -bottom-8 -left-8 p-16 bg-amber-500/20 rounded-full blur-xl -z-0"></div>
              
              <div className="relative z-10 space-y-4">
                <span className="px-3 py-1 bg-white/25 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-white/95 border border-white/20">
                  🩺 Portal Layanan Mandiri Pasien
                </span>
                <div className="space-y-1">
                  <h2 className="text-xl md:text-2xl font-black tracking-tight">Halo, {nama}!</h2>
                  <p className="text-xs text-orange-50/90 font-medium leading-relaxed max-w-xl">
                    Selamat datang di pusat layanan kesehatan digital Anda. Di sini, Anda dapat memantau antrean berobat secara langsung, berkonsultasi jadwal dokter, mendaftar poliklinik baru, serta mencetak struk invoice resmi secara instan.
                  </p>
                </div>
                
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <div className="bg-white/10 backdrop-blur-xs border border-white/15 px-4 py-3 rounded-2xl flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl">
                      <Heart size={16} className="text-red-300 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-[10px] text-orange-200/90 font-bold uppercase tracking-wider">Status Kesehatan</p>
                      <p className="text-xs font-bold">{activeCare ? `Sedang Dirawat di ${activeCare.kamar}` : 'Sehat & Bebas Perawatan'}</p>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-xs border border-white/15 px-4 py-3 rounded-2xl flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl">
                      <FileText size={16} className="text-blue-200" />
                    </div>
                    <div>
                      <p className="text-[10px] text-orange-200/90 font-bold uppercase tracking-wider">Sertifikat Medis</p>
                      <p className="text-xs font-bold">{historyRecords.length} Invoice Tersimpan</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mini Digital ID Card Banner in Dashboard */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-5 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-700/60">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-500/10 text-orange-400 rounded-2xl border border-orange-500/20 shrink-0">
                  <QrCode size={28} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-white">Kartu Identitas Pasien (KIP) &amp; QR Code</h4>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[9px] font-bold rounded border border-emerald-500/30">
                      QR Code Siap Digunakan
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
                    Tunjukkan atau cetak kartu ini untuk memindai antrean secara otomatis pada mesin kiosk pendaftaran mandiri Klinik Rahayu.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIdCardModal(true)}
                className="w-full sm:w-auto px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 active:scale-95 shrink-0"
              >
                <CreditCard size={14} />
                <span>Lihat &amp; Cetak Kartu</span>
              </button>
            </div>

            {/* QUICK ACTIONS BENTO GRID */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Akses Cepat & Pilihan Layanan</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                
                <button
                  type="button"
                  onClick={() => setActiveMenu('Kesehatan')}
                  className="bg-white hover:bg-orange-50/40 p-4 border border-slate-200/60 rounded-2xl text-left transition-all hover:border-orange-200 cursor-pointer shadow-xs active:scale-95 flex flex-col justify-between h-32 group"
                >
                  <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                    <Activity size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Perawatan Aktif</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Cek antrean & diagnosa</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMenu('Daftar')}
                  className="bg-white hover:bg-orange-50/40 p-4 border border-slate-200/60 rounded-2xl text-left transition-all hover:border-orange-200 cursor-pointer shadow-xs active:scale-95 flex flex-col justify-between h-32 group"
                >
                  <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                    <PlusCircle size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Daftar Poli Baru</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Pendaftaran cepat</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMenu('Jadwal')}
                  className="bg-white hover:bg-orange-50/40 p-4 border border-slate-200/60 rounded-2xl text-left transition-all hover:border-orange-200 cursor-pointer shadow-xs active:scale-95 flex flex-col justify-between h-32 group"
                >
                  <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                    <CalendarCheck2 size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Jadwal & Cuti</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Jadwal dokter praktek</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMenu('Riwayat')}
                  className="bg-white hover:bg-orange-50/40 p-4 border border-slate-200/60 rounded-2xl text-left transition-all hover:border-orange-200 cursor-pointer shadow-xs active:scale-95 flex flex-col justify-between h-32 group"
                >
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                    <History size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Riwayat Medis</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Cetak struk & biaya</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMenu('Edukasi')}
                  className="bg-white hover:bg-orange-50/40 p-4 border border-slate-200/60 rounded-2xl text-left transition-all hover:border-orange-200 cursor-pointer shadow-xs active:scale-95 flex flex-col justify-between h-32 group"
                >
                  <div className="p-2.5 bg-pink-50 text-pink-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Cek Gejala</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Cek mandiri poliklinik</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMenu('Edukasi')}
                  className="bg-white hover:bg-orange-50/40 p-4 border border-slate-200/60 rounded-2xl text-left transition-all hover:border-orange-200 cursor-pointer shadow-xs active:scale-95 flex flex-col justify-between h-32 group"
                >
                  <div className="p-2.5 bg-teal-50 text-teal-600 rounded-xl w-fit group-hover:scale-110 transition-transform">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Edukasi Medis</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Artikel ahli kesehatan</p>
                  </div>
                </button>

              </div>
            </div>

            {/* LIVE INFORMATION SPLIT PANELS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Panel: Active Visit / Booking Alert */}
              <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Activity size={14} className="text-orange-500" /> Kunjungan Hari Ini
                  </h3>
                  
                  {activeCare ? (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between bg-orange-50/50 p-3 rounded-2xl border border-orange-100/50">
                        <div>
                          <p className="text-[10px] text-orange-700 font-extrabold uppercase tracking-wide">Poli Aktif Terdaftar</p>
                          <p className="text-sm font-black text-slate-900 mt-0.5">{activeCare.kamar}</p>
                        </div>
                        <span className="px-2 py-0.5 text-[9px] font-bold text-orange-700 bg-orange-100/50 rounded-md animate-pulse">
                          Antrean #{queuePosition}
                        </span>
                      </div>
                      
                      <div className="text-xs text-slate-600 space-y-1">
                        <p><span className="font-semibold text-slate-400">Jam Daftar:</span> {activeCare.waktuMasuk}</p>
                        <p><span className="font-semibold text-slate-400">Keluhan:</span> "{activeCare.keluhan}"</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-slate-400 space-y-3">
                      <CheckCircle2 size={32} className="text-emerald-500 mx-auto" />
                      <div>
                        <p className="text-xs font-bold text-slate-700">Tidak ada kunjungan aktif saat ini</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Tubuh Anda dalam kondisi sehat & prima.</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {!activeCare && (
                  <button
                    type="button"
                    onClick={() => setActiveMenu('Daftar')}
                    className="w-full py-2.5 mt-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                  >
                    Mulai Pendaftaran Poliklinik
                  </button>
                )}
              </div>

              {/* Right Panel: Last Historical Receipt & Next Schedule */}
              <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <History size={14} className="text-indigo-500" /> Kunjungan Terakhir & Kontrol
                  </h3>
                  
                  {historyRecords.length > 0 ? (
                    (() => {
                      const lastRecord = historyRecords[historyRecords.length - 1];
                      return (
                        <div className="space-y-3">
                          <div className="bg-indigo-50/40 p-3.5 rounded-2xl border border-indigo-100/50 space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] text-indigo-700 font-extrabold uppercase">Unit {lastRecord.kamar}</span>
                              <span className="text-[9px] text-slate-400 font-mono font-bold">INV-{lastRecord.id}</span>
                            </div>
                            <p className="text-xs font-bold text-slate-900">{lastRecord.diagnosa}</p>
                            <p className="text-[10px] text-slate-400">Keluar pada {lastRecord.waktuKeluar}</p>
                          </div>
                          
                          {lastRecord.tanggalKontrol && (
                            <div className="bg-amber-50/50 p-2.5 rounded-xl border border-amber-100 flex items-center gap-2 text-[10px] text-amber-800 font-bold">
                              <Calendar size={13} className="text-amber-600" />
                              <span>Kontrol Ulang Wajib: {lastRecord.tanggalKontrol}</span>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-6 text-slate-400 space-y-2">
                      <FileText size={32} className="text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-500">Belum ada riwayat rekam medis</p>
                    </div>
                  )}
                </div>

                {historyRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveMenu('Riwayat')}
                    className="w-full py-2.5 mt-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                  >
                    Lihat & Unduh Semua Struk
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {/* 1. KESEHATAN / ACTIVE CARE PERAWATAN */}
        {activeMenu === 'Kesehatan' && (
          <div className="space-y-6">
            {activeCare ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Real-time Queue Card */}
                <div className="md:col-span-1 bg-white border border-slate-200/70 rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 bg-orange-50 rounded-bl-full text-orange-200 -z-0"></div>
                  
                  <div className="z-10">
                    <span className="px-2.5 py-1 text-[10px] font-bold text-orange-700 bg-orange-50 rounded-full border border-orange-100">
                      Live Queue Monitor
                    </span>
                    <h3 className="text-sm font-bold text-slate-400 mt-4">Antrean Poli Anda</h3>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-6xl font-black text-slate-950 font-mono tracking-tight">{queuePosition}</span>
                      <span className="text-slate-400 font-semibold text-sm">orang lagi</span>
                    </div>
                  </div>

                  <div className="z-10 mt-6 border-t border-slate-100 pt-4 space-y-2">
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Clock size={12} className="text-orange-500 shrink-0" />
                      Estimasi Tunggu: <span className="font-semibold text-slate-700">~{queuePosition * 10} menit</span>
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <MapPin size={12} className="text-orange-500 shrink-0" />
                      Ruang Tunggu: <span className="font-semibold text-slate-700">Lantai 1, Sayap Kanan</span>
                    </p>
                  </div>
                </div>

                {/* Patient Diagnosis and Clinic Details */}
                <div className="md:col-span-2 bg-white border border-slate-200/70 rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Layanan Terdaftar</span>
                      <h3 className="text-xl font-bold text-slate-900 mt-0.5">{activeCare.kamar}</h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-50 text-orange-700 text-xs font-semibold rounded-full border border-orange-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                      Sedang Ditangani
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-slate-100 py-4 my-2">
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Clock size={12} /> Waktu Registrasi
                      </p>
                      <p className="text-sm font-semibold text-slate-800 mt-1">{activeCare.waktuMasuk}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <ClipboardList size={12} /> Keluhan Klinis
                      </p>
                      <p className="text-sm font-semibold italic text-slate-600 mt-1">"{activeCare.keluhan}"</p>
                    </div>
                  </div>

                  {/* Doctor Diagnosis Notes */}
                  <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4.5">
                    <h4 className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                      <Stethoscope size={14} /> REKAM MEDIS & TINDAKAN DOKTER
                    </h4>
                    {activeCare.diagnosa === '-' ? (
                      <p className="text-xs text-amber-700 mt-1.5 leading-relaxed">
                        Dokter sedang menganalisis kondisi Anda. Hasil pemeriksaan, obat resep, dan tindakan medis akan segera di-update di sini oleh staff medis setelah pemeriksaan dilakukan.
                      </p>
                    ) : (
                      <div className="mt-2 text-slate-800 space-y-1.5 text-sm">
                        <p className="font-semibold text-slate-950">Diagnosa: {activeCare.diagnosa}</p>
                        <p className="text-xs text-slate-500">
                          Tambahan Biaya Tindakan/Obat: <span className="font-semibold text-slate-700 font-mono">Rp {activeCare.biaya.toLocaleString('id-ID')}</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border border-slate-200/70 rounded-2xl p-8 text-center shadow-sm max-w-xl mx-auto space-y-4">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-950">Tidak ada Perawatan Aktif</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    Anda tidak sedang mengantre atau dirawat di rumah sakit saat ini. Silakan buat janji temu atau check-in ke salah satu poli baru kami.
                  </p>
                </div>
                <button
                  onClick={() => setActiveMenu('Daftar')}
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
                >
                  Daftarkan Poli / Buat Janji Sekarang
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. DAFTAR POLI / BOOK APPOINTMENT */}
        {activeMenu === 'Daftar' && (
          <div className="bg-white border border-slate-200/70 rounded-2xl p-6 shadow-sm max-w-xl mx-auto">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
                <Calendar size={20} />
              </div>
              <div>
                <h2 className="text-md font-bold text-slate-900">Form Pendaftaran Mandiri</h2>
                <p className="text-xs text-slate-500">Pilih poli tujuan dan sampaikan keluhan Anda</p>
              </div>
            </div>

            {bookingSuccess && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-xl font-bold flex items-center gap-2 mb-4">
                <CheckCircle2 size={16} />
                Pendaftaran berhasil! Mengalihkan ke pemantau antrean...
              </div>
            )}

            {activeCare ? (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-800 flex gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Perhatian:</span> Anda sudah memiliki kunjungan aktif di <b>{activeCare.kamar}</b>. Harap selesaikan kunjungan saat ini sebelum mendaftar ke poli lainnya.
                </div>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                {/* Readonly patient credentials for confirmation */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400">Nama Lengkap</span>
                    <p className="font-bold text-slate-800 mt-0.5">{nama}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">NIK Terverifikasi</span>
                    <p className="font-bold text-slate-800 mt-0.5 font-mono">{nik}</p>
                  </div>
                </div>

                {/* Polyclinic Selection */}
                <div>
                  <label htmlFor="portal-poli" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Pilih Poliklinik & Layanan Spesialis
                  </label>
                  <select
                    id="portal-poli"
                    value={selectedPoli}
                    onChange={(e) => setSelectedPoli(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 cursor-pointer"
                  >
                    <option value="Poli Umum">Poli Umum — Rp 50.000</option>
                    <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam (Diabetes, dll.) — Rp 80.000</option>
                    <option value="Poli Paru">Poli Paru — Rp 80.000</option>
                    <option value="Poli Anak">Poli Anak — Rp 75.000</option>
                    <option value="Poli Kandungan">Poli Kandungan — Rp 90.000</option>
                    <option value="IGD (Instalasi Gawat Darurat) - Rawat Jalan">IGD (Instalasi Gawat Darurat) - Rawat Jalan — Rp 60.000</option>
                    <option value="IGD (Instalasi Gawat Darurat) - Rawat Inap">IGD (Instalasi Gawat Darurat) - Rawat Inap — Rp 150.000 / hari</option>
                  </select>
                  <span className="text-[11px] text-slate-400 mt-1 block">Biaya flat sudah mencakup pendaftaran awal & jasa dokter</span>
                </div>

                {/* Chief Complaint */}
                <div>
                  <label htmlFor="portal-keluhan" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Tuliskan Keluhan Kesehatan Utama Anda
                  </label>
                  <textarea
                    id="portal-keluhan"
                    rows={3}
                    required
                    value={keluhan}
                    onChange={(e) => setKeluhan(e.target.value)}
                    placeholder="Contoh: Batuk berdahak lebih dari 2 minggu disertai sesak nafas..."
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer text-xs"
                >
                  Konfirmasi & Kirim Formulir Pendaftaran
                </button>
              </form>
            )}
          </div>
        )}

        {/* 3. RIWAYAT MEDIS & BILL */}
        {activeMenu === 'Riwayat' && (() => {
          // Sort records ascending chronologically for plotting the graph
          const sortedHistoryForChart = [...historyRecords].sort((a, b) => {
            return parseDateString(a.waktuKeluar).getTime() - parseDateString(b.waktuKeluar).getTime();
          });

          // 1. Daily Expenditures aggregation
          const dailyDataMap: { [key: string]: number } = {};
          sortedHistoryForChart.forEach(record => {
            const dateObj = parseDateString(record.waktuKeluar);
            const key = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
            const value = record.totalTagihan || record.biaya || 0;
            dailyDataMap[key] = (dailyDataMap[key] || 0) + value;
          });
          const dailyChartData = Object.entries(dailyDataMap).map(([name, value]) => ({
            name,
            'Pengeluaran': value
          }));

          // 2. Monthly Expenditures aggregation
          const monthlyDataMap: { [key: string]: number } = {};
          sortedHistoryForChart.forEach(record => {
            const dateObj = parseDateString(record.waktuKeluar);
            const key = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
            const value = record.totalTagihan || record.biaya || 0;
            monthlyDataMap[key] = (monthlyDataMap[key] || 0) + value;
          });
          const monthlyChartData = Object.entries(monthlyDataMap).map(([name, value]) => ({
            name,
            'Pengeluaran': value
          }));

          // 3. Yearly Expenditures aggregation
          const yearlyDataMap: { [key: string]: number } = {};
          sortedHistoryForChart.forEach(record => {
            const dateObj = parseDateString(record.waktuKeluar);
            const key = dateObj.getFullYear().toString();
            const value = record.totalTagihan || record.biaya || 0;
            yearlyDataMap[key] = (yearlyDataMap[key] || 0) + value;
          });
          const yearlyChartData = Object.entries(yearlyDataMap).map(([name, value]) => ({
            name,
            'Pengeluaran': value
          }));

          const chartData = chartType === 'Harian' 
            ? dailyChartData 
            : chartType === 'Bulanan' 
            ? monthlyChartData 
            : yearlyChartData;

          const totalExpenditure = historyRecords.reduce((sum, r) => sum + (r.totalTagihan || r.biaya || 0), 0);
          const averageExpenditure = historyRecords.length > 0 ? Math.round(totalExpenditure / historyRecords.length) : 0;

          return (
            <div className="space-y-6">
              
              {/* Health Expense Analytics Panel */}
              {historyRecords.length > 0 && (
                <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-5 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 pb-4">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <TrendingUp className="text-orange-600" size={18} />
                        Analisis Pengeluaran Kesehatan Pasien
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        Grafik akumulasi pengeluaran pengobatan Anda berdasarkan hari, bulan, dan tahun.
                      </p>
                    </div>

                    {/* Period selection tabs */}
                    <div className="flex bg-slate-100 p-1 rounded-xl self-start sm:self-auto gap-0.5">
                      {(['Harian', 'Bulanan', 'Tahunan'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setChartType(type)}
                          className={`px-3.5 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                            chartType === type
                              ? 'bg-white text-orange-600 shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* KPI Quick Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/70">
                      <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Total Pengeluaran</span>
                      <span className="text-base font-black text-slate-950 mt-1 block">
                        Rp {totalExpenditure.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/70">
                      <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Rata-rata Per Kunjungan</span>
                      <span className="text-base font-black text-slate-950 mt-1 block">
                        Rp {averageExpenditure.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  {/* Recharts Area Chart */}
                  <div className="h-64 w-full pr-4 text-[10px] font-mono">
                    {chartData.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-slate-400 font-sans font-medium">
                        Tidak ada data pengeluaran yang terdaftar.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 15, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorBiaya" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ea580c" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#ea580c" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="name" 
                            stroke="#94a3b8" 
                            tickLine={false} 
                            axisLine={false}
                            dy={8}
                          />
                          <YAxis 
                            stroke="#94a3b8" 
                            tickLine={false} 
                            axisLine={false}
                            tickFormatter={(value) => `Rp ${value >= 1000000 ? (value / 1000000).toFixed(1) + 'jt' : (value / 1000).toFixed(0) + 'rb'}`}
                            dx={-8}
                          />
                          <Tooltip 
                            formatter={(value: any) => [`Rp ${value.toLocaleString('id-ID')}`, 'Pengeluaran Kesehatan']}
                            labelStyle={{ fontWeight: 'bold', color: '#1e293b' }}
                            contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="Pengeluaran" 
                            stroke="#ea580c" 
                            strokeWidth={2.5} 
                            fillOpacity={1} 
                            fill="url(#colorBiaya)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              )}

              {/* Patient Receipts list */}
              <div className="space-y-4">
                <h2 className="text-md font-bold text-slate-900 flex items-center gap-1.5">
                  <History size={18} className="text-orange-600" /> Riwayat Rekam Medis & Bukti Struk Transaksi
                </h2>
                
                {historyRecords.length === 0 ? (
                  <div className="bg-white border border-slate-200/70 rounded-2xl p-8 text-center text-slate-400 max-w-xl mx-auto">
                    <FileText size={32} className="mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-700">Belum Ada Riwayat Kunjungan</p>
                    <p className="text-xs text-slate-400 mt-1">Data Anda akan terdata otomatis begitu proses billing kasir diselesaikan oleh staff rumah sakit.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {historyRecords.map((record) => {
                      return (
                        <div
                          key={record.id}
                          className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition-all space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 pb-3">
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Poli / Unit Perawatan</p>
                              <h4 className="font-bold text-slate-900 text-sm">{record.kamar}</h4>
                            </div>
                            <span className="self-start sm:self-center px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-100 flex items-center gap-1">
                              <CheckCircle2 size={12} /> Lunas Paid
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-500">
                            <div>
                              <span className="text-[10px] text-slate-400 font-semibold block">Waktu Masuk</span>
                              <span className="font-medium text-slate-700 mt-0.5 block">{record.waktuMasuk}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 font-semibold block">Waktu Keluar</span>
                              <span className="font-medium text-slate-700 mt-0.5 block">{record.waktuKeluar}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-400 font-semibold block">Total Biaya Pengobatan</span>
                              <span className="font-mono font-bold text-emerald-600 mt-0.5 block">
                                Rp {(record.totalTagihan || record.biaya || 0).toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>

                          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-2">
                            <p className="text-xs text-slate-800">
                              <span className="font-bold text-slate-700">Tindakan / Diagnosa:</span> {record.diagnosa}
                            </p>
                            <p className="text-xs italic text-slate-500">
                              <span className="font-bold text-slate-700 not-italic">Keluhan:</span> "{record.keluhan}"
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                              <p>
                                <span className="font-semibold">Metode Pembayaran:</span> <span className="font-bold text-slate-800">{record.metodePembayaran || 'Tunai / Cash'}</span>
                              </p>
                              <p>
                                <span className="font-semibold">Penjamin:</span> <span className="font-bold text-slate-800">{record.jenisPenjamin || 'Umum / Mandiri'}</span>
                              </p>
                            </div>
                            {record.tanggalKontrol && (
                              <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-orange-800 font-bold">
                                <Calendar size={13} className="text-orange-600" />
                                <span>Jadwal Kontrol Ulang Wajib: {record.tanggalKontrol} (1 Bulan Pasca Keluar)</span>
                              </div>
                            )}
                          </div>

                          {/* Print and Download Receipt Actions */}
                          <div className="flex flex-wrap gap-2 pt-1.5 border-t border-slate-100/75">
                            <button
                              type="button"
                              onClick={() => setSelectedReceipt(record)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
                            >
                              <Printer size={13} className="text-slate-500" />
                              Cetak Struk Resmi
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadReceipt(record)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold rounded-xl transition-all cursor-pointer border border-orange-100/50 active:scale-95"
                            >
                              <Download size={13} />
                              Unduh Struk (TXT)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
        {activeMenu === 'Riwayat' && (
          <div className="hidden">
            {/* Kept here for structure safety to match the parent tab block conditional */}
          </div>
        )}

        {/* 3.5 CEK GEJALA & EDUKASI KESEHATAN */}
        {activeMenu === 'Edukasi' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header banner */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 bg-orange-600/20 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <span className="px-2.5 py-1 bg-orange-500/20 border border-orange-500/30 rounded-full text-[10px] font-bold text-orange-300 uppercase tracking-wider">
                  🩺 Fitur Edukasi & Diagnosis Mandiri Awal
                </span>
                <h2 className="text-xl font-extrabold tracking-tight mt-3">Pemeriksa Gejala & Edukasi Kesehatan Pasien</h2>
                <p className="text-xs text-slate-300 mt-1 max-w-xl">
                  Gunakan pemeriksa gejala klinis interaktif kami untuk mendeteksi unit poliklinik tujuan Anda, atau baca artikel kesehatan terpercaya yang disusun oleh dokter spesialis kami.
                </p>
              </div>
            </div>

            {/* SYMPTOM CHECKER SECTION */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="text-pink-600" size={16} />
                  Pemeriksa Gejala Mandiri (Symptom Checker)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih keluhan kesehatan yang Anda alami saat ini untuk mengetahui rekomendasi poliklinik dan persiapan sebelum berobat.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Symptoms selector list */}
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                  {symptomsList.map((sym) => {
                    const isSelected = selectedSymptom === sym.id;
                    return (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => setSelectedSymptom(sym.id)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'border-orange-500 bg-orange-50/50 text-orange-950 shadow-xs'
                            : 'border-slate-100 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">
                            {sym.icon === 'thermometer' ? '🌡️' : sym.icon === 'lungs' ? '🫁' : sym.icon === 'internal-med' ? '🩸' : sym.icon === 'baby' ? '👶' : sym.icon === 'pregnancy' ? '🤰' : '🚨'}
                          </span>
                          <div>
                            <p className="text-xs font-bold leading-tight">{sym.label}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-medium truncate max-w-[220px] md:max-w-[280px]">
                              {sym.description}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={14} className={isSelected ? 'text-orange-500' : 'text-slate-400'} />
                      </button>
                    );
                  })}
                </div>

                {/* Symptom Recommendations display panel */}
                <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-5 flex flex-col justify-between min-h-[300px]">
                  {selectedSymptom ? (() => {
                    const sym = symptomsList.find(s => s.id === selectedSymptom);
                    if (!sym) return null;
                    return (
                      <div className="space-y-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-pink-700 bg-pink-100/50 rounded-full">
                              Hasil Rekomendasi
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-500">Klinik Utama Rahayu</span>
                          </div>

                          <h4 className="text-sm font-black text-slate-900">{sym.label}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{sym.description}</p>

                          <div className="bg-white p-3.5 rounded-xl border border-slate-100 space-y-2.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-400 font-medium">Poliklinik Rujukan:</span>
                              <span className="font-bold text-orange-600">{sym.clinic}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-400 font-medium">Estimasi Biaya Jasa:</span>
                              <span className="font-bold text-slate-800 font-mono">{sym.fee}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">📋 Instruksi Persiapan Pasien:</span>
                            <p className="text-xs text-slate-600 bg-white/70 p-3 rounded-xl border border-slate-100 leading-relaxed">
                              {sym.prep}
                            </p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-200/60 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPoli(sym.clinic);
                              setActiveMenu('Daftar');
                            }}
                            className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <PlusCircle size={14} />
                            Daftar ke {sym.clinic.split(' (')[0]}
                          </button>
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6 my-auto space-y-3">
                      <Sparkles size={36} className="text-slate-300 animate-pulse" />
                      <div>
                        <p className="text-xs font-bold text-slate-700">Pilih salah satu gejala di sebelah kiri</p>
                        <p className="text-[10px] text-slate-400 mt-1">Kami akan menganalisis poli rujukan yang paling sesuai untuk membantu pemulihan Anda secara optimal.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* MEDICAL EDUCATION ARTICLES SECTION */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <BookOpen className="text-teal-600" size={16} />
                  Koleksi Artikel Edukasi Kesehatan Terpercaya
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dapatkan literasi medis tepercaya dari para dokter spesialis kami untuk meningkatkan kualitas hidup sehat Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {healthArticles.map((art) => (
                  <div
                    key={art.id}
                    className="bg-white border border-slate-200/60 rounded-3xl p-5 hover:border-slate-300 transition-all flex flex-col justify-between space-y-3.5 group"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="px-2 py-0.5 text-[9px] font-bold text-teal-800 bg-teal-50 rounded-md border border-teal-100">
                          {art.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">{art.readTime}</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-2">
                        {art.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed">
                        {art.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-orange-100 text-orange-700 rounded-full font-extrabold text-[10px] flex items-center justify-center">
                          {art.author.split(' ')[1]?.substring(0, 2).toUpperCase() || 'DR'}
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-800 leading-tight">{art.author}</p>
                          <p className="text-[8px] text-slate-400 font-medium">{art.authorTitle}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(art)}
                        className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[10px] font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                      >
                        Baca Lengkap
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* EMERGENCY CONTACT & INSTRUCTION CARD */}
            <div className="bg-rose-50 border border-rose-100 rounded-3xl p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl shrink-0">
                  <AlertTriangle size={20} className="animate-bounce" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-rose-950">Mengalami Kondisi Darurat (Emergency)?</h4>
                  <p className="text-xs text-rose-700 mt-0.5 leading-relaxed max-w-xl">
                    Jika Anda merasakan nyeri dada kiri hebat yang menjalar, sesak napas akut tiba-tiba, pendarahan tak terkendali, atau kecelakaan berat, harap abaikan antrean reguler dan segera menuju unit IGD 24 Jam kami atau klik panduan darurat di bawah.
                  </p>
                </div>
              </div>
              <div className="flex gap-2.5 shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => setShowEmergencyGuide(true)}
                  className="flex-1 md:flex-initial px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-rose-600/10"
                >
                  Panduan IGD Darurat
                </button>
              </div>
            </div>

            {/* ARTICLE VIEWER MODAL */}
            {selectedArticle && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <span className="px-2.5 py-1 text-[9px] font-bold text-teal-800 bg-teal-50 rounded-md border border-teal-100">
                      {selectedArticle.category}
                    </span>
                    <button
                      onClick={() => setSelectedArticle(null)}
                      className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 overflow-y-auto space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-base font-black text-slate-950 leading-snug">
                        {selectedArticle.title}
                      </h3>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>Ditulis oleh: <b>{selectedArticle.author}</b> ({selectedArticle.authorTitle})</span>
                        <span>•</span>
                        <span>{selectedArticle.readTime}</span>
                      </div>
                    </div>

                    <div className="space-y-3.5 text-xs text-slate-700 leading-relaxed">
                      {selectedArticle.content.map((para: string, idx: number) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    {/* Dr Tips Box */}
                    <div className="bg-orange-50/50 border border-orange-100 p-4 rounded-2xl space-y-1.5">
                      <p className="text-[10px] font-black text-orange-800 uppercase tracking-wider flex items-center gap-1">
                        💡 TIPS SEHAT DOKTER SPESIALIS:
                      </p>
                      <p className="text-xs text-orange-900 leading-relaxed font-medium">
                        {selectedArticle.tips}
                      </p>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedArticle(null)}
                      className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all text-xs cursor-pointer shadow-xs"
                    >
                      Tutup Artikel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* EMERGENCY ACTION PLAN MODAL */}
            {showEmergencyGuide && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/50">
                    <div className="flex items-center gap-2 text-rose-700">
                      <AlertTriangle size={18} className="animate-pulse" />
                      <h3 className="font-extrabold text-sm uppercase tracking-tight">Rencana Aksi Darurat IGD</h3>
                    </div>
                    <button
                      onClick={() => setShowEmergencyGuide(false)}
                      className="text-rose-400 hover:text-rose-600 p-1.5 hover:bg-rose-100 rounded-lg transition-all cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700 leading-relaxed">
                    <p className="font-bold text-slate-900">Segera ikuti instruksi berikut untuk kondisi gawat darurat:</p>
                    
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0">1</span>
                        <p><b>Menuju IGD 24 Jam Terdekat:</b> Segera datangi lobi IGD Klinik Utama Rawat Inap Rahayu di lobi depan timur. Petugas medis siap menangani triase darurat dalam 10 detik setelah Anda tiba.</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0">2</span>
                        <p><b>Hubungi Call Center Gawat Darurat:</b> Segera panggil ambulans di nomor telepon <span className="font-bold font-mono text-rose-600 bg-rose-50 px-1 rounded">(021) 829-9911</span> untuk penjemputan medis kilat.</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0">3</span>
                        <p><b>Siapkan Dokumen Esensial:</b> Jika memungkinkan, minta pendamping Anda menyiapkan KTP, Buku Rekam Medis KIA/BPJS/Kartu Penjamin agar proses triase tindakan medis berjalan lancar.</p>
                      </div>
                    </div>

                    <div className="bg-rose-50 border border-rose-100 p-3.5 rounded-2xl text-[11px] text-rose-800 font-medium">
                      ⚠️ <b>Penting:</b> Jangan mengemudikan kendaraan sendiri jika Anda mengalami serangan asma, pusing ekstrem, atau gejala serangan jantung. Mintalah bantuan orang sekitar atau hubungi ambulans kami.
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEmergencyGuide(false)}
                      className="flex-1 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer"
                    >
                      Kembali
                    </button>
                    <a
                      href="tel:+62218299911"
                      className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs text-center transition-all shadow-md cursor-pointer block"
                    >
                      📞 Telepon Darurat
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. INFORMASI KAMAR & BED */}
        {activeMenu === 'Kamar' && (
          <div className="space-y-4">
            <RoomDashboard patients={patients} />
          </div>
        )}

        {/* 5. JADWAL DOKTER & CUTI */}
        {activeMenu === 'Jadwal' && (
          <div className="space-y-4">
            <DoctorSchedule />
          </div>
        )}

      </main>

      {/* Reassuring footer for patients */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Klinik Utama Rawat Inap Rahayu. Privasi data terjamin.</p>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Hubungi Call Center Klinik Rahayu jika terjadi kendala data
          </span>
        </div>
      </footer>

      {/* RECEIPT PRINT PREVIEW MODAL */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Printer className="text-orange-600 animate-pulse" size={18} />
                <h3 className="font-bold text-slate-950 text-sm">Pratinjau Struk Bukti Transaksi</h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Printable Area */}
            <div className="p-6 overflow-y-auto space-y-4 font-mono text-xs">
              <div className="border border-slate-200/80 p-5 rounded-2xl bg-slate-50/30 shadow-xs relative space-y-4" id="printable-receipt-card">
                
                {/* Clinic Header */}
                <div className="text-center space-y-1 pb-4 border-b border-dashed border-slate-300">
                  <h4 className="font-extrabold text-slate-950 text-sm tracking-tight">KLINIK UTAMA RAWAT INAP RAHAYU</h4>
                  <p className="text-[10px] text-slate-400 font-sans">Jl. Raya Sukabumi No. 45, Jawa Barat</p>
                  <p className="text-[10px] text-slate-400 font-sans">Telp: (021) 829-1000 • Email: info@rahayu.id</p>
                </div>

                {/* Patient / Invoice details */}
                <div className="space-y-1.5 text-slate-600 text-[11px] font-sans">
                  <div className="flex justify-between font-mono">
                    <span>No. Invoice:</span>
                    <span className="font-bold text-slate-900">INV-{selectedReceipt.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tanggal:</span>
                    <span className="font-bold text-slate-900">{selectedReceipt.waktuKeluar}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pasien:</span>
                    <span className="font-bold text-slate-900">{selectedReceipt.nama}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span>NIK KTP:</span>
                    <span className="font-bold text-slate-900">{selectedReceipt.nik}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Layanan/Kamar:</span>
                    <span className="font-bold text-slate-900">{selectedReceipt.kamar}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Penjamin:</span>
                    <span className="font-bold text-slate-900">{selectedReceipt.jenisPenjamin || 'Umum / Mandiri'}</span>
                  </div>
                </div>

                {/* Billing items breakdown */}
                <div className="border-t border-b border-dashed border-slate-300 py-3 space-y-2 text-[11px]">
                  <p className="font-bold text-slate-800 uppercase tracking-wider text-[9px] mb-1 font-sans">Rincian Item Biaya</p>
                  
                  <div className="flex justify-between">
                    <span>Jasa / Kamar Inap:</span>
                    <span>Rp {(selectedReceipt.totalTagihan ? selectedReceipt.totalTagihan - selectedReceipt.biaya : 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tindakan & Obat:</span>
                    <span>Rp {selectedReceipt.biaya.toLocaleString('id-ID')}</span>
                  </div>
                  
                  <div className="flex justify-between font-bold text-slate-900 text-xs border-t border-slate-200 pt-2 mt-1">
                    <span>TOTAL TAGIHAN:</span>
                    <span>Rp {(selectedReceipt.totalTagihan || selectedReceipt.biaya).toLocaleString('id-ID')}</span>
                  </div>
                </div>

                {/* Footer and Control sched */}
                <div className="space-y-1 text-center text-[11px] text-slate-600">
                  <div className="flex justify-between text-emerald-700 bg-emerald-50 px-2 py-1.5 rounded-lg border border-emerald-100 font-bold font-sans">
                    <span>Status:</span>
                    <span>LUNAS PAID via {selectedReceipt.metodePembayaran || 'Tunai / Cash'}</span>
                  </div>
                  {selectedReceipt.tanggalKontrol && (
                    <p className="text-[10px] text-orange-800 font-sans font-bold bg-orange-50 p-2.5 rounded-lg border border-orange-100/50 mt-2 text-left leading-normal">
                      📅 Jadwal Kontrol Wajib:<br/>
                      <span className="font-black text-slate-950">{selectedReceipt.tanggalKontrol}</span> (1 Bulan Pasca Pulang)
                    </p>
                  )}
                </div>

                {/* Sim Barcode */}
                <div className="pt-2 text-center">
                  <div className="inline-block bg-slate-950 text-white font-sans text-[8px] tracking-[6px] px-3 py-1 rounded-xs uppercase">
                    *INV{selectedReceipt.id}*
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1 font-sans font-bold">Bukti Pembayaran Elektronik Sah</p>
                </div>
              </div>
            </div>

            {/* Print action footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all text-xs cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} /> Cetak (PDF / Printer)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Digital ID Card Modal */}
      {showIdCardModal && (
        <PatientIdCardModal
          patient={activePatientProfile}
          onClose={() => setShowIdCardModal(false)}
        />
      )}

    </div>
  );
}
