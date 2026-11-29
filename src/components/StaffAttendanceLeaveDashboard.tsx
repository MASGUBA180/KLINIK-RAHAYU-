import { useState, useEffect, FormEvent, Fragment } from 'react';
import { AdminAccount, StaffAttendance, StaffLeave, Session } from '../types';
import { 
  Clock, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  UserCheck, 
  UserX, 
  Shield, 
  Sparkles, 
  Users, 
  FolderMinus, 
  Plus, 
  CheckSquare, 
  Grid,
  TrendingUp,
  Award
} from 'lucide-react';

interface StaffAttendanceLeaveDashboardProps {
  session: Session | null;
  accounts: AdminAccount[];
}

export default function StaffAttendanceLeaveDashboard({
  session,
  accounts
}: StaffAttendanceLeaveDashboardProps) {
  // --- Core State Inits from localStorage ---
  const [attendances, setAttendances] = useState<StaffAttendance[]>(() => {
    try {
      const saved = localStorage.getItem('staff_attendance');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Preseed mock attendance logs for a lively look
    return [
      { id: 'ATT-001', staffId: 'ADM-002', namaStaff: 'dr. Budi, Sp.PD', division: 'Poli Penyakit Dalam (Diabetes, dll.)', tanggal: '2026-06-30', clockIn: '07:45:12', clockOut: '16:00:00', status: 'Hadir' },
      { id: 'ATT-002', staffId: 'ADM-003', namaStaff: 'Siti Rahma, S.Kep', division: 'Admin Pendaftaran', tanggal: '2026-06-30', clockIn: '08:02:15', clockOut: null, status: 'Hadir' },
      { id: 'ATT-003', staffId: 'ADM-004', namaStaff: 'Andi Wijaya, S.E', division: 'Kasir & Billing', tanggal: '2026-06-29', clockIn: '08:15:00', clockOut: '17:05:22', status: 'Hadir' }
    ];
  });

  const [leaves, setLeaves] = useState<StaffLeave[]>(() => {
    try {
      const saved = localStorage.getItem('staff_leaves');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'LV-001', staffId: 'ADM-004', namaStaff: 'Andi Wijaya, S.E', division: 'Kasir & Billing', tanggalMulai: '2026-07-02', tanggalSelesai: '2026-07-04', alasan: 'Keperluan pernikahan keluarga besar', status: 'Pending' }
    ];
  });

  // Sync back to local storage
  useEffect(() => {
    localStorage.setItem('staff_attendance', JSON.stringify(attendances));
  }, [attendances]);

  useEffect(() => {
    localStorage.setItem('staff_leaves', JSON.stringify(leaves));
  }, [leaves]);

  // --- Active Tab ---
  const [activeTab, setActiveTab] = useState<'AksiMandiri' | 'KelolaPengajuan' | 'StrukturDivisi'>('AksiMandiri');

  // --- Sub states for leaves form ---
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveType, setLeaveType] = useState<'Cuti Tahunan' | 'Cuti Melahirkan' | 'Cuti Sakit' | 'Cuti Penting / Pribadi'>('Cuti Tahunan');

  // --- States for Evaluation Form ---
  const [activeEvaluationId, setActiveEvaluationId] = useState<string | null>(null);
  const [inputCatatanHrd, setInputCatatanHrd] = useState('');
  const [inputSisaKuota, setInputSisaKuota] = useState(12);
  const [inputCatatanKeuangan, setInputCatatanKeuangan] = useState('');
  const [inputGajiDipotong, setInputGajiDipotong] = useState<'Ya (Tanpa Gaji / Potongan Tunjangan)' | 'Tidak (Cuti Berbayar Penuh)'>('Tidak (Cuti Berbayar Penuh)');
  const [inputNominalPotongan, setInputNominalPotongan] = useState(0);
  
  // Success & Error notices
  const [notice, setNotice] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const triggerNotice = (type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4000);
  };

  // Find currently logged in staff details
  const currentStaff = accounts.find(acc => acc.id === session?.staffId) || {
    id: session?.staffId || 'ADM-001',
    namaStaff: session?.nama || 'Super Admin',
    division: session?.division || 'Semua Divisi',
    roleInDivision: session?.roleInDivision || 'Karu'
  };

  const isSuperAdmin = session?.division === 'Semua Divisi';
  const isKaru = currentStaff.roleInDivision === 'Karu' || isSuperAdmin;
  const isHrdStaff = currentStaff.division === 'HRD (Human Resources / SDM)';
  const isFinanceStaff = currentStaff.division === 'Keuangan / Akuntansi';
  const isEvaluator = isKaru || isHrdStaff || isFinanceStaff || isSuperAdmin;

  // Today's YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // Check if current user is clocked in today
  const todayAttendance = attendances.find(
    att => att.staffId === currentStaff.id && att.tanggal === todayStr
  );

  // --- Clock In Handler ---
  const handleClockIn = () => {
    if (todayAttendance) {
      triggerNotice('error', 'Anda sudah melakukan Absen Masuk (Clock In) hari ini.');
      return;
    }

    const timeStr = new Date().toTimeString().split(' ')[0];
    const newAtt: StaffAttendance = {
      id: `ATT-${Date.now().toString().slice(-4)}`,
      staffId: currentStaff.id,
      namaStaff: currentStaff.namaStaff,
      division: currentStaff.division,
      tanggal: todayStr,
      clockIn: timeStr,
      clockOut: null,
      status: 'Hadir'
    };

    setAttendances(prev => [newAtt, ...prev]);
    triggerNotice('success', `Berhasil melakukan Absen Masuk pada pukul ${timeStr}. Selamat bertugas!`);
  };

  // --- Clock Out Handler ---
  const handleClockOut = () => {
    if (!todayAttendance) {
      triggerNotice('error', 'Anda belum melakukan Absen Masuk hari ini.');
      return;
    }
    if (todayAttendance.clockOut) {
      triggerNotice('error', 'Anda sudah melakukan Absen Pulang hari ini.');
      return;
    }

    const timeStr = new Date().toTimeString().split(' ')[0];
    setAttendances(prev => 
      prev.map(att => 
        att.id === todayAttendance.id 
          ? { ...att, clockOut: timeStr } 
          : att
      )
    );
    triggerNotice('success', `Berhasil melakukan Absen Pulang pada pukul ${timeStr}. Terima kasih atas dedikasi Anda hari ini!`);
  };

  // --- Submit Leave Request ---
  const handleLeaveSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd || !leaveReason.trim()) {
      triggerNotice('error', 'Silakan isi tanggal dan alasan cuti dengan lengkap.');
      return;
    }

    const newLeave: StaffLeave = {
      id: `LV-${Date.now().toString().slice(-4)}`,
      staffId: currentStaff.id,
      namaStaff: currentStaff.namaStaff,
      division: currentStaff.division,
      tanggalMulai: leaveStart,
      tanggalSelesai: leaveEnd,
      alasan: leaveReason.trim(),
      status: 'Pending',
      jenisCuti: leaveType,
      statusHrd: 'Pending',
      statusKeuangan: 'Pending'
    };

    setLeaves(prev => [newLeave, ...prev]);
    setLeaveStart('');
    setLeaveEnd('');
    setLeaveReason('');
    triggerNotice('success', 'Pengajuan cuti berhasil dikirim! Menunggu Verifikasi HRD & Persetujuan Keuangan.');
  };

  // --- HRD Verification Decision ---
  const handleHrdDecision = (leaveId: string, hrdStatus: 'Terverifikasi' | 'Ditolak', sisaKuota: number, catatan: string) => {
    setLeaves(prev => 
      prev.map(lv => {
        if (lv.id === leaveId) {
          const overallStatus = hrdStatus === 'Ditolak' ? 'Ditolak' : lv.status;
          return {
            ...lv,
            statusHrd: hrdStatus,
            sisaKuotaCuti: sisaKuota,
            catatanHrd: catatan,
            verifiedHrdOleh: currentStaff.namaStaff,
            tanggalHrd: todayStr,
            status: overallStatus,
            disetujuiOleh: hrdStatus === 'Ditolak' ? `Ditolak oleh HRD (${currentStaff.namaStaff})` : lv.disetujuiOleh
          };
        }
        return lv;
      })
    );
    triggerNotice('success', `Cuti berhasil ${hrdStatus === 'Terverifikasi' ? 'DIVERIFIKASI' : 'DITOLAK'} oleh pihak HRD.`);
  };

  // --- Keuangan Approval Decision ---
  const handleKeuanganDecision = (
    leaveId: string, 
    finStatus: 'Disetujui' | 'Ditolak', 
    gajiPotong: 'Ya (Tanpa Gaji / Potongan Tunjangan)' | 'Tidak (Cuti Berbayar Penuh)', 
    nominal: number, 
    catatan: string
  ) => {
    setLeaves(prev => 
      prev.map(lv => {
        if (lv.id === leaveId) {
          const overallStatus = finStatus === 'Disetujui' ? 'Disetujui' : 'Ditolak';
          return {
            ...lv,
            statusKeuangan: finStatus,
            gajiDipotong: gajiPotong,
            nominalPotongan: nominal,
            catatanKeuangan: catatan,
            approvedKeuanganOleh: currentStaff.namaStaff,
            tanggalKeuangan: todayStr,
            status: overallStatus,
            disetujuiOleh: finStatus === 'Disetujui' 
              ? `Disetujui Akhir oleh Keuangan (${currentStaff.namaStaff})` 
              : `Ditolak oleh Keuangan (${currentStaff.namaStaff})`
          };
        }
        return lv;
      })
    );
    triggerNotice('success', `Cuti berhasil ${finStatus === 'Disetujui' ? 'DISETUJUI' : 'DITOLAK'} oleh pihak Keuangan.`);
  };

  // --- Approve / Reject Leave Request (Legacy / Direct) ---
  const handleLeaveDecision = (leaveId: string, status: 'Disetujui' | 'Ditolak') => {
    setLeaves(prev => 
      prev.map(lv => 
        lv.id === leaveId 
          ? { 
              ...lv, 
              status, 
              statusHrd: status === 'Disetujui' ? 'Terverifikasi' : 'Ditolak',
              statusKeuangan: status === 'Disetujui' ? 'Disetujui' : 'Ditolak',
              disetujuiOleh: currentStaff.namaStaff 
            } 
          : lv
      )
    );
    
    // If approved, pre-populate attendance as "Izin" on those dates if relevant
    triggerNotice('success', `Pengajuan cuti dengan ID ${leaveId} telah ${status === 'Disetujui' ? 'DISETUJUI' : 'DITOLAK'} secara langsung.`);
  };

  // --- Group accounts by division for division structure dashboard ---
  const divisionsList = [
    'Semua Divisi',
    'Admin Pendaftaran',
    'Poli Umum',
    'Poli Penyakit Dalam (Diabetes, dll.)',
    'Poli Paru',
    'Poli Anak',
    'Poli Kandungan',
    'IGD (Instalasi Gawat Darurat)',
    'Rawat Inap VIP / Kelas 1-3',
    'Kasir & Billing',
    'Farmasi',
    'Keamanan / Security',
    'HRD (Human Resources / SDM)',
    'Keuangan / Akuntansi',
    'Lain-lain / Penunjang Umum'
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. TOP HEADER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Clock size={180} className="text-white rotate-12" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <span className="bg-indigo-500/30 text-indigo-300 font-extrabold text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-indigo-400/20 inline-flex items-center gap-1.5">
              <Sparkles size={12} /> Portal Kepegawaian Klinik
            </span>
            <h2 className="text-xl md:text-2xl font-black tracking-tight">
              Sistem Absensi, Cuti & Struktur Divisi
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Selamat datang, <strong className="text-white">{currentStaff.namaStaff}</strong>. Penugasan Anda di <span className="bg-slate-700/60 text-slate-100 font-bold px-2 py-0.5 rounded text-[11px] inline-block">{currentStaff.division}</span> sebagai <span className="bg-orange-500/20 text-orange-300 font-bold px-2 py-0.5 rounded text-[11px] inline-block">{currentStaff.roleInDivision || 'Anggota'}</span>.
            </p>
          </div>

          <div className="flex gap-2">
            {!todayAttendance ? (
              <button
                onClick={handleClockIn}
                className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-lg hover:shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Clock size={16} /> Absen Masuk (Clock In)
              </button>
            ) : !todayAttendance.clockOut ? (
              <button
                onClick={handleClockOut}
                className="px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white text-xs font-black rounded-xl shadow-lg hover:shadow-rose-600/20 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Clock size={16} /> Absen Pulang (Clock Out)
              </button>
            ) : (
              <div className="px-5 py-3 bg-slate-700/50 text-slate-300 text-xs font-bold rounded-xl border border-slate-600/50 flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-400" /> Selesai Bertugas Hari Ini
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. NOTICE POPUP / HEADER WARNING */}
      {notice && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 animate-fade-in shadow-xs border ${
          notice.type === 'success' 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-800' 
            : 'bg-rose-50 border-rose-100 text-rose-700'
        }`}>
          {notice.type === 'success' ? <CheckCircle size={18} className="text-emerald-600 shrink-0" /> : <AlertCircle size={18} className="text-rose-600 shrink-0" />}
          <span>{notice.message}</span>
        </div>
      )}

      {/* 3. TAB CONTROLS */}
      <div className="flex bg-slate-100/80 p-1.5 rounded-2xl gap-1 max-w-xl">
        <button
          onClick={() => setActiveTab('AksiMandiri')}
          className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'AksiMandiri'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock size={14} /> Absensi & Cuti Saya
        </button>

        <button
          onClick={() => setActiveTab('StrukturDivisi')}
          className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'StrukturDivisi'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users size={14} /> Struktur Karu & Anggota
        </button>

        {isEvaluator && (
          <button
            onClick={() => setActiveTab('KelolaPengajuan')}
            className={`flex-1 py-2.5 px-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'KelolaPengajuan'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield size={14} /> Evaluasi Absen & Cuti
          </button>
        )}
      </div>

      {/* 4. DETAILS SECTION BASED ON ACTIVE TAB */}
      
      {/* TAB A: MY ATTENDANCE AND LEAVE REQUEST */}
      {activeTab === 'AksiMandiri' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT: STATUS CARD AND LEAVE REQUEST FORM */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* CURRENT DAY STATUS CARD */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center gap-1.5">
                <Clock className="text-indigo-600" size={16} /> Status Kehadiran Hari Ini
              </h3>
              
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Tanggal:</span>
                  <span className="font-extrabold text-slate-800 font-mono">{todayStr}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Absen Masuk:</span>
                  <span className={`font-mono font-black ${todayAttendance ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {todayAttendance ? todayAttendance.clockIn : '-- : -- : --'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Absen Pulang:</span>
                  <span className={`font-mono font-black ${todayAttendance?.clockOut ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {todayAttendance?.clockOut ? todayAttendance.clockOut : '-- : -- : --'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-medium">Status Shift:</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-wider uppercase inline-block ${
                    todayAttendance 
                      ? todayAttendance.clockOut 
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-100/60'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}>
                    {todayAttendance 
                      ? todayAttendance.clockOut 
                        ? 'Tuntas'
                        : 'Aktif Bertugas'
                      : 'Belum Clock In'}
                  </span>
                </div>
              </div>
            </div>

            {/* LEAVE REQUEST FORM */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center gap-1.5">
                <Calendar className="text-indigo-600" size={16} /> Ajukan Cuti Karyawan
              </h3>

              <form onSubmit={handleLeaveSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Mulai Tanggal</label>
                    <input
                      type="date"
                      required
                      value={leaveStart}
                      onChange={(e) => setLeaveStart(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Sampai Tanggal</label>
                    <input
                      type="date"
                      required
                      value={leaveEnd}
                      onChange={(e) => setLeaveEnd(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                 </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Tipe / Jenis Cuti</label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 bg-white cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  >
                    <option value="Cuti Tahunan">Cuti Tahunan (Reguler)</option>
                    <option value="Cuti Sakit">Cuti Sakit (Perlu Bukti / Surat Dokter)</option>
                    <option value="Cuti Melahirkan">Cuti Melahirkan & Bersalin</option>
                    <option value="Cuti Penting / Pribadi">Cuti Alasan Penting / Keperluan Pribadi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Alasan Pengajuan Cuti</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Contoh: Menghadiri pernikahan keluarga, pemeriksaan kesehatan rutin..."
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} /> Ajukan Cuti Sekarang
                </button>
              </form>
            </div>

          </div>

          {/* RIGHT: PERSONAL ATTENDANCE LOG & LEAVE LOG */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* ATTENDANCE HISTORY */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="text-indigo-600" size={16} /> Riwayat Absensi Saya
                </span>
                <span className="text-[10px] text-slate-400 lowercase">hanya menampilkan logs Anda</span>
              </h3>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-4">TANGGAL</th>
                      <th className="py-2.5 px-4">JAM MASUK</th>
                      <th className="py-2.5 px-4">JAM PULANG</th>
                      <th className="py-2.5 px-4">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendances.filter(att => att.staffId === currentStaff.id).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400 font-medium">
                          Belum ada riwayat absensi tercatat untuk Anda.
                        </td>
                      </tr>
                    ) : (
                      attendances
                        .filter(att => att.staffId === currentStaff.id)
                        .map(att => (
                          <tr key={att.id} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{att.tanggal}</td>
                            <td className="py-2.5 px-4 font-mono">{att.clockIn}</td>
                            <td className="py-2.5 px-4 font-mono text-indigo-600 font-bold">
                              {att.clockOut || <span className="text-amber-500 text-[10px] font-semibold italic">Belum Pulang</span>}
                            </td>
                            <td className="py-2.5 px-4">
                              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100">
                                {att.status}
                              </span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* LEAVE HISTORY */}
            <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Calendar className="text-indigo-600" size={16} /> Status Pengajuan Cuti Saya
                </span>
              </h3>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-4">DURASI CUTI</th>
                      <th className="py-2.5 px-4">ALASAN</th>
                      <th className="py-2.5 px-4">STATUS</th>
                      <th className="py-2.5 px-4">DISETUJUI OLEH</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.filter(lv => lv.staffId === currentStaff.id).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400 font-medium">
                          Anda belum pernah mengajukan cuti.
                        </td>
                      </tr>
                    ) : (
                      leaves
                        .filter(lv => lv.staffId === currentStaff.id)
                        .map(lv => (
                          <tr key={lv.id} className="hover:bg-slate-50/50">
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-800 block text-[11px] font-mono">
                                {lv.tanggalMulai} s/d
                              </span>
                              <span className="text-slate-500 font-mono text-[10px]">
                                {lv.tanggalSelesai}
                              </span>
                              <span className="mt-1 block text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-black max-w-max uppercase tracking-wider">
                                {lv.jenisCuti || 'Cuti Tahunan'}
                              </span>
                            </td>
                            <td className="py-3 px-4 max-w-xs text-[11px] text-slate-600">
                              <div className="font-bold text-slate-700 mb-1">{lv.alasan}</div>
                              {lv.catatanHrd && (
                                <div className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-1 rounded border border-amber-100/60 mt-1.5 leading-relaxed">
                                  <strong>⚠️ Catatan HRD:</strong> {lv.catatanHrd}
                                </div>
                              )}
                              {lv.catatanKeuangan && (
                                <div className="text-[10px] text-teal-700 bg-teal-50 px-1.5 py-1 rounded border border-teal-100/60 mt-1 leading-relaxed">
                                  <strong>💳 Catatan Keuangan:</strong> {lv.catatanKeuangan}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 space-y-2">
                              {/* Tahap 1: HRD */}
                              <div className="flex items-center gap-1.5 text-[10px]">
                                <span className="text-slate-400 font-semibold">1. HRD:</span>
                                <span className={`px-1.5 py-0.5 rounded-sm font-extrabold text-[9px] ${
                                  lv.statusHrd === 'Terverifikasi'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : lv.statusHrd === 'Ditolak'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {lv.statusHrd || 'Pending'}
                                </span>
                              </div>
                              {/* Tahap 2: Keuangan */}
                              <div className="flex items-center gap-1.5 text-[10px]">
                                <span className="text-slate-400 font-semibold">2. Keuangan:</span>
                                <span className={`px-1.5 py-0.5 rounded-sm font-extrabold text-[9px] ${
                                  lv.statusKeuangan === 'Disetujui'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : lv.statusKeuangan === 'Ditolak'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {lv.statusKeuangan || 'Pending'}
                                </span>
                              </div>
                              {/* Sisa Kuota & Potongan Gaji if available */}
                              {lv.sisaKuotaCuti !== undefined && (
                                <div className="text-[9px] text-slate-500 font-mono font-bold">
                                  Sisa Kuota Tahunan: {lv.sisaKuotaCuti} hari
                                </div>
                              )}
                              {lv.gajiDipotong && (
                                <div className="text-[9px] text-slate-500 font-semibold">
                                  Gaji Dipotong: <span className="text-slate-700 font-black">{lv.gajiDipotong === 'Ya (Tanpa Gaji / Potongan Tunjangan)' ? 'Ya' : 'Tidak'}</span>
                                  {lv.nominalPotongan ? ` (Rp ${lv.nominalPotongan.toLocaleString()})` : ''}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full font-black text-[9px] tracking-wide inline-block ${
                                lv.status === 'Disetujui'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : lv.status === 'Ditolak'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : 'bg-amber-100 text-amber-800 border border-amber-200'
                              }`}>
                                {lv.status}
                              </span>
                              <span className="block text-[8px] text-slate-400 mt-1 font-medium max-w-[120px] truncate" title={lv.disetujuiOleh}>
                                {lv.disetujuiOleh || '--'}
                              </span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB B: DIVISION & KARU/ANGGOTA STRUCTURE DASHBOARD */}
      {activeTab === 'StrukturDivisi' && (
        <div className="space-y-6">
          
          {/* EXPLANATORY HEADER */}
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-xs text-amber-800 flex items-start gap-2.5">
            <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-black uppercase tracking-wider text-[10px]">Peraturan Organisasi & Penugasan Klinik</strong>
              <p className="leading-relaxed">
                Setiap divisi atau poliklinik diwajibkan memiliki minimal satu <strong>Karu (Kepala Ruangan)</strong> yang bertugas memverifikasi kehadiran staff anggota dan melakukan koordinasi jadwal kerja mingguan. Jika terjadi kekosongan jabatan Karu, kendali verifikasi dialihkan secara otomatis ke Super Admin Rumah Sakit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {divisionsList.map((div) => {
              // Skip "Semua Divisi" rendering since it is the admin group
              if (div === 'Semua Divisi') return null;

              const divStaff = accounts.filter(acc => acc.division === div);
              const karuStaff = divStaff.filter(acc => acc.roleInDivision === 'Karu');
              const anggotaStaff = divStaff.filter(acc => acc.roleInDivision !== 'Karu');

              return (
                <div key={div} className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                      <h4 className="font-black text-slate-900 text-xs tracking-tight uppercase max-w-[200px] truncate" title={div}>
                        {div}
                      </h4>
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                        {divStaff.length} Staff
                      </span>
                    </div>

                    {/* KARU (KEPALA RUANGAN) SECTION */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Kepala Ruangan (Karu)</span>
                      {karuStaff.length === 0 ? (
                        <div className="p-2.5 bg-rose-50/50 border border-rose-100/60 rounded-xl text-[10px] text-rose-700 font-bold flex items-center gap-1.5">
                          <UserX size={12} /> Belum ada Karu ditugaskan
                        </div>
                      ) : (
                        karuStaff.map(k => (
                          <div key={k.id} className="p-2.5 bg-red-50/60 border border-red-100/60 rounded-xl flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Award className="text-red-500 shrink-0" size={14} />
                              <div>
                                <span className="font-extrabold text-slate-900 text-xs block leading-tight">{k.namaStaff}</span>
                                <span className="text-[9px] text-slate-400 font-mono font-medium">@{k.username}</span>
                              </div>
                            </div>
                            <span className="bg-red-100 text-red-700 text-[8px] font-black px-1 rounded uppercase tracking-wider">Karu</span>
                          </div>
                        ))
                      )}
                    </div>

                    {/* ANGGOTA SECTION */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Anggota Staff</span>
                      {anggotaStaff.length === 0 ? (
                        <span className="text-[10px] text-slate-400 italic block pl-1">Belum ada staff anggota terdaftar.</span>
                      ) : (
                        <div className="space-y-1">
                          {anggotaStaff.map(ang => (
                            <div key={ang.id} className="p-2 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800">{ang.namaStaff}</span>
                              <span className="text-[10px] text-slate-400 font-mono">@{ang.username}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 italic text-right">
                    Klinik Pratama Rahayu Penugasan
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TAB C: LEAVE REQUEST EVALUATION (Karu / HRD / Keuangan / Super Admin) */}
      {activeTab === 'KelolaPengajuan' && isEvaluator && (() => {
        const accessibleLeaves = (isSuperAdmin || isHrdStaff || isFinanceStaff)
          ? leaves
          : leaves.filter(lv => lv.division === currentStaff.division);

        return (
          <div className="space-y-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* STATS COUNT */}
              <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs flex items-center gap-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Menunggu Persetujuan</span>
                    <span className="text-xl font-black text-slate-900 font-mono">
                      {accessibleLeaves.filter(lv => lv.status === 'Pending').length} Pengajuan
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs flex items-center gap-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Telah Disetujui</span>
                    <span className="text-xl font-black text-slate-900 font-mono">
                      {accessibleLeaves.filter(lv => lv.status === 'Disetujui').length} Pengajuan
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs flex items-center gap-4">
                  <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
                    <XCircle size={20} />
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider block">Ditolak</span>
                    <span className="text-xl font-black text-slate-900 font-mono">
                      {accessibleLeaves.filter(lv => lv.status === 'Ditolak').length} Pengajuan
                    </span>
                  </div>
                </div>
              </div>

              {/* DIRECTORY EVALUATION LIST */}
              <div className="lg:col-span-3 bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="text-indigo-600" size={16} /> Portofolio & Verifikasi Cuti Rumah Sakit
                  </h3>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-black font-mono">
                    Akses: {currentStaff.division} ({currentStaff.roleInDivision})
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-100">
                  <table className="w-full text-left text-xs text-slate-600 border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-4">KARYAWAN</th>
                        <th className="py-3 px-4">DIVISI / JABATAN</th>
                        <th className="py-3 px-4">TANGGAL CUTI</th>
                        <th className="py-3 px-4">ALASAN CUTI</th>
                        <th className="py-3 px-4 text-center">STATUS & KELOLA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {accessibleLeaves.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">
                            Tidak ada pengajuan cuti yang perlu dievaluasi dalam jangkauan otoritas Anda.
                          </td>
                        </tr>
                      ) : (
                        accessibleLeaves.map(lv => {
                          const isExpanded = activeEvaluationId === lv.id;
                          const hasHrdApproved = lv.statusHrd === 'Terverifikasi';
                          const hrdStageColor = lv.statusHrd === 'Terverifikasi' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : lv.statusHrd === 'Ditolak' ? 'text-rose-600 bg-rose-50 border-rose-100' : 'text-amber-600 bg-amber-50 border-amber-100';
                          const finStageColor = lv.statusKeuangan === 'Disetujui' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : lv.statusKeuangan === 'Ditolak' ? 'text-rose-600 bg-rose-50 border-rose-100' : 'text-amber-600 bg-amber-50 border-amber-100';
                          
                          return (
                            <Fragment key={lv.id}>
                              <tr className={`hover:bg-slate-50/50 transition-all ${isExpanded ? 'bg-slate-50/30' : ''}`}>
                                <td className="py-3 px-4">
                                  <span className="font-extrabold text-slate-900 block">{lv.namaStaff}</span>
                                  <span className="text-[10px] text-slate-400 font-mono">ID: {lv.staffId}</span>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="text-[11px] font-bold text-slate-800 block">{lv.division}</span>
                                  <span className="text-[9px] bg-slate-100 text-slate-500 font-extrabold px-1.5 py-0.2 rounded uppercase tracking-wider">
                                    {lv.jenisCuti || 'Cuti Tahunan'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 font-mono text-[10px]">
                                  <span className="font-bold text-slate-700 block">{lv.tanggalMulai} s/d</span>
                                  <span className="text-slate-400">{lv.tanggalSelesai}</span>
                                </td>
                                <td className="py-3 px-4 max-w-xs text-slate-600 leading-relaxed text-[11px]">
                                  <div className="font-semibold line-clamp-2" title={lv.alasan}>{lv.alasan}</div>
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex flex-col items-center justify-center gap-1">
                                    {/* Overall Status Badge */}
                                    <span className={`px-2 py-0.5 rounded-full font-black text-[9px] tracking-wide uppercase border ${
                                      lv.status === 'Disetujui'
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                        : lv.status === 'Ditolak'
                                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                                        : 'bg-amber-100 text-amber-800 border-amber-200'
                                    }`}>
                                      {lv.status}
                                    </span>
                                    
                                    {/* Detailed Stage Flags */}
                                    <div className="flex gap-1 mt-1 text-[8px] font-bold">
                                      <span className={`px-1.5 py-0.2 rounded border ${hrdStageColor}`}>
                                        HRD: {lv.statusHrd || 'Pending'}
                                      </span>
                                      <span className={`px-1.5 py-0.2 rounded border ${finStageColor}`}>
                                        FIN: {lv.statusKeuangan || 'Pending'}
                                      </span>
                                    </div>
                                    
                                    <button
                                      onClick={() => {
                                        if (isExpanded) {
                                          setActiveEvaluationId(null);
                                        } else {
                                          setActiveEvaluationId(lv.id);
                                          setInputCatatanHrd(lv.catatanHrd || '');
                                          setInputSisaKuota(lv.sisaKuotaCuti !== undefined ? lv.sisaKuotaCuti : 12);
                                          setInputCatatanKeuangan(lv.catatanKeuangan || '');
                                          setInputGajiDipotong(lv.gajiDipotong || 'Tidak (Cuti Berbayar Penuh)');
                                          setInputNominalPotongan(lv.nominalPotongan || 0);
                                        }
                                      }}
                                      className="mt-1 text-[10px] text-indigo-600 hover:text-indigo-800 hover:underline font-black flex items-center gap-1 cursor-pointer"
                                    >
                                      {isExpanded ? 'Sembunyikan Panel ▲' : 'Kelola Detail Cuti ▼'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                              
                              {isExpanded && (
                                <tr className="bg-slate-50/70">
                                  <td colSpan={5} className="p-5 border-b border-slate-200">
                                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 animate-in fade-in duration-200">
                                      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                                          <Shield size={14} className="text-indigo-600" />
                                          Hospital Workflow: Perizinan Cuti Karyawan #{lv.id}
                                        </h4>
                                        <span className="text-[10px] text-slate-400 font-mono">Karyawan: {lv.namaStaff} ({lv.division})</span>
                                      </div>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        
                                        {/* TAHAP 1: HRD (HUMAN RESOURCES DEPARTMENT) */}
                                        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-3">
                                          <div className="flex justify-between items-center">
                                            <h5 className="text-[10px] font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1">
                                              <span>📋</span> TAHAP 1: VERIFIKASI HRD & SDM
                                            </h5>
                                            <span className={`px-1.5 py-0.5 text-[8px] font-black rounded uppercase border ${
                                              lv.statusHrd === 'Terverifikasi' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : lv.statusHrd === 'Ditolak' ? 'bg-rose-50 text-rose-800 border-rose-100' : 'bg-amber-50 text-amber-800 border-amber-100'
                                            }`}>
                                              {lv.statusHrd || 'Pending'}
                                            </span>
                                          </div>
                                          
                                          <div className="text-[11px] text-slate-600 space-y-1.5">
                                            <div><strong>Sisa Kuota Cuti Tahunan:</strong> {lv.sisaKuotaCuti !== undefined ? `${lv.sisaKuotaCuti} hari` : 'Belum ditentukan'}</div>
                                            <div><strong>Catatan Verifikasi HRD:</strong> {lv.catatanHrd || <span className="italic text-slate-400">Belum ada catatan</span>}</div>
                                            {lv.verifiedHrdOleh && (
                                              <div className="text-[10px] text-slate-400">Diverifikasi oleh: {lv.verifiedHrdOleh} pada {lv.tanggalHrd}</div>
                                            )}
                                          </div>

                                          {/* HRD Action Panel if logged-in user is HRD or Super Admin */}
                                          {(isHrdStaff || isSuperAdmin) && (lv.statusHrd === 'Pending' || lv.status === 'Pending') && (
                                            <div className="pt-2 border-t border-slate-200/60 space-y-3">
                                              <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                  <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Set Sisa Kuota (Hari)</label>
                                                  <input
                                                    type="number"
                                                    min={0}
                                                    value={inputSisaKuota}
                                                    onChange={(e) => setInputSisaKuota(Number(e.target.value))}
                                                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                                                  />
                                                </div>
                                                <div>
                                                  <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Pemeriksaan Dokumen</label>
                                                  <span className="block py-1.5 text-[10px] text-emerald-600 font-extrabold">✓ Terpenuhi</span>
                                                </div>
                                              </div>
                                              <div>
                                                <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Catatan HRD & Kepatuhan SDM</label>
                                                <textarea
                                                  rows={2}
                                                  placeholder="Sisa kuota mencukupi, dokumen pendukung valid..."
                                                  value={inputCatatanHrd}
                                                  onChange={(e) => setInputCatatanHrd(e.target.value)}
                                                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-medium resize-none"
                                                />
                                              </div>
                                              <div className="flex gap-2">
                                                <button
                                                  onClick={() => handleHrdDecision(lv.id, 'Terverifikasi', inputSisaKuota, inputCatatanHrd)}
                                                  className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] rounded-lg transition-all cursor-pointer"
                                                >
                                                  ✓ Verifikasi & Teruskan
                                                </button>
                                                <button
                                                  onClick={() => handleHrdDecision(lv.id, 'Ditolak', inputSisaKuota, inputCatatanHrd)}
                                                  className="py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] rounded-lg transition-all cursor-pointer"
                                                >
                                                  ✗ Tolak
                                                </button>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                        
                                        {/* TAHAP 2: KEUANGAN (FINANCE DEPARTMENT) */}
                                        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-3">
                                          <div className="flex justify-between items-center">
                                            <h5 className="text-[10px] font-black text-teal-900 uppercase tracking-wider flex items-center gap-1">
                                              <span>💳</span> TAHAP 2: KEPUTUSAN KEUANGAN & GAJI
                                            </h5>
                                            <span className={`px-1.5 py-0.5 text-[8px] font-black rounded uppercase border ${
                                              lv.statusKeuangan === 'Disetujui' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : lv.statusKeuangan === 'Ditolak' ? 'bg-rose-50 text-rose-800 border-rose-100' : 'bg-amber-50 text-amber-800 border-amber-100'
                                            }`}>
                                              {lv.statusKeuangan || 'Pending'}
                                            </span>
                                          </div>
                                          
                                          <div className="text-[11px] text-slate-600 space-y-1.5">
                                            <div><strong>Skema Pembayaran Gaji:</strong> {lv.gajiDipotong || 'Belum ditentukan'}</div>
                                            {lv.nominalPotongan ? (
                                              <div><strong>Nominal Potongan Tunjangan:</strong> <span className="font-bold text-rose-600 font-mono">Rp {lv.nominalPotongan.toLocaleString()}</span></div>
                                            ) : null}
                                            <div><strong>Catatan Pembayaran Keuangan:</strong> {lv.catatanKeuangan || <span className="italic text-slate-400">Belum ada catatan</span>}</div>
                                            {lv.approvedKeuanganOleh && (
                                              <div className="text-[10px] text-slate-400">Disetujui oleh: {lv.approvedKeuanganOleh} pada {lv.tanggalKeuangan}</div>
                                            )}
                                          </div>

                                          {/* Lock indicator if HRD is not verified yet */}
                                          {!hasHrdApproved && lv.statusHrd !== 'Ditolak' && (
                                            <div className="p-3 bg-amber-50 rounded-lg text-[10px] text-amber-700 font-bold border border-amber-100 flex items-center gap-1.5">
                                              🔒 Menunggu verifikasi Tahap 1 oleh HRD terlebih dahulu.
                                            </div>
                                          )}

                                          {/* Keuangan Action Panel if logged-in user is Finance/Keuangan or Super Admin */}
                                          {hasHrdApproved && (isFinanceStaff || isSuperAdmin) && (lv.statusKeuangan === 'Pending' || lv.status === 'Pending') && (
                                            <div className="pt-2 border-t border-slate-200/60 space-y-3">
                                              <div className="grid grid-cols-1 gap-2">
                                                <div>
                                                  <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Pemotongan Gaji / Tunjangan</label>
                                                  <select
                                                    value={inputGajiDipotong}
                                                    onChange={(e) => setInputGajiDipotong(e.target.value as any)}
                                                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold bg-white cursor-pointer"
                                                  >
                                                    <option value="Tidak (Cuti Berbayar Penuh)">Tidak (Cuti Berbayar Penuh)</option>
                                                    <option value="Ya (Tanpa Gaji / Potongan Tunjangan)">Ya (Tanpa Gaji / Potongan Tunjangan)</option>
                                                  </select>
                                                </div>
                                                {inputGajiDipotong === 'Ya (Tanpa Gaji / Potongan Tunjangan)' && (
                                                  <div>
                                                    <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Nominal Potongan (Rp)</label>
                                                    <input
                                                      type="number"
                                                      value={inputNominalPotongan}
                                                      onChange={(e) => setInputNominalPotongan(Number(e.target.value))}
                                                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-bold"
                                                      placeholder="Contoh: 150000"
                                                    />
                                                </div>
                                              )}
                                              </div>
                                              <div>
                                                <label className="block text-[9px] font-black text-slate-500 uppercase mb-1">Catatan Keuangan & Payroll</label>
                                                <textarea
                                                  rows={2}
                                                  placeholder="Sesuai ketentuan, slip gaji akan disesuaikan otomatis..."
                                                  value={inputCatatanKeuangan}
                                                  onChange={(e) => setInputCatatanKeuangan(e.target.value)}
                                                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-medium resize-none"
                                                />
                                              </div>
                                              <div className="flex gap-2">
                                                <button
                                                  onClick={() => handleKeuanganDecision(lv.id, 'Disetujui', inputGajiDipotong, inputNominalPotongan, inputCatatanKeuangan)}
                                                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[10px] rounded-lg transition-all cursor-pointer"
                                                >
                                                  ✓ Setujui Cuti Akhir
                                                </button>
                                                <button
                                                  onClick={() => handleKeuanganDecision(lv.id, 'Ditolak', inputGajiDipotong, inputNominalPotongan, inputCatatanKeuangan)}
                                                  className="py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] rounded-lg transition-all cursor-pointer"
                                                >
                                                  ✗ Tolak
                                                </button>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                        
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </Fragment>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            {/* ENTIRE ATTENDANCES DIRECTORY LISTING */}
            <div className="lg:col-span-3 bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="text-indigo-600" size={16} /> Seluruh Riwayat Absensi Staff ({isSuperAdmin ? 'Semua Divisi' : currentStaff.division})
                </span>
              </h3>

              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-2.5 px-4">KARYAWAN</th>
                      <th className="py-2.5 px-4">DIVISI</th>
                      <th className="py-2.5 px-4">TANGGAL</th>
                      <th className="py-2.5 px-4">JAM MASUK</th>
                      <th className="py-2.5 px-4">JAM PULANG</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendances.filter(att => isSuperAdmin || att.division === currentStaff.division).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400 font-medium">
                          Belum ada data absensi hari ini.
                        </td>
                      </tr>
                    ) : (
                      attendances
                        .filter(att => isSuperAdmin || att.division === currentStaff.division)
                        .map(att => (
                          <tr key={att.id} className="hover:bg-slate-50/50">
                            <td className="py-2.5 px-4">
                              <span className="font-extrabold text-slate-800 block">{att.namaStaff}</span>
                              <span className="text-[10px] text-slate-400 font-mono">ID: {att.staffId}</span>
                            </td>
                            <td className="py-2.5 px-4 font-semibold text-slate-700">{att.division}</td>
                            <td className="py-2.5 px-4 font-mono font-bold text-slate-800">{att.tanggal}</td>
                            <td className="py-2.5 px-4 font-mono">{att.clockIn}</td>
                            <td className="py-2.5 px-4 font-mono text-indigo-600 font-bold">
                              {att.clockOut || <span className="text-amber-500 text-[10px] font-bold italic">Sedang Tugas</span>}
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      );
    })()}

    </div>
  );
}
