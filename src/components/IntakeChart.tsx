import { useMemo } from 'react';
import { Pasien } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { TrendingUp, Users, Calendar, AlertCircle } from 'lucide-react';

interface IntakeChartProps {
  patients: Pasien[];
  themeColor: string;
}

export default function IntakeChart({ patients, themeColor }: IntakeChartProps) {
  // Helper to parse waktuMasuk (e.g. "03/07/2026 14:05") into Date
  const parseWaktuMasuk = (waktuStr: string): Date | null => {
    if (!waktuStr || waktuStr === '-') return null;
    try {
      const parts = waktuStr.split(' ');
      const datePart = parts[0];
      const dateParts = datePart.split(/[-/]/);
      if (dateParts.length === 3) {
        const day = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1; // 0-indexed
        const year = parseInt(dateParts[2], 10);
        if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
          return new Date(year, month, day);
        }
      }
      const parsed = new Date(waktuStr);
      if (!isNaN(parsed.getTime())) return parsed;
    } catch {
      // ignore parsing error, return null
    }
    return null;
  };

  // Helper to get start of current week (Monday)
  const getStartOfWeek = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay(); // 0 Sunday, 1 Monday, etc.
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const start = new Date(date.setDate(diff));
    start.setHours(0, 0, 0, 0);
    return start;
  };

  const colorHex = useMemo(() => {
    switch (themeColor) {
      case 'emerald': return '#059669';
      case 'indigo': return '#4f46e5';
      case 'teal': return '#0d9488';
      default: return '#ea580c'; // orange
    }
  }, [themeColor]);

  const bgHex = useMemo(() => {
    switch (themeColor) {
      case 'emerald': return '#ecfdf5';
      case 'indigo': return '#e0e7ff';
      case 'teal': return '#f0fdfa';
      default: return '#fff7ed'; // orange bg
    }
  }, [themeColor]);

  // Construct current week's data
  const { chartData, totalThisWeek, busiestDay, avgDaily } = useMemo(() => {
    const startOfWeek = getStartOfWeek(new Date());
    const dayNames = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    const daysData = [];
    let total = 0;
    let maxVal = -1;
    let busiest = '-';

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfWeek);
      dayDate.setDate(startOfWeek.getDate() + i);

      // Filter patients belonging to this week day
      const count = patients.filter(p => {
        const pDate = parseWaktuMasuk(p.waktuMasuk);
        if (!pDate) return false;
        return (
          pDate.getDate() === dayDate.getDate() &&
          pDate.getMonth() === dayDate.getMonth() &&
          pDate.getFullYear() === dayDate.getFullYear()
        );
      }).length;

      total += count;
      if (count > maxVal) {
        maxVal = count;
        busiest = dayNames[i];
      }

      daysData.push({
        day: dayNames[i],
        dateLabel: dayDate.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }),
        'Jumlah Pasien': count,
      });
    }

    return {
      chartData: daysData,
      totalThisWeek: total,
      busiestDay: maxVal > 0 ? `${busiest} (${maxVal} Pasien)` : '-',
      avgDaily: (total / 7).toFixed(1),
    };
  }, [patients]);

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`p-1.5 rounded-lg text-white`} style={{ backgroundColor: colorHex }}>
              <TrendingUp size={16} />
            </span>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
              Tren Kunjungan Pasien Mingguan
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Statistik grafik admisi pasien harian untuk minggu berjalan (Senin - Minggu)
          </p>
        </div>

        {/* Sync Indicator */}
        <span className="self-start sm:self-center px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-xl text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Live Sync
        </span>
      </div>

      {/* Grid Layout: Chart and Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Statistics highlights Column */}
        <div className="md:col-span-1 space-y-3 flex flex-col justify-between">
          <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-1.5">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Total Registrasi Minggu Ini
            </span>
            <div className="flex items-center gap-2">
              <Users size={16} className="text-slate-400" />
              <span className="text-xl font-black text-slate-900 tracking-tight">{totalThisWeek}</span>
              <span className="text-[10px] font-bold text-slate-500">Pasien</span>
            </div>
          </div>

          <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-1.5">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Hari Terpadat
            </span>
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-400" />
              <span className="text-xs font-black text-slate-800 tracking-tight truncate">{busiestDay}</span>
            </div>
          </div>

          <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-4 space-y-1.5">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Rata-rata Admisi Harian
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-slate-900 tracking-tight">{avgDaily}</span>
              <span className="text-[10px] font-semibold text-slate-500">pasien / hari</span>
            </div>
          </div>
        </div>

        {/* Recharts Bar Chart Canvas Column */}
        <div className="md:col-span-3 bg-slate-50/30 rounded-2xl p-4 border border-slate-100/60 min-h-[220px] flex items-center justify-center">
          {totalThisWeek === 0 ? (
            <div className="text-center py-8 space-y-2">
              <AlertCircle size={24} className="text-slate-300 mx-auto" />
              <p className="text-xs text-slate-400 font-semibold">
                Belum ada data admisi pasien untuk minggu ini
              </p>
              <p className="text-[10px] text-slate-400">
                Data akan terisi otomatis saat pasien didaftarkan ke sistem
              </p>
            </div>
          ) : (
            <div className="w-full h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="day" 
                    tickLine={false} 
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false}
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(0, 0, 0, 0.02)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-950/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-[11px] space-y-1">
                            <p className="font-extrabold text-slate-300">
                              {data.day} ({data.dateLabel})
                            </p>
                            <p className="font-medium flex items-center gap-1.5 text-white">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorHex }}></span>
                              Intake: <span className="font-black text-xs">{data['Jumlah Pasien']} Pasien</span>
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="Jumlah Pasien" 
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  >
                    {chartData.map((entry, index) => {
                      const isBusiest = busiestDay.startsWith(entry.day);
                      return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={isBusiest ? colorHex : `${colorHex}b3`} // High contrast for peak day
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
