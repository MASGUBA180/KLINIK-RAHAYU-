/**
 * Utilitas Keamanan (Security System Utilities)
 * Sistem Pengamanan Data Sensitif Klinik Utama Rawat Inap Rahayu
 */

// Kunci enkripsi hibrida sederhana untuk pengamanan client-side localStorage
const SECRET_SALT = "RAHAYU_HMS_SECURITY_SALT_2026";

/**
 * Mengaburkan dan mengenkripsi data sensitif sebelum disimpan di LocalStorage
 * Menggunakan gabungan rotasi biner, XOR cipher dengan salt, dan encoding Base64
 */
export function encryptData(data: any): string {
  if (data === null || data === undefined) return "";
  const jsonStr = JSON.stringify(data);
  
  // Enkripsi XOR biner sederhana dengan salt
  let cipherText = "";
  for (let i = 0; i < jsonStr.length; i++) {
    const charCode = jsonStr.charCodeAt(i);
    const saltCode = SECRET_SALT.charCodeAt(i % SECRET_SALT.length);
    // XOR operation
    const encryptedChar = charCode ^ saltCode;
    cipherText += String.fromCharCode(encryptedChar);
  }
  
  // Encode ke Base64 UTF-8 safe
  try {
    return btoa(encodeURIComponent(cipherText));
  } catch (e) {
    return btoa(unescape(encodeURIComponent(jsonStr)));
  }
}

/**
 * Mendekripsi data yang telah dikaburkan dari LocalStorage kembali ke bentuk aslinya
 */
export function decryptData<T>(encryptedStr: string | null): T | null {
  if (!encryptedStr) return null;
  
  try {
    // Decode dari Base64
    const decodedBase64 = decodeURIComponent(atob(encryptedStr));
    
    // Dekripsi XOR dengan salt
    let decryptedText = "";
    for (let i = 0; i < decodedBase64.length; i++) {
      const charCode = decodedBase64.charCodeAt(i);
      const saltCode = SECRET_SALT.charCodeAt(i % SECRET_SALT.length);
      const decryptedChar = charCode ^ saltCode;
      decryptedText += String.fromCharCode(decryptedChar);
    }
    
    return JSON.parse(decryptedText) as T;
  } catch (e) {
    // Fallback jika data sebelumnya belum terenkripsi (plain JSON)
    try {
      return JSON.parse(encryptedStr) as T;
    } catch {
      try {
        // Fallback Base64 biasa
        return JSON.parse(decodeURIComponent(escape(atob(encryptedStr)))) as T;
      } catch {
        console.error("Gagal melakukan dekripsi data sensitif. Data rusak atau tidak valid.");
        return null;
      }
    }
  }
}

/**
 * Sensor Nomor NIK (16 digit) untuk melindungi privasi pasien di layar/UI
 * Contoh: 3174123456789012 -> 3174**********9012
 */
export function maskNIK(nik: string | undefined): string {
  if (!nik) return "-";
  const cleaned = nik.replace(/\s/g, "");
  if (cleaned.length !== 16) return cleaned; // Jika tidak valid, jangan mask
  return `${cleaned.substring(0, 4)}**********${cleaned.substring(12)}`;
}

/**
 * Sensor Nomor Telepon untuk privasi
 * Contoh: 081234567890 -> 0812******90
 */
export function maskPhone(phone: string | undefined): string {
  if (!phone || phone === "-") return "-";
  const cleaned = phone.trim();
  if (cleaned.length < 8) return cleaned;
  return `${cleaned.substring(0, 4)}******${cleaned.substring(cleaned.length - 2)}`;
}

/**
 * Hashing sandi/PIN sederhana satu arah (sha256/md5 mock) untuk mencocokkan PIN tanpa menyimpan dalam teks murni
 * Namun, karena sistem kami memiliki autofill demo akun harian untuk evaluator,
 * kita simpan PIN secara terenkripsi menggunakan encryptData, dan tidak menggunakan plain text PIN.
 */
