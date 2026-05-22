"""
Phiscope Audio Transcription Backend
Real speech-to-text using faster-whisper + FastAPI
"""

import os
import uuid
import time
import tempfile
import logging
from pathlib import Path
from contextlib import asynccontextmanager

import httpx
from dotenv import load_dotenv

# Load .env from root directory
load_dotenv(Path(__file__).parent.parent / ".env")

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from dataset_loader import score_transcript

# ── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
log = logging.getLogger(__name__)

# ── Config ────────────────────────────────────────────────────────────────────
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL   = os.getenv("GROQ_MODEL", "whisper-large-v3")
MAX_FILE_MB  = int(os.getenv("MAX_FILE_MB", "25"))  # Groq limit is 25MB

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".ogg", ".webm", ".flac", ".aac"}
ALLOWED_MIMETYPES  = {
    "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav",
    "audio/mp4", "audio/m4a", "audio/ogg", "audio/webm",
    "audio/flac", "audio/aac", "audio/x-m4a", "video/webm",
}

# ── Global model holder ───────────────────────────────────────────────────────
whisper_model = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan events."""
    if not GROQ_API_KEY:
        log.warning("⚠️ GROQ_API_KEY tidak ditemukan. Fitur transkripsi mungkin gagal.")
    else:
        log.info(f"✅ Backend dikonfigurasi menggunakan Groq Cloud ({GROQ_MODEL})")
    yield
    log.info("Server shutting down.")


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Phiscope Transcription API",
    description="Real-time audio transcription using faster-whisper",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Schemas ───────────────────────────────────────────────────────────────────
class TranscriptResponse(BaseModel):
    success: bool
    transcript: str
    language: str
    duration: float
    segments: list[dict] = []
    model: str


class ErrorResponse(BaseModel):
    success: bool
    error: str
    detail: str = ""


class ChatRequest(BaseModel):
    text: str


class ChatResponse(BaseModel):
    success: bool
    dataset_score: int
    risk_level: str
    matched_patterns: list[str]
    matched_categories: dict
    ai_analysis: str = ""
    ai_risk_score: int = 0
    error: str = ""


# ── Helpers ───────────────────────────────────────────────────────────────────
def validate_audio_file(file: UploadFile) -> None:
    """Raise HTTPException for invalid files."""
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Format tidak didukung: '{ext}'. Gunakan: {', '.join(ALLOWED_EXTENSIONS)}",
        )
    mime = (file.content_type or "").split(";")[0].strip().lower()
    if mime and mime not in ALLOWED_MIMETYPES:
        log.warning(f"Unexpected MIME type '{mime}' — proceeding anyway.")


async def save_temp_file(file: UploadFile) -> Path:
    """Stream upload to a temp file and return its path."""
    ext = Path(file.filename or "audio").suffix.lower() or ".webm"
    tmp_path = Path(tempfile.gettempdir()) / f"phiscope_{uuid.uuid4().hex}{ext}"
    total = 0
    with open(tmp_path, "wb") as f:
        while chunk := await file.read(1024 * 256):   # 256 KB chunks
            total += len(chunk)
            if total > MAX_FILE_MB * 1024 * 1024:
                tmp_path.unlink(missing_ok=True)
                raise HTTPException(
                    status_code=413,
                    detail=f"File terlalu besar. Maksimum {MAX_FILE_MB} MB.",
                )
            f.write(chunk)
    return tmp_path


async def transcribe_with_groq(path: Path, language: str | None) -> dict:
    """Send audio file to Groq API and return transcription."""
    if not GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY belum dikonfigurasi.")

    url = "https://api.groq.com/openai/v1/audio/transcriptions"
    headers = {"Authorization": f"Bearer {GROQ_API_KEY}"}
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        with open(path, "rb") as audio_file:
            files = {"file": (path.name, audio_file)}
            data = {
                "model": GROQ_MODEL,
                "response_format": "json"
            }
            if language:
                data["language"] = language

            response = await client.post(url, headers=headers, files=files, data=data)
            
            if response.status_code != 200:
                error_detail = response.json().get("error", {}).get("message", "Unknown error")
                log.error(f"Groq API Error: {error_detail}")
                raise HTTPException(status_code=response.status_code, detail=f"Groq API: {error_detail}")
            
            res_data = response.json()
            return {
                "transcript": res_data.get("text", ""),
                "language": language or "id",  # Groq response for simple json doesn't always include detected lang
                "duration": 0.0,  # Groq 'json' format doesn't provide duration
                "segments": []
            }
async def analyze_text_with_groq(text: str) -> dict:
    """Analyze text for scams/fraud using Groq LLM."""
    if not GROQ_API_KEY:
        return {"analysis": "AI Analysis disabled (No API Key)", "score": 0}

    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    
    prompt = f"""
    Anda adalah ahli keamanan siber yang bertugas menganalisis pesan teks untuk mendeteksi potensi penipuan (scam), phishing, atau rekayasa sosial dalam bahasa Indonesia.

    Terapkan PENDEKATAN ANALISIS DUA LAPIS secara ketat:

    LAPIS 1: Evaluasi Gaya Bahasa (Tone and Intent)
    - Periksa adanya taktik rekayasa sosial: urgensi palsu, ancaman, manipulasi emosi, atau permintaan data sensitif (OTP, PIN, Password).
    - Jika gaya bahasa berupa notifikasi wajar/resmi tanpa paksaan, ini adalah indikator aman.

    LAPIS 2: Evaluasi Kredibilitas Tautan (Link/URL)
    - JANGAN PERNAH memberikan status berbahaya atau menaikkan skor risiko HANYA karena terdapat URL di dalam pesan.
    - Analisis spesifik pada URL: Deteksi anomali seperti typosquatting (misal: kl1kbca, sh0pee), domain acak/sementara, atau penggunaan URL shortener yang menyembunyikan tujuan asli untuk tujuan mencurigakan.
    - Jika pesan menggunakan gaya bahasa notifikasi yang wajar dan tautannya mengarah ke domain institusi resmi/sah, pesan tersebut AMAN.

    ATURAN SKORING KETAT:
    - Jika aman/normal: Berikan `risk_score` sangat rendah (0-15) dan jelaskan bahwa ini adalah pesan wajar. Penjelasan tidak boleh kontradiktif dengan status aman.
    - Jika penipuan/berbahaya: Berikan `risk_score` tinggi (70-100) dan sebutkan alasannya dengan jelas.

    Teks yang dianalisis: "{text}"
    
    Respond ONLY in JSON format with exactly these keys:
    - "risk_score": Integer 0-100 (0 = Sangat Aman, 100 = Definite Scam)
    - "analysis": Penjelasan singkat dan tegas dalam bahasa Indonesia.
    - "detected_scam_type": Kategori (contoh: "Phishing", "Social Engineering", atau "Aman/Normal").
    """

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            payload = {
                "model": "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": prompt}],
                "response_format": {"type": "json_object"}
            }
            response = await client.post(url, headers=headers, json=payload)
            if response.status_code == 200:
                res_data = response.json()
                content = res_data["choices"][0]["message"]["content"]
                import json
                parsed = json.loads(content)
                return {
                    "analysis": parsed.get("analysis", ""),
                    "score": int(parsed.get("risk_score", 0))
                }
        except Exception as e:
            log.error(f"Groq Chat Error: {e}")
            
    return {"analysis": "Gagal menghubungi AI untuk analisis mendalam.", "score": 0}

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
async def root():
    return {"status": "ok", "service": "Phiscope Transcription API", "model": GROQ_MODEL}


@app.get("/health", tags=["health"])
async def health():
    return {
        "status":  "ready" if GROQ_API_KEY else "missing_api_key",
        "model":   GROQ_MODEL,
        "device":  "groq_cloud",
    }


@app.post(
    "/transcribe",
    response_model=TranscriptResponse,
    tags=["transcription"],
    summary="Transkripsi file audio ke teks",
)
async def transcribe(
    file: UploadFile = File(..., description="File audio (mp3/wav/m4a/ogg/webm)"),
    language: str | None = None,   # e.g. "id" or "en"; None = auto-detect
):
    if not GROQ_API_KEY:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY belum dikonfigurasi.")

    validate_audio_file(file)

    tmp_path: Path | None = None
    try:
        t0 = time.perf_counter()
        tmp_path = await save_temp_file(file)
        log.info(f"Transcribing '{file.filename}' via Groq…")

        result = await transcribe_with_groq(tmp_path, language)
        elapsed = round(time.perf_counter() - t0, 2)

        log.info(f"✅ Done in {elapsed}s | chars={len(result['transcript'])}")

        return TranscriptResponse(
            success=True,
            model=GROQ_MODEL,
            **result,
        )

    except HTTPException:
        raise
    except Exception as exc:
        log.exception("Transcription failed")
        raise HTTPException(status_code=500, detail=str(exc))

    finally:
        if tmp_path and tmp_path.exists():
            tmp_path.unlink(missing_ok=True)


@app.post(
    "/analyze-chat",
    response_model=ChatResponse,
    tags=["analysis"],
    summary="Analisis chat menggunakan dataset",
)
async def analyze_chat(req: ChatRequest):
    try:
        # 1. Heuristic Analysis from Local Dataset
        res = score_transcript(req.text)
        
        # 2. AI Analysis from Groq
        ai_res = await analyze_text_with_groq(req.text)
        
        # Combine Scores (Heuristic + AI)
        # dataset_score is 0-40, ai_score is 0-100
        # We'll weigh them or just report them
        
        # Adjust risk level if AI finds high risk
        final_risk = res.get("risk_level", "low")
        if ai_res["score"] >= 80:
            final_risk = "high"
        elif ai_res["score"] >= 40 and final_risk == "low":
            final_risk = "medium"

        return ChatResponse(
            success=True,
            dataset_score=res.get("dataset_score", 0),
            risk_level=final_risk,
            matched_patterns=res.get("matched_patterns", []),
            matched_categories=res.get("matched_categories", {}),
            ai_analysis=ai_res["analysis"],
            ai_risk_score=ai_res["score"],
            error=res.get("error") or ""
        )
    except Exception as exc:
        log.exception("Chat analysis failed")
        raise HTTPException(status_code=500, detail=str(exc))


# ── Dev entrypoint ────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 7860))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
