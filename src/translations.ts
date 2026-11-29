export interface TranslationKeys {
  app_title: string;
  subtitle: string;
  dashboard: string;
  registration: string;
  monitor_billing: string;
  live_bed: string;
  doctor_schedule: string;
  attendance: string;
  queue_board: string;
  logout: string;
  settings: string;
  language: string;
  audio_setting: string;
  theme_setting: string;
  refresh_setting: string;
  refresh_disabled: string;
  refresh_seconds: string;
  save_settings: string;
  home: string;
  logged_in_as: string;
  staff_authenticated: string;
  all_rooms: string;
  total_active_queue: string;
  served_today: string;
  queue_list: string;
  queue_number: string;
  patient_name_nik: string;
  destination_room: string;
  calling_status: string;
  calling_action: string;
  waiting_queue: string;
  calling_now: string;
  call_btn: string;
  recall_btn: string;
  done_btn: string;
  no_active_queue: string;
  voice_test: string;
  audio_active: string;
  audio_silent: string;
  active_queue_alert: string;
  auto_add_queue_hint: string;
  voice_speed: string;
  voice_speed_slow: string;
  voice_speed_normal: string;
  voice_speed_fast: string;
  settings_saved_success: string;
  change_language_desc: string;
  queue_list_desc: string;
  solved_today_desc: string;
  total_active_queue_desc: string;
  empty_queue_desc_all: string;
  empty_queue_desc_specific: string;
  re_call_title: string;
  call_title: string;
  done_title: string;
  no_calls_yet: string;
  click_to_call_hint: string;
  queue_monitor_board: string;
  monthly_reports: string;
}

export const translations: Record<'id' | 'en', TranslationKeys> = {
  id: {
    app_title: "Klinik Utama Rahayu",
    subtitle: "Layanan Rawat Inap & Poliklinik Terpadu",
    dashboard: "Dasbor Utama",
    registration: "Registrasi & Divisi",
    monitor_billing: "Monitor & Billing Pasien",
    live_bed: "Live Bed & Kamar",
    doctor_schedule: "Jadwal Dokter",
    attendance: "Absensi Staff",
    queue_board: "Papan Antrian & Suara",
    logout: "Keluar Sesi",
    settings: "Pengaturan Sistem",
    language: "Bahasa Sistem",
    audio_setting: "Notifikasi Suara (Bell & TTS)",
    theme_setting: "Tema Warna Dasbor",
    refresh_setting: "Auto-Refresh Dasbor",
    refresh_disabled: "Nonaktifkan",
    refresh_seconds: "Detik",
    save_settings: "Simpan Pengaturan",
    home: "Beranda Utama",
    logged_in_as: "Divisi Aktif",
    staff_authenticated: "Staf Terautentikasi",
    all_rooms: "Semua Poli / IGD",
    total_active_queue: "Total Antrean Aktif",
    served_today: "Sudah Dilayani",
    queue_list: "Daftar Antrean Pasien Poli & UGD",
    queue_number: "No Antrean",
    patient_name_nik: "Nama Pasien / NIK",
    destination_room: "Kamar / Tujuan",
    calling_status: "Status Panggilan",
    calling_action: "Aksi Panggilan",
    waiting_queue: "Menunggu Antrean",
    calling_now: "Sedang Dipanggil",
    call_btn: "Panggil",
    recall_btn: "Panggil Ulang",
    done_btn: "Selesai",
    no_active_queue: "Tidak Ada Antrean Aktif",
    voice_test: "Tes Panggilan Suara",
    audio_active: "Audio Aktif (Ding Dong)",
    audio_silent: "Audio Senyap",
    active_queue_alert: "Pemanggil Antrean Suara Aktif",
    auto_add_queue_hint: "Sistem antrean terintegrasi penuh. Setiap pasien yang terdaftar di Poli / UGD otomatis memiliki Nomor Slip Antrean dan masuk ke daftar di bawah.",
    voice_speed: "KECEPATAN SUARA (TTS SPEED)",
    voice_speed_slow: "LEBIH LAMBAT",
    voice_speed_normal: "NORMAL (1x)",
    voice_speed_fast: "LEBIH CEPAT",
    settings_saved_success: "Pengaturan sistem berhasil diperbarui!",
    change_language_desc: "Pilih bahasa tampilan untuk seluruh antarmuka dasbor medis.",
    queue_list_desc: "Klik tombol Panggil untuk menyuarakan panggilan pasien secara otomatis.",
    solved_today_desc: "Diselesaikan hari ini",
    total_active_queue_desc: "Pasien sedang menunggu / dipanggil",
    empty_queue_desc_all: "Belum ada pasien yang terdaftar di Poli atau UGD yang berstatus aktif hari ini.",
    empty_queue_desc_specific: "Belum ada pasien antrean untuk",
    re_call_title: "Panggil Ulang dengan Suara",
    call_title: "Panggil dengan Suara",
    done_title: "Selesaikan Layanan Poli",
    no_calls_yet: "Belum ada panggilan saat ini",
    click_to_call_hint: "Silakan klik tombol \"Panggil\" pada daftar pasien di sebelah kanan.",
    queue_monitor_board: "Papan Monitor Antrean",
    monthly_reports: "Laporan Bulanan"
  },
  en: {
    app_title: "Rahayu Main Clinic",
    subtitle: "Integrated Inpatient & Polyclinic Services",
    dashboard: "Main Dashboard",
    registration: "Registration & Division",
    monitor_billing: "Patient Monitor & Billing",
    live_bed: "Live Bed & Rooms",
    doctor_schedule: "Doctor Schedule",
    attendance: "Staff Attendance",
    queue_board: "Queue Board & Audio",
    logout: "Log Out Session",
    settings: "System Settings",
    language: "System Language",
    audio_setting: "Audio Notifications (Bell & TTS)",
    theme_setting: "Dashboard Color Theme",
    refresh_setting: "Dashboard Auto-Refresh",
    refresh_disabled: "Disabled",
    refresh_seconds: "Seconds",
    save_settings: "Save Settings",
    home: "Main Home",
    logged_in_as: "Active Division",
    staff_authenticated: "Authenticated Staff",
    all_rooms: "All Polyclinics / ER",
    total_active_queue: "Total Active Queue",
    served_today: "Served Today",
    queue_list: "Polyclinic & ER Patient Queue List",
    queue_number: "Queue No",
    patient_name_nik: "Patient Name / NIK",
    destination_room: "Room / Destination",
    calling_status: "Calling Status",
    calling_action: "Calling Action",
    waiting_queue: "Waiting in Queue",
    calling_now: "Now Calling",
    call_btn: "Call",
    recall_btn: "Recall",
    done_btn: "Complete",
    no_active_queue: "No Active Queue",
    voice_test: "Voice Call Test",
    audio_active: "Audio Enabled (Ding Dong)",
    audio_silent: "Audio Silent",
    active_queue_alert: "Voice Queue Caller Active",
    auto_add_queue_hint: "Fully integrated queue system. Every patient registered to Polyclinics / ER automatically gets a Queue Slip Number and enters the list below.",
    voice_speed: "VOICE SPEED (TTS SPEED)",
    voice_speed_slow: "SLOWER",
    voice_speed_normal: "NORMAL (1x)",
    voice_speed_fast: "FASTER",
    settings_saved_success: "System settings updated successfully!",
    change_language_desc: "Choose the display language for the entire medical dashboard interface.",
    queue_list_desc: "Click Call button to automatically announce the patient with voice.",
    solved_today_desc: "Completed today",
    total_active_queue_desc: "Patients currently waiting / being called",
    empty_queue_desc_all: "No patients currently registered in Polyclinic or ER as active today.",
    empty_queue_desc_specific: "No queue patients yet for",
    re_call_title: "Recall with voice",
    call_title: "Call with voice",
    done_title: "Complete Clinic Service",
    no_calls_yet: "No active call at the moment",
    click_to_call_hint: "Please click the \"Call\" button on the patient list on the right.",
    queue_monitor_board: "Queue Monitor Board",
    monthly_reports: "Monthly Reports"
  }
};
