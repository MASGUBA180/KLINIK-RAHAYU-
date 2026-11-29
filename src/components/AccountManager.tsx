import { useState, FormEvent } from 'react';
import { AdminAccount } from '../types';
import { 
  UserPlus, 
  Key, 
  Edit, 
  Trash2, 
  ShieldCheck, 
  Users, 
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  X
} from 'lucide-react';

interface AccountManagerProps {
  accounts: AdminAccount[];
  onAddAccount: (newAcc: AdminAccount) => boolean | string;
  onUpdateAccount: (oldId: string, updatedAcc: AdminAccount) => boolean | string;
  onDeleteAccount: (id: string) => void;
}

export default function AccountManager({
  accounts,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
}: AccountManagerProps) {
  // Add Account form states
  const [id, setId] = useState('');
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [namaStaff, setNamaStaff] = useState('');
  const [division, setDivision] = useState('Poli Umum');
  const [roleInDivision, setRoleInDivision] = useState<'Karu' | 'Anggota'>('Anggota');
  
  // Edit Account states
  const [editingAccount, setEditingAccount] = useState<AdminAccount | null>(null);
  const [editId, setEditId] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editNamaStaff, setEditNamaStaff] = useState('');
  const [editDivision, setEditDivision] = useState('Poli Umum');
  const [editRoleInDivision, setEditRoleInDivision] = useState<'Karu' | 'Anggota'>('Anggota');
  
  // Reset Password states
  const [resettingAccount, setResettingAccount] = useState<AdminAccount | null>(null);
  const [newPin, setNewPin] = useState('');

  // Notification states
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setSuccessMsg('');
    setTimeout(() => setErrorMsg(''), 5000);
  };

  const resetAddForm = () => {
    // Generate next ID default suggestion
    const nextNum = accounts.length + 1;
    const padded = String(nextNum).padStart(3, '0');
    setId(`ADM-${padded}`);
    setUsername('');
    setPin('1234');
    setNamaStaff('');
    setDivision('Poli Umum');
    setRoleInDivision('Anggota');
  };

  // Prepopulate ID suggestion on mount/load if empty
  if (!id && accounts.length > 0) {
    const nextNum = accounts.length + 1;
    const padded = String(nextNum).padStart(3, '0');
    setId(`ADM-${padded}`);
  }

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !username.trim() || !pin.trim() || !namaStaff.trim()) {
      showError('Semua kolom harus diisi dengan lengkap.');
      return;
    }

    const cleanUsername = username.trim().toLowerCase();
    
    // Check duplication of ID or Username
    if (accounts.some(acc => acc.id.toUpperCase() === id.trim().toUpperCase())) {
      showError(`ID Admin "${id}" sudah terdaftar! Gunakan ID yang berbeda.`);
      return;
    }
    if (accounts.some(acc => acc.username.toLowerCase() === cleanUsername)) {
      showError(`Username "@${username}" sudah terpakai! Gunakan username lain.`);
      return;
    }

    const newAcc: AdminAccount = {
      id: id.trim().toUpperCase(),
      username: cleanUsername,
      pin: pin.trim(),
      namaStaff: namaStaff.trim(),
      division,
      roleInDivision,
    };

    const result = onAddAccount(newAcc);
    if (result === true) {
      showSuccess(`Akun staff "${newAcc.namaStaff}" berhasil dibuat!`);
      resetAddForm();
    } else {
      showError(typeof result === 'string' ? result : 'Gagal menambahkan akun.');
    }
  };

  const handleEditClick = (acc: AdminAccount) => {
    setEditingAccount(acc);
    setEditId(acc.id);
    setEditUsername(acc.username);
    setEditNamaStaff(acc.namaStaff);
    setEditDivision(acc.division);
    setEditRoleInDivision(acc.roleInDivision || 'Anggota');
    setResettingAccount(null); // Close reset password if open
  };

  const handleEditSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;

    if (!editId.trim() || !editUsername.trim() || !editNamaStaff.trim()) {
      showError('Semua kolom edit harus diisi.');
      return;
    }

    const cleanUsername = editUsername.trim().toLowerCase();

    // Check duplicate ID (if changed)
    if (editId.trim().toUpperCase() !== editingAccount.id && accounts.some(acc => acc.id.toUpperCase() === editId.trim().toUpperCase())) {
      showError(`ID Admin "${editId}" sudah terdaftar pada akun lain.`);
      return;
    }

    // Check duplicate username (if changed)
    if (cleanUsername !== editingAccount.username && accounts.some(acc => acc.username.toLowerCase() === cleanUsername)) {
      showError(`Username "@${editUsername}" sudah digunakan oleh staff lain.`);
      return;
    }

    const updated: AdminAccount = {
      ...editingAccount,
      id: editId.trim().toUpperCase(),
      username: cleanUsername,
      namaStaff: editNamaStaff.trim(),
      division: editDivision,
      roleInDivision: editRoleInDivision,
    };

    const result = onUpdateAccount(editingAccount.id, updated);
    if (result === true) {
      showSuccess(`Akun ID "${editingAccount.id}" berhasil diperbarui.`);
      setEditingAccount(null);
    } else {
      showError(typeof result === 'string' ? result : 'Gagal memperbarui akun.');
    }
  };

  const handleResetPasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!resettingAccount) return;

    if (!newPin.trim()) {
      showError('PIN sandi baru tidak boleh kosong.');
      return;
    }

    const updated: AdminAccount = {
      ...resettingAccount,
      pin: newPin.trim()
    };

    const result = onUpdateAccount(resettingAccount.id, updated);
    if (result === true) {
      showSuccess(`PIN Sandi untuk staff "${resettingAccount.namaStaff}" berhasil direset.`);
      setResettingAccount(null);
      setNewPin('');
    } else {
      showError(typeof result === 'string' ? result : 'Gagal mereset sandi.');
    }
  };

  const handleDeleteClick = (acc: AdminAccount) => {
    if (acc.username === 'admin') {
      showError('Akun root "admin" (Super Admin default) tidak diperbolehkan untuk dihapus!');
      return;
    }

    if (window.confirm(`Apakah Anda yakin ingin menghapus akun staff "${acc.namaStaff}" (ID: ${acc.id})?\nStaff ini tidak akan bisa login lagi.`)) {
      onDeleteAccount(acc.id);
      showSuccess(`Akun "${acc.namaStaff}" telah berhasil dihapus.`);
      if (editingAccount?.id === acc.id) setEditingAccount(null);
      if (resettingAccount?.id === acc.id) setResettingAccount(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Users className="text-orange-600 animate-pulse" size={20} />
              Manajemen Hak Akses & Akun Staff Klinik
            </h3>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Sebagai Super Admin, Anda berhak penuh untuk mendaftarkan akun staff baru, mereset kata sandi (PIN), dan merubah kode ID Admin penugasan agar selaras dengan kredensial fisik rumah sakit.
            </p>
          </div>
          <div className="shrink-0 bg-orange-50 text-orange-700 font-extrabold text-xs px-3.5 py-2 rounded-xl border border-orange-100/50 flex items-center gap-1.5 self-start sm:self-center">
            <ShieldCheck size={14} /> {accounts.length} Akun Terdaftar
          </div>
        </div>
      </div>

      {/* Notifications bar */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-2xl font-bold flex items-center gap-2 animate-fade-in shadow-xs">
          <CheckCircle2 size={16} className="text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs rounded-2xl font-bold flex items-center gap-2 animate-fade-in shadow-xs">
          <AlertCircle size={16} className="text-red-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Column 1: Add / Edit Account Form */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* 1. EDIT ACCOUNT FORM */}
          {editingAccount && (
            <div className="bg-white border-2 border-orange-500 rounded-3xl p-6 shadow-md animate-fade-in space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Edit className="text-orange-600" size={18} />
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Ubah Data Admin</h4>
                    <p className="text-[10px] text-slate-400">ID Awal: {editingAccount.id}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setEditingAccount(null)}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                {/* ID Admin */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    ID Admin / Staff <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editId}
                    onChange={(e) => setEditId(e.target.value)}
                    placeholder="Contoh: ADM-001"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-mono font-bold text-slate-800"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">ID ini digunakan untuk audit identitas staff.</p>
                </div>

                {/* Nama Staff */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Nama Lengkap Staff <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editNamaStaff}
                    onChange={(e) => setEditNamaStaff(e.target.value)}
                    placeholder="Contoh: dr. Budi Raharjo"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-medium text-slate-800"
                  />
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Username Login <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value.replace(/\s+/g, ''))}
                    placeholder="Contoh: budi_dr"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-mono font-bold text-slate-800"
                  />
                </div>

                {/* Division Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Divisi Penugasan / Hak Akses
                  </label>
                  <select
                    value={editDivision}
                    onChange={(e) => setEditDivision(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-800 cursor-pointer"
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
                    <option value="HRD (Human Resources / SDM)">HRD (Human Resources / SDM)</option>
                    <option value="Keuangan / Akuntansi">Keuangan / Akuntansi</option>
                    <option value="Lain-lain / Penunjang Umum">Lain-lain / Penunjang Umum</option>
                  </select>
                </div>

                {/* Peran / Jabatan Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Jabatan di Divisi <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editRoleInDivision}
                    onChange={(e) => setEditRoleInDivision(e.target.value as 'Karu' | 'Anggota')}
                    className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <option value="Anggota">Anggota (Staff Biasa)</option>
                    <option value="Karu">Karu (Kepala Ruangan / Penanggung Jawab)</option>
                  </select>
                  <p className="text-[9px] text-slate-400 mt-1">Kepala Ruangan (Karu) berwenang memantau & menyetujui absensi/cuti staff di divisinya.</p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer text-center"
                  >
                    Simpan Perubahan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAccount(null)}
                    className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 2. RESET PASSWORD FORM */}
          {resettingAccount && (
            <div className="bg-white border-2 border-indigo-600 rounded-3xl p-6 shadow-md animate-fade-in space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Key className="text-indigo-600 animate-bounce" size={18} />
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Reset PIN / Sandi</h4>
                    <p className="text-[10px] text-slate-400">Staff: {resettingAccount.namaStaff}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setResettingAccount(null)}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                    PIN / Sandi Baru <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="Masukkan sandi atau angka PIN baru"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-xs font-mono font-black tracking-widest text-slate-800"
                  />
                  <p className="text-[9px] text-slate-400 mt-1">Gunakan kombinasi yang aman tetapi mudah diingat staff.</p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer text-center"
                  >
                    Reset Sandi Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setResettingAccount(null)}
                    className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* 3. ADD NEW ACCOUNT FORM */}
          <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <UserPlus size={16} className="text-orange-600" /> Registrasi Akun Staff Baru
            </h4>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              {/* ID Admin */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  ID Admin / Kode Staff <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder="Contoh: ADM-005"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-mono font-bold text-slate-800"
                />
                <p className="text-[9px] text-slate-400 mt-1">Kode identifikasi unik untuk rekam jejak tindakan.</p>
              </div>

              {/* Nama Staff */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Nama Lengkap Staff <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaStaff}
                  onChange={(e) => setNamaStaff(e.target.value)}
                  placeholder="Nama lengkap & gelar..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-medium text-slate-800"
                />
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Username Login <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                  placeholder="Gunakan huruf kecil & tanpa spasi"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-mono font-semibold text-slate-800"
                />
              </div>

              {/* PIN / Sandi */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Sandi PIN Akses <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="PIN angka atau kata sandi..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs font-mono font-extrabold tracking-wider text-slate-800"
                />
              </div>

              {/* Division Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Divisi Kerja / Poli Tugas
                </label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-800 cursor-pointer"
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
                  <option value="HRD (Human Resources / SDM)">HRD (Human Resources / SDM)</option>
                  <option value="Keuangan / Akuntansi">Keuangan / Akuntansi</option>
                  <option value="Lain-lain / Penunjang Umum">Lain-lain / Penunjang Umum</option>
                </select>
              </div>

              {/* Jabatan Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Jabatan di Divisi <span className="text-rose-500">*</span>
                </label>
                <select
                  value={roleInDivision}
                  onChange={(e) => setRoleInDivision(e.target.value as 'Karu' | 'Anggota')}
                  className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  <option value="Anggota">Anggota (Staff Biasa)</option>
                  <option value="Karu">Karu (Kepala Ruangan / Penanggung Jawab)</option>
                </select>
                <p className="text-[9px] text-slate-400 mt-1">Jabatan ini menentukan hak kelola pengajuan absen & cuti divisi.</p>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus size={14} /> Daftarkan Akun Baru
              </button>
            </form>
          </div>

        </div>

        {/* Column 2: Accounts Directory Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <Users size={16} className="text-orange-600" /> Direktori Akun Staff Terdaftar
            </h4>

            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                    <th className="py-3.5 px-4 font-extrabold text-slate-700">ID ADMIN</th>
                    <th className="py-3.5 px-4 font-extrabold text-slate-700">NAMA STAFF</th>
                    <th className="py-3.5 px-4 font-extrabold text-slate-700">CREDENTIALS</th>
                    <th className="py-3.5 px-4 font-extrabold text-slate-700">DIVISI TUGAS</th>
                    <th className="py-3.5 px-4 font-extrabold text-slate-700 text-center">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {accounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* ID Admin */}
                      <td className="py-3 px-4 font-bold font-mono text-slate-900 text-[11px]">
                        {acc.id}
                      </td>

                      {/* Nama Staff */}
                      <td className="py-3 px-4">
                        <span className="font-extrabold text-slate-900 block">{acc.namaStaff}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider inline-block ${
                            acc.roleInDivision === 'Karu'
                              ? 'bg-red-50 text-red-600 border border-red-100'
                              : 'bg-blue-50 text-blue-600 border border-blue-100'
                          }`}>
                            {acc.roleInDivision === 'Karu' ? 'Karu' : 'Anggota'}
                          </span>
                          <span className="text-[10px] text-slate-400">Terdaftar Aman</span>
                        </div>
                      </td>

                      {/* Username & PIN */}
                      <td className="py-3 px-4 space-y-1">
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-400 font-medium">User:</span>
                          <span className="font-mono font-bold text-slate-700">@{acc.username}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-400 font-medium">PIN:</span>
                          <span className="font-mono font-extrabold text-indigo-600 bg-indigo-50 px-1 rounded text-[10px]">
                            {acc.pin}
                          </span>
                        </div>
                      </td>

                      {/* Division */}
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] tracking-wide inline-block ${
                          acc.division === 'Semua Divisi' 
                            ? 'bg-orange-50 text-orange-700 border border-orange-100/60'
                            : acc.division === 'Kasir & Billing'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/60'
                            : 'bg-slate-100 text-slate-700 border border-slate-200/50'
                        }`}>
                          {acc.division}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          {/* Edit Details Button */}
                          <button
                            onClick={() => handleEditClick(acc)}
                            className="p-1.5 hover:bg-slate-100 hover:text-orange-600 text-slate-400 rounded-lg transition-all cursor-pointer"
                            title="Edit ID & Detail Akun"
                          >
                            <Edit size={13} />
                          </button>

                          {/* Reset Password Button */}
                          <button
                            onClick={() => {
                              setResettingAccount(acc);
                              setNewPin(acc.pin);
                              setEditingAccount(null); // Close Edit if open
                            }}
                            className="p-1.5 hover:bg-indigo-50 hover:text-indigo-600 text-slate-400 rounded-lg transition-all cursor-pointer"
                            title="Reset PIN Sandi"
                          >
                            <Key size={13} />
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => handleDeleteClick(acc)}
                            disabled={acc.username === 'admin'}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                              acc.username === 'admin'
                                ? 'text-slate-200 cursor-not-allowed'
                                : 'hover:bg-red-50 hover:text-red-600 text-slate-400'
                            }`}
                            title="Hapus Akun Staff"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick Audit Logs Alert */}
            <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl text-[10px] text-amber-800 flex items-start gap-1.5">
              <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
              <span>
                <b>Audit Keamanan:</b> Harap catat atau konfirmasikan ID Admin dengan staff medis sebelum melakukan modifikasi. Sesi login staff aktif akan menyesuaikan dengan direktori baru secara real-time.
              </span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
