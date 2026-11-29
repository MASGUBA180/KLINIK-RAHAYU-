import { useState } from 'react';
import { SecurityAuditLog } from '../types';
import { 
  ShieldCheck, 
  ShieldAlert, 
  History, 
  Trash2, 
  Lock, 
  Key, 
  Eye, 
  EyeOff, 
  UserCheck, 
  Search, 
  Activity, 
  Fingerprint, 
  Server,
  Zap
} from 'lucide-react';

interface SecurityDashboardProps {
  logs: SecurityAuditLog[];
  onClearLogs: () => void;
  onSimulateAttack: (type: 'BRUTE_FORCE' | 'UNAUTHORIZED_ACCESS' | 'SENSITIF_READ') => void;
  themeColor: string;
}

export default function SecurityDashboard({
  logs,
  onClearLogs,
  onSimulateAttack,
  themeColor,
}: SecurityDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUKSES' | 'GAGAL' | 'SENSITIF'>('ALL');
  const [showTester, setShowTester] = useState(false);

  const getStatusBadge = (status: 'SUKSES' | 'GAGAL' | 'SENSITIF') => {
    switch (status) {
      case 'SUKSES':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">SUKSES</span>;
      case 'GAGAL':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-rose-50 text-rose-700 border border-rose-100 animate-pulse">GAGAL</span>;
      case 'SENSITIF':
        return <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-50 text-amber-700 border border-amber-100">SENSITIF</span>;
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return log.status === statusFilter && matchesSearch;
  });

  const getThemeBgClass = () => {
    if (themeColor === 'emerald') return 'bg-emerald-600 border-emerald-600';
    if (themeColor === 'indigo') return 'bg-indigo-600 border-indigo-600';
    if (themeColor === 'teal') return 'bg-teal-600 border-teal-600';
    return 'bg-orange-600 border-orange-600';
  };

  const getThemeTextClass = () => {
    if (themeColor === 'emerald') return 'text-emerald-600';
    if (themeColor === 'indigo') return 'text-indigo-600';
    if (themeColor === 'teal') return 'text-teal-600';
    return 'text-orange-600';
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Status Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Card 1: Local Storage Encryption */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-xs flex items-start gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <Lock size={20} />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Penyimpanan Data</h4>
            <p className="text-sm font-black text-slate-900 mt-1">Enkripsi Berbasis XOR</p>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-emerald-600 font-bold">
              <ShieldCheck size={12} />
              <span>LocalStorage Terproteksi</span>
            </div>
          </div>
        </div>

        {/* Card 2: Login Double Verification */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-xs flex items-start gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <Fingerprint size={20} />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Login Pasien</h4>
            <p className="text-sm font-black text-slate-900 mt-1">NIK + Tanggal Lahir</p>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-indigo-600 font-bold">
              <ShieldCheck size={12} />
              <span>Double-Factor Active</span>
            </div>
          </div>
        </div>

        {/* Card 3: Masking & Privacy Protection */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-xs flex items-start gap-4">
          <div className="p-3 rounded-xl bg-teal-50 text-teal-600 shrink-0">
            <EyeOff size={20} />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Keamanan UI</h4>
            <p className="text-sm font-black text-slate-900 mt-1">Sensor NIK & Telp</p>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-teal-600 font-bold">
              <ShieldCheck size={12} />
              <span>Masking Aktif</span>
            </div>
          </div>
        </div>

        {/* Card 4: Brute-Force & Timeout */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-xs flex items-start gap-4">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-600 shrink-0">
            <Activity size={20} />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Proteksi Sesi</h4>
            <p className="text-sm font-black text-slate-900 mt-1">Lockout + Auto-Logout</p>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-orange-600 font-bold">
              <ShieldCheck size={12} />
              <span>Timeout 10 Menit</span>
            </div>
          </div>
        </div>

      </div>

      {/* 2. Security Configuration Status Details & Simulation Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Kolom Kiri: Detil Proteksi */}
        <div className="lg:col-span-7 bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <ShieldCheck className="text-emerald-600" size={18} />
                Status Proteksi Keamanan Sistem (HMS Security Shield)
              </h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Konfigurasi kepatuhan privasi rekam medis (HIPAA & Regulasi Kemenkes RI No. 24/2022).
              </p>
            </div>
          </div>

          <div className="space-y-4">
            
            {/* Item 1 */}
            <div className="flex items-start justify-between p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 
                  LocalStorage Data Obfuscation & Cipher
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed max-w-lg">
                  Mengamankan rekam medis harian, data personal pasien, akun staff, dan log rekapitulasi dari pembacaan langsung di Developer Tools browser.
                </p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-black rounded-lg bg-emerald-500 text-white shadow-sm">AKTIF & AMAN</span>
            </div>

            {/* Item 2 */}
            <div className="flex items-start justify-between p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span> 
                  Double-Verification Portal Pasien
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed max-w-lg">
                  Pasien wajib memasukkan NIK 16-digit **dan** Tanggal Lahir yang valid. Mencegah pihak luar yang sekadar menebak nomor NIK untuk mengintip diagnosa.
                </p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-black rounded-lg bg-emerald-500 text-white shadow-sm">AKTIF & AMAN</span>
            </div>

            {/* Item 3 */}
            <div className="flex items-start justify-between p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-500"></span> 
                  Dynamic Sensitive Data Masking (UI)
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed max-w-lg">
                  Menyembunyikan sebagian angka KTP/NIK pasien (`3174**********12`) dan nomor telepon di layar tabel agar tidak disalahgunakan pengunjung rumah sakit.
                </p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-black rounded-lg bg-emerald-500 text-white shadow-sm">AKTIF & AMAN</span>
            </div>

            {/* Item 4 */}
            <div className="flex items-start justify-between p-3.5 bg-slate-50/70 border border-slate-100 rounded-2xl">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span> 
                  Brute Force Lockout & Inactivity Timer
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed max-w-lg">
                  Mengunci login staff selama 30 detik setelah 3 kegagalan PIN berturut-turut, serta otomatis me-logout sesi jika tidak terdeteksi mouse/keyboard selama 10 menit.
                </p>
              </div>
              <span className="px-2.5 py-1 text-[10px] font-black rounded-lg bg-emerald-500 text-white shadow-sm">AKTIF & AMAN</span>
            </div>

          </div>
        </div>

        {/* Kolom Kanan: Simulator Keamanan */}
        <div className="lg:col-span-5 bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Zap className="text-orange-500 animate-pulse" size={18} />
              Simulator Keamanan (Security Sandbox)
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Uji ketahanan sistem keamanan siber HMS Klinik Rahayu dari berbagai ancaman serangan umum.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            
            <button
              onClick={() => onSimulateAttack('BRUTE_FORCE')}
              className="w-full p-3 bg-red-50 hover:bg-red-100/80 border border-red-100 text-red-700 rounded-xl font-bold text-xs text-left transition-all active:scale-98 flex items-center gap-3 cursor-pointer"
            >
              <div className="p-1.5 bg-red-600 text-white rounded-lg">
                <Lock size={12} />
              </div>
              <div>
                <span className="block font-black">Simulasikan Serangan Brute-Force PIN</span>
                <span className="text-[10px] text-slate-500 font-normal">Mencoba menebak PIN admin acak secara berulang.</span>
              </div>
            </button>

            <button
              onClick={() => onSimulateAttack('UNAUTHORIZED_ACCESS')}
              className="w-full p-3 bg-amber-50 hover:bg-amber-100/80 border border-amber-100 text-amber-800 rounded-xl font-bold text-xs text-left transition-all active:scale-98 flex items-center gap-3 cursor-pointer"
            >
              <div className="p-1.5 bg-amber-500 text-white rounded-lg">
                <ShieldAlert size={12} />
              </div>
              <div>
                <span className="block font-black">Simulasikan Tebak NIK Pasien</span>
                <span className="text-[10px] text-slate-500 font-normal">Mencoba menembus rekam medis pasien bermodalkan NIK saja.</span>
              </div>
            </button>

            <button
              onClick={() => onSimulateAttack('SENSITIF_READ')}
              className="w-full p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-xl font-bold text-xs text-left transition-all active:scale-98 flex items-center gap-3 cursor-pointer"
            >
              <div className="p-1.5 bg-slate-800 text-white rounded-lg">
                <Server size={12} />
              </div>
              <div>
                <span className="block font-black">Uji Enkripsi DevTools LocalStorage</span>
                <span className="text-[10px] text-slate-500 font-normal">Memeriksa apakah data rekam medis di database terenkripsi aman.</span>
              </div>
            </button>

          </div>

          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-[10px] text-slate-500 space-y-1">
            <p className="font-extrabold text-slate-700 flex items-center gap-1">
              <Server size={12} /> Server Host IP: 44.183.251.61
            </p>
            <p>Setiap serangan simulasi di atas akan secara otomatis dicatat dalam log audit keamanan dan diblokir oleh subsistem pertahanan HMS.</p>
          </div>
        </div>

      </div>

      {/* 3. Real-time Audit Logs Panel */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <History className="text-orange-600 animate-spin-slow" size={18} />
              Log Audit Aktivitas Sensitif & Keamanan (Audit Trail)
            </h3>
            <p className="text-[11px] text-slate-500 font-semibold">
              Merekam secara real-time seluruh aktivitas operasional yang melibatkan data rekam medis sensitif.
            </p>
          </div>
          
          <button
            onClick={onClearLogs}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <Trash2 size={13} />
            Hapus Semua Log
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
          
          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Cari aktor, aksi, atau detail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 pl-9 pr-4 py-1.5 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 font-medium"
            />
          </div>

          {/* Status filters */}
          <div className="flex bg-white p-1 rounded-xl border border-slate-200/60 text-xs font-bold gap-1 w-full sm:w-auto overflow-x-auto">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                statusFilter === 'ALL' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Semua ({logs.length})
            </button>
            <button
              onClick={() => setStatusFilter('SUKSES')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                statusFilter === 'SUKSES' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              Sukses ({logs.filter(l => l.status === 'SUKSES').length})
            </button>
            <button
              onClick={() => setStatusFilter('GAGAL')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                statusFilter === 'GAGAL' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              Gagal ({logs.filter(l => l.status === 'GAGAL').length})
            </button>
            <button
              onClick={() => setStatusFilter('SENSITIF')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                statusFilter === 'SENSITIF' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'text-slate-500 hover:text-slate-850'
              }`}
            >
              Sensitif ({logs.filter(l => l.status === 'SENSITIF').length})
            </button>
          </div>

        </div>

        {/* Table of logs */}
        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                <th className="py-3 px-4 font-extrabold">Waktu Audit</th>
                <th className="py-3 px-4 font-extrabold">Aktor / Pengguna</th>
                <th className="py-3 px-4 font-extrabold">Jenis Aktivitas</th>
                <th className="py-3 px-4 font-extrabold">IP Server</th>
                <th className="py-3 px-4 font-extrabold">Status</th>
                <th className="py-3 px-4 font-extrabold">Deskripsi Kejadian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-55/30 transition-all font-medium text-slate-700">
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500 font-mono text-[11px]">{log.timestamp}</td>
                    <td className="py-3 px-4 whitespace-nowrap font-bold text-slate-800">{log.actor}</td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-600 font-extrabold">{log.action}</td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-500">{log.ip}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{getStatusBadge(log.status)}</td>
                    <td className="py-3 px-4 text-slate-600 leading-normal max-w-sm">{log.details}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-bold">
                    Tidak ada catatan log audit keamanan yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
