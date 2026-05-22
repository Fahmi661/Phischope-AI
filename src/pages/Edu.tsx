import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface Article {
  id: number;
  title: string;
  category: string;
  author: string;
  date: string;
  icon: string;
  accent: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  status?: 'Trending' | 'New' | 'Recommended' | null;
  featured?: boolean;
}

export const articles: Article[] = [
  { id: 1, title: 'Mengenali APK Modus Undangan', category: 'Keamanan Mobile', author: 'Cyber Labs', date: 'Okt 12, 2026', icon: 'phonelink_lock', accent: 'blue', level: 'Beginner', duration: '2 Menit', status: 'Trending', featured: true },
  { id: 2, title: 'Bahaya Deepfake dalam Video Call', category: 'Ancaman AI', author: 'Neural Intel', date: 'Okt 10, 2026', icon: 'videocam_off', accent: 'rose', level: 'Intermediate', duration: '3 Menit', status: 'New', featured: true },
  { id: 5, title: 'Anatomi & Evolusi Phishing', category: 'Phishing', author: 'Phiscope Tech', date: 'Okt 20, 2026', icon: 'mail_lock', accent: 'rose', level: 'Intermediate', duration: '2 Menit', status: 'Trending' },
  { id: 9, title: 'Literasi & Keamanan AI', category: 'Ancaman AI', author: 'Phiscope AI', date: 'Okt 16, 2026', icon: 'psychology', accent: 'rose', level: 'Intermediate', duration: '3 Menit', status: 'Recommended' },
  { id: 3, title: 'Tips Aman Transaksi Perbankan', category: 'Keuangan', author: 'Secure Banking', date: 'Okt 08, 2026', icon: 'account_balance', accent: 'emerald', level: 'Beginner', duration: '1 Menit' },
  { id: 10, title: 'Ransomware & Resilience', category: 'Malware', author: 'Cyber Guard', date: 'Okt 15, 2026', icon: 'lock_open', accent: 'blue', level: 'Advanced', duration: '3 Menit', status: 'New' },
  { id: 4, title: 'Proteksi Data Pribadi di Medsos', category: 'Privasi', author: 'Data Guard', date: 'Okt 05, 2026', icon: 'shield_person', accent: 'violet', level: 'Beginner', duration: '2 Menit' },
  { id: 6, title: 'Kriptografi Autentikasi', category: 'Kriptografi', author: 'Secure Labs', date: 'Okt 19, 2026', icon: 'key', accent: 'blue', level: 'Advanced', duration: '3 Menit' },
  { id: 7, title: 'Eksploitasi Layer 2 & 3', category: 'Jaringan', author: 'Network Guard', date: 'Okt 18, 2026', icon: 'router', accent: 'emerald', level: 'Advanced', duration: '3 Menit' },
  { id: 8, title: 'Manipulasi Psikologis', category: 'Psikologi', author: 'Human Intel', date: 'Okt 17, 2026', icon: 'groups', accent: 'violet', level: 'Beginner', duration: '2 Menit', status: 'Recommended' },
  { id: 11, title: 'Analisis Teknis Finansial', category: 'Keuangan', author: 'Market Intel', date: 'Okt 14, 2026', icon: 'show_chart', accent: 'emerald', level: 'Intermediate', duration: '2 Menit' },
  { id: 12, title: 'OSINT & Jejak Digital', category: 'Privasi', author: 'Data Intel', date: 'Okt 13, 2026', icon: 'footprint', accent: 'violet', level: 'Intermediate', duration: '2 Menit', status: 'Trending' },
  { id: 13, title: 'E-commerce Fraud', category: 'Keuangan', author: 'Pay Guard', date: 'Okt 12, 2026', icon: 'shopping_cart', accent: 'rose', level: 'Beginner', duration: '2 Menit' },
  { id: 14, title: 'Izin & Sandboxing Aplikasi', category: 'Keamanan Mobile', author: 'App Guard', date: 'Okt 11, 2026', icon: 'apps', accent: 'blue', level: 'Advanced', duration: '2 Menit' },
];

export const accentStyles: Record<string, { gradient: string, textIcon: string, pillBg: string, pillText: string }> = {
  blue:    { gradient: 'from-[#1E5EF3] to-blue-600', textIcon: 'text-[#1E5EF3]', pillBg: 'bg-blue-100 dark:bg-blue-500/20', pillText: 'text-blue-700 dark:text-blue-400' },
  rose:    { gradient: 'from-rose-400 to-red-500', textIcon: 'text-rose-500', pillBg: 'bg-rose-100 dark:bg-rose-500/20', pillText: 'text-rose-700 dark:text-rose-400' },
  emerald: { gradient: 'from-emerald-400 to-green-600', textIcon: 'text-emerald-500', pillBg: 'bg-emerald-100 dark:bg-emerald-500/20', pillText: 'text-emerald-700 dark:text-emerald-400' },
  violet:  { gradient: 'from-violet-500 to-purple-600', textIcon: 'text-violet-500', pillBg: 'bg-violet-100 dark:bg-violet-500/20', pillText: 'text-violet-700 dark:text-violet-400' },
};

const CATEGORIES = ['Semua', 'Ancaman AI', 'Keamanan Mobile', 'Keuangan', 'Privasi', 'Phishing', 'Kriptografi', 'Jaringan', 'Malware', 'Psikologi'];
const LEVELS = ['Semua Level', 'Beginner', 'Intermediate', 'Advanced'];

const Edu = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [activeLevel, setActiveLevel] = useState('Semua Level');
  const [activeArticle, setActiveArticle] = useState<number | null>(null);

  useEffect(() => {
    const articleId = searchParams.get('articleId');
    if (articleId) setActiveArticle(Number(articleId));
    const category = searchParams.get('category');
    if (category) setActiveCategory(category);
  }, [searchParams]);

  const activeLab = articles.find(a => a.id === activeArticle);

  const filteredArticles = useMemo(() => {
    return articles.filter(art => {
      const matchSearch = art.title.toLowerCase().includes(search.toLowerCase()) || art.category.toLowerCase().includes(search.toLowerCase());
      const matchCategory = activeCategory === 'Semua' || art.category === activeCategory;
      const matchLevel = activeLevel === 'Semua Level' || art.level === activeLevel;
      return matchSearch && matchCategory && matchLevel;
    });
  }, [search, activeCategory, activeLevel]);

  const normalCourses = filteredArticles.filter(a => !a.featured);
  
  if (activeLab) {
    const labData: Record<number, { title: string, badge: string, steps: LabStep[] }> = {
      1: { title: "Penipuan APK", badge: "Lab Malware", steps: apkSteps },
      2: { title: "Deepfake", badge: "Lab Pertahanan AI", steps: deepfakeSteps },
      3: { title: "Keamanan Perbankan", badge: "Lab Keuangan", steps: bankingSteps },
      4: { title: "Privasi", badge: "Lab Privasi", steps: privacySteps },
      5: { title: "Evolusi Phishing", badge: "Lab Phishing", steps: phishingSteps },
      6: { title: "Kriptografi", badge: "Lab Kripto", steps: cryptoSteps },
      7: { title: "Network Security", badge: "Lab Jaringan", steps: networkSteps },
      8: { title: "Social Engineering", badge: "Lab Psikologi", steps: socialEngSteps },
      9: { title: "Keamanan AI", badge: "Lab AI", steps: aiSteps },
      10: { title: "Ransomware", badge: "Lab Malware", steps: ransomwareSteps },
      11: { title: "Analisis Finansial", badge: "Lab Keuangan", steps: financialSteps },
      12: { title: "Digital Footprint", badge: "Lab Privasi", steps: footprintSteps },
      13: { title: "E-commerce Fraud", badge: "Lab Transaksi", steps: ecommerceSteps },
      14: { title: "Keamanan Aplikasi", badge: "Lab Mobile", steps: appSecuritySteps },
    };

    const lab = labData[activeArticle!];
    if (lab) return <LabView title={lab.title} badge={lab.badge} steps={lab.steps} onClose={() => setActiveArticle(null)} />;
  }

  return (
    <div className="p-4 md:p-8 pb-24 lg:pb-12 space-y-8 transition-colors duration-200 min-h-full font-body">
      
      {/* NAVIGATION & CATALOG HEADER */}
      <section className="bg-slate-50/80 dark:bg-[#0F172A]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 pb-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Katalog Modul</h1>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Pilih modul simulasi untuk meningkatkan pertahanan digital Anda.</p>
          </div>
          <div className="flex overflow-x-auto whitespace-nowrap gap-2 w-full lg:w-auto pb-1 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeCategory === cat 
                    ? 'bg-[#1E5EF3] text-white shadow-[0_0_15px_rgba(30,94,243,0.4)] border border-blue-400' 
                    : 'bg-white dark:bg-white/5 dark:backdrop-blur-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SEARCH & LEVEL FILTER */}
      <section className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-40">
              <select 
                value={activeLevel}
                onChange={(e) => setActiveLevel(e.target.value)}
                className="w-full appearance-none bg-white dark:bg-white/5 dark:backdrop-blur-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold py-3 pl-4 pr-8 rounded-2xl outline-none focus:border-[#1E5EF3] transition-all cursor-pointer shadow-sm"
              >
                {LEVELS.map(lvl => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-lg">expand_more</span>
            </div>

            <div className="relative w-full md:w-72">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
              <input 
                type="text" 
                placeholder="Cari modul..." 
                className="w-full bg-white dark:bg-white/5 dark:backdrop-blur-xl border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs font-medium py-3 pl-11 pr-4 rounded-2xl outline-none focus:border-[#1E5EF3] transition-all placeholder:text-slate-400 shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:block">
            <span className="text-blue-500">{filteredArticles.length}</span> Modul Tersedia
          </p>
      </section>


      {/* DYNAMIC CATALOG GRID */}
      <section>


        {filteredArticles.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <span className="material-symbols-outlined text-4xl text-slate-300 dark:text-slate-700 mb-3">search_off</span>
            <h3 className="text-slate-900 dark:text-white font-bold mb-1">Tidak ada modul yang cocok</h3>
            <p className="text-slate-500 text-sm">Coba ubah filter atau kata kunci pencarian Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {normalCourses.map((art) => {
              const styles = accentStyles[art.accent] || accentStyles.blue;
              return (
                <div 
                  key={art.id} 
                  onClick={() => setActiveArticle(art.id)} 
                  className="bg-white dark:bg-[#151C2C] rounded-2xl border border-slate-200/80 dark:border-white/5 transition-all duration-300 cursor-pointer group flex flex-col h-full shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1 overflow-hidden"
                >
                  {/* Top Half: Full-width Thumbnail */}
                  <div className={`h-40 w-full relative overflow-hidden bg-gradient-to-br ${styles.gradient} flex items-center justify-center`}>
                    <div className="absolute inset-0 bg-white/10 group-hover:bg-transparent transition-colors duration-500"></div>
                    <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>
                    
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg relative z-10">
                      <span className="material-symbols-outlined text-4xl text-white drop-shadow-md">{art.icon}</span>
                    </div>
                    
                    {/* Status Badge over thumbnail (optional, if trending) */}
                    {art.status && (
                      <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/50 backdrop-blur text-slate-800 dark:text-white px-2.5 py-1 rounded-md shadow-sm border border-white/20">
                        <span className="text-[9px] font-black uppercase tracking-wider">{art.status}</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Half: Text Area */}
                  <div className="flex flex-col flex-1 p-5">
                    
                    {/* Meta-data: Time & Rating */}
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                        <span className={`material-symbols-outlined text-[16px] ${styles.textIcon}`} style={{ fontVariationSettings: "'FILL' 1" }}>play_circle</span>
                        <span>{art.duration} Lesson</span>
                      </div>

                    </div>

                    {/* Title */}
                    <h3 className="font-bold font-outfit text-slate-900 dark:text-white text-base md:text-lg leading-snug mb-5 line-clamp-2 group-hover:text-[#1E5EF3] dark:group-hover:text-blue-400 transition-colors">
                      {art.title}
                    </h3>
                    
                    {/* Spacer to push footer down */}
                    <div className="flex-1"></div>

                    {/* Footer: Instructor & Badge */}
                    <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/60 mt-auto">
                      
                      {/* Instructor Profile */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                          <span className="text-xs font-black text-slate-500 dark:text-slate-400">{art.author.charAt(0)}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">{art.author}</span>
                          <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400">Security Expert</span>
                        </div>
                      </div>

                      {/* Category Pill */}
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${styles.pillBg} ${styles.pillText}`}>
                        {art.category}
                      </span>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

// -- GENERIC LAB VIEW --

interface LabStep {
  title: string;
  desc: string;
  detail: React.ReactNode;
}

interface LabViewProps {
  title: string;
  badge: string;
  steps: LabStep[];
  onClose: () => void;
}

const LabView = ({ title, steps, onClose }: LabViewProps) => {
  const [step, setStep] = useState(0);
  const isFinished = step >= steps.length;
  const current = isFinished ? null : steps[step];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white dark:bg-[#0F172A] py-6 md:py-8 px-6 md:px-12 flex flex-col overflow-auto">
      {/* GLOBAL HEADER WRAPPER - Left Aligned with Sidebar */}
      <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-100 dark:border-white/5 pb-6 mb-8 gap-6">
        <div className="flex flex-col">
          <button onClick={onClose} className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mb-2 group">
            <span className="material-symbols-outlined text-base group-hover:-translate-x-1 transition-transform">arrow_back</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Kembali ke Katalog</span>
          </button>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">{title}</h2>
        </div>
        
        {/* PROGRESS INDICATOR */}
        <div className="flex gap-2.5 mb-1">
          {[...Array(steps.length + 1)].map((_, i) => (
            <div 
              key={i} 
              className={`h-2 w-10 md:w-14 rounded-full transition-all duration-700 ${
                step >= i 
                  ? 'bg-[#1E5EF3] shadow-[0_0_20px_rgba(30,94,243,0.3)]' 
                  : 'bg-slate-200 dark:bg-white/10'
              }`}
            ></div>
          ))}
        </div>
      </div>

      {/* MASTER CONTENT CONTAINER - Full Width Alignment */}
      <div className="w-full flex-1 flex flex-col lg:flex-row items-center gap-12 lg:gap-20 py-6">
        
        {/* LEFT COLUMN: INSTRUCTIONAL CONTENT */}
        <div className="flex-1 w-full space-y-8">
          <div className="space-y-5">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black font-outfit text-slate-900 dark:text-white leading-[1.05] tracking-tight">
              {isFinished ? `Modul Selesai` : current!.title}
            </h1>
            <div className="w-16 h-2 bg-[#1E5EF3] rounded-full"></div>
            <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg leading-relaxed font-medium max-w-2xl">
              {isFinished 
                ? `Selamat! Anda telah menguasai materi ${title}. Terus tingkatkan kewaspadaan digital Anda dalam ekosistem siber.`
                : current!.desc}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 pt-6 border-t border-slate-100 dark:border-white/5">
            {step > 0 && (
              <button 
                onClick={() => setStep(step - 1)} 
                className="px-8 py-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-sm"
              >
                Sebelumnya
              </button>
            )}
            {!isFinished ? (
              <button 
                onClick={() => setStep(step + 1)} 
                className="px-12 py-4 bg-[#1E5EF3] text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:scale-[1.03] hover:shadow-[0_20px_40px_rgba(30,94,243,0.3)] transition-all active:scale-95 shadow-lg"
              >
                {step === steps.length - 1 ? 'Selesaikan' : 'Selanjutnya'}
              </button>
            ) : (
              <button 
                onClick={onClose} 
                className="px-12 py-4 bg-emerald-500 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:scale-[1.03] hover:shadow-[0_20px_40px_rgba(16,185,129,0.3)] transition-all flex items-center gap-2 shadow-lg"
              >
                <span className="material-symbols-outlined text-lg">verified</span>
                Selesai & Tutup
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: EXPANSIVE VISUAL CARD */}
        <div className="w-full lg:w-[45%] flex items-center justify-center">
          <div className="w-full bg-slate-50/50 dark:bg-white/[0.02] backdrop-blur-3xl rounded-[3rem] border border-slate-200 dark:border-white/5 p-10 md:p-14 flex items-center justify-center min-h-[300px] lg:min-h-[400px] shadow-[0_20px_60px_rgba(0,0,0,0.03)] relative overflow-hidden group">
            {/* Aesthetic Overlays */}
            <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05] pointer-events-none"></div>
            <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-[#1E5EF3]/5 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="w-full relative z-10 flex items-center justify-center transform transition-all duration-700 hover:scale-[1.03]" key={step}>
              {isFinished ? <FinishedView title={title} /> : current!.detail}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FinishedView = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center text-center gap-4 py-8">
    <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
      <span className="material-symbols-outlined text-3xl">verified</span>
    </div>
    <h4 className="text-lg font-semibold text-slate-900 dark:text-white">Modul {title} Selesai</h4>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">Anda kini memiliki pemahaman yang lebih baik tentang ancaman ini dan cara mengatasinya.</p>
  </div>
);

// -- STEP DATA --

const LabCard = ({ icon, label, sublabel }: { icon: string, label: string, sublabel?: string }) => (
  <div className="flex flex-col items-center justify-center gap-4 p-8 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[2rem] shadow-sm hover:shadow-xl transition-all group w-full max-w-sm mx-auto">
    <div className="w-20 h-20 bg-[#1E5EF3]/10 text-[#1E5EF3] rounded-3xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500">
      <span className="material-symbols-outlined text-4xl">{icon}</span>
    </div>
    <div className="text-center space-y-1">
      <p className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{label}</p>
      {sublabel && <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{sublabel}</p>}
    </div>
  </div>
);

const apkSteps: LabStep[] = [
  { 
    title: 'Umpan', 
    desc: 'Pelaku mengirim pancingan berupa file .apk melalui WhatsApp yang menyerupai undangan atau dokumen penting.',
    detail: (
      <div className="w-56 bg-slate-50 dark:bg-white/5 rounded-lg p-5 border border-slate-200 dark:border-white/10 mx-auto">
        <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-red-200 dark:border-red-500/20">
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-red-500 text-lg">warning</span>
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Undangan_VVIP.apk</span>
          </div>
          <p className="text-xs text-slate-400">4.5 MB · Sumber tidak dikenal</p>
        </div>
      </div>
    )
  },
  {
    title: 'Pencurian Izin',
    desc: 'Setelah diinstal, malware mencuri izin baca SMS untuk mengambil kode OTP dan mengakses akun perbankan Anda.',
    detail: (
      <div className="p-5 bg-red-50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/20 rounded-lg text-center max-w-xs mx-auto">
        <span className="material-symbols-outlined text-red-500 text-3xl mb-2">sms_failed</span>
        <p className="text-sm font-medium text-red-700 dark:text-red-400">Mengakses Aliran OTP...</p>
        <p className="text-xs text-red-500/60 mt-1">Izin READ_SMS diberikan</p>
      </div>
    )
  },
  {
    title: 'Pengurasan Saldo',
    desc: 'Saldo terkuras melalui transaksi ilegal tanpa sepengetahuan pemilik akun.',
    detail: (
      <div className="grid grid-cols-2 gap-4 w-full max-w-md mx-auto">
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-red-500 text-2xl">block</span>
          <p className="text-[10px] font-black uppercase">Blokir Pengirim</p>
        </div>
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-orange-500 text-2xl">airplanemode_active</span>
          <p className="text-[10px] font-black uppercase">Mode Pesawat</p>
        </div>
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-blue-500 text-2xl">delete</span>
          <p className="text-[10px] font-black uppercase">Hapus Malware</p>
        </div>
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-emerald-500 text-2xl">emergency</span>
          <p className="text-[10px] font-black uppercase">Lapor ke Bank</p>
        </div>
      </div>
    )
  }
];

const deepfakeSteps: LabStep[] = [
  {
    title: 'Pertukaran Identitas',
    desc: 'AI menimpa wajah asli dengan topeng digital secara real-time pada video call.',
    detail: (
      <div className="relative w-40 h-40 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 overflow-hidden mx-auto bg-slate-100 dark:bg-slate-800">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="material-symbols-outlined text-5xl text-slate-400">person</span>
        </div>
        <div className="absolute inset-4 border-2 border-red-400 rounded-lg animate-pulse"></div>
        <div className="absolute bottom-2 left-2 bg-red-500 text-white text-[10px] font-medium px-2 py-0.5 rounded">AI OVERLAY</div>
      </div>
    )
  },
  {
    title: 'Kloning Suara',
    desc: 'AI meniru intonasi dan suara target dengan sangat presisi untuk menipu korban.',
    detail: (
      <div className="flex items-end justify-center gap-1.5 h-28 mx-auto max-w-xs">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="w-2 bg-rose-400 rounded-full animate-bounce" style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.1}s` }}></div>
        ))}
      </div>
    )
  },
  {
    title: 'Tips Deteksi',
    desc: 'Perhatikan glitch pada mata atau gerakan bibir yang tidak natural untuk mendeteksi deepfake.',
    detail: (
      <div className="grid grid-cols-2 gap-4 w-full max-w-md mx-auto">
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-blue-500 text-2xl">help</span>
          <p className="text-[10px] font-black uppercase">Tanya Info Pribadi</p>
        </div>
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-blue-500 text-2xl">screen_rotation</span>
          <p className="text-[10px] font-black uppercase">Minta Gerakan</p>
        </div>
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-blue-500 text-2xl">call</span>
          <p className="text-[10px] font-black uppercase">Telepon Langsung</p>
        </div>
        <div className="p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center gap-2 text-center">
          <span className="material-symbols-outlined text-blue-500 text-2xl">bug_report</span>
          <p className="text-[10px] font-black uppercase">Pantau Glitch</p>
        </div>
      </div>
    )
  }
];

const bankingSteps: LabStep[] = [
  {
    title: 'Isolasi Jaringan',
    desc: 'WiFi publik sangat berbahaya untuk transaksi perbankan karena rentan terhadap penyadapan.',
    detail: (
      <div className="max-w-xs mx-auto p-5 bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-lg text-center">
        <span className="material-symbols-outlined text-amber-500 text-3xl mb-2">wifi_off</span>
        <p className="text-sm font-medium text-amber-700 dark:text-amber-400">WiFi Tidak Aman Terdeteksi</p>
        <p className="text-xs text-amber-500/60 mt-1">Data dapat disadap</p>
      </div>
    )
  },
  {
    title: 'Validasi Kredensial',
    desc: 'PIN dan OTP adalah kunci rahasia utama. Jangan pernah membagikannya kepada siapapun.',
    detail: (
      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        <div className="bg-white dark:bg-white/5 p-4 rounded-lg border border-slate-200 dark:border-white/10 flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-blue-500 text-2xl">pin</span>
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300 text-center">Ganti PIN Berkala</p>
        </div>
        <div className="bg-white dark:bg-white/5 p-4 rounded-lg border border-slate-200 dark:border-white/10 flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-blue-500 text-2xl">notifications</span>
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300 text-center">Live Monitoring</p>
        </div>
      </div>
    )
  },
  {
    title: 'Segmentasi Rekening',
    desc: 'Pisahkan dana operasional harian dan dana cadangan untuk meminimalkan risiko kehilangan.',
    detail: (
      <div className="space-y-3 max-w-xs mx-auto">
        <LabCard icon="cell_tower" label="Hindari WiFi Publik" />
        <LabCard icon="key" label="Rahasiakan OTP/PIN" />
        <LabCard icon="link" label="Hanya Link Bank Resmi" />
        <LabCard icon="layers" label="Segmentasi Aset" />
      </div>
    )
  }
];

const privacySteps: LabStep[] = [
  {
    title: 'Digital Footprint',
    desc: 'Pelaku kejahatan melakukan profiling melalui informasi yang Anda bagikan secara sukarela di media sosial.',
    detail: (
      <div className="w-56 mx-auto bg-white dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/10 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
          <div className="h-2 w-20 bg-slate-100 dark:bg-slate-800 rounded"></div>
        </div>
        <div className="h-24 bg-slate-50 dark:bg-slate-800 rounded relative border border-slate-100 dark:border-slate-700">
          <div className="absolute bottom-2 left-2 bg-red-50 dark:bg-red-500/10 text-red-500 text-[10px] font-medium px-2 py-0.5 rounded flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">location_on</span>
            SCBD, Jakarta
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded"></div>
          <div className="h-1.5 w-3/4 bg-slate-100 dark:bg-slate-800 rounded"></div>
        </div>
      </div>
    )
  },
  {
    title: 'EXIF Metadata',
    desc: 'Setiap foto mengandung metadata EXIF yang bisa membocorkan lokasi GPS, perangkat, dan waktu pengambilan.',
    detail: (
      <div className="bg-slate-900 dark:bg-black/40 rounded-lg p-5 max-w-xs mx-auto font-mono text-sm border border-slate-800 dark:border-white/10">
        <div className="flex justify-between items-center mb-3 border-b border-slate-700 pb-2">
          <span className="text-slate-300 text-xs font-semibold">metadata.json</span>
        </div>
        <div className="space-y-1 text-[13px]">
          <p><span className="text-blue-400">"Make":</span> <span className="text-emerald-400">"iPhone 15 Pro"</span></p>
          <p><span className="text-blue-400">"GPSLat":</span> <span className="text-amber-400">"-6.1751"</span></p>
          <p><span className="text-blue-400">"GPSLng":</span> <span className="text-amber-400">"106.8271"</span></p>
        </div>
      </div>
    )
  },
  {
    title: 'Privasi Berlapis',
    desc: 'Gunakan prinsip "Need-to-Know" dan batasi audiens profil Anda. Terapkan langkah-langkah berikut:',
    detail: (
      <div className="space-y-3 max-w-xs mx-auto">
        <LabCard icon="data_saver_off" label="Pembersihan EXIF" />
        <LabCard icon="lock_person" label="Akun Privat" />
        <LabCard icon="fingerprint" label="Autentikasi 2FA" />
        <LabCard icon="info" label="Bio Minimalis" />
      </div>
    )
  }
];

const phishingSteps: LabStep[] = [
  { 
    title: 'Vektor Serangan', 
    desc: 'Penyerang menggunakan Punycode untuk menyamar sebagai domain populer dan menyisipkan form login palsu.', 
    detail: (
      <div className="w-full max-w-sm mx-auto space-y-4">
        <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-slate-200 dark:border-white/10">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Tampilan Visual</p>
          <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
            <span className="material-symbols-outlined text-blue-500">language</span>
            <p className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200">apple.com</p>
          </div>
          <div className="h-4 flex items-center justify-center my-1">
            <span className="material-symbols-outlined text-slate-300 text-sm">expand_more</span>
          </div>
          <div className="bg-red-50 dark:bg-red-500/5 p-3 rounded-xl border border-red-200 dark:border-red-500/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-red-500">warning</span>
            <p className="font-mono text-sm font-bold text-red-600 dark:text-red-400">xn--apple-43a.com</p>
          </div>
        </div>
        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Punycode Detection Engine</p>
      </div>
    )
  },
  { 
    title: 'Verifikasi Email', 
    desc: 'Memahami SPF, DKIM, & DMARC untuk memastikan integritas pengirim email.', 
    detail: <LabCard icon="verified_user" label="DMARC Enforcement" sublabel="Memastikan email benar-benar berasal dari domain resmi organisasi." /> 
  },
  { 
    title: 'Mitigasi Expert', 
    desc: 'Periksa Certificate Transparency (CT) logs untuk mendeteksi sertifikat yang mencurigakan.', 
    detail: <LabCard icon="search_check" label="CT Logs Audit" sublabel="Memantau penerbitan sertifikat SSL secara real-time di seluruh dunia." /> 
  }
];

const cryptoSteps: LabStep[] = [
  { 
    title: 'Hashing & Salting', 
    desc: 'Password tidak disimpan sebagai teks, melainkan hash dengan salt untuk mencegah serangan Rainbow Table.', 
    detail: <LabCard icon="enhanced_encryption" label="Argon2 / Bcrypt" sublabel="Algoritma hashing modern dengan mekanisme salt unik untuk tiap user." /> 
  },
  { 
    title: 'FIDO2 & WebAuthn', 
    desc: 'Login tanpa password menggunakan kunci kriptografi yang tahan terhadap phishing.', 
    detail: (
      <div className="flex flex-col items-center gap-6 p-10 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[3rem] shadow-xl w-full max-w-sm mx-auto">
        <div className="relative">
          <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="relative w-24 h-24 bg-[#1E5EF3] text-white rounded-3xl flex items-center justify-center shadow-[0_20px_40px_rgba(30,94,243,0.4)]">
            <span className="material-symbols-outlined text-5xl">key</span>
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Hardware Key</p>
          <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">FIDO2 / WebAuthn</p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">Autentikasi kriptografi berbasis hardware yang tidak bisa dipalsukan oleh situs phishing.</p>
        </div>
      </div>
    )
  },
  { 
    title: 'MFA Kelemahan', 
    desc: 'SMS OTP rentan terhadap SIM Swapping. Gunakan TOTP berbasis aplikasi atau kunci fisik.', 
    detail: <LabCard icon="security_update_warning" label="Avoid SMS OTP" sublabel="SMS tidak terenkripsi dan mudah disadap melalui celah protokol SS7." /> 
  }
];

const networkSteps: LabStep[] = [
  { title: 'ARP Spoofing', desc: 'Penyerang mengirim pesan ARP palsu untuk menjadi Man-in-the-Middle di jaringan lokal.', detail: <LabCard icon="settings_ethernet" label="MITM Detection" /> },
  { title: 'SSL Stripping', desc: 'Teknik memaksa komunikasi melalui HTTP biasa meskipun situs mendukung HTTPS.', detail: <LabCard icon="no_encryption" label="HSTS Bypass" /> },
  { title: 'Pertahanan Modern', desc: 'Gunakan VPN WireGuard dan aktifkan DNS over HTTPS (DoH) untuk privasi maksimal.', detail: <LabCard icon="vpn_lock" label="WireGuard VPN" /> }
];

const socialEngSteps: LabStep[] = [
  { title: 'Prinsip Psikologis', desc: 'Penipu memanfaatkan otoritas, kelangkaan, dan rasa takut untuk memanipulasi korban.', detail: <LabCard icon="psychology" label="Cialdini Principles" /> },
  { title: 'Pretexting', desc: 'Menciptakan skenario palsu yang meyakinkan untuk mendapatkan data sensitif secara bertahap.', detail: <LabCard icon="record_voice_over" label="Scenario Audit" /> },
  { title: 'SOP Verifikasi', desc: 'Lakukan Out-of-Band Verification. Hubungi nomor resmi bank secara mandiri.', detail: <LabCard icon="call" label="Official Contact" /> }
];

const aiSteps: LabStep[] = [
  { title: 'Stochastic Parrots', desc: 'LLM memprediksi kata berdasarkan statistik, bukan logika, yang memicu halusinasi.', detail: <LabCard icon="auto_awesome" label="AI Hallucination" /> },
  { title: 'Prompt Injection', desc: 'Manipulasi output AI dengan memberikan instruksi tersembunyi untuk melewati batasan keamanan.', detail: <LabCard icon="terminal" label="Payload Injection" /> },
  { title: 'Human-in-the-loop', desc: 'Setiap output kritikal (kode, medis, finansial) harus diverifikasi oleh manusia.', detail: <LabCard icon="person_search" label="Manual Verification" /> }
];

const ransomwareSteps: LabStep[] = [
  { title: 'Double Extortion', desc: 'Data tidak hanya dikunci, tapi juga diancam akan disebarkan ke publik jika tebusan tidak dibayar.', detail: <LabCard icon="lock_person" label="Exfiltration Risk" /> },
  { title: 'Lateral Movement', desc: 'Ransomware menyebar melalui jaringan via protokol SMB yang tidak aman.', detail: <LabCard icon="hub" label="Network Spreading" /> },
  { title: 'Immutable Backup', desc: 'Cadangan data yang tidak bisa diubah atau dihapus untuk menjamin ketahanan data.', detail: <LabCard icon="inventory_2" label="Write-Once Storage" /> }
];

const financialSteps: LabStep[] = [
  { title: 'Indikator Teknis', desc: 'Gunakan RSI dan EMA untuk mengukur momentum dan tren arah pasar secara objektif.', detail: <LabCard icon="trending_up" label="RSI & EMA Analysis" /> },
  { title: 'Smart Contract Audit', desc: 'Pentingnya memeriksa audit kontrak pintar di DeFi untuk menghindari celah "backdoor".', detail: <LabCard icon="contract_edit" label="Code Audit" /> },
  { title: 'Cold Storage', desc: 'Gunakan Hardware Wallet untuk aset jangka panjang. "Not your keys, not your coins".', detail: <LabCard icon="vibration" label="Hardware Wallet" /> }
];

const footprintSteps: LabStep[] = [
  { title: 'OSINT Profiling', desc: 'Teknik pengumpulan data dari LinkedIn dan media sosial untuk membangun profil target.', detail: <LabCard icon="travel_explore" label="Public Data Map" /> },
  { title: 'Metadata Exif', desc: 'Foto mengandung koordinat GPS tepat yang bisa membocorkan lokasi rumah atau kantor.', detail: <LabCard icon="location_off" label="EXIF Cleaning" /> },
  { title: 'Right to be Forgotten', desc: 'Langkah meminta penghapusan data dari mesin pencari dan situs pialang data.', detail: <LabCard icon="delete_forever" label="Data Opt-out" /> }
];

const ecommerceSteps: LabStep[] = [
  { title: 'Carding & BIN Attack', desc: 'Bot menebak nomor kartu kredit untuk digunakan di situs belanja dengan keamanan rendah.', detail: <LabCard icon="credit_card_off" label="Bot Mitigation" /> },
  { title: 'Address Spoofing', desc: 'Penipu memantau resi publik dan membelokkan alamat pengiriman di tengah jalan.', detail: <LabCard icon="local_shipping" label="Tracking Privacy" /> },
  { title: 'Payment Tokenization', desc: 'Gunakan Apple/Google Pay agar nomor kartu asli Anda tidak pernah dibagikan ke penjual.', detail: <LabCard icon="token" label="Tokenized Payment" /> }
];

const appSecuritySteps: LabStep[] = [
  { title: 'Sandboxing', desc: 'Sistem operasi mengisolasi aplikasi, namun izin berlebih bisa meruntuhkan pembatas ini.', detail: <LabCard icon="grid_view" label="Isolation Audit" /> },
  { title: 'Izin Sensitif', desc: 'Waspada terhadap permintaan Accessibility Services yang memberikan kontrol penuh atas UI.', detail: <LabCard icon="lock_open_right" label="Permission Review" /> },
  { title: 'Side-loading Risk', desc: 'Bahaya menginstal APK dari luar toko resmi karena potensi penyisipan Spyware.', detail: <LabCard icon="dangerous" label="Unofficial Apps" /> }
];

export default Edu;
