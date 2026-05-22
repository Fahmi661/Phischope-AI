import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Popup, useMap, Tooltip, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Comprehensive Geographic Database for all regions in Indonesia (34+ Points)
const STRATEGIC_NODES = [
  // Sumatera
  { name: 'Banda Aceh', lat: 5.5483, lng: 95.3238, baseRisk: 0.4, desc: 'Gerbang Siber Barat' },
  { name: 'Medan', lat: 3.5952, lng: 98.6722, baseRisk: 0.65, desc: 'Pusat Data Sumatera Utara' },
  { name: 'Pekanbaru', lat: 0.5071, lng: 101.4478, baseRisk: 0.5, desc: 'Node Logistik Digital' },
  { name: 'Palembang', lat: -2.9761, lng: 104.7754, baseRisk: 0.55, desc: 'Hub Konektivitas Selatan' },
  { name: 'Batam', lat: 1.1301, lng: 104.0520, baseRisk: 0.85, desc: 'International Traffic Gateway' },
  // Jawa
  { name: 'DKI Jakarta', lat: -6.2088, lng: 106.8456, baseRisk: 0.98, desc: 'Cyber Command Center' },
  { name: 'Bandung', lat: -6.9175, lng: 107.6191, baseRisk: 0.75, desc: 'Pusat Riset Keamanan Siber' },
  { name: 'Semarang', lat: -7.0051, lng: 110.4381, baseRisk: 0.6, desc: 'Node Infrastruktur Jawa Tengah' },
  { name: 'Yogyakarta', lat: -7.7956, lng: 110.3695, baseRisk: 0.5, desc: 'Node Akademik' },
  { name: 'Surabaya', lat: -7.2575, lng: 112.7521, baseRisk: 0.85, desc: 'Sentra Digital Jawa Timur' },
  // Kalimantan
  { name: 'Pontianak', lat: -0.0263, lng: 109.3425, baseRisk: 0.45, desc: 'Border Security Node' },
  { name: 'Banjarmasin', lat: -3.3167, lng: 114.5901, baseRisk: 0.5, desc: 'Hub Digital Kalimantan' },
  { name: 'Balikpapan', lat: -1.2692, lng: 116.8253, baseRisk: 0.7, desc: 'Node Ibu Kota Nusantara' },
  // Sulawesi
  { name: 'Manado', lat: 1.4748, lng: 124.8463, baseRisk: 0.45, desc: 'Gerbang Siber Utara' },
  { name: 'Makassar', lat: -5.1476, lng: 119.4327, baseRisk: 0.7, desc: 'Pusat Transit Data Timur' },
  // Bali & Nusa Tenggara
  { name: 'Denpasar', lat: -8.6705, lng: 115.2126, baseRisk: 0.65, desc: 'Tourism Cyber Security' },
  { name: 'Mataram', lat: -8.5833, lng: 116.1167, baseRisk: 0.45, desc: 'Node Nusa Tenggara' },
  { name: 'Kupang', lat: -10.1772, lng: 123.6070, baseRisk: 0.4, desc: 'Siber Frontier Selatan' },
  // Maluku & Papua
  { name: 'Ambon', lat: -3.6550, lng: 128.1906, baseRisk: 0.35, desc: 'Node Kepulauan Maluku' },
  { name: 'Jayapura', lat: -2.5916, lng: 140.7181, baseRisk: 0.55, desc: 'Sentra Digital Papua' },
  { name: 'Sorong', lat: -0.8762, lng: 131.2558, baseRisk: 0.4, desc: 'Marine Cyber Security' },
];

// Predictable Threat Database (Derived from Strategic Nodes)
const THREAT_INTELLIGENCE_DATA = STRATEGIC_NODES.map((city, idx) => {
  const isCritical = city.baseRisk > 0.6;
  const offsetLat = (idx % 3 - 1) * 0.12;
  const offsetLng = (idx % 2 - 0.5) * 0.18;

  return {
    id: `node-${idx}`,
    lat: city.lat + offsetLat,
    lng: city.lng + offsetLng,
    city: city.name,
    level: isCritical ? 'CRITICAL' : 'MODERATE',
    color: isCritical ? '#ef4444' : '#1E5EF3',
    radius: 50000 + (idx * 1337 % 40000),
    intensity: 0.4 + (idx * 7 % 6) / 10
  };
});

const Map = () => {
  const [loading, setLoading] = useState(true);



  // Bounds for Indonesia - Expanded slightly for smoother dragging room
  const indonesiaBounds: L.LatLngBoundsExpression = [
    [15, 90],   // North West (was 10, 95)
    [-15, 146]  // South East (was -11, 141)
  ];

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="pb-24 md:pb-12 transition-colors duration-200 min-h-full font-manrope">
      <div className="w-full h-full flex flex-col gap-6 lg:gap-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[2rem] p-6 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 dark:bg-[#1E5EF3]/10 rounded-2xl flex items-center justify-center text-[#1E5EF3] shadow-inner">
               <span className="material-symbols-outlined text-2xl">public</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black font-outfit text-slate-900 dark:text-white tracking-tight">PhishMap</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Pemantauan infrastruktur strategis nasional secara real-time</p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          
          {/* Map Container - 8 cols */}
          <div className="lg:col-span-8 bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[2rem] p-3 md:p-5 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] dark:shadow-none border border-slate-100 dark:border-white/10 flex flex-col relative min-h-[500px] lg:h-[700px] animate-slide-in-up" style={{ animationDelay: '100ms' }}>
            <div className="w-full h-full relative rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/50">
              {/* Radar Effect */}
              <RadarOverlay />
              
              {/* Loading */}
              {loading && (
                <div className="absolute inset-0 z-[1001] bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md flex flex-col items-center justify-center">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-[#1E5EF3]/20 border-t-[#1E5EF3] rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[#1E5EF3] text-lg">radar</span>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-500 mt-4 tracking-wide uppercase">Menyinkronkan data...</p>
                </div>
              )}

              {/* Map */}
              <div className="absolute inset-0 z-0">
                <MapContainer
                  center={[-2.5489, 118.0149]}
                  zoom={5}
                  minZoom={5}
                  maxZoom={11}
                  maxBounds={indonesiaBounds}
                  maxBoundsViscosity={0.5}
                  className="w-full h-full grayscale-[0.2] contrast-100 saturate-150 dark:invert bg-transparent"
                  zoomControl={false}
                  attributionControl={false}
                  preferCanvas={true}
                >
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />

                  {THREAT_INTELLIGENCE_DATA.map((node) => {
                    const customIcon = L.divIcon({
                      className: 'custom-tactical-marker',
                      html: `
                        <div class="marker-disk-container">
                          <div class="marker-disk ${node.level === 'CRITICAL' ? 'marker-critical' : 'marker-moderate'} text-white">
                            <span class="material-symbols-outlined" style="font-size: 16px;">
                              ${node.level === 'CRITICAL' ? 'security' : 'monitoring'}
                            </span>
                          <div class="marker-pulse ${node.level === 'CRITICAL' ? 'border-red-500' : 'border-[#1E5EF3]'}"></div>
                        </div>
                      `,
                      iconSize: [32, 32],
                      iconAnchor: [16, 16],
                    });

                    return (
                      <React.Fragment key={node.id}>
                        <Circle
                          center={[node.lat, node.lng]}
                          radius={node.radius}
                          pathOptions={{
                            fillColor: node.color,
                            fillOpacity: 0.08,
                            color: node.color,
                            weight: 1,
                            opacity: 0.2,
                          }}
                        />
                        <Marker position={[node.lat, node.lng]} icon={customIcon}>
                          <Tooltip direction="top" offset={[0, -20]} opacity={1} className="premium-tooltip">
                            <div className="flex flex-col items-center px-1">
                              <span className="text-xs font-black text-white uppercase tracking-wider">{node.city}</span>
                              <span className="text-[10px] text-slate-400">Klik untuk detail</span>
                            </div>
                          </Tooltip>

                          <Popup className="custom-popup min-w-[200px] sm:min-w-[260px]" keepInView={true} autoPanPaddingTopLeft={[20, 120]} autoPanPaddingBottomRight={[20, 20]}>
                            <div className="p-5 space-y-4">
                              <div className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-3">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Profil Ancaman</span>
                                <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider ${
                                  node.level === 'CRITICAL' ? 'bg-red-50 text-red-600' : 'bg-[#1E5EF3]/10 text-[#1E5EF3]'
                                }`}>{node.level === 'CRITICAL' ? 'KRITIS' : 'MODERAT'}</span>
                              </div>
                              
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${node.level === 'CRITICAL' ? 'bg-red-50 text-red-500' : 'bg-[#1E5EF3]/10 text-[#1E5EF3]'}`}>
                                  <span className="material-symbols-outlined text-xl">
                                    {node.level === 'CRITICAL' ? 'security' : 'monitoring'}
                                  </span>
                                </div>
                                <div>
                                  <h4 className="text-base font-black text-slate-900 dark:text-white">{node.city} Hub</h4>
                                </div>
                              </div>
                            </div>
                          </Popup>
                        </Marker>
                      </React.Fragment>
                    );
                  })}

                  <MapControls />
                </MapContainer>
                
                {/* Data Source Badge inside map */}
                <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-sm border border-slate-200/50 dark:border-slate-800/50 z-[1000] flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    SUMBER: PhishTank & BSSN
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Side Panel - 4 cols */}
          <div className="lg:col-span-4 flex flex-col gap-6 lg:gap-8">
            
            {/* Status Card */}
            <div className="bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[2rem] p-6 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 dark:border-white/10 animate-slide-in-up" style={{ animationDelay: '200ms' }}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white font-outfit tracking-tight">Status Nasional</h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Sistem Pemantauan Terpadu</p>
                </div>
                <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">verified_user</span>
                </div>
              </div>
              <div className="space-y-3">
                 <div className="flex justify-between items-center bg-slate-50 dark:bg-white/5 px-4 py-3.5 rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-blue-200 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#1E5EF3] text-lg">monitoring</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Node Aktif</span>
                    </div>
                    <span className="text-base font-black text-[#1E5EF3] dark:text-[#1E5EF3]">{STRATEGIC_NODES.length}</span>
                 </div>
                 <div className="flex justify-between items-center bg-slate-50 dark:bg-white/5 px-4 py-3.5 rounded-2xl border border-slate-100 dark:border-white/10 group hover:border-red-200 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-red-500 text-lg">security</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Insiden Kritis</span>
                    </div>
                    <span className="text-base font-black text-red-500">{THREAT_INTELLIGENCE_DATA.filter(t => t.level === 'CRITICAL').length}</span>
                 </div>
              </div>
            </div>

            {/* Klaster Aktif Card */}
            <div className="bg-white dark:bg-white/5 dark:backdrop-blur-xl rounded-[2rem] p-6 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 dark:border-white/10 flex-1 flex flex-col animate-slide-in-up" style={{ animationDelay: '300ms' }}>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white font-outfit tracking-tight">Zona Kritis</h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Wilayah berisiko tinggi</p>
                </div>
                <div className="px-3 py-1.5 bg-red-50 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100">
                  Live
                </div>
              </div>

              <div className="space-y-5 flex-1">
                {STRATEGIC_NODES.filter(city => city.baseRisk > 0.6).sort((a,b) => b.baseRisk - a.baseRisk).slice(0, 5).map((city, i) => (
                  <div key={i} className="group cursor-pointer animate-slide-in-up" style={{ animationDelay: `${(i + 3) * 150}ms` }}>
                    <div className="flex justify-between items-center mb-2.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${city.baseRisk > 0.8 ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500'} group-hover:scale-110 transition-transform`}>
                           <span className="material-symbols-outlined text-sm">my_location</span>
                        </div>
                        <div>
                          <span className="text-sm font-black text-slate-800 dark:text-slate-200">{city.name}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${city.baseRisk > 0.8 ? 'text-red-500' : 'text-amber-500'}`}>
                        {city.baseRisk > 0.8 ? 'KRITIS' : 'WASPADA'}
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden ml-11 w-[calc(100%-44px)]">
                      <div className={`h-full rounded-full transition-all duration-[1500ms] ease-out ${city.baseRisk > 0.8 ? 'bg-gradient-to-r from-red-400 to-red-600' : 'bg-gradient-to-r from-amber-400 to-amber-500'}`} style={{ width: loading ? '0%' : `${city.baseRisk * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
      <LeafletStyles />
    </div>
  );
};

// -- COMPONENTS --

const RadarOverlay = React.memo(() => (
  <div className="absolute inset-0 z-10 pointer-events-none opacity-[0.06]">
    <div
      className="absolute top-1/2 left-1/2 w-[300%] h-[300%] bg-gradient-to-r from-[#1E5EF3] to-transparent origin-top-left -translate-x-full -translate-y-full"
      style={{ animation: 'radar-spin 12s linear infinite', willChange: 'transform' }}
    ></div>
  </div>
));

RadarOverlay.displayName = 'RadarOverlay';

const MapControls = () => {
  const map = useMap();
  return (
    <div className="absolute bottom-14 left-4 flex flex-col gap-1.5 z-[1000]">
      <button onClick={() => map.zoomIn()} className="w-9 h-9 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-all shadow-sm">
        <span className="material-symbols-outlined text-lg">add</span>
      </button>
      <button onClick={() => map.zoomOut()} className="w-9 h-9 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-all shadow-sm">
        <span className="material-symbols-outlined text-lg">remove</span>
      </button>
      <button onClick={() => map.locate()} className="w-9 h-9 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-white/10 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-all shadow-sm">
        <span className="material-symbols-outlined text-lg">my_location</span>
      </button>
    </div>
  );
};

export default Map;

// CSS Injector for Leaflet
const LeafletStyles = () => (
  <style>{`
    .leaflet-popup-content-wrapper {
      background: white !important;
    }
    .dark .leaflet-popup-content-wrapper {
      background: #1e293b !important;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .leaflet-popup-content { margin: 0 !important; }
    .leaflet-popup-tip { display: none !important; }
    .leaflet-tooltip {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
    }
    .premium-tooltip {
      background: #1e293b !important;
      border: none !important;
      border-radius: 8px !important;
      padding: 6px 12px !important;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2) !important;
      color: white !important;
    }
    .premium-tooltip::before {
      border-top-color: #1e293b !important;
    }
    
    .marker-disk-container {
      position: relative;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .marker-disk {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      z-index: 2;
      transition: transform 0.2s ease;
    }
    .marker-critical {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }
    .marker-moderate {
      background: linear-gradient(135deg, #1E5EF3, #1546B5);
      box-shadow: 0 2px 8px rgba(30, 94, 243, 0.3);
    }
    .custom-tactical-marker:hover .marker-disk {
      transform: scale(1.1);
    }
    .marker-pulse {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: transparent;
      border: 1.5px solid;
      animation: tactical-pulse 2.5s infinite;
      z-index: 1;
    }
    @keyframes tactical-pulse {
      0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0.6; }
      100% { transform: translate(-50%, -50%) scale(1.6); opacity: 0; }
    }
    @keyframes radar-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes slide-in-up {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-slide-in-up {
      animation: slide-in-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      opacity: 0;
    }
  `}</style>
);
