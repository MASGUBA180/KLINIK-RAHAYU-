import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pasien, Session, AdminAccount, SecurityAuditLog } from './types';
import { encryptData, decryptData, maskNIK, maskPhone } from './utils/security';
import SecurityDashboard from './components/SecurityDashboard';
import StatsGrid from './components/StatsGrid';
import RegistrationForm from './components/RegistrationForm';
import PatientTable from './components/PatientTable';
import DiagnosisModal from './components/DiagnosisModal';
import CheckoutModal from './components/CheckoutModal';
import LoginScreen from './components/LoginScreen';
import PatientPortal from './components/PatientPortal';
import RoomDashboard from './components/RoomDashboard';
import DoctorSchedule from './components/DoctorSchedule';
import AccountManager from './components/AccountManager';
import QueueDashboard from './components/QueueDashboard';
import IntakeChart from './components/IntakeChart';
import PatientIdCardModal from './components/PatientIdCardModal';
import QrScannerCheckInModal from './components/QrScannerCheckInModal';
import MonthlyReports from './components/MonthlyReports';
import { 
  HeartPulse, 
  Calendar, 
  ShieldCheck, 
  UserCheck, 
  LogOut, 
  Stethoscope, 
  CreditCard, 
  Bed, 
  CheckSquare, 
  Activity, 
  FileText, 
  PlusCircle,
  Users,
  Key,
  RefreshCw,
  UserPlus,
  Edit,
  Trash2,
  Clock,
  Shield,
  Wrench,
  Volume2,
  Home,
  Settings,
  Globe,
  Scan,
  QrCode,
  BarChart3
} from 'lucide-react';
import Logo from './components/Logo';
import StaffAttendanceLeaveDashboard from './components/StaffAttendanceLeaveDashboard';
import PharmacyDashboard from './components/PharmacyDashboard';
import { translations } from './translations';


export default function App() {
  // Inisialisasi State Sesi Login
  const [session, setSession] = useState<Session | null>(() => {
    try {
      const saved = localStorage.getItem('hms_session');
      if (!saved) return null;
      return decryptData<Session>(saved);
    } catch {
      return null;
    }
  });

  // Inisialisasi State dari LocalStorage (Terdekripsi Aman)
  const [patients, setPatients] = useState<Pasien[]>(() => {
    try {
      const saved = localStorage.getItem('hospital_db');
      if (!saved) return [];
      return decryptData<Pasien[]>(saved) || [];
    } catch (e) {
      console.error('Gagal memuat database dari localStorage:', e);
      return [];
    }
  });

  // State untuk kontrol Modal Diagnosa
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [selectedDiagnosisPatient, setSelectedDiagnosisPatient] = useState<Pasien | null>(null);

  // State untuk kontrol Modal Checkout Kasir
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedCheckoutPatient, setSelectedCheckoutPatient] = useState<Pasien | null>(null);

  // State untuk kontrol QR Scanner & Kartu Pasien Digital
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [scannerPreselectedPatient, setScannerPreselectedPatient] = useState<Pasien | null>(null);
  const [selectedPatientForIdCard, setSelectedPatientForIdCard] = useState<Pasien | null>(null);

  // State menu navigasi dashboard admin (Ditambahkan Tab Keamanan, Audit Log, dan Laporan Bulanan)
  const [adminTab, setAdminTab] = useState<'Semua' | 'Registrasi' | 'Monitor' | 'Kamar' | 'Dokter' | 'Akun' | 'Absensi' | 'Antrian' | 'Farmasi' | 'Keamanan' | 'Laporan'>('Semua');

  // Inisialisasi State Daftar Akun Admin / Staff dari LocalStorage (Terdekripsi Aman)
  const [accounts, setAccounts] = useState<AdminAccount[]>(() => {
    const defaultAccounts: AdminAccount[] = [
      { id: 'ADM-001', username: 'admin', pin: '1234', namaStaff: 'Super Admin Rahayu', division: 'Semua Divisi', roleInDivision: 'Karu' },
      { id: 'ADM-002', username: 'dr_budi', pin: '1234', namaStaff: 'dr. Budi, Sp.PD', division: 'Poli Penyakit Dalam (Diabetes, dll.)', roleInDivision: 'Karu' },
      { id: 'ADM-003', username: 'perawat_siti', pin: '1234', namaStaff: 'Siti Rahma, S.Kep', division: 'Admin Pendaftaran', roleInDivision: 'Anggota' },
      { id: 'ADM-004', username: 'kasir_andi', pin: '1234', namaStaff: 'Andi Wijaya, S.E', division: 'Kasir & Billing', roleInDivision: 'Anggota' },
      { id: 'ADM-005', username: 'security_agus', pin: '1234', namaStaff: 'Agus Santoso', division: 'Keamanan / Security', roleInDivision: 'Karu' },
      { id: 'ADM-006', username: 'staff_eko', pin: '1234', namaStaff: 'Eko Prasetyo', division: 'Lain-lain / Penunjang Umum', roleInDivision: 'Anggota' },
      { id: 'ADM-007', username: 'dr_eka', pin: '1234', namaStaff: 'dr. Eka Putra', division: 'IGD (Instalasi Gawat Darurat)', roleInDivision: 'Anggota' },
      { id: 'ADM-008', username: 'dr_hendry', pin: '1234', namaStaff: 'dr. Hendry Wijaya', division: 'Rawat Inap VIP / Kelas 1-3', roleInDivision: 'Anggota' },
      { id: 'ADM-009', username: 'perawat_dian', pin: '1234', namaStaff: 'Dian Lestari, A.Md.Kep', division: 'IGD (Instalasi Gawat Darurat)', roleInDivision: 'Anggota' },
      { id: 'ADM-010', username: 'perawat_bambang', pin: '1234', namaStaff: 'Bambang Susilo, S.Kep., Ns', division: 'Rawat Inap VIP / Kelas 1-3', roleInDivision: 'Anggota' }
    ];

    try {
      const saved = localStorage.getItem('admin_accounts');
      if (saved) {
        const parsed = decryptData<AdminAccount[]>(saved);
        if (parsed && parsed.length >= defaultAccounts.length) {
          return parsed.map((acc: any) => ({
            ...acc,
            roleInDivision: acc.roleInDivision || (acc.username === 'admin' || acc.username === 'dr_budi' ? 'Karu' : 'Anggota')
          }));
        }
      }
    } catch (e) {
      console.error('Gagal memuat akun admin dari localStorage:', e);
    }
    return defaultAccounts;
  });

  // State untuk tanggal/jam real-time
  const [currentTime, setCurrentTime] = useState('');

  // State untuk pengaturan bahasa dan konfigurasi lainnya
  const [currentLang, setCurrentLang] = useState<'id' | 'en'>(() => {
    try {
      const saved = localStorage.getItem('hms_lang');
      return (saved === 'en' || saved === 'id') ? saved : 'id';
    } catch {
      return 'id';
    }
  });

  // State untuk status terbukanya modal pengaturan
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // State pengaturan tambahan (warna tema, volume, dll)
  const [themeColor, setThemeColor] = useState<string>(() => {
    try {
      return localStorage.getItem('hms_theme_color') || 'orange';
    } catch {
      return 'orange';
    }
  });

  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('hms_auto_refresh');
      return saved ? parseInt(saved, 10) : 0; // 0 means disabled
    } catch {
      return 0;
    }
  });

  const t = translations[currentLang];

  const getThemeBgClass = () => {
    if (themeColor === 'emerald') return 'bg-emerald-600 shadow-md shadow-emerald-600/10 text-white border-emerald-600';
    if (themeColor === 'indigo') return 'bg-indigo-600 shadow-md shadow-indigo-600/10 text-white border-indigo-600';
    if (themeColor === 'teal') return 'bg-teal-600 shadow-md shadow-teal-600/10 text-white border-teal-600';
    return 'bg-orange-600 shadow-md shadow-orange-600/10 text-white border-orange-600';
  };

  const getThemeBorderClass = () => {
    if (themeColor === 'emerald') return 'border-emerald-500';
    if (themeColor === 'indigo') return 'border-indigo-500';
    if (themeColor === 'teal') return 'border-teal-500';
    return 'border-orange-500';
  };

  const getThemeTextClass = () => {
    if (themeColor === 'emerald') return 'text-emerald-600';
    if (themeColor === 'indigo') return 'text-indigo-600';
    if (themeColor === 'teal') return 'text-teal-600';
    return 'text-orange-600';
  };



  // State untuk Audit Log Keamanan
  const [securityLogs, setSecurityLogs] = useState<SecurityAuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('hms_security_logs');
      return saved ? decryptData<SecurityAuditLog[]>(saved) || [] : [];
    } catch {
      return [];
    }
  });

  // Sinkronisasi data log audit keamanan harian ke LocalStorage (Terenkripsi Aman)
  useEffect(() => {
    localStorage.setItem('hms_security_logs', encryptData(securityLogs));
  }, [securityLogs]);

  // Fungsi Helper Penambahan Log Audit Keamanan Terintegrasi
  const addAuditLog = (actor: string, action: string, status: 'SUKSES' | 'GAGAL' | 'SENSITIF', details: string) => {
    const newLog: SecurityAuditLog = {
      id: `SEC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }) + ' ' + new Date().toLocaleTimeString('id-ID'),
      actor,
      action,
      ip: '44.183.251.61', // Terintegrasi dengan IP server kita
      status,
      details,
    };
    setSecurityLogs((prev) => [newLog, ...prev].slice(0, 500)); // Simpan maks 500 log audit
  };

  // State untuk kontrol refresh dashboard & info sinkronisasi
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>(() => {
    const now = new Date();
    return now.toLocaleTimeString('id-ID') + ' WIB';
  });

  const handleRefreshDashboard = () => {
    setIsRefreshing(true);
    
    // Simulasikan delay memuat ulang dari LocalStorage dengan animasi
    setTimeout(() => {
      try {
        const savedDb = localStorage.getItem('hospital_db');
        if (savedDb) {
          setPatients(decryptData<Pasien[]>(savedDb) || []);
        }
        const savedAccounts = localStorage.getItem('admin_accounts');
        if (savedAccounts) {
          setAccounts(decryptData<AdminAccount[]>(savedAccounts) || []);
        }
        addAuditLog(
          session?.role === 'Staff' ? session.nama || 'Staff' : `Pasien: ${session?.nama}`,
          'REFRESH_DASHBOARD',
          'SUKSES',
          'Sinkronisasi ulang dasbor lokal dengan database terenkripsi berhasil dilakukan.'
        );
      } catch (e) {
        console.error('Gagal memuat ulang database:', e);
      }
      
      const now = new Date();
      setLastRefreshed(now.toLocaleTimeString('id-ID') + ' WIB');
      setIsRefreshing(false);
    }, 600);
  };

  // Sinkronisasi data ke LocalStorage setiap kali ada perubahan data pasien (Terenkripsi Aman)
  useEffect(() => {
    localStorage.setItem('hospital_db', encryptData(patients));
  }, [patients]);

  // Sinkronisasi data akun ke localStorage (Terenkripsi Aman)
  useEffect(() => {
    localStorage.setItem('admin_accounts', encryptData(accounts));
  }, [accounts]);

  // Sinkronisasi Sesi Login ke LocalStorage (Terenkripsi Aman)
  useEffect(() => {
    if (session) {
      localStorage.setItem('hms_session', encryptData(session));
    } else {
      localStorage.removeItem('hms_session');
    }
  }, [session]);

  // Sync Language & Theme
  useEffect(() => {
    localStorage.setItem('hms_lang', currentLang);
  }, [currentLang]);

  useEffect(() => {
    localStorage.setItem('hms_theme_color', themeColor);
  }, [themeColor]);

  useEffect(() => {
    localStorage.setItem('hms_auto_refresh', autoRefreshInterval.toString());
  }, [autoRefreshInterval]);

  // Real-time auto-refresh interval effect
  useEffect(() => {
    if (autoRefreshInterval <= 0) return;
    const interval = setInterval(() => {
      handleRefreshDashboard();
    }, autoRefreshInterval * 1000);
    return () => clearInterval(interval);
  }, [autoRefreshInterval]);

  // Automatic Inactivity Timeout (Auto-logout otomatis setelah 10 menit tidak aktif)
  useEffect(() => {
    if (!session) return;
    
    let timeoutId: any;
    
    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        // Trigger auto logout
        addAuditLog(
          session.role === 'Staff' ? session.nama || 'Staff' : `Pasien: ${session.nama}`,
          'AUTO_LOGOUT_TIMEOUT',
          'SENSITIF',
          'Sesi dibatalkan otomatis oleh sistem keamanan karena tidak ada aktivitas harian selama 10 menit.'
        );
        handleLogout();
        alert('Sesi login Anda telah berakhir otomatis demi menjaga keamanan rekam medis karena tidak ada aktivitas selama 10 menit.');
      }, 600000); // 10 menit
    };

    // Dengarkan aktivitas interaksi pengguna
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('mousedown', resetTimer);
    window.addEventListener('keypress', resetTimer);
    window.addEventListener('scroll', resetTimer);
    window.addEventListener('touchstart', resetTimer);

    // Jalankan timer awal
    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('mousedown', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      window.removeEventListener('scroll', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [session]);


  const handleLoginStaff = (division: string, namaStaff?: string, staffId?: string, roleInDivision?: 'Karu' | 'Anggota') => {
    const actorName = namaStaff || 'Staff Medis';
    setSession({ 
      role: 'Staff', 
      division, 
      nama: actorName, 
      staffId: staffId || 'ADM-001', 
      roleInDivision: roleInDivision || 'Karu' 
    });
    addAuditLog(
      actorName,
      'LOGIN_STAFF',
      'SUKSES',
      `Login berhasil ke divisi "${division}" (${roleInDivision || 'Karu'}).`
    );
  };

  // CRUD Handlers for Staff Accounts
  const handleAddAccount = (newAcc: AdminAccount): boolean | string => {
    if (accounts.some(acc => acc.id.toUpperCase() === newAcc.id.toUpperCase())) {
      addAuditLog(
        session?.nama || 'System',
        'ADD_ACCOUNT_FAILED',
        'GAGAL',
        `Gagal membuat akun: ID "${newAcc.id}" sudah terdaftar.`
      );
      return `ID Admin "${newAcc.id}" sudah digunakan oleh staff lain.`;
    }
    if (accounts.some(acc => acc.username.toLowerCase() === newAcc.username.toLowerCase())) {
      addAuditLog(
        session?.nama || 'System',
        'ADD_ACCOUNT_FAILED',
        'GAGAL',
        `Gagal membuat akun: Username "@${newAcc.username}" sudah terdaftar.`
      );
      return `Username "@${newAcc.username}" sudah digunakan oleh staff lain.`;
    }
    setAccounts((prev) => [...prev, newAcc]);
    addAuditLog(
      session?.nama || 'System',
      'ADD_ACCOUNT_SUCCESS',
      'SENSITIF',
      `Berhasil menambahkan akun staff baru: ${newAcc.namaStaff} (${newAcc.division}).`
    );
    return true;
  };

  const handleUpdateAccount = (oldId: string, updatedAcc: AdminAccount): boolean | string => {
    if (oldId !== updatedAcc.id && accounts.some(acc => acc.id.toUpperCase() === updatedAcc.id.toUpperCase())) {
      return `ID Admin "${updatedAcc.id}" sudah digunakan oleh staff lain.`;
    }
    const originalAcc = accounts.find(acc => acc.id === oldId);
    if (originalAcc && originalAcc.username !== updatedAcc.username && accounts.some(acc => acc.username.toLowerCase() === updatedAcc.username.toLowerCase())) {
      return `Username "@${updatedAcc.username}" sudah digunakan oleh staff lain.`;
    }

    setAccounts((prev) =>
      prev.map((acc) => (acc.id === oldId ? updatedAcc : acc))
    );

    addAuditLog(
      session?.nama || 'System',
      'UPDATE_ACCOUNT',
      'SENSITIF',
      `Mengubah kredensial/data akun staff: ${updatedAcc.namaStaff} (${updatedAcc.division}).`
    );

    // Keep logged-in session in sync
    if (session?.role === 'Staff' && originalAcc && session.nama === originalAcc.namaStaff) {
      setSession({
        ...session,
        division: updatedAcc.division,
        nama: updatedAcc.namaStaff
      });
    }

    return true;
  };

  const handleDeleteAccount = (id: string) => {
    const accToDelete = accounts.find(a => a.id === id);
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
    addAuditLog(
      session?.nama || 'System',
      'DELETE_ACCOUNT',
      'SENSITIF',
      `Menghapus akun staff: ${accToDelete?.namaStaff || id} (${accToDelete?.division || 'N/A'}).`
    );
  };

  const handleLoginPatient = (nik: string, nama: string) => {
    setSession({ role: 'Pasien', nik, nama });
    addAuditLog(
      `Pasien: ${nama}`,
      'LOGIN_PATIENT',
      'SUKSES',
      `Login mandiri pasien berhasil menggunakan verifikasi NIK ganda.`
    );
  };

  const handleLogout = () => {
    if (session) {
      addAuditLog(
        session.role === 'Staff' ? session.nama : `Pasien: ${session.nama}`,
        'LOGOUT_USER',
        'SUKSES',
        'Sesi diakhiri secara manual oleh pengguna.'
      );
    }
    setSession(null);
  };

  const handleRegisterPatient = (patientData: Omit<Pasien, 'id' | 'waktuMasuk' | 'waktuKeluar' | 'status' | 'biaya' | 'diagnosa'>) => {
    handleAddPatient(patientData);
  };

  const handleResetPatientPassword = (nik: string, newSandi: string) => {
    setPatients((prev) =>
      prev.map((p) => (p.nik === nik ? { ...p, sandi: newSandi } : p))
    );
    addAuditLog(
      'System OTP Gateway',
      'RESET_PASSWORD_PASIEN',
      'SUKSES',
      `Pasien dengan NIK ${maskNIK(nik)} berhasil meriset kata sandi menggunakan verifikasi OTP.`
    );
  };

  const handleBookAppointment = (kamar: string, keluhan: string) => {
    if (session?.role === 'Pasien' && session.nik && session.nama) {
      handleAddPatient({
        nama: session.nama,
        nik: session.nik,
        kamar,
        keluhan,
      });
    }
  };

  // Update Jam Real-time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }) +
          ' — ' +
          now.toLocaleTimeString('id-ID')
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatWaktu = () => {
    const now = new Date();
    return now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }) + ' ' + now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Alur 1: Daftarkan Pasien Masuk (Create)
  const handleAddPatient = (newPatientData: Omit<Pasien, 'id' | 'waktuMasuk' | 'waktuKeluar' | 'status' | 'biaya' | 'diagnosa'>) => {
    // Otomatis tentukan prefix antrean untuk poli dan UGD
    const getPrefix = (kamar: string) => {
      if (kamar.includes('Penyakit Dalam')) return 'A';
      if (kamar.includes('Paru')) return 'B';
      if (kamar.includes('Anak')) return 'C';
      if (kamar.includes('Kandungan')) return 'D';
      if (kamar.includes('Umum')) return 'E';
      if (kamar.includes('IGD') || kamar.includes('Gawat Darurat') || kamar.toLowerCase().includes('ugd')) return 'UGD';
      return 'Q';
    };

    const prefix = getPrefix(newPatientData.kamar);
    
    // Hitung nomor urut antrean berikutnya berdasarkan database pasien
    const matchingPatients = patients.filter(
      p => p.noAntrian && p.noAntrian.startsWith(prefix + '-')
    );
    
    let nextNum = 1;
    if (matchingPatients.length > 0) {
      const numbers = matchingPatients.map(p => {
        const parts = p.noAntrian!.split('-');
        const numPart = parseInt(parts[1], 10);
        return isNaN(numPart) ? 0 : numPart;
      });
      nextNum = Math.max(...numbers) + 1;
    }
    
    const noAntrian = `${prefix}-${nextNum.toString().padStart(2, '0')}`;

    const pasienBaru: Pasien = {
      ...newPatientData,
      id: Date.now(),
      waktuMasuk: formatWaktu(),
      waktuKeluar: '-',
      status: 'Dirawat',
      biaya: 0,
      diagnosa: '-',
      noAntrian,
      statusPanggilan: 'Tunggu',
    };

    setPatients((prev) => [pasienBaru, ...prev]);
    addAuditLog(
      session?.nama || 'System Pendaftaran',
      'REGISTER_PATIENT',
      'SUKSES',
      `Berhasil mendaftarkan pasien baru: ${pasienBaru.nama} (NIK: ${maskNIK(pasienBaru.nik)}) ke Kamar/Layanan: "${pasienBaru.kamar}".`
    );
  };

  // Alur 1.1: Check-In Cepat Pasien via Scan QR Kartu
  const handleCheckInPatient = (patientId: number, targetKamar: string, keluhan: string) => {
    const getPrefix = (kamar: string) => {
      if (kamar.includes('Penyakit Dalam')) return 'A';
      if (kamar.includes('Paru')) return 'B';
      if (kamar.includes('Anak')) return 'C';
      if (kamar.includes('Kandungan')) return 'D';
      if (kamar.includes('Umum')) return 'E';
      if (kamar.includes('IGD') || kamar.includes('Gawat Darurat') || kamar.toLowerCase().includes('ugd')) return 'UGD';
      return 'Q';
    };

    const prefix = getPrefix(targetKamar);
    const matchingPatients = patients.filter(
      (p) => p.noAntrian && p.noAntrian.startsWith(prefix + '-')
    );

    let nextNum = 1;
    if (matchingPatients.length > 0) {
      const numbers = matchingPatients.map((p) => {
        const parts = p.noAntrian!.split('-');
        const numPart = parseInt(parts[1], 10);
        return isNaN(numPart) ? 0 : numPart;
      });
      nextNum = Math.max(...numbers) + 1;
    }

    const noAntrian = `${prefix}-${nextNum.toString().padStart(2, '0')}`;
    let patientName = 'Pasien';

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId) {
          patientName = p.nama;
          return {
            ...p,
            status: 'Dirawat',
            kamar: targetKamar,
            keluhan: keluhan || 'Kontrol / Kunjungan Rutin',
            noAntrian,
            statusPanggilan: 'Tunggu',
            waktuMasuk: formatWaktu(),
            waktuKeluar: '-',
            biaya: 0,
            diagnosa: '-',
          };
        }
        return p;
      })
    );

    addAuditLog(
      session?.nama || 'Petugas Check-In QR',
      'CHECK_IN_QR',
      'SUKSES',
      `Check-in cepat via QR Code untuk pasien: ${patientName} ke ${targetKamar} dengan No. Antrean: ${noAntrian}.`
    );
  };

  // Alur 2: Buka Modal Diagnosa
  const handleOpenDiagnosis = (patient: Pasien) => {
    setSelectedDiagnosisPatient(patient);
    setIsDiagnosisOpen(true);
  };

  // Alur 2.1: Simpan Diagnosa & Tambahan Tindakan/Obat (Update)
  const handleSaveDiagnosis = (
    id: number,
    diagnosa: string,
    biaya: number,
    rujukanKeluar?: Pasien['rujukanKeluar'],
    vitals?: { tensi: string; suhu: string; nadi: string; nafas: string; beratBadan: string },
    disposisiKamar?: string,
    riwayatVisite?: Pasien['riwayatVisite']
  ) => {
    let patientName = 'N/A';
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          patientName = p.nama;
          return {
            ...p,
            diagnosa,
            biaya,
            rujukanKeluar,
            tensi: vitals?.tensi,
            suhu: vitals?.suhu,
            nadi: vitals?.nadi,
            nafas: vitals?.nafas,
            beratBadan: vitals?.beratBadan,
            statusFarmasi: p.statusFarmasi || 'Menunggu',
            kamar: disposisiKamar || p.kamar,
            riwayatVisite: riwayatVisite || p.riwayatVisite,
          };
        }
        return p;
      })
    );
    addAuditLog(
      session?.nama || 'Dokter/Perawat',
      'SAVE_DIAGNOSIS',
      'SENSITIF',
      `Menyimpan catatan rekam medis & e-resep untuk pasien: ${patientName}. Diagnosa: "${diagnosa}".`
    );
  };

  // Alur 2.2: Mutasi / Pindahkan Kamar Pasien
  const handleTransferPatient = (id: number, newKamar: string) => {
    let patientName = 'N/A';
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          patientName = p.nama;
          return { ...p, kamar: newKamar };
        }
        return p;
      })
    );
    addAuditLog(
      session?.nama || 'Admin Pendaftaran',
      'TRANSFER_PATIENT',
      'SUKSES',
      `Memindahkan lokasi perawatan pasien: ${patientName} ke Kamar/Layanan: "${newKamar}".`
    );
  };

  // Alur 2.3: Pembaruan Status Pelayanan E-Resep (Farmasi)
  const handleUpdatePharmacyStatus = (id: number, status: 'Menunggu' | 'Disiapkan' | 'Selesai') => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, statusFarmasi: status } : p))
    );
  };

  // Alur 3: Buka Modal Checkout
  const handleOpenCheckout = (patient: Pasien) => {
    setSelectedCheckoutPatient(patient);
    setIsCheckoutOpen(true);
  };

  // Alur 3.1: Konfirmasi Checkout, Bayar, dan Pulangkan Pasien (Checkout & Billing)
  const handleConfirmCheckout = (id: number, lamaInap: number, totalTagihan: number, metodePembayaran: string) => {
    const formatWaktu = () => {
      const now = new Date();
      return now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }) + ' ' + now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    const formatKontrol = () => {
      const now = new Date();
      now.setMonth(now.getMonth() + 1);
      return now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    };

    let patientName = 'N/A';
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          patientName = p.nama;
          return {
            ...p,
            status: 'Keluar / Sembuh',
            waktuKeluar: formatWaktu(),
            lamaInap,
            totalTagihan,
            tanggalKontrol: formatKontrol(),
            metodePembayaran,
          };
        }
        return p;
      })
    );
    addAuditLog(
      session?.nama || 'Kasir Billing',
      'CONFIRM_CHECKOUT_BILLING',
      'SENSITIF',
      `Berhasil memproses pembayaran billing pasien: ${patientName}. Metode: ${metodePembayaran}. Total Tagihan: Rp${totalTagihan.toLocaleString('id-ID')}. Pasien dideklarasikan pulang/sembuh.`
    );
  };

  // Alur 3.2: Perbarui status panggilan antrean pasien
  const handleUpdatePatientQueueStatus = (id: number, statusPanggilan: 'Tunggu' | 'Dipanggil' | 'Selesai') => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, statusPanggilan } : p))
    );
  };

  // Alur 4: Hapus data dari rekam medis historis (Delete)
  const handleDeleteLog = (id: number) => {
    const targetPatient = patients.find(p => p.id === id);
    if (window.confirm('Apakah Anda yakin ingin menghapus data pasien ini dari log historis?')) {
      setPatients((prev) => prev.filter((p) => p.id !== id));
      addAuditLog(
        session?.nama || 'Super Admin',
        'DELETE_PATIENT_RECORD',
        'SENSITIF',
        `Menghapus rekam medis pasien secara permanen dari basis data historis: ${targetPatient?.nama} (NIK: ${targetPatient ? maskNIK(targetPatient.nik) : 'N/A'}).`
      );
    }
  };

  // Alur 4.1: Seed data simulasi 30 hari untuk laporan analitik bulanan
  const handleSeedMonthlyData = (samplePatients: Pasien[]) => {
    setPatients((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newItems = samplePatients.filter((p) => !existingIds.has(p.id));
      return [...newItems, ...prev];
    });
    addAuditLog(
      session?.nama || 'Admin Sistem',
      'GENERATE_SAMPLE_DATA',
      'SUKSES',
      'Berhasil menambahkan 30 rekam klinis historis untuk memvisualisasikan laporan bulanan.'
    );
  };

  const handleClearSecurityLogs = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus seluruh log audit keamanan? Tindakan ini tidak dapat dibatalkan.')) {
      setSecurityLogs([]);
      addAuditLog(
        session?.nama || 'Super Admin',
        'CLEAR_SECURITY_LOGS',
        'SENSITIF',
        'Seluruh catatan log audit keamanan dihapus secara permanen dari penyimpanan lokal.'
      );
    }
  };

  const handleSimulateAttack = (type: 'BRUTE_FORCE' | 'UNAUTHORIZED_ACCESS' | 'SENSITIF_READ') => {
    if (type === 'BRUTE_FORCE') {
      addAuditLog(
        'SiberSimulator_BOT',
        'BRUTE_FORCE_ATTACK',
        'GAGAL',
        'Terdeteksi upaya menebak PIN staff admin sebanyak 5 kali berturut-turut dari IP 192.168.1.104. Sistem otomatis mengunci akses login selama 30 detik!'
      );
      alert('⚠️ PROTEKSI AKTIF: Terdeteksi serangan Brute-Force tebak PIN! Sistem otomatis mencatat log audit kegagalan dan memblokir IP penyerang.');
    } else if (type === 'UNAUTHORIZED_ACCESS') {
      addAuditLog(
        'SiberSimulator_BOT',
        'UNAUTHORIZED_REKMED_ACCESS',
        'GAGAL',
        'Terdeteksi percobaan membaca data rekam medis pasien (NIK: 3174**********02) tanpa verifikasi tanggal lahir. Akses ditolak!'
      );
      alert('⚠️ PROTEKSI AKTIF: Seseorang mencoba mengakses rekam medis pasien menggunakan tebakan NIK saja. Double-Verification memblokir upaya ini!');
    } else if (type === 'SENSITIF_READ') {
      addAuditLog(
        'SiberSimulator_BOT',
        'SECURE_DATABASE_CHECK',
        'SUKSES',
        'Database LocalStorage lolos uji kepatuhan keamanan. Seluruh rekam medis dienkripsi dengan cipher XOR + Base64!'
      );
      alert('✅ ENKRIPSI AKTIF: Data LocalStorage aman terenkripsi! Siapapun yang membaca data langsung di Application Tab Browser hanya akan melihat karakter acak terenkripsi.');
    }
  };

  const getDivisionPatientsCount = (divisionName: string) => {
    if (!divisionName || divisionName === 'Semua Divisi') {
      return patients.filter(p => p.status === 'Dirawat').length;
    }
    return patients.filter(p => {
      if (p.status !== 'Dirawat') return false;
      if (divisionName === 'Rawat Inap VIP / Kelas 1-3') {
        return p.kamar.includes('Rawat Inap') || p.kamar.includes('Kelas') || p.kamar.includes('VIP');
      }
      if (divisionName === 'Kasir & Billing') {
        return true; // Kasir sees all active patients to bill
      }
      const cleanedStaff = divisionName.replace(/poli\s+/gi, '').toLowerCase().trim();
      return p.kamar.toLowerCase().includes(cleanedStaff);
    }).length;
  };

  // ROUTING SECTIONS BASED ON ACTIVE SESSION
  if (!session) {
    return (
      <LoginScreen
        patients={patients}
        accounts={accounts}
        onLoginStaff={handleLoginStaff}
        onLoginPatient={handleLoginPatient}
        onRegisterPatient={handleRegisterPatient}
        onResetPatientPassword={handleResetPatientPassword}
      />
    );
  }

  if (session.role === 'Pasien') {
    return (
      <PatientPortal
        nik={session.nik || ''}
        nama={session.nama || ''}
        patients={patients}
        onLogout={handleLogout}
        onBookAppointment={handleBookAppointment}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased font-sans flex flex-col">
      {/* Top Professional Banner Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={46} showText={false} className="shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-slate-950 tracking-tight leading-none">{t.app_title}</h1>
                <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md border ${
                  themeColor === 'emerald' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' :
                  themeColor === 'indigo' ? 'text-indigo-700 bg-indigo-50 border-indigo-100' :
                  themeColor === 'teal' ? 'text-teal-700 bg-teal-50 border-teal-100' :
                  'text-orange-700 bg-orange-50 border-orange-100'
                }`}>
                  Sistem Informasi
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{t.subtitle}</p>
            </div>
          </div>

          {/* Quick System Meta Information */}
          <div className="flex items-center gap-2.5 text-xs">
            {/* Tombol Scan QR Pasien & Check-In */}
            <button
              onClick={() => {
                setScannerPreselectedPatient(null);
                setIsQrScannerOpen(true);
              }}
              className={`px-3 py-1.5 text-white font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95 ${
                themeColor === 'emerald' ? 'bg-emerald-600 hover:bg-emerald-700' :
                themeColor === 'indigo' ? 'bg-indigo-600 hover:bg-indigo-700' :
                themeColor === 'teal' ? 'bg-teal-600 hover:bg-teal-700' :
                'bg-orange-600 hover:bg-orange-700'
              }`}
              title="Pindai QR Kartu Pasien & Check-in Cepat"
            >
              <Scan size={14} className="animate-pulse" />
              <span>Scan QR Pasien</span>
            </button>

            {/* Tombol Beranda (Home Icon) */}
            <button
              onClick={() => setAdminTab('Semua')}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center active:scale-95 ${
                adminTab === 'Semua'
                  ? themeColor === 'emerald' ? 'bg-emerald-600 text-white border-emerald-600' :
                    themeColor === 'indigo' ? 'bg-indigo-600 text-white border-indigo-600' :
                    themeColor === 'teal' ? 'bg-teal-600 text-white border-teal-600' :
                    'bg-orange-600 text-white border-orange-600'
                  : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100 hover:text-slate-800'
              }`}
              title={t.home}
            >
              <Home size={15} />
            </button>

            {/* Tombol Pengaturan (Settings Icon) */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center active:scale-95 ${
                isSettingsOpen
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100 hover:text-slate-800'
              }`}
              title={t.settings}
            >
              <Settings size={15} />
            </button>

            {/* Tombol Refresh Dashboard */}
            <div className="flex flex-col items-end">
              <button
                onClick={handleRefreshDashboard}
                disabled={isRefreshing}
                className={`px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 font-bold active:scale-95 text-slate-600 ${
                  isRefreshing ? 'opacity-70 text-slate-500' : ''
                }`}
                title="Muat Ulang / Sinkronisasi Dasbor"
              >
                <RefreshCw size={13} className={`${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <span className="text-[8px] text-slate-400 font-mono mt-0.5 hidden sm:block">
                Sinc: {lastRefreshed}
              </span>
            </div>

            <div className="hidden lg:flex flex-col text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tanggal & Jam</p>
              <p className="font-semibold text-slate-700 font-mono mt-0.5">{currentTime || 'Memuat waktu...'}</p>
            </div>
            <div className="h-8 w-px bg-slate-100 hidden lg:block"></div>
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              <div className="text-left">
                <p className="font-semibold text-slate-800 text-[10px] leading-tight flex items-center gap-1">
                  <UserCheck size={11} className="text-slate-500" /> {session?.division || 'Admin Kasir'}
                </p>
                <p className="text-[8px] text-slate-400 font-medium">{t.staff_authenticated}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 rounded-xl transition-all cursor-pointer flex items-center justify-center"
              title={t.logout}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard view container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Modern Admin Dashboard Tab Selector */}
        <div className="bg-white border border-slate-200/60 p-1.5 rounded-2xl shadow-xs mb-6 flex flex-wrap gap-1">
          <button
            onClick={() => setAdminTab('Semua')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Semua'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Activity size={15} />
            {t.dashboard}
          </button>
          
          <button
            onClick={() => setAdminTab('Registrasi')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Registrasi'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <PlusCircle size={15} />
            {t.registration}
          </button>

          <button
            onClick={() => setAdminTab('Monitor')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Monitor'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileText size={15} />
            {t.monitor_billing}
          </button>

          <button
            onClick={() => setAdminTab('Kamar')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Kamar'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Bed size={15} />
            {t.live_bed}
          </button>

          <button
            onClick={() => setAdminTab('Dokter')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Dokter'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Calendar size={15} />
            {t.doctor_schedule}
          </button>

          <button
            onClick={() => setAdminTab('Absensi')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Absensi'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Clock size={15} />
            {t.attendance}
          </button>

          {session?.division === 'Semua Divisi' && (
            <button
              onClick={() => setAdminTab('Akun')}
              className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                adminTab === 'Akun'
                  ? getThemeBgClass()
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Users size={15} />
              Kelola Akun
            </button>
          )}

          {session?.division === 'Semua Divisi' && (
            <button
              onClick={() => setAdminTab('Keamanan')}
              className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                adminTab === 'Keamanan'
                  ? getThemeBgClass()
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck size={15} className="text-emerald-500" />
              Sistem Keamanan
            </button>
          )}

          <button
            onClick={() => setAdminTab('Antrian')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Antrian'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Volume2 size={15} />
            {t.queue_board}
          </button>

          {(session?.role === 'Staff' && (session.division === 'Semua Divisi' || session.division === 'Farmasi')) && (
            <button
              onClick={() => setAdminTab('Farmasi')}
              className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                adminTab === 'Farmasi'
                  ? getThemeBgClass()
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <HeartPulse size={15} />
              Dispensing Farmasi
            </button>
          )}

          <button
            onClick={() => setAdminTab('Laporan')}
            className={`flex-1 min-w-[140px] py-3 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              adminTab === 'Laporan'
                ? getThemeBgClass()
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <BarChart3 size={15} />
            {t.monthly_reports}
          </button>
        </div>

        {/* 1. SECTIONS CORRESPONDING TO ACTIVE TAB WITH FLUID TRANSITION */}
        <AnimatePresence mode="wait">
          <motion.div
            key={adminTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
            className="w-full"
          >
            {adminTab === 'Semua' && (
              <div className="space-y-8 animate-fade-in">
                {/* Real-time statistics counters */}
                <StatsGrid patients={patients} />

                {/* Daily Patient Intake Trends Chart */}
                <IntakeChart patients={patients} themeColor={themeColor} />

                {/* 30-Day Monthly Reports Quick Access Banner */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-5 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-700/60">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20 shrink-0">
                      <BarChart3 size={26} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-sm text-white">Laporan Eksekutif & Analitik 30 Hari (Recharts)</h4>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[9px] font-bold rounded border border-emerald-500/30">
                          Visual Recharts
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                        Lihat tren admisi harian, perputaran total billing keuangan, dan peringkat diagnosa klinis terbanyak selama 30 hari terakhir.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminTab('Laporan')}
                    className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 active:scale-95 shrink-0"
                  >
                    <BarChart3 size={14} />
                    <span>Buka Laporan Bulanan</span>
                  </button>
                </div>

                {/* 2-Column responsive layout (Registration Form | Patients ledger monitor) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  {/* Column 1: Patient registration or Division Workspace Panel */}
                  <div className="lg:col-span-1">
                    {/* If Super Admin or Admin Pendaftaran, show the registration form */}
                    {(session?.division === 'Semua Divisi' || session?.division === 'Admin Pendaftaran') ? (
                      <>
                        <RegistrationForm 
                          onAddPatient={handleAddPatient} 
                          onOpenScanner={() => setIsQrScannerOpen(true)}
                        />
                        
                        {/* Quick instructions panel inside container */}
                        <div className="mt-4 bg-slate-50 border border-slate-200/60 rounded-2xl p-5 text-xs text-slate-500 space-y-2">
                          <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
                            <ShieldCheck size={14} className="text-orange-600" /> Petunjuk Alur Registrasi
                          </div>
                          <p>
                            Sebagai <b>{session?.division}</b>, tugas utama Anda adalah mendaftarkan pasien baru, mengisi keluhan awal, dan memetakan pasien ke Poli Spesialis atau Kamar Rawat Inap yang sesuai.
                          </p>
                          <p>
                            Pasien yang didaftarkan akan otomatis masuk ke daftar tunggu divisi dokter yang bersangkutan.
                          </p>
                        </div>
                      </>
                    ) : (
                      /* Otherwise, show a beautifully customized division workspace panel */
                      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-5">
                        <div className="pb-4 border-b border-slate-100">
                          <div className="flex items-center gap-2 text-orange-600 mb-1.5">
                            {session?.division === 'Kasir & Billing' || session?.division === 'Keuangan / Akuntansi' ? (
                              <CreditCard size={20} />
                            ) : session?.division === 'Rawat Inap VIP / Kelas 1-3' ? (
                              <Bed size={20} />
                            ) : session?.division === 'Keamanan / Security' ? (
                              <Shield size={20} />
                            ) : session?.division === 'Lain-lain / Penunjang Umum' ? (
                              <Wrench size={20} />
                            ) : session?.division === 'HRD (Human Resources / SDM)' ? (
                              <Users size={20} />
                            ) : (
                              <Stethoscope size={20} />
                            )}
                            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">WORKSPACE DIVISI</span>
                          </div>
                          <h3 className="text-base font-black text-slate-900 leading-snug">
                            {session?.division}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">Sesi aktif pelayanan medis terintegrasi</p>
                        </div>

                        {/* Queue status statistic counter */}
                        <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Antrean Pasien Aktif Anda</p>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-2xl font-black text-slate-800 tracking-tight">
                              {getDivisionPatientsCount(session?.division || '')}
                            </span>
                            <span className="text-xs font-semibold text-slate-500">Pasien aktif terpilih</span>
                          </div>
                        </div>

                        {/* Division Duty Checklist */}
                        <div className="space-y-3">
                          <p className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                            <CheckSquare size={13} className="text-orange-600" /> Checklist Tugas Operasional
                          </p>
                          
                          <ul className="space-y-2 text-xs text-slate-600">
                            {session?.division === 'Kasir & Billing' ? (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Periksa tagihan dari tindakan dan diagnosa dokter spesialis.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Klik tombol <b>Kasir / Keluar</b> untuk memverifikasi kalkulasi kamar dan obat.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Cetak struk resmi pembayaran dan jadwalkan kontrol ulang 1 bulan secara otomatis.</span>
                                </li>
                              </>
                            ) : session?.division === 'Rawat Inap VIP / Kelas 1-3' ? (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Pantau ketersediaan ranjang pasien (Bed & Kamar) pada live dashboard di bawah.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Gunakan tombol <b>Diagnosa</b> untuk melacak status pemeriksaan visit dokter ruangan.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Koordinasikan dengan Kasir saat pasien dinyatakan sembuh dan diperbolehkan checkout.</span>
                                </li>
                              </>
                            ) : session?.division === 'Keamanan / Security' ? (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Pantau keamanan area parkir, gerbang masuk, dan lobby utama klinik.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Lakukan patroli berkala ke bangsal rawat inap dan area vital setiap 2 jam.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Bantu penertiban jam kunjung pasien dan parkir kendaraan darurat/Ambulance.</span>
                                </li>
                              </>
                            ) : session?.division === 'HRD (Human Resources / SDM)' ? (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Evaluasi dan verifikasi dokumen pengajuan cuti seluruh staff di menu Absensi & Cuti.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Pelihara kuota tahunan (kuota cuti) staff dan berikan catatan kepatuhan SDM rumah sakit.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Koordinasikan tindak lanjut proses cuti dengan departemen Keuangan & Payroll.</span>
                                </li>
                              </>
                            ) : session?.division === 'Keuangan / Akuntansi' ? (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Tinjau pengajuan cuti yang telah sukses diverifikasi oleh HRD.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Tentukan apakah gaji/tunjangan staff dipotong dan input kalkulasi nominal denda payroll jika ada.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Berikan persetujuan akhir (Final Approval) agar status cuti dinyatakan Disetujui resmi.</span>
                                </li>
                              </>
                            ) : session?.division === 'Lain-lain / Penunjang Umum' ? (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Periksa kesiapan logistik umum, listrik, air, dan kebersihan seluruh ruangan.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Koordinasikan pemeliharaan fasilitas klinik dengan kepala ruangan (Karu).</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Pastikan kelancaran sarana penunjang operasional harian non-medis.</span>
                                </li>
                              </>
                            ) : (
                              <>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                                  <span>Saring daftar pasien dengan mengaktifkan filter <b>"Terbatas Divisi Saya"</b>.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                                  <span>Klik tombol 🩺 <b>Diagnosa</b> untuk menginput gejala klinis dan resep obat farmasi.</span>
                                </li>
                                <li className="flex gap-2.5 items-start">
                                  <span className="w-4 h-4 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                                  <span>Pastikan biaya jasa tindakan medis telah diinput agar terekam pada billing kasir secara realtime.</span>
                                </li>
                              </>
                            )}
                          </ul>
                        </div>

                        {/* Secure Badge */}
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                          <span className="flex items-center gap-1">
                            <Activity size={11} className="text-emerald-500 animate-pulse" /> Sesi Terkoneksi Aman
                          </span>
                          <span>ID: STAFF-{(session?.division || 'ADMIN').toUpperCase()}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Column 2: Patient Monitor Table */}
                  <div className="lg:col-span-2">
                    <PatientTable
                      patients={patients}
                      onOpenDiagnosis={handleOpenDiagnosis}
                      onOpenCheckout={handleOpenCheckout}
                      onDeleteLog={handleDeleteLog}
                      currentDivision={session?.division}
                      onTransferPatient={handleTransferPatient}
                      onOpenIdCard={(p) => setSelectedPatientForIdCard(p)}
                    />
                  </div>
                </div>

                {/* Live Bed & Room Information (VIP, Kelas 1, 2, 3) */}
                <div>
                  <RoomDashboard patients={patients} />
                </div>

                {/* Doctor Schedule Board */}
                <div>
                  <DoctorSchedule currentUserDivision={session?.division} />
                </div>
              </div>
            )}

            {adminTab === 'Registrasi' && (
              <div className="space-y-6 max-w-2xl mx-auto animate-fade-in">
                {/* If Super Admin or Admin Pendaftaran, show the registration form */}
                {(session?.division === 'Semua Divisi' || session?.division === 'Admin Pendaftaran') ? (
                  <div className="space-y-6">
                    <div className="bg-orange-50 border border-orange-100 rounded-3xl p-6 text-slate-700 space-y-2">
                      <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                        <ShieldCheck size={18} className="text-orange-600" /> Alur Registrasi Pasien Masuk Klinik
                      </div>
                      <p className="text-xs text-slate-600">
                        Silakan isi formulir di bawah dengan lengkap untuk mendaftarkan pasien ke Unit Rawat Inap atau Poliklinik spesialis yang sedang bertugas.
                      </p>
                    </div>
                    <RegistrationForm 
                      onAddPatient={handleAddPatient} 
                      onOpenScanner={() => setIsQrScannerOpen(true)}
                    />
                  </div>
                ) : (
                  <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm space-y-6 text-center">
                    <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl w-fit mx-auto">
                      <UserCheck size={28} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-black text-slate-900">Workspace Terbatas Divisi</h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        Sesi Anda login sebagai <b>{session?.division}</b>. Menu registrasi pasien baru hanya dibuka untuk Admin Pendaftaran. Berikut adalah ringkasan antrean tugas Anda:
                      </p>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100/80 max-w-sm mx-auto">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Antrean Pasien Anda Saat Ini</p>
                      <p className="text-3xl font-black text-slate-900 mt-1 font-mono">{getDivisionPatientsCount(session?.division || '')} Pasien</p>
                      <p className="text-[10px] text-slate-400 mt-1.5">Silakan selesaikan diagnosis dan tindakan dari tab "Monitor & Billing Pasien".</p>
                    </div>

                    <button
                      onClick={() => setAdminTab('Monitor')}
                      className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs shadow-md transition-all"
                    >
                      Buka Monitor Pasien Aktif
                    </button>
                  </div>
                )}
              </div>
            )}

            {adminTab === 'Monitor' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                        <FileText className="text-orange-600" size={18} />
                        Sistem Pemantauan Pasien Medis & Billing Terpadu
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        Kelola catatan klinis, resep obat, jasa tindakan dokter, dan selesaikan billing pemulangan pasien.
                      </p>
                    </div>
                    <div className="bg-orange-50/50 text-orange-700 px-3 py-1.5 rounded-xl border border-orange-100/50 text-xs font-bold">
                      Aktif: {getDivisionPatientsCount('Kasir & Billing')} Pasien Dirawat
                    </div>
                  </div>

                  <PatientTable
                    patients={patients}
                    onOpenDiagnosis={handleOpenDiagnosis}
                    onOpenCheckout={handleOpenCheckout}
                    onDeleteLog={handleDeleteLog}
                    currentDivision={session?.division}
                    onTransferPatient={handleTransferPatient}
                    onOpenIdCard={(p) => setSelectedPatientForIdCard(p)}
                  />
                </div>
              </div>
            )}

            {adminTab === 'Kamar' && (
              <div className="space-y-6 animate-fade-in">
                <RoomDashboard patients={patients} />
              </div>
            )}

            {adminTab === 'Dokter' && (
              <div className="space-y-6 animate-fade-in">
                <DoctorSchedule currentUserDivision={session?.division} />
              </div>
            )}

            {adminTab === 'Absensi' && (
              <div className="space-y-6 animate-fade-in">
                <StaffAttendanceLeaveDashboard
                  session={session}
                  accounts={accounts}
                />
              </div>
            )}

            {adminTab === 'Akun' && session?.division === 'Semua Divisi' && (
              <div className="space-y-6 animate-fade-in">
                <AccountManager
                  accounts={accounts}
                  onAddAccount={handleAddAccount}
                  onUpdateAccount={handleUpdateAccount}
                  onDeleteAccount={handleDeleteAccount}
                />
              </div>
            )}

            {adminTab === 'Antrian' && (
              <div className="space-y-6 animate-fade-in">
                <QueueDashboard
                  patients={patients}
                  onUpdateQueueStatus={handleUpdatePatientQueueStatus}
                  currentDivision={session?.division}
                  currentLang={currentLang}
                  onOpenScanner={() => setIsQrScannerOpen(true)}
                />
              </div>
            )}

            {adminTab === 'Farmasi' && (
              <div className="space-y-6 animate-fade-in">
                <PharmacyDashboard
                  patients={patients}
                  onUpdatePharmacyStatus={handleUpdatePharmacyStatus}
                  themeColor={themeColor}
                />
              </div>
            )}

            {adminTab === 'Keamanan' && session?.division === 'Semua Divisi' && (
              <div className="space-y-6 animate-fade-in">
                <SecurityDashboard
                  logs={securityLogs}
                  onClearLogs={handleClearSecurityLogs}
                  onSimulateAttack={handleSimulateAttack}
                  themeColor={themeColor}
                />
              </div>
            )}

            {adminTab === 'Laporan' && (
              <div className="space-y-6 animate-fade-in">
                <MonthlyReports
                  patients={patients}
                  themeColor={themeColor}
                  currentLang={currentLang}
                  onSeedSampleData={handleSeedMonthlyData}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 MedikaDigital HMS. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Database Lokal Aktif (localStorage)
            </span>
            <span>Zero-Setup Hospital Management System</span>
          </div>
        </div>
      </footer>

      {/* Modals overlay rendering */}
      <DiagnosisModal
        isOpen={isDiagnosisOpen}
        onClose={() => {
          setIsDiagnosisOpen(false);
          setSelectedDiagnosisPatient(null);
        }}
        patient={selectedDiagnosisPatient}
        onSave={handleSaveDiagnosis}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false);
          setSelectedCheckoutPatient(null);
        }}
        patient={selectedCheckoutPatient}
        onConfirmCheckout={handleConfirmCheckout}
      />

      {/* Patient Digital ID Card Modal with Dynamic QR Code */}
      {selectedPatientForIdCard && (
        <PatientIdCardModal
          patient={selectedPatientForIdCard}
          onClose={() => setSelectedPatientForIdCard(null)}
          onOpenScannerWithPatient={(patient) => {
            setSelectedPatientForIdCard(null);
            setScannerPreselectedPatient(patient);
            setIsQrScannerOpen(true);
          }}
        />
      )}

      {/* QR Code Scanner & Quick Check-In Modal */}
      {isQrScannerOpen && (
        <QrScannerCheckInModal
          patients={patients}
          onClose={() => {
            setIsQrScannerOpen(false);
            setScannerPreselectedPatient(null);
          }}
          onCheckInPatient={handleCheckInPatient}
          onOpenDiagnosisModal={handleOpenDiagnosis}
          preselectedPatient={scannerPreselectedPatient}
        />
      )}

      {/* Visual Refresh / Synchronization Overlay */}
      {isRefreshing && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-xs transition-all duration-300">
          <div className="bg-white/95 border border-slate-100 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center max-w-xs space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="relative">
              <div className={`w-12 h-12 rounded-full border-4 border-slate-100 animate-spin ${
                themeColor === 'emerald' ? 'border-t-emerald-600' :
                themeColor === 'indigo' ? 'border-t-indigo-600' :
                themeColor === 'teal' ? 'border-t-teal-600' :
                'border-t-orange-600'
              }`}></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <RefreshCw size={14} className={`${getThemeTextClass()} animate-pulse`} />
              </div>
            </div>
            <div>
              <p className="text-slate-900 font-extrabold text-xs">Sinkronisasi Database</p>
              <p className="text-[11px] text-slate-500 mt-1">Memperbarui dasbor dengan data terbaru...</p>
            </div>
          </div>
        </div>
      )}

      {/* 4. Settings & Language Option Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs transition-all duration-300">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xl flex flex-col max-w-md w-full mx-4 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${
                  themeColor === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                  themeColor === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
                  themeColor === 'teal' ? 'bg-teal-50 text-teal-600' :
                  'bg-orange-50 text-orange-600'
                }`}>
                  <Settings size={18} />
                </div>
                <h3 className="text-sm font-black text-slate-950">{t.settings}</h3>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 py-1">
              {/* Language Selection */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe size={13} />
                  {t.language}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setCurrentLang('id')}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      currentLang === 'id'
                        ? themeColor === 'emerald' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          themeColor === 'indigo' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                          themeColor === 'teal' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                          'bg-orange-50 text-orange-700 border-orange-200'
                        : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <span>🇮🇩</span> Bahasa Indonesia
                  </button>
                  <button
                    onClick={() => setCurrentLang('en')}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      currentLang === 'en'
                        ? themeColor === 'emerald' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          themeColor === 'indigo' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                          themeColor === 'teal' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                          'bg-orange-50 text-orange-700 border-orange-200'
                        : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <span>🇬🇧</span> English
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">
                  {t.change_language_desc}
                </p>
              </div>

              {/* Color Theme Selector */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${themeColor === 'emerald' ? 'bg-emerald-500' : themeColor === 'indigo' ? 'bg-indigo-500' : themeColor === 'teal' ? 'bg-teal-500' : 'bg-orange-500'}`}></span>
                  {t.theme_setting}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'orange', name: 'Orange', color: 'bg-orange-500' },
                    { id: 'emerald', name: 'Emerald', color: 'bg-emerald-500' },
                    { id: 'indigo', name: 'Indigo', color: 'bg-indigo-500' },
                    { id: 'teal', name: 'Teal', color: 'bg-teal-500' },
                  ].map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => setThemeColor(theme.id)}
                      className={`p-2 rounded-xl border text-[10px] font-bold transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                        themeColor === theme.id
                          ? 'bg-slate-50 border-slate-900 text-slate-950 shadow-xs'
                          : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${theme.color} shrink-0`}></span>
                      <span>{theme.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Refresh Selector */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <RefreshCw size={13} />
                  {t.refresh_setting}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: 0, label: t.refresh_disabled },
                    { val: 10, label: `10 ${t.refresh_seconds}` },
                    { val: 30, label: `30 ${t.refresh_seconds}` },
                    { val: 60, label: `60 ${t.refresh_seconds}` },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      onClick={() => setAutoRefreshInterval(opt.val)}
                      className={`p-2 rounded-xl border text-[10px] font-black transition-all cursor-pointer text-center ${
                        autoRefreshInterval === opt.val
                          ? themeColor === 'emerald' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                            themeColor === 'indigo' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' :
                            themeColor === 'teal' ? 'bg-teal-50 border-teal-200 text-teal-700' :
                            'bg-orange-50 border-orange-200 text-orange-700'
                          : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <button
                onClick={() => {
                  setIsSettingsOpen(false);
                }}
                className={`w-full py-2.5 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md text-center active:scale-95 ${
                  themeColor === 'emerald' ? 'bg-emerald-600 hover:bg-emerald-700' :
                  themeColor === 'indigo' ? 'bg-indigo-600 hover:bg-indigo-700' :
                  themeColor === 'teal' ? 'bg-teal-600 hover:bg-teal-700' :
                  'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                {t.save_settings}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
