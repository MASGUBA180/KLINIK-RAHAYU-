import React, { useRef, useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  Filter, 
  FileText,
  CalendarCheck2,
  PhoneCall,
  Edit2,
  X,
  Save,
  Lock
} from 'lucide-react';

interface Doctor {
  id: number;
  name: string;
  specialty: string;
  room: string;
  days: string[];
  hours: string;
  status: 'Praktek' | 'Cuti' | 'Libur';
  leaveReason?: string;
  replacementDoctor?: string;
  photoUrl: string;
  phone: string;
}

// Default initial doctor schedules
const DEFAULT_DOCTORS: Doctor[] = [
  {
    id: 1,
    name: 'dr. H. Ahmad Fauzi, Sp.PD',
    specialty: 'Poli Penyakit Dalam',
    room: 'Ruang Flamboyan - Lt. 1',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Sabtu'],
    hours: '08:00 - 14:00',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop',
    phone: '0812-7489-0012'
  },
  {
    id: 2,
    name: 'dr. Siti Aminah, Sp.A',
    specialty: 'Poli Anak & Tumbuh Kembang',
    room: 'Ruang Dahlia - Lt. 1',
    days: ['Senin', 'Selasa', 'Rabu', 'Jumat'],
    hours: '09:00 - 15:00',
    status: 'Cuti',
    leaveReason: 'Cuti Studi Banding & Pelatihan Pediatrik Intensif di Surabaya (28 Juni s/d 5 Juli 2026)',
    replacementDoctor: 'dr. Farhan Malik, Sp.A (Sementara)',
    photoUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=600&auto=format&fit=crop',
    phone: '0813-8899-7722'
  },
  {
    id: 3,
    name: 'dr. Hendra Setiawan, Sp.OG',
    specialty: 'Poli Kebidanan & Kandungan',
    room: 'Ruang Mawar - Lt. 2',
    days: ['Senin', 'Rabu', 'Kamis', 'Jumat'],
    hours: '15:00 - 19:00',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=600&auto=format&fit=crop',
    phone: '0821-4455-9988'
  },
  {
    id: 4,
    name: 'dr. Rina Wijaya, Sp.P',
    specialty: 'Poli Paru & Pernafasan',
    room: 'Ruang Melati - Lt. 1',
    days: ['Selasa', 'Kamis', 'Jumat'],
    hours: '08:00 - 12:00',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&auto=format&fit=crop',
    phone: '0852-3344-5566'
  },
  {
    id: 5,
    name: 'dr. Farhan Malik, Sp.KGA',
    specialty: 'Poli Gigi & Mulut',
    room: 'Ruang Kenanga - Lt. 2',
    days: ['Senin', 'Rabu', 'Sabtu'],
    hours: '10:00 - 16:00',
    status: 'Libur',
    leaveReason: 'Libur Praktek Hari Ini (Kegiatan Operasi Khusus Rujukan Rumah Sakit Umum Pusat)',
    replacementDoctor: 'Tidak Ada / Pasien Poli Gigi dialihkan ke jadwal berikutnya',
    photoUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=600&auto=format&fit=crop',
    phone: '0811-9988-7766'
  },
  {
    id: 6,
    name: 'dr. Amalia Putri, Sp.THT',
    specialty: 'Poli Umum / THT',
    room: 'Ruang Anggrek - Lt. 1',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    hours: '08:00 - 13:00',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=600&auto=format&fit=crop',
    phone: '0878-1122-3344'
  },
  {
    id: 7,
    name: 'dr. Eka Putra',
    specialty: 'Dokter Umum IGD',
    room: 'Ruang IGD - Lt. 1',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
    hours: 'Shift Jaga (24 Jam)',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop',
    phone: '0822-5566-7788'
  },
  {
    id: 8,
    name: 'dr. Hendry Wijaya',
    specialty: 'Dokter Umum Rawat Inap',
    room: 'Gedung Rawat Inap - Lt. 2/3',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    hours: '08:00 - 16:00',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=600&auto=format&fit=crop',
    phone: '0811-3344-5566'
  },
  {
    id: 9,
    name: 'Dian Lestari, A.Md.Kep',
    specialty: 'Perawat IGD',
    room: 'Ruang IGD - Lt. 1',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
    hours: 'Shift Jaga (24 Jam)',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=600&auto=format&fit=crop',
    phone: '0853-2233-4455'
  },
  {
    id: 10,
    name: 'Bambang Susilo, S.Kep., Ns',
    specialty: 'Perawat Rawat Inap',
    room: 'Gedung Rawat Inap - Lt. 2',
    days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    hours: '07:00 - 15:00',
    status: 'Praktek',
    photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop',
    phone: '0812-3322-1100'
  }
];

interface DoctorScheduleProps {
  currentUserDivision?: string;
}

export default function DoctorSchedule({ currentUserDivision }: DoctorScheduleProps = {}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Praktek' | 'Cuti' | 'Libur'>('All');

  // Doctor list state synchronized with LocalStorage
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    try {
      const saved = localStorage.getItem('hospital_doctors');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.length >= DEFAULT_DOCTORS.length) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Gagal memuat jadwal dokter dari localStorage:', e);
    }
    return DEFAULT_DOCTORS;
  });

  // Check if current user is authorized to edit the schedule ("Admin Pendaftaran" or "Semua Divisi")
  const isEditable = currentUserDivision === 'Admin Pendaftaran' || currentUserDivision === 'Semua Divisi';

  // State to manage editing doctor
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [editStatus, setEditStatus] = useState<'Praktek' | 'Cuti' | 'Libur'>('Praktek');
  const [editDays, setEditDays] = useState<string[]>([]);
  const [editHours, setEditHours] = useState('');
  const [editLeaveReason, setEditLeaveReason] = useState('');
  const [editReplacementDoctor, setEditReplacementDoctor] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // Handle opening editor
  const startEditing = (doc: Doctor) => {
    setEditingDoctor(doc);
    setEditName(doc.name);
    setEditPhotoUrl(doc.photoUrl);
    setEditStatus(doc.status);
    setEditDays(doc.days);
    setEditHours(doc.hours);
    setEditLeaveReason(doc.leaveReason || '');
    setEditReplacementDoctor(doc.replacementDoctor || '');
    setEditPhone(doc.phone);
  };

  // Handle saving edits
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;

    const updated: Doctor = {
      ...editingDoctor,
      name: editName,
      photoUrl: editPhotoUrl,
      status: editStatus,
      days: editDays,
      hours: editHours,
      leaveReason: editStatus !== 'Praktek' ? editLeaveReason : undefined,
      replacementDoctor: editStatus !== 'Praktek' ? editReplacementDoctor : undefined,
      phone: editPhone,
    };

    const nextDoctors = doctors.map(d => d.id === updated.id ? updated : d);
    setDoctors(nextDoctors);
    localStorage.setItem('hospital_doctors', JSON.stringify(nextDoctors));
    setEditingDoctor(null);
  };

  // Listen to storage changes to stay in sync if edited on another screen
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'hospital_doctors' && e.newValue) {
        try {
          setDoctors(JSON.parse(e.newValue));
        } catch (err) {
          console.error(err);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Filter logic
  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          doc.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Slider navigation
  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 340; // Approx card width + gap
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-sm space-y-6">
      
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-950 flex items-center gap-2.5">
            <CalendarCheck2 className="text-orange-600 shrink-0" size={24} />
            Jadwal Praktik & Status Kehadiran Dokter
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Gunakan geser kanan/kiri untuk melihat jadwal lengkap dokter dan status libur/cuti ter-update.
          </p>
        </div>

        {/* Navigation Buttons for Large Carousel */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => scroll('left')}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
            title="Geser Kiri"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
            title="Geser Kanan"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Admin Mode Informational Banner */}
      {isEditable && (
        <div className="p-4 bg-orange-50/70 border border-orange-100/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-orange-800 animate-fade-in">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
            </span>
            <p className="font-semibold leading-relaxed">
              Mode Edit Jadwal Dokter Aktif — Masuk sebagai <span className="font-black text-orange-950">{currentUserDivision}</span>.
            </p>
          </div>
          <p className="text-[10px] text-orange-600 font-bold bg-white/60 px-2.5 py-1 rounded-lg border border-orange-100/50">
            Klik tombol &quot;Edit&quot; ✏️ pada kartu dokter untuk mengubah kehadiran
          </p>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Cari Dokter atau Spesialis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs text-slate-900 placeholder:text-slate-400"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex bg-slate-100 p-1 rounded-2xl shrink-0 gap-1 overflow-x-auto">
          {(['All', 'Praktek', 'Cuti', 'Libur'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {status === 'All' ? 'Semua' : status === 'Praktek' ? 'Praktek Hari Ini' : status}
            </button>
          ))}
        </div>
      </div>

      {/* CAROUSEL SLIDER - Large Visual Poster Cards */}
      <div 
        ref={scrollContainerRef}
        className="flex gap-5 overflow-x-auto pb-4 pt-2 px-1 scroll-smooth snap-x snap-mandatory scrollbar-thin scrollbar-track-slate-100 scrollbar-thumb-orange-200"
        style={{ scrollbarWidth: 'thin' }}
      >
        {filteredDoctors.length === 0 ? (
          <div className="w-full text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 font-medium text-xs">
            Tidak ada dokter yang cocok dengan pencarian Anda.
          </div>
        ) : (
          filteredDoctors.map((doc) => (
            <div 
              key={doc.id}
              className="flex-none w-[290px] sm:w-[330px] bg-white border border-slate-200/80 rounded-3xl shadow-md shadow-slate-100/40 hover:shadow-lg hover:shadow-orange-100/30 hover:border-orange-200/50 transition-all duration-300 snap-start overflow-hidden flex flex-col justify-between"
            >
              {/* Doctor Visual Header with Portrait Photo */}
              <div className="relative h-48 bg-slate-100 overflow-hidden shrink-0">
                <img 
                  src={doc.photoUrl} 
                  alt={doc.name} 
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent"></div>

                {/* Status Indicator Badge & Edit Button */}
                <div className="absolute top-4 right-4 flex items-center gap-1.5">
                  {isEditable && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditing(doc);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 hover:text-orange-600 text-[10px] font-extrabold rounded-full shadow-md transition-all active:scale-95 cursor-pointer uppercase tracking-wider"
                      title="Edit Kehadiran & Jadwal Dokter"
                    >
                      <Edit2 size={11} className="shrink-0" />
                      Edit
                    </button>
                  )}
                  {doc.status === 'Praktek' ? (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500 text-white text-[10px] font-extrabold rounded-full shadow-md shadow-emerald-500/25 uppercase tracking-wider animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      Praktek
                    </span>
                  ) : doc.status === 'Cuti' ? (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-white text-[10px] font-extrabold rounded-full shadow-md shadow-amber-500/25 uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      Sedang Cuti
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-500 text-white text-[10px] font-extrabold rounded-full shadow-md shadow-rose-500/25 uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      Libur / Off
                    </span>
                  )}
                </div>

                {/* Doctor Bio Overlay (Bottom Left on Image) */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="px-2 py-0.5 bg-orange-600 text-white font-extrabold text-[9px] rounded-md tracking-wider uppercase">
                    {doc.specialty}
                  </span>
                  <h3 className="text-base font-black tracking-tight mt-1 leading-tight drop-shadow-md">
                    {doc.name}
                  </h3>
                  <p className="text-[10px] opacity-90 font-medium mt-0.5 drop-shadow-sm flex items-center gap-1">
                    📍 {doc.room}
                  </p>
                </div>
              </div>

              {/* Card Body - Content */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                
                {/* Schedule Days Container */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Hari Kerja Praktik
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day) => {
                      const isWorking = doc.days.includes(day);
                      return (
                        <span 
                          key={day}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                            isWorking 
                              ? 'bg-orange-50 text-orange-700 border border-orange-100/50' 
                              : 'bg-slate-50 text-slate-300 border border-slate-100'
                          }`}
                        >
                          {day}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Practice Hours */}
                <div className="flex items-center justify-between text-xs py-2 border-y border-slate-100">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Clock size={14} className="text-orange-500" /> Jam Praktek:
                  </span>
                  <span className="font-extrabold text-slate-900 bg-slate-50 px-2 py-1 rounded-md border border-slate-200/50">
                    {doc.hours}
                  </span>
                </div>

                {/* Conditional Alert for Leaves / Holidays */}
                {(doc.status === 'Cuti' || doc.status === 'Libur') && (
                  <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 space-y-1.5">
                    <p className="text-[10px] text-amber-800 font-black uppercase tracking-wider flex items-center gap-1">
                      <AlertCircle size={12} className="text-amber-600 shrink-0" />
                      Detail Ketidakhadiran
                    </p>
                    <p className="text-[11px] text-amber-700 leading-normal font-medium">
                      {doc.leaveReason || 'Tidak ada keterangan tambahan.'}
                    </p>
                    {doc.replacementDoctor && (
                      <div className="pt-1.5 border-t border-amber-200/40 text-[10px] text-amber-800 font-bold">
                        ℹ️ Pengganti: <span className="font-extrabold text-slate-900">{doc.replacementDoctor}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Call Support or Consultation Access */}
                <div className="pt-2">
                  <a 
                    href={`tel:${doc.phone.replace(/-/g, '')}`}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      doc.status === 'Praktek' 
                        ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-500/15'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    <PhoneCall size={13} />
                    {doc.status === 'Praktek' ? 'Hubungi Layanan Registrasi' : 'Info Kontak Darurat'}
                  </a>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

      {/* Slide Instructions Helper (Visible on small screen) */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold px-1">
        <span>* Seret atau gunakan tombol panah untuk bergeser</span>
        <span>Total: {filteredDoctors.length} Dokter</span>
      </div>

      {/* Editing Dialog Modal */}
      {editingDoctor && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2 text-orange-600">
                <Edit2 size={18} />
                <h3 className="font-extrabold text-slate-950 text-sm sm:text-base">
                  Edit Kehadiran & Jadwal Dokter
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingDoctor(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              {/* Doctor Details Summary Panel */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/70 flex items-center gap-3">
                <img
                  src={editPhotoUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop'}
                  alt={editName}
                  className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                />
                <div>
                  <h4 className="font-extrabold text-slate-900">{editName || 'Nama Dokter'}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">{editingDoctor.specialty}</p>
                </div>
              </div>

              {/* Edit Name & Photo Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-name" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                    Nama Lengkap Dokter <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="edit-name"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Contoh: dr. Fauzi, Sp.PD"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-xs text-slate-900 font-semibold"
                  />
                </div>
                <div>
                  <label htmlFor="edit-photo" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                    URL Foto Portrait Dokter <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="url"
                    id="edit-photo"
                    required
                    value={editPhotoUrl}
                    onChange={(e) => setEditPhotoUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-xs text-slate-900 font-medium"
                  />
                </div>
              </div>

              {/* Status Selector Button Group */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                  Status Kehadiran Hari Ini <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Praktek', 'Cuti', 'Libur'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setEditStatus(s)}
                      className={`py-2 px-3 rounded-xl font-bold transition-all border flex items-center justify-center gap-1.5 cursor-pointer text-[11px] ${
                        editStatus === s
                          ? s === 'Praktek'
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/15'
                            : s === 'Cuti'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/15'
                            : 'bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/15'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${editStatus === s ? 'bg-white' : s === 'Praktek' ? 'bg-emerald-500' : s === 'Cuti' ? 'bg-amber-500' : 'bg-rose-500'}`}></span>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hours Input */}
              <div>
                <label htmlFor="edit-hours" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                  Jam Praktek Kerja <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="edit-hours"
                  required
                  value={editHours}
                  onChange={(e) => setEditHours(e.target.value)}
                  placeholder="Contoh: 08:00 - 14:00"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-xs text-slate-900 font-semibold"
                />
              </div>

              {/* Working Days Checkboxes */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                  Hari Praktek Mingguan <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day) => {
                    const isChecked = editDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setEditDays(editDays.filter(d => d !== day));
                          } else {
                            setEditDays([...editDays, day]);
                          }
                        }}
                        className={`py-2 px-2.5 rounded-xl font-bold border text-center transition-all cursor-pointer text-[10px] ${
                          isChecked
                            ? 'bg-orange-50 text-orange-700 border-orange-200 font-bold'
                            : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Phone Input */}
              <div>
                <label htmlFor="edit-phone" className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5">
                  Nomor Telepon Kontak Dokter <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="edit-phone"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="Contoh: 0812-xxxx-xxxx"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-xs text-slate-900 font-semibold"
                />
              </div>

              {/* Leaves Detail Section */}
              {editStatus !== 'Praktek' && (
                <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-3.5 animate-fade-in">
                  <div>
                    <label htmlFor="edit-leave-reason" className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                      Alasan Cuti / Libur Praktek <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="edit-leave-reason"
                      rows={2.5}
                      required
                      value={editLeaveReason}
                      onChange={(e) => setEditLeaveReason(e.target.value)}
                      placeholder="Contoh: Mengikuti simposium luar kota / Libur praktek dinas luar..."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="edit-replacement" className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                      Dokter Pengganti Sementara
                    </label>
                    <input
                      type="text"
                      id="edit-replacement"
                      value={editReplacementDoctor}
                      onChange={(e) => setEditReplacementDoctor(e.target.value)}
                      placeholder="Contoh: dr. Budi Susilo, Sp.PD (Sementara) / Kosongkan"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 text-xs text-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl transition-all cursor-pointer text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl shadow-md shadow-orange-500/15 transition-all cursor-pointer text-xs flex items-center justify-center gap-1.5"
                >
                  <Save size={14} /> Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
