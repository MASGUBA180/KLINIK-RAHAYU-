import { useState, useEffect, FormEvent } from 'react';
import { Pasien, VisiteRanap } from '../types';
import { X, ClipboardList, DollarSign, Search, Plus, Pill, RefreshCw, Bed, Activity, ShieldAlert, HeartHandshake, UserPlus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface DiagnosisModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Pasien | null;
  onSave: (
    id: number,
    diagnosa: string,
    biaya: number,
    rujukanKeluar?: Pasien['rujukanKeluar'],
    vitals?: { tensi: string; suhu: string; nadi: string; nafas: string; beratBadan: string },
    disposisiKamar?: string,
    riwayatVisite?: VisiteRanap[]
  ) => void;
}

interface MedicineItem {
  id: string;
  name: string;
  category: 'Umum' | 'Paru' | 'Penyakit Dalam' | 'Tindakan Inap';
  price: number;
}

const COMMON_MEDICINES: MedicineItem[] = [
  { id: '1', name: 'Paracetamol 500mg', category: 'Umum', price: 15000 },
  { id: '2', name: 'Vitamin C 1000mg', category: 'Umum', price: 10000 },
  { id: '3', name: 'Antasida Doen (Maag)', category: 'Umum', price: 12000 },
  { id: '4', name: 'Cetirizine 10mg (Alergi)', category: 'Umum', price: 18000 },
  { id: '5', name: 'Amoxicillin 500mg', category: 'Umum', price: 25000 },
  
  { id: '6', name: 'Nebulizer (Terapi Uap)', category: 'Paru', price: 75000 },
  { id: '7', name: 'Salbutamol Inhaler 100mcg', category: 'Paru', price: 85000 },
  { id: '8', name: 'Ambroxol Syrup (Batuk)', category: 'Paru', price: 22000 },
  { id: '9', name: 'Methylprednisolone 4mg', category: 'Paru', price: 32000 },

  { id: '10', name: 'Metformin 500mg (Diabetes)', category: 'Penyakit Dalam', price: 20000 },
  { id: '11', name: 'Amlodipine 10mg (Hipertensi)', category: 'Penyakit Dalam', price: 30000 },
  { id: '12', name: 'Cek Lab Gula Darah Acak', category: 'Penyakit Dalam', price: 50000 },
  { id: '13', name: 'Simvastatin 20mg', category: 'Penyakit Dalam', price: 35000 },

  { id: '14', name: 'Pemasangan Infus RL', category: 'Tindakan Inap', price: 120000 },
  { id: '15', name: 'Injeksi Ketorolac (Nyeri)', category: 'Tindakan Inap', price: 45000 },
  { id: '16', name: 'Tabung Oksigen Tambahan', category: 'Tindakan Inap', price: 90000 },
  { id: '17', name: 'Cek Lab Darah Lengkap', category: 'Tindakan Inap', price: 150000 },
  { id: '18', name: 'Jasa Visite Dokter Spesialis', category: 'Tindakan Inap', price: 100000 },
];

interface ICD10Code {
  code: string;
  description: string;
  indonesian: string;
}

const ICD10_LIST: ICD10Code[] = [
  { code: 'A09', description: 'Gastroenteritis and colitis of infectious origin', indonesian: 'Diare & Gastroenteritis Infeksi' },
  { code: 'J06.9', description: 'Acute upper respiratory infection, unspecified', indonesian: 'ISPA (Infeksi Saluran Pernapasan Akut)' },
  { code: 'I10', description: 'Essential (primary) hypertension', indonesian: 'Hipertensi Esensial (Darah Tinggi)' },
  { code: 'K29.7', description: 'Gastritis, unspecified', indonesian: 'Gastritis Akut (Maag)' },
  { code: 'E11.9', description: 'Type 2 diabetes mellitus without complications', indonesian: 'Diabetes Melitus Tipe 2 (Kencing Manis)' },
  { code: 'A15.0', description: 'Tuberkulosis Paru (TBC)', indonesian: 'Tuberkulosis Paru (TBC)' },
  { code: 'J45.9', description: 'Asthma, unspecified', indonesian: 'Asma Bronkial' },
  { code: 'R50.9', description: 'Fever, unspecified', indonesian: 'Demam Dengue / Demam Tidak Spesifik' },
  { code: 'N39.0', description: 'Urinary tract infection, site not specified', indonesian: 'Infeksi Saluran Kemih (ISK)' },
  { code: 'I21.9', description: 'Acute myocardial infarction, unspecified', indonesian: 'Serangan Jantung Akut (Infark Miokard)' },
  { code: 'Z00.0', description: 'General medical examination', indonesian: 'Pemeriksaan Medis Umum / Kontrol Rutin' }
];

export default function DiagnosisModal({ isOpen, onClose, patient, onSave }: DiagnosisModalProps) {
  const [diagnosa, setDiagnosa] = useState('');
  const [biaya, setBiaya] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Semua' | 'Umum' | 'Paru' | 'Penyakit Dalam' | 'Tindakan Inap'>('Semua');
  
  // ICD-10 Search States
  const [icdSearchQuery, setIcdSearchQuery] = useState('');
  const [showIcdPanel, setShowIcdPanel] = useState(false);

  // Vital Signs
  const [tensi, setTensi] = useState('');
  const [suhu, setSuhu] = useState('');
  const [nadi, setNadi] = useState('');
  const [nafas, setNafas] = useState('');
  const [beratBadan, setBeratBadan] = useState('');

  // Outward Referral States
  const [isReferralNeeded, setIsReferralNeeded] = useState(false);
  const [rsTujuan, setRsTujuan] = useState('');
  const [poliTujuan, setPoliTujuan] = useState('');
  const [alasanRujukan, setAlasanRujukan] = useState('');

  // Destination / Room Transfer Disposition State
  const [disposisiKamar, setDisposisiKamar] = useState('');
  const [disposisiTipe, setDisposisiTipe] = useState<'tetap' | 'jalan' | 'inap'>('tetap');

  // Doctor Ranap Visite States
  const [riwayatVisite, setRiwayatVisite] = useState<VisiteRanap[]>([]);
  const [visitDokter, setVisitDokter] = useState('Dr. Faisal, Sp.PD');
  const [visitDiagnosa, setVisitDiagnosa] = useState('');
  const [visitRekomendasi, setVisitRekomendasi] = useState<'Lanjut Rawat Inap' | 'Dipulangkan'>('Lanjut Rawat Inap');
  const [visitError, setVisitError] = useState('');

  // Update fields when open/patient changes
  useEffect(() => {
    if (patient) {
      setDiagnosa(patient.diagnosa === '-' ? '' : patient.diagnosa);
      setBiaya(patient.biaya === 0 ? '' : patient.biaya.toString());
      setTensi(patient.tensi || '');
      setSuhu(patient.suhu || '');
      setNadi(patient.nadi || '');
      setNafas(patient.nafas || '');
      setBeratBadan(patient.beratBadan || '');
      setDisposisiKamar(patient.kamar);

      // Doctor Ranap Visite States
      setRiwayatVisite(patient.riwayatVisite || []);
      setVisitDiagnosa('');
      setVisitRekomendasi('Lanjut Rawat Inap');
      setVisitError('');

      if (patient.kamar.includes('Rawat Inap')) {
        setDisposisiTipe('inap');
      } else if (patient.kamar.includes('Poli') || patient.kamar.includes('Rawat Jalan')) {
        setDisposisiTipe('jalan');
      } else {
        setDisposisiTipe('tetap');
      }

      if (patient.rujukanKeluar) {
        setIsReferralNeeded(true);
        setRsTujuan(patient.rujukanKeluar.rsTujuan);
        setPoliTujuan(patient.rujukanKeluar.poliTujuan);
        setAlasanRujukan(patient.rujukanKeluar.alasanRujukan);
      } else {
        setIsReferralNeeded(false);
        setRsTujuan('');
        setPoliTujuan('');
        setAlasanRujukan('');
      }
    }
  }, [patient, isOpen]);

  // Sync room options based on Rawat Jalan vs Rawat Inap selection
  useEffect(() => {
    if (patient) {
      if (disposisiTipe === 'tetap') {
        setDisposisiKamar(patient.kamar);
      } else if (disposisiTipe === 'jalan') {
        if (patient.kamar.includes('Poli') || patient.kamar.includes('Rawat Jalan')) {
          setDisposisiKamar(patient.kamar);
        } else {
          setDisposisiKamar('Poli Umum');
        }
      } else if (disposisiTipe === 'inap') {
        if (patient.kamar.includes('Rawat Inap')) {
          setDisposisiKamar(patient.kamar);
        } else {
          setDisposisiKamar('Rawat Inap - Kelas 3');
        }
      }
    }
  }, [disposisiTipe, patient]);

  if (!isOpen || !patient) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanBiaya = parseInt(biaya) || 0;
    
    let rujukanPayload: Pasien['rujukanKeluar'] | undefined = undefined;
    if (isReferralNeeded && rsTujuan.trim()) {
      rujukanPayload = {
        rsTujuan: rsTujuan.trim(),
        poliTujuan: poliTujuan.trim() || 'Poli Spesialis Jantung',
        alasanRujukan: alasanRujukan.trim() || 'Memerlukan perawatan tingkat lanjut dan pemeriksaan penunjang lanjutan.',
        tglRujukan: patient.rujukanKeluar?.tglRujukan || new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        noRujukanKeluar: patient.rujukanKeluar?.noRujukanKeluar || `REF-OUT-${Math.floor(100000 + Math.random() * 900000)}`
      };
    }

    const vitalsPayload = {
      tensi: tensi.trim(),
      suhu: suhu.trim(),
      nadi: nadi.trim(),
      nafas: nafas.trim(),
      beratBadan: beratBadan.trim()
    };

    onSave(patient.id, diagnosa.trim() || '-', cleanBiaya, rujukanPayload, vitalsPayload, disposisiKamar, riwayatVisite);
    onClose();
  };

  const handleAddMedicine = (med: MedicineItem) => {
    // Append to diagnosis description
    setDiagnosa((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) {
        return med.name;
      }
      // Check if already in string to avoid duplicated additions
      if (trimmed.toLowerCase().includes(med.name.toLowerCase())) {
        return trimmed;
      }
      return `${trimmed}, ${med.name}`;
    });

    // Add to total cost
    setBiaya((prev) => {
      const currentCost = parseInt(prev) || 0;
      return (currentCost + med.price).toString();
    });
  };

  const handleClear = () => {
    setDiagnosa('');
    setBiaya('');
  };

  // Filter medicines based on search and active tab
  const filteredMedicines = COMMON_MEDICINES.filter((med) => {
    const matchesSearch = med.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          med.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'Semua' || med.category === activeTab;
    return matchesSearch && matchesTab;
  });

  // Check if patient is currently in a Rawat Inap room
  const isCurrentlyRawatInap = patient ? (
    patient.kamar.includes('Rawat Inap') || 
    patient.kamar.includes('Kelas 3') || 
    patient.kamar.includes('Kelas 2') || 
    patient.kamar.includes('Kelas 1') || 
    patient.kamar.includes('VIP')
  ) : false;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.15 }}
          className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col my-8"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <ClipboardList className="text-amber-500 font-extrabold animate-pulse" size={20} />
              <div>
                <h3 className="font-black text-slate-950 text-base flex items-center gap-1">
                  🩺 Formulir Diagnosa & Resep Obat
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">Pengisian data klinis, tindakan, dan kalkulator kasir instan</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-all"
            >
              <X size={18} />
            </button>
          </div>

          {/* 2-Column Responsive Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            {/* Column 1: Diagnosis & Price Form (5 cols on large screens) */}
            <form onSubmit={handleSubmit} className="lg:col-span-5 p-6 space-y-4">
              {/* Patient Header */}
              <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-100 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center font-black text-amber-700 text-sm shrink-0">
                  {patient.nama.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pasien Aktif</p>
                  <h4 className="font-extrabold text-slate-900 text-sm truncate">{patient.nama}</h4>
                  <p className="text-[11px] text-slate-500 font-semibold truncate mt-0.5">
                    Layanan: <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100/50">{patient.kamar}</span>
                  </p>
                </div>
              </div>

              {/* Vital Signs Grid */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-left">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Tanda Vital (Triage)</p>
                  <span className="text-[8px] px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded font-black uppercase">DPJP Rekomendasi</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  <div>
                    <label htmlFor="vital-tensi" className="block text-[8px] font-bold text-slate-500 uppercase tracking-tight">Tensi</label>
                    <input
                      type="text"
                      id="vital-tensi"
                      placeholder="120/80"
                      value={tensi}
                      onChange={(e) => setTensi(e.target.value)}
                      className="w-full mt-1 px-1 py-1 border border-slate-200 bg-white rounded-lg text-xs font-mono font-bold text-slate-800 text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                      title="Tekanan Darah (cth: 120/80)"
                    />
                  </div>
                  <div>
                    <label htmlFor="vital-suhu" className="block text-[8px] font-bold text-slate-500 uppercase tracking-tight">Suhu</label>
                    <input
                      type="text"
                      id="vital-suhu"
                      placeholder="36.5"
                      value={suhu}
                      onChange={(e) => setSuhu(e.target.value)}
                      className="w-full mt-1 px-1 py-1 border border-slate-200 bg-white rounded-lg text-xs font-mono font-bold text-slate-800 text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                      title="Suhu Tubuh dalam Celcius"
                    />
                  </div>
                  <div>
                    <label htmlFor="vital-nadi" className="block text-[8px] font-bold text-slate-500 uppercase tracking-tight">Nadi</label>
                    <input
                      type="text"
                      id="vital-nadi"
                      placeholder="80"
                      value={nadi}
                      onChange={(e) => setNadi(e.target.value)}
                      className="w-full mt-1 px-1 py-1 border border-slate-200 bg-white rounded-lg text-xs font-mono font-bold text-slate-800 text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                      title="Denyut Nadi per Menit"
                    />
                  </div>
                  <div>
                    <label htmlFor="vital-nafas" className="block text-[8px] font-bold text-slate-500 uppercase tracking-tight">Nafas</label>
                    <input
                      type="text"
                      id="vital-nafas"
                      placeholder="20"
                      value={nafas}
                      onChange={(e) => setNafas(e.target.value)}
                      className="w-full mt-1 px-1 py-1 border border-slate-200 bg-white rounded-lg text-xs font-mono font-bold text-slate-800 text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                      title="Laju Respirasi per Menit"
                    />
                  </div>
                  <div>
                    <label htmlFor="vital-bb" className="block text-[8px] font-bold text-slate-500 uppercase tracking-tight">BB</label>
                    <input
                      type="text"
                      id="vital-bb"
                      placeholder="65"
                      value={beratBadan}
                      onChange={(e) => setBeratBadan(e.target.value)}
                      className="w-full mt-1 px-1 py-1 border border-slate-200 bg-white rounded-lg text-xs font-mono font-bold text-slate-800 text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
                      title="Berat Badan dalam kg"
                    />
                  </div>
                </div>
              </div>

              {/* Diagnosa / Tindakan Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="modal-diagnosa" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Diagnosa / Tindakan Medis
                  </label>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowIcdPanel(!showIcdPanel)}
                      className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      📖 {showIcdPanel ? 'Sembunyikan ICD-10' : 'Kamus ICD-10 🔍'}
                    </button>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="text-[10px] font-bold text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw size={10} /> Reset Form
                    </button>
                  </div>
                </div>

                {/* ICD-10 Helper Panel */}
                {showIcdPanel && (
                  <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-left text-xs animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-700 text-[10px] uppercase tracking-wider">Katalog Kode Diagnosa Resmi (ICD-10)</span>
                      <input
                        type="text"
                        placeholder="Cari kode/diagnosa..."
                        value={icdSearchQuery}
                        onChange={(e) => setIcdSearchQuery(e.target.value)}
                        className="px-2 py-1 border border-slate-200 bg-white rounded-lg text-[10px] focus:outline-none w-1/2 font-semibold"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-36 overflow-y-auto pr-1">
                      {ICD10_LIST.filter(item => 
                        item.code.toLowerCase().includes(icdSearchQuery.toLowerCase()) || 
                        item.indonesian.toLowerCase().includes(icdSearchQuery.toLowerCase()) || 
                        item.description.toLowerCase().includes(icdSearchQuery.toLowerCase())
                      ).map((item) => (
                        <button
                          type="button"
                          key={item.code}
                          onClick={() => {
                            setDiagnosa(prev => {
                              const trimmed = prev.trim();
                              const codeString = `${item.code} - ${item.indonesian}`;
                              if (!trimmed) return codeString;
                              if (trimmed.toLowerCase().includes(item.code.toLowerCase())) return trimmed;
                              return `${trimmed}, ${codeString}`;
                            });
                          }}
                          className="px-2 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-semibold transition-all cursor-pointer text-left flex items-center gap-1.5"
                          title={item.description}
                        >
                          <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded text-[9px]">{item.code}</span>
                          <span>{item.indonesian}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <textarea
                  id="modal-diagnosa"
                  rows={4}
                  required
                  value={diagnosa}
                  onChange={(e) => setDiagnosa(e.target.value)}
                  placeholder="Contoh: Infus RL, Cek Lab Darah Lengkap, Paracetamol 500mg"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-slate-900 transition-all text-sm font-medium placeholder:text-slate-400 shadow-inner"
                />
              </div>

              {/* Biaya Tindakan/Obat */}
              <div>
                <label htmlFor="modal-biaya" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Tambahan Biaya Tindakan & Obat (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-sm font-black text-slate-400">Rp</span>
                  <input
                    type="text"
                    id="modal-biaya"
                    value={biaya}
                    onChange={(e) => setBiaya(e.target.value.replace(/\D/g, ''))}
                    placeholder="0"
                    className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-slate-900 transition-all text-sm font-mono font-bold"
                  />
                </div>
                <p className="text-[10px] text-slate-400 font-medium mt-1">
                  Kalkulasi otomatis saat mengklik item rekomendasi di kanan.
                </p>
              </div>

              {/* Doctor Inpatient Visit (Visite Ranap) Section */}
              {isCurrentlyRawatInap && (
                <div className="p-5 bg-indigo-50/40 rounded-2xl border border-indigo-100/60 space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-indigo-100/40 pb-2">
                    <label className="block text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                      📋 Hasil Visite & Catatan Perkembangan Dokter (Ranap)
                    </label>
                    <span className="text-[9px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-wider">Visite Dokter</span>
                  </div>

                  <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                    Catat riwayat pemeriksaan berkala oleh dokter spesialis / dokter ruangan selama masa rawat inap pasien. Setiap visit mencatat hasil diagnosa perkembangan dan rekomendasi tindak lanjut (lanjut rawat inap atau dipulangkan).
                  </p>

                  {/* List of existing visits */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider">Riwayat Visit Dokter:</p>
                    {riwayatVisite.length === 0 ? (
                      <div className="p-3 bg-white/80 rounded-xl border border-dashed border-indigo-100 text-center text-[11px] text-slate-400 font-semibold">
                        Belum ada catatan visit dokter. Gunakan form di bawah untuk menambahkan.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {riwayatVisite.map((v, idx) => (
                          <div key={v.id || idx} className="p-3 bg-white rounded-xl border border-slate-100 flex flex-col gap-2 relative shadow-xs">
                            <button
                              type="button"
                              onClick={() => setRiwayatVisite(prev => prev.filter(item => item.id !== v.id))}
                              className="absolute top-2.5 right-2.5 text-slate-300 hover:text-red-500 p-1 hover:bg-slate-50 rounded transition-all cursor-pointer"
                              title="Hapus Catatan Visit"
                            >
                              <Trash2 size={12} />
                            </button>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-extrabold text-slate-800">{v.dokter}</span>
                              <span className="text-[9px] text-slate-400 font-medium">• {v.tanggal}</span>
                              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ml-auto uppercase tracking-wider ${
                                v.rekomendasi === 'Dipulangkan'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                  : 'bg-orange-50 text-orange-700 border border-orange-100'
                              }`}>
                                {v.rekomendasi === 'Dipulangkan' ? '🏠 Boleh Pulang' : '🛌 Lanjut Ranap'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 font-semibold leading-normal bg-slate-50/50 p-2 rounded-lg border border-slate-100/40">
                              <span className="font-bold text-slate-700">Hasil Visit: </span>
                              {v.diagnosa}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Form to add a new visit */}
                  <div className="p-4 bg-white rounded-xl border border-indigo-100/50 space-y-3.5">
                    <p className="text-[10px] font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1">
                      ➕ Catat Visit Baru
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label htmlFor="visit-dokter" className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Dokter Pemeriksa
                        </label>
                        <select
                          id="visit-dokter"
                          value={visitDokter}
                          onChange={(e) => setVisitDokter(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 cursor-pointer"
                        >
                          <option value="Dr. Faisal, Sp.PD">Dr. Faisal, Sp.PD (Penyakit Dalam)</option>
                          <option value="Dr. Sarah, Sp.A">Dr. Sarah, Sp.A (Spesialis Anak)</option>
                          <option value="Dr. Rahayu, Sp.OG">Dr. Rahayu, Sp.OG (Kandungan)</option>
                          <option value="Dr. H. Budi, Sp.P">Dr. H. Budi, Sp.P (Spesialis Paru)</option>
                          <option value="Dr. Andi, Sp.PD">Dr. Andi, Sp.PD (Spesialis Dalam)</option>
                          <option value="Dokter Jaga Ruangan">Dokter Jaga Ruangan (Umum)</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="visit-rekomendasi" className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Keputusan Hasil Visit
                        </label>
                        <select
                          id="visit-rekomendasi"
                          value={visitRekomendasi}
                          onChange={(e) => setVisitRekomendasi(e.target.value as any)}
                          className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 cursor-pointer"
                        >
                          <option value="Lanjut Rawat Inap">🛌 Lanjut Rawat Inap</option>
                          <option value="Dipulangkan">🏠 Dipulangkan / Boleh Pulang</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="visit-diagnosa" className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Hasil Diagnosa Visit & Perkembangan Klinis
                      </label>
                      <textarea
                        id="visit-diagnosa"
                        value={visitDiagnosa}
                        onChange={(e) => setVisitDiagnosa(e.target.value)}
                        placeholder="Contoh: Suhu membaik, batuk berkurang, bising usus normal. Teruskan terapi obat oral."
                        rows={2}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold placeholder:text-slate-400 text-slate-800 leading-relaxed resize-none"
                      />
                    </div>

                    {visitError && (
                      <p className="text-red-500 text-[10px] font-extrabold">{visitError}</p>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (!visitDiagnosa.trim()) {
                          setVisitError('Silakan masukkan catatan hasil diagnosa visit dokter terlebih dahulu.');
                          return;
                        }
                        setVisitError('');
                        const newVisit: VisiteRanap = {
                          id: `V-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                          dokter: visitDokter,
                          tanggal: new Date().toLocaleString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB',
                          diagnosa: visitDiagnosa.trim(),
                          rekomendasi: visitRekomendasi
                        };
                        setRiwayatVisite(prev => [...prev, newVisit]);
                        
                        // Append this visit note to the general diagnosa so it's also updated in general records if desired
                        setDiagnosa(prev => {
                          const cleaned = prev.trim();
                          const appendStr = `Visit ${visitDokter}: ${visitDiagnosa.trim()} (${visitRekomendasi === 'Dipulangkan' ? 'Discharge' : 'Lanjut Ranap'})`;
                          if (cleaned === '-' || !cleaned) return appendStr;
                          return `${cleaned} | ${appendStr}`;
                        });

                        setVisitDiagnosa('');
                      }}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98]"
                    >
                      <UserPlus size={13} />
                      Simpan Hasil Visit Dokter
                    </button>
                  </div>
                </div>
              )}

              {/* Patient Disposition / Transfer Room Placement */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-4 text-left">
                <div className="flex items-center justify-between border-b border-slate-200/40 pb-2">
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    📍 Tindak Lanjut IGD & Disposisi Kamar
                  </label>
                  <span className="text-[9px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-wider animate-pulse">IGD Triage</span>
                </div>

                <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                  Perawat atau Dokter IGD dapat menetapkan apakah pasien dipulangkan/rawat jalan, atau didelegasikan ke instalasi rawat inap sesuai instruksi pendaftaran atau kasir.
                </p>

                {/* Disposition Type Selection */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setDisposisiTipe('tetap')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all duration-200 cursor-pointer ${
                      disposisiTipe === 'tetap'
                        ? 'bg-slate-900 border-slate-900 text-white shadow-md'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <Activity size={16} />
                    <span className="text-[10px] font-extrabold">Tetap di IGD</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDisposisiTipe('jalan')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all duration-200 cursor-pointer ${
                      disposisiTipe === 'jalan'
                        ? 'bg-teal-600 border-teal-600 text-white shadow-md'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <Pill size={16} />
                    <span className="text-[10px] font-extrabold">Rawat Jalan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDisposisiTipe('inap')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all duration-200 cursor-pointer ${
                      disposisiTipe === 'inap'
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <Bed size={16} />
                    <span className="text-[10px] font-extrabold">Rawat Inap</span>
                  </button>
                </div>

                {/* Conditional Room/Ward/Clinic Selection */}
                {disposisiTipe === 'jalan' && (
                  <div className="space-y-1.5 animate-in fade-in duration-200 text-left">
                    <label htmlFor="disposisi-kamar" className="block text-[10px] font-extrabold text-teal-800 uppercase tracking-wider">
                      🏥 Pilih Poliklinik Spesialis Rawat Jalan
                    </label>
                    <select
                      id="disposisi-kamar"
                      value={disposisiKamar}
                      onChange={(e) => setDisposisiKamar(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500 text-slate-800 cursor-pointer"
                    >
                      <option value="Poli Umum">Poli Umum</option>
                      <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam (Diabetes, dll.)</option>
                      <option value="Poli Paru">Poli Paru</option>
                      <option value="Poli Anak">Poli Anak</option>
                      <option value="Poli Kandungan">Poli Kandungan</option>
                      <option value="IGD (Instalasi Gawat Darurat) - Rawat Jalan">IGD (Instalasi Gawat Darurat) - Rawat Jalan</option>
                    </select>
                  </div>
                )}

                {disposisiTipe === 'inap' && (
                  <div className="space-y-2 animate-in fade-in duration-200 text-left">
                    <label htmlFor="disposisi-kamar" className="block text-[10px] font-extrabold text-indigo-800 uppercase tracking-wider">
                      🛌 Pilih Kamar & Kelas Rawat Inap (Ranap)
                    </label>
                    <select
                      id="disposisi-kamar"
                      value={disposisiKamar}
                      onChange={(e) => setDisposisiKamar(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 cursor-pointer"
                    >
                      <option value="Rawat Inap - VIP">Rawat Inap - VIP (Sesuai Kuota)</option>
                      <option value="Rawat Inap - Kelas 1">Rawat Inap - Kelas 1</option>
                      <option value="Rawat Inap - Kelas 2">Rawat Inap - Kelas 2</option>
                      <option value="Rawat Inap - Kelas 3">Rawat Inap - Kelas 3</option>
                      <option value="IGD (Instalasi Gawat Darurat) - Rawat Inap">IGD (Instalasi Gawat Darurat) - Rawat Inap</option>
                    </select>
                    
                    <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-[10px] text-indigo-900 font-semibold flex items-start gap-2 leading-relaxed">
                      <ShieldAlert size={14} className="shrink-0 text-indigo-600 mt-0.5" />
                      <div>
                        <p className="font-extrabold">⚠️ Petunjuk Penempatan Kelas:</p>
                        <p className="mt-0.5 font-medium text-slate-600">Pastikan pilihan kelas kamar (VIP, Kelas 1, 2, atau 3) sesuai dengan hasil verifikasi kuota & penjaminan pendaftaran serta persetujuan kasir.</p>
                      </div>
                    </div>
                  </div>
                )}

                {disposisiTipe === 'tetap' && (
                  <div className="p-3 bg-slate-100 rounded-xl text-[10px] text-slate-600 font-bold text-center border border-slate-200">
                    Pasien akan tetap berada di unit pelayanan saat ini: <span className="text-amber-700 font-black">{patient.kamar}</span>
                  </div>
                )}
              </div>

              {/* Outward Referral Letter Generation (Rujukan Keluar) */}
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100/80 space-y-3">
                <label className="flex items-center gap-2 font-bold text-slate-700 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isReferralNeeded}
                    onChange={(e) => setIsReferralNeeded(e.target.checked)}
                    className="rounded border-slate-300 text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer"
                  />
                  <span>Buat Surat Rujukan Keluar (Rujukan Faskes Lanjutan)</span>
                </label>
                
                {isReferralNeeded && (
                  <div className="space-y-2.5 pt-1.5 border-t border-amber-100/80 animate-in fade-in duration-150">
                    <div>
                      <label className="block text-[10px] font-extrabold text-amber-800 uppercase mb-1">Rumah Sakit Tujuan Rujukan</label>
                      <select
                        value={rsTujuan}
                        onChange={(e) => setRsTujuan(e.target.value)}
                        required={isReferralNeeded}
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
                      >
                        <option value="">-- Pilih RS Rujukan --</option>
                        <option value="RSUD Sayang Cianjur">RSUD Sayang Cianjur (Tipe B)</option>
                        <option value="RS Bhayangkara Cianjur">RS Bhayangkara Cianjur (Tipe C)</option>
                        <option value="RS Dr. Hasan Sadikin Bandung">RS Dr. Hasan Sadikin Bandung (Faskes Tingkat 3 / Tipe A)</option>
                        <option value="RS Paru Dr. M. Goenawan Partowidigdo Cisarua">RS Paru Dr. M. Goenawan Partowidigdo Cisarua</option>
                        <option value="RS Jantung dan Pembuluh Darah Harapan Kita Jakarta">RS Jantung Harapan Kita Jakarta</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-amber-800 uppercase mb-1">Poliklinik Spesialis Tujuan</label>
                      <input
                        type="text"
                        placeholder="Contoh: Spesialis Bedah Saraf / Spesialis Jantung"
                        value={poliTujuan}
                        onChange={(e) => setPoliTujuan(e.target.value)}
                        required={isReferralNeeded}
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-amber-800 uppercase mb-1">Alasan Klinis Rujukan</label>
                      <textarea
                        rows={2}
                        placeholder="Tulis alasan medis rujukan (cth: CT Scan kontras, MRI otak, tindakan PCI, dll.)"
                        value={alasanRujukan}
                        onChange={(e) => setAlasanRujukan(e.target.value)}
                        required={isReferralNeeded}
                        className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer text-center"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-xl text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer text-center"
                >
                  Simpan Rekam Medis
                </button>
              </div>
            </form>

            {/* Column 2: Medicine & Actions Picker Panel (7 cols on large screens) */}
            <div className="lg:col-span-7 p-6 bg-slate-50/40 flex flex-col space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <Pill size={14} className="text-amber-500" /> Katalog Obat & Tindakan Cepat
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Klik item untuk mengisi teks dan biaya otomatis</p>
                </div>
                
                {/* Search box */}
                <div className="relative shrink-0 sm:max-w-xs w-full">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari obat / tindakan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-800 bg-white"
                  />
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
                {(['Semua', 'Umum', 'Paru', 'Penyakit Dalam', 'Tindakan Inap'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-1 px-2.5 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer text-center ${
                      activeTab === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab === 'Tindakan Inap' ? 'Ranap/Lab' : tab}
                  </button>
                ))}
              </div>

              {/* Medicine Grid */}
              <div className="overflow-y-auto max-h-[300px] pr-1 space-y-2">
                {filteredMedicines.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredMedicines.map((med) => (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => handleAddMedicine(med)}
                        className="p-3 bg-white hover:bg-amber-50/50 hover:border-amber-200 border border-slate-100 rounded-xl text-left transition-all duration-150 flex flex-col justify-between cursor-pointer group shadow-xs active:scale-[0.98]"
                      >
                        <div className="flex items-start justify-between gap-1 w-full">
                          <span className="text-xs font-bold text-slate-800 group-hover:text-amber-900 line-clamp-1">
                            {med.name}
                          </span>
                          <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-full shrink-0 bg-slate-100 text-slate-500">
                            {med.category === 'Tindakan Inap' ? 'Ranap' : med.category}
                          </span>
                        </div>
                        <div className="flex items-center justify-between w-full mt-2 pt-1 border-t border-slate-50">
                          <span className="text-xs font-extrabold text-slate-600 font-mono">
                            Rp {med.price.toLocaleString('id-ID')}
                          </span>
                          <span className="text-[10px] font-black text-amber-500 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                            <Plus size={11} strokeWidth={3} /> Tambah
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-400">
                    <p className="text-xs font-semibold">Tidak menemukan obat atau tindakan medis.</p>
                    <p className="text-[10px] mt-0.5">Coba gunakan kata kunci pencarian yang lain.</p>
                  </div>
                )}
              </div>

              {/* Info Tip */}
              <div className="p-3.5 bg-orange-50 rounded-xl border border-orange-100 text-[10px] text-orange-800 leading-normal font-semibold">
                💡 <b>Tips Cepat:</b> Anda dapat mengklik beberapa obat/tindakan berturut-turut. Sistem akan otomatis menyusun daftar nama obat teratur dan menjumlahkan seluruh biayanya secara kumulatif.
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

