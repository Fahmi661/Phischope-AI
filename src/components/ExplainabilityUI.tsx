import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { getSecurityConfig, SECURITY_THRESHOLDS } from '../utils/securityThresholds';

export const RiskIndicatorCard = ({ 
  name, 
  riskLevel, 
  confidence, 
  explanation, 
  index = 0
}: { 
  name: string, 
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE', 
  confidence: number, 
  explanation: string,
  index?: number
}) => {
  const isDanger = riskLevel === 'HIGH';
  
  const baseClass = isDanger 
    ? "bg-red-50/50 border-red-100 text-red-700"
    : "bg-white dark:bg-white/5 dark:backdrop-blur-xl border-slate-100 dark:border-white/10 text-slate-700 dark:text-slate-300";

  const badgeClass = isDanger
    ? "bg-red-100 text-red-800"
    : riskLevel === 'MEDIUM' 
      ? "bg-amber-100 text-amber-800"
      : "bg-emerald-100 text-emerald-800";

  const icon = isDanger ? 'dangerous' : riskLevel === 'MEDIUM' ? 'warning' : 'verified_user';

  return (
    <div 
      className={`rounded-2xl p-5 shadow-sm border hover:-translate-y-1 hover:shadow-md transition-all duration-300 flex flex-col gap-1.5 relative overflow-hidden group animate-in fade-in slide-in-from-bottom-4 ${baseClass}`}
      style={{ animationFillMode: 'both', animationDelay: `${150 + (index * 150)}ms`, animationDuration: '500ms' }}
    >
      <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-current opacity-[0.03] rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
      <div className="flex justify-between items-start z-10 gap-3">
        <div className="flex items-center gap-2">
          <span className={`material-symbols-outlined text-lg ${isDanger ? 'animate-pulse' : ''}`}>{icon}</span>
          <h4 className="text-sm font-bold uppercase tracking-tight leading-snug break-words">{name}</h4>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${badgeClass}`}>
            {riskLevel} RISK
          </span>
          <span className="text-[10px] font-bold opacity-70">{confidence}% Match</span>
        </div>
      </div>
      <p className="text-xs font-medium opacity-90 leading-relaxed mt-1 z-10">
        {explanation}
      </p>
    </div>
  );
};

export const AIReasoningBox = ({ title, verdict, reasons, type = 'danger' }: { title: string, verdict: string, reasons: string[], type?: 'safe' | 'warning' | 'danger' }) => {
  const styles = {
    danger: { border: 'border-red-500/30', bg: 'bg-red-500/5', icon: 'psychology_alt', text: 'text-red-500' },
    warning: { border: 'border-amber-500/30', bg: 'bg-amber-500/5', icon: 'psychology', text: 'text-amber-500' },
    safe: { border: 'border-emerald-500/30', bg: 'bg-emerald-500/5', icon: 'verified', text: 'text-emerald-500' }
  };

  const s = styles[type];

  return (
    <div className={`rounded-2xl border ${s.border} ${s.bg} p-5 relative overflow-hidden backdrop-blur-xl dark:bg-white/5 dark:border-white/10`}>
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <span className="material-symbols-outlined text-8xl">{s.icon}</span>
      </div>
      <div className="relative z-10">
        <h4 className={`text-[11px] font-black uppercase tracking-[0.2em] ${s.text} mb-4 flex items-center gap-2`}>
          <span className="material-symbols-outlined text-base animate-pulse">memory</span>
          {title}
        </h4>
        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 leading-relaxed">
          {verdict}
        </p>
        <ul className="space-y-3">
          {reasons.map((reason, i) => (
            <li key={i} className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-start gap-2 bg-white/40 dark:bg-white/5 p-2.5 rounded-lg border border-white/20 dark:border-white/10">
              <span className={`${s.text} shrink-0 mt-0.5`}><span className="material-symbols-outlined text-sm">arrow_right</span></span>
              <span className="leading-relaxed">{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

interface RadarDataPoint {
  subject: string;
  A: number;
  fullMark: number;
}

export const InteractiveRadarChart = ({ data, color = "#1E5EF3" }: { data: RadarDataPoint[], color?: string }) => {
  return (
    <div className="w-full h-[250px] bg-slate-50 dark:bg-white/5 dark:backdrop-blur-xl rounded-2xl p-4 border border-slate-200 dark:border-white/10">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="55%" margin={{ top: 10, right: 40, bottom: 10, left: 40 }} data={data}>
          <PolarGrid strokeOpacity={0.2} />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#888888', fontSize: 10, fontWeight: 'bold' }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar name="Scam Probability" dataKey="A" stroke={color} fill={color} fillOpacity={0.4} />
          <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

interface BarDataPoint {
  name: string;
  score: number;
}

export const BarScoreChart = ({ data, color = "#ef4444" }: { data: BarDataPoint[], color?: string }) => {
  return (
    <div className="w-full h-[200px] bg-slate-50 dark:bg-white/5 dark:backdrop-blur-xl rounded-2xl p-4 border border-slate-200 dark:border-white/10 mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
          <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#888' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#888' }} axisLine={false} tickLine={false} domain={[0, 100]} />
          <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }} />
          <Bar dataKey="score" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const HighlightedText = ({ text, highlights }: { text: string, highlights: { keyword: string, colorClass: string, tooltip: string }[] }) => {
  if (!text) return null;
  if (!highlights || highlights.length === 0) return <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 italic">"{text}"</p>;

  // A simple regex approach to highlight keywords
  let html = text;
  highlights.forEach(h => {
    // Escape regex chars
    const escaped = h.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    html = html.replace(regex, `<span class="${h.colorClass} px-1 rounded cursor-help transition-colors border-b" title="${h.tooltip}">$1</span>`);
  });

  return (
    <div className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 italic" dangerouslySetInnerHTML={{ __html: `"${html}"` }} />
  );
};

interface Indicator {
  name: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' | 'SAFE';
  confidence: number;
  explanation: string;
}

interface DashboardProps {
  score: number;
  verdictLabel: string;
  verdictDesc: string;
  indicators: Indicator[];
  aiReasoning: { title: string; verdict: string; reasons: string[]; type: 'safe' | 'warning' | 'danger' };
  recommendations: string[];
  radarData?: RadarDataPoint[];
  barData?: BarDataPoint[];
  highlightedElement?: React.ReactNode;
  audioElement?: React.ReactNode;
}

const RISK_FACTOR_TRANSLATIONS: Record<string, string> = {
  'suspicious_tld': 'Ekstensi Domain Mencurigakan',
  'ip_address': 'Alamat IP Langsung',
  'url_length': 'URL Terlalu Panjang',
  'subdomain_count': 'Subdomain Berlapis',
  'special_chars': 'Karakter Khusus Tidak Wajar',
  'phishing_keywords': 'Kata Kunci Phishing',
  'brand_impersonation': 'Peniruan Nama Merek',
  'typosquatting': 'Pelesetan Nama Domain',
  'homoglyphs': 'Manipulasi Huruf (Homoglyph)',
  'suspicious_port': 'Port Non-Standar',
  'at_symbol': 'Simbol "@" dalam URL',
  'url_shortener': 'Penggunaan URL Shortener',
  'redirect_params': 'Parameter Pengalihan (Redirect)',
  'https_check': 'Koneksi Tanpa Enkripsi (HTTP)',
  'encoded_chars': 'Karakter Encoding Berlebih',
  'random_domain': 'Pola Domain Acak (DGA)',
  'suspicious_extension': 'Ekstensi File Berbahaya',
  'brand_subdomain': 'Nama Merek di Subdomain',
  'multi_legit_domain': 'Penyalahgunaan Nama Brand Sah',
  'path_depth': 'Kedalaman Path URL',
  'fake_service_domain': 'Domain Layanan Palsu'
};

export const TabbedResultDashboard = ({
  score,
  verdictDesc,
  indicators,
  aiReasoning,
  // These props are defined in DashboardProps but unused here:
  // recommendations, radarData, barData, audioElement, verdictLabel
  highlightedElement,
}: DashboardProps) => {
  const navigate = useNavigate();
  const securityConfig = getSecurityConfig(score);
  const securityScore = Math.round(score);
  
  const [animatedScore, setAnimatedScore] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(false);
    const mountTimer = setTimeout(() => setIsMounted(true), 50);

    setAnimatedScore(0);
    let start = 0;
    const duration = 1000;
    const intervalTime = 20;
    const step = (securityScore / (duration / intervalTime));
    
    const counterTimer = setInterval(() => {
      start += step;
      if (start >= securityScore) {
        setAnimatedScore(securityScore);
        clearInterval(counterTimer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, intervalTime);

    return () => {
      clearTimeout(mountTimer);
      clearInterval(counterTimer);
    };
  }, [securityScore]);

  const isDanger = securityScore <= 50;
  const isWarning = securityScore > 50 && securityScore <= 75;
  
  const mainColor = securityConfig.color;
  const badgeClass = securityScore <= 25 ? 'bg-[#c60000]' : (securityScore <= 50 ? 'bg-red-500' : (securityScore <= 75 ? 'bg-amber-500' : 'bg-emerald-500'));
  
  const translateFactor = (text: string) => {
    const lower = text.toLowerCase();
    
    // Exact matches
    const translations: Record<string, string> = {
      'suspicious_tld': 'Ekstensi Domain Mencurigakan',
      'ip_address': 'Alamat IP Langsung',
      'url_length': 'URL Terlalu Panjang',
      'subdomain_count': 'Subdomain Berlapis',
      'special_chars': 'Karakter Khusus Tidak Wajar',
      'phishing_keywords': 'Kata Kunci Phishing',
      'brand_impersonation': 'Peniruan Nama Merek',
      'typosquatting': 'Pelesetan Nama Domain',
      'homoglyphs': 'Manipulasi Huruf (Homoglyph)',
      'suspicious_port': 'Port Non-Standar',
      'at_symbol': 'Simbol "@" dalam URL',
      'url_shortener': 'Penggunaan URL Shortener',
      'redirect_params': 'Parameter Pengalihan (Redirect)',
      'https_check': 'Koneksi Tanpa Enkripsi (HTTP)',
      'encoded_chars': 'Karakter Encoding Berlebih',
      'random_domain': 'Pola Domain Acak (DGA)',
      'suspicious_extension': 'Ekstensi File Berbahaya',
      'brand_subdomain': 'Nama Merek di Subdomain',
      'multi_legit_domain': 'Penyalahgunaan Nama Brand Sah',
      'path_depth': 'Kedalaman Path URL',
      'fake_service_domain': 'Domain Layanan Palsu'
    };

    if (translations[lower]) return translations[lower];

    // Pattern matches for dynamic flags
    if (lower.includes('suspicious_tld_')) {
      const tld = lower.split('suspicious_tld_')[1];
      return `Ekstensi Domain (${tld}) Mencurigakan`;
    }
    if (lower.includes('impersonating_')) {
      const brand = lower.split('impersonating_')[1];
      return `Meniru Identitas ${brand.toUpperCase()}`;
    }
    if (lower.includes('long_url_')) return 'Panjang URL Tidak Wajar';
    if (lower.includes('homoglyph_')) return 'Karakter Homoglyph Terdeteksi';
    if (lower.includes('typosquat_')) return 'Indikasi Pelesetan Domain';
    if (lower.includes('kw_')) return 'Kata Kunci Phishing Terdeteksi';
    if (lower.includes('dga_')) return 'Pola Domain Acak (DGA)';
    if (lower.includes('malware_')) return 'Indikasi File Berbahaya';
    if (lower.includes('brand_in_subdomain_')) return 'Nama Merek di Subdomain';

    return lower.replace(/_/g, ' ');
  };

  const generateForensicExplanation = () => {
    const isLink = aiReasoning?.title?.includes("VirusTotal") || aiReasoning?.title?.includes("URL");
    const isVoice = aiReasoning?.title?.includes("Audio");

    const formatEvidence = (text: string) => {
      const lower = text.toLowerCase();
      if (RISK_FACTOR_TRANSLATIONS[lower]) return RISK_FACTOR_TRANSLATIONS[lower];
      
      if (lower.includes('subdomain depth')) return 'alamat web yang sengaja dibuat berbelit-belit';
      if (lower.includes('kw login') || lower.includes('kw verify') || lower.includes('kw account')) return 'penggunaan kata pancingan seolah-olah halaman login resmi';
      if (lower.includes('impersonating') || lower.includes('legit brand')) return 'meniru nama merek atau perusahaan terkenal';
      if (lower.includes('homoglyph') || lower.includes('typosquat')) return 'manipulasi karakter domain (typosquatting)';
      if (lower.includes('dga entropy')) return 'nama situs yang berupa huruf acak tidak jelas';
      if (lower.includes('brand in subdomain')) return 'meletakkan nama merek di posisi yang salah untuk mengecoh';
      if (lower.includes('payload') || lower.includes('malware')) return 'indikasi kode jahat tersembunyi';
      if (lower.includes('otp') || lower.includes('data')) return 'permintaan informasi rahasia';
      if (lower.includes('urgensi')) return 'gaya bahasa yang menekan dan memaksa Anda buru-buru';
      if (lower.includes('finansial') || lower.includes('hadiah')) return 'iming-iming uang atau hadiah palsu';
      if (lower.includes('otoritas')) return 'menyamar sebagai pihak berwenang atau layanan resmi';
      if (lower.includes('buzzer')) return 'pola pesan spam yang dikirim massal';
      if (isVoice && (lower.includes('sintetis') || lower === 'ai' || lower.includes('voice_ai'))) return 'suara buatan robot/AI';
      if (isVoice && lower.includes('noise')) return 'suara bising latar belakang yang direkayasa';
      return lower.replace(/_/g, ' ');
    };
    
    const evidenceList = indicators.length > 0 
      ? indicators.slice(0, 3).map(i => formatEvidence(i.name)).join(', ') + (indicators.length > 3 ? ', serta beberapa kejanggalan lain' : '')
      : 'semuanya terlihat wajar';

    if (isDanger) {
      if (isLink) {
        return `Kami menemukan bahaya serius pada tautan ini. Sistem mendeteksi taktik penipuan seperti ${evidenceList}. ${aiReasoning?.reasons?.[0] || ''} Penipu sengaja membuat tautan ini mirip dengan aslinya agar Anda terkecoh dan memberikan password atau data pribadi. Jangan klik tautan ini dan segera blokir pengirimnya.`;
      } else if (isVoice) {
        return `Suara ini terindikasi kuat sebagai hasil rekayasa penipuan. Kami menangkap kejanggalan pada ${evidenceList}. ${aiReasoning?.reasons?.[0] || ''} Penipu sering memalsukan suara orang yang Anda kenal atau pihak resmi agar Anda panik. Jangan ikuti instruksi mereka, terutama jika meminta uang atau kode rahasia.`;
      } else {
        return `Pesan ini sangat mencurigakan dan menggunakan trik psikologis untuk menjebak Anda. Ciri utamanya adalah ${evidenceList}. ${aiReasoning?.reasons?.[0] || ''} Penipu biasanya sengaja menciptakan situasi darurat atau menakut-nakuti agar Anda buru-buru menuruti kemauannya tanpa berpikir panjang. Abaikan saja pesan ini.`;
      }
    } else if (isWarning) {
      if (isLink) {
        return `Tautan ini sangat terindikasi sebagai rekayasa phishing. Kami mendeteksi taktik mencurigakan seperti ${evidenceList}. ${aiReasoning?.reasons?.[0] || ''} Pola ini sering digunakan untuk mencuri identitas digital Anda. Segera hindari dan jangan memasukkan data apapun pada halaman tersebut.`;
      }
      return `Ada beberapa hal yang patut diwaspadai dari informasi ini, seperti ${evidenceList}. ${aiReasoning?.reasons?.[0] || ''} Pola-pola seperti ini sering dipakai sebagai langkah awal penipuan. Pastikan Anda melakukan konfirmasi langsung ke pihak resminya sebelum bertindak.`;
    } else {
      return `Berdasarkan pengecekan kami, tidak ditemukan tanda-tanda penipuan atau hal yang membahayakan. Semuanya (${evidenceList}) terlihat normal dan aman. ${aiReasoning?.reasons?.[1] || ''} Walaupun begitu, tetaplah berhati-hati saat beraktivitas di dunia digital.`;
    }
  };

  const detailedExplanation = generateForensicExplanation();
  const displayScore = isMounted ? securityScore : 0;
  const rotation = (displayScore / 100) * 180;

  return (
    <div className="flex flex-col md:flex-row items-stretch gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Main Results Card */}
      <div className="flex-1 bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[2rem] shadow-sm border border-slate-200 dark:border-white/10 p-6 md:p-8 flex flex-col min-h-[350px]">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-slate-700 dark:text-slate-300">receipt_long</span>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Hasil Pemindaian</h3>
          </div>
          <div className={`px-5 py-2 rounded-xl flex items-center gap-2 ${badgeClass} text-white shadow-sm`}>
            <span className="material-symbols-outlined text-base">
              {securityConfig.icon}
            </span>
            <span className="text-sm font-black tracking-widest">{securityConfig.badgeLabel}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col md:flex-row gap-8 flex-1 mt-2">
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex flex-col gap-4">
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-bold border-l-4 border-slate-200 dark:border-white/20 pl-3">
                {verdictDesc}
              </p>
              <p className="text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-justify">
                {detailedExplanation}
              </p>

              {/* Data Forensik (Moved here) */}
              {highlightedElement && (
                <div className="mt-2 p-4 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/10">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                    <span className="material-symbols-outlined text-xs">analytics</span>
                    Data Forensik
                  </h4>
                  {highlightedElement}
                </div>
              )}
            </div>
            <div className="mt-8">
              <button 
                onClick={() => {
                  const isLink = aiReasoning?.title?.includes("VirusTotal") || aiReasoning?.title?.includes("URL");
                  const isVoice = aiReasoning?.title?.includes("Audio");
                  if (isLink) navigate('/edu?articleId=5');
                  else if (isVoice) navigate('/edu?articleId=2');
                  else navigate('/edu?articleId=8');
                }}
                className="bg-black text-white dark:bg-[#1E5EF3] px-5 py-3.5 rounded-xl flex items-center gap-3 w-full sm:w-auto hover:scale-105 transition-transform font-bold text-xs shadow-md"
              >
                <span className="material-symbols-outlined text-lg">menu_book</span>
                Klik di sini untuk mempelajari materi terkait
              </button>
            </div>
          </div>

          <div className="w-full md:w-64 shrink-0">
            <h4 className="text-sm font-black text-slate-900 dark:text-white mb-4">Faktor Risiko</h4>
            <div className="flex flex-col gap-3">
              {indicators.slice(0, 3).map((ind, i) => (
                <div key={i} className="flex items-center gap-3 bg-slate-200/60 dark:bg-white/5 rounded-lg p-2.5 border border-slate-300/50 dark:border-white/10">
                  <span className={`material-symbols-outlined text-[20px] ${ind.riskLevel === 'HIGH' ? 'text-red-600' : ind.riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {ind.riskLevel === 'HIGH' ? 'warning' : ind.riskLevel === 'MEDIUM' ? 'info' : 'check_circle'}
                  </span>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 leading-snug pr-2">
                    {translateFactor(ind.name)}
                  </span>
                </div>
              ))}
              {indicators.length === 0 && (
                <div className="flex items-center gap-3 bg-slate-200/60 dark:bg-white/5 rounded-lg p-2.5 border border-slate-300/50 dark:border-white/10">
                  <span className="material-symbols-outlined text-emerald-500 text-[20px]">check_circle</span>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 leading-snug pr-2">
                    Tidak ada risiko ditemukan
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-[280px] shrink-0 flex flex-col gap-6">
        {/* Security Score Card */}
        <div className="flex-1 bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[2rem] shadow-sm border border-slate-200 dark:border-white/10 p-6 flex flex-col items-center justify-between">
          <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white text-center mb-8">SKOR KEAMANAN</h4>
          
          <div className="relative w-48 h-24 overflow-hidden mb-4">
            <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 50">
              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="currentColor" className="text-slate-200 dark:text-white/5" strokeWidth="8" strokeLinecap="round" />
              <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={mainColor} strokeWidth="8" strokeLinecap="round" 
                    strokeDasharray="125.6" 
                    strokeDashoffset={125.6 - (125.6 * (displayScore / 100))} 
                    style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }} />
            </svg>

            <div 
              className="absolute bottom-0 left-1/2 w-1.5 h-[70px] bg-slate-800 dark:bg-white origin-bottom -translate-x-1/2 rounded-full transition-transform duration-1000 ease-out"
              style={{ transform: `translateX(-50%) rotate(${rotation - 90}deg)` }}
            ></div>
            <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-slate-800 dark:bg-white rounded-full -translate-x-1/2 translate-y-1/2 z-10 shadow-md"></div>
          </div>
          
          <div className="text-center mb-8">
            <span className={`text-4xl font-black transition-colors duration-500`} style={{ color: mainColor }}>{animatedScore}</span>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-200">/100</span>
          </div>

          <div className="w-full">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">Keterangan:</p>
            <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2.5 font-medium leading-relaxed">
              <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SECURITY_THRESHOLDS.VERY_DANGEROUS.color }}></div> 1-25% : {SECURITY_THRESHOLDS.VERY_DANGEROUS.label}</li>
              <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SECURITY_THRESHOLDS.DANGEROUS.color }}></div> 26-50% : {SECURITY_THRESHOLDS.DANGEROUS.label}</li>
              <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SECURITY_THRESHOLDS.WARNING.color }}></div> 51-75% : {SECURITY_THRESHOLDS.WARNING.label}</li>
              <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: SECURITY_THRESHOLDS.SAFE.color }}></div> 76-100% : {SECURITY_THRESHOLDS.SAFE.label}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
