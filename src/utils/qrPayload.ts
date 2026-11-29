import { Pasien } from '../types';

export interface PatientQrData {
  app: string;
  type: string;
  id: number;
  nik: string;
  nama: string;
  dob?: string;
  goldar?: string;
  penjamin?: string;
  phone?: string;
  created: string;
}

/**
 * Encodes patient data into a structured string for QR code generation.
 */
export function generatePatientQrPayload(patient: Pasien): string {
  const payload: PatientQrData = {
    app: 'KLINIK_RAHAYU',
    type: 'PATIENT_ID',
    id: patient.id,
    nik: patient.nik,
    nama: patient.nama,
    dob: patient.tanggalLahir || '',
    goldar: patient.golonganDarah || '',
    penjamin: patient.jenisPenjamin || 'Umum / Mandiri',
    phone: patient.noTelepon || '',
    created: patient.waktuMasuk || new Date().toISOString(),
  };

  return JSON.stringify(payload);
}

/**
 * Robustly parses a scanned QR code text into patient identifying information.
 * Supports:
 * - JSON payload from Klinik Rahayu
 * - URI format: KLINIK_RAHAYU:PATIENT:<nik>
 * - Plain 16-digit NIK
 * - RM number format: RM-...
 */
export function parsePatientQrPayload(
  scannedText: string
): { nik?: string; id?: number; nama?: string; raw: string } | null {
  if (!scannedText || typeof scannedText !== 'string') return null;

  const trimmed = scannedText.trim();

  // 1. Try parsing JSON
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const data = JSON.parse(trimmed);
      if (data && (data.nik || data.id)) {
        return {
          nik: data.nik ? String(data.nik).trim() : undefined,
          id: data.id ? Number(data.id) : undefined,
          nama: data.nama ? String(data.nama).trim() : undefined,
          raw: trimmed,
        };
      }
    } catch {
      // not JSON, proceed to other formats
    }
  }

  // 2. URI / formatted string e.g. KLINIK_RAHAYU:PATIENT:320101...
  if (trimmed.toUpperCase().startsWith('KLINIK_RAHAYU:')) {
    const parts = trimmed.split(':');
    const lastPart = parts[parts.length - 1];
    if (/^\d{16}$/.test(lastPart)) {
      return { nik: lastPart, raw: trimmed };
    }
  }

  // 3. Plain 16-digit NIK
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length === 16) {
    return { nik: digitsOnly, raw: trimmed };
  }

  // 4. Return trimmed string as raw lookup
  return { raw: trimmed };
}
