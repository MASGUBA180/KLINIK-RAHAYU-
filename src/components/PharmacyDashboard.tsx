import { useState, useEffect, FormEvent } from 'react';
import { Pasien } from '../types';
import { 
  Pill, 
  Check, 
  Clock, 
  Search, 
  HeartPulse, 
  AlertTriangle, 
  Plus, 
  Package, 
  RefreshCw, 
  Layers, 
  Minus,
  CheckCircle2,
  ListFilter
} from 'lucide-react';

interface PharmacyDashboardProps {
  patients: Pasien[];
  onUpdatePharmacyStatus: (id: number, status: 'Menunggu' | 'Disiapkan' | 'Selesai') => void;
  themeColor?: string;
}

interface DrugItem {
  id: string;
  name: string;
  stock: number;
  minStock: number;
  unit: string;
  category: 'Umum' | 'Paru' | 'Penyakit Dalam' | 'Injeksi / Cairan' | 'Lain-lain';
  price: number;
}

const DEFAULT_DRUGS: DrugItem[] = [
  { id: '1', name: 'Paracetamol 500mg', stock: 120, minStock: 20, unit: 'Tablet', category: 'Umum', price: 15000 },
  { id: '2', name: 'Vitamin C 1000mg', stock: 85, minStock: 15, unit: 'Tablet', category: 'Umum', price: 10000 },
  { id: '3', name: 'Antasida Doen (Maag)', stock: 60, minStock: 15, unit: 'Tablet', category: 'Umum', price: 12000 },
  { id: '4', name: 'Cetirizine 10mg (Alergi)', stock: 45, minStock: 10, unit: 'Tablet', category: 'Umum', price: 18000 },
  { id: '5', name: 'Amoxicillin 500mg', stock: 12, minStock: 25, unit: 'Tablet', category: 'Umum', price: 25000 }, // Low stock!
  { id: '6', name: 'Ambroxol Syrup (Batuk)', stock: 35, minStock: 10, unit: 'Botol', category: 'Paru', price: 22000 },
  { id: '7', name: 'Salbutamol Inhaler 100mcg', stock: 22, minStock: 5, unit: 'Pcs', category: 'Paru', price: 85000 },
  { id: '8', name: 'Metformin 500mg (Diabetes)', stock: 95, minStock: 20, unit: 'Tablet', category: 'Penyakit Dalam', price: 20000 },
  { id: '9', name: 'Amlodipine 10mg (Hipertensi)', stock: 150, minStock: 30, unit: 'Tablet', category: 'Penyakit Dalam', price: 30000 },
  { id: '10', name: 'Infus RL (Ringer Lactate) 500ml', stock: 8, minStock: 15, unit: 'Botol', category: 'Injeksi / Cairan', price: 45000 }, // Low stock!
  { id: '11', name: 'Injeksi Ketorolac 30mg', stock: 40, minStock: 10, unit: 'Ampul', category: 'Injeksi / Cairan', price: 25000 }
];

export default function PharmacyDashboard({
  patients,
  onUpdatePharmacyStatus,
  themeColor = 'orange'
}: PharmacyDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'resep' | 'stok'>('resep');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Pasien | null>(null);

  // Drugs Inventory States
  const [drugs, setDrugs] = useState<DrugItem[]>(() => {
    const saved = localStorage.getItem('hms_pharmacy_drugs');
    return saved ? JSON.parse(saved) : DEFAULT_DRUGS;
  });

  // New Drug Form States
  const [newDrugName, setNewDrugName] = useState('');
  const [newDrugStock, setNewDrugStock] = useState('');
  const [newDrugMin, setNewDrugMin] = useState('');
  const [newDrugUnit, setNewDrugUnit] = useState('Tablet');
  const [newDrugCategory, setNewDrugCategory] = useState<'Umum' | 'Paru' | 'Penyakit Dalam' | 'Injeksi / Cairan' | 'Lain-lain'>('Umum');
  const [newDrugPrice, setNewDrugPrice] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [inventorySearch, setInventorySearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Filter patients that have diagnosis and medicines (diagnosa is not '-' and has statusFarmasi)
  const pharmacyPatients = patients.filter((p) => {
    const hasDiagnosis = p.diagnosa && p.diagnosa !== '-';
    const matchesSearch = p.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.nik.includes(searchTerm);
    return hasDiagnosis && matchesSearch;
  });

  // Get active selected patient if updated in parent patients list
  const currentPatient = selectedPatient 
    ? patients.find(p => p.id === selectedPatient.id) || selectedPatient 
    : null;

  const getThemeTextClass = () => {
    if (themeColor === 'emerald') return 'text-emerald-600';
    if (themeColor === 'indigo') return 'text-indigo-600';
    if (themeColor === 'teal') return 'text-teal-600';
    return 'text-orange-600';
  };

  const getThemeBgClass = () => {
    if (themeColor === 'emerald') return 'bg-emerald-600 text-white hover:bg-emerald-700';
    if (themeColor === 'indigo') return 'bg-indigo-600 text-white hover:bg-indigo-700';
    if (themeColor === 'teal') return 'bg-teal-600 text-white hover:bg-teal-700';
    return 'bg-orange-600 text-white hover:bg-orange-700';
  };

  const getThemeBorderClass = () => {
    if (themeColor === 'emerald') return 'border-emerald-500';
    if (themeColor === 'indigo') return 'border-indigo-500';
    if (themeColor === 'teal') return 'border-teal-500';
    return 'border-orange-500';
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('hms_pharmacy_drugs', JSON.stringify(drugs));
  }, [drugs]);

  // Handle drug dispensing and stock auto-deduction
  const handleDeliverMedicine = (patientId: number, diagnosaString: string) => {
    const meds = diagnosaString.split(',');
    
    setDrugs((prevDrugs) => {
      const updated = prevDrugs.map((drug) => {
        // Find if this drug name matches any medicine prescribed
        const isMatched = meds.some((med) => {
          const cleanMed = med.toLowerCase().trim();
          // Match by first word or core brand (e.g. "Amoxicillin" matches "Amoxicillin 500mg")
          const drugCoreName = drug.name.split(' ')[0].toLowerCase();
          return cleanMed.includes(drugCoreName);
        });

        if (isMatched) {
          // Standard tablet deduction is 10 tabs, liquids/pcs is 1 unit
          const deductQuantity = drug.unit === 'Botol' || drug.unit === 'Pcs' ? 1 : 10;
          return {
            ...drug,
            stock: Math.max(0, drug.stock - deductQuantity)
          };
        }
        return drug;
      });
      return updated;
    });

    onUpdatePharmacyStatus(patientId, 'Selesai');
  };

  // Add new drug to stock
  const handleAddDrug = (e: FormEvent) => {
    e.preventDefault();
    if (!newDrugName.trim() || !newDrugStock || !newDrugPrice) return;

    const newDrug: DrugItem = {
      id: Date.now().toString(),
      name: newDrugName.trim(),
      stock: parseInt(newDrugStock) || 0,
      minStock: parseInt(newDrugMin) || 10,
      unit: newDrugUnit,
      category: newDrugCategory,
      price: parseInt(newDrugPrice) || 0
    };

    setDrugs(prev => [...prev, newDrug]);
    setNewDrugName('');
    setNewDrugStock('');
    setNewDrugMin('');
    setNewDrugPrice('');
    setShowAddForm(false);
  };

  // Restock drug quantity
  const handleRestock = (id: string, amount: number) => {
    setDrugs(prev => prev.map(d => d.id === id ? { ...d, stock: d.stock + amount } : d));
  };

  // Count low stock items
  const lowStockCount = drugs.filter(d => d.stock <= d.minStock).length;

  return (
    <div className="space-y-6">
      
      {/* Sub-tab navigation */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveSubTab('resep')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'resep'
              ? `${getThemeBorderClass()} ${getThemeTextClass()}`
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Clock size={15} />
          Dispensing E-Resep Pasien
        </button>
        <button
          onClick={() => setActiveSubTab('stok')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'stok'
              ? `${getThemeBorderClass()} ${getThemeTextClass()}`
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Package size={15} />
          Stok & Inventori Obat Apotek
          {lowStockCount > 0 && (
            <span className="px-1.5 py-0.5 bg-rose-100 text-rose-700 text-[9px] rounded-md font-black animate-pulse">
              {lowStockCount} LOW
            </span>
          )}
        </button>
      </div>

      {activeSubTab === 'resep' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
          {/* Sidebar: Patient queue for pharmacy */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 bg-slate-50 rounded-lg ${getThemeTextClass()}`}>
                  <Pill size={18} />
                </div>
                <h3 className="text-sm font-black text-slate-900">Daftar Antrean Resep (Apotek)</h3>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-bold">
                {pharmacyPatients.length} Resep Terdata
              </span>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Cari nama pasien / NIK..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            {/* Patient queue cards */}
            <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
              {pharmacyPatients.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs font-medium space-y-1.5">
                  <Pill className="mx-auto text-slate-300" size={24} />
                  <p>Tidak ada antrean resep yang cocok</p>
                </div>
              ) : (
                pharmacyPatients.map((p) => {
                  const status = p.statusFarmasi || 'Menunggu';
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPatient(p)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 ${
                        currentPatient?.id === p.id
                          ? 'bg-slate-50/80 border-slate-900 shadow-xs'
                          : 'bg-white border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-900 text-xs truncate">{p.nama}</h4>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">NIK: {p.nik}</p>
                        </div>
                        <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded border ${
                          status === 'Selesai'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : status === 'Disiapkan'
                            ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                        }`}>
                          {status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 border-t border-slate-100/60 pt-2">
                        <span className="truncate bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 max-w-[140px]">{p.kamar}</span>
                        <span className="font-semibold text-slate-400">{p.waktuMasuk ? p.waktuMasuk.split(',')[1] || p.waktuMasuk : '-'}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Main Panel: Selected Resep dispensing steps */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[480px]">
            {currentPatient ? (
              <div className="space-y-5">
                {/* Pharmacy details header */}
                <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lembar Instruksi Dispensing Apotek</p>
                    <h3 className="text-base font-black text-slate-950 mt-1">{currentPatient.nama}</h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Layanan: <span className="text-amber-700 font-bold">{currentPatient.kamar}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Status Obat</p>
                    <div className="mt-1">
                      <span className={`px-2.5 py-1 text-xs font-black uppercase rounded-lg border ${
                        (currentPatient.statusFarmasi || 'Menunggu') === 'Selesai'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : (currentPatient.statusFarmasi || 'Menunggu') === 'Disiapkan'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}>
                        {(currentPatient.statusFarmasi || 'Menunggu')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Vital parameters check inside Pharmacy */}
                {currentPatient.tensi && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-5 text-center divide-x divide-slate-200">
                    <div>
                      <p className="text-[8px] text-slate-400 font-bold uppercase">Tensi</p>
                      <p className="font-mono font-bold text-slate-800 text-[11px] mt-0.5">{currentPatient.tensi} mmHg</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-slate-400 font-bold uppercase">Suhu</p>
                      <p className="font-mono font-bold text-slate-800 text-[11px] mt-0.5">{currentPatient.suhu}°C</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-slate-400 font-bold uppercase">Nadi</p>
                      <p className="font-mono font-bold text-slate-800 text-[11px] mt-0.5">{currentPatient.nadi} bpm</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-slate-400 font-bold uppercase">Nafas</p>
                      <p className="font-mono font-bold text-slate-800 text-[11px] mt-0.5">{currentPatient.nafas} x/m</p>
                    </div>
                    <div>
                      <p className="text-[8px] text-slate-400 font-bold uppercase">BB</p>
                      <p className="font-mono font-bold text-slate-800 text-[11px] mt-0.5">{currentPatient.beratBadan} kg</p>
                    </div>
                  </div>
                )}

                {/* Diagnosis & Prescribed Medications details */}
                <div className="space-y-3.5">
                  <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-2">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Diagnosa Klinis Utama (Instruksi DPJP)</p>
                    <p className="text-xs text-slate-800 font-bold bg-white p-2.5 border border-slate-100 rounded-xl leading-relaxed">
                      {currentPatient.diagnosa}
                    </p>
                  </div>

                  <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-2.5">
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Daftar E-Resep & Obat Diramu</p>
                    <div className="bg-white border border-slate-100 rounded-xl p-3 divide-y divide-slate-100 space-y-2 text-xs">
                      {currentPatient.diagnosa && currentPatient.diagnosa.split(',').map((med, idx) => {
                        const trimmed = med.trim();
                        if (!trimmed) return null;

                        // Match item with inventory to display live stock availability
                        const matchedDrug = drugs.find(d => trimmed.toLowerCase().includes(d.name.split(' ')[0].toLowerCase()));
                        const isLow = matchedDrug ? matchedDrug.stock <= matchedDrug.minStock : false;

                        return (
                          <div key={idx} className="flex justify-between items-center py-2 first:pt-0 last:pb-0 gap-2">
                            <div className="space-y-0.5">
                              <span className="font-semibold text-slate-800 block">{trimmed}</span>
                              {matchedDrug && (
                                <span className={`text-[9px] font-bold flex items-center gap-1 ${isLow ? 'text-rose-600' : 'text-slate-400'}`}>
                                  {isLow ? <AlertTriangle size={10} /> : <Package size={10} />}
                                  Stok Tersedia: {matchedDrug.stock} {matchedDrug.unit}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500 font-bold bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md shrink-0">
                              Aturan Pakai: 3 x 1 Hari (S.U.P)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Dispensing Action Steps */}
                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  {(currentPatient.statusFarmasi || 'Menunggu') === 'Menunggu' && (
                    <button
                      onClick={() => onUpdatePharmacyStatus(currentPatient.id, 'Disiapkan')}
                      className={`flex-1 py-3 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md text-center flex items-center justify-center gap-1.5 ${getThemeBgClass()}`}
                    >
                      <Clock size={14} /> Mulai Menyiapkan Resep
                    </button>
                  )}

                  {(currentPatient.statusFarmasi || 'Menunggu') === 'Disiapkan' && (
                    <>
                      <button
                        onClick={() => onUpdatePharmacyStatus(currentPatient.id, 'Menunggu')}
                        className="py-3 px-4 font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all cursor-pointer text-center"
                      >
                        Kembalikan Status
                      </button>
                      <button
                        onClick={() => handleDeliverMedicine(currentPatient.id, currentPatient.diagnosa || '')}
                        className="flex-1 py-3 font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all cursor-pointer shadow-md text-center flex items-center justify-center gap-1.5"
                      >
                        <Check size={14} /> Serahkan Obat & Selesai Farmasi
                      </button>
                    </>
                  )}

                  {(currentPatient.statusFarmasi || 'Menunggu') === 'Selesai' && (
                    <div className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-800">
                      <div className="flex items-center gap-2">
                        <Check className="text-emerald-600 animate-bounce shrink-0" size={18} />
                        <p className="text-xs font-bold">Resep Telah Selesai Disiapkan, Stok Auto-Dipotong, dan Obat Sudah Diserahkan.</p>
                      </div>
                      <button
                        onClick={() => onUpdatePharmacyStatus(currentPatient.id, 'Disiapkan')}
                        className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer shrink-0"
                      >
                        Edit Status
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2 py-16">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                  <Pill size={24} />
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">Pilih Antrean E-Resep</h4>
                <p className="text-xs text-slate-500 max-w-xs">Silakan pilih resep obat pasien dari kolom antrean sebelah kiri untuk mulai meramu dan menyiapkan obat.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* DRUGS STOCK & INVENTORY WORKSPACE */
        <div className="space-y-6 text-left animate-fade-in">
          
          {/* Inventory Overview Header */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Package className={getThemeTextClass()} size={18} />
                Inventori Stok Apotek Rumah Sakit
              </h3>
              <p className="text-xs text-slate-500">Pemantauan & Restocking berkala sediaan farmasi terintegrasi.</p>
            </div>
            
            {/* Search and Filter */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                <input
                  type="text"
                  placeholder="Cari obat..."
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-slate-200 rounded-xl text-xs font-bold px-2.5 py-1.5 text-slate-600 focus:outline-none bg-white"
              >
                <option value="All">Semua Kategori</option>
                <option value="Umum">Umum</option>
                <option value="Paru">Paru</option>
                <option value="Penyakit Dalam">Penyakit Dalam</option>
                <option value="Injeksi / Cairan">Injeksi / Cairan</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>
            </div>

            {/* Quick Actions */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className={`px-3 py-1.5 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-xs ${getThemeBgClass()}`}
              >
                <Plus size={14} />
                Tambah Sediaan Baru
              </button>
            </div>
          </div>

          {/* New Drug Form (Expandable) */}
          {showAddForm && (
            <form onSubmit={handleAddDrug} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 max-w-2xl animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Form Tambah Sediaan Farmasi Baru</h4>
                <button type="button" onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600">
                  <Minus size={15} />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="col-span-2 space-y-1">
                  <label className="font-bold text-slate-500">Nama Obat & Sediaan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ibuprofen 400mg"
                    value={newDrugName}
                    onChange={(e) => setNewDrugName(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500">Kategori</label>
                  <select
                    value={newDrugCategory}
                    onChange={(e) => setNewDrugCategory(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-bold bg-white"
                  >
                    <option value="Umum">Umum</option>
                    <option value="Paru">Paru</option>
                    <option value="Penyakit Dalam">Penyakit Dalam</option>
                    <option value="Injeksi / Cairan">Injeksi / Cairan</option>
                    <option value="Lain-lain">Lain-lain</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500">Satuan Sediaan</label>
                  <select
                    value={newDrugUnit}
                    onChange={(e) => setNewDrugUnit(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-bold bg-white"
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Botol">Botol</option>
                    <option value="Ampul">Ampul</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Kapsul">Kapsul</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500">Stok Awal</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="100"
                    value={newDrugStock}
                    onChange={(e) => setNewDrugStock(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-500">Batas Minimum (Alert)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="20"
                    value={newDrugMin}
                    onChange={(e) => setNewDrugMin(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white font-mono"
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="font-bold text-slate-500">Harga Eceran Tertinggi (HET)</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-2.5 text-slate-400 font-bold">Rp</span>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="15000"
                      value={newDrugPrice}
                      onChange={(e) => setNewDrugPrice(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 pl-8 font-extrabold bg-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="submit"
                  className={`px-4 py-2 font-black text-xs rounded-xl shadow-md ${getThemeBgClass()}`}
                >
                  Simpan Obat Baru
                </button>
              </div>
            </form>
          )}

          {/* Sediaan Table Log */}
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-4">Kode Sediaan</th>
                  <th className="p-4">Nama Sediaan Obat</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Sisa Stok</th>
                  <th className="p-4">Status & Kelayakan</th>
                  <th className="p-4">Harga (HET)</th>
                  <th className="p-4 text-right">Manajemen Stok (Quick Restock)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {drugs
                  .filter((d) => {
                    const matchSearch = d.name.toLowerCase().includes(inventorySearch.toLowerCase());
                    const matchCat = categoryFilter === 'All' ? true : d.category === categoryFilter;
                    return matchSearch && matchCat;
                  })
                  .map((drug) => {
                    const isLow = drug.stock <= drug.minStock;
                    return (
                      <tr key={drug.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-mono font-bold text-slate-400">#OBT-{drug.id.padStart(4, '0')}</td>
                        <td className="p-4">
                          <p className="font-extrabold text-slate-900">{drug.name}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">{drug.unit}</p>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-bold text-[10px]">
                            {drug.category}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`font-mono font-extrabold text-sm ${isLow ? 'text-rose-600' : 'text-slate-800'}`}>
                            {drug.stock}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold ml-1">{drug.unit}</span>
                        </td>
                        <td className="p-4">
                          {isLow ? (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-md font-black text-[9px] flex items-center gap-1 w-max">
                              <AlertTriangle size={11} /> CRITICAL (MIN {drug.minStock})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md font-bold text-[9px] flex items-center gap-1 w-max">
                              <CheckCircle2 size={11} /> AMAN & CUKUP
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-bold text-slate-900 font-mono">
                          Rp {drug.price.toLocaleString('id-ID')}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => handleRestock(drug.id, 10)}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-100 rounded-lg text-[10px] font-bold cursor-pointer active:scale-95 transition-all"
                            >
                              +10 Sediaan
                            </button>
                            <button
                              onClick={() => handleRestock(drug.id, 50)}
                              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-lg text-[10px] font-bold cursor-pointer active:scale-95 transition-all"
                            >
                              +50 Sediaan
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
