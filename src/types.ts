export type PatientStatus = 'Dirawat' | 'Keluar / Sembuh';

export type Poliklinik =
  | 'Poli Penyakit Dalam (Diabetes, dll.)'
  | 'Poli Paru'
  | 'Poli Anak'
  | 'Poli Kandungan'
  | 'Poli Umum'
  | 'IGD (Instalasi Gawat Darurat) - Rawat Jalan'
  | 'IGD (Instalasi Gawat Darurat) - Rawat Inap'
  | 'IGD (Instalasi Gawat Darurat)'
  | 'Rawat Inap - Kelas 3'
  | 'Rawat Inap - Kelas 2'
  | 'Rawat Inap - Kelas 1'
  | 'Rawat Inap - VIP';

export interface Pasien {
  id: number;
  nama: string;
  nik: string;
  kamar: Poliklinik | string;
  keluhan: string;
  waktuMasuk: string;
  waktuKeluar: string;
  status: PatientStatus;
  biaya: number; // Additional treatment cost
  diagnosa: string;
  lamaInap?: number; // Days of stay
  totalTagihan?: number; // Final calculated bill
  tanggalKontrol?: string; // Re-check / follow-up date (1 month after checkout)
  metodePembayaran?: string; // Selected payment method (Cash, BPJS, Bank Transfer, QRIS, etc.)
  noAntrian?: string; // Queue number (e.g. A-01, E-04, UGD-02)
  statusPanggilan?: 'Tunggu' | 'Dipanggil' | 'Selesai'; // Queue status
  
  // Complete Registration Fields
  tanggalLahir?: string;
  jenisKelamin?: 'Laki-laki' | 'Perempuan';
  noTelepon?: string;
  alamat?: string;
  golonganDarah?: 'A' | 'B' | 'AB' | 'O' | 'Tidak Tahu';
  jenisPenjamin?: 'Umum / Mandiri' | 'BPJS Kesehatan' | 'Asuransi Swasta';
  kontakDaruratNama?: string;
  kontakDaruratHubungan?: string;
  kontakDaruratTelepon?: string;

  // Referral Fields (Surat Rujukan Masuk / Rujukan Keluar)
  noRujukanMasuk?: string; // BPJS or Private Referral number
  asalRujukanMasuk?: string; // e.g., Puskesmas / Klinik Pratama
  isRujukanValid?: boolean; // Simulated BPJS P-Care check status
  rujukanKeluar?: {
    rsTujuan: string;
    poliTujuan: string;
    alasanRujukan: string;
    tglRujukan: string;
    noRujukanKeluar: string;
  };

  // Clinical Vital Signs (Standard Hospital Nursing Assessment)
  tensi?: string; // e.g., "120/80"
  suhu?: string; // e.g., "36.5"
  nadi?: string; // e.g., "82"
  nafas?: string; // e.g., "20"
  beratBadan?: string; // e.g., "60"

  // Integrated Pharmacy State
  statusFarmasi?: 'Menunggu' | 'Disiapkan' | 'Selesai';

  // Doctor Inpatient Daily Visits (Visite Ranap)
  riwayatVisite?: VisiteRanap[];
  sandi?: string; // Kata sandi pasien untuk login mandiri
}

export interface VisiteRanap {
  id: string;
  dokter: string;
  tanggal: string;
  diagnosa: string;
  rekomendasi: 'Lanjut Rawat Inap' | 'Dipulangkan';
}

export type UserRole = 'Staff' | 'Pasien';

export interface Session {
  role: UserRole;
  nik?: string; // If logged in as patient
  nama?: string; // Patient name
  division?: string; // If logged in as staff (e.g. 'Poli Umum', 'Kasir / Billing', etc.)
  staffId?: string; // ID Staff / Admin
  roleInDivision?: 'Karu' | 'Anggota';
}

export interface RoomInfo {
  id: string;
  name: string;
  type: 'VIP' | 'Kelas 1' | 'Kelas 2' | 'Kelas 3' | 'Transit IGD';
  rate: number;
  assignedPatientId?: number | null; // ID of the patient staying
  assignedPatientName?: string | null;
}

export interface AdminAccount {
  id: string; // ID Admin (unique code like ADM-001)
  username: string; // Username
  pin: string; // PIN / Sandi
  namaStaff: string; // Nama Lengkap Staff
  division: string; // Divisi / Poli Tugas
  roleInDivision: 'Karu' | 'Anggota'; // Kepala Ruangan vs Staff Anggota
}

export interface StaffAttendance {
  id: string;
  staffId: string;
  namaStaff: string;
  division: string;
  tanggal: string; // YYYY-MM-DD
  clockIn: string; // e.g. "08:15:20"
  clockOut: string | null; // e.g. "17:00:10" or null
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';
}

export interface StaffLeave {
  id: string;
  staffId: string;
  namaStaff: string;
  division: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  alasan: string;
  status: 'Pending' | 'Disetujui' | 'Ditolak';
  disetujuiOleh?: string; // Nama Karu atau Super Admin yang menyetujui
  
  // Bidang Detail Rumah Sakit Profesional (HRD & Keuangan)
  jenisCuti?: 'Cuti Tahunan' | 'Cuti Melahirkan' | 'Cuti Sakit' | 'Cuti Penting / Pribadi';
  statusHrd: 'Pending' | 'Terverifikasi' | 'Ditolak';
  catatanHrd?: string;
  verifiedHrdOleh?: string;
  tanggalHrd?: string;
  sisaKuotaCuti?: number; // Kuota tahunan tersisa
  
  statusKeuangan: 'Pending' | 'Disetujui' | 'Ditolak';
  catatanKeuangan?: string;
  approvedKeuanganOleh?: string;
  tanggalKeuangan?: string;
  gajiDipotong?: 'Ya (Tanpa Gaji / Potongan Tunjangan)' | 'Tidak (Cuti Berbayar Penuh)';
  nominalPotongan?: number; // Potongan tunjangan/gaji jika ada
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  actor: string; // e.g. "Super Admin Rahayu", "Pasien: Budi", "Sistem"
  action: string; // e.g. "LOGIN_STAFF", "REGISTER_PASIEN", "LIHAT_REKAM_MEDIS", "UPDATE_DIAGNOSA", "CHECKOUT_BILLING", "UBAH_PIN"
  ip: string;
  status: 'SUKSES' | 'GAGAL' | 'SENSITIF';
  details: string;
}




