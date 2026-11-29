import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Pasien } from '../types';
import Logo from './Logo';
import { generatePatientQrPayload } from '../utils/qrPayload';
import { 
  Printer, 
  Download, 
  X, 
  RotateCw, 
  QrCode, 
  ShieldCheck, 
  Heart, 
  CreditCard, 
  Eye, 
  EyeOff, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  UserCheck,
  ScanLine
} from 'lucide-react';

interface PatientIdCardModalProps {
  patient: Pasien;
  onClose: () => void;
  onOpenScannerWithPatient?: (patient: Pasien) => void;
}

export default function PatientIdCardModal({
  patient,
  onClose,
  onOpenScannerWithPatient,
}: PatientIdCardModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [showFullNik, setShowFullNik] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const cardRef = useRef<HTMLDivElement>(null);

  // Patient Card Number / Medical Record Number
  const rmNumber = `RM-${new Date().getFullYear()}-${String(patient.id).slice(-5)}`;

  // Generate QR Code data URL on patient change
  useEffect(() => {
    let isMounted = true;
    const generateQR = async () => {
      try {
        setIsGenerating(true);
        const payload = generatePatientQrPayload(patient);
        const url = await QRCode.toDataURL(payload, {
          width: 380,
          margin: 1,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
        });
        if (isMounted) {
          setQrDataUrl(url);
          setIsGenerating(false);
        }
      } catch (err) {
        console.error('Error generating QR code:', err);
        if (isMounted) setIsGenerating(false);
      }
    };

    generateQR();
    return () => {
      isMounted = false;
    };
  }, [patient]);

  // Handle printing
  const handlePrint = () => {
    window.print();
  };

  // Handle downloading QR image
  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `QR_Pasien_${patient.nik}_${patient.nama.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Masked NIK helper
  const displayNik = showFullNik
    ? patient.nik
    : `${patient.nik.substring(0, 4)}••••••••${patient.nik.substring(12)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200 print:shadow-none print:border-none print:w-full print:max-w-none">
        
        {/* Modal Header (Hidden during native print) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <CreditCard size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                Kartu Identitas Pasien (KIP) & Rekam Medis Digital
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md border border-emerald-100">
                  Resmi Terverifikasi
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Dilengkapi Barcode & QR Code untuk Check-In Mandiri Cepat
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            title="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-6 print:p-0">
          {/* Controls Bar (Toggle side, print, download) */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            {/* Front / Back Side Switcher */}
            <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setCardSide('front')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  cardSide === 'front'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Tampak Depan</span>
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
              </button>
              <button
                type="button"
                onClick={() => setCardSide('back')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  cardSide === 'back'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Tampak Belakang</span>
                <RotateCw size={11} />
              </button>
            </div>

            {/* Actions: Print & Download & Test Scan */}
            <div className="flex items-center gap-2">
              {onOpenScannerWithPatient && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenScannerWithPatient(patient);
                  }}
                  className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5 border border-orange-200 shadow-xs active:scale-95"
                  title="Simulasikan scan kartu ini di sistem Check-in"
                >
                  <ScanLine size={13} className="text-orange-600" />
                  <span>Uji Scan Check-In</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadQr}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Unduh Gambar QR Code"
              >
                <Download size={13} />
                <span className="hidden sm:inline">Unduh QR</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
                title="Cetak Kartu Berobat"
              >
                <Printer size={13} />
                <span>Cetak Kartu</span>
              </button>
            </div>
          </div>

          {/* THE PATIENT ID CARD (PHYSICAL / DIGITAL CARD DESIGN) */}
          <div ref={cardRef} className="print:m-0 flex flex-col items-center justify-center">
            
            {/* FRONT OF THE CARD */}
            {(cardSide === 'front' || typeof window !== 'undefined') && (
              <div 
                className={`w-full max-w-lg aspect-[1.586/1] rounded-2xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden transition-all duration-300 border border-slate-800/20 select-none ${
                  cardSide === 'front' ? 'block' : 'hidden print:block print:mb-8'
                }`}
                style={{
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #334155 100%)',
                }}
              >
                {/* Decorative background watermarks & medical symbols */}
                <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-orange-500/10 pointer-events-none blur-xl"></div>
                <div className="absolute -left-8 -bottom-8 w-48 h-48 rounded-full bg-emerald-500/10 pointer-events-none blur-xl"></div>
                <div className="absolute right-12 bottom-6 opacity-5 pointer-events-none">
                  <Logo size={140} showText={false} />
                </div>

                {/* Card Header */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-white rounded-lg p-1 shadow-xs shrink-0">
                      <Logo size={30} showText={false} />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-black tracking-wider uppercase text-white leading-tight">
                        Klinik Utama Rawat Inap Rahayu
                      </h4>
                      <p className="text-[8px] sm:text-[9px] text-orange-400 font-bold uppercase tracking-widest">
                        Kartu Identitas Pasien &bull; Medical Smart ID
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-2 py-0.5 bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded text-[9px] font-black tracking-wider uppercase">
                      {patient.jenisPenjamin || 'Umum'}
                    </span>
                  </div>
                </div>

                {/* Card Middle: EMV Chip & Hologram */}
                <div className="flex items-center justify-between py-2 relative z-10">
                  <div className="flex items-center gap-2">
                    {/* Simulated Smart Chip */}
                    <div className="w-8 h-6 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-300/60 shadow-xs flex items-center justify-center p-0.5">
                      <div className="w-full h-full border border-amber-800/20 rounded-[2px] flex items-center justify-center">
                        <div className="w-3 h-2 border-r border-l border-amber-900/30"></div>
                      </div>
                    </div>
                    {/* Contactless / NFC icon */}
                    <div className="text-slate-400">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M8.5 16.5a5 5 0 0 1 0-7" strokeLinecap="round" />
                        <path d="M12 19a8.5 8.5 0 0 0 0-14" strokeLinecap="round" />
                        <path d="M15.5 21.5a12 12 0 0 0 0-19" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[8px] text-slate-400 font-mono uppercase tracking-widest">No. Rekam Medis (RM)</p>
                    <p className="text-[11px] sm:text-xs font-mono font-black text-white tracking-wider">{rmNumber}</p>
                  </div>
                </div>

                {/* Card Main: Patient Details (Left) + QR Code (Right) */}
                <div className="flex items-end justify-between gap-3 mt-1 relative z-10">
                  {/* Left Column: Patient Personal Info */}
                  <div className="flex-1 space-y-2 min-w-0">
                    <div>
                      <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Nama Lengkap Pasien</p>
                      <h3 className="text-sm sm:text-base font-black text-white truncate tracking-wide uppercase">
                        {patient.nama}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div>
                        <div className="flex items-center gap-1 text-[8px] text-slate-400 uppercase tracking-widest font-bold">
                          <span>NIK KTP</span>
                          <button
                            type="button"
                            onClick={() => setShowFullNik(!showFullNik)}
                            className="text-slate-400 hover:text-white print:hidden"
                          >
                            {showFullNik ? <EyeOff size={10} /> : <Eye size={10} />}
                          </button>
                        </div>
                        <p className="font-mono font-bold text-slate-200 text-[10px] tracking-tight">{displayNik}</p>
                      </div>

                      <div>
                        <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Gol. Darah</p>
                        <p className="font-bold text-rose-300">
                          {patient.golonganDarah && patient.golonganDarah !== 'Tidak Tahu' ? `Golongan ${patient.golonganDarah}` : '-'}
                        </p>
                      </div>

                      <div>
                        <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Tanggal Lahir</p>
                        <p className="font-semibold text-slate-300 truncate">
                          {patient.tanggalLahir || '-'}
                        </p>
                      </div>

                      <div>
                        <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Jenis Kelamin</p>
                        <p className="font-semibold text-slate-300">
                          {patient.jenisKelamin || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Crisp Dynamic QR Code */}
                  <div className="shrink-0 flex flex-col items-center">
                    <div className="p-1.5 bg-white rounded-xl shadow-lg border-2 border-white/80">
                      {isGenerating || !qrDataUrl ? (
                        <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center bg-slate-100 rounded-lg">
                          <QrCode className="animate-spin text-slate-400" size={24} />
                        </div>
                      ) : (
                        <img
                          src={qrDataUrl}
                          alt={`QR Code Pasien ${patient.nama}`}
                          className="w-20 h-20 sm:w-24 sm:h-24 object-contain rounded-lg"
                        />
                      )}
                    </div>
                    <span className="text-[7.5px] font-black text-slate-300 uppercase tracking-widest mt-1">
                      SCAN UNTUK CHECK-IN
                    </span>
                  </div>
                </div>

                {/* Card Bottom Bar */}
                <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[7.5px] sm:text-[8px] text-slate-400 relative z-10 font-mono">
                  <span>KLINIK UTAMA RAWAT INAP RAHAYU</span>
                  <span>TERDAFTAR: {patient.waktuMasuk ? patient.waktuMasuk.split(' ')[0] : '2026'}</span>
                </div>
              </div>
            )}

            {/* BACK OF THE CARD */}
            {(cardSide === 'back' || typeof window !== 'undefined') && (
              <div 
                className={`w-full max-w-lg aspect-[1.586/1] rounded-2xl p-5 sm:p-6 text-slate-800 shadow-xl relative overflow-hidden transition-all duration-300 border border-slate-200 select-none bg-slate-50 ${
                  cardSide === 'back' ? 'block' : 'hidden print:block'
                }`}
              >
                {/* Magnetic Strip Simulation */}
                <div className="-mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-4 h-9 bg-slate-900 border-b border-slate-800"></div>

                {/* Signature Strip */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 h-7 bg-white border border-slate-300 rounded px-3 flex items-center justify-between">
                    <span className="text-[9px] font-serif italic text-slate-500">Tanda Tangan Pemegang Kartu / Pasien</span>
                    <span className="text-[9px] font-mono font-bold text-slate-700">{patient.nama.slice(0, 15)}</span>
                  </div>
                  <div className="w-12 h-7 bg-slate-200 border border-slate-300 rounded flex items-center justify-center font-mono font-black text-[9px] text-slate-600">
                    CVV: 088
                  </div>
                </div>

                {/* Instructions & Guidelines */}
                <div className="text-[8px] sm:text-[8.5px] text-slate-600 space-y-1.5 leading-relaxed">
                  <p className="font-bold text-slate-800">KETENTUAN PENGGUNAAN KARTU PASIEN:</p>
                  <ol className="list-decimal pl-3 space-y-0.5">
                    <li>Kartu ini wajib dibawa setiap kali melakukan pemeriksaan atau perawatan di Klinik Utama Rawat Inap Rahayu.</li>
                    <li>Gunakan kode QR pada bagian depan untuk Check-In Mandiri pada mesin kiosk pendaftaran atau pemindaian oleh petugas.</li>
                    <li>Kartu ini berlaku untuk seluruh unit poliklinik spesialis, IGD 24 Jam, rawat inap, dan instalasi farmasi.</li>
                    <li>Bila kartu ini hilang atau rusak, segera hubungi bagian pendaftaran untuk penggantian.</li>
                  </ol>
                </div>

                {/* Simulated Barcode */}
                <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-[7.5px] font-bold text-slate-500 uppercase">Emergency Hotline 24 Jam</p>
                    <p className="text-[9px] font-extrabold text-orange-600">(0263) 222-888 &bull; IGD Siaga</p>
                  </div>

                  {/* Barcode visual representation */}
                  <div className="text-right flex flex-col items-end">
                    <div className="flex gap-[1.5px] h-6 items-end">
                      {[2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1, 3, 1, 2].map((w, i) => (
                        <div key={i} className="bg-slate-900 h-full" style={{ width: `${w}px` }}></div>
                      ))}
                    </div>
                    <span className="font-mono text-[7px] text-slate-500 tracking-widest mt-0.5">{patient.nik}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Additional Features & Instructions Card (Hidden during print) */}
          <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-4 text-xs space-y-2 print:hidden">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <ShieldCheck size={16} className="text-emerald-600" />
              <span>Kemudahan Verifikasi Berobat dengan QR Code</span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Kartu ini sudah tersinkronisasi langsung dengan sistem Rekam Medis Elektronik (RME) Klinik Rahayu. Pasien cukup menunjukkan kartu ini (atau menyimpannya di ponsel) kepada petugas atau memindainya di Anjungan Mandiri untuk langsung mendapatkan nomor antrean poli tanpa perlu mengisi form ulang.
            </p>
          </div>

        </div>

        {/* Modal Footer (Hidden during print) */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between print:hidden">
          <div className="text-[11px] text-slate-500 font-medium">
            Format Cetak Standar: Kartu ID 85.6mm &times; 53.98mm (CR80)
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs transition-all cursor-pointer"
          >
            Tutup Pratinjau
          </button>
        </div>

      </div>
    </div>
  );
}
