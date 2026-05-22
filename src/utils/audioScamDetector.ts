/**
 * Audio Scam Detection Engine
 * Analyzes transcribed audio conversations for scam patterns:
 * - Penipuan (fraud)
 * - Phishing
 * - Social Engineering
 * - Manipulasi (manipulation)
 * - Ancaman (threats)
 * - Scam Investasi (investment scam)
 * - Penipuan OTP (OTP fraud)
 * - Impersonasi (impersonation)
 * - Aktivitas mencurigakan lainnya
 */

export interface ScamDetectionResult {
  scamScore: number; // 0-100
  riskLevel: 'AMAN' | 'WASPADA' | 'BERBAHAYA' | 'SANGAT BERBAHAYA';
  riskColor: 'emerald' | 'amber' | 'orange' | 'red';
  categories: ScamCategory[];
  suspiciousSentences: SuspiciousSentence[];
  reasoning: string[];
  recommendations: string[];
  summary: string;
}

export interface ScamCategory {
  name: string;
  icon: string;
  score: number;
  detected: boolean;
  signals: string[];
}

export interface SuspiciousSentence {
  text: string;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
}

// ===== DETECTION RULES =====

const PHISHING_SIGNALS = {
  keywords: [
    'klik link', 'klik tautan', 'buka link', 'buka tautan',
    'verifikasi akun', 'verifikasi data', 'update data',
    'konfirmasi identitas', 'login ulang', 'masuk ulang',
    'akun akan diblokir', 'akun terblokir', 'akun dinonaktifkan',
    'akun bermasalah', 'akun suspend', 'akun dibatasi',
    'form verifikasi', 'halaman verifikasi', 'website resmi',
    'bit.ly', 'tinyurl', 's.id', 'shorturl',
  ],
  patterns: [
    /https?:\/\/[^\s]+/i,
    /klik\s+(di\s+)?sini/i,
    /segera\s+(klik|buka|akses)/i,
    /akun.*(blokir|suspend|nonaktif|batas|masalah)/i,
    /verifikasi.*(data|akun|identitas)/i,
  ],
  weight: 15,
};

const SOCIAL_ENGINEERING_SIGNALS = {
  keywords: [
    'percaya saya', 'percaya sama saya', 'saya jamin',
    'ini rahasia', 'jangan bilang siapa', 'jangan cerita',
    'antara kita saja', 'hanya kamu yang tahu',
    'saya kenal kamu', 'kita sudah lama kenal',
    'ini darurat', 'situasi darurat', 'keadaan darurat',
    'tolong bantu', 'saya butuh bantuan',
    'kalau tidak percaya', 'kalau tidak yakin',
    'coba cek sendiri', 'buktinya',
    'saya teman', 'saya atasan', 'saya bos',
  ],
  patterns: [
    /jangan.*(bilang|cerita|kasih tahu|lapor)/i,
    /rahasia.*(antara|ini|kita)/i,
    /(percaya|yakin).*(saya|aku|gue)/i,
    /darurat.*(tolong|bantu|segera)/i,
  ],
  weight: 12,
};

const MANIPULATION_SIGNALS = {
  keywords: [
    'rugi kalau', 'kesempatan terakhir', 'tidak akan terulang',
    'hanya hari ini', 'promo terbatas', 'slot terbatas',
    'tinggal sedikit', 'hampir habis', 'segera habis',
    'jangan sampai menyesal', 'pasti menyesal', 'kalau tidak sekarang',
    'semua orang sudah', 'yang lain sudah', 'teman kamu sudah',
    'saya kasihan', 'kasihan saya', 'tolong saya',
    'demi keluarga', 'demi anak', 'anak saya sakit',
    'saya sedang susah', 'saya lagi butuh',
  ],
  patterns: [
    /(kesempatan|waktu).*(terbatas|terakhir|habis)/i,
    /(hanya|cuma).*(hari ini|sekarang|kali ini)/i,
    /(rugi|menyesal).*(kalau|jika|tidak)/i,
    /(semua|banyak).*(orang|teman).*(sudah|ikut)/i,
    /jangan.*sampai.*(terlambat|menyesal|rugi)/i,
  ],
  weight: 10,
};

const THREAT_SIGNALS = {
  keywords: [
    'laporkan polisi', 'masuk penjara', 'tuntut hukum',
    'akan saya laporkan', 'kena hukum', 'pasal',
    'tanggung sendiri', 'akibatnya', 'konsekuensi',
    'pidana', 'jeratan hukum', 'proses hukum',
    'denda', 'blacklist', 'masuk daftar hitam',
    'akan saya sebar', 'saya sebarkan', 'data kamu',
    'foto kamu', 'video kamu', 'screenshot',
    'ancam', 'mengancam', 'ancaman',
  ],
  patterns: [
    /(lapor|tuntut|hukum).*(polisi|pengadilan|hukum)/i,
    /(denda|pidana|penjara|pasal)/i,
    /(sebar|viralkan).*(data|foto|video|chat)/i,
    /tanggung.*(sendiri|akibat|konsekuensi)/i,
    /(ancam|mengancam|ancaman)/i,
  ],
  weight: 18,
};

const INVESTMENT_SCAM_SIGNALS = {
  keywords: [
    'investasi', 'profit', 'keuntungan besar', 'pasti untung',
    'return tinggi', 'roi', 'modal kembali',
    'passive income', 'penghasilan pasif', 'cuan',
    'trading', 'forex', 'crypto', 'bitcoin', 'saham',
    'member vip', 'member eksklusif', 'grup vip',
    'dijamin profit', 'tanpa risiko', 'risk free',
    'auto profit', 'auto cuan', 'pasti cuan',
    'komisi', 'referral', 'downline', 'upline',
    'modal kecil untung besar', 'hasil fantastis',
    'withdraw kapan saja', 'cairkan kapan saja',
  ],
  patterns: [
    /(pasti|dijamin|garansi).*(untung|profit|cuan|return)/i,
    /(tanpa|bebas|no).*(risiko|rugi|loss)/i,
    /modal.*(kecil|sedikit).*(untung|profit|cuan)/i,
    /(passive|pasif).*(income|penghasilan)/i,
    /(auto|otomatis).*(profit|cuan|untung)/i,
    /komisi.*(besar|tinggi|fantastis)/i,
  ],
  weight: 14,
};

const OTP_FRAUD_SIGNALS = {
  keywords: [
    'otp', 'kode otp', 'one time password',
    'kode verifikasi', 'kode keamanan', 'security code',
    'pin', 'kode pin', 'password',
    'nomor kartu', 'cvv', 'cvc', 'expired card',
    'kode rahasia', 'token', 'kode unik',
    'kirim kode', 'share kode', 'berikan kode',
    'salah kirim', 'salah transfer', 'salah otp',
    'minta tolong kirim', 'tolong kirim balik',
    'sms masuk', 'notifikasi masuk',
  ],
  patterns: [
    /(kirim|share|berikan|kasih).*(otp|kode|pin|password)/i,
    /(otp|kode verifikasi|pin).*(kirim|kasih|share)/i,
    /salah.*(kirim|transfer|otp|kode)/i,
    /(nomor|no).*(kartu|rekening|cvv)/i,
    /kode.*(rahasia|keamanan|verifikasi|unik)/i,
  ],
  weight: 20,
};

const IMPERSONATION_SIGNALS = {
  keywords: [
    'ini saya', 'ini aku', 'ini gue',
    'nomor baru', 'hp baru', 'ganti nomor',
    'tebak siapa', 'masih ingat saya',
    'dari bank', 'dari pihak', 'dari kantor',
    'customer service', 'cs resmi', 'admin resmi',
    'petugas', 'pegawai', 'karyawan',
    'kami dari', 'saya dari', 'pihak berwenang',
    'kepolisian', 'kejaksaan', 'pengadilan',
    'bea cukai', 'pajak', 'ojk',
    'nama saya', 'saya adalah',
  ],
  patterns: [
    /(saya|aku|ini).*(dari|petugas|pegawai|karyawan)/i,
    /(bank|cs|customer service|admin).*(resmi|official)/i,
    /(ganti|baru).*(nomor|hp|telepon)/i,
    /(kepolisian|kejaksaan|pengadilan|bea cukai|pajak)/i,
    /kami.*(dari|pihak|petugas)/i,
  ],
  weight: 13,
};

const URGENCY_SIGNALS = {
  keywords: [
    'segera', 'sekarang juga', 'cepat', 'buru-buru',
    'tidak bisa ditunda', 'harus sekarang', 'deadline',
    'waktu habis', 'waktu terbatas', 'jam terakhir',
    'detik terakhir', 'menit terakhir',
    'sebelum terlambat', 'jangan terlambat',
    'hari ini saja', 'sekarang atau tidak sama sekali',
    'ajakan mendesak', 'permintaan mendesak', 'sangat mendesak',
    'jangan tutup teleponnya', 'tetap di telepon',
    'jangan sampai hangus', 'hadiah hangus',
  ],
  patterns: [
    /(segera|cepat|buru).*(kirim|transfer|bayar|lakukan)/i,
    /(sekarang|hari ini).*(juga|saja)/i,
    /waktu.*(habis|terbatas|tinggal)/i,
    /(harus|wajib).*(sekarang|segera|cepat)/i,
  ],
  weight: 8,
};

const FINANCIAL_REQUEST_SIGNALS = {
  keywords: [
    'transfer', 'kirim uang', 'pinjam uang',
    'bayar dulu', 'biaya admin', 'biaya aktivasi',
    'biaya pendaftaran', 'biaya proses', 'biaya pengiriman',
    'rekening', 'nomor rekening', 'atas nama',
    'ewallet', 'gopay', 'ovo', 'dana', 'shopeepay',
    'top up', 'isi saldo', 'beli pulsa',
    'kirim pulsa', 'transfer pulsa',
    'bayar tagihan', 'hutang', 'pinjaman',
  ],
  patterns: [
    /(transfer|kirim).*(uang|dana|saldo|pulsa)/i,
    /biaya.*(admin|aktivasi|pendaftaran|proses|kirim)/i,
    /(rekening|rek|norek).*(nomor|atas nama)/i,
    /(pinjam|hutang).*(uang|dana|saldo)/i,
    /bayar.*(dulu|dahulu|segera)/i,
  ],
  weight: 16,
};

const ALL_CATEGORIES = [
  { name: 'Phishing', icon: 'phishing', signals: PHISHING_SIGNALS },
  { name: 'Social Engineering', icon: 'engineering', signals: SOCIAL_ENGINEERING_SIGNALS },
  { name: 'Manipulasi', icon: 'psychology_alt', signals: MANIPULATION_SIGNALS },
  { name: 'Ancaman', icon: 'gavel', signals: THREAT_SIGNALS },
  { name: 'Scam Investasi', icon: 'trending_up', signals: INVESTMENT_SCAM_SIGNALS },
  { name: 'Penipuan OTP', icon: 'sms_failed', signals: OTP_FRAUD_SIGNALS },
  { name: 'Impersonasi', icon: 'person_alert', signals: IMPERSONATION_SIGNALS },
  { name: 'Urgensi Palsu', icon: 'timer', signals: URGENCY_SIGNALS },
  { name: 'Permintaan Finansial', icon: 'payments', signals: FINANCIAL_REQUEST_SIGNALS },
];

// ===== SENTENCE ANALYZER =====

function splitIntoSentences(text: string): string[] {
  // Split on sentence-ending punctuation or newlines
  return text
    .split(/[.!?\n]+/)
    .map(s => s.trim())
    .filter(s => s.length > 5);
}

function analyzeSentence(
  sentence: string,
  category: typeof ALL_CATEGORIES[0]
): { matched: boolean; reason: string; severity: SuspiciousSentence['severity'] } {
  const lower = sentence.toLowerCase();
  let matchCount = 0;
  const matchedKeywords: string[] = [];

  // Check keywords
  for (const kw of category.signals.keywords) {
    if (lower.includes(kw)) {
      matchCount++;
      matchedKeywords.push(kw);
    }
  }

  // Check patterns
  for (const pattern of category.signals.patterns) {
    if (pattern.test(lower)) {
      matchCount++;
    }
  }

  if (matchCount === 0) return { matched: false, reason: '', severity: 'low' };

  const severity: SuspiciousSentence['severity'] =
    matchCount >= 3 ? 'critical' :
    matchCount >= 2 ? 'high' :
    category.signals.weight >= 15 ? 'high' : 'medium';

  const reason = `Terdeteksi pola ${category.name}: mengandung kata kunci "${matchedKeywords.slice(0, 3).join('", "')}"${matchCount > 3 ? ` dan ${matchCount - 3} indikator lainnya` : ''}`;

  return { matched: true, reason, severity };
}

// ===== AI EVALUATOR (NEW) =====

async function aiAnalyzeTranscript(transcript: string, apiKey: string): Promise<{ score: number, reasoning: string[], sentences: SuspiciousSentence[] }> {
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `Anda adalah pakar Forensik Digital dan Psikologi Penipuan. 
            Tugas Anda adalah menganalisis transkrip percakapan suara untuk mendeteksi indikasi PENIPUAN (SCAM/PHISHING).
            
            KRITERIA ANALISIS KETAT:
            1. MANIPULASI PSIKOLOGIS: Apakah ada upaya membangun kepercayaan palsu, mengintimidasi, atau memanfaatkan emosi (kasihan/takut)?
            2. URGENSI (AJAKAN MENDESAK): Apakah ada tekanan waktu yang tidak wajar? (misal: "harus sekarang", "sebelum diblokir").
            3. PERMINTAAN DATA SENSITIF: Apakah ada permintaan OTP, PIN, Password, data KTP, atau informasi bank?
            4. PERMINTAAN FINANSIAL: Apakah ada instruksi transfer uang, biaya admin, atau iming-iming investasi/hadiah.

            OUTPUT WAJIB FORMAT JSON:
            {
              "scam_score": number (0-100),
              "reasoning": string[],
              "suspicious_sentences": [
                { "text": string, "reason": string, "severity": "low" | "medium" | "high" | "critical", "category": string }
              ],
              "summary": string
            }
            
            Jika terdeteksi unsur manipulasi atau permintaan data, berikan skor di atas 80.`
          },
          {
            role: 'user',
            content: `Analisislah transkrip berikut ini: "${transcript}"`
          }
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      })
    });

    if (response.ok) {
      const data = await response.json();
      const result = JSON.parse(data.choices[0].message.content);
      return {
        score: result.scam_score || 0,
        reasoning: result.reasoning || [],
        sentences: result.suspicious_sentences || []
      };
    }
  } catch (err) {
    console.error("AI Evaluation failed:", err);
  }
  return { score: 0, reasoning: [], sentences: [] };
}

// ===== MAIN DETECTION FUNCTION =====

export async function detectAudioScam(transcript: string, apiKey?: string): Promise<ScamDetectionResult> {
  const normalizedText = transcript.toLowerCase().trim();
  const sentences = splitIntoSentences(transcript);

  let totalScore = 0;
  const categories: ScamCategory[] = [];
  const suspiciousSentences: SuspiciousSentence[] = [];
  const reasoning: string[] = [];
  const detectedCategoryNames: string[] = [];

  // 1. HEURISTIC ANALYSIS (Baseline)
  for (const cat of ALL_CATEGORIES) {
    let categoryScore = 0;
    const signals: string[] = [];
    let keywordHits = 0;
    let patternHits = 0;

    for (const kw of cat.signals.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const separators = '[\\s,.\'"!?]';
      const kwRegex = new RegExp(`(^|${separators})${escaped}($|${separators})`, 'i');
      if (kwRegex.test(normalizedText)) {
        keywordHits++;
        categoryScore += 4; // Increased weight
        signals.push(kw);
      }
    }

    for (const pattern of cat.signals.patterns) {
      if (pattern.test(normalizedText)) {
        patternHits++;
        categoryScore += 6; // Increased weight
      }
    }

    const meetsMinium = patternHits >= 1 || keywordHits >= 1;
    const weightedScore = meetsMinium ? Math.min(categoryScore, cat.signals.weight * 2) : 0;
    const detected = meetsMinium && categoryScore > 0;

    if (detected) {
      totalScore += (weightedScore * 1.5); // Sensitivity boost for voice-based manipulation
      detectedCategoryNames.push(cat.name);
      reasoning.push(
        `${cat.name}: Terdeteksi ${signals.length} indikator linguistik (bobot: ${weightedScore})`
      );
    }

    categories.push({
      name: cat.name,
      icon: cat.icon,
      score: detected ? Math.min(Math.round((categoryScore / (cat.signals.weight * 2)) * 100), 100) : 0,
      detected,
      signals: signals.slice(0, 5),
    });

    if (detected) {
      for (const sentence of sentences) {
        const result = analyzeSentence(sentence, cat);
        if (result.matched) {
          if (!suspiciousSentences.some(s => s.text === sentence && s.category === cat.name)) {
            suspiciousSentences.push({
              text: sentence,
              reason: result.reason,
              severity: result.severity,
              category: cat.name,
            });
          }
        }
      }
    }
  }

  // 2. AI EVALUATION LAYER (Dynamic)
  let aiSummary = "";
  if (apiKey && transcript.length > 15) {
    const aiResult = await aiAnalyzeTranscript(transcript, apiKey);
    if (aiResult.score > 0) {
      // AI Score provides a floor for the total score if high
      if (aiResult.score > totalScore) {
        totalScore = aiResult.score;
      }
      
      aiResult.reasoning.forEach(r => reasoning.push(`AI Analysis: ${r}`));
      
      // Merge suspicious sentences from AI
      aiResult.sentences.forEach(as => {
        if (!suspiciousSentences.some(s => s.text === as.text)) {
          suspiciousSentences.push(as);
        }
      });
      
      aiSummary = "Hasil evaluasi didukung oleh analisis AI mendalam terhadap konteks dan niat percakapan.";
    }
  }

  // Normalize score to 0-100
  const scamScore = Math.min(Math.round(totalScore), 100);

  // Determine risk level
  let riskLevel: ScamDetectionResult['riskLevel'];
  let riskColor: ScamDetectionResult['riskColor'];

  if (scamScore >= 80) {
    riskLevel = 'SANGAT BERBAHAYA';
    riskColor = 'red';
  } else if (scamScore >= 55) {
    riskLevel = 'BERBAHAYA';
    riskColor = 'orange';
  } else if (scamScore >= 30) {
    riskLevel = 'WASPADA';
    riskColor = 'amber';
  } else {
    riskLevel = 'AMAN';
    riskColor = 'emerald';
  }

  // Generate recommendations
  const recommendations: string[] = [];
  if (scamScore >= 55) {
    recommendations.push('🚫 JANGAN memberikan data pribadi, OTP, PIN, atau password');
    recommendations.push('📞 Segera akhiri percakapan dan blokir nomor penelepon');
    recommendations.push('🏛️ Verifikasi identitas penelepon melalui channel resmi instansi terkait');
    if (scamScore >= 80) {
      recommendations.push('📱 Jika sudah memberikan data, segera ubah password dan hubungi bank Anda');
    }
  } else if (scamScore >= 30) {
    recommendations.push('👀 Tetap waspada, ada beberapa elemen mencurigakan terdeteksi');
    recommendations.push('🔎 Periksa kembali klaim yang dibuat dalam percakapan');
    recommendations.push('💡 Jangan terburu-buru mengambil keputusan finansial');
  } else {
    recommendations.push('✅ Percakapan terlihat normal dan tidak terdeteksi pola penipuan');
    recommendations.push('💡 Tetap waspada terhadap permintaan data sensitif di masa mendatang');
  }

  // Generate summary
  const detectedCount = categories.filter(c => c.detected).length;
  let summary: string;
  if (scamScore >= 80) {
    summary = `KRITIS: Sistem mendeteksi ${detectedCount} ancaman aktif. Percakapan ini memiliki karakteristik kuat penipuan terstruktur yang dirancang untuk manipulasi data/finansial. ${aiSummary}`;
  } else if (scamScore >= 55) {
    summary = `PERINGATAN: Teridentifikasi pola manipulasi dalam percakapan. Beberapa elemen menunjukkan teknik social engineering yang umum digunakan penipu. ${aiSummary}`;
  } else if (scamScore >= 30) {
    summary = `WASPADA: Percakapan memiliki beberapa elemen yang tidak wajar. Disarankan untuk memverifikasi informasi lebih lanjut. ${aiSummary}`;
  } else {
    summary = `AMAN: Tidak ditemukan pola penipuan yang signifikan. Konten terlihat normal.`;
  }

  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  suspiciousSentences.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return {
    scamScore,
    riskLevel,
    riskColor,
    categories,
    suspiciousSentences: suspiciousSentences.slice(0, 10),
    reasoning,
    recommendations,
    summary,
  };
}
