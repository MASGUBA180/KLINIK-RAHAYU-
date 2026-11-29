import { useState, useEffect } from 'react';
import { Pasien } from '../types';
import { X, Receipt, Calendar, CreditCard, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Pasien | null;
  onConfirmCheckout: (id: number, lamaInap: number, totalTagihan: number, metodePembayaran: string) => void;
}

export default function CheckoutModal({ isOpen, onClose, patient, onConfirmCheckout }: CheckoutModalProps) {
  const [lamaInap, setLamaInap] = useState(1);
  const [metodePembayaran, setMetodePembayaran] = useState('Tunai / Cash');

  useEffect(() => {
    setLamaInap(1);
    if (patient) {
      if (patient.jenisPenjamin === 'BPJS Kesehatan') {
        setMetodePembayaran('BPJS Kesehatan');
      } else if (patient.jenisPenjamin === 'Asuransi Swasta') {
        setMetodePembayaran('Asuransi Swasta');
      } else {
        setMetodePembayaran('Tunai / Cash');
      }
    }
  }, [patient, isOpen]);

  if (!isOpen || !patient) return null;

  // Determine base room/service rate
  let tarifHarian = 50000;
  let isRawatInap = false;

  if (patient.kamar.includes('Poli Penyakit Dalam')) {
    tarifHarian = 80000;
  } else if (patient.kamar.includes('Poli Paru')) {
    tarifHarian = 80000;
  } else if (patient.kamar.includes('Poli Anak')) {
    tarifHarian = 75000;
  } else if (patient.kamar.includes('Poli Kandungan')) {
    tarifHarian = 90000;
  } else if (patient.kamar.includes('IGD')) {
    if (patient.kamar.includes('Rawat Inap')) {
      tarifHarian = 150000;
      isRawatInap = true;
    } else {
      tarifHarian = 60000;
      isRawatInap = false;
    }
  } else if (patient.kamar.includes('Kelas 3')) {
    tarifHarian = 200000;
    isRawatInap = true;
  } else if (patient.kamar.includes('Kelas 2')) {
    tarifHarian = 350000;
    isRawatInap = true;
  } else if (patient.kamar.includes('Kelas 1')) {
    tarifHarian = 500000;
    isRawatInap = true;
  } else if (patient.kamar.includes('VIP')) {
    tarifHarian = 1200000;
    isRawatInap = true;
  }

  // Compute final totals
  const totalTarifKamar = isRawatInap ? tarifHarian * lamaInap : tarifHarian;
  const totalTagihan = totalTarifKamar + patient.biaya;

  const handleConfirm = () => {
    onConfirmCheckout(patient.id, isRawatInap ? lamaInap : 1, totalTagihan, metodePembayaran);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.15 }}
          className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <Receipt className="text-emerald-500" size={20} />
              <h3 className="font-bold text-slate-950 text-base">💳 Kasir & Billing Checkout</h3>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-all"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Patient overview */}
            <div className="space-y-1.5 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Informasi Pasien</p>
                  <h4 className="font-bold text-slate-900 text-sm mt-0.5">{patient.nama}</h4>
                  <p className="text-xs text-slate-500 font-mono">NIK: {patient.nik}</p>
                </div>
                <span className="px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 rounded-full border border-emerald-100">
                  {patient.kamar}
                </span>
              </div>
              <div className="border-t border-slate-100/80 pt-2 mt-2">
                <p className="text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">Diagnosa / Tindakan:</span> {patient.diagnosa === '-' ? 'Belum diisi' : patient.diagnosa}
                </p>
              </div>
            </div>

            {/* If Inpatient, adjust number of days */}
            {isRawatInap && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Calendar size={13} /> Jumlah Hari Rawat Inap
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={lamaInap <= 1}
                    onClick={() => setLamaInap(prev => Math.max(1, prev - 1))}
                    className="w-10 h-10 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold flex items-center justify-center transition-all disabled:opacity-50 cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={lamaInap}
                    onChange={(e) => setLamaInap(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex-1 h-10 border border-slate-200 rounded-xl text-center text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setLamaInap(prev => prev + 1)}
                    className="w-10 h-10 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold flex items-center justify-center transition-all cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label htmlFor="select-metode" className="block text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <CreditCard size={13} className="text-emerald-500" /> Metode Pembayaran
              </label>
              <select
                id="select-metode"
                value={metodePembayaran}
                onChange={(e) => setMetodePembayaran(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs text-slate-900 font-semibold cursor-pointer"
              >
                <option value="Tunai / Cash">💵 Tunai / Cash</option>
                <option value="BPJS Kesehatan">🛡️ BPJS Kesehatan</option>
                <option value="Transfer Bank Virtual Account">🏦 Transfer Bank VA (BCA / Mandiri / BRI)</option>
                <option value="QRIS / E-Wallet">📱 QRIS / E-Wallet (GoPay / OVO / Dana)</option>
                <option value="Asuransi Swasta">🏢 Asuransi Swasta</option>
                <option value="Kartu Kredit / Debit">💳 Kartu Kredit / Debit</option>
              </select>
              {metodePembayaran === 'BPJS Kesehatan' && (
                <p className="text-[10px] text-emerald-600 font-bold bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
                  🛡️ BPJS Terdeteksi: Klaim akan diproses otomatis ke sistem e-Klaim JKN.
                </p>
              )}
            </div>

            {/* Billing breakdown */}
            <div className="space-y-3 pt-2">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rincian Pembayaran</h5>
              
              <div className="space-y-2 text-sm bg-slate-50/50 p-4 rounded-xl border border-slate-100 font-mono">
                {/* Room charge */}
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Biaya Kamar & Layanan {isRawatInap && `(${lamaInap} Hari)`}</span>
                  <span>Rp {totalTarifKamar.toLocaleString('id-ID')}</span>
                </div>
                {isRawatInap && (
                  <p className="text-[10px] text-slate-400 -mt-1 italic">
                    (Tarif harian: Rp {tarifHarian.toLocaleString('id-ID')})
                  </p>
                )}

                {/* Treatment charge */}
                <div className="flex justify-between text-xs text-slate-600 border-t border-dashed border-slate-200 pt-2 mt-1">
                  <span>Biaya Tindakan / Obat</span>
                  <span>Rp {patient.biaya.toLocaleString('id-ID')}</span>
                </div>

                {/* Total Billing */}
                <div className="flex justify-between font-bold text-slate-900 text-sm border-t border-slate-200 pt-2.5 mt-2">
                  <span className="font-sans">Total Tagihan</span>
                  <span className="text-emerald-600">Rp {totalTagihan.toLocaleString('id-ID')}</span>
                </div>
              </div>

              {/* 1 Month Control Re-check Reminder */}
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-xs text-orange-800 space-y-1">
                <p className="font-bold flex items-center gap-1">
                  📅 JADWAL KONTROL ULANG RUTIN
                </p>
                <p className="leading-relaxed font-medium">
                  Sistem otomatis menjadwalkan kontrol ulang 1 bulan berikutnya setelah tanggal pemulangan hari ini demi pemantauan kondisi medis pasien secara berkala.
                </p>
              </div>
            </div>

            {/* Call to action */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm shadow-md shadow-emerald-500/10 transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <CreditCard size={16} />
                Lunas & Checkout
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
