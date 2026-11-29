import { useState, useMemo } from 'react';
import { Pasien } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Line,
  ComposedChart
} from 'recharts';
import {
  TrendingUp,
  CreditCard,
  Stethoscope,
  Activity,
  Filter,
  Download,
  Printer,
  Sparkles,
  AlertCircle,
  FileSpreadsheet,
  Building2,
  Users,
  ShieldCheck,
  Search,
  PieChart as PieIcon,
  BarChart3,
  LayoutGrid
} from 'lucide-react';

interface MonthlyReportsProps {
  patients: Pasien[];
  themeColor: string;
  currentLang?: 'id' | 'en';
  onSeedSampleData?: (samples: Pasien[]) => void;
}

export interface DiagnosisCategoryInfo {
  name: string;
  count: number;
  totalBilling: number;
  percentage: number;
  color: string;
}

export default function MonthlyReports({
  patients,
  themeColor,
  currentLang = 'id',
  onSeedSampleData
}: MonthlyReportsProps) {
  const isEn = currentLang === 'en';

  // Filter & view states
  const [selectedPeriod, setSelectedPeriod] = useState<'30' | '14' | '7' | 'all'>('30');
  const [selectedPoli, setSelectedPoli] = useState<string>('Semua');
  const [selectedPenjamin, setSelectedPenjamin] = useState<string>('Semua');
  const [selectedStatus, setSelectedStatus] = useState<string>('Semua');
  const [searchDiagnosis, setSearchDiagnosis] = useState<string>('');
  const [activeChartTab, setActiveChartTab] = useState<'overview' | 'visits' | 'billing' | 'diagnosis'>('overview');
  const [isExporting, setIsExporting] = useState(false);

  const primaryColor = useMemo(() => {
    switch (themeColor) {
      case 'emerald': return '#059669';
      case 'indigo': return '#4f46e5';
      case 'teal': return '#0d9488';
      default: return '#ea580c';
    }
  }, [themeColor]);

  // Robust date parser supporting DD/MM/YYYY HH:mm, YYYY-MM-DD, and ISO strings
  const parsePatientDate = (waktuStr?: string): Date | null => {
    if (!waktuStr || waktuStr === '-' || waktuStr.trim() === '') return null;
    try {
      const trimmed = waktuStr.trim();
      const parts = trimmed.split(' ');
      const datePart = parts[0];

      const slashParts = datePart.split(/[-/]/);
      if (slashParts.length === 3) {
        if (slashParts[0].length === 4) {
          const y = parseInt(slashParts[0], 10);
          const m = parseInt(slashParts[1], 10) - 1;
          const d = parseInt(slashParts[2], 10);
          if (!isNaN(y) && !isNaN(m) && !isNaN(d)) return new Date(y, m, d);
        } else {
          const d = parseInt(slashParts[0], 10);
          const m = parseInt(slashParts[1], 10) - 1;
          const y = parseInt(slashParts[2], 10);
          if (!isNaN(y) && !isNaN(m) && !isNaN(d)) return new Date(y, m, d);
        }
      }
      const direct = new Date(trimmed);
      if (!isNaN(direct.getTime())) {
        return new Date(direct.getFullYear(), direct.getMonth(), direct.getDate());
      }
    } catch {
      // ignore invalid dates
    }
    return null;
  };

  // Clinical diagnosis grouping taxonomy
  const categorizeDiagnosis = (diagnosa: string, kamar?: string): string => {
    const text = `${diagnosa || ''} ${kamar || ''}`.toLowerCase();

    if (text.includes('diabetes') || text.includes('gula') || text.includes('hipertensi') || text.includes('kolesterol') || text.includes('penyakit dalam') || text.includes('ginjal') || text.includes('asam urat') || text.includes('dislipidemia')) {
      return 'Penyakit Dalam & Metabolik';
    }
    if (text.includes('ispa') || text.includes('paru') || text.includes('asma') || text.includes('batuk') || text.includes('bronkitis') || text.includes('tbc') || text.includes('sesak') || text.includes('pneumonia')) {
      return 'Respirasi & Paru';
    }
    if (text.includes('gastritis') || text.includes('lambung') || text.includes('maag') || text.includes('dispepsia') || text.includes('diare') || text.includes('pencernaan') || text.includes('gerd') || text.includes('mual')) {
      return 'Gastrointestinal & Pencernaan';
    }
    if (text.includes('tifoid') || text.includes('dbd') || text.includes('demam') || text.includes('dengue') || text.includes('malaria') || text.includes('infeksi') || text.includes('faringitis')) {
      return 'Infeksi Tropis & Demam';
    }
    if (text.includes('anak') || text.includes('pediatrik') || text.includes('kejang demam') || text.includes('tumbuh kembang')) {
      return 'Kesehatan Anak & Pediatrik';
    }
    if (text.includes('kandungan') || text.includes('hamil') || text.includes('anc') || text.includes('kebidanan') || text.includes('persalinan') || text.includes('obgyn')) {
      return 'Kebidanan & Kandungan';
    }
    if (text.includes('luka') || text.includes('fraktur') || text.includes('trauma') || text.includes('kecelakaan') || text.includes('igd') || text.includes('jahit') || text.includes('darurat') || text.includes('vulnus')) {
      return 'Trauma, Bedah & IGD';
    }
    if (text.includes('umum') || text.includes('checkup') || text.includes('pusing') || text.includes('migrain') || text.includes('kelelahan') || text.includes('sehat')) {
      return 'Konsultasi & Pemeriksaan Umum';
    }
    return 'Lain-lain / Spesialis Lain';
  };

  // Normalized today midnight date so 30-day window is exact
  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Filter patients consistently across KPIs, Charts, and Table
  const filteredPatients = useMemo(() => {
    const daysLimit = selectedPeriod === '30' ? 30 : selectedPeriod === '14' ? 14 : selectedPeriod === '7' ? 7 : 3650;
    const cutoffDate = new Date(todayStart.getTime() - (daysLimit - 1) * 24 * 60 * 60 * 1000);

    return patients.filter((p) => {
      const pDate = parsePatientDate(p.waktuMasuk);
      if (selectedPeriod !== 'all') {
        if (!pDate || pDate < cutoffDate || pDate > todayStart) {
          return false;
        }
      }

      if (selectedPoli !== 'Semua' && !p.kamar.toLowerCase().includes(selectedPoli.toLowerCase())) {
        return false;
      }

      const normalizedPenjamin = p.jenisPenjamin || 'Umum / Mandiri';
      if (selectedPenjamin !== 'Semua' && normalizedPenjamin !== selectedPenjamin) {
        return false;
      }

      if (selectedStatus !== 'Semua' && p.status !== selectedStatus) {
        return false;
      }

      return true;
    });
  }, [patients, selectedPeriod, selectedPoli, selectedPenjamin, selectedStatus, todayStart]);

  // 1. Daily Time Series for Visit Trends & Total Billing
  const { dailyTrends, totalVisitsInPeriod, totalBillingInPeriod, avgBillPerPatient, activeDayCount } = useMemo(() => {
    let daysCount = selectedPeriod === '30' ? 30 : selectedPeriod === '14' ? 14 : selectedPeriod === '7' ? 7 : 30;

    if (selectedPeriod === 'all' && filteredPatients.length > 0) {
      let earliest = todayStart.getTime();
      filteredPatients.forEach((p) => {
        const d = parsePatientDate(p.waktuMasuk);
        if (d && d.getTime() < earliest) {
          earliest = d.getTime();
        }
      });
      const diffDays = Math.floor((todayStart.getTime() - earliest) / (24 * 60 * 60 * 1000)) + 1;
      daysCount = Math.min(Math.max(diffDays, 30), 365);
    }

    const dailyMap: {
      [key: string]: {
        dateStr: string;
        dateLabel: string;
        rawatJalan: number;
        rawatInap: number;
        totalVisits: number;
        billing: number;
      };
    } = {};

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(todayStart.getTime() - i * 24 * 60 * 60 * 1000);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const key = `${yyyy}-${mm}-${dd}`;
      const label = d.toLocaleDateString(isEn ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short' });

      dailyMap[key] = {
        dateStr: key,
        dateLabel: label,
        rawatJalan: 0,
        rawatInap: 0,
        totalVisits: 0,
        billing: 0
      };
    }

    let sumBilling = 0;
    let sumVisits = 0;

    filteredPatients.forEach((p) => {
      const billAmount = p.totalTagihan || p.biaya || 0;
      const isInpatient = p.kamar.includes('Rawat Inap') || p.kamar.includes('IGD');
      const pDate = parsePatientDate(p.waktuMasuk);

      if (pDate) {
        const yyyy = pDate.getFullYear();
        const mm = String(pDate.getMonth() + 1).padStart(2, '0');
        const dd = String(pDate.getDate()).padStart(2, '0');
        const key = `${yyyy}-${mm}-${dd}`;

        if (dailyMap[key]) {
          dailyMap[key].totalVisits += 1;
          dailyMap[key].billing += billAmount;
          if (isInpatient) {
            dailyMap[key].rawatInap += 1;
          } else {
            dailyMap[key].rawatJalan += 1;
          }
        }
      }

      sumVisits += 1;
      sumBilling += billAmount;
    });

    let runningCumBilling = 0;
    const trendsArray = Object.values(dailyMap).map((item) => {
      runningCumBilling += item.billing;
      return {
        ...item,
        cumBilling: runningCumBilling
      };
    });

    return {
      dailyTrends: trendsArray,
      totalVisitsInPeriod: sumVisits,
      totalBillingInPeriod: sumBilling,
      avgBillPerPatient: sumVisits > 0 ? Math.round(sumBilling / sumVisits) : 0,
      activeDayCount: trendsArray.length || 1
    };
  }, [filteredPatients, selectedPeriod, todayStart, isEn]);

  // 2. Diagnosis Categories Breakdown & Ranking
  const { diagnosisCategories, topDiagnosisDetails, mostFrequentCategory } = useMemo(() => {
    const categoryMap: { [key: string]: { count: number; totalBilling: number } } = {};
    const singleDiagMap: { [key: string]: { count: number; totalBilling: number; category: string } } = {};

    const CATEGORY_COLORS: { [key: string]: string } = {
      'Penyakit Dalam & Metabolik': '#f97316',
      'Respirasi & Paru': '#06b6d4',
      'Gastrointestinal & Pencernaan': '#10b981',
      'Infeksi Tropis & Demam': '#ef4444',
      'Kesehatan Anak & Pediatrik': '#8b5cf6',
      'Kebidanan & Kandungan': '#ec4899',
      'Trauma, Bedah & IGD': '#eab308',
      'Konsultasi & Pemeriksaan Umum': '#3b82f6',
      'Lain-lain / Spesialis Lain': '#64748b'
    };

    filteredPatients.forEach((p) => {
      const diagClean = p.diagnosa && p.diagnosa !== '-' ? p.diagnosa : 'Pemeriksaan Klinis Rutin';
      const cat = categorizeDiagnosis(diagClean, p.kamar);
      const bill = p.totalTagihan || p.biaya || 0;

      if (!categoryMap[cat]) {
        categoryMap[cat] = { count: 0, totalBilling: 0 };
      }
      categoryMap[cat].count += 1;
      categoryMap[cat].totalBilling += bill;

      if (!singleDiagMap[diagClean]) {
        singleDiagMap[diagClean] = { count: 0, totalBilling: 0, category: cat };
      }
      singleDiagMap[diagClean].count += 1;
      singleDiagMap[diagClean].totalBilling += bill;
    });

    const totalCount = filteredPatients.length || 1;
    const catArray: DiagnosisCategoryInfo[] = Object.entries(categoryMap)
      .map(([name, data]) => ({
        name,
        count: data.count,
        totalBilling: data.totalBilling,
        percentage: Math.round((data.count / totalCount) * 100),
        color: CATEGORY_COLORS[name] || '#64748b'
      }))
      .sort((a, b) => b.count - a.count);

    const singleDiagList = Object.entries(singleDiagMap)
      .map(([name, data]) => ({
        name,
        count: data.count,
        totalBilling: data.totalBilling,
        avgBilling: Math.round(data.totalBilling / (data.count || 1)),
        category: data.category,
        percentage: Math.round((data.count / totalCount) * 100)
      }))
      .sort((a, b) => b.count - a.count);

    const mostFreq = catArray.length > 0 ? catArray[0] : null;

    return {
      diagnosisCategories: catArray,
      topDiagnosisDetails: singleDiagList,
      mostFrequentCategory: mostFreq
    };
  }, [filteredPatients]);

  // 3. Payment Method & Polyclinic Breakdown
  const { paymentBreakdown, polyclinicBreakdown } = useMemo(() => {
    const penjaminMap: { [key: string]: { count: number; billing: number } } = {
      'BPJS Kesehatan': { count: 0, billing: 0 },
      'Umum / Mandiri': { count: 0, billing: 0 },
      'Asuransi Swasta': { count: 0, billing: 0 }
    };
    const poliMap: { [key: string]: { count: number; billing: number } } = {};

    filteredPatients.forEach((p) => {
      const penjamin = p.jenisPenjamin || 'Umum / Mandiri';
      const bill = p.totalTagihan || p.biaya || 0;
      if (!penjaminMap[penjamin]) {
        penjaminMap[penjamin] = { count: 0, billing: 0 };
      }
      penjaminMap[penjamin].count += 1;
      penjaminMap[penjamin].billing += bill;

      const shortPoli = p.kamar.split(' (')[0].replace('Instalasi Gawat Darurat', 'IGD');
      if (!poliMap[shortPoli]) {
        poliMap[shortPoli] = { count: 0, billing: 0 };
      }
      poliMap[shortPoli].count += 1;
      poliMap[shortPoli].billing += bill;
    });

    const penjaminArr = Object.entries(penjaminMap).map(([name, data]) => ({
      name,
      'Jumlah Pasien': data.count,
      'Total Billing (Rp)': data.billing
    }));

    const poliArr = Object.entries(poliMap)
      .map(([unit, data]) => ({
        unit,
        visits: data.count,
        billing: data.billing
      }))
      .sort((a, b) => b.visits - a.visits);

    return {
      paymentBreakdown: penjaminArr,
      polyclinicBreakdown: poliArr
    };
  }, [filteredPatients]);

  const visibleSingleDiagnoses = useMemo(() => {
    if (!searchDiagnosis.trim()) return topDiagnosisDetails.slice(0, 10);
    return topDiagnosisDetails.filter((d) =>
      d.name.toLowerCase().includes(searchDiagnosis.toLowerCase()) ||
      d.category.toLowerCase().includes(searchDiagnosis.toLowerCase())
    );
  }, [topDiagnosisDetails, searchDiagnosis]);

  // CSV Export Function
  const handleExportCSV = () => {
    setIsExporting(true);
    try {
      const headers = [
        'ID Pasien',
        'Nama Pasien',
        'NIK',
        'Kamar / Poliklinik',
        'Diagnosa',
        'Kategori Diagnosa',
        'Waktu Masuk',
        'Waktu Keluar',
        'Status',
        'Penjamin',
        'Metode Pembayaran',
        'Total Tagihan (Rp)'
      ];

      const rows = filteredPatients.map((p) => [
        p.id,
        `"${p.nama}"`,
        `"${p.nik}"`,
        `"${p.kamar}"`,
        `"${p.diagnosa || '-'}"`,
        `"${categorizeDiagnosis(p.diagnosa, p.kamar)}"`,
        `"${p.waktuMasuk}"`,
        `"${p.waktuKeluar || '-'}"`,
        `"${p.status}"`,
        `"${p.jenisPenjamin || 'Umum / Mandiri'}"`,
        `"${p.metodePembayaran || '-'}"`,
        p.totalTagihan || p.biaya || 0
      ]);

      const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `laporan-medis-bulanan-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('Export failed:', e);
    } finally {
      setTimeout(() => setIsExporting(false), 500);
    }
  };

  // Realistic 30-day clinic sample data generator
  const handleGenerate30DaySampleData = () => {
    const sampleNames = [
      'Budi Santoso', 'Siti Aminah', 'Ahmad Dahlan', 'Dewi Lestari', 'Hendra Kusuma',
      'Rini Susanti', 'Agus Setiawan', 'Mega Utami', 'Bambang Tri', 'Nurul Hidayah',
      'Fajar Pratama', 'Ratna Sari', 'Eko Wahyudi', 'Yuni Astuti', 'Dedi Mulyadi',
      'Maya Anggraini', 'Rian Saputra', 'Sri Wahyuni', 'Taufik Hidayat', 'Lina Marlina',
      'Rizky Ramadhan', 'Kartika Putri', 'Wawan Gunawan', 'Indah Permata', 'Hadi Wijaya'
    ];

    const sampleDiagnoses = [
      { d: 'Diabetes Melitus Tipe 2 Tanpa Komplikasi', k: 'Poli Penyakit Dalam (Diabetes, dll.)', fee: 180000, penjamin: 'BPJS Kesehatan' },
      { d: 'Hipertensi Esensial Stadium 1', k: 'Poli Penyakit Dalam (Diabetes, dll.)', fee: 150000, penjamin: 'BPJS Kesehatan' },
      { d: 'ISPA (Infeksi Saluran Pernapasan Akut)', k: 'Poli Paru', fee: 120000, penjamin: 'Umum / Mandiri' },
      { d: 'Asma Bronkial Eksaserbasi Ringan', k: 'Poli Paru', fee: 240000, penjamin: 'BPJS Kesehatan' },
      { d: 'Gastritis Akut Erosif', k: 'Poli Penyakit Dalam (Diabetes, dll.)', fee: 160000, penjamin: 'Umum / Mandiri' },
      { d: 'Demam Tifoid (Typhoid Fever)', k: 'Rawat Inap - Kelas 2', fee: 1250000, penjamin: 'BPJS Kesehatan' },
      { d: 'Dispepsia Fungsional', k: 'Poli Umum', fee: 95000, penjamin: 'Umum / Mandiri' },
      { d: 'Febris Konvulsi / Kejang Demam Anak', k: 'Poli Anak', fee: 350000, penjamin: 'BPJS Kesehatan' },
      { d: 'Pemeriksaan Rutin Kehamilan ANC Trimester 3', k: 'Poli Kandungan', fee: 200000, penjamin: 'Asuransi Swasta' },
      { d: 'Vulnus Laceratum Regio Antebrachii (Luka Robek)', k: 'IGD (Instalasi Gawat Darurat) - Rawat Jalan', fee: 280000, penjamin: 'Umum / Mandiri' },
      { d: 'Dengue Hemorrhagic Fever (DBD Derajat I)', k: 'Rawat Inap - Kelas 1', fee: 1850000, penjamin: 'Asuransi Swasta' },
      { d: 'Bronkitis Akut Bakterial', k: 'Poli Paru', fee: 190000, penjamin: 'BPJS Kesehatan' },
      { d: 'Diare Akut Dehidrasi Ringan-Sedang', k: 'IGD (Instalasi Gawat Darurat) - Rawat Inap', fee: 850000, penjamin: 'BPJS Kesehatan' },
      { d: 'Faringitis Akut & Tonsilitis', k: 'Poli Umum', fee: 85000, penjamin: 'Umum / Mandiri' },
      { d: 'Dislipidemia / Kolesterol Tinggi', k: 'Poli Penyakit Dalam (Diabetes, dll.)', fee: 140000, penjamin: 'BPJS Kesehatan' }
    ];

    const generated: Pasien[] = [];
    const baseNow = new Date();

    for (let i = 0; i < 30; i++) {
      const daysAgo = i;
      const targetDate = new Date(baseNow.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const dateStr = `${String(targetDate.getDate()).padStart(2, '0')}/${String(targetDate.getMonth() + 1).padStart(2, '0')}/${targetDate.getFullYear()} 09:${String(10 + (i % 45)).padStart(2, '0')}`;
      const keluarStr = `${String(targetDate.getDate()).padStart(2, '0')}/${String(targetDate.getMonth() + 1).padStart(2, '0')}/${targetDate.getFullYear()} 11:${String(30 + (i % 25)).padStart(2, '0')}`;

      const sampleDiag = sampleDiagnoses[i % sampleDiagnoses.length];
      const name = sampleNames[i % sampleNames.length];
      const nik = `3276${String(100000000000 + i * 493).slice(0, 12)}`;

      generated.push({
        id: Date.now() - (30 - i) * 86400000 - i,
        nama: name,
        nik: nik,
        kamar: sampleDiag.k,
        keluhan: `Keluhan terkait ${sampleDiag.d}`,
        waktuMasuk: dateStr,
        waktuKeluar: i % 4 === 0 ? '-' : keluarStr,
        status: i % 4 === 0 ? 'Dirawat' : 'Keluar / Sembuh',
        biaya: sampleDiag.fee,
        diagnosa: sampleDiag.d,
        totalTagihan: sampleDiag.fee + 50000,
        jenisPenjamin: sampleDiag.penjamin as Pasien['jenisPenjamin'],
        metodePembayaran: sampleDiag.penjamin === 'BPJS Kesehatan' ? 'Klaim BPJS' : (i % 2 === 0 ? 'QRIS / Transfer' : 'Tunai'),
        noAntrian: `A-${String((i % 20) + 1).padStart(2, '0')}`,
        statusPanggilan: 'Selesai'
      });
    }

    if (onSeedSampleData) {
      onSeedSampleData(generated);
    }
  };

  const renderVisitsChartCard = () => (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <TrendingUp size={18} className="text-orange-600" />
            {isEn ? 'Patient Visit & Admission Trends' : 'Tren Admisi & Kunjungan Pasien'} ({selectedPeriod === 'all' ? (isEn ? 'All History' : 'Semua Riwayat') : `${selectedPeriod} ${isEn ? 'Days' : 'Hari Terakhir'}`})
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            {isEn
              ? 'Daily patient visit volume separated between Outpatient Polyclinics and Inpatient / ER.'
              : 'Memvisualisasikan volume kunjungan harian terpisah antara Rawat Jalan (Poliklinik) dan Rawat Inap/IGD.'}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-slate-700">
            <span className="w-3 h-3 rounded-md bg-orange-500"></span> {isEn ? 'Outpatient (Poly)' : 'Rawat Jalan (Poli)'}
          </span>
          <span className="flex items-center gap-1.5 font-bold text-slate-700">
            <span className="w-3 h-3 rounded-md bg-purple-600"></span> {isEn ? 'Inpatient & ER' : 'Rawat Inap & IGD'}
          </span>
        </div>
      </div>

      <div className="h-72 w-full pr-2 text-xs font-mono">
        {dailyTrends.length === 0 || totalVisitsInPeriod === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-8 space-y-2">
            <AlertCircle size={32} className="text-slate-300 mx-auto" />
            <p className="font-bold text-slate-700">
              {isEn ? 'No Visits Found for Selected Filter' : 'Belum Ada Kunjungan Pada Filter Terpilih'}
            </p>
            <p className="text-[11px] text-slate-400 max-w-sm">
              {isEn
                ? 'Adjust the date filter or click "Load 30-Day Sample Data" above to preview the trend chart.'
                : 'Ubah filter tanggal atau klik "Muat Sampel Data 30 Hari" di atas untuk melihat simulasi visual tren.'}
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyTrends} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRawatJalan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ea580c" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ea580c" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorRawatInap" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#9333ea" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="dateLabel"
                stroke="#94a3b8"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: '#64748b' }}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="#94a3b8"
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tick={{ fontSize: 10, fill: '#64748b' }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1.5 font-sans">
                        <p className="font-black text-orange-400 text-xs">{data.dateLabel} ({data.dateStr})</p>
                        <div className="space-y-1 text-[11px] pt-1 border-t border-slate-800">
                          <p className="flex justify-between gap-4">
                            <span className="text-slate-400">{isEn ? 'Outpatient:' : 'Rawat Jalan (Poli):'}</span>
                            <span className="font-bold text-orange-300 font-mono">{data.rawatJalan} {isEn ? 'Patients' : 'Pasien'}</span>
                          </p>
                          <p className="flex justify-between gap-4">
                            <span className="text-slate-400">{isEn ? 'Inpatient / ER:' : 'Rawat Inap / IGD:'}</span>
                            <span className="font-bold text-purple-300 font-mono">{data.rawatInap} {isEn ? 'Patients' : 'Pasien'}</span>
                          </p>
                          <p className="flex justify-between gap-4 border-t border-slate-800 pt-1 font-bold">
                            <span className="text-white">{isEn ? 'Total Admissions:' : 'Total Admisi:'}</span>
                            <span className="font-mono text-emerald-400">{data.totalVisits} {isEn ? 'Patients' : 'Pasien'}</span>
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="rawatJalan"
                name="Rawat Jalan"
                stroke="#ea580c"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorRawatJalan)"
              />
              <Area
                type="monotone"
                dataKey="rawatInap"
                name="Rawat Inap & IGD"
                stroke="#9333ea"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorRawatInap)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );

  const renderBillingChartCard = () => (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <CreditCard size={18} className="text-emerald-600" />
              {isEn ? 'Daily & Cumulative Billing Revenue' : 'Arus Pendapatan Billing Harian & Akumulasi'} ({selectedPeriod === 'all' ? (isEn ? 'All' : 'Semua') : `${selectedPeriod} ${isEn ? 'Days' : 'Hari'}`})
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {isEn
                ? 'Green bars show daily cashier billing; teal line tracks cumulative revenue growth.'
                : 'Diagram batang menunjukkan pemasukan kasir per hari, garis hijau menunjukkan pertumbuhan akumulatif.'}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-slate-700">
              <span className="w-3 h-3 rounded-md bg-emerald-500"></span> {isEn ? 'Daily Billing (Rp)' : 'Billing Harian (Rp)'}
            </span>
            <span className="flex items-center gap-1.5 font-bold text-slate-700">
              <span className="w-3 h-1 bg-teal-600 rounded"></span> {isEn ? 'Cumulative (Rp)' : 'Akumulasi (Rp)'}
            </span>
          </div>
        </div>

        <div className="h-72 w-full pr-2 text-xs font-mono">
          {dailyTrends.length === 0 || totalBillingInPeriod === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-8 space-y-2">
              <AlertCircle size={32} className="text-slate-300 mx-auto" />
              <p className="font-bold text-slate-700">
                {isEn ? 'No Billing Transactions Found' : 'Belum Ada Transaksi Billing Pada Filter Ini'}
              </p>
              <p className="text-[11px] text-slate-400">
                {isEn
                  ? 'Billing amounts are automatically aggregated from patient treatments and cashier checkouts.'
                  : 'Nilai billing dihitung otomatis dari transaksi pendaftaran dan checkout kasir pasien.'}
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dailyTrends} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="dateLabel"
                  stroke="#94a3b8"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  yAxisId="daily"
                  stroke="#94a3b8"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `Rp ${val >= 1000000 ? (val / 1000000).toFixed(1) + 'jt' : (val / 1000).toFixed(0) + 'rb'}`}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                />
                <YAxis
                  yAxisId="cum"
                  orientation="right"
                  stroke="#94a3b8"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `Rp ${(val / 1000000).toFixed(1)}jt`}
                  tick={{ fontSize: 10, fill: '#0d9488' }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white p-3.5 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1.5 font-sans">
                          <p className="font-black text-emerald-400 text-xs">{data.dateLabel} ({data.dateStr})</p>
                          <div className="space-y-1 text-[11px] pt-1 border-t border-slate-800">
                            <p className="flex justify-between gap-4">
                              <span className="text-slate-400">{isEn ? 'Daily Billing:' : 'Billing Hari Ini:'}</span>
                              <span className="font-bold text-emerald-300 font-mono">
                                Rp {data.billing.toLocaleString('id-ID')}
                              </span>
                            </p>
                            <p className="flex justify-between gap-4">
                              <span className="text-slate-400">{isEn ? 'Cumulative:' : 'Akumulasi Periode:'}</span>
                              <span className="font-bold text-teal-300 font-mono">
                                Rp {data.cumBilling.toLocaleString('id-ID')}
                              </span>
                            </p>
                            <p className="flex justify-between gap-4 border-t border-slate-800 pt-1 font-bold">
                              <span className="text-white">{isEn ? 'Patients Served:' : 'Pasien Dilayani:'}</span>
                              <span className="font-mono text-orange-400">{data.totalVisits} {isEn ? 'patients' : 'orang'}</span>
                            </p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  yAxisId="daily"
                  dataKey="billing"
                  name="Billing Harian"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={24}
                />
                <Line
                  yAxisId="cum"
                  type="monotone"
                  dataKey="cumBilling"
                  name="Akumulasi"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Payment Method & Polyclinic Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-emerald-600" />
            {isEn ? 'Billing Distribution by Guarantor' : 'Distribusi Billing Berdasarkan Penjamin Medis'}
          </h4>
          <div className="space-y-3">
            {paymentBreakdown.map((item, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{item.name}</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-white rounded-md border border-slate-200">
                    {item['Jumlah Pasien']} {isEn ? 'Patients' : 'Pasien'}
                  </span>
                </div>
                <p className="text-base font-black text-slate-950 font-mono">
                  Rp {item['Total Billing (Rp)'].toLocaleString('id-ID')}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{
                      width: `${totalBillingInPeriod > 0 ? (item['Total Billing (Rp)'] / totalBillingInPeriod) * 100 : 0}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Polyclinic Performance BarChart */}
        <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Building2 size={16} className="text-indigo-600" />
            {isEn ? 'Visits per Polyclinic / Unit' : 'Volume Kunjungan per Poliklinik / Unit'}
          </h4>
          <div className="h-64 w-full text-xs font-mono">
            {polyclinicBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                <p className="text-xs font-semibold">{isEn ? 'No unit data available' : 'Belum ada data unit layanan'}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={polyclinicBreakdown} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="unit" width={115} tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1 font-sans">
                            <p className="font-black text-indigo-300">{data.unit}</p>
                            <p className="text-[11px]">{isEn ? 'Visits:' : 'Kunjungan:'} <span className="font-mono font-bold text-white">{data.visits}</span></p>
                            <p className="text-[11px]">Billing: <span className="font-mono font-bold text-emerald-400">Rp {data.billing.toLocaleString('id-ID')}</span></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="visits" fill={primaryColor} radius={[0, 6, 6, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDiagnosisChartCard = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Donut Chart: Diagnosis Categories */}
      <div className="lg:col-span-5 bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <PieIcon size={18} className="text-cyan-600" />
            {isEn ? 'Diagnosis Category Distribution' : 'Distribusi Kategori Diagnosa'}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
            {isEn
              ? 'Clinical diagnoses grouped by specialist disease categories.'
              : 'Pengelompokan diagnosis klinis berdasarkan kelompok penyakit spesialis.'}
          </p>
        </div>

        <div className="h-64 w-full flex items-center justify-center">
          {diagnosisCategories.length === 0 ? (
            <div className="text-center text-slate-400 py-6">
              <AlertCircle size={28} className="text-slate-300 mx-auto mb-1" />
              <p className="text-xs font-bold">{isEn ? 'No Diagnosis Data' : 'Belum Ada Data Diagnosa'}</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={diagnosisCategories}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="name"
                >
                  {diagnosisCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as DiagnosisCategoryInfo;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1">
                          <p className="font-black text-white">{data.name}</p>
                          <p className="text-slate-300 text-[11px]">
                            {isEn ? 'Cases:' : 'Jumlah:'} <span className="font-bold text-cyan-400 font-mono">{data.count} {isEn ? 'Cases' : 'Kasus'}</span> ({data.percentage}%)
                          </p>
                          <p className="text-slate-300 text-[11px]">
                            Total Billing: <span className="font-bold text-emerald-400 font-mono">Rp {data.totalBilling.toLocaleString('id-ID')}</span>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
          {diagnosisCategories.map((cat, i) => (
            <div key={i} className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }}></span>
                <span className="text-[11px] font-semibold text-slate-800 truncate max-w-[180px]">{cat.name}</span>
              </div>
              <div className="text-right font-mono">
                <span className="font-bold text-slate-900 text-xs">{cat.count}</span>
                <span className="text-[10px] text-slate-400 ml-1">({cat.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Diagnoses Ranking List & Search */}
      <div className="lg:col-span-7 bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <BarChart3 size={18} className="text-orange-600" />
              {isEn ? 'Top Common Diagnosis Ranking' : 'Peringkat Diagnosa Penyakit Terbanyak'}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {isEn
                ? 'Top 10 specific diagnoses most frequently treated in the selected period.'
                : '10 diagnosis spesifik yang paling sering ditangani pada periode terpilih.'}
            </p>
          </div>

          <div className="relative print:hidden">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchDiagnosis}
              onChange={(e) => setSearchDiagnosis(e.target.value)}
              placeholder={isEn ? 'Search diagnosis...' : 'Cari diagnosa...'}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-800 w-44"
            />
          </div>
        </div>

        <div className="space-y-3 flex-1 overflow-y-auto max-h-[420px] pr-1">
          {visibleSingleDiagnoses.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-xs font-bold">{isEn ? 'No matching diagnosis found' : 'Tidak ada diagnosis yang sesuai'}</p>
            </div>
          ) : (
            visibleSingleDiagnoses.map((diag, idx) => (
              <div
                key={idx}
                className="p-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-100 rounded-2xl transition-all space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-lg bg-white border border-slate-200 text-slate-700 font-mono font-black text-[10px] flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div>
                      <h5 className="text-xs font-black text-slate-900 leading-tight">{diag.name}</h5>
                      <span className="text-[10px] text-slate-400 font-semibold">{diag.category}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-slate-900 font-mono">{diag.count} {isEn ? 'Cases' : 'Kasus'}</span>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      Total Rp {diag.totalBilling.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-orange-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(diag.count / (topDiagnosisDetails[0]?.count || 1)) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Title Header Banner */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl text-white shadow-xs" style={{ backgroundColor: primaryColor }}>
              <TrendingUp size={20} />
            </span>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">
                {isEn ? 'Monthly Reports & Hospital Analytics (30 Days)' : 'Laporan Bulanan & Analitik Rumah Sakit (30 Hari)'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {isEn
                  ? 'Integrated Recharts visualization for patient visit trends, billing revenue, and common diagnosis categories.'
                  : 'Visualisasi terpadu tren admisi pasien, perputaran billing kasir, dan distribusi kategori diagnosa medis.'}
              </p>
            </div>
          </div>
        </div>

        {/* Global Export & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {(patients.length < 10 || totalVisitsInPeriod === 0) && (
            <button
              type="button"
              onClick={handleGenerate30DaySampleData}
              className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold rounded-xl border border-amber-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
              title="Isi data historis 30 hari untuk simulasi analitik lengkap"
            >
              <Sparkles size={14} className="text-amber-600" />
              <span>{isEn ? 'Load 30-Day Sample Data' : 'Muat Sampel Data 30 Hari'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={isExporting || filteredPatients.length === 0}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
          >
            <Download size={14} />
            <span>{isEn ? 'Export CSV' : 'Ekspor CSV'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl transition-all flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95"
          >
            <Printer size={14} />
            <span>{isEn ? 'Print Report' : 'Cetak Laporan'}</span>
          </button>
        </div>
      </div>

      {/* Modern Filter Toolbar */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-xs space-y-3 print:hidden">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Filter size={13} className="text-slate-400" /> {isEn ? 'Report Filter Parameters' : 'Parameter Filter Laporan'}
          </span>
          <span className="text-xs font-bold text-slate-600">
            {isEn ? 'Matched:' : 'Ditemukan:'} <span className="font-mono text-slate-900 font-black">{filteredPatients.length}</span> {isEn ? 'records' : 'rekam data'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {isEn ? 'Time Range' : 'Rentang Waktu'}
            </label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as '30' | '14' | '7' | 'all')}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
            >
              <option value="30">{isEn ? 'Last 30 Days (Monthly)' : '30 Hari Terakhir (Standar Bulanan)'}</option>
              <option value="14">{isEn ? 'Last 14 Days (2 Weeks)' : '14 Hari Terakhir (2 Minggu)'}</option>
              <option value="7">{isEn ? 'Last 7 Days (1 Week)' : '7 Hari Terakhir (1 Minggu)'}</option>
              <option value="all">{isEn ? 'All Stored Records' : 'Semua Riwayat Tersimpan'}</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {isEn ? 'Polyclinic / Unit' : 'Poli / Unit Medis'}
            </label>
            <select
              value={selectedPoli}
              onChange={(e) => setSelectedPoli(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
            >
              <option value="Semua">{isEn ? 'All Units & Polyclinics' : 'Semua Unit & Poliklinik'}</option>
              <option value="Penyakit Dalam">Poli Penyakit Dalam</option>
              <option value="Paru">Poli Paru</option>
              <option value="Anak">Poli Anak</option>
              <option value="Kandungan">Poli Kandungan</option>
              <option value="Umum">Poli Umum</option>
              <option value="IGD">IGD Darurat</option>
              <option value="Rawat Inap">Rawat Inap</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {isEn ? 'Guarantor Type' : 'Jenis Penjamin'}
            </label>
            <select
              value={selectedPenjamin}
              onChange={(e) => setSelectedPenjamin(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
            >
              <option value="Semua">{isEn ? 'All Guarantors' : 'Semua Penjamin'}</option>
              <option value="BPJS Kesehatan">BPJS Kesehatan</option>
              <option value="Umum / Mandiri">Umum / Mandiri</option>
              <option value="Asuransi Swasta">Asuransi Swasta</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {isEn ? 'Patient Status' : 'Status Pasien'}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
            >
              <option value="Semua">{isEn ? 'All Statuses' : 'Semua Status'}</option>
              <option value="Keluar / Sembuh">{isEn ? 'Discharged / Billed' : 'Keluar / Selesai Billing'}</option>
              <option value="Dirawat">{isEn ? 'Active Care' : 'Aktif Sedang Dirawat'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 HIGHLIGHT KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              {isEn ? 'Total Patient Visits' : 'Total Kunjungan Pasien'}
            </span>
            <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
              <Users size={16} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 tracking-tight font-mono">
              {totalVisitsInPeriod}
            </span>
            <span className="text-xs text-slate-400 font-semibold ml-1.5">{isEn ? 'Visits' : 'Kunjungan'}</span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium">
            {isEn ? 'Avg' : 'Rata-rata'} {(totalVisitsInPeriod / activeDayCount).toFixed(1)} {isEn ? 'patients / day in period.' : 'pasien / hari pada periode ini.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              {isEn ? 'Total Billing Revenue' : 'Total Pendapatan Billing'}
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <CreditCard size={16} />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
              Rp {totalBillingInPeriod.toLocaleString('id-ID')}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium">
            {isEn ? 'Avg' : 'Rata-rata'} Rp {avgBillPerPatient.toLocaleString('id-ID')} {isEn ? 'per patient.' : 'per pasien terlayani.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              {isEn ? 'Top Diagnosis Category' : 'Kategori Kasus Terbanyak'}
            </span>
            <div className="p-2 bg-cyan-50 text-cyan-600 rounded-xl">
              <Stethoscope size={16} />
            </div>
          </div>
          <div>
            <span className="text-sm font-black text-slate-900 leading-snug line-clamp-1">
              {mostFrequentCategory ? mostFrequentCategory.name : '-'}
            </span>
            <span className="text-xs text-slate-400 font-semibold mt-0.5 block">
              {mostFrequentCategory ? `${mostFrequentCategory.count} ${isEn ? 'Patients' : 'Pasien'} (${mostFrequentCategory.percentage}%)` : (isEn ? 'No data' : 'Belum ada data')}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium">
            {isEn ? 'Primary clinical caseload focus.' : 'Fokus beban kasus klinis utama fasilitas rawat jalan & inap.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs relative overflow-hidden space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              {isEn ? 'Inpatient & ER Ratio' : 'Rasio Rawat Inap & Darurat'}
            </span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <Building2 size={16} />
            </div>
          </div>
          <div>
            {(() => {
              const inPatientsCount = filteredPatients.filter(p => p.kamar.includes('Rawat Inap') || p.kamar.includes('IGD')).length;
              const ratio = totalVisitsInPeriod > 0 ? Math.round((inPatientsCount / totalVisitsInPeriod) * 100) : 0;
              return (
                <>
                  <span className="text-2xl font-black text-slate-900 tracking-tight font-mono">
                    {ratio}%
                  </span>
                  <span className="text-xs text-slate-400 font-semibold ml-1.5">
                    ({inPatientsCount} {isEn ? 'Inpatient/ER' : 'Pasien Inap/IGD'})
                  </span>
                </>
              );
            })()}
          </div>
          <p className="text-[10px] text-slate-500 font-medium">
            {isEn ? 'Remaining visits are outpatient polyclinic care.' : 'Sisanya merupakan layanan rawat jalan poliklinik terpadu.'}
          </p>
        </div>
      </div>

      {/* VISUALIZATION TABS / TOGGLE */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap gap-1 print:hidden">
        <button
          type="button"
          onClick={() => setActiveChartTab('overview')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeChartTab === 'overview'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LayoutGrid size={15} className="text-slate-700" />
          {isEn ? 'All Charts Overview' : 'Ringkasan Semua Grafik'}
        </button>

        <button
          type="button"
          onClick={() => setActiveChartTab('visits')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeChartTab === 'visits'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity size={15} className="text-orange-600" />
          {isEn ? '1. Visit Trends' : '1. Tren Kunjungan Harian'}
        </button>

        <button
          type="button"
          onClick={() => setActiveChartTab('billing')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeChartTab === 'billing'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard size={15} className="text-emerald-600" />
          {isEn ? '2. Total Billing' : '2. Akumulasi & Tren Billing'}
        </button>

        <button
          type="button"
          onClick={() => setActiveChartTab('diagnosis')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeChartTab === 'diagnosis'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <PieIcon size={15} className="text-cyan-600" />
          {isEn ? '3. Diagnosis Categories' : '3. Kategori Diagnosa'}
        </button>
      </div>

      {/* CHARTS DISPLAY */}
      {activeChartTab === 'overview' && (
        <div className="space-y-6">
          {renderVisitsChartCard()}
          {renderBillingChartCard()}
          {renderDiagnosisChartCard()}
        </div>
      )}

      {activeChartTab === 'visits' && renderVisitsChartCard()}
      {activeChartTab === 'billing' && renderBillingChartCard()}
      {activeChartTab === 'diagnosis' && renderDiagnosisChartCard()}

      {/* SUMMARY TABLE: RECENT PATIENT LOG PREVIEW */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <FileSpreadsheet size={16} className="text-teal-600" />
              {isEn ? 'Filtered Patient Records Preview' : 'Tabel Rekam Data Pasien Terfilter (Pratinjau Laporan)'}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {isEn
                ? 'Comprehensive breakdown of patients, admission timestamps, verified diagnoses, and billing totals.'
                : 'Rincian komprehensif pasien, tanggal periksa, diagnosis terverifikasi, dan billing resmi.'}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {isEn ? `Showing ${Math.min(filteredPatients.length, 15)} of ${filteredPatients.length}` : `Menampilkan ${Math.min(filteredPatients.length, 15)} dari ${filteredPatients.length} data`}
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500 tracking-wider border-b border-slate-200/60">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">{isEn ? 'Patient Name' : 'Nama Pasien'}</th>
                <th className="py-3 px-4">{isEn ? 'Unit / Room' : 'Poli / Kamar'}</th>
                <th className="py-3 px-4">{isEn ? 'Medical Diagnosis' : 'Diagnosa Medis'}</th>
                <th className="py-3 px-4">{isEn ? 'Admission Time' : 'Waktu Masuk'}</th>
                <th className="py-3 px-4">{isEn ? 'Guarantor' : 'Penjamin'}</th>
                <th className="py-3 px-4 text-right">Total Billing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    {isEn ? 'No medical records match the selected filters.' : 'Tidak ada rekam medis yang sesuai dengan kriteria filter.'}
                  </td>
                </tr>
              ) : (
                filteredPatients.slice(0, 15).map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{p.nama}</p>
                      <p className="text-[10px] text-slate-400 font-mono">NIK: {p.nik}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                        {p.kamar}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800 font-semibold">{p.diagnosa && p.diagnosa !== '-' ? p.diagnosa : 'Pemeriksaan Rutin'}</p>
                      <span className="text-[9px] text-slate-400 block">{categorizeDiagnosis(p.diagnosa, p.kamar)}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {p.waktuMasuk}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-semibold text-slate-600">
                        {p.jenisPenjamin || 'Umum / Mandiri'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                      Rp {(p.totalTagihan || p.biaya || 0).toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
