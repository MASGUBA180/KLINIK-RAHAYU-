import { useState, useEffect, useRef, ChangeEvent } from 'react';
import jsQR from 'jsqr';
import { Pasien, Poliklinik } from '../types';
import { parsePatientQrPayload } from '../utils/qrPayload';
import { 
  Scan, 
  Camera, 
  Upload, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  Stethoscope, 
  Clock, 
  RotateCcw, 
  Volume2, 
  Search, 
  FileText, 
  Sparkles,
  Ticket,
  Printer,
  ChevronRight,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

interface QrScannerCheckInModalProps {
  patients: Pasien[];
  onClose: () => void;
  onCheckInPatient: (patientId: number, targetKamar: string, keluhan: string) => void;
  onOpenDiagnosisModal?: (patient: Pasien) => void;
  preselectedPatient?: Pasien | null;
}

export default function QrScannerCheckInModal({
  patients,
  onClose,
  onCheckInPatient,
  onOpenDiagnosisModal,
  preselectedPatient,
}: QrScannerCheckInModalProps) {
  // Mode: camera, file upload, or simulation
  const [scanMode, setScanMode] = useState<'camera' | 'upload' | 'simulate'>('camera');
  
  // Camera state
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  
  // Scanned verification result
  const [verifiedPatient, setVerifiedPatient] = useState<Pasien | null>(null);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [scanStatus, setScanStatus] = useState<'idle' | 'success' | 'not_found' | 'error'>('idle');

  // Check-In Form State
  const [checkInPoli, setCheckInPoli] = useState<string>('Poli Umum');
  const [checkInKeluhan, setCheckInKeluhan] = useState<string>('Kunjungan / Kontrol Rutin');
  const [justCheckedInTicket, setJustCheckedInTicket] = useState<{
    patient: Pasien;
    noAntrian: string;
    kamar: string;
  } | null>(null);

  // Manual / simulation search input
  const [manualQuery, setManualQuery] = useState<string>('');

  // Refs for video & canvas
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Sound generator for scan success
  const playBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // High pleasant A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Audio not supported or blocked
    }
  };

  // If preselected patient passed in, immediately verify
  useEffect(() => {
    if (preselectedPatient) {
      handlePatientFound(preselectedPatient, 'Simulasi Scan Kartu Pasien Terpilih');
    }
  }, [preselectedPatient]);

  // Handle matching a patient from scanned text or raw payload
  const handleProcessScannedText = (text: string) => {
    const parsed = parsePatientQrPayload(text);
    if (!parsed) {
      setScanStatus('not_found');
      setScanMessage('Kode QR tidak dapat dibaca atau format tidak valid.');
      return;
    }

    let match: Pasien | undefined;

    // Try match by NIK
    if (parsed.nik) {
      match = patients.find(p => p.nik === parsed.nik);
    }
    // Try match by ID
    if (!match && parsed.id) {
      match = patients.find(p => p.id === parsed.id);
    }
    // Try match by Nama or Raw NIK in string
    if (!match && parsed.raw) {
      const cleaned = parsed.raw.toLowerCase();
      match = patients.find(
        p => p.nik === parsed.raw || 
             p.nama.toLowerCase() === cleaned ||
             p.nik.includes(parsed.raw)
      );
    }

    if (match) {
      handlePatientFound(match, 'Kode QR berhasil diverifikasi');
    } else {
      setScanStatus('not_found');
      setScanMessage(`Pasien tidak ditemukan dalam database (Data: ${parsed.nik || parsed.raw})`);
    }
  };

  const handlePatientFound = (patient: Pasien, note: string) => {
    playBeep();
    setVerifiedPatient(patient);
    setScanStatus('success');
    setScanMessage(note);
    setIsScanning(false);
    stopCamera();
  };

  // Start Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    setIsScanning(true);
    setScanStatus('idle');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Kamera tidak didukung oleh peramban ini.');
      }

      // Stop previous stream if any
      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
        await videoRef.current.play();
        requestAnimationFrame(tickCamera);
      }
    } catch (err: any) {
      console.warn('Camera access issue:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Izin akses kamera ditolak. Silakan berikan izin atau gunakan metode Unggah Gambar / Simulasi.'
          : 'Kamera tidak ditemukan atau sedang digunakan oleh aplikasi lain.'
      );
      setScanMode('simulate');
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Scan frame by frame
  const tickCamera = () => {
    if (!videoRef.current || !canvasRef.current) return;

    if (videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (code && code.data) {
          handleProcessScannedText(code.data);
          return; // stop loop
        }
      }
    }

    animationFrameId.current = requestAnimationFrame(tickCamera);
  };

  // Switch scan mode
  useEffect(() => {
    if (scanMode === 'camera' && !verifiedPatient) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [scanMode, verifiedPatient]);

  // Handle Image Upload
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            handleProcessScannedText(code.data);
          } else {
            setScanStatus('not_found');
            setScanMessage('Tidak ditemukan kode QR yang valid pada gambar yang diunggah.');
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Check-In Action
  const handlePerformCheckIn = () => {
    if (!verifiedPatient) return;
    onCheckInPatient(verifiedPatient.id, checkInPoli, checkInKeluhan);

    // Get prefix for ticket
    const getPrefix = (kamar: string) => {
      if (kamar.includes('Penyakit Dalam')) return 'A';
      if (kamar.includes('Paru')) return 'B';
      if (kamar.includes('Anak')) return 'C';
      if (kamar.includes('Kandungan')) return 'D';
      if (kamar.includes('Umum')) return 'E';
      if (kamar.includes('IGD') || kamar.includes('Gawat Darurat')) return 'UGD';
      return 'Q';
    };

    const prefix = getPrefix(checkInPoli);
    const countMatching = patients.filter(
      p => p.noAntrian && p.noAntrian.startsWith(prefix + '-')
    ).length;
    const nextNum = countMatching + 1;
    const noAntrianGenerated = `${prefix}-${String(nextNum).padStart(2, '0')}`;

    setJustCheckedInTicket({
      patient: verifiedPatient,
      noAntrian: noAntrianGenerated,
      kamar: checkInPoli,
    });
  };

  // Filter patients for simulation tab
  const filteredPatientsForSimulation = patients.filter(p => {
    if (!manualQuery.trim()) return true;
    const q = manualQuery.toLowerCase();
    return p.nama.toLowerCase().includes(q) || p.nik.includes(q);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-orange-600 text-white rounded-xl shadow-xs">
              <Scan size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                Pemindai QR Kartu Pasien &amp; Check-In Cepat
                <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-md">
                  Otomatis
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Pindai kartu digital/cetak untuk verifikasi identitas dan langsung ambil antrean
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            title="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-6">

          {/* If Ticket has just been generated after check-in */}
          {justCheckedInTicket ? (
            <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3.5 text-emerald-900">
                <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-xs shrink-0">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 className="font-black text-sm text-emerald-950">
                    Check-In Berhasil! Nomor Antrean Telah Diterbitkan
                  </h4>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Pasien <b>{justCheckedInTicket.patient.nama}</b> telah dimasukkan ke daftar antrean poli.
                  </p>
                </div>
              </div>

              {/* Printable Ticket Receipt */}
              <div className="max-w-sm mx-auto bg-white border-2 border-dashed border-slate-300 rounded-2xl p-5 shadow-xs text-center space-y-3 font-mono">
                <div className="border-b border-slate-200 pb-2">
                  <p className="text-[11px] font-bold text-slate-800 tracking-wide uppercase">KLINIK UTAMA RAWAT INAP RAHAYU</p>
                  <p className="text-[9px] text-slate-400">TIKET CHECK-IN MANDIRI &bull; ANJUNGAN PASIEN</p>
                </div>

                <div className="py-2">
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Nomor Antrean Anda</p>
                  <p className="text-4xl font-black text-orange-600 tracking-tight mt-1 font-sans">
                    {justCheckedInTicket.noAntrian}
                  </p>
                  <p className="text-xs font-bold text-slate-700 mt-1">{justCheckedInTicket.kamar}</p>
                </div>

                <div className="border-t border-slate-100 pt-3 text-[10px] text-left text-slate-600 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Nama:</span>
                    <span className="font-bold text-slate-900">{justCheckedInTicket.patient.nama}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">NIK:</span>
                    <span className="font-mono">{justCheckedInTicket.patient.nik}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Penjamin:</span>
                    <span className="font-bold text-emerald-700">{justCheckedInTicket.patient.jenisPenjamin || 'Umum'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Waktu:</span>
                    <span>{new Date().toLocaleTimeString('id-ID')} WIB</span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-2 text-[8px] text-slate-400 leading-tight">
                  Silakan menunggu di ruang tunggu poli yang bersangkutan. Panggilan suara otomatis akan mengumumkan nomor antrean Anda.
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Printer size={14} /> Cetak Karcis Antrean
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setJustCheckedInTicket(null);
                    setVerifiedPatient(null);
                    setScanStatus('idle');
                    setScanMode('camera');
                  }}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs"
                >
                  Selesai / Scan Pasien Lain
                </button>
              </div>
            </div>
          ) : verifiedPatient ? (
            /* VERIFIED PATIENT RESULT STATE */
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Verification Success Banner */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-xs">
                    <UserCheck size={20} />
                  </div>
                  <div>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded uppercase tracking-wider">
                      Terverifikasi Valid
                    </span>
                    <h4 className="text-base font-black text-slate-900 mt-0.5">{verifiedPatient.nama}</h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedPatient(null);
                    setScanStatus('idle');
                    if (scanMode === 'camera') startCamera();
                  }}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-600 text-xs font-bold rounded-lg border border-slate-200 cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw size={12} /> Scan Ulang
                </button>
              </div>

              {/* Patient Profile Snapshot */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Nomor NIK KTP</p>
                  <p className="font-mono font-bold text-slate-800 mt-0.5">{verifiedPatient.nik}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Gol. Darah</p>
                  <p className="font-bold text-rose-600 mt-0.5">
                    {verifiedPatient.golonganDarah || 'Belum Diisi'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Penjamin</p>
                  <p className="font-bold text-emerald-700 mt-0.5">
                    {verifiedPatient.jenisPenjamin || 'Umum / Mandiri'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status Medis</p>
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
                    verifiedPatient.status === 'Dirawat'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {verifiedPatient.status}
                  </span>
                </div>
              </div>

              {/* Check-In / Active Status Handling */}
              {verifiedPatient.status === 'Dirawat' ? (
                /* Patient is ALREADY currently in care */
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={18} />
                    <div>
                      <h5 className="font-bold text-amber-900 text-xs">
                        Pasien Sedang Aktif dalam Perawatan
                      </h5>
                      <p className="text-[11px] text-amber-700 mt-0.5 leading-relaxed">
                        Pasien tercatat sedang dirawat di <b>{verifiedPatient.kamar}</b> dengan Nomor Antrean <b>{verifiedPatient.noAntrian || '-'}</b> (Keluhan: "{verifiedPatient.keluhan}").
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {onOpenDiagnosisModal && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDiagnosisModal(verifiedPatient);
                        }}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                      >
                        <Stethoscope size={13} /> Buka Form Diagnosa / Rekam Medis
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs border border-slate-200 transition-all cursor-pointer"
                    >
                      Kembali ke Monitor
                    </button>
                  </div>
                </div>
              ) : (
                /* Patient is DISCHARGED or NEW ARRIVAL: QUICK CHECK-IN TO POLI/IGD */
                <div className="bg-white border-2 border-orange-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Ticket className="text-orange-600" size={18} />
                    <h5 className="font-bold text-slate-900 text-sm">
                      Check-In Cepat Poliklinik / IGD Hari Ini
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                        Tujuan Poliklinik / Kamar
                      </label>
                      <select
                        value={checkInPoli}
                        onChange={(e) => setCheckInPoli(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-orange-500 cursor-pointer"
                      >
                        <option value="Poli Umum">Poli Umum (dr. Siti / Dokter Jaga)</option>
                        <option value="Poli Penyakit Dalam (Diabetes, dll.)">Poli Penyakit Dalam (dr. Budi, Sp.PD)</option>
                        <option value="Poli Paru">Poli Paru (dr. Raharjo, Sp.P)</option>
                        <option value="Poli Anak">Poli Anak (dr. Susi, Sp.A)</option>
                        <option value="Poli Kandungan">Poli Kandungan (dr. Rika, Sp.OG)</option>
                        <option value="IGD (Instalasi Gawat Darurat) - Rawat Jalan">IGD - Gawat Darurat (24 Jam)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                        Keluhan Saat Ini / Alasan Kunjungan
                      </label>
                      <input
                        type="text"
                        value={checkInKeluhan}
                        onChange={(e) => setCheckInKeluhan(e.target.value)}
                        placeholder="Contoh: Kontrol tensi rutin, pusing, batuk"
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handlePerformCheckIn}
                      className="w-full sm:w-auto px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 active:scale-95"
                    >
                      <Ticket size={14} />
                      Konfirmasi Check-In &amp; Ambil Antrean
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* SCANNER MODES: CAMERA, UPLOAD, SIMULATE */
            <div className="space-y-4">
              
              {/* Scan Mode Tabs */}
              <div className="flex bg-slate-100 p-1 rounded-2xl text-xs font-bold gap-1">
                <button
                  type="button"
                  onClick={() => setScanMode('camera')}
                  className={`flex-1 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    scanMode === 'camera'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Camera size={14} />
                  <span>Kamera Live</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScanMode('upload')}
                  className={`flex-1 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    scanMode === 'upload'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Upload size={14} />
                  <span>Unggah Foto QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScanMode('simulate')}
                  className={`flex-1 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    scanMode === 'simulate'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Sparkles size={14} />
                  <span>Simulasi / Cari Pasien</span>
                </button>
              </div>

              {/* Status or error feedback */}
              {scanStatus === 'not_found' && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium flex items-center gap-2">
                  <ShieldAlert size={16} className="shrink-0" />
                  <span>{scanMessage || 'Data QR tidak cocok dengan database pasien.'}</span>
                </div>
              )}

              {/* MODE 1: LIVE CAMERA */}
              {scanMode === 'camera' && (
                <div className="space-y-3">
                  {cameraError ? (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 space-y-2">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertCircle size={15} /> Akses Kamera Terkendala
                      </p>
                      <p className="text-[11px] leading-relaxed">{cameraError}</p>
                      <button
                        type="button"
                        onClick={() => setScanMode('simulate')}
                        className="mt-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs cursor-pointer inline-flex items-center gap-1"
                      >
                        Gunakan Tab Simulasi &amp; Cari Pasien
                      </button>
                    </div>
                  ) : (
                    <div className="relative aspect-video max-h-[300px] w-full bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800">
                      <video
                        ref={videoRef}
                        className="w-full h-full object-cover"
                        playsInline
                        muted
                      />
                      <canvas ref={canvasRef} className="hidden" />

                      {/* Aiming Reticle Overlay */}
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-52 h-52 sm:w-60 sm:h-60 border-2 border-orange-500/80 rounded-2xl relative shadow-2xl">
                          {/* Corner markers */}
                          <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-orange-400 rounded-tl"></div>
                          <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-orange-400 rounded-tr"></div>
                          <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-orange-400 rounded-bl"></div>
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-orange-400 rounded-br"></div>
                          
                          {/* Animated laser line */}
                          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent absolute top-1/2 -translate-y-1/2 animate-bounce"></div>
                        </div>
                      </div>

                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-slate-900/80 backdrop-blur-xs rounded-full text-[10px] text-white font-medium border border-white/10 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Arahkan kamera ke Kode QR pada kartu pasien
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MODE 2: FILE UPLOAD */}
              {scanMode === 'upload' && (
                <div className="p-8 border-2 border-dashed border-slate-200 hover:border-orange-400 rounded-2xl text-center space-y-3 bg-slate-50/50 transition-colors">
                  <div className="w-12 h-12 mx-auto bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
                    <Upload size={22} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-xs">Pilih atau Seret Foto / Screenshot Kartu Berisi QR</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Format file yang didukung: PNG, JPG, WEBP</p>
                  </div>
                  <label className="inline-block px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs cursor-pointer shadow-xs active:scale-95 transition-all">
                    <span>Pilih Berkas Gambar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {/* MODE 3: SIMULATION & QUICK TEST */}
              {scanMode === 'simulate' && (
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
                    <input
                      type="text"
                      placeholder="Cari Nama Pasien atau NIK untuk simulasi scan..."
                      value={manualQuery}
                      onChange={(e) => setManualQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-2xl">
                    {filteredPatientsForSimulation.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        Tidak ada pasien ditemukan untuk kata kunci ini.
                      </div>
                    ) : (
                      filteredPatientsForSimulation.map((p) => (
                        <div
                          key={p.id}
                          className="p-3 hover:bg-orange-50/50 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div>
                            <p className="font-bold text-slate-900 text-xs">{p.nama}</p>
                            <p className="text-[10px] text-slate-500 font-mono">
                              NIK: {p.nik} &bull; {p.jenisPenjamin || 'Umum'} &bull; {p.status}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handlePatientFound(p, 'Simulasi Scan Berhasil')}
                            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-xs active:scale-95 shrink-0"
                          >
                            <span>Simulasi Scan</span>
                            <ArrowRight size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-medium">
            Sistem Pemindai MedikaDigital &bull; Didukung Algoritma jsQR Standar Kemenkes
          </span>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs transition-all cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
}
