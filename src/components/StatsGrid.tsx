import { Pasien } from '../types';
import { Users, CheckCircle, CreditCard, Activity } from 'lucide-react';

interface StatsGridProps {
  patients: Pasien[];
}

export default function StatsGrid({ patients }: StatsGridProps) {
  const activeCount = patients.filter((p) => p.status === 'Dirawat').length;
  const completedCount = patients.filter((p) => p.status === 'Keluar / Sembuh').length;
  
  // Calculate total billing revenue from completed patients
  const totalRevenue = patients
    .filter((p) => p.status === 'Keluar / Sembuh')
    .reduce((sum, p) => sum + (p.totalTagihan || p.biaya || 0), 0);

  // Find most common room among active patients
  const roomCounts = patients
    .filter((p) => p.status === 'Dirawat')
    .reduce((acc, p) => {
      acc[p.kamar] = (acc[p.kamar] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  let busyRoom = 'Belum Ada';
  let maxCount = 0;
  Object.entries(roomCounts).forEach(([room, count]) => {
    if (count > maxCount) {
      maxCount = count;
      busyRoom = room;
    }
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Active Patients */}
      <div id="stat-active-patients" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Pasien Aktif</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{activeCount}</h3>
          <p className="text-xs text-orange-600 mt-1 font-medium">Dalam Perawatan</p>
        </div>
        <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
          <Activity size={24} />
        </div>
      </div>

      {/* Completed Patients */}
      <div id="stat-completed-patients" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Selesai Rawat</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{completedCount}</h3>
          <p className="text-xs text-emerald-600 mt-1 font-medium">Sudah Check-out</p>
        </div>
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <CheckCircle size={24} />
        </div>
      </div>

      {/* Total Revenue */}
      <div id="stat-revenue" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Total Billing (Lunas)</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </h3>
          <p className="text-xs text-slate-500 mt-1">Kasir Terintegrasi</p>
        </div>
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <CreditCard size={24} />
        </div>
      </div>

      {/* Most Active Room */}
      <div id="stat-busy-room" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Layanan Tersibuk</p>
          <h3 className="text-md font-bold text-slate-900 mt-2 truncate max-w-[170px]" title={busyRoom}>
            {busyRoom}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {maxCount > 0 ? `${maxCount} Pasien Aktif` : 'Tidak ada antrean'}
          </p>
        </div>
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <Users size={24} />
        </div>
      </div>
    </div>
  );
}
