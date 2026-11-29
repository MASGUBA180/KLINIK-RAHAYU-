import { useState, useEffect } from 'react';
import { Pasien, Poliklinik } from '../types';
import { 
  Volume2, 
  VolumeX, 
  Play, 
  CheckCircle, 
  Clock, 
  UserCheck, 
  AlertCircle, 
  Bell, 
  Users, 
  Megaphone,
  HelpCircle,
  Scan
} from 'lucide-react';
import { translations } from '../translations';

interface QueueDashboardProps {
  patients: Pasien[];
  onUpdateQueueStatus: (id: number, statusPanggilan: 'Tunggu' | 'Dipanggil' | 'Selesai') => void;
  currentDivision?: string;
  currentLang?: 'id' | 'en';
  onOpenScanner?: () => void;
}

export default function QueueDashboard({ patients, onUpdateQueueStatus, currentDivision, currentLang = 'id', onOpenScanner }: QueueDashboardProps) {
  const t = translations[currentLang];
  const [selectedPoli, setSelectedPoli] = useState<string>('Semua');
  const [voiceRate, setVoiceRate] = useState<number>(0.85); // Slightly slower for crisp voice pronunciation
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [lastCalled, setLastCalled] = useState<{ noAntrian: string; kamar: string; nama: string } | null>(null);

  // Filter list of active patients that should be in the queue (status === 'Dirawat' or recently called)
  const activeQueuePatients = patients.filter(p => 
    p.status === 'Dirawat' && 
    p.noAntrian && 
    (p.statusPanggilan === 'Tunggu' || p.statusPanggilan === 'Dipanggil')
  );

  // Group queue patients by Poli/UGD
  const getPoliList = () => {
    const list = [
      'Poli Penyakit Dalam (Diabetes, dll.)',
      'Poli Paru',
      'Poli Anak',
      'Poli Kandungan',
      'Poli Umum',
      'IGD (Instalasi Gawat Darurat) - Rawat Jalan',
      'IGD (Instalasi Gawat Darurat) - Rawat Inap'
    ];
    return list;
  };

  const polyclinics = getPoliList();

  // Filter by selected poli
  const filteredPatients = selectedPoli === 'Semua' 
    ? activeQueuePatients 
    : activeQueuePatients.filter(p => p.kamar === selectedPoli);

  // Play hospital dual-frequency chime using Web Audio API (Offline & highly responsive)
  const playHospitalChime = (): Promise<void> => {
    return new Promise((resolve) => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext || !audioEnabled) {
          resolve();
          return;
        }
        
        const ctx = new AudioContext();
        const now = ctx.currentTime;
        
        // Note 1 (E5, 659.25 Hz) - Warm Bell chime
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(659.25, now);
        gain1.gain.setValueAtTime(0.12, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        
        // Note 2 (C5, 523.25 Hz) - 0.22 seconds after
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(523.25, now + 0.22);
        gain2.gain.setValueAtTime(0.12, now + 0.22);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        
        osc1.start(now);
        osc1.stop(now + 0.8);
        
        osc2.start(now + 0.22);
        osc2.stop(now + 1.2);
        
        setTimeout(() => {
          resolve();
        }, 800);
      } catch (e) {
        console.error('Web Audio chime error:', e);
        resolve(); // fallback immediately
      }
    });
  };

  // Speaks out the queue number in Indonesian/English using Web Speech Synthesis API
  const speakQueueNumber = (noAntrian: string, kamar: string, nama?: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported by this browser.');
      return;
    }

    setIsSpeaking(true);
    window.speechSynthesis.cancel(); // Cancel any ongoing speech

    // Format Poli name for human voice pronunciation
    let cleanKamar = kamar || '';
    let cleanKamarEn = '';
    if (cleanKamar.includes('Penyakit Dalam')) {
      cleanKamar = 'Poli Penyakit Dalam';
      cleanKamarEn = 'Internal Medicine Polyclinic';
    } else if (cleanKamar.includes('IGD') || cleanKamar.includes('Gawat Darurat') || cleanKamar.toLowerCase().includes('ugd')) {
      cleanKamar = 'Instalasi Gawat Darurat';
      cleanKamarEn = 'Emergency Department';
    } else if (cleanKamar.includes('Paru')) {
      cleanKamar = 'Poli Paru';
      cleanKamarEn = 'Pulmonology Clinic';
    } else if (cleanKamar.includes('Anak')) {
      cleanKamar = 'Poli Anak';
      cleanKamarEn = 'Pediatric Clinic';
    } else if (cleanKamar.includes('Kandungan')) {
      cleanKamar = 'Poli Kandungan';
      cleanKamarEn = 'Obstetrics and Gynecology Clinic';
    } else if (cleanKamar.includes('Umum')) {
      cleanKamar = 'Poli Umum';
      cleanKamarEn = 'General Polyclinic';
    } else {
      cleanKamar = cleanKamar.split(' (')[0] || '';
      cleanKamarEn = cleanKamar;
    }

    // Split letter and digit for clearer spelling safely (e.g. "A 0 1" or "UGD 0 2")
    const parts = (noAntrian || '').split('-');
    const letterPart = parts[0] || '';
    const numberPart = parts[1] || '';
    
    let spellingNo = '';
    const letterSpelling = letterPart.split('').join(' ');
    const numberSpelling = numberPart ? numberPart.split('').join(' ') : '';
    
    if (letterPart.toLowerCase() === 'ugd') {
      spellingNo = currentLang === 'en' 
        ? 'E R, ' + numberSpelling 
        : 'U G D, ' + numberSpelling;
    } else {
      spellingNo = numberSpelling ? `${letterSpelling}, ${numberSpelling}` : letterSpelling;
    }

    // Prepare speech text with leading pauses to wait for the chime
    let speechText = '';
    if (currentLang === 'en') {
      const namePhrase = nama ? `, patient, ${nama},` : '';
      speechText = `, , Queue number, ${spellingNo}${namePhrase}. Please proceed to, ${cleanKamarEn}.`;
    } else {
      const namePhrase = nama ? `, atas nama, ${nama},` : '';
      speechText = `, , Nomor antrean, ${spellingNo}${namePhrase}. Silakan menuju ke, ${cleanKamar}.`;
    }
    
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = currentLang === 'en' ? 'en-US' : 'id-ID';
    utterance.rate = voiceRate;
    utterance.pitch = 1.05;

    // Handle end & error events
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    // Play chime in background
    playHospitalChime();

    // Speak synchronously in user click handler to guarantee bypass of browser block
    window.speechSynthesis.speak(utterance);
  };

  // Helper to handle Caller triggers
  const handleCallQueue = (pasien: Pasien) => {
    onUpdateQueueStatus(pasien.id, 'Dipanggil');
    speakQueueNumber(pasien.noAntrian || 'E-01', pasien.kamar, pasien.nama);
    setLastCalled({
      noAntrian: pasien.noAntrian || 'E-01',
      kamar: pasien.kamar,
      nama: pasien.nama
    });
  };

  const handleCompleteQueue = (pasien: Pasien) => {
    onUpdateQueueStatus(pasien.id, 'Selesai');
  };

  // Play voice test
  const handleVoiceTest = () => {
    speakQueueNumber('E-08', 'Poli Umum', 'Budi Santoso');
  };

  return (
    <div className="space-y-6">
      {/* Alert Warning for browser speech policy */}
      <div className="bg-orange-50/75 border border-orange-100 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex gap-3 items-start sm:items-center">
          <div className="p-2 bg-orange-100/80 text-orange-700 rounded-xl shrink-0">
            <Megaphone size={20} className="animate-pulse" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">{t.active_queue_alert}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t.auto_add_queue_hint}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 ${
              audioEnabled 
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {audioEnabled ? t.audio_active : t.audio_silent}
          </button>
          
          <button
            onClick={handleVoiceTest}
            className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-black rounded-xl transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1"
          >
            <Bell size={13} className="text-orange-500" />
            {t.voice_test}
          </button>

          {onOpenScanner && (
            <button
              onClick={onOpenScanner}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1.5"
            >
              <Scan size={13} />
              <span>Scan QR Check-In</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Left is Queue Caller Board, Right is Live Monitor Queue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Big active announcement screen */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-950 text-white rounded-3xl p-6 shadow-xl border border-slate-900 relative overflow-hidden flex flex-col justify-between min-h-[380px]">
            {/* Ambient subtle glowing design */}
            <div className="absolute -top-10 -right-10 w-44 h-44 bg-orange-600/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* Title */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-[10px] font-black tracking-widest uppercase text-emerald-400">{t.queue_monitor_board}</span>
              </div>
              <span className="px-2 py-0.5 bg-white/10 text-[9px] font-mono text-slate-300 rounded uppercase">Voice System V1</span>
            </div>

            {/* Large Caller Number Area */}
            <div className="text-center py-6 space-y-3 flex-1 flex flex-col justify-center">
              {lastCalled ? (
                <>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t.calling_now}</p>
                  <p className="text-6xl font-black font-mono text-orange-500 tracking-tight drop-shadow-[0_0_15px_rgba(249,115,22,0.15)] animate-bounce">
                    {lastCalled.noAntrian}
                  </p>
                  <div>
                    <p className="text-sm font-black text-white">{lastCalled.nama}</p>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">{lastCalled.kamar}</p>
                  </div>
                </>
              ) : (
                <div className="space-y-2 text-slate-400">
                  <Megaphone size={40} className="mx-auto text-slate-600" />
                  <p className="text-xs font-medium">{t.no_calls_yet}</p>
                  <p className="text-[10px] text-slate-500 max-w-xs mx-auto">{t.click_to_call_hint}</p>
                </div>
              )}
            </div>

            {/* Caller Voice parameters adjustment */}
            <div className="border-t border-white/10 pt-4 mt-auto">
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 font-bold">
                <span>{t.voice_speed}</span>
                <span className="font-mono">{voiceRate}x</span>
              </div>
              <input 
                type="range" 
                min="0.5" 
                max="1.5" 
                step="0.05" 
                value={voiceRate}
                onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
              <div className="flex justify-between text-[8px] text-slate-500 font-medium mt-1">
                <span>{t.voice_speed_slow}</span>
                <span>{t.voice_speed_normal}</span>
                <span>{t.voice_speed_fast}</span>
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.total_active_queue}</p>
              <p className="text-2xl font-black text-slate-800 mt-1 font-mono">{activeQueuePatients.length}</p>
              <p className="text-[9px] text-slate-400 mt-0.5">{t.total_active_queue_desc}</p>
            </div>
            
            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t.served_today}</p>
              <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">
                {patients.filter(p => p.status === 'Dirawat' && p.statusPanggilan === 'Selesai').length}
              </p>
              <p className="text-[9px] text-slate-400 mt-0.5">{t.solved_today_desc}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Patients queue ledger list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-5">
            {/* Header and Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-950 flex items-center gap-1.5">
                  <Users size={18} className="text-orange-600" />
                  {t.queue_list}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">{t.queue_list_desc}</p>
              </div>

              {/* Poli selection filter */}
              <div className="flex flex-wrap gap-1 bg-slate-100/70 p-1 rounded-xl w-full sm:w-auto">
                <button
                  onClick={() => setSelectedPoli('Semua')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedPoli === 'Semua' 
                      ? 'bg-white text-slate-900 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.all_rooms}
                </button>
                {polyclinics.map((p) => {
                  const prefix = p.includes('Penyakit Dalam') ? 'A' : p.includes('Paru') ? 'B' : p.includes('Anak') ? 'C' : p.includes('Kandungan') ? 'D' : p.includes('Umum') ? 'E' : p.includes('Rawat Jalan') ? 'UGD-RJ' : p.includes('Rawat Inap') ? 'UGD-RI' : 'UGD';
                  return (
                    <button
                      key={p}
                      onClick={() => setSelectedPoli(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedPoli === p 
                          ? 'bg-white text-slate-900 shadow-xs' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                      title={p}
                    >
                      {prefix}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* List Table or empty view */}
            {filteredPatients.length === 0 ? (
              <div className="text-center py-12 space-y-3 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mx-auto">
                  <Clock size={20} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black text-slate-800">{t.no_active_queue}</p>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                    {selectedPoli === 'Semua' 
                      ? t.empty_queue_desc_all 
                      : `${t.empty_queue_desc_specific} "${selectedPoli}".`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/70 text-slate-400 font-extrabold uppercase tracking-widest border-b border-slate-100 text-[9px]">
                      <th className="px-4 py-3 text-center">{t.queue_number}</th>
                      <th className="px-4 py-3">{t.patient_name_nik}</th>
                      <th className="px-4 py-3">{t.destination_room}</th>
                      <th className="px-4 py-3">{t.calling_status}</th>
                      <th className="px-4 py-3 text-right">{t.calling_action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredPatients.map((pasien) => {
                      const isWaiting = pasien.statusPanggilan === 'Tunggu' || !pasien.statusPanggilan;
                      const isCalled = pasien.statusPanggilan === 'Dipanggil';

                      return (
                        <tr key={pasien.id} className="hover:bg-slate-50/50 transition-colors">
                          {/* Number badge */}
                          <td className="px-4 py-3.5 whitespace-nowrap text-center">
                            <span className="inline-block px-3 py-1.5 bg-slate-100 font-mono text-xs font-black text-slate-900 rounded-xl border border-slate-200/50">
                              {pasien.noAntrian}
                            </span>
                          </td>

                          {/* Patient Name / NIK */}
                          <td className="px-4 py-3.5">
                            <p className="font-extrabold text-slate-900">{pasien.nama}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{pasien.nik}</p>
                          </td>

                          {/* Destination Room */}
                          <td className="px-4 py-3.5">
                            <span className="font-semibold text-slate-700">{pasien.kamar}</span>
                          </td>

                          {/* Calling Status tag */}
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold rounded-xl ${
                              isCalled 
                                ? 'bg-orange-50 text-orange-700 border border-orange-100 animate-pulse' 
                                : 'bg-amber-50 text-amber-800 border border-amber-100'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isCalled ? 'bg-orange-600' : 'bg-amber-500'}`}></span>
                              {isCalled ? t.calling_now : t.waiting_queue}
                            </span>
                          </td>

                          {/* Calling Control buttons */}
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="flex justify-end gap-1.5">
                              {/* Call / Re-call button with voice */}
                              <button
                                onClick={() => handleCallQueue(pasien)}
                                className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-95 ${
                                  isCalled 
                                    ? 'bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-200' 
                                    : 'bg-orange-600 hover:bg-orange-700 text-white'
                                }`}
                                title={isCalled ? t.re_call_title : t.call_title}
                              >
                                <Play size={12} fill="currentColor" />
                                {isCalled ? t.recall_btn : t.call_btn}
                              </button>

                              {/* Selesai / Dilayani button */}
                              <button
                                onClick={() => handleCompleteQueue(pasien)}
                                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1"
                                title={t.done_title}
                              >
                                <CheckCircle size={12} />
                                {t.done_btn}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
