import { useState, FormEvent } from 'react';
import { Pasien, Poliklinik, AdminAccount } from '../types';
import { 
  ShieldAlert, 
  User, 
  Key, 
  UserCheck, 
  HeartPulse, 
  Hospital, 
  CreditCard, 
  ClipboardCheck,
  Calendar,
  Phone,
  MapPin,
  PhoneCall,
  MessageSquare,
  MessageCircle,
  CheckCircle,
  Lock,
  RefreshCw,
  X
} from 'lucide-react';
import Logo from './Logo';
import DoctorSchedule from './DoctorSchedule';

interface LoginScreenProps {
  patients: Pasien[];
  accounts: AdminAccount[];
  onLoginStaff: (division: string, namaStaff?: string, staffId?: string, roleInDivision?: 'Karu' | 'Anggota') => void;
  onLoginPatient: (nik: string, nama: string) => void;
  onRegisterPatient: (patientData: Omit<Pasien, 'id' | 'waktuMasuk' | 'waktuKeluar' | 'status' | 'biaya' | 'diagnosa'>) => void;
  onResetPatientPassword: (nik: string, newSandi: string) => void;
}

export default function LoginScreen({
  patients,
  accounts,
  onLoginStaff,
  onLoginPatient,
  onRegisterPatient,
  onResetPatientPassword,
}: LoginScreenProps) {
  const [activeTab, setActiveTab] = useState<'Staff' | 'Pasien'>('Pasien');
  
  // Staff states
  const [username, setUsername] = useState('admin');
  const [pin, setPin] = useState('');
  const [division, setDivision] = useState('Semua Divisi');
  const [staffError, setStaffError] = useState('');

  // Brute Force Lockout States
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);

  // Patient basic states
  const [nik, setNik] = useState('');
  const [nama, setNama] = useState('');
  const [patientMode, setPatientMode] = useState<'login' | 'register'>('login');
  const [selectedPoli, setSelectedPoli] = useState('Poli Umum');
  const [keluhan, setKeluhan] = useState('');
  const [patientError, setPatientError] = useState('');

  // Kata Sandi Pasien
  const [patientSandi, setPatientSandi] = useState('');

  // OTP Password Reset States
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetNik, setResetNik] = useState('');
  const [otpMethod, setOtpMethod] = useState<'SMS' | 'WhatsApp'>('WhatsApp');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [newSandi, setNewSandi] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [simulatedIncomingNotification, setSimulatedIncomingNotification] = useState<string | null>(null);

  // Expanded Registration States
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [noTelepon, setNoTelepon] = useState('');
  const [alamat, setAlamat] = useState('');
  const [golonganDarah, setGolonganDarah] = useState<'A' | 'B' | 'AB' | 'O' | 'Tidak Tahu'>('Tidak Tahu');
  const [jenisPenjamin, setJenisPenjamin] = useState<'Umum / Mandiri' | 'BPJS Kesehatan' | 'Asuransi Swasta'>('Umum / Mandiri');
  const [kontakDaruratNama, setKontakDaruratNama] = useState('');
  const [kontakDaruratHubungan, setKontakDaruratHubungan] = useState('');
  const [kontakDaruratTelepon, setKontakDaruratTelepon] = useState('');

  const handleStaffSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStaffError('');
    
    // Check if locked out
    if (lockoutTime && Date.now() < lockoutTime) {
      const remaining = Math.ceil((lockoutTime - Date.now()) / 1000);
      setStaffError(`Sistem Terkunci! Terlalu banyak kegagalan PIN. Silakan tunggu ${remaining} detik.`);
      return;
    }

    // Look up username in custom accounts
    const foundAccount = accounts.find(
      (acc) => acc.username.trim().toLowerCase() === username.trim().toLowerCase()
    );

    if (foundAccount) {
      if (foundAccount.pin === pin || (foundAccount.pin === '1234' && pin === '')) {
        setFailedAttempts(0);
        setLockoutTime(null);
        onLoginStaff(foundAccount.division, foundAccount.namaStaff, foundAccount.id, foundAccount.roleInDivision || 'Anggota');
      } else {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        if (nextFailed >= 3) {
          setLockoutTime(Date.now() + 30000); // Lockout for 30s
          setStaffError('⚠️ Terdeteksi serangan menebak PIN secara berulang! Login Anda dinonaktifkan sementara selama 30 detik.');
        } else {
          setStaffError(`PIN salah untuk staff "${username}". Percobaan tersisa: ${3 - nextFailed}.`);
        }
      }
    } else {
      // Simulate simple auth or legacy instant log
      if (username.trim().toLowerCase() === 'admin' && (pin === '1234' || pin === '')) {
        setFailedAttempts(0);
        setLockoutTime(null);
        onLoginStaff(division, 'Super Admin', 'ADM-001', 'Karu');
      } else {
        const nextFailed = failedAttempts + 1;
        setFailedAttempts(nextFailed);
        if (nextFailed >= 3) {
          setLockoutTime(Date.now() + 30000);
          setStaffError('⚠️ Terdeteksi serangan menebak PIN secara berulang! Login Anda dinonaktifkan sementara selama 30 detik.');
        } else {
          setStaffError(`Username tidak dikenal atau PIN salah. Percobaan tersisa: ${3 - nextFailed}.`);
        }
      }
    }
  };

  const handlePatientSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPatientError('');

    if (!/^\d{16}$/.test(nik)) {
      setPatientError('Nomor NIK harus berupa 16 digit angka.');
      return;
    }

    if (patientMode === 'login') {
      // Find patient with matching NIK in local database
      const found = patients.find((p) => p.nik === nik);
      if (found) {
        // Verify patient password (sandi)
        // Seed patients default to '123456' if they don't have a sandi set yet
        const expectedSandi = found.sandi || '123456';
        if (patientSandi === expectedSandi) {
          onLoginPatient(found.nik, found.nama);
        } else {
          setPatientError('Keamanan Gagal: Kata sandi yang Anda masukkan salah. Silakan coba lagi atau gunakan tombol Lupa Sandi.');
        }
      } else {
        setPatientError('NIK tidak terdaftar sebagai pasien aktif. Silakan pilih "Daftar Pasien Baru" di bawah.');
      }
    } else {
      // Register new patient with complete registration data including sandi
      if (!nama.trim()) {
        setPatientError('Nama lengkap pasien harus diisi.');
        return;
      }
      if (!tanggalLahir) {
        setPatientError('Tanggal lahir harus diisi.');
        return;
      }
      if (!patientSandi.trim()) {
        setPatientError('Kata sandi harus diisi untuk mengamankan akun Anda.');
        return;
      }
      if (patientSandi.trim().length < 4) {
        setPatientError('Kata sandi minimal 4 karakter demi keamanan.');
        return;
      }
      if (!noTelepon.trim()) {
        setPatientError('Nomor telepon harus diisi.');
        return;
      }
      if (!alamat.trim()) {
        setPatientError('Alamat lengkap harus diisi.');
        return;
      }
      if (!keluhan.trim()) {
        setPatientError('Deskripsi keluhan utama harus diisi.');
        return;
      }

      onRegisterPatient({
        nama: nama.trim(),
        nik,
        kamar: selectedPoli,
        keluhan: keluhan.trim(),
        tanggalLahir,
        jenisKelamin,
        noTelepon,
        alamat,
        golonganDarah,
        jenisPenjamin,
        kontakDaruratNama: kontakDaruratNama || '-',
        kontakDaruratHubungan: kontakDaruratHubungan || '-',
        kontakDaruratTelepon: kontakDaruratTelepon || '-',
        sandi: patientSandi.trim(),
      });
      onLoginPatient(nik, nama.trim());
    }
  };

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!/^\d{16}$/.test(resetNik)) {
      setResetError('Nomor NIK harus berupa 16 digit angka.');
      return;
    }

    const found = patients.find(p => p.nik === resetNik);
    if (!found) {
      setResetError('Nomor NIK KTP tidak terdaftar sebagai pasien aktif.');
      return;
    }

    // Generate random 4-digit code
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);

    const destPhone = found.noTelepon || '0812XXXXXXXX';
    const maskedPhone = destPhone.replace(/(\d{4})\d+(\d{3})/, '$1-XXXX-$2');

    setResetSuccess(`Kode OTP berhasil dikirim via ${otpMethod} ke nomor ${maskedPhone}!`);

    // Simulated Push Notification toast
    const notif = `💬 [HMS OTP Gateway] Kode OTP Anda untuk reset sandi adalah ${code}. Valid selama 5 menit.`;
    setSimulatedIncomingNotification(notif);

    setTimeout(() => {
      setSimulatedIncomingNotification(prev => prev === notif ? null : prev);
    }, 20000);
  };

  const handleVerifyOtpAndReset = (e: FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (enteredOtp !== generatedOtp) {
      setResetError('Kode OTP salah atau tidak valid!');
      return;
    }

    if (!newSandi.trim()) {
      setResetError('Sandi baru tidak boleh kosong!');
      return;
    }

    if (newSandi.trim().length < 4) {
      setResetError('Sandi baru minimal harus 4 karakter!');
      return;
    }

    onResetPatientPassword(resetNik, newSandi.trim());
    
    // Clear reset states
    setResetSuccess('✅ Kata sandi akun pasien berhasil diperbarui! Silakan kembali ke halaman login.');
    setTimeout(() => {
      setShowResetModal(false);
      // Reset form variables
      setResetNik('');
      setGeneratedOtp('');
      setEnteredOtp('');
      setNewSandi('');
      setOtpSent(false);
      setResetSuccess('');
      setResetError('');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Container utama dibagi menjadi kolom kiri (form) dan kolom kanan (peta & info) */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* KOLOM KIRI: FORM LOGIN / DAFTAR */}
        <div className={`space-y-6 w-full lg:col-span-7 xl:col-span-8 ${activeTab === 'Pasien' && patientMode === 'register' ? 'lg:col-span-8 xl:col-span-8' : 'lg:col-span-6 xl:col-span-7'}`}>
          
          <div className="sm:mx-auto sm:w-full sm:max-w-md lg:mx-0 lg:max-w-none">
            {/* Brand Header */}
            <div className="flex flex-col items-center lg:items-start lg:text-left">
              <Logo size={120} showText={false} className="mb-2" />
              <h2 className="text-2xl font-black text-slate-950 tracking-tight text-center lg:text-left leading-tight">
                Klinik Utama Rawat Inap <span className="text-orange-600 block mt-0.5">RAHAYU</span>
              </h2>
              <p className="mt-2 text-xs text-slate-500 font-bold text-center lg:text-left uppercase tracking-wider">
                Sistem Informasi Pelayanan Medis Terintegrasi
              </p>
            </div>
          </div>

          <div className={`mt-8 sm:mx-auto sm:w-full transition-all duration-300 ${activeTab === 'Pasien' && patientMode === 'register' ? 'sm:max-w-2xl' : 'sm:max-w-md'} lg:mx-0 lg:max-w-none`}>
            <div className="bg-white py-8 px-6 shadow-xl border border-slate-100 rounded-3xl sm:px-10">
              
              {/* Tab Selector */}
              <div className="flex bg-slate-100 p-1.5 rounded-xl mb-6">
                <button
                  onClick={() => {
                    setActiveTab('Pasien');
                    setPatientError('');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'Pasien'
                      ? 'bg-white text-orange-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <User size={14} />
                  Masuk Sebagai Pasien
                </button>
                <button
                  onClick={() => {
                    setActiveTab('Staff');
                    setStaffError('');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'Staff'
                      ? 'bg-white text-orange-600 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Key size={14} />
                  Masuk Sebagai Pegawai / Staff
                </button>
              </div>

          {/* PORTAL PASIEN VIEW */}
          {activeTab === 'Pasien' && (
            <div className="space-y-6">
              <div className="text-center mb-2">
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
                  {patientMode === 'login' ? 'Masuk ke Portal Pasien' : 'Formulir Pendaftaran Lengkap'}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {patientMode === 'login' 
                    ? 'Gunakan NIK Anda untuk melihat status perawatan & pembayaran'
                    : 'Lengkapi rekam medis identitas diri dan kontak darurat pasien'}
                </p>
              </div>

              {patientError && (
                <div className="p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium flex items-start gap-2">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                  <span>{patientError}</span>
                </div>
              )}

              <form onSubmit={handlePatientSubmit} className="space-y-6">
                
                {/* 1. NIK Input (Required for both Login and Register) */}
                <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100/80 space-y-4">
                  <div>
                    <label htmlFor="patient-nik" className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nomor NIK KTP (16 Digit) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="patient-nik"
                      maxLength={16}
                      required
                      value={nik}
                      onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                      placeholder="Contoh: 3174xxxxxxxxxxxx"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm text-slate-900 font-medium"
                    />
                  </div>

                  {patientMode === 'login' && (
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label htmlFor="patient-login-sandi" className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                          Kata Sandi Akun <span className="text-rose-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setResetError('');
                            setResetSuccess('');
                            setResetNik(nik);
                            setShowResetModal(true);
                          }}
                          className="text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer hover:underline focus:outline-none"
                        >
                          Lupa Kata Sandi?
                        </button>
                      </div>
                      <input
                        type="password"
                        id="patient-login-sandi"
                        required
                        value={patientSandi}
                        onChange={(e) => setPatientSandi(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm text-slate-900 font-medium font-mono"
                      />
                    </div>
                  )}

                  <span className="text-[10px] text-slate-400 mt-1.5 block leading-relaxed">
                    {patientMode === 'login' 
                      ? '🔐 Keamanan Akun: Masukkan 16 digit NIK KTP dan Kata Sandi Akun untuk memverifikasi identitas Anda secara aman.' 
                      : 'NIK akan otomatis dicatat sebagai ID unik rekam medis Anda'}
                  </span>
                </div>

                {/* Patient Register Fields */}
                {patientMode === 'register' && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* SECTION A: IDENTITAS PASIEN */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-extrabold text-orange-600 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-1">
                        <User size={13} /> Bagian A: Identitas Diri
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Nama Lengkap */}
                        <div className="md:col-span-2">
                          <label htmlFor="patient-nama" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Nama Lengkap Pasien <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="patient-nama"
                            required
                            value={nama}
                            onChange={(e) => setNama(e.target.value)}
                            placeholder="Contoh: Budi Santoso"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>

                        {/* Kata Sandi Akun */}
                        <div className="md:col-span-2">
                          <label htmlFor="patient-sandi" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Kata Sandi Akun Pasien (Untuk Login Mandiri) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="password"
                            id="patient-sandi"
                            required
                            value={patientSandi}
                            onChange={(e) => setPatientSandi(e.target.value)}
                            placeholder="Masukkan minimal 4 karakter kata sandi baru"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 font-mono"
                          />
                        </div>

                        {/* Tanggal Lahir */}
                        <div>
                          <label htmlFor="patient-lahir" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Tanggal Lahir <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="date"
                            id="patient-lahir"
                            required
                            value={tanggalLahir}
                            onChange={(e) => setTanggalLahir(e.target.value)}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>

                        {/* Jenis Kelamin */}
                        <div>
                          <label htmlFor="patient-gender" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Jenis Kelamin <span className="text-rose-500">*</span>
                          </label>
                          <select
                            id="patient-gender"
                            value={jenisKelamin}
                            onChange={(e) => setJenisKelamin(e.target.value as any)}
                            required
                            className="w-full px-4 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 cursor-pointer"
                          >
                            <option value="Laki-laki">Laki-laki</option>
                            <option value="Perempuan">Perempuan</option>
                          </select>
                        </div>

                        {/* Golongan Darah */}
                        <div className="md:col-span-2">
                          <label htmlFor="patient-goldar" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Golongan Darah
                          </label>
                          <select
                            id="patient-goldar"
                            value={golonganDarah}
                            onChange={(e) => setGolonganDarah(e.target.value as any)}
                            className="w-full px-4 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 cursor-pointer"
                          >
                            <option value="Tidak Tahu">Tidak Tahu</option>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="AB">AB</option>
                            <option value="O">O</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* SECTION B: KONTAK & ALAMAT */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-extrabold text-orange-600 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-1">
                        <MapPin size={13} /> Bagian B: Kontak & Alamat
                      </h4>

                      <div className="space-y-4">
                        {/* No Telepon */}
                        <div>
                          <label htmlFor="patient-telp" className="block text-xs font-bold text-slate-600 mb-1.5">
                            No. Telepon Aktif (HP/WA) <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            id="patient-telp"
                            required
                            value={noTelepon}
                            onChange={(e) => setNoTelepon(e.target.value)}
                            placeholder="Contoh: 0812-xxxx-xxxx"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>

                        {/* Alamat Lengkap */}
                        <div>
                          <label htmlFor="patient-alamat" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Alamat Lengkap Sesuai KTP <span className="text-rose-500">*</span>
                          </label>
                          <textarea
                            id="patient-alamat"
                            rows={2}
                            required
                            value={alamat}
                            onChange={(e) => setAlamat(e.target.value)}
                            placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kota..."
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION C: TUJUAN DAN PENJAMIN */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-extrabold text-orange-600 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-1">
                        <CreditCard size={13} /> Bagian C: Layanan & Pembayaran
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Poli / Layanan */}
                        <div>
                          <label htmlFor="patient-poli" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Pilih Poli Tujuan <span className="text-rose-500">*</span>
                          </label>
                          <select
                            id="patient-poli"
                            value={selectedPoli}
                            onChange={(e) => setSelectedPoli(e.target.value)}
                            className="w-full px-4 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 cursor-pointer"
                          >
                            <option value="Poli Umum">Poli Umum — Rp 50.000</option>
                            <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam — Rp 80.000</option>
                            <option value="Poli Paru">Poli Paru — Rp 80.000</option>
                            <option value="Poli Anak">Poli Anak — Rp 75.000</option>
                            <option value="Poli Kandungan">Poli Kandungan — Rp 90.000</option>
                          </select>
                        </div>

                        {/* Jenis Penjamin */}
                        <div>
                          <label htmlFor="patient-penjamin" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Penjamin / Pembayaran <span className="text-rose-500">*</span>
                          </label>
                          <select
                            id="patient-penjamin"
                            value={jenisPenjamin}
                            onChange={(e) => setJenisPenjamin(e.target.value as any)}
                            className="w-full px-4 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 cursor-pointer"
                          >
                            <option value="Umum / Mandiri">Umum / Mandiri</option>
                            <option value="BPJS Kesehatan">BPJS Kesehatan</option>
                            <option value="Asuransi Swasta">Asuransi Swasta</option>
                          </select>
                        </div>

                        {/* Keluhan */}
                        <div className="md:col-span-2">
                          <label htmlFor="patient-keluhan" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Keluhan Utama <span className="text-rose-500">*</span>
                          </label>
                          <textarea
                            id="patient-keluhan"
                            rows={3}
                            required
                            value={keluhan}
                            onChange={(e) => setKeluhan(e.target.value)}
                            placeholder="Tulis keluhan utama yang Anda rasakan secara detail..."
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION D: KONTAK DARURAT */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                      <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-200 pb-1">
                        <PhoneCall size={13} className="text-slate-500" /> Bagian D: Kontak Darurat
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Nama Kontak Darurat */}
                        <div>
                          <label htmlFor="patient-emg-nama" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Nama Penanggung Jawab
                          </label>
                          <input
                            type="text"
                            id="patient-emg-nama"
                            value={kontakDaruratNama}
                            onChange={(e) => setKontakDaruratNama(e.target.value)}
                            placeholder="Contoh: Ibu Ani Rahayu"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>

                        {/* Hubungan */}
                        <div>
                          <label htmlFor="patient-emg-hub" className="block text-xs font-bold text-slate-600 mb-1.5">
                            Hubungan Keluarga
                          </label>
                          <input
                            type="text"
                            id="patient-emg-hub"
                            value={kontakDaruratHubungan}
                            onChange={(e) => setKontakDaruratHubungan(e.target.value)}
                            placeholder="Contoh: Istri / Orang Tua"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>

                        {/* Telepon */}
                        <div className="md:col-span-2">
                          <label htmlFor="patient-emg-telp" className="block text-xs font-bold text-slate-600 mb-1.5">
                            No. Telepon Penanggung Jawab
                          </label>
                          <input
                            type="tel"
                            id="patient-emg-telp"
                            value={kontakDaruratTelepon}
                            onChange={(e) => setKontakDaruratTelepon(e.target.value)}
                            placeholder="Contoh: 0812-xxxx-xxxx"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900"
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-2xl shadow-lg shadow-orange-500/10 transition-all cursor-pointer text-sm flex items-center justify-center gap-2"
                >
                  <ClipboardCheck size={16} />
                  {patientMode === 'login' ? 'Masuk Portal Pasien' : 'Selesaikan Registrasi & Masuk'}
                </button>
              </form>

              {/* Toggle Login vs Register */}
              <div className="pt-4 border-t border-slate-100 text-center">
                {patientMode === 'login' ? (
                  <p className="text-xs text-slate-500">
                    Belum pernah terdaftar di rumah sakit kami?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setPatientMode('register');
                        setPatientError('');
                      }}
                      className="text-orange-600 hover:text-orange-800 font-extrabold underline cursor-pointer"
                    >
                      Daftar Pasien Baru
                    </button>
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Sudah memiliki NIK terdaftar di sistem?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setPatientMode('login');
                        setPatientError('');
                      }}
                      className="text-orange-600 hover:text-orange-800 font-extrabold underline cursor-pointer"
                    >
                      Masuk dengan NIK
                    </button>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* PORTAL STAFF / ADMIN VIEW */}
          {activeTab === 'Staff' && (
            <div className="space-y-6">
              <div className="text-center mb-2">
                <h3 className="text-sm font-bold text-slate-800">Akses Staff Rumah Sakit</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Masuk sebagai Dokter, Perawat, atau Staff Billing Kasir
                </p>
              </div>

              {staffError && (
                <div className="p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl font-medium flex items-start gap-2">
                  <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                  <span>{staffError}</span>
                </div>
              )}

              <form onSubmit={handleStaffSubmit} className="space-y-4">
                {/* Username */}
                <div>
                  <label htmlFor="staff-user" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    id="staff-user"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm text-slate-900 font-mono"
                  />
                </div>

                {/* Division Selection */}
                <div>
                  <label htmlFor="staff-division" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Divisi / Poli Tugas
                  </label>
                  <select
                    id="staff-division"
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm text-slate-900 cursor-pointer font-semibold text-slate-800"
                  >
                    <option value="Semua Divisi">Semua Divisi (Super Admin)</option>
                    <option value="Admin Pendaftaran">Admin Pendaftaran / Registrasi</option>
                    <option value="Poli Umum">Poli Umum</option>
                    <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam</option>
                    <option value="Poli Paru">Poli Paru</option>
                    <option value="Poli Anak">Poli Anak</option>
                    <option value="Poli Kandungan">Poli Kandungan</option>
                    <option value="IGD (Instalasi Gawat Darurat)">IGD (Gawat Darurat)</option>
                    <option value="Rawat Inap VIP / Kelas 1-3">Rawat Inap & Bed Manager</option>
                    <option value="Kasir & Billing">Kasir & Billing Pembayaran</option>
                    <option value="Farmasi">Farmasi / Apotek</option>
                    <option value="Keamanan / Security">Keamanan / Security</option>
                    <option value="Lain-lain / Penunjang Umum">Lain-lain / Penunjang Umum</option>
                  </select>
                </div>

                {/* PIN */}
                <div>
                  <label htmlFor="staff-pin" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5 flex justify-between">
                    <span>PIN Akses (Simulasi)</span>
                    <span className="text-[10px] text-slate-400 font-normal">PIN default: 1234</span>
                  </label>
                  <input
                    type="password"
                    id="staff-pin"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Ketik 1234 atau kosongkan"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm text-slate-900 tracking-widest font-bold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer text-sm flex items-center justify-center gap-2"
                >
                  <UserCheck size={16} />
                  Masuk Sebagai Staff
                </button>
              </form>

              {/* Stateful Accounts Quick Autofill Directory */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Daftar Akun Staff Aktif ({accounts?.length || 0})
                </p>
                <div className="grid grid-cols-1 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {accounts?.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setUsername(acc.username);
                        setDivision(acc.division);
                        setPin(acc.pin);
                      }}
                      className="text-left p-2 bg-slate-50 hover:bg-orange-50 border border-slate-100 hover:border-orange-100 rounded-xl transition-all cursor-pointer flex items-center justify-between text-[11px]"
                    >
                      <div>
                        <span className="font-extrabold text-slate-800 block">{acc.namaStaff}</span>
                        <span className="text-[10px] text-slate-500 font-mono">ID: {acc.id} • Username: @{acc.username}</span>
                      </div>
                      <span className="text-[9px] px-1.5 py-0.5 bg-slate-200/80 rounded font-bold text-slate-700">
                        {acc.division === 'Semua Divisi' ? 'Super Admin' : acc.division.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-[9px] text-slate-400 italic text-center">
                  *Klik salah satu akun di atas untuk mengisi otomatis formulir login.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Demo Quick Info Box */}
        <div className="mt-5 text-center text-xs text-slate-400 space-y-1">
          <p>Sistem Informasi Klinik Utama Rawat Inap Rahayu — Terintegrasi dengan Browser localStorage</p>
          <p>Portal staff dan portal pasien berjalan tersinkronisasi dalam waktu nyata.</p>
        </div>
      </div>
    </div>

      {/* KOLOM KANAN: PETA INTERAKTIF GOOGLE MAPS & INFO KLINIK & STATUS SERVER */}
      <div className={`space-y-6 w-full lg:col-span-5 xl:col-span-4 ${activeTab === 'Pasien' && patientMode === 'register' ? 'lg:col-span-4 xl:col-span-4' : 'lg:col-span-6 xl:col-span-5'}`}>
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xl space-y-6">
          
          {/* Header Lokasi */}
          <div>
            <span className="bg-orange-50 text-orange-600 font-extrabold text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full border border-orange-100 inline-block mb-2">
              LOKASI & KONTAK RESMI
            </span>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="text-orange-600" size={16} /> Peta Lokasi Google Maps
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Terhubung langsung dengan Google Maps untuk navigasi rute ke Klinik Rahayu.
            </p>
          </div>

          {/* Google Maps Embed Iframe */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/60 shadow-inner relative group bg-slate-50">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.178822003889!2d106.87038891167733!3d-6.370932293593026!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69ec56965be27d%3A0x8673a3df54f15a6b!2sKlinik%20Pratama%20Rawat%20Inap%20Rahayu!5e0!3m2!1sid!2sid!4v1700000000000!5m2!1sid!2sid" 
              width="100%" 
              height="250" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer"
              title="Peta Lokasi Klinik Utama Rawat Inap Rahayu"
              className="w-full grayscale hover:grayscale-0 transition-all duration-500 rounded-2xl"
            ></iframe>
            <div className="absolute bottom-3 right-3">
              <a 
                href="https://maps.google.com/?q=Klinik+Pratama+Rawat+Inap+Rahayu" 
                target="_blank" 
                rel="noopener noreferrer"
                className="bg-slate-900 hover:bg-orange-600 text-white text-[10px] font-extrabold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-lg transition-all duration-300 cursor-pointer"
              >
                <MapPin size={12} />
                Buka di Google Maps
              </a>
            </div>
          </div>

          {/* Detail Informasi Klinik */}
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Alamat Klinik</span>
              <p className="font-semibold text-slate-800 leading-relaxed">
                Jl. Raya Bogor No.KM 30, Mekarsari, Kec. Cimanggis, Kota Depok, Jawa Barat 16452
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Jam Operasional</span>
                <p className="font-black text-orange-600">24 JAM NON-STOP</p>
                <p className="text-[10px] text-slate-400 mt-0.5">IGD & Rawat Inap VIP</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Telepon Medis</span>
                <p className="font-extrabold text-slate-800 flex items-center gap-1">
                  <Phone size={11} className="text-orange-500 shrink-0" /> (021) 871-2345
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Layanan ambulance 24 jam</p>
              </div>
            </div>



          </div>
        </div>
      </div>

    </div>

    {/* Public Doctor Schedule Slider */}
    <div className="max-w-4xl mx-auto w-full mt-12 px-2 pb-6">
      <DoctorSchedule />
    </div>

    {/* Simulated SMS/WhatsApp push notification toast */}
    {simulatedIncomingNotification && (
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[150] w-full max-w-md px-4 animate-in fade-in slide-in-from-top-4 duration-300">
        <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-2xl flex items-start gap-3.5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-orange-500"></div>
          <div className="p-2 bg-orange-500/10 text-orange-400 rounded-xl">
            {otpMethod === 'WhatsApp' ? <MessageCircle size={20} /> : <MessageSquare size={20} />}
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-widest">Simulasi Pesan Masuk ({otpMethod})</span>
              <span className="text-[10px] text-slate-500 font-mono">Baru saja</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-semibold">
              {simulatedIncomingNotification}
            </p>
            <div className="pt-1 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const match = simulatedIncomingNotification.match(/adalah (\d{4})/);
                  if (match && match[1]) {
                    setEnteredOtp(match[1]);
                  }
                }}
                className="px-2 py-1 bg-white/10 hover:bg-white/15 text-[10px] font-black tracking-wide uppercase rounded text-white cursor-pointer active:scale-95 transition-all"
              >
                Salin OTP Otomatis
              </button>
            </div>
          </div>
          <button
            onClick={() => setSimulatedIncomingNotification(null)}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-white/5 transition-all"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    )}

    {/* Modal Lupa / Reset Kata Sandi Pasien */}
    {showResetModal && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
        <div className="bg-white border border-slate-100 rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 space-y-6">
          <button
            type="button"
            onClick={() => {
              setShowResetModal(false);
              setResetNik('');
              setGeneratedOtp('');
              setEnteredOtp('');
              setNewSandi('');
              setOtpSent(false);
              setResetSuccess('');
              setResetError('');
            }}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
              <Lock size={22} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 leading-tight">Reset Sandi Akun Pasien</h3>
              <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Verifikasi OTP Aman</p>
            </div>
          </div>

          {resetError && (
            <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-xl font-medium flex items-start gap-2">
              <ShieldAlert size={16} className="shrink-0 mt-0.5" />
              <span>{resetError}</span>
            </div>
          )}

          {resetSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl font-medium flex items-start gap-2">
              <CheckCircle size={16} className="shrink-0 mt-0.5 text-emerald-600" />
              <span>{resetSuccess}</span>
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                Silakan masukkan Nomor NIK KTP Anda yang terdaftar. Kami akan mengirimkan kode verifikasi OTP demi memvalidasi kepemilikan akun medis Anda secara aman.
              </p>

              <div>
                <label htmlFor="reset-nik" className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Nomor NIK KTP (16 Digit) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="reset-nik"
                  maxLength={16}
                  required
                  value={resetNik}
                  onChange={(e) => setResetNik(e.target.value.replace(/\D/g, ''))}
                  placeholder="Masukkan NIK 16 digit"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
                  Metode Pengiriman OTP
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOtpMethod('WhatsApp')}
                    className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      otpMethod === 'WhatsApp'
                        ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800'
                        : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <MessageCircle size={18} className={otpMethod === 'WhatsApp' ? 'text-emerald-600 animate-pulse' : 'text-slate-400'} />
                    <span>WhatsApp OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOtpMethod('SMS')}
                    className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      otpMethod === 'SMS'
                        ? 'border-orange-600 bg-orange-50/50 text-orange-800'
                        : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <MessageSquare size={18} className={otpMethod === 'SMS' ? 'text-orange-600 animate-pulse' : 'text-slate-400'} />
                    <span>SMS / Pesan</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 active:scale-95"
              >
                <RefreshCw size={14} className="animate-spin-slow" />
                Kirim Kode Verifikasi OTP
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtpAndReset} className="space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                Masukkan 4 digit kode verifikasi OTP yang telah kami kirimkan ke nomor Anda untuk membuat kata sandi baru.
              </p>

              <div>
                <label htmlFor="reset-otp" className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Kode Verifikasi OTP (4-Digit) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="reset-otp"
                  maxLength={4}
                  required
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Contoh: 1234"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm font-black text-slate-900 text-center tracking-[1em] focus:tracking-[1em] font-mono"
                />
              </div>

              <div>
                <label htmlFor="reset-new-sandi" className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                  Kata Sandi Baru Akun <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  id="reset-new-sandi"
                  required
                  value={newSandi}
                  onChange={(e) => setNewSandi(e.target.value)}
                  placeholder="Minimal 4 karakter"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-sm text-slate-900 font-mono"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setResetSuccess('');
                  }}
                  className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl font-bold text-slate-600 text-xs transition-all cursor-pointer active:scale-95"
                >
                  Kirim Ulang OTP
                </button>
                <button
                  type="submit"
                  className="flex-2 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <CheckCircle size={14} />
                  Simpan Sandi Baru
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    )}
  </div>
  );
}
