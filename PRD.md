# Product Requirements Document (PRD)
**Nama Produk:** MedikaDigital HMS — Klinik Utama Rawat Inap Rahayu  
**Versi Dokumen:** 1.0  
**Tanggal:** 25 November 2026  
**Status:** Aktif & Berkelanjutan  

---

## 1. Ringkasan Eksekutif & Visi Produk
**MedikaDigital HMS** adalah sistem manajemen klinik dan rumah sakit terpadu berbasis web (*Zero-Setup Hospital Management System*) yang dirancang untuk mempercepat alur pelayanan pasien dari pendaftaran hingga kasir, mendukung operasional multi-divisi staf medis, menyediakan portal mandiri bagi pasien, serta menyajikan analitik eksekutif bulanan secara *real-time*.

---

## 2. Target Pengguna & Kontrol Akses (RBAC)
1. **Super Admin (`Semua Divisi`)**
   - Akses penuh ke seluruh modul: Dasbor Utama, Registrasi, Monitor & Billing, Live Bed & Kamar, Jadwal Dokter, Absensi Staff, Kelola Akun, Sistem Keamanan & Audit Log, Papan Antrean, Dispensing Farmasi, dan Laporan Bulanan.
2. **Staf Medis & Operasional (`Staff` per Divisi)**
   - **Admin Pendaftaran:** Registrasi pasien baru, check-in via scan QR Code KIP, penerbitan kartu pasien digital.
   - **Dokter & Perawat Poli/IGD/Rawat Inap:** Pengisian asesmen tanda vital, diagnosa medis, visite harian rawat inap, surat rujukan masuk/keluar.
   - **Kasir & Billing:** Checkout pasien, perhitungan tarif kamar/tindakan otomatis, pemilihan metode pembayaran & penjamin, cetak struk.
   - **Farmasi:** Pemantauan status resep dan dispensing obat (`Menunggu` → `Disiapkan` → `Selesai`).
   - **HRD & Kepala Ruangan (Karu):** Verifikasi absensi harian dan persetujuan pengajuan cuti staf.
3. **Pasien (`Pasien`)**
   - Akses ke **Portal Mandiri Pasien**: login/registrasi mandiri dengan verifikasi OTP simulasi, status antrean *live*, pendaftaran poli mandiri, kartu KIP + QR Code, riwayat medis & pengeluaran kesehatan, serta edukasi/cek gejala.

---

## 3. Spesifikasi Fitur & Persyaratan Fungsional

### 3.1 Autentikasi & Keamanan Privasi (`LoginScreen`, `SecurityDashboard`, `utils/security.ts`)
- **FR-01:** Login Staf menggunakan username & PIN divisi yang tersimpan terenkripsi di `localStorage`.
- **FR-02:** Login/Registrasi Mandiri Pasien menggunakan NIK + Kata Sandi/OTP simulasi.
- **FR-03:** Enkripsi payload data sensitif (`hospital_db`, `admin_accounts`, `hms_security_logs`, `hms_session`) dan *masking* data PII (NIK & nomor telepon) pada log audit.
- **FR-04 (Clean UI):** Antarmuka publik (halaman login & informasi klinik) tidak boleh menampilkan indikator telemetri infrastruktur, status node server, atau alamat IP publik.

### 3.2 Registrasi, Kartu Identitas Pasien (KIP) & Check-In QR Code (`RegistrationForm`, `PatientIdCardModal`, `QrScannerCheckInModal`, `utils/qrPayload.ts`)
- **FR-05:** Formulir registrasi lengkap mencakup data demografis, penjamin (`Umum / Mandiri`, `BPJS Kesehatan`, `Asuransi Swasta`), unit layanan/poli, keluhan, dan tanda vital awal.
- **FR-06:** Pembuatan nomor antrean otomatis sesuai prefiks poli/IGD (`A-`, `B-`, `C-`, `D-`, `E-`, `UGD-`, dll.).
- **FR-07:** Generator **Kartu Identitas Pasien Digital (KIP)** dengan QR Code dinamis yang dapat diunduh/dicetak, baik oleh staf maupun pasien di portal mandiri.
- **FR-08:** Pemindai QR Code (`jsqr` via kamera atau unggah gambar / input manual) untuk check-in cepat pasien terdaftar ke poli tujuan atau membuka modal diagnosa.

### 3.3 Pelayanan Klinis, Kamar, Farmasi & Billing (`PatientTable`, `DiagnosisModal`, `RoomDashboard`, `PharmacyDashboard`, `CheckoutModal`)
- **FR-09:** Pencatatan diagnosa klinis, biaya tindakan, dan pembaruan riwayat visite rawat inap.
- **FR-10:** Visualisasi ketersediaan bed & kamar rawat inap (*VIP, Kelas 1, Kelas 2, Kelas 3, Transit IGD*) secara langsung.
- **FR-11:** Papan Antrean & Pemanggil Suara (*Text-to-Speech* Indonesia/Inggris + nada bel) dengan pengaturan kecepatan suara di menu Pengaturan Sistem.
- **FR-12:** Alur checkout kasir otomatis menghitung lama inap, tarif kamar, biaya tindakan, tanggal kontrol ulang (+1 bulan), dan menghasilkan struk resmi.

### 3.4 Modul Laporan Bulanan & Analitik 30 Hari (`MonthlyReports`)
- **FR-13 (Tren Kunjungan 30 Hari):** Menggunakan `Recharts` (`AreaChart`) untuk memvisualisasikan volume kunjungan harian selama 30 hari terakhir (atau 14 hari / 7 hari / seluruh riwayat), memisahkan pasien **Rawat Jalan (Poliklinik)** dan **Rawat Inap / IGD**.
- **FR-14 (Total Billing & Pendapatan):** Menggunakan `Recharts` (`ComposedChart`) untuk menampilkan total billing harian (*Bar*) sekaligus garis pertumbuhan akumulasi pendapatan (*Line*), dilengkapi rincian distribusi berdasarkan penjamin (*BPJS Kesehatan*, *Umum / Mandiri*, *Asuransi Swasta*).
- **FR-15 (Kategori Diagnosa Terbanyak):** Menggunakan `Recharts` (`PieChart` donat) untuk mengelompokkan diagnosa pasien ke dalam kategori klinis (Penyakit Dalam & Metabolik, Respirasi & Paru, Gastrointestinal, Infeksi Tropis & Demam, Anak, Kebidanan, Trauma/IGD, Konsultasi Umum) serta daftar peringkat Top 10 diagnosa spesifik dengan filter pencarian.
- **FR-16 (Performa Poliklinik & Ringkasan Terpadu):** Menyediakan tampilan ringkasan terpadu (*Overview* menampilkan seluruh metrik & grafik utama) maupun tab khusus per topik, serta grafik perbandingan beban layanan antar poliklinik/unit (`BarChart`).
- **FR-17 (Konsistensi Data, Filter & Ekspor):**
  - Filter rentang waktu (`30 Hari`, `14 Hari`, `7 Hari`, `Semua`), Poli/Unit, Penjamin, dan Status Pasien harus konsisten 100% antara angka KPI dan titik data pada grafik harian.
  - Menyediakan ekspor CSV (UTF-8 BOM), mode cetak laporan (`window.print()` dengan elemen kontrol disembunyikan saat cetak), serta tombol muat sampel data historis 30 hari apabila data dalam rentang 30 hari masih kosong atau minim.

### 3.5 Dukungan Multi-Bahasa, Tema & Preferensi Sistem (`translations.ts`, `App.tsx`)
- **FR-18:** Dukungan pergantian bahasa antarmuka (`Indonesia` / `English`), 4 pilihan tema warna (*Orange, Emerald, Indigo, Teal*), serta interval auto-refresh dasbor.

---

## 4. Persyaratan Non-Fungsional & Standar Teknis
- **Stack Teknologi:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts 3.x, Lucide Icons, Motion, QRCode, jsQR.
- **Akurasi & Integritas Data:** Perhitungan statistik dan tanggal menggunakan parsing tanggal yang konsisten (`DD/MM/YYYY HH:mm` maupun `YYYY-MM-DD`).
- **Desain Antarmuka:** Responsif untuk layar mobile hingga desktop, kontras teks terjaga, bebas error lint/TypeScript (`tsc --noEmit`) dan lolos build produksi (`vite build`).

---

## 5. Rencana Tindak Lanjut Pengembangan (Next Steps)
1. Menyelaraskan meta HTML di `index.html` dengan `metadata.json`.
2. Menyempurnakan `MonthlyReports.tsx`:
   - Memperbaiki konsistensi *cutoff* tanggal 30 hari antara KPI dan bucket harian `dailyTrends` (termasuk perhitungan rata-rata harian untuk mode `all`).
   - Menormalkan filter `jenisPenjamin` agar pasien tanpa field penjamin terhitung sebagai `Umum / Mandiri`.
   - Menambahkan mode tampilan **Ringkasan Lengkap (Overview)** serta grafik perbandingan **Kunjungan & Billing per Unit/Poli (`BarChart`)**.
   - Memastikan tombol sampel data 30 hari muncul kapan saja data 30 hari kosong (`totalVisitsInPeriod === 0`), mendukung lokalisasi `id`/`en`, dan menambahkan class `print:hidden` pada bilah kontrol saat mencetak laporan.
