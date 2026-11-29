import { useState, FormEvent } from 'react';
import { Pasien } from '../types';
import { 
  User, 
  CreditCard, 
  HeartPulse, 
  FileText, 
  PlusCircle, 
  Calendar, 
  Users, 
  Phone, 
  MapPin, 
  Activity, 
  ShieldAlert, 
  PhoneCall,
  Heart,
  Scan,
  QrCode,
  CheckCircle2
} from 'lucide-react';

interface RegistrationFormProps {
  onAddPatient: (patient: Omit<Pasien, 'id' | 'waktuMasuk' | 'waktuKeluar' | 'status' | 'biaya' | 'diagnosa'>) => void;
  onOpenScanner?: () => void;
}

export default function RegistrationForm({ onAddPatient, onOpenScanner }: RegistrationFormProps) {
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [kamar, setKamar] = useState('Poli Umum');
  const [keluhan, setKeluhan] = useState('');
  const [error, setError] = useState('');
  const [sandi, setSandi] = useState('');

  // Complete Registration Fields
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [noTelepon, setNoTelepon] = useState('');
  const [alamat, setAlamat] = useState('');
  const [golonganDarah, setGolonganDarah] = useState<'A' | 'B' | 'AB' | 'O' | 'Tidak Tahu'>('Tidak Tahu');
  const [jenisPenjamin, setJenisPenjamin] = useState<'Umum / Mandiri' | 'BPJS Kesehatan' | 'Asuransi Swasta'>('Umum / Mandiri');
  const [kontakDaruratNama, setKontakDaruratNama] = useState('');
  const [kontakDaruratHubungan, setKontakDaruratHubungan] = useState('');
  const [kontakDaruratTelepon, setKontakDaruratTelepon] = useState('');

  // Referral / Rujukan Fields State
  const [noRujukanMasuk, setNoRujukanMasuk] = useState('');
  const [asalRujukanMasuk, setAsalRujukanMasuk] = useState('');
  const [isRujukanValid, setIsRujukanValid] = useState<boolean | null>(null);
  const [isValidatingReferral, setIsValidatingReferral] = useState(false);
  const [referralFeedback, setReferralFeedback] = useState('');

  // Simulator for BPJS P-Care Online Referral Verification
  const handleSimulateValidateReferral = () => {
    if (!noRujukanMasuk.trim()) {
      alert('Silakan masukkan Nomor Rujukan BPJS terlebih dahulu.');
      return;
    }
    setIsValidatingReferral(true);
    setReferralFeedback('');
    
    setTimeout(() => {
      setIsValidatingReferral(false);
      const isOk = noRujukanMasuk.length >= 6;
      setIsRujukanValid(isOk);
      if (isOk) {
        const puskesmasList = [
          'Puskesmas Cianjur Kota',
          'Puskesmas Sukamaju',
          'Klinik Pratama Sehat Sejahtera',
          'Puskesmas Karangtengah',
          'Puskesmas Cipanas'
        ];
        // Select deterministic puskesmas based on referral code length
        const randomFaskes = puskesmasList[noRujukanMasuk.length % puskesmasList.length];
        setAsalRujukanMasuk(randomFaskes);
        setReferralFeedback(`✓ Rujukan VALID dari ${randomFaskes} (Diagnosis Primer: Gastritis K29 / Hipertensi I10).`);
      } else {
        setReferralFeedback('❌ Nomor rujukan tidak ditemukan pada database BPJS P-Care Kesehatan.');
      }
    }, 1200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // NIK validation (16 digits)
    if (!/^\d{16}$/.test(nik)) {
      setError('Nomor NIK harus berupa 16 digit angka.');
      return;
    }

    if (!nama.trim()) {
      setError('Nama lengkap pasien tidak boleh kosong.');
      return;
    }

    if (!tanggalLahir) {
      setError('Tanggal lahir pasien harus diisi.');
      return;
    }

    if (!noTelepon.trim()) {
      setError('Nomor telepon pasien harus diisi.');
      return;
    }

    if (!alamat.trim()) {
      setError('Alamat lengkap pasien harus diisi.');
      return;
    }

    if (!sandi.trim()) {
      setError('Kata sandi untuk login mandiri pasien harus diisi.');
      return;
    }

    if (sandi.trim().length < 4) {
      setError('Kata sandi harus minimal 4 karakter untuk alasan keamanan.');
      return;
    }

    if (!keluhan.trim()) {
      setError('Keluhan utama harus diisi.');
      return;
    }

    onAddPatient({
      nama,
      nik,
      kamar,
      keluhan,
      tanggalLahir,
      jenisKelamin,
      noTelepon,
      alamat,
      golonganDarah,
      jenisPenjamin,
      kontakDaruratNama: kontakDaruratNama || '-',
      kontakDaruratHubungan: kontakDaruratHubungan || '-',
      kontakDaruratTelepon: kontakDaruratTelepon || '-',
      noRujukanMasuk: jenisPenjamin === 'BPJS Kesehatan' ? noRujukanMasuk : '',
      asalRujukanMasuk: jenisPenjamin === 'BPJS Kesehatan' ? asalRujukanMasuk : '',
      isRujukanValid: jenisPenjamin === 'BPJS Kesehatan' ? !!isRujukanValid : false,
      sandi: sandi.trim(),
    });

    // Reset Form
    setNama('');
    setNik('');
    setSandi('');
    setKamar('Poli Umum');
    setKeluhan('');
    setTanggalLahir('');
    setJenisKelamin('Laki-laki');
    setNoTelepon('');
    setAlamat('');
    setGolonganDarah('Tidak Tahu');
    setJenisPenjamin('Umum / Mandiri');
    setKontakDaruratNama('');
    setKontakDaruratHubungan('');
    setKontakDaruratTelepon('');
    setNoRujukanMasuk('');
    setAsalRujukanMasuk('');
    setIsRujukanValid(null);
    setReferralFeedback('');
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
        <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl">
          <HeartPulse size={22} />
        </div>
        <div>
          <h2 className="text-lg font-black text-slate-900">1. Registrasi Pasien Masuk</h2>
          <p className="text-xs text-slate-500">Daftarkan Rekam Medis Lengkap Pasien Baru</p>
        </div>
      </div>

      {/* Quick QR Scan Check-In Banner for Returning Patients */}
      {onOpenScanner && (
        <div className="mb-5 p-3.5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-orange-600 text-white rounded-xl shadow-xs shrink-0">
              <Scan size={16} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">Pasien Sudah Memiliki Kartu Berobat?</p>
              <p className="text-[11px] text-slate-500">Scan QR untuk Check-in otomatis &amp; ambil antrean instan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenScanner}
            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95 shrink-0 flex items-center gap-1.5"
          >
            <QrCode size={13} />
            <span>Scan QR</span>
          </button>
        </div>
      )}

      <form id="patientForm" onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-2xl font-bold flex items-start gap-2">
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* SECTION A: DATA IDENTITAS DIRI */}
        <div className="space-y-4">
          <h3 className="text-xs font-extrabold text-orange-600 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
            <User size={13} /> Bagian A: Identitas Diri Pasien
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pasien Name */}
            <div className="form-group md:col-span-2">
              <label htmlFor="nama" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Nama Lengkap Pasien <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="nama"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                placeholder="Budi Santoso"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              />
            </div>

            {/* NIK */}
            <div className="form-group md:col-span-2">
              <label htmlFor="nik" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Nomor NIK / KTP (16 Digit) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="nik"
                maxLength={16}
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                required
                placeholder="16 Digit Nomor KTP / NIK"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-[10px] text-slate-400">Pastikan sesuai data kependudukan</span>
                <span className={`text-[10px] font-bold ${nik.length === 16 ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {nik.length}/16 digit
                </span>
              </div>
            </div>

            {/* Sandi Pasien */}
            <div className="form-group md:col-span-2">
              <label htmlFor="sandi" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Kata Sandi Akun Pasien (Login Mandiri) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                id="sandi"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
                required
                placeholder="Contoh: pasienrahayu123"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400 font-mono"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Sandi ini akan digunakan oleh pasien untuk login mandiri dan melihat histori medis.</span>
            </div>

            {/* Tanggal Lahir */}
            <div className="form-group">
              <label htmlFor="tanggalLahir" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Tanggal Lahir <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                id="tanggalLahir"
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs cursor-pointer"
              />
            </div>

            {/* Jenis Kelamin */}
            <div className="form-group">
              <label htmlFor="jenisKelamin" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Jenis Kelamin <span className="text-rose-500">*</span>
              </label>
              <select
                id="jenisKelamin"
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as any)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs cursor-pointer"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            {/* Golongan Darah */}
            <div className="form-group md:col-span-2">
              <label htmlFor="golonganDarah" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Golongan Darah
              </label>
              <select
                id="golonganDarah"
                value={golonganDarah}
                onChange={(e) => setGolonganDarah(e.target.value as any)}
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs cursor-pointer"
              >
                <option value="Tidak Tahu">Tidak Tahu / Belum Cek</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">AB</option>
                <option value="O">O</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION B: KONTAK & DOMISILI */}
        <div className="space-y-4">
          <h3 className="text-xs font-extrabold text-orange-600 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
            <MapPin size={13} /> Bagian B: Kontak & Domisili Pasien
          </h3>

          <div className="space-y-4">
            {/* Telepon */}
            <div className="form-group">
              <label htmlFor="noTelepon" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Nomor Telepon Seluler <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                id="noTelepon"
                value={noTelepon}
                onChange={(e) => setNoTelepon(e.target.value)}
                required
                placeholder="Contoh: 081234567890"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              />
            </div>

            {/* Alamat Lengkap */}
            <div className="form-group">
              <label htmlFor="alamat" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Alamat Lengkap (Sesuai KTP / Domisili Aktif) <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="alamat"
                rows={2}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                required
                placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota/kabupaten..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              ></textarea>
            </div>
          </div>
        </div>

        {/* SECTION C: UNIT PELAYANAN & METODE PEMBAYARAN */}
        <div className="space-y-4">
          <h3 className="text-xs font-extrabold text-orange-600 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
            <CreditCard size={13} /> Bagian C: Layanan Medis & Penjamin
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Unit Pelayanan / Kamar */}
            <div className="form-group md:col-span-2">
              <label htmlFor="kamar" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Unit Layanan / Kamar Rawat Inap <span className="text-rose-500">*</span>
              </label>
              <select
                id="kamar"
                value={kamar}
                onChange={(e) => setKamar(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs cursor-pointer"
              >
                <option value="Poli Umum">Poli Umum — Rp 50.000 / visit</option>
                <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam (Diabetes, dll.) — Rp 80.000 / visit</option>
                <option value="Poli Paru">Poli Paru — Rp 80.000 / visit</option>
                <option value="Poli Anak">Poli Anak — Rp 75.000 / visit</option>
                <option value="Poli Kandungan">Poli Kandungan — Rp 90.000 / visit</option>
                <option value="IGD (Instalasi Gawat Darurat) - Rawat Jalan">IGD (Instalasi Gawat Darurat) - Rawat Jalan — Rp 60.000 / visit</option>
                <option value="IGD (Instalasi Gawat Darurat) - Rawat Inap">IGD (Instalasi Gawat Darurat) - Rawat Inap — Rp 150.000 / hari</option>
                <option value="Rawat Inap - Kelas 3">Rawat Inap - Kelas 3 — Rp 200.000 / hari</option>
                <option value="Rawat Inap - Kelas 2">Rawat Inap - Kelas 2 — Rp 350.000 / hari</option>
                <option value="Rawat Inap - Kelas 1">Rawat Inap - Kelas 1 — Rp 500.000 / hari</option>
                <option value="Rawat Inap - VIP">Rawat Inap - VIP — Rp 1.200.000 / hari</option>
              </select>
            </div>

            {/* Metode Penjamin / Pembayaran */}
            <div className="form-group md:col-span-2">
              <label htmlFor="jenisPenjamin" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Metode Pembayaran / Penjamin Kesehatan <span className="text-rose-500">*</span>
              </label>
              <select
                id="jenisPenjamin"
                value={jenisPenjamin}
                onChange={(e) => setJenisPenjamin(e.target.value as any)}
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs cursor-pointer"
              >
                <option value="Umum / Mandiri">Umum / Mandiri (Biaya Pribadi)</option>
                <option value="BPJS Kesehatan">BPJS Kesehatan (Subsidi Nasional)</option>
                <option value="Asuransi Swasta">Asuransi Swasta / Korporat Mitra</option>
              </select>
            </div>

            {/* BPJS Referral Fields Panel (Rujukan Masuk) */}
            {jenisPenjamin === 'BPJS Kesehatan' && (
              <div className="md:col-span-2 p-4 bg-orange-50/40 rounded-2xl border border-orange-100/80 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-extrabold text-orange-700 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={13} /> Integrasi Surat Rujukan Masuk (BPJS Faskes I)
                  </h4>
                  <span className="px-1.5 py-0.5 bg-orange-100 text-orange-800 text-[9px] font-mono font-bold rounded uppercase">
                    P-Care Online
                  </span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Masukkan nomor rujukan dari Puskesmas / Klinik Pratama untuk memvalidasi tanggungan BPJS Anda secara real-time.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Nomor Rujukan (Contoh: 1015B0010726P0001)"
                      value={noRujukanMasuk}
                      onChange={(e) => setNoRujukanMasuk(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isValidatingReferral}
                    onClick={handleSimulateValidateReferral}
                    className="px-3 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 text-white font-bold rounded-lg text-xs transition-all shadow-xs active:scale-95 cursor-pointer"
                  >
                    {isValidatingReferral ? 'Memvalidasi...' : 'Cek Rujukan'}
                  </button>
                </div>

                {referralFeedback && (
                  <div className={`p-2.5 rounded-xl border text-[11px] font-medium transition-all ${
                    isRujukanValid 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
                      : 'bg-rose-50 border-rose-100 text-rose-800'
                  }`}>
                    {referralFeedback}
                  </div>
                )}

                {isRujukanValid && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 animate-in fade-in duration-100">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Asal Faskes Perujuk</label>
                      <input
                        type="text"
                        value={asalRujukanMasuk}
                        onChange={(e) => setAsalRujukanMasuk(e.target.value)}
                        placeholder="Nama Puskesmas / Klinik"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Status Penjaminan BPJS</label>
                      <span className="w-full inline-block px-3 py-2 bg-emerald-100/50 border border-emerald-200 text-emerald-800 font-bold rounded-lg text-xs">
                        Aktif — Ditanggung Penuh
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Keluhan Utama */}
            <div className="form-group md:col-span-2">
              <label htmlFor="keluhan" className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Keluhan Klinis Utama <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="keluhan"
                rows={3}
                value={keluhan}
                onChange={(e) => setKeluhan(e.target.value)}
                required
                placeholder="Tuliskan deskripsi lengkap keluhan klinis yang dirasakan pasien..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              ></textarea>
            </div>
          </div>
        </div>

        {/* SECTION D: HUBUNGAN KONTAK DARURAT */}
        <div className="space-y-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
          <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
            <PhoneCall size={13} className="text-slate-500" /> Bagian D: Kontak Darurat (Keluarga)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Emergency Contact Name */}
            <div className="form-group">
              <label htmlFor="kontakDaruratNama" className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Kontak Darurat
              </label>
              <input
                type="text"
                id="kontakDaruratNama"
                value={kontakDaruratNama}
                onChange={(e) => setKontakDaruratNama(e.target.value)}
                placeholder="Contoh: Ibu Ani Rahayu"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              />
            </div>

            {/* Emergency Contact Relation */}
            <div className="form-group">
              <label htmlFor="kontakDaruratHubungan" className="block text-xs font-bold text-slate-700 mb-1.5">
                Hubungan Keluarga
              </label>
              <input
                type="text"
                id="kontakDaruratHubungan"
                value={kontakDaruratHubungan}
                onChange={(e) => setKontakDaruratHubungan(e.target.value)}
                placeholder="Contoh: Istri / Suami / Orang Tua"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              />
            </div>

            {/* Emergency Contact Phone */}
            <div className="form-group md:col-span-2">
              <label htmlFor="kontakDaruratTelepon" className="block text-xs font-bold text-slate-700 mb-1.5">
                No. Telepon Kontak Darurat
              </label>
              <input
                type="tel"
                id="kontakDaruratTelepon"
                value={kontakDaruratTelepon}
                onChange={(e) => setKontakDaruratTelepon(e.target.value)}
                placeholder="Contoh: 0812-xxxx-xxxx"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-slate-900 transition-all text-xs placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-2xl shadow-lg shadow-orange-500/10 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
        >
          <PlusCircle size={18} />
          Selesaikan & Daftarkan Pasien
        </button>
      </form>
    </div>
  );
}
