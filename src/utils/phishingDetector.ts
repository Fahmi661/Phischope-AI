/**
 * ============================================================
 * Phiscope ID — Advanced Phishing URL Detection Engine
 * ============================================================
 * Sistem deteksi multi-layer:
 * Layer 1 — Heuristik lokal (instant, offline)
 * Layer 2 — AI Analysis via Claude API (deep reasoning)
 * Layer 3 — Weighted final verdict
 * ============================================================
 */

export interface PhishingCheckResult {
  score: number;
  detail: string;
  flags: string[];
}

interface HeuristicAnalysis {
  valid: boolean;
  domain: string;
  totalScore: number;
  riskLevel: string;
  flags: string[];
  checkResults: Record<string, PhishingCheckResult>;
  isLegitimate: boolean;
}

interface AIAnalysis {
  aiScore: number;
  finalRisk: string;
  confidence: number;
  phishingTechnique: string;
  targetEntity: string;
  analysis: string;
  redFlags: string[];
  safeIndicators: string[];
  verdict: string;
  recommendation: string;
}

export interface PhishingResult {
  url: string;
  timestamp: string;
  final: {
    score: number;
    riskLevel: string;
    emoji: string;
    color: string;
    label: string;
    confidence: number;
    recommendation: string;
    verdict: string;
  };
  ai: {
    score: number;
    riskLevel: string;
    analysis: string;
    phishingTechnique: string;
    targetEntity: string;
    redFlags: string[];
    safeIndicators: string[];
  } | null;
  heuristic: {
    score: number;
    riskLevel: string;
    domain: string;
    isLegitimate: boolean;
    flags: string[];
    checks: Record<string, PhishingCheckResult>;
  };
  aiAvailable: boolean;
}

// ─────────────────────────────────────────────────────────────
// KONFIGURASI DATABASE
// ─────────────────────────────────────────────────────────────
const DB = {
  suspiciousTLDs: new Set([
    'xyz', 'tk', 'ml', 'ga', 'cf', 'gq', 'pw', 'top', 'click',
    'link', 'online', 'site', 'website', 'live', 'stream', 'download',
    'loan', 'men', 'work', 'party', 'review', 'science', 'trade',
    'win', 'racing', 'date', 'faith', 'cricket', 'bid', 'accountant',
    'icu', 'buzz', 'vip', 'club', 'space', 'cyou', 'bar', 'rest',
    'zip', 'mov', 'nexus', 'wtf', 'exposed', 'fail', 'now',
    // Advanced phishing TLDs — sering lolos deteksi karena terlihat "profesional"
    'team', 'support', 'center', 'help', 'services', 'tech', 'digital',
    'pro', 'solutions', 'group', 'agency', 'systems', 'network', 'cloud',
    'store', 'shop', 'app', 'dev', 'io', 'me', 'info', 'biz', 'life',
    'world', 'zone', 'fun', 'host', 'one', 'run', 'fit', 'quest',
    'cfd', 'sbs', 'boats', 'bond', 'cam', 'monster', 'lat', 'lol',
  ]),

  // TLDs yang BENAR-BENAR terpercaya — tidak perlu ditandai
  trustedTLDs: new Set([
    'com', 'org', 'net', 'edu', 'gov', 'mil',
    'co.id', 'go.id', 'ac.id', 'or.id', 'web.id', 'sch.id',
    'co.uk', 'co.jp', 'co.kr', 'com.au', 'com.sg', 'com.my',
  ]),

  // Kata kunci layanan yang dipakai penipu untuk meniru brand resmi
  fakeServiceKeywords: [
    'business', 'api', 'center', 'support', 'help', 'desk', 'service',
    'official', 'admin', 'portal', 'client', 'customer', 'secure',
    'member', 'update', 'recovery', 'resolution', 'ticket', 'alert',
    'notification', 'system', 'verify', 'verification', 'validate',
    'confirm', 'security', 'signin', 'login', 'access', 'connect',
  ],

  legitDomains: [
    'bca.co.id', 'klikbca.com', 'myBCA.bca.co.id',
    'mandiri.co.id', 'bankmandiri.co.id', 'livinbymandiri.id',
    'bni.co.id', 'bri.co.id', 'cimb.co.id', 'cimbniaga.co.id',
    'danamon.co.id', 'permatabank.com', 'ocbc.id', 'panin.co.id',
    'bankbsi.co.id', 'btn.co.id',
    'ovo.id', 'dana.id', 'gopay.co.id', 'linkaja.id',
    'shopeepay.co.id', 'kredivo.com', 'akulaku.com', 'julo.co.id',
    'tokopedia.com', 'shopee.co.id', 'bukalapak.com', 'lazada.co.id',
    'blibli.com', 'zalora.co.id', 'jd.id', 'orami.co.id',
    'gojek.com', 'grab.com', 'traveloka.com', 'tiket.com',
    'pegipegi.com', 'trivago.co.id', 'booking.com',
    'telkomsel.com', 'indosatooredoo.com', 'xl.co.id',
    'smartfren.com', 'tri.co.id', 'by.u.id',
    'bpjs-kesehatan.go.id', 'pajak.go.id', 'polri.go.id',
    'kpu.go.id', 'kemenkeu.go.id', 'bpk.go.id',
    'google.com', 'gmail.com', 'youtube.com', 'google.co.id',
    'facebook.com', 'instagram.com', 'twitter.com', 'x.com',
    'whatsapp.com', 'telegram.org', 'tiktok.com',
    'amazon.com', 'apple.com', 'microsoft.com', 'outlook.com',
    'paypal.com', 'netflix.com', 'spotify.com', 'linkedin.com',
    'github.com', 'dropbox.com', 'zoom.us', 'reddit.com',
    'wikipedia.org', 'cloudflare.com',
  ],

  urlShorteners: new Set([
    'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'buff.ly',
    'is.gd', 'cli.gs', 'dlvr.it', 'rb.gy', 'cutt.ly', 's.id',
    'v.gd', 'gg.gg', 'adf.ly', 'bc.vc', 'link.tl', 'tiny.cc',
    'shorte.st', 'ouo.io', 'lnkd.in', 'go.to', 'qr.ae',
    'tr.im', 'snip.ly', 'po.st', 'mcaf.ee', 't2m.io',
  ]),

  phishingKeywords: [
    'login', 'signin', 'sign-in', 'log-in', 'logon', 'signon',
    'verify', 'verification', 'validate', 'validation', 'auth',
    'account', 'myaccount', 'user-account', 'member',
    'password', 'passwd', 'reset-password', 'newpassword',
    'credential', 'session', 'token',
    'secure', 'security', 'banking', 'payment', 'transfer',
    'transaction', 'balance', 'invoice', 'billing',
    'credit-card', 'creditcard', 'debitcard', 'cardnumber',
    'cvv', 'pin', 'otp', 'refund', 'cashback', 'deposit',
    'urgent', 'alert', 'warning', 'notice', 'important',
    'suspend', 'suspended', 'blocked', 'limited', 'restriction',
    'expired', 'expire', 'deadline', 'asap',
    'prize', 'winner', 'congratulation', 'reward', 'claim',
    'free', 'bonus', 'promo', 'discount', 'cashprize',
    'support', 'helpdesk', 'customer-service', 'cs-center',
    'update', 'upgrade', 'confirm', 'confirmation',
    'masuk', 'daftar', 'verifikasi', 'konfirmasi', 'akun',
    'hadiah', 'menang', 'klaim', 'transfer', 'pembayaran',
    'kartu', 'rekening', 'sandi', 'kata-sandi', 'pin',
    'suspend', 'diblokir', 'penting', 'segera', 'darurat',
    'gratis', 'bonus', 'promo', 'diskon', 'layanan', 'pusat',
    'petugas', 'bank', 'official', 'apps', 'resolution',
    'undian', 'gebyar', 'kejutan', 'pemenang', 'bantuan',
    'bansos', 'prakerja', 'dana-kaget', 'danakaget', 'tarif',
    'kenaikan', 'migrasi', 'e-form', 'eform', 'pajak-online',
    'layanan-pelanggan', 'tukar-poin', 'poin-bca', 'gebyar-undian',
  ],

  brandNames: [
    'bca', 'mandiri', 'bni', 'bri', 'cimb', 'danamon',
    'permata', 'ocbc', 'panin', 'bsi', 'btn', 'niaga',
    'ovo', 'dana', 'gopay', 'linkaja', 'shopeepay',
    'kredivo', 'akulaku', 'julo',
    'tokopedia', 'shopee', 'bukalapak', 'lazada', 'blibli',
    'zalora', 'jdid',
    'gojek', 'grab', 'traveloka', 'tiket',
    'google', 'gmail', 'youtube', 'facebook', 'instagram',
    'twitter', 'whatsapp', 'telegram', 'tiktok',
    'paypal', 'amazon', 'apple', 'microsoft', 'netflix',
    'spotify', 'linkedin', 'github', 'dropbox',
    'telkomsel', 'indosat', 'ooredoo', 'xlaxiata', 'smartfren', 'tri',
    'bpjs', 'pajak', 'polri', 'kemenkeu', 'brimo', 'livin',
    'office365', 'outlook', 'icbc', 'ocbc', 'visa', 'mastercard',
  ],

  homoglyphMap: {
    'a': new Set(['@', '4', 'ä', 'à', 'á', 'â', 'ã', 'а']),
    'b': new Set(['6', 'ƀ']),
    'c': new Set(['ç', 'с']),
    'e': new Set(['3', 'ë', 'è', 'é', 'ê', 'е', 'ε']),
    'g': new Set(['9', 'q', 'ģ']),
    'i': new Set(['1', 'l', '|', '!', 'í', 'ì', 'î', 'ï', 'і']),
    'l': new Set(['1', 'i', '|', 'ł']),
    'n': new Set(['ñ', 'ń', 'и', 'п']),
    'o': new Set(['0', 'ο', 'о', 'ø', 'ö', 'ò', 'ó', 'ô', 'õ']),
    'p': new Set(['р']),
    'q': new Set(['9', 'g']),
    's': new Set(['5', '$', 'ś', 'š']),
    'u': new Set(['v', 'ü', 'ù', 'ú', 'û']),
    'v': new Set(['u', 'ν']),
    'w': new Set(['vv', 'ω']),
    'x': new Set(['×', 'х']),
    'y': new Set(['ý', 'ÿ', 'у']),
  } as Record<string, Set<string>>,

  suspiciousPorts: new Set([
    '8080', '8443', '3000', '8888', '9090', '4443',
    '8000', '8008', '9999', '3001', '5000', '4000',
  ]),
};

// ─────────────────────────────────────────────────────────────
// UTILITAS
// ─────────────────────────────────────────────────────────────

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i][j - 1], dp[i - 1][j]);
  return dp[m][n];
}

function isLegitimate(domain: string): boolean {
  const d = domain.toLowerCase();
  return DB.legitDomains.some(
    legit => d === legit || d.endsWith('.' + legit)
  );
}

function normalizeURL(rawURL: string): string {
  let url = rawURL.trim();
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url;
}

function calculateEntropy(str: string): number {
  const len = str.length;
  if (len === 0) return 0;
  const frequencies: Record<string, number> = {};
  for (const char of str) frequencies[char] = (frequencies[char] || 0) + 1;
  return Object.values(frequencies).reduce((sum, f) => {
    const p = f / len;
    return sum - p * Math.log2(p);
  }, 0);
}

// ─────────────────────────────────────────────────────────────
// MODUL PEMERIKSAAN
// ─────────────────────────────────────────────────────────────

const checks = {
  suspiciousTLD(domain: string) {
    // Extract full TLD (handle co.id, go.id, etc.)
    const parts = domain.split('.');
    const tld = parts.slice(-1)[0];
    const fullTld = parts.length >= 3 ? parts.slice(-2).join('.') : tld;
    
    // Skip scoring for trusted TLDs
    if (DB.trustedTLDs.has(tld) || DB.trustedTLDs.has(fullTld)) {
      return { name: 'suspicious_tld', score: 0, flags: [], detail: `TLD ".${tld}" terpercaya` };
    }
    
    const hit = DB.suspiciousTLDs.has(tld);
    const extremeTLDs = new Set(['xyz', 'ru', 'cc', 'top', 'click', 'team', 'support', 'center']);
    let score = hit ? 20 : 0;
    if (extremeTLDs.has(tld)) score += 15;

    let specificDetail = hit ? `TLD ".${tld}" sering dipakai untuk phishing` : `TLD ".${tld}" relatif normal`;
    if (tld === 'xyz') specificDetail = `Ekstensi ".xyz" sangat dicurigai karena sering digunakan dalam kampanye serangan siber`;

    return {
      name: 'suspicious_tld',
      score,
      flags: hit ? [`SUSPICIOUS_TLD_.${tld}`] : [],
      detail: specificDetail,
    };
  },

  ipAddress(domain: string) {
    const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(domain);
    const ipv6 = /^\[?[0-9a-fA-F:]+\]?$/.test(domain);
    const hit = ipv4 || ipv6;
    return {
      name: 'ip_address',
      score: hit ? 55 : 0,
      flags: hit ? ['IP_ADDRESS_AS_DOMAIN', 'MALWARE_DIST_RISK'] : [],
      detail: hit ? `Domain menggunakan alamat IP langsung (${domain}) — Tanda utama link Malware atau Botnet` : 'Domain menggunakan hostname normal',
    };
  },

  urlLength(url: string) {
    const len = url.length;
    const score = len > 200 ? 25 : len > 150 ? 18 : len > 100 ? 10 : 0;
    return {
      name: 'url_length',
      score,
      flags: score > 0 ? [`LONG_URL_${len}_CHARS`] : [],
      detail: `Panjang URL: ${len} karakter${score > 0 ? ' (mencurigakan)' : ''}`,
    };
  },

  subdomainCount(domain: string) {
    const parts = domain.split('.');
    const count = parts.length - 2;
    const score = count >= 4 ? 25 : count >= 3 ? 15 : count >= 2 ? 5 : 0;
    return {
      name: 'subdomain_count',
      score,
      flags: count >= 2 ? [`SUBDOMAIN_DEPTH_${count}`] : [],
      detail: `Subdomain level: ${count}${score > 0 ? ' (mencurigakan)' : ''}`,
    };
  },

  specialChars(domain: string) {
    const flags = [];
    let score = 0;
    const dashCount = (domain.match(/-/g) || []).length;
    if (dashCount >= 3) { score += 10; flags.push('MULTIPLE_DASHES'); }
    if (/--/.test(domain)) { score += 10; flags.push('CONSECUTIVE_DASHES'); }
    return {
      name: 'special_chars',
      score: Math.min(score, 20),
      flags,
      detail: flags.length ? `Karakter khusus mencurigakan (${dashCount} tanda hubung)` : 'Karakter domain normal',
    };
  },

  phishingKeywords(domain: string, path: string) {
    const haystack = (domain + path).toLowerCase();
    const found = DB.phishingKeywords.filter(kw => haystack.includes(kw));
    const unique = [...new Set(found)];
    const score = Math.min(unique.length * 10, 40);
    return {
      name: 'phishing_keywords',
      score,
      flags: unique.map(k => `KW_${k.toUpperCase().replace(/-/g, '_')}`),
      detail: unique.length ? `Kata kunci phishing: "${unique.slice(0, 5).join('", "')}"` : 'Tidak ada kata kunci phishing terdeteksi',
    };
  },

  brandImpersonation(domain: string) {
    if (isLegitimate(domain)) return { name: 'brand_impersonation', score: 0, flags: [], detail: 'Domain sah — tidak ada impersonasi' };
    const domainClean = domain.replace(/\./g, '-').toLowerCase();
    const found = DB.brandNames.filter(brand => domainClean.includes(brand));

    // Check for combined patterns like brand-verify or brand-support
    const isCompounded = found.some(brand => {
      const regex = new RegExp(`(${brand}-|-${brand})`);
      return regex.test(domainClean);
    });

    // High-value targets (financial, messaging) get harsher scoring
    const highValueBrands = new Set(['bca', 'mandiri', 'bri', 'bni', 'whatsapp', 'instagram', 'google', 'facebook', 'paypal', 'apple', 'tokopedia', 'shopee', 'dana', 'ovo', 'gopay', 'grab', 'gojek', 'telegram', 'brimo', 'livin']);
    const isHighValue = found.some(b => highValueBrands.has(b));

    let score = Math.min(found.length * 25, 60);
    if (isCompounded) score += 20;
    if (isHighValue) score += 15;

    return {
      name: 'brand_impersonation',
      score: Math.min(score, 90),
      flags: found.map(b => `IMPERSONATING_${b.toUpperCase()}`),
      detail: found.length ? `Kemungkinan menyamar sebagai: ${found.join(', ')}` : 'Tidak ada indikasi impersonasi brand',
    };
  },

  typosquatting(domain: string) {
    if (isLegitimate(domain)) return { name: 'typosquatting', score: 0, flags: [], detail: 'Domain sah' };
    const parts = domain.split('.');
    const domainName = parts.slice(0, -1).join('.');
    let minDist = Infinity;
    let closest = '';

    for (const legit of DB.legitDomains) {
      const legitName = legit.split('.').slice(0, -1).join('.');
      if (Math.abs(domainName.length - legitName.length) > 4) continue;
      const d = levenshtein(domainName, legitName);
      if (d < minDist) { minDist = d; closest = legit; }
    }

    const score = minDist === 1 ? 50 : minDist === 2 ? 30 : minDist === 3 ? 12 : 0;
    return {
      name: 'typosquatting',
      score,
      flags: score > 0 ? [`TYPOSQUAT_NEAR_${closest.toUpperCase().replace(/\./g, '_')}_DIST_${minDist}`] : [],
      detail: score > 0 ? `Kemungkinan typosquatting domain "${closest}" (jarak edit: ${minDist})` : 'Tidak terdeteksi typosquatting',
    };
  },

  homoglyphs(domain: string) {
    const suspicious: string[] = [];
    const isPunycode = domain.toLowerCase().includes('xn--');

    for (const char of domain) {
      for (const [orig, subs] of Object.entries(DB.homoglyphMap)) {
        if (subs.has(char)) suspicious.push(`'${char}'→'${orig}'`);
      }
    }

    let score = Math.min(suspicious.length * 12, 30);
    const flags = [];
    if (suspicious.length) flags.push('HOMOGLYPH_CHARS_DETECTED');
    if (isPunycode) {
      score += 40;
      flags.push('PUNYCODE_DETECTION');
    }

    return {
      name: 'homoglyphs',
      score: Math.min(score, 65),
      flags,
      detail: isPunycode
        ? `Punycode (xn--) terdeteksi! Teknik klasik untuk menyamar sebagai domain lain.`
        : (suspicious.length ? `Karakter homoglyph: ${suspicious.join(', ')}` : 'Tidak ada homoglyph terdeteksi'),
    };
  },

  suspiciousPort(parsedURL: URL) {
    const port = parsedURL.port;
    if (!port) return { name: 'suspicious_port', score: 0, flags: [], detail: 'Port standar (80/443)' };
    const hit = DB.suspiciousPorts.has(port);
    return {
      name: 'suspicious_port',
      score: hit ? 20 : 10,
      flags: [`NON_STANDARD_PORT_${port}`],
      detail: `Menggunakan port non-standar: ${port}${hit ? ' (sangat mencurigakan)' : ''}`,
    };
  },

  atSymbol(url: string) {
    const hit = url.includes('@');
    return {
      name: 'at_symbol',
      score: hit ? 30 : 0,
      flags: hit ? ['AT_SYMBOL_URL_TRICK'] : [],
      detail: hit ? 'URL mengandung "@" — teknik klasik untuk menyembunyikan domain asli!' : 'Tidak ada simbol @',
    };
  },

  urlShortener(domain: string) {
    const hit = DB.urlShorteners.has(domain);
    return {
      name: 'url_shortener',
      score: hit ? 20 : 0,
      flags: hit ? ['URL_SHORTENER_USED'] : [],
      detail: hit ? 'Menggunakan URL shortener — URL asli tersembunyi!' : 'Bukan URL shortener',
    };
  },

  redirectParams(url: string) {
    const patterns = ['redirect=', 'url=', 'return=', 'rurl=', 'dest=', 'destination=', 'go=', 'out=', 'redir=', 'goto=', 'next=', 'link='];
    const found = patterns.filter(p => url.toLowerCase().includes(p));
    const score = Math.min(found.length * 12, 25);
    return {
      name: 'redirect_params',
      score,
      flags: found.map(f => `REDIRECT_PARAM_${f.replace('=', '').toUpperCase()}`),
      detail: found.length ? `Parameter redirect: ${found.join(', ')}` : 'Tidak ada parameter redirect',
    };
  },

  httpsCheck(parsedURL: URL) {
    const isHTTPS = parsedURL.protocol === 'https:';
    return {
      name: 'https_check',
      score: isHTTPS ? 0 : 15,
      flags: isHTTPS ? [] : ['NO_HTTPS'],
      detail: isHTTPS ? 'Menggunakan HTTPS (terenkripsi) — BUKAN jaminan aman!' : 'HTTP tanpa enkripsi — data bisa disadap',
    };
  },

  encodedChars(url: string) {
    const encoded = (url.match(/%[0-9A-Fa-f]{2}/g) || []).length;
    const doubleEnc = url.includes('%25');
    let score = 0;
    const flags = [];
    if (encoded > 5) { score += 15; flags.push(`EXCESSIVE_ENCODING_${encoded}`); }
    if (doubleEnc) { score += 15; flags.push('DOUBLE_ENCODING'); }
    return {
      name: 'encoded_chars',
      score: Math.min(score, 25),
      flags,
      detail: encoded > 0 ? `Karakter ter-encode: ${encoded}${doubleEnc ? ', double-encoding terdeteksi!' : ''}` : 'Encoding URL normal',
    };
  },

  randomDomainPattern(domain: string) {
    const domainName = domain.split('.').slice(0, -1).join('.');
    const entropy = calculateEntropy(domainName);
    const flags = [];
    let score = 0;

    if (entropy > 3.8 && domainName.length > 10) { score += 40; flags.push('DGA_ENTROPY_HIGH'); }
    else if (entropy > 3.4) { score += 20; flags.push('SUSPICIOUS_ENTROPY'); }

    const digitRatio = (domainName.match(/\d/g) || []).length / (domainName.length || 1);
    if (digitRatio > 0.3) { score += 15; flags.push('HIGH_DIGIT_RATIO'); }
    if (/[a-z]{18,}/.test(domainName)) { score += 15; flags.push('LONG_RANDOM_STRING'); }
    if (/[bcdfghjklmnpqrstvwxyz]{7,}/.test(domainName)) { score += 15; flags.push('CONSONANT_CLUSTER'); }

    return {
      name: 'random_domain',
      score: Math.min(score, 60),
      flags,
      detail: flags.length ? `Pola domain acak/DGA terdeteksi (Entropy: ${entropy.toFixed(2)})` : 'Pola domain normal',
    };
  },

  suspiciousExtension(parsedURL: URL) {
    const exts = ['.exe', '.msi', '.zip', '.rar', '.iso', '.dmg', '.pkg', '.apk', '.bat', '.sh', '.vbs', '.js', '.scr'];
    const path = parsedURL.pathname.toLowerCase();
    const found = exts.filter(e => path.endsWith(e) || path.includes(e + '?'));
    const isPayload = found.some(e => ['.exe', '.msi', '.apk', '.zip', '.iso'].includes(e));

    return {
      name: 'suspicious_extension',
      score: isPayload ? 65 : (found.length > 0 ? 30 : 0),
      flags: found.map(e => `MALWARE_PAYLOAD_${e.replace('.', '').toUpperCase()}`),
      detail: found.length ? `Payload berbahaya terdeteksi: ${found.join(', ')}` : 'Ekstensi file normal',
    };
  },

  brandInSubdomain(domain: string) {
    if (isLegitimate(domain)) return { name: 'brand_subdomain', score: 0, flags: [], detail: 'Domain sah' };
    const parts = domain.split('.');
    if (parts.length <= 2) return { name: 'brand_subdomain', score: 0, flags: [], detail: 'Tidak ada subdomain' };
    const subdomain = parts.slice(0, -2).join('.');
    const found = DB.brandNames.filter(b => subdomain.includes(b));
    const score = Math.min(found.length * 20, 30);
    return {
      name: 'brand_subdomain',
      score,
      flags: found.map(b => `BRAND_IN_SUBDOMAIN_${b.toUpperCase()}`),
      detail: found.length ? `Brand "${found.join(', ')}" dipakai di subdomain untuk menipu!` : 'Tidak ada brand di subdomain',
    };
  },

  multiLegitDomain(url: string) {
    const lower = url.toLowerCase();
    let domain = '';
    try {
      domain = new URL(normalizeURL(url)).hostname;
    } catch { return { name: 'multi_legit_domain', score: 0, flags: [], detail: 'URL tidak valid' }; }

    const isLegit = isLegitimate(domain);
    const found = DB.legitDomains.filter(d => lower.includes(d.split('.')[0]) && !isLegit);
    const unique = [...new Set(found.map(d => d.split('.')[0]))];
    const score = Math.min(unique.length * 8, 15);
    return {
      name: 'multi_legit_domain',
      score,
      flags: unique.map(b => `LEGIT_BRAND_IN_URL_${b.toUpperCase()}`),
      detail: unique.length ? `Nama brand sah dalam URL non-sah: ${unique.join(', ')}` : 'Tidak ada penyalahgunaan nama domain sah',
    };
  },

  pathDepth(parsedURL: URL) {
    const depth = parsedURL.pathname.split('/').filter(Boolean).length;
    const score = depth > 6 ? 10 : depth > 4 ? 5 : 0;
    return {
      name: 'path_depth',
      score,
      flags: depth > 4 ? [`PATH_DEPTH_${depth}`] : [],
      detail: `Kedalaman path: ${depth} level`,
    };
  },

  // NEW CHECK: Detect fake service domains (brand + service keyword pattern)
  // e.g., whatsapp-business-api.team, login-bca.security-update.id
  fakeServiceDomain(domain: string) {
    if (isLegitimate(domain)) return { name: 'fake_service_domain', score: 0, flags: [], detail: 'Domain sah' };
    
    const domainFull = domain.toLowerCase();
    const domainParts = domainFull.replace(/\./g, '-').split('-');
    
    const foundBrands = DB.brandNames.filter(brand => domainFull.includes(brand));
    const foundServiceKw = DB.fakeServiceKeywords.filter(kw => domainParts.some(p => p === kw || p.includes(kw)));
    
    // The key insight: a REAL whatsapp URL is whatsapp.com.
    // A FAKE one is whatsapp-business-api.team — brand + service words + unusual TLD.
    // If we see brand + service keyword together on a non-legit domain, it's almost certainly phishing.
    const hasBrandAndService = foundBrands.length > 0 && foundServiceKw.length > 0;
    
    let score = 0;
    const flags: string[] = [];
    
    if (hasBrandAndService) {
      // This is the strongest signal: "whatsapp" + "business" + "api" on a non-whatsapp.com domain
      score = 55 + Math.min(foundServiceKw.length * 10, 30);
      flags.push('FAKE_SERVICE_DOMAIN');
      flags.push(`BRAND_${foundBrands[0].toUpperCase()}_WITH_SERVICE_KW`);
      foundServiceKw.forEach(kw => flags.push(`SERVICE_KW_${kw.toUpperCase()}`));
    } else if (foundServiceKw.length >= 2) {
      // Multiple service keywords without brand is also suspicious
      score = 20;
      flags.push('MULTIPLE_SERVICE_KEYWORDS');
    }
    
    return {
      name: 'fake_service_domain',
      score: Math.min(score, 85),
      flags,
      detail: hasBrandAndService 
        ? `Domain palsu menggabungkan merek "${foundBrands.join(', ')}" dengan kata layanan "${foundServiceKw.join(', ')}" untuk menipu` 
        : (foundServiceKw.length >= 2 ? `Banyak kata layanan terdeteksi: ${foundServiceKw.join(', ')}` : 'Pola domain normal'),
    };
  },
};

// ─────────────────────────────────────────────────────────────
// RISK LEVEL & LABEL
// ─────────────────────────────────────────────────────────────

function getSecurityLevel(safetyScore: number): string {
  if (safetyScore <= 25) return 'BERBAHAYA';
  if (safetyScore <= 50) return 'TINGGI';
  if (safetyScore <= 75) return 'SEDANG';
  if (safetyScore <= 90) return 'RENDAH';
  return 'AMAN';
}

function getRiskLabel(level: string) {
  const map: Record<string, { emoji: string, color: string, label: string }> = {
    BERBAHAYA: { emoji: '🚨', color: '#ef4444', label: 'BERBAHAYA' },
    TINGGI: { emoji: '⚠️', color: '#f97316', label: 'RISIKO TINGGI' },
    SEDANG: { emoji: '⚡', color: '#eab308', label: 'RISIKO SEDANG' },
    RENDAH: { emoji: '✅', color: '#22c55e', label: 'RISIKO RENDAH' },
    AMAN: { emoji: '🛡️', color: '#10b981', label: 'AMAN' },
  };
  return map[level] || map.AMAN;
}

function getRecommendation(level: string): string {
  const tips: Record<string, string> = {
    BERBAHAYA: '🚨 JANGAN klik link ini! Situs ini terdeteksi sebagai phishing. Laporkan ke Kominfo/CISSReC dan hapus pesan tersebut.',
    TINGGI: '⚠️ Sangat mencurigakan. Hindari mengklik, jangan masukkan data apapun. Verifikasi lewat saluran resmi.',
    SEDANG: '⚡ Ada beberapa indikator mencurigakan. Verifikasi domain melalui website/aplikasi resmi sebelum mengklik.',
    RENDAH: '✅ Tampak relatif aman, namun tetap waspada. Jangan masukkan data sensitif jika tidak yakin.',
    AMAN: '🛡️ Tidak terdeteksi indikator phishing. Tetap selalu waspada — tidak ada sistem yang 100% sempurna.',
  };
  return tips[level];
}

// ─────────────────────────────────────────────────────────────
// LAYER 1: HEURISTIK ANALISIS
// ─────────────────────────────────────────────────────────────

function heuristicAnalyze(url: string) {
  let parsedURL: URL;
  try {
    parsedURL = new URL(normalizeURL(url));
  } catch {
    return {
      valid: false,
      error: 'URL tidak valid — format salah',
      totalScore: 100,
      riskLevel: 'BERBAHAYA',
      flags: ['INVALID_URL'],
      checkResults: {} as Record<string, PhishingCheckResult>,
      domain: '',
      isLegitimate: false
    };
  }

  const domain = parsedURL.hostname.toLowerCase();
  const path = parsedURL.pathname + parsedURL.search;

  const allChecks = [
    checks.suspiciousTLD(domain),
    checks.ipAddress(domain),
    checks.urlLength(url),
    checks.subdomainCount(domain),
    checks.specialChars(domain),
    checks.phishingKeywords(domain, path),
    checks.brandImpersonation(domain),
    checks.typosquatting(domain),
    checks.homoglyphs(domain),
    checks.suspiciousPort(parsedURL),
    checks.atSymbol(url),
    checks.urlShortener(domain),
    checks.redirectParams(url),
    checks.httpsCheck(parsedURL),
    checks.encodedChars(url),
    checks.randomDomainPattern(domain),
    checks.suspiciousExtension(parsedURL),
    checks.brandInSubdomain(domain),
    checks.multiLegitDomain(url),
    checks.pathDepth(parsedURL),
    checks.fakeServiceDomain(domain),
  ];

  const checkResults: Record<string, PhishingCheckResult> = {};
  let totalScore = 0;
  const allFlags: string[] = [];

  for (const c of allChecks) {
    checkResults[c.name] = { score: c.score, detail: c.detail, flags: c.flags };
    totalScore += c.score;
    allFlags.push(...c.flags);
  }

  const isLegit = isLegitimate(domain);
  if (isLegit) {
    // Legitimate domains get a STRONG discount — prevents false positives
    totalScore = Math.max(0, totalScore - 80);
  }

  // ─── COMPOUND RISK MULTIPLIER ─────────────────────────────
  // Multiple weak signals together = much stronger signal.
  // This catches "halus" phishing that has many small red flags.
  if (!isLegit) {
    const activeCheckCount = allChecks.filter(c => c.score > 0).length;
    const hasBrandFlag = allFlags.some(f => f.startsWith('IMPERSONATING_') || f.startsWith('BRAND_IN_SUBDOMAIN_') || f === 'FAKE_SERVICE_DOMAIN');
    const hasKwFlag = allFlags.some(f => f.startsWith('KW_'));
    const hasTldFlag = allFlags.some(f => f.startsWith('SUSPICIOUS_TLD_'));
    const hasRandomFlag = allFlags.some(f => f.startsWith('DGA_') || f === 'SUSPICIOUS_ENTROPY' || f === 'HIGH_DIGIT_RATIO');
    const hasDashFlag = allFlags.some(f => f === 'MULTIPLE_DASHES' || f === 'CONSECUTIVE_DASHES') || (domain.split('-').length >= 3);
    const hasCriticalFlag = allFlags.some(f => f.includes('OTP') || f.includes('DATA_SENSITIVE') || f.includes('PAYLOAD'));

    // EXPONENTIAL PENALTY: Combinations of critical factors
    if (hasBrandFlag && (hasKwFlag || hasCriticalFlag)) {
      totalScore = Math.max(totalScore, 85); // Critical: Brand + (KW or OTP)
    }
    
    // If 3+ checks fire AND brand impersonation is one of them, boost heavily
    if (activeCheckCount >= 3 && hasBrandFlag) {
      totalScore = Math.max(totalScore, 70);
    }
    
    // Brand + keywords + suspicious TLD = guaranteed danger
    if (hasBrandFlag && hasKwFlag && hasTldFlag) {
      totalScore = Math.max(totalScore, 95);
    }

    // CRITICAL HARDCODE: Link + OTP/Personal Data
    if ((hasKwFlag && hasCriticalFlag) || (allFlags.includes('AT_SYMBOL_URL_TRICK') && hasCriticalFlag)) {
      totalScore = Math.max(totalScore, 98);
    }

    // NEW RULE: Suspicious TLD (.xyz, .top, etc) + (Random Pattern OR Multiple Dashes) = Escalation to DANGER
    if (hasTldFlag && (hasRandomFlag || hasDashFlag)) {
      totalScore = Math.max(totalScore, 78);
    }
    // Fake service domain pattern alone is very strong
    if (allFlags.includes('FAKE_SERVICE_DOMAIN')) {
      totalScore = Math.max(totalScore, 75);
    }
    // 5+ active checks = escalate regardless
    if (activeCheckCount >= 5) {
      totalScore = Math.round(totalScore * 1.2);
    }
  }

  totalScore = Math.max(0, Math.min(100, Math.round(totalScore)));

  // CONVERT TO SAFETY SCORE (100 is safe, 0 is dangerous)
  const safetyScore = 100 - totalScore;

  return {
    valid: true,
    domain,
    totalScore: safetyScore, // Now returning safety score
    riskLevel: getSecurityLevel(safetyScore),
    flags: allFlags,
    checkResults,
    isLegitimate: isLegit,
  };
}

// ─────────────────────────────────────────────────────────────
// LAYER 2: VIRUSTOTAL API INTEGRATION
// ─────────────────────────────────────────────────────────────

async function vtAnalyze(url: string, apiKey: string) {
  if (!apiKey) return null;

  try {
    const urlId = btoa(url).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(`https://www.virustotal.com/api/v3/urls/${urlId}`, {
      method: 'GET',
      headers: {
        'x-apikey': apiKey,
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 404) {
         return {
            aiScore: 0,
            finalRisk: "RENDAH",
            confidence: 50,
            phishingTechnique: "Tidak diketahui",
            targetEntity: "Tidak ada",
            analysis: "URL belum terdaftar di database VirusTotal. Analisis ini bergantung sepenuhnya pada mesin heuristik lokal kami.",
            redFlags: [],
            safeIndicators: ["Belum ada laporan negatif di VirusTotal"],
            verdict: "Tetap waspada, URL baru atau belum pernah dipindai sebelumnya.",
            recommendation: "Periksa kembali domain secara manual. Jika mencurigakan, hindari memasukkan data sensitif."
         };
      }
      throw new Error(`VirusTotal API Error: ${response.status}`);
    }

    const data = await response.json();
    const attr = data.data.attributes;
    const stats = attr.last_analysis_stats;
    const maliciousCount = stats.malicious;
    const suspiciousCount = stats.suspicious;
    const totalMalicious = maliciousCount + suspiciousCount;
    
    // Calculate a more sensitive score
    // Even 1 malicious hit on VirusTotal is a HUGE red flag for new phishing sites
    let aiScore = 0;
    if (totalMalicious >= 5) aiScore = 95;
    else if (totalMalicious >= 3) aiScore = 85;
    else if (totalMalicious >= 1) aiScore = 75; // Escalated: 1 hit is enough to warn strongly
    else if (attr.total_votes && attr.total_votes.harmless < attr.total_votes.malicious) aiScore = 40; // Community votes
    
    let finalRisk = "AMAN";
    let verdict = "URL ini terpantau aman oleh mayoritas vendor keamanan di VirusTotal.";
    const totalCount = stats.malicious + stats.suspicious + stats.harmless + stats.undetected;
    let analysis = `Hasil pemindaian VirusTotal: ${maliciousCount} dari ${totalCount} vendor keamanan menandai URL ini berbahaya.`;
    
    if (aiScore >= 80 || maliciousCount >= 3) {
      finalRisk = "BERBAHAYA";
      verdict = "URL ini positif terdeteksi berbahaya oleh VirusTotal.";
      analysis += " Sebagian besar mesin keamanan mengklasifikasikan ini sebagai ancaman serius (Phishing/Malware).";
    } else if (aiScore >= 40 || maliciousCount >= 1) {
      finalRisk = "SEDANG";
      verdict = "Beberapa vendor keamanan mencurigai URL ini.";
      analysis += " Ada indikasi risiko. Mungkin situs baru atau dilaporkan secara terbatas.";
    }

    const redFlags = [];
    if (maliciousCount > 0) redFlags.push(`${maliciousCount} Vendor keamanan mendeteksi ancaman`);

    return {
      aiScore,
      finalRisk,
      confidence: 90,
      phishingTechnique: maliciousCount > 0 ? "Malicious URL (Terdeteksi VT)" : "Tidak terdeteksi",
      targetEntity: "Bervariasi",
      analysis,
      redFlags,
      safeIndicators: maliciousCount === 0 ? ["0 Deteksi vendor di VirusTotal"] : [],
      verdict,
      recommendation: finalRisk === "BERBAHAYA" ? "Segera tutup halaman ini dan hapus link tersebut." : "Lanjutkan dengan hati-hati."
    };
  } catch (err: unknown) {
    console.error("VirusTotal Check Failed:", err);
    return null;
  }
}

// Removed old Claude aiAnalyze function

// ─────────────────────────────────────────────────────────────
// LAYER 3: COMBINED VERDICT
// ─────────────────────────────────────────────────────────────

function combineResults(url: string, heuristic: HeuristicAnalysis, ai: AIAnalysis | null): PhishingResult {
  let finalScore, finalRisk;

  if (ai) {
    // If AI (VirusTotal) reports 0 but the URL is "Unknown" (404), trust Heuristic more
    const isUnknown = ai.safeIndicators.some(s => s.includes("Belum ada laporan"));
    let combinedRiskScore;
    
    if (isUnknown && (100 - heuristic.totalScore) > 70) {
        // For new/unknown URLs that look like phishing, don't let the 0 score from AI dilute the risk
        combinedRiskScore = Math.round(((100 - heuristic.totalScore) * 0.85) + (ai.aiScore * 0.15));
    } else {
        combinedRiskScore = Math.round(((100 - heuristic.totalScore) * 0.35) + (ai.aiScore * 0.65));
    }
    
    finalScore = 100 - combinedRiskScore;
    finalRisk = finalScore <= 25 ? 'BERBAHAYA' : ai.finalRisk;
  } else {
    finalScore = heuristic.totalScore;
    finalRisk = heuristic.riskLevel;
  }

  finalScore = Math.max(0, Math.min(100, finalScore));
  const label = getRiskLabel(finalRisk);

  return {
    url,
    timestamp: new Date().toISOString(),
    final: {
      score: finalScore,
      riskLevel: finalRisk,
      ...label,
      confidence: ai?.confidence ?? 70,
      recommendation: ai?.recommendation || getRecommendation(finalRisk),
      verdict: ai?.verdict || getRecommendation(finalRisk),
    },
    ai: ai
      ? {
        score: ai.aiScore,
        riskLevel: ai.finalRisk,
        analysis: ai.analysis,
        phishingTechnique: ai.phishingTechnique,
        targetEntity: ai.targetEntity,
        redFlags: ai.redFlags || [],
        safeIndicators: ai.safeIndicators || [],
      }
      : null,
    heuristic: {
      score: heuristic.totalScore,
      riskLevel: heuristic.riskLevel,
      domain: heuristic.domain,
      isLegitimate: heuristic.isLegitimate,
      flags: heuristic.flags,
      checks: heuristic.checkResults,
    },
    aiAvailable: !!ai,
  };
}

// ─────────────────────────────────────────────────────────────
// MAIN EXPORT (SUDAH DIPERBAIKI)
// ─────────────────────────────────────────────────────────────

export async function detectPhishing(url: string, options: { useAI?: boolean, apiKey?: string, onHeuristicDone?: (h: { valid: boolean; totalScore: number; riskLevel: string; flags: string[]; domain: string; isLegitimate: boolean; checkResults: Record<string, PhishingCheckResult> }) => void } = {}) {
  const { useAI = true, apiKey = '', onHeuristicDone = undefined } = options;

  const heuristic = heuristicAnalyze(url);

  if (typeof onHeuristicDone === 'function') {
    onHeuristicDone(heuristic);
  }

  if (!heuristic.valid) {
    return combineResults(url, heuristic, null);
  }

  const ai = (useAI && apiKey) ? await vtAnalyze(url, apiKey) : null;

  return combineResults(url, heuristic, ai);
}

export function detectPhishingFast(url: string): PhishingResult {
  const heuristic = heuristicAnalyze(url);
  return combineResults(url, heuristic, null);
}

export async function detectPhishingBatch(urls: string[], options = {}) {
  return Promise.all(urls.map(url => detectPhishing(url, options)));
}
