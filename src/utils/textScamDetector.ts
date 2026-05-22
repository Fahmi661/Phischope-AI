/**
 * Fraud Detection System Based on Communication Pattern (Chat/SMS)
 * Based on user-defined scoring and signal logic.
 */

export interface TextScamResult {
  score: number;
  label: 'HIGH RISK (Likely Scam)' | 'MEDIUM RISK (Suspicious)' | 'LOW RISK (Likely Safe)';
  detected_signals: string[];
  explanation: string;
  ai_analysis?: string;
  ai_score?: number;
}

const SIGNALS = {
  URGENCY: {
    keywords: ["segera", "sekarang", "cepat", "darurat", "terakhir", "hari ini", "jangan sampai terlambat"],
    score: 3,
    label: "Urgent/Darurat"
  },
  AUTHORITY: {
    keywords: ["kami dari", "pihak resmi", "admin", "customer service", "cs", "bank", "shopee", "tokopedia", "ovo", "dana"],
    score: 4,
    label: "Otoritas Palsu"
  },
  DATA_REQUEST: {
    keywords: ["otp", "pin", "password", "kode verifikasi", "kode otp", "data pribadi", "ktp"],
    score: 5,
    label: "Permintaan Data Sensitif"
  },
  LINK: {
    patterns: [/bit\.ly/i, /tinyurl/i, /s\.id/i, /t\.me/i], // Only flag shorteners/anomalous links as slightly suspicious
    score: 2,
    label: "Tautan Pendek/Tidak Dikenal"
  },
  REWARD: {
    keywords: ["hadiah", "menang", "bonus", "gratis", "undian"],
    score: 3,
    label: "Hadiah/Iming-iming"
  },
  EMOTIONAL: {
    keywords: ["tolong", "bantu", "butuh bantuan", "darurat", "kasihan", "mendesak"],
    score: 2,
    label: "Manipulasi Emosi"
  },
  FINANCIAL: {
    keywords: ["transfer", "kirim uang", "bayar", "top up", "rekening"],
    score: 5,
    label: "Transaksi Finansial"
  },
  IDENTITY_MANIPULATION: {
    keywords: ["ini saya", "nomor baru", "tebak siapa", "aku teman kamu"],
    score: 3,
    label: "Manipulasi Identitas"
  },
  BAD_GRAMMAR: {
    keywords: ["sdg", "trblokir", "skrg", "mhn", "hub", "info"],
    score: 1,
    label: "Bahasa Tidak Baku/Typo"
  }
};

export const analyzeBuzzerPattern = (text: string) => {
    const indicators = {
        hasLink: /(https?:\/\/[^\s]+)/g.test(text),
        urgentWords: /segera|klik|hadiah|promo|menang|terbatas/i.test(text),
        capsRatio: (text.match(/[A-Z]/g) || []).length / (text.length || 1),
        emojiCount: (text.match(/[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E6}-\u{1F1FF}]/gu) || []).length
    };

    let score = 0;
    const signals = [];
    
    if (indicators.hasLink && indicators.urgentWords) { score += 20; signals.push("Link + Urgency"); }
    // Removed standalone Link Detected score to prevent flagging official notifications as scams
    if (indicators.urgentWords) { score += 30; signals.push("Urgent Keywords"); }
    if (indicators.capsRatio > 0.4) { score += 15; signals.push("Excessive Caps"); }
    if (indicators.emojiCount > 5) { score += 15; signals.push("Emoji Spam"); }

    return {
        isBuzzer: score >= 70,
        score,
        signals
    };
};

export const detectTextScam = (text: string): TextScamResult => {
  const normalizedText = text.toLowerCase().trim();
  let totalScore = 0;
  const detectedSignals: string[] = [];
  const triggeredKeys: Set<string> = new Set();

  // 1. Buzzer Analysis (New Layer)
  const buzzer = analyzeBuzzerPattern(text);
  if (buzzer.score > 0) {
    totalScore += Math.floor(buzzer.score / 5); // Normalized contribution
    buzzer.signals.forEach(s => detectedSignals.push(`Pattern: ${s}`));
  }

  // 2. Signal Detection
  Object.entries(SIGNALS).forEach(([key, config]) => {
    let triggered = false;

    if ('keywords' in config) {
      if (config.keywords.some(kw => normalizedText.includes(kw))) {
        triggered = true;
      }
    } else if ('patterns' in config) {
      if (config.patterns.some(pattern => pattern.test(normalizedText))) {
        triggered = true;
      }
    }

    if (triggered) {
      totalScore += config.score;
      detectedSignals.push(config.label);
      triggeredKeys.add(key);
    }
  });

  // 3. Rule-Based Boosting & Exponential Penalties
  if (triggeredKeys.has('AUTHORITY') && triggeredKeys.has('DATA_REQUEST')) {
    totalScore += 25; // Massive jump
    detectedSignals.push("PENALTY: Otoritas + Permintaan Data");
  }
  if (triggeredKeys.has('LINK') && triggeredKeys.has('URGENCY')) {
    totalScore += 15;
    detectedSignals.push("PENALTY: Link + Urgensi");
  }
  if (triggeredKeys.has('REWARD') && triggeredKeys.has('FINANCIAL')) {
    totalScore += 20;
    detectedSignals.push("PENALTY: Hadiah + Finansial");
  }
  if (buzzer.isBuzzer) {
    totalScore += 10;
    detectedSignals.push("PENALTY: High Intensity Buzzer Pattern");
  }

  // 4. Classification & Normalization
  let label: TextScamResult['label'];
  let explanation = "";
  
  // Normalize score to 0-100 (where 100 is most dangerous RISK)
  // Max potential score from signals is roughly 40-50, we scale it
  const riskScore = Math.min(100, totalScore * 4);
  const safetyScore = 100 - riskScore;

  if (safetyScore <= 25) {
    label = "HIGH RISK (Likely Scam)";
    explanation = "Pesan ini menampilkan pola manipulasi tingkat tinggi (Buzzer/Scam) yang sangat identik dengan penipuan digital. Jangan berikan informasi apapun.";
  } else if (safetyScore <= 55) {
    label = "MEDIUM RISK (Suspicious)";
    explanation = "Pesan mengandung beberapa indikator mencurigakan atau pola promosi agresif. Tetap waspada.";
  } else {
    label = "LOW RISK (Likely Safe)";
    explanation = "Pesan terlihat normal, namun tetap berhati-hati jika ada permintaan yang janggal di kemudian hari.";
  }

  return {
    score: safetyScore, // Return safety score
    label,
    detected_signals: detectedSignals,
    explanation
  };
}
;

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_TRANSCRIBE_BACKEND || 'http://localhost:8000';

export const detectTextScamWithDataset = async (text: string): Promise<TextScamResult> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(`${BACKEND_URL}/analyze-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (res.ok) {
      const data = await res.json();
      
      const localDetection = detectTextScam(text);
      const categories = Object.keys(data.matched_categories || {});
      const signals = [
        ...localDetection.detected_signals,
        ...(categories.map(c => `Dataset: ${c}`)),
        ...(data.matched_patterns?.map((p: string) => `Pola Berbahaya: "${p}"`) || [])
      ];

      if (data.ai_risk_score > 50) {
        signals.push(`AI: Skor Risiko ${data.ai_risk_score}%`);
      }

      let finalLabel = localDetection.label;
      let finalExplanation = data.ai_analysis || localDetection.explanation;

      // AI OVERRIDE: If AI says it's safe (low risk score), trust it over local heuristic
      if (data.ai_risk_score && data.ai_risk_score < 30) {
        finalLabel = 'LOW RISK (Likely Safe)';
        finalExplanation = data.ai_analysis || "Pesan ini dianalisis aman oleh sistem AI kami.";
      } else {
        // Otherwise, use the standard merging logic
        if (data.risk_level === 'high' || (data.ai_risk_score && data.ai_risk_score >= 80)) {
          finalLabel = 'HIGH RISK (Likely Scam)';
        } else if ((data.risk_level === 'medium' || (data.ai_risk_score && data.ai_risk_score >= 40)) && finalLabel !== 'HIGH RISK (Likely Scam)') {
          finalLabel = 'MEDIUM RISK (Suspicious)';
        }
      }

      const finalScore = (data.ai_risk_score !== undefined) 
        ? (100 - Math.round(data.ai_risk_score)) 
        : localDetection.score;

      return {
        score: finalScore,
        label: finalLabel,
        detected_signals: Array.from(new Set(signals)).slice(0, 6),
        explanation: finalExplanation,
        ai_analysis: data.ai_analysis,
        ai_score: data.ai_risk_score
      };
    }
  } catch {
    // Backend offline — falling back to local heuristic
  }
  
  return detectTextScam(text);
};
