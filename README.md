# React + TypeScript + Vite
<div align="center">
  <h1>🛡️ Phiscope Forensic</h1>
  <p><strong>Professional Web-based Cyber Analytics & Digital Forensics Platform</strong></p>
  
  [![React](https://img.shields.io/badge/React-19.2-blue.svg?style=for-the-badge&logo=react)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-7.3-purple.svg?style=for-the-badge&logo=vite)](https://vitejs.dev/)
  [![Python](https://img.shields.io/badge/Python-3.11+-yellow.svg?style=for-the-badge&logo=python)](https://www.python.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-38B2AC.svg?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
</div>
This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.
---
Currently, two official plugins are available:
## 🚀 Tentang Proyek Ini
**Phiscope Forensic** adalah dasbor analitik keamanan siber canggih yang dirancang untuk mendeteksi ancaman digital, mengidentifikasi percobaan penipuan (scam), serta membedah media manipulatif (AI-generated) melalui antarmuka web yang responsif dan interaktif.
- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
Proyek ini menggabungkan keunggulan Frontend modern (React + Vite) dengan keandalan Backend analisis (Python) untuk memberikan pengalaman intelijen ancaman yang *real-time*.
## React Compiler
---
The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).
## ✨ Fitur Utama
## Expanding the ESLint configuration
- 🔍 **AI Image & Media Detection**: Mendeteksi gambar hasil manipulasi kecerdasan buatan (Deepfake / GenAI) menggunakan integrasi Sightengine.
- 💬 **SMS & Text Spam Analyzer**: Menganalisis teks pesan untuk mengklasifikasikan spam, penipuan, atau *phishing* berdasarkan dataset lokal dan logika *Machine Learning*.
- 🎙️ **Audio Scam Detection**: Memeriksa gelombang audio dan menganalisis polanya untuk mendeteksi percobaan penipuan berbasis suara (*vishing*).
- 🌐 **Threat Intelligence Hub**: Terintegrasi langsung dengan sumber keamanan global seperti VirusTotal untuk memeriksa tautan (URL) berbahaya secara mendalam.
- 🗺️ **Interactive Cyber Map**: Visualisasi pemetaan ancaman siber dan aktivitas mencurigakan dalam bentuk peta interaktif menggunakan Leaflet.js.
- 📊 **Explainability UI**: Antarmuka transparan yang menjelaskan *mengapa* sistem mengategorikan sesuatu sebagai ancaman, memberikan metrik, dan skor kepercayaan (confidence score) yang detail.
If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:
---
```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
## 🛠️ Teknologi yang Digunakan
      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,
### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Framer Motion (Animasi UI)
- **Maps & Charts**: React-Leaflet, Recharts
- **Icons**: Lucide React
      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
### Backend & Integrasi API
- **Server**: Python (Flask / Uvicorn FastAPI)
- **AI Integrations**: Sightengine (Image Detect), Groq API (LLM/Inference)
- **Security Check**: VirusTotal API
---
## ⚙️ Panduan Instalasi & Menjalankan Lokal
Pastikan Anda sudah menginstal **Node.js** dan **Python** di sistem Anda sebelum memulai.
### 1. Kloning Repositori
```bash
git clone https://github.com/username-anda/phiscope-forensic.git
cd phiscope-forensic
```
You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:
### 2. Konfigurasi Environment Variables
Salin file template `.env` untuk mengatur kunci API:
```bash
cp .env.example .env.local
```
*(Buka `.env.local` menggunakan text editor dan isi dengan API Key Anda sendiri)*
```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'
### 3. Instalasi Frontend & Backend
Proyek ini menggunakan `concurrently` untuk mempermudah eksekusi Frontend dan Backend secara bersamaan.
```bash
# Instalasi dependensi modul Frontend
npm install
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
# Instal dependensi Backend Python
cd backend
pip install -r requirements.txt
cd ..
```
## 🚀 Deployment Guide (Netlify)
### 4. Menjalankan Server Development
Jalankan perintah ini di dalam folder utama (*root*) proyek:
```bash
npm run dev
```
Perintah ini akan secara otomatis:
- Menjalankan **Vite Frontend** (biasanya di `http://localhost:5173`)
- Menjalankan **Python Backend**
This project is optimized for deployment on **Netlify**.
---
### 1. Environment Variables
Before deploying, make sure to set the following environment variables in the Netlify Dashboard (**Site settings > Build & deploy > Environment variables**):
## ☁️ Deployment (Netlify & Lainnya)
|
 Key 
|
 Example Value 
|
 Description 
|
|
-----
|
---------------
|
-------------
|
|
`VITE_TRANSCRIBE_BACKEND`
|
`https://your-python-backend.com`
|
 URL of the Faster-Whisper server 
|
|
`VITE_SUPABASE_STORAGE_URL`
|
`https://xyz.supabase.co/...`
|
 Base URL for assets storage 
|
Proyek ini telah dikonfigurasi dan dioptimalkan untuk diunggah ke layanan hosting modern seperti **Netlify**. Konfigurasi lengkap tersedia di dalam file `netlify.toml` yang mencakup:
- Aturan *Routing* SPA (*Single Page Application*).
- Keamanan HTTP Headers (CSP, X-Frame-Options, dll).
### 2. Build Configuration
The `netlify.toml` file handles:
- **SPA Routing**: Rewrites all paths to `index.html` to prevent 404 errors on refresh.
- **Security Headers**: Includes `X-Frame-Options`, `CSP`, and `X-Content-Type-Options` for production hardening.
**Peringatan Deployment:** 
Sistem membaca API dari *Environment Variables*. Jangan unggah file `.env` ke GitHub. Pastikan Anda mengatur rahasia kunci API (VirusTotal, Groq, dll) secara manual di dashboard pengaturan *hosting* Anda.
### 3. Local Development
1. Rename `.env.example` to `.env.local`.
2. Fill in your local values.
3. Run `npm run dev`.
---
*Phiscope Forensic — Professional AI Security Dashboard*
<div align="center">
  <i>Dikembangkan dengan ❤️ untuk Keamanan Digital yang Lebih Baik</i>
</div>
