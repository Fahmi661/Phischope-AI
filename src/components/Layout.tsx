import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const STORAGE_URL = import.meta.env.VITE_SUPABASE_STORAGE_URL ?? 'https://ufxjvugkmiorxlogvcmx.supabase.co/storage/v1/object/public/portfolio-assets';

const Layout = () => {
  const location = useLocation();

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const navItems = [
    { name: 'Beranda', path: '/', icon: 'dashboard' },
    { name: 'PhishLab', path: '/detect', icon: 'science' },
    { name: 'PhishMap', path: '/map', icon: 'public' },
    { name: 'PhishEdu', path: '/edu', icon: 'school' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-200 antialiased font-manrope"
    >
      
      {/* Sidebar - Desktop Only */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 bg-white dark:bg-[#0B1120] border-r border-slate-200 dark:border-white/5 z-50 p-5 relative transition-colors duration-500">
        {/* Background glow */}
        <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

        {/* Logo */}
        <div className="mb-10 px-6 relative z-10">
          <Link to="/" className="block hover:opacity-80 transition-opacity">
             <img 
              src={isDarkMode ? `${STORAGE_URL}/ELEMENT/Artboard%206.png` : `${STORAGE_URL}/Artboard%202%20(1).png`}
              alt="Phiscope Logo" 
              className="w-auto h-12 max-w-full object-contain aspect-auto"
              loading="eager"
            />
          </Link>

        </div>
        
        {/* Navigation */}
        <nav className="flex-grow flex flex-col gap-2 relative z-10 overflow-y-auto overflow-x-hidden no-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-4 px-6 py-3.5 rounded-full transition-all duration-300 ${
                  isActive 
                    ? 'bg-[#1E5EF3] text-white shadow-none' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#1E5EF3] dark:hover:text-[#1E5EF3] hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:translate-x-1'
                }`}
              >
                <span 
                  className="material-symbols-outlined" 
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span className="font-bold text-sm tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Modern Polished Dark Mode Toggle */}
        <div className="mt-auto pt-8 flex justify-center pb-4 px-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="relative w-full h-12 rounded-2xl bg-slate-100 dark:bg-white/5 p-1.5 flex items-center border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden"
          >
            {/* Sliding Active Background */}
            <motion.div
              animate={{ x: isDarkMode ? '100%' : '0%' }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="absolute left-1.5 w-[calc(50%-6px)] h-[calc(100%-12px)] rounded-xl bg-white dark:bg-[#1E5EF3] shadow-md z-10 border border-slate-200/50 dark:border-white/10"
            />
            
            {/* Labels Layer */}
            <div className="flex justify-between w-full relative z-20">
              <div className={`flex-1 flex items-center justify-center gap-2 transition-all duration-500 ${!isDarkMode ? 'text-[#1E5EF3]' : 'text-slate-400'}`}>
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>light_mode</span>
                <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">Light</span>
              </div>
              <div className={`flex-1 flex items-center justify-center gap-2 transition-all duration-500 ${isDarkMode ? 'text-white' : 'text-slate-400'}`}>
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>dark_mode</span>
                <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">Dark</span>
              </div>
            </div>
          </motion.button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-[#0F172A] relative transition-colors duration-500">
        
        {/* Header - Mobile Only since Desktop has Sidebar */}
        <header className="h-20 lg:hidden flex justify-between items-center px-6 bg-white/80 dark:bg-[#0B1120]/90 backdrop-blur-xl border-b border-slate-100 dark:border-white/10 z-50 shrink-0 sticky top-0">
          <div className="flex items-center justify-between w-full">
            {/* Mobile Logo */}
            <Link to="/" className="block">
               <img 
                src={isDarkMode ? `${STORAGE_URL}/ELEMENT/Artboard%206.png` : `${STORAGE_URL}/Artboard%202%20(1).png`}
                alt="Phiscope Logo" 
                className="w-auto h-8 max-w-full object-contain aspect-auto"
                loading="eager"
              />
            </Link>

            {/* Mobile Theme Toggle */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>

        {/* Page Content Wrapper */}
        <div className="flex-1 flex flex-col justify-start items-center p-3 md:p-5 lg:p-6 pb-32 lg:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="w-full max-w-[1440px] flex-1 flex flex-col justify-start"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Action Button (FAB) removed per user request */}
      </main>

      {/* Bottom Navigation - Mobile Only */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-xl border-t border-slate-100 dark:border-white/10 z-50 flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all active:scale-90 ${
                isActive ? 'text-[#1E5EF3]' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${isActive ? 'bg-[#1E5EF3]/10 dark:bg-[#1E5EF3]/20' : ''}`}>
                <span className="material-symbols-outlined text-[28px]" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>
                  {item.icon}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </motion.div>

  );
};

export default Layout;
