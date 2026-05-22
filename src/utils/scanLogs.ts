export interface ScanLog {
  id: string;
  timestamp: string;
  type: 'link' | 'chat' | 'image' | 'voice';
  result: 'safe' | 'medium' | 'high';
  detail: string;
  category: string;
}

const STORAGE_KEY = 'cybershield_scan_logs';

export const saveScanLog = (log: Omit<ScanLog, 'id' | 'timestamp'>) => {
  const logs = getScanLogs();
  const newLog: ScanLog = {
    ...log,
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newLog, ...logs]));
  return newLog;
};

export const getScanLogs = (): ScanLog[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) return JSON.parse(data);

  // Seed Data Awal agar Dashboard tidak kosong saat pertama dibuka
  const seedData: ScanLog[] = [
    { id: '1', timestamp: new Date(Date.now() - 3600000).toISOString(), type: 'link', result: 'high', detail: 'https://bank-mandiri-verify.com/login', category: 'Phishing Detected' },
    { id: '2', timestamp: new Date(Date.now() - 7200000).toISOString(), type: 'image', result: 'high', detail: 'deepfake_face_profile.jpg', category: 'Neural Synthesis' },
    { id: '3', timestamp: new Date(Date.now() - 10800000).toISOString(), type: 'chat', result: 'medium', detail: 'Pemenang undian Shopee 100jt...', category: 'Suspicious Messaging' },
    { id: '4', timestamp: new Date(Date.now() - 14400000).toISOString(), type: 'link', result: 'safe', detail: 'https://shopee.co.id/flash-sale', category: 'Safe Link' },
    { id: '5', timestamp: new Date(Date.now() - 86400000).toISOString(), type: 'voice', result: 'medium', detail: 'voice_note_urgent.mp3', category: 'Voice Anomaly' },
  ];
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
  return seedData;
};

export const clearScanLogs = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getScanStats = () => {
  const logs = getScanLogs();
  return {
    total: logs.length,
    high: logs.filter(l => l.result === 'high').length,
    medium: logs.filter(l => l.result === 'medium').length,
    safe: logs.filter(l => l.result === 'safe').length,
    byType: {
      link: logs.filter(l => l.type === 'link').length,
      chat: logs.filter(l => l.type === 'chat').length,
      image: logs.filter(l => l.type === 'image').length,
      voice: logs.filter(l => l.type === 'voice').length,
    }
  };
};
