import { useState } from 'react';
import { Pasien } from '../types';
import { Search, Filter, Stethoscope, CreditCard, Trash2, Calendar, ClipboardCheck, ArrowUpRight, Printer, X, FileText, QrCode } from 'lucide-react';

interface PatientTableProps {
  patients: Pasien[];
  onOpenDiagnosis: (patient: Pasien) => void;
  onOpenCheckout: (patient: Pasien) => void;
  onDeleteLog: (id: number) => void;
  currentDivision?: string;
  onTransferPatient?: (id: number, newKamar: string) => void;
  onOpenIdCard?: (patient: Pasien) => void;
}

export default function PatientTable({
  patients,
  onOpenDiagnosis,
  onOpenCheckout,
  onDeleteLog,
  currentDivision = 'Semua Divisi',
  onTransferPatient,
  onOpenIdCard,
}: PatientTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Dirawat' | 'Keluar / Sembuh'>('All');
  const [roomFilter, setRoomFilter] = useState<string>('All');
  const [onlyMyDivision, setOnlyMyDivision] = useState(currentDivision !== 'Semua Divisi');
  const [selectedSummaryPatient, setSelectedSummaryPatient] = useState<Pasien | null>(null);
  const [activePrintTab, setActivePrintTab] = useState<'summary' | 'rujukan' | 'resume_ranap'>('summary');
  const [transferringPatient, setTransferringPatient] = useState<Pasien | null>(null);
  const [selectedNewRoom, setSelectedNewRoom] = useState<string>('');
  const [unmaskedPatientNiks, setUnmaskedPatientNiks] = useState<Record<number, boolean>>({});

  // Match helper to see if patient belongs to staff's division
  const isPatientInDivision = (patientKamar: string, staffDivision: string) => {
    if (staffDivision === 'Semua Divisi' || staffDivision === 'Admin Pendaftaran' || staffDivision === 'Farmasi') return true;
    if (staffDivision === 'Rawat Inap VIP / Kelas 1-3') {
      return patientKamar.includes('Rawat Inap') || patientKamar.includes('Kelas') || patientKamar.includes('VIP');
    }
    if (staffDivision === 'Kasir & Billing') {
      return true; // Kasir handles everything
    }
    // E.g. "Poli Umum" match "Poli Umum"
    const cleanedStaff = staffDivision.replace(/poli\s+/gi, '').toLowerCase().trim();
    const cleanedPatient = patientKamar.toLowerCase();
    return cleanedPatient.includes(cleanedStaff);
  };

  // Filter & Search logic
  const filteredPatients = patients
    .filter((p) => {
      const matchSearch =
        p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nik.includes(searchTerm);
      const matchStatus = statusFilter === 'All' ? true : p.status === statusFilter;
      let matchRoom = true;
      if (roomFilter !== 'All') {
        if (roomFilter === 'IGD') {
          matchRoom = p.kamar.includes('IGD');
        } else if (roomFilter === 'Rawat Jalan') {
          matchRoom = p.kamar.includes('Poli') || p.kamar.includes('Rawat Jalan') || p.kamar === 'IGD (Instalasi Gawat Darurat)';
        } else if (roomFilter === 'Rawat Inap') {
          matchRoom = p.kamar.includes('Rawat Inap') || p.kamar.includes('Kelas') || p.kamar.includes('VIP');
        } else {
          matchRoom = p.kamar.includes(roomFilter);
        }
      }
      
      const matchDiv = onlyMyDivision ? isPatientInDivision(p.kamar, currentDivision) : true;
      
      return matchSearch && matchStatus && matchRoom && matchDiv;
    })
    // Sort active patient to the top (status === 'Dirawat' first), then newest first
    .sort((a, b) => {
      if (a.status === 'Dirawat' && b.status !== 'Dirawat') return -1;
      if (a.status !== 'Dirawat' && b.status === 'Dirawat') return 1;
      return b.id - a.id;
    });

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header with Search & Filters */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck size={20} className="text-orange-600" />
              2. Data Monitor Pasien (Database Real-time)
            </h2>
            <p className="text-xs text-slate-500">Log sinkronisasi rekam medis otomatis</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {currentDivision !== 'Semua Divisi' && (
              <span className="px-2.5 py-1 bg-amber-50 text-amber-800 text-[10px] font-bold rounded-full border border-amber-100">
                Divisi: {currentDivision}
              </span>
            )}
            <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs font-semibold rounded-full border border-orange-100">
              {filteredPatients.length} Pasien Terpilih
            </span>
          </div>
        </div>

        {/* Division Filter Toggle for Staff */}
        {currentDivision !== 'Semua Divisi' && (
          <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center justify-between text-xs shadow-xs">
            <span className="text-slate-600 font-medium">
              Sesi divisi aktif: <b className="text-slate-800">{currentDivision}</b>. Batasi daftar pasien sesuai tugas Anda?
            </span>
            <button
              onClick={() => setOnlyMyDivision(!onlyMyDivision)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                onlyMyDivision
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {onlyMyDivision ? '✓ Terbatas Divisi Saya' : 'Tampilkan Semua Divisi'}
            </button>
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Cari Nama / NIK..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs text-slate-900"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs text-slate-800 cursor-pointer"
            >
              <option value="All">Semua Status</option>
              <option value="Dirawat">Sedang Dirawat</option>
              <option value="Keluar / Sembuh">Sudah Keluar / Sembuh</option>
            </select>
          </div>

          {/* Room Filter */}
          <select
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs text-slate-800 cursor-pointer"
          >
            <option value="All">Semua Layanan / Ruangan</option>
            <option value="IGD">IGD (Gawat Darurat)</option>
            <option value="Rawat Jalan">Rawat Jalan / Poli</option>
            <option value="Rawat Inap">Rawat Inap</option>
          </select>
        </div>
      </div>

      {/* Patients Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm text-slate-500">
          <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3.5">Waktu Masuk / Keluar</th>
              <th className="px-6 py-3.5">Nama & NIK</th>
              <th className="px-6 py-3.5">Kamar / Tindakan</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Tindakan / Billing Kasir</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredPatients.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <ClipboardCheck size={32} className="text-slate-300" />
                    <p className="text-sm font-medium">Belum ada data pasien cocok</p>
                    <p className="text-xs text-slate-400">Tambahkan pasien baru di menu registrasi kiri</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredPatients.map((pasien) => {
                const isActive = pasien.status === 'Dirawat';
                return (
                  <tr
                    key={pasien.id}
                    className={`hover:bg-slate-50/50 transition-colors ${
                      isActive ? 'bg-orange-50/10' : ''
                    }`}
                  >
                    {/* Entry & Exit Timestamps */}
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      <div className="flex flex-col gap-1 text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                          Masuk: {pasien.waktuMasuk}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                          Keluar: {pasien.waktuKeluar}
                        </span>
                      </div>
                    </td>

                     {/* Patient identity */}
                    <td className="px-6 py-4.5">
                      <div className="max-w-[200px]">
                        <p className="font-bold text-slate-900 truncate" title={pasien.nama}>
                          {pasien.nama}
                        </p>
                        <p className="text-xs text-slate-400 font-mono tracking-tight mt-0.5 flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 w-fit">
                          <span>NIK: {unmaskedPatientNiks[pasien.id] ? pasien.nik : `${pasien.nik.substring(0, 4)}**********${pasien.nik.substring(12)}`}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setUnmaskedPatientNiks(prev => ({
                                ...prev,
                                [pasien.id]: !prev[pasien.id]
                              }));
                            }}
                            className="p-0.5 text-slate-400 hover:text-slate-600 rounded transition-all cursor-pointer"
                            title={unmaskedPatientNiks[pasien.id] ? "Sembunyikan NIK" : "Tampilkan NIK"}
                          >
                            {unmaskedPatientNiks[pasien.id] ? (
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 5.603A9.814 9.814 0 0012 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M21 21l-18-18m11.168 11.168A3.996 3.996 0 0015 12a3.996 3.996 0 00-3.168-3.168" /></svg>
                            ) : (
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            )}
                          </button>
                        </p>
                      </div>
                    </td>

                    {/* Room & Diagnosis/Treatment details */}
                    <td className="px-6 py-4.5">
                      <div className="max-w-[220px] text-left">
                        <div className="flex items-center flex-wrap gap-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            {pasien.kamar}
                          </span>
                          {isActive && (currentDivision === 'Semua Divisi' || currentDivision === 'Admin Pendaftaran' || currentDivision === 'Rawat Inap VIP / Kelas 1-3' || currentDivision.startsWith('IGD')) && (
                            <button
                              onClick={() => { setTransferringPatient(pasien); setSelectedNewRoom(pasien.kamar); }}
                              className="p-1 bg-slate-50 hover:bg-amber-50 hover:text-amber-700 text-slate-400 border border-slate-200 hover:border-amber-200 rounded transition-all cursor-pointer inline-flex items-center"
                              title="Mutasi / Pindahkan Kamar Pasien"
                            >
                              <ArrowUpRight size={10} />
                            </button>
                          )}
                        </div>
                        <div className="mt-1.5">
                          <p className="text-xs text-slate-500 font-medium">
                            <span className="font-semibold text-slate-700">Keluhan: </span>
                            <span className="italic">"{pasien.keluhan}"</span>
                          </p>
                          <p className="text-xs text-slate-600 font-medium mt-0.5">
                            <span className="font-semibold text-slate-700">Diagnosa: </span>
                            {pasien.diagnosa === '-' ? (
                              <span className="text-slate-400 italic">Belum ada tindakan</span>
                            ) : (
                              <span className="text-slate-800 font-medium">{pasien.diagnosa}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                          Dirawat
                        </span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 self-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Sembuh / Keluar
                          </span>
                          {pasien.tanggalKontrol && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-100 self-start" title="Jadwal Kontrol Ulang Rutin">
                              <Calendar size={11} /> Kontrol: {pasien.tanggalKontrol}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Action buttons or billing summary */}
                    <td className="px-6 py-4.5 text-right whitespace-nowrap">
                      {isActive ? (
                        <div className="flex justify-end gap-2 items-center">
                          <button
                            onClick={() => onOpenIdCard && onOpenIdCard(pasien)}
                            className="p-2 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-lg transition-all cursor-pointer shadow-xs active:scale-95"
                            title="Kartu Identitas Pasien & QR Code"
                          >
                            <QrCode size={13} />
                          </button>

                          <button
                            onClick={() => { setSelectedSummaryPatient(pasien); setActivePrintTab('summary'); }}
                            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all cursor-pointer shadow-xs active:scale-95"
                            title="Pratinjau & Cetak Ringkasan Medis"
                          >
                            <Printer size={13} className="text-slate-500" />
                          </button>

                          {/* Determine visible buttons based on logged-in division */}
                          {(currentDivision === 'Semua Divisi' || 
                            currentDivision === 'Rawat Inap VIP / Kelas 1-3' || 
                            currentDivision.startsWith('Poli') || 
                            currentDivision.startsWith('IGD') || 
                            currentDivision === 'Farmasi') && (
                            <button
                              onClick={() => onOpenDiagnosis(pasien)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs shadow-amber-500/10 cursor-pointer"
                            >
                              <Stethoscope size={13} />
                              Diagnosa
                            </button>
                          )}

                          {(currentDivision === 'Semua Divisi' || 
                            currentDivision === 'Kasir & Billing') && (
                            <button
                              onClick={() => onOpenCheckout(pasien)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs shadow-emerald-600/10 cursor-pointer"
                            >
                              <CreditCard size={13} />
                              Kasir / Keluar
                            </button>
                          )}

                          {/* Show info state if user is Pendaftaran */}
                          {currentDivision === 'Admin Pendaftaran' && (
                            <div className="text-right">
                              {pasien.diagnosa === '-' ? (
                                <span className="px-2.5 py-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 rounded-md">
                                  Menunggu Diagnosa
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-100 rounded-md">
                                  Menunggu Pembayaran
                                </span>
                              )}
                            </div>
                          )}

                          {/* Show info state for Doctor / Farmasi if they cannot checkout */}
                          {(currentDivision.startsWith('Poli') || 
                            currentDivision.startsWith('IGD') || 
                            currentDivision === 'Rawat Inap VIP / Kelas 1-3' || 
                            currentDivision === 'Farmasi') && pasien.diagnosa !== '-' && (
                            <span className="px-2.5 py-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md">
                              Selesai Diagnosa
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onOpenIdCard && onOpenIdCard(pasien)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                            title="Kartu Identitas Pasien & QR Code"
                          >
                            <QrCode size={12} className="text-orange-600" />
                            <span>Kartu QR</span>
                          </button>

                          <button
                            onClick={() => { setSelectedSummaryPatient(pasien); setActivePrintTab('summary'); }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                            title="Pratinjau & Cetak Ringkasan Medis"
                          >
                            <Printer size={12} className="text-slate-500" />
                            Ringkasan
                          </button>
                          <div className="text-right">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lunas Paid</p>
                            <p className="text-xs font-bold font-mono text-emerald-600 mt-0.5">
                              Rp {(pasien.totalTagihan || pasien.biaya || 0).toLocaleString('id-ID')}
                            </p>
                          </div>
                          <button
                            onClick={() => onDeleteLog(pasien.id)}
                            className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Log Historis"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MEDICAL SUMMARY PRINT MODAL */}
      {selectedSummaryPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 gap-3">
              <div className="flex items-center gap-2">
                <FileText className="text-orange-600 animate-pulse" size={18} />
                <h3 className="font-bold text-slate-950 text-sm">Pratinjau Dokumen Medis</h3>
              </div>

              {/* Document Type Selector Tabs */}
              {(selectedSummaryPatient.rujukanKeluar || 
                selectedSummaryPatient.kamar.includes('Rawat Inap') || 
                selectedSummaryPatient.kamar.includes('Kelas') || 
                selectedSummaryPatient.kamar.includes('VIP') || 
                (selectedSummaryPatient.riwayatVisite && selectedSummaryPatient.riwayatVisite.length > 0)) && (
                <div className="flex bg-slate-100 p-1 rounded-xl text-[11px] font-bold flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setActivePrintTab('summary')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      activePrintTab === 'summary'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Ringkasan Medis
                  </button>

                  {(selectedSummaryPatient.kamar.includes('Rawat Inap') || 
                    selectedSummaryPatient.kamar.includes('Kelas') || 
                    selectedSummaryPatient.kamar.includes('VIP') || 
                    (selectedSummaryPatient.riwayatVisite && selectedSummaryPatient.riwayatVisite.length > 0)) && (
                    <button
                      type="button"
                      onClick={() => setActivePrintTab('resume_ranap')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activePrintTab === 'resume_ranap'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      🛌 Resume Ranap (Discharge Summary)
                    </button>
                  )}

                  {selectedSummaryPatient.rujukanKeluar && (
                    <button
                      type="button"
                      onClick={() => setActivePrintTab('rujukan')}
                      className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                        activePrintTab === 'rujukan'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Surat Rujukan Keluar 📄
                    </button>
                  )}
                </div>
              )}

              <button
                onClick={() => setSelectedSummaryPatient(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Printable Area */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div 
                className="border border-slate-200/80 p-6 sm:p-8 rounded-2xl bg-white shadow-xs text-xs text-slate-800 space-y-6" 
                id="printable-summary-card"
              >
                {/* Custom print CSS stylesheet inside the modal */}
                <style dangerouslySetInnerHTML={{__html: `
                  @media print {
                    body * {
                      visibility: hidden !important;
                    }
                    #printable-summary-card, #printable-summary-card * {
                      visibility: visible !important;
                    }
                    #printable-summary-card {
                      position: absolute !important;
                      left: 0 !important;
                      top: 0 !important;
                      width: 100% !important;
                      border: none !important;
                      padding: 0 !important;
                      margin: 0 !important;
                      box-shadow: none !important;
                      background: white !important;
                    }
                  }
                `}} />

                {/* Clinic Official Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b-2 border-slate-900 text-center sm:text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center text-white text-lg font-black shrink-0">
                      R
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-950 text-sm tracking-tight">KLINIK UTAMA RAWAT INAP RAHAYU</h4>
                      <p className="text-[10px] text-slate-400 font-sans">Jl. Raya Sukabumi No. 45, Cianjur, Jawa Barat</p>
                      <p className="text-[10px] text-slate-400 font-sans">Telp: (021) 829-1000 • Email: info@rahayu.id</p>
                    </div>
                  </div>
                  <div className="text-center sm:text-right">
                    <span className="px-3 py-1 bg-slate-100 text-slate-800 text-[10px] font-black uppercase rounded-md tracking-wider border border-slate-200 block">
                      {activePrintTab === 'summary' 
                        ? 'DOKUMEN REKAM MEDIS' 
                        : activePrintTab === 'resume_ranap' 
                        ? 'RESUME MEDIS RAWAT INAP' 
                        : 'SURAT RUJUKAN KELUAR'
                      }
                    </span>
                    <p className="text-[9px] text-slate-400 font-mono mt-1">
                      {activePrintTab === 'summary' 
                        ? `ID: RAHAYU-RM-${selectedSummaryPatient.id.toString().padStart(6, '0')}` 
                        : activePrintTab === 'resume_ranap'
                        ? `ID: RAHAYU-RANAP-${selectedSummaryPatient.id.toString().padStart(6, '0')}`
                        : `ID: ${selectedSummaryPatient.rujukanKeluar?.noRujukanKeluar || 'RAHAYU-REF-OUT-000000'}`
                      }
                    </p>
                  </div>
                </div>

                {activePrintTab === 'summary' ? (
                  <>
                    {/* Document Title */}
                    <div className="text-center space-y-1">
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">RINGKASAN REKAM MEDIS & RIWAYAT KASUS</h3>
                      <p className="text-[10px] text-slate-500 font-sans">Dicetak secara elektronik pada: {new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })} WIB</p>
                    </div>

                    {/* Patient Information Section */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">I. IDENTITAS PASIEN</h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-slate-700">
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Nama Lengkap Pasien</p>
                          <p className="font-black text-slate-900 text-xs mt-0.5">{selectedSummaryPatient.nama}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Nomor NIK (KTP)</p>
                          <p className="font-mono font-bold text-slate-900 text-xs mt-0.5">{selectedSummaryPatient.nik}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Ruang / Poliklinik Pelayanan</p>
                          <p className="font-bold text-slate-800 text-xs mt-0.5">{selectedSummaryPatient.kamar}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Status Perawatan Saat Ini</p>
                          <p className="mt-0.5">
                            <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded-md ${
                              selectedSummaryPatient.status === 'Dirawat' 
                                ? 'bg-orange-50 text-orange-700 border border-orange-100' 
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            }`}>
                              {selectedSummaryPatient.status === 'Dirawat' ? 'Sedang Rawat Inap/Jalan' : 'Selesai / Sembuh'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Case Details Section */}
                    <div className="space-y-3.5">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">II. CATATAN KLINIS & DIAGNOSA DOKTER</h4>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Tanggal/Jam Registrasi Masuk</p>
                          <p className="font-bold text-slate-800 mt-0.5">{selectedSummaryPatient.waktuMasuk || '-'}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Tanggal/Jam Checkout Keluar</p>
                          <p className="font-bold text-slate-800 mt-0.5">{selectedSummaryPatient.waktuKeluar || '-'}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="border border-slate-100 rounded-xl p-3.5 space-y-1">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Keluhan Utama (Chief Complaint)</p>
                          <p className="italic text-slate-700 font-medium">"{selectedSummaryPatient.keluhan}"</p>
                        </div>

                        {/* Vitals Summary Grid */}
                        <div className="grid grid-cols-5 gap-2 border border-slate-100 rounded-xl p-3 bg-slate-50/40 text-left">
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Tekanan Darah</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.tensi || '-'} <span className="text-[8px] font-normal text-slate-400 font-sans">mmHg</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Suhu Tubuh</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.suhu || '-'} <span className="text-[8px] font-normal text-slate-400 font-sans">°C</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Denyut Nadi</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.nadi || '-'} <span className="text-[8px] font-normal text-slate-400 font-sans">bpm</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Laju Nafas</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.nafas || '-'} <span className="text-[8px] font-normal text-slate-400 font-sans">x/m</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Berat Badan</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.beratBadan || '-'} <span className="text-[8px] font-normal text-slate-400 font-sans">kg</span></p>
                          </div>
                        </div>

                        <div className="border border-slate-100 rounded-xl p-3.5 space-y-2">
                          <div className="flex justify-between items-center">
                            <p className="text-[9px] text-slate-400 font-bold uppercase">Diagnosa Klinis Utama (Diagnosis)</p>
                            <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 font-mono text-[9px] font-bold rounded">
                              ICD-10 Code
                            </span>
                          </div>
                          <p className="font-black text-slate-900">
                            {selectedSummaryPatient.diagnosa === '-' ? 'Belum Ada Diagnosa Dokter' : selectedSummaryPatient.diagnosa}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                            Kode Klasifikasi: <span className="font-bold text-slate-800 font-mono">
                              {(() => {
                                const diag = (selectedSummaryPatient.diagnosa || '').toLowerCase();
                                if (diag.includes('diabetes') || diag.includes('gula')) return 'E11.9 — Diabetes Melitus Tipe 2';
                                if (diag.includes('paru') || diag.includes('tbc') || diag.includes('tuberkulosis')) return 'A15.0 — Tuberkulosis Paru BTA Positif';
                                if (diag.includes('asma') || diag.includes('sesak')) return 'J45.9 — Asma Bronkial Eksaserbasi Akut';
                                if (diag.includes('ispa') || diag.includes('flu') || diag.includes('batuk') || diag.includes('pilek')) return 'J06.9 — Infeksi Saluran Pernapasan Akut (ISPA)';
                                if (diag.includes('hipertensi') || diag.includes('tensi') || diag.includes('darah tinggi')) return 'I10 — Hipertensi Esensial (Tekanan Darah Tinggi)';
                                if (diag.includes('gastritis') || diag.includes('lambung') || diag.includes('maag')) return 'K29.7 — Gastritis Akut (Iritasi Lambung)';
                                if (diag.includes('demam') || diag.includes('panas')) return 'R50.9 — Demam Dengue / Demam Tidak Spesifik';
                                if (selectedSummaryPatient.diagnosa === '-' || !selectedSummaryPatient.diagnosa) return 'Z00.0 — Pemeriksaan Medis Umum (General Check-up)';
                                return 'Z03.9 — Observasi Medis Gejala Klinis Spesifik';
                              })()}
                            </span>
                          </p>
                        </div>

                        {/* Riwayat Visite Dokter (Ranap) */}
                        {selectedSummaryPatient.riwayatVisite && selectedSummaryPatient.riwayatVisite.length > 0 && (
                          <div className="border border-indigo-100 rounded-xl p-3.5 space-y-2.5 bg-indigo-50/20 text-left">
                            <p className="text-[9px] text-indigo-700 font-bold uppercase tracking-wider flex items-center gap-1">
                              📋 Catatan Riwayat Visit Dokter Rawat Inap (Visite Ranap)
                            </p>
                            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                              {selectedSummaryPatient.riwayatVisite.map((v, index) => (
                                <div key={v.id || index} className="p-3 bg-white rounded-lg border border-indigo-100/30 flex flex-col gap-1.5 shadow-2xs">
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className="font-extrabold text-indigo-950">{v.dokter}</span>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-slate-400 font-medium font-mono text-[9px]">{v.tanggal}</span>
                                      <span className={`px-1.5 py-0.5 rounded-full font-black text-[8px] uppercase tracking-wider border ${
                                        v.rekomendasi === 'Dipulangkan'
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-150'
                                          : 'bg-orange-50 text-orange-700 border-orange-150'
                                      }`}>
                                        {v.rekomendasi === 'Dipulangkan' ? '🏠 Boleh Pulang' : '🛌 Lanjut Inap'}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-xs text-slate-600 font-medium bg-slate-50 p-2 rounded border border-slate-100/40 leading-normal">
                                    <span className="font-bold text-slate-700">Hasil / Diagnosa Perkembangan: </span>
                                    {v.diagnosa}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {selectedSummaryPatient.tanggalKontrol && (
                          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3.5 flex items-center gap-2 text-amber-900 font-bold">
                            <span>📅</span>
                            <div>
                              <p className="text-[9px] text-amber-700 font-bold uppercase">Rekomendasi Kontrol Ulang Rutin</p>
                              <p className="text-xs">Wajib hadir pada tanggal {selectedSummaryPatient.tanggalKontrol} ke Poliklinik {selectedSummaryPatient.kamar.replace('Poli ', '')}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Billing Summary Section */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">III. KETERANGAN BIAYA & PENJAMINAN</h4>
                      <div className="bg-slate-50/50 rounded-xl p-3.5 border border-slate-100 space-y-1.5 font-mono text-[11px] text-slate-600">
                        <div className="flex justify-between">
                          <span>Metode Penjaminan:</span>
                          <span className="font-bold text-slate-800">{selectedSummaryPatient.jenisPenjamin || 'Umum / Mandiri'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Status Keuangan:</span>
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-1 rounded font-sans">LUNAS / SETTLED via {selectedSummaryPatient.metodePembayaran || 'Tunai / Cash'}</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold text-slate-900 border-t border-slate-200/60 pt-1.5 mt-1.5">
                          <span>TOTAL BIAYA PELAYANAN:</span>
                          <span>Rp {(selectedSummaryPatient.totalTagihan || selectedSummaryPatient.biaya || 0).toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : activePrintTab === 'resume_ranap' ? (
                  // RESUME MEDIS RAWAT INAP VIEW (Discharge Summary)
                  <div className="space-y-6 text-slate-800 font-sans text-left">
                    {/* Document Title */}
                    <div className="text-center space-y-1">
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider text-indigo-950">RESUME MEDIS KEPULANGAN RAWAT INAP</h3>
                      <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider">DISCHARGE SUMMARY REPORT</p>
                    </div>

                    {/* Section I: IDENTITAS PASIEN */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">I. IDENTITAS PASIEN</h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-slate-700">
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Nama Lengkap Pasien</p>
                          <p className="font-black text-slate-900 text-xs mt-0.5">{selectedSummaryPatient.nama}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Nomor NIK (KTP)</p>
                          <p className="font-mono font-bold text-slate-900 text-xs mt-0.5">{selectedSummaryPatient.nik}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Tanggal Lahir / Umur</p>
                          <p className="font-semibold text-slate-800 text-xs mt-0.5">{selectedSummaryPatient.tanggalLahir || '-'} / {selectedSummaryPatient.umur || '-'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Jenis Kelamin</p>
                          <p className="font-semibold text-slate-800 text-xs mt-0.5">{selectedSummaryPatient.jenisKelamin || 'Laki-laki'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Jenis Penjamin / Carabayar</p>
                          <p className="font-bold text-indigo-700 text-xs mt-0.5">{selectedSummaryPatient.jenisPenjamin || 'Umum / Mandiri'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Status Pasien</p>
                          <p className="font-semibold text-emerald-700 text-xs mt-0.5">DISCHARGED (Boleh Pulang)</p>
                        </div>
                      </div>
                    </div>

                    {/* Section II: DATA RAWAT INAP & PERAWATAN */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">II. ADMINISTRASI RAWAT INAP</h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100/60">
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Tanggal Masuk (Admisi)</p>
                          <p className="font-bold text-slate-800 text-xs mt-0.5">{selectedSummaryPatient.waktuMasuk || '-'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Tanggal Keluar (Discharge)</p>
                          <p className="font-bold text-slate-800 text-xs mt-0.5">{selectedSummaryPatient.waktuKeluar || '-'}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Ruang Rawat Terakhir</p>
                          <p className="font-bold text-slate-800 text-xs mt-0.5">{selectedSummaryPatient.kamar}</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Keadaan Keluar</p>
                          <p className="font-bold text-emerald-700 text-xs mt-0.5">Sembuh / Perbaikan Klinis</p>
                        </div>
                      </div>
                    </div>

                    {/* Section III: RIWAYAT SAAT MASUK & KELUHAN */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">III. ANAMNESA & PEMERIKSAAN FISIK AWAL (IGD)</h4>
                      <div className="space-y-2">
                        <div className="border border-slate-100 rounded-xl p-3.5 space-y-1">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Keluhan Utama & Riwayat Penyakit</p>
                          <p className="italic text-slate-700 font-medium">"{selectedSummaryPatient.keluhan}"</p>
                        </div>
                        <div className="grid grid-cols-5 gap-2 border border-slate-100 rounded-xl p-2.5 bg-slate-50/40 text-[10px]">
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">TD</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.tensi || '-'} <span className="text-[7px] text-slate-400">mmHg</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Suhu</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.suhu || '-'} <span className="text-[7px] text-slate-400">°C</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Nadi</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.nadi || '-'} <span className="text-[7px] text-slate-400">bpm</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">Nafas</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.nafas || '-'} <span className="text-[7px] text-slate-400">x/m</span></p>
                          </div>
                          <div>
                            <p className="text-[8px] text-slate-400 font-bold uppercase">BB</p>
                            <p className="font-mono font-extrabold text-slate-900 mt-0.5">{selectedSummaryPatient.beratBadan || '-'} <span className="text-[7px] text-slate-400">kg</span></p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section IV: RIWAYAT VISITE & PERKEMBANGAN KLINIS */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">IV. RINGKASAN PERKEMBANGAN PASIEN SELAMA RAWAT INAP (VISITE DOKTER)</h4>
                      <div className="space-y-2">
                        {!selectedSummaryPatient.riwayatVisite || selectedSummaryPatient.riwayatVisite.length === 0 ? (
                          <div className="p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center text-[11px] text-slate-400 font-semibold">
                            Tidak ada catatan perkembangan visit harian yang terekam secara terpisah.
                          </div>
                        ) : (
                          <div className="border border-slate-100 rounded-xl overflow-hidden bg-white">
                            <table className="w-full text-[10px] text-left border-collapse">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
                                  <th className="p-2.5">Tanggal/Jam Visit</th>
                                  <th className="p-2.5">Dokter DPJP</th>
                                  <th className="p-2.5">Catatan Perkembangan / Diagnosa</th>
                                  <th className="p-2.5 text-right">Rekomendasi</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {selectedSummaryPatient.riwayatVisite.map((v, i) => (
                                  <tr key={v.id || i} className="hover:bg-slate-50/50">
                                    <td className="p-2.5 font-mono text-slate-500 font-semibold">{v.tanggal}</td>
                                    <td className="p-2.5 font-bold text-slate-900">{v.dokter}</td>
                                    <td className="p-2.5 font-medium text-slate-700 leading-normal">{v.diagnosa}</td>
                                    <td className="p-2.5 text-right">
                                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                        v.rekomendasi === 'Dipulangkan'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                          : 'bg-orange-50 text-orange-700 border border-orange-100'
                                      }`}>
                                        {v.rekomendasi}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Section V: DIAGNOSA AKHIR, TINDAK LANJUT, & BIAYA */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">V. DIAGNOSA AKHIR & TINDAK LANJUT KEPULANGAN</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="border border-slate-100 rounded-xl p-3.5 space-y-2 bg-white">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Diagnosa Utama (ICD-10)</p>
                          <p className="font-extrabold text-slate-900">{selectedSummaryPatient.diagnosa === '-' ? 'Belum Ada Diagnosa' : selectedSummaryPatient.diagnosa}</p>
                          <p className="text-[9px] font-bold text-slate-500 font-mono bg-slate-50 p-1.5 rounded">
                            {(() => {
                              const diag = (selectedSummaryPatient.diagnosa || '').toLowerCase();
                              if (diag.includes('diabetes') || diag.includes('gula')) return 'E11.9 — Diabetes Melitus Tipe 2';
                              if (diag.includes('paru') || diag.includes('tbc') || diag.includes('tuberkulosis')) return 'A15.0 — Tuberkulosis Paru';
                              if (diag.includes('asma') || diag.includes('sesak')) return 'J45.9 — Asma Bronkial Eksaserbasi Akut';
                              if (diag.includes('ispa') || diag.includes('flu') || diag.includes('batuk')) return 'J06.9 — Infeksi Saluran Pernapasan Akut';
                              if (diag.includes('hipertensi') || diag.includes('darah tinggi')) return 'I10 — Hipertensi Esensial';
                              if (diag.includes('gastritis') || diag.includes('lambung')) return 'K29.7 — Gastritis Akut';
                              if (diag.includes('demam')) return 'R50.9 — Demam Dengue / Demam Tidak Spesifik';
                              return 'Z03.9 — Observasi Medis Gejala Klinis Spesifik';
                            })()}
                          </p>
                        </div>

                        <div className="border border-slate-100 rounded-xl p-3.5 space-y-2 bg-white">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Terapi Obat Pulang (At-Home Medication)</p>
                          <p className="font-semibold text-slate-800 leading-normal text-[11px]">
                            {selectedSummaryPatient.statusFarmasi === 'Selesai' 
                              ? 'Obat rawat jalan telah disiapkan dan diserahkan oleh Instalasi Farmasi.' 
                              : 'Obat rawat jalan sedang diproses oleh Instalasi Farmasi.'
                            }
                          </p>
                          <p className="text-[9px] text-emerald-700 bg-emerald-50 px-2 py-1 rounded font-bold">
                            Tersedia di Apotek: Amoxicillin, Paracetamol, Mukolitik, dan Vitamin Terapi Oral.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3.5 space-y-1">
                          <p className="text-[9px] text-amber-700 font-bold uppercase">Rencana Tindak Lanjut / Kontrol Ulang</p>
                          {selectedSummaryPatient.tanggalKontrol ? (
                            <p className="font-bold text-amber-900 text-[11px] leading-relaxed">
                              📅 Wajib kontrol ulang pada {selectedSummaryPatient.tanggalKontrol} ke Poliklinik {selectedSummaryPatient.kamar.replace('Poli ', '')} untuk evaluasi perkembangan medis.
                            </p>
                          ) : (
                            <p className="font-bold text-amber-900 text-[11px] leading-relaxed">
                              📅 Dijadwalkan kontrol rutin 1 bulan berikutnya ke Poliklinik penanggung jawab.
                            </p>
                          )}
                        </div>

                        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 flex flex-col justify-between">
                          <p className="text-[9px] text-slate-400 font-bold uppercase">Total Biaya & Penjaminan</p>
                          <div className="flex justify-between items-center mt-1">
                            <span className="font-bold text-slate-900 font-mono text-[11px]">Rp {(selectedSummaryPatient.totalTagihan || selectedSummaryPatient.biaya || 0).toLocaleString('id-ID')}</span>
                            <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-150 uppercase tracking-wider">
                              LUNAS / BPJS
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // SURAT RUJUKAN KELUAR VIEW (Outward Referral)
                  selectedSummaryPatient.rujukanKeluar && (
                    <div className="space-y-6 text-slate-800 font-sans">
                      {/* Document Title */}
                      <div className="text-center space-y-1">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">SURAT RUJUKAN PASIEN</h3>
                        <p className="text-[10px] text-slate-500 font-sans">Nomor Dokumen: <span className="font-bold font-mono text-slate-700">{selectedSummaryPatient.rujukanKeluar.noRujukanKeluar}</span></p>
                      </div>

                      {/* Recipient Block */}
                      <div className="space-y-2 text-xs leading-relaxed text-slate-700">
                        <p>Cianjur, {selectedSummaryPatient.rujukanKeluar.tglRujukan}</p>
                        <div className="space-y-0.5">
                          <p>Kepada Yth.</p>
                          <p className="font-black text-slate-900">Sejawat Dokter Spesialis {selectedSummaryPatient.rujukanKeluar.poliTujuan}</p>
                          <p className="font-bold text-slate-800">{selectedSummaryPatient.rujukanKeluar.rsTujuan}</p>
                          <p>di Tempat</p>
                        </div>
                      </div>

                      {/* Referral Core Message */}
                      <div className="space-y-4 text-xs leading-relaxed text-slate-700">
                        <p>Dengan hormat,</p>
                        <p>Mohon pemeriksaan, tata laksana, dan penanganan lebih lanjut terhadap pasien tersebut di bawah ini:</p>

                        {/* Patient Identitas */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 space-y-2.5">
                          <div className="grid grid-cols-3 gap-2">
                            <span className="font-semibold text-slate-400">Nama Pasien:</span>
                            <span className="col-span-2 font-black text-slate-900">{selectedSummaryPatient.nama}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <span className="font-semibold text-slate-400">NIK (KTP):</span>
                            <span className="col-span-2 font-mono font-bold text-slate-800">{selectedSummaryPatient.nik}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <span className="font-semibold text-slate-400">Tanggal Lahir:</span>
                            <span className="col-span-2 font-semibold text-slate-800">{selectedSummaryPatient.tanggalLahir || '-'}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <span className="font-semibold text-slate-400">Jenis Kelamin:</span>
                            <span className="col-span-2 font-semibold text-slate-800">{selectedSummaryPatient.jenisKelamin || 'Laki-laki'}</span>
                          </div>
                        </div>

                        {/* Clinical Findings */}
                        <div className="space-y-3">
                          <div className="border border-slate-100 rounded-xl p-3.5 space-y-1 bg-white">
                            <p className="text-[9px] text-slate-400 font-bold uppercase">Anamnesa & Keluhan Utama</p>
                            <p className="italic text-slate-700 font-medium">"{selectedSummaryPatient.keluhan}"</p>
                          </div>

                          <div className="border border-slate-100 rounded-xl p-3.5 space-y-1 bg-white">
                            <p className="text-[9px] text-slate-400 font-bold uppercase">Diagnosa Klinis Terakhir</p>
                            <p className="font-bold text-slate-900">{selectedSummaryPatient.diagnosa}</p>
                          </div>

                          <div className="border border-slate-100 rounded-xl p-3.5 space-y-1 bg-white">
                            <p className="text-[9px] text-slate-400 font-bold uppercase">Alasan Rujukan</p>
                            <p className="font-semibold text-slate-800">{selectedSummaryPatient.rujukanKeluar.alasanRujukan}</p>
                          </div>
                        </div>

                        <p>Atas perhatian dan penanganan lanjut yang Sejawat berikan pada pasien ini, kami mengucapkan terima kasih banyak.</p>
                      </div>
                    </div>
                  )
                )}

                {/* Signatures & Stamps */}
                <div className="pt-6 flex justify-between items-center text-center gap-6">
                  <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Pasien / Wali</p>
                    <div className="h-16"></div>
                    <p className="font-bold text-slate-900 text-[11px] border-b border-slate-200 pb-0.5 inline-block min-w-[120px]">
                      {selectedSummaryPatient.nama}
                    </p>
                  </div>
                  <div className="relative">
                    {/* Simulated Official stamp */}
                    <div className="absolute top-1 right-2 w-14 h-14 border-2 border-double border-orange-600/20 rounded-full flex items-center justify-center text-orange-600/30 font-black text-[9px] rotate-12 select-none pointer-events-none uppercase">
                      RAHAYU OK
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Dokter Penanggung Jawab (DPJP)</p>
                    <div className="h-16"></div>
                    <p className="font-bold text-slate-900 text-[11px] border-b border-slate-200 pb-0.5 inline-block min-w-[120px]">
                      dr. H. Raharjo, Sp.P
                    </p>
                    <p className="text-[9px] text-slate-400 font-mono">SIP: 440/129/SIP-D/2026</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Print action footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedSummaryPatient(null)}
                className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all text-xs cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} /> Cetak Ringkasan (PDF)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Transfer / Mutasi Kamar Modal */}
      {transferringPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs transition-all duration-300">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xl flex flex-col max-w-md w-full mx-4 space-y-4 animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <ArrowUpRight size={18} />
                </div>
                <h3 className="text-sm font-black text-slate-950">Mutasi / Pindah Kamar Pelayanan</h3>
              </div>
              <button 
                onClick={() => setTransferringPatient(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pasien</p>
                <p className="text-xs font-extrabold text-slate-800">{transferringPatient.nama}</p>
                <p className="text-[10px] text-slate-500 font-medium">Kamar/Poli Saat Ini: <span className="font-bold text-amber-700 bg-amber-50 px-1 py-0.5 rounded border border-amber-100">{transferringPatient.kamar}</span></p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-room-select" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pilih Kamar / Poliklinik Baru</label>
                <select
                  id="new-room-select"
                  value={selectedNewRoom}
                  onChange={(e) => setSelectedNewRoom(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="" disabled>-- Pilih Kamar Pelayanan --</option>
                  <optgroup label="Instalasi Gawat Darurat">
                    <option value="IGD (Instalasi Gawat Darurat)">IGD (Instalasi Gawat Darurat)</option>
                    <option value="IGD (Instalasi Gawat Darurat) - Rawat Jalan">IGD (Instalasi Gawat Darurat) - Rawat Jalan</option>
                    <option value="IGD (Instalasi Gawat Darurat) - Rawat Inap">IGD (Instalasi Gawat Darurat) - Rawat Inap</option>
                  </optgroup>
                  <optgroup label="Poliklinik Rawat Jalan">
                    <option value="Poli Umum">Poli Umum</option>
                    <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam (Diabetes, dll.)</option>
                    <option value="Poli Paru">Poli Paru</option>
                    <option value="Poli Anak">Poli Anak</option>
                    <option value="Poli Kandungan">Poli Kandungan</option>
                  </optgroup>
                  <optgroup label="Ruang Perawatan Rawat Inap (Ranap)">
                    <option value="Rawat Inap - VIP">Rawat Inap - VIP</option>
                    <option value="Rawat Inap - Kelas 1">Rawat Inap - Kelas 1</option>
                    <option value="Rawat Inap - Kelas 2">Rawat Inap - Kelas 2</option>
                    <option value="Rawat Inap - Kelas 3">Rawat Inap - Kelas 3</option>
                  </optgroup>
                </select>
              </div>

              <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 text-[11px] text-amber-800 font-medium">
                ⚠️ **Catatan Mutasi**: Perpindahan kamar pelayanan akan mengubah status bed/ruangan secara otomatis pada Kamar Dashboard, serta menyesuaikan antrian poli tujuan.
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setTransferringPatient(null)}
                className="flex-1 py-2 text-slate-500 font-bold text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer text-center"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  if (selectedNewRoom && onTransferPatient) {
                    onTransferPatient(transferringPatient.id, selectedNewRoom);
                    setTransferringPatient(null);
                    setSelectedNewRoom('');
                  }
                }}
                disabled={!selectedNewRoom}
                className="flex-1 py-2 text-white font-bold text-xs bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 rounded-xl transition-all cursor-pointer text-center"
              >
                Konfirmasi Mutasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
