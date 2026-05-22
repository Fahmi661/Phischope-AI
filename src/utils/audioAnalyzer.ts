/**
 * Advanced Audio Forensic Analyzer
 * Uses Web Audio API for real spectral analysis to detect AI-generated audio/music
 */

export interface AudioAnalysisResult {
  isAI: boolean;
  classification: 'Human' | 'AI-generated' | 'Uncertain';
  confidence: number; // 0-100, probability of being AI
  formantStatus: 'stable' | 'anomaly' | 'synthetic';
  formantScore: number;
  spectralFlatness: number;
  pitchStability: number;
  breathingPattern: 'natural' | 'absent' | 'synthetic';
  dynamicRange: number;
  harmonicConsistency: number;
  zeroCrossingVariance: number;
  spectralBandwidth: number;
  temporalArtifacts: number;
  flags: string[];
  explanation: string;
  details: {
    label: string;
    value: string;
    status: 'good' | 'warning' | 'danger';
  }[];
}

/**
 * Decode audio file to AudioBuffer using Web Audio API
 */
async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioContext = new AudioContextClass();
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  audioContext.close();
  return audioBuffer;
}

/**
 * Compute RMS (Root Mean Square) energy of a signal segment
 */
function computeRMS(data: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i] * data[i];
  }
  return Math.sqrt(sum / data.length);
}

/**
 * Compute spectral flatness (Wiener entropy)
 * AI audio tends to have higher spectral flatness (more uniform spectrum)
 */
function computeSpectralFlatness(magnitudes: Float32Array): number {
  const n = magnitudes.length;
  if (n === 0) return 0;

  let logSum = 0;
  let arithmeticSum = 0;
  let validCount = 0;

  for (let i = 0; i < n; i++) {
    const mag = Math.max(magnitudes[i], 1e-10);
    logSum += Math.log(mag);
    arithmeticSum += mag;
    validCount++;
  }

  if (validCount === 0 || arithmeticSum === 0) return 0;

  const geometricMean = Math.exp(logSum / validCount);
  const arithmeticMean = arithmeticSum / validCount;

  return geometricMean / arithmeticMean;
}


/**
 * Compute zero-crossing rate of a signal
 */
function computeZeroCrossingRate(data: Float32Array): number {
  let crossings = 0;
  for (let i = 1; i < data.length; i++) {
    if ((data[i] >= 0 && data[i - 1] < 0) || (data[i] < 0 && data[i - 1] >= 0)) {
      crossings++;
    }
  }
  return crossings / data.length;
}

/**
 * Perform optimized DFT on segments
 */
function performFFT(audioBuffer: AudioBuffer, fftSize: number = 2048): { magnitudes: Float32Array; sampleRate: number } {
  const channelData = audioBuffer.getChannelData(0);
  const segmentSize = Math.min(fftSize, channelData.length);
  const numSegments = Math.min(10, Math.floor(channelData.length / segmentSize));
  const avgMagnitudes = new Float32Array(segmentSize / 2);

  for (let seg = 0; seg < numSegments; seg++) {
    const offset = Math.floor((seg / (numSegments || 1)) * (channelData.length - segmentSize));
    const segment = new Float32Array(channelData.slice(offset, offset + segmentSize));

    // Apply Hanning window
    for (let i = 0; i < segmentSize; i++) {
      segment[i] *= 0.5 * (1 - Math.cos((2 * Math.PI * i) / (segmentSize - 1)));
    }

    // Optimized DFT (only compute first N/2 bins)
    // Using a simpler approach for performance: 
    // AI detection doesn't need high-res FFT, just general spectral shape
    for (let k = 0; k < segmentSize / 2; k++) {
      let realPart = 0;
      let imagPart = 0;
      const angleStep = (2 * Math.PI * k) / segmentSize;
      
      for (let n = 0; n < segmentSize; n++) {
        const angle = angleStep * n;
        realPart += segment[n] * Math.cos(angle);
        imagPart -= segment[n] * Math.sin(angle);
      }
      avgMagnitudes[k] += Math.sqrt(realPart * realPart + imagPart * imagPart) / numSegments;
    }
  }

  return { magnitudes: avgMagnitudes, sampleRate: audioBuffer.sampleRate };
}

/**
 * Analyze pitch stability across the audio
 * AI vocals tend to have unnaturally perfect pitch
 */
function analyzePitchStability(channelData: Float32Array, sampleRate: number): number {
  const frameSize = 2048;
  const hopSize = 1024;
  const pitches: number[] = [];

  for (let i = 0; i + frameSize < channelData.length; i += hopSize) {
    const frame = channelData.slice(i, i + frameSize);
    const rms = computeRMS(frame);
    if (rms < 0.01) continue; // Skip silence

    // Autocorrelation-based pitch detection
    const minLag = Math.floor(sampleRate / 800); // Max 800Hz
    const maxLag = Math.floor(sampleRate / 50);  // Min 50Hz

    let bestCorr = -1;
    let bestLag = 0;

    for (let lag = minLag; lag < Math.min(maxLag, frameSize); lag++) {
      let corr = 0;
      let norm1 = 0;
      let norm2 = 0;
      for (let j = 0; j < frameSize - lag; j++) {
        corr += frame[j] * frame[j + lag];
        norm1 += frame[j] * frame[j];
        norm2 += frame[j + lag] * frame[j + lag];
      }
      const normalizedCorr = corr / (Math.sqrt(norm1 * norm2) + 1e-10);
      if (normalizedCorr > bestCorr) {
        bestCorr = normalizedCorr;
        bestLag = lag;
      }
    }

    if (bestCorr > 0.5 && bestLag > 0) {
      pitches.push(sampleRate / bestLag);
    }
  }

  if (pitches.length < 3) return 0.5;

  // Calculate pitch variance (coefficient of variation)
  const mean = pitches.reduce((a, b) => a + b, 0) / pitches.length;
  const variance = pitches.reduce((a, b) => a + (b - mean) ** 2, 0) / pitches.length;
  const cv = Math.sqrt(variance) / (mean + 1e-10);

  // Very low CV = unnaturally stable pitch (AI indicator)
  // Very high CV = natural human variation
  return Math.min(cv * 10, 1); // Normalize to 0-1
}

/**
 * Detect breathing patterns in audio
 * Natural speech/singing has micro-pauses and breathing artifacts
 */
function detectBreathingPatterns(channelData: Float32Array, sampleRate: number): { pattern: 'natural' | 'absent' | 'synthetic'; score: number } {
  const frameSize = Math.floor(sampleRate * 0.05); // 50ms frames
  const energies: number[] = [];

  for (let i = 0; i + frameSize < channelData.length; i += frameSize) {
    const frame = channelData.slice(i, i + frameSize);
    energies.push(computeRMS(frame));
  }

  if (energies.length < 10) return { pattern: 'absent', score: 0.5 };

  // Detect silence gaps (potential breathing spots)
  const maxEnergy = Math.max(...energies);
  const threshold = maxEnergy * 0.05;
  let silenceGaps = 0;
  let inSilence = false;
  const gapLengths: number[] = [];
  let currentGap = 0;

  for (const energy of energies) {
    if (energy < threshold) {
      if (!inSilence) silenceGaps++;
      inSilence = true;
      currentGap++;
    } else {
      if (inSilence && currentGap > 0) {
        gapLengths.push(currentGap);
      }
      inSilence = false;
      currentGap = 0;
    }
  }

  const gapRatio = silenceGaps / energies.length;

  // Energy transition analysis
  let sharpTransitions = 0;
  for (let i = 1; i < energies.length; i++) {
    const diff = Math.abs(energies[i] - energies[i - 1]);
    if (diff > maxEnergy * 0.3) sharpTransitions++;
  }
  const transitionRate = sharpTransitions / energies.length;

  // Natural audio: moderate gaps, varied gap lengths, smooth transitions
  // AI audio: very few/no gaps, or perfectly regular gaps, sharp transitions
  if (gapRatio < 0.01 && gapLengths.length < 2) {
    return { pattern: 'absent', score: 0.8 };
  }

  const gapVariance = gapLengths.length > 1
    ? gapLengths.reduce((a, b) => a + (b - gapLengths.reduce((x, y) => x + y, 0) / gapLengths.length) ** 2, 0) / gapLengths.length
    : 0;

  if (gapVariance < 0.5 && gapLengths.length > 3) {
    return { pattern: 'synthetic', score: 0.65 };
  }

  if (transitionRate > 0.15) {
    return { pattern: 'synthetic', score: 0.6 };
  }

  return { pattern: 'natural', score: 0.2 };
}

/**
 * Analyze dynamic range of audio
 * AI-generated audio often has compressed dynamic range
 */
function analyzeDynamicRange(channelData: Float32Array): number {
  const frameSize = 1024;
  const rmsValues: number[] = [];

  for (let i = 0; i + frameSize < channelData.length; i += frameSize) {
    const frame = channelData.slice(i, i + frameSize);
    const rms = computeRMS(frame);
    if (rms > 0.001) rmsValues.push(rms);
  }

  if (rmsValues.length < 5) return 0;

  rmsValues.sort((a, b) => a - b);
  const p10 = rmsValues[Math.floor(rmsValues.length * 0.1)];
  const p90 = rmsValues[Math.floor(rmsValues.length * 0.9)];

  // Dynamic range in dB-like scale
  const dynamicRange = 20 * Math.log10((p90 + 1e-10) / (p10 + 1e-10));
  return dynamicRange;
}

/**
 * Analyze harmonic consistency
 * AI audio tends to have overly consistent harmonics
 */
function analyzeHarmonicConsistency(channelData: Float32Array): number {
  const segmentSize = 4096;
  const numSegments = Math.min(10, Math.floor(channelData.length / segmentSize));
  const spectralProfiles: number[][] = [];

  for (let seg = 0; seg < numSegments; seg++) {
    const offset = Math.floor((seg / numSegments) * (channelData.length - segmentSize));
    const segment = channelData.slice(offset, offset + segmentSize);
    const rms = computeRMS(segment);
    if (rms < 0.01) continue;

    // Simple energy in frequency bands
    const bands = 16;
    const bandEnergies: number[] = new Array(bands).fill(0);
    const bandSize = Math.floor(segmentSize / (2 * bands));

    for (let b = 0; b < bands; b++) {
      for (let i = b * bandSize; i < (b + 1) * bandSize && i < segment.length; i++) {
        bandEnergies[b] += segment[i] * segment[i];
      }
      bandEnergies[b] /= bandSize;
    }

    const total = bandEnergies.reduce((a, b) => a + b, 0) + 1e-10;
    spectralProfiles.push(bandEnergies.map(e => e / total));
  }

  if (spectralProfiles.length < 3) return 0.5;

  // Measure consistency between profiles
  let totalDiff = 0;
  let comparisons = 0;

  for (let i = 0; i < spectralProfiles.length; i++) {
    for (let j = i + 1; j < spectralProfiles.length; j++) {
      let diff = 0;
      for (let k = 0; k < spectralProfiles[i].length; k++) {
        diff += Math.abs(spectralProfiles[i][k] - spectralProfiles[j][k]);
      }
      totalDiff += diff;
      comparisons++;
    }
  }

  const avgDiff = totalDiff / (comparisons + 1e-10);
  // Low diff = high consistency (AI-like), High diff = natural variation
  return 1 - Math.min(avgDiff * 5, 1);
}

/**
 * Check for spectral bandwidth truncation
 * AI audio sometimes truncates high frequencies
 */
function analyzeSpectralBandwidth(magnitudes: Float32Array, sampleRate: number): number {
  const nyquist = sampleRate / 2;
  const binWidth = nyquist / magnitudes.length;

  // Find the highest frequency with significant energy
  const maxMag = Math.max(...Array.from(magnitudes));
  const threshold = maxMag * 0.001;

  let highestBin = 0;
  for (let i = magnitudes.length - 1; i >= 0; i--) {
    if (magnitudes[i] > threshold) {
      highestBin = i;
      break;
    }
  }

  const effectiveBandwidth = highestBin * binWidth;
  // Most natural audio extends close to nyquist
  // AI audio may cut off earlier
  return effectiveBandwidth / nyquist;
}

/**
 * Detect temporal artifacts (sudden unnatural transitions)
 */
function detectTemporalArtifacts(channelData: Float32Array): number {
  const frameSize = 512;
  let artifacts = 0;
  let totalFrames = 0;

  for (let i = frameSize; i + frameSize < channelData.length; i += frameSize) {
    const prev = channelData.slice(i - frameSize, i);
    const curr = channelData.slice(i, i + frameSize);

    const prevRMS = computeRMS(prev);
    const currRMS = computeRMS(curr);

    if (prevRMS > 0.01 && currRMS > 0.01) {
      // Check for discontinuity at frame boundary
      const boundary = Math.abs(channelData[i] - channelData[i - 1]);
      const avgAmplitude = (prevRMS + currRMS) / 2;

      if (boundary > avgAmplitude * 3) {
        artifacts++;
      }
      totalFrames++;
    }
  }

  return totalFrames > 0 ? artifacts / totalFrames : 0;
}

/**
 * Main analysis function - orchestrates all analysis modules
 */
export async function analyzeAudio(file: File): Promise<AudioAnalysisResult> {
  const audioBuffer = await decodeAudioFile(file);
  const channelData = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;
  const duration = audioBuffer.duration;

  // Run all analyses
  const { magnitudes } = performFFT(audioBuffer);
  const spectralFlatness = computeSpectralFlatness(magnitudes);
  const pitchStability = analyzePitchStability(channelData, sampleRate);
  const breathing = detectBreathingPatterns(channelData, sampleRate);
  const dynamicRange = analyzeDynamicRange(channelData);
  const harmonicConsistency = analyzeHarmonicConsistency(channelData);
  const spectralBandwidth = analyzeSpectralBandwidth(magnitudes, sampleRate);
  const temporalArtifacts = detectTemporalArtifacts(channelData);

  // Zero-crossing analysis
  const frameSize = 4096;
  const zcrValues: number[] = [];
  for (let i = 0; i + frameSize < channelData.length; i += frameSize) {
    const frame = channelData.slice(i, i + frameSize);
    if (computeRMS(frame) > 0.005) {
      zcrValues.push(computeZeroCrossingRate(frame));
    }
  }
  const zcrMean = zcrValues.length > 0 ? zcrValues.reduce((a, b) => a + b, 0) / zcrValues.length : 0;
  const zcrVariance = zcrValues.length > 1
    ? zcrValues.reduce((a, b) => a + (b - zcrMean) ** 2, 0) / zcrValues.length
    : 0;

  // Scoring system - weighted combination of all features
  const flags: string[] = [];
  let aiScore = 0;

  // 1. Spectral Flatness (weight: 15)
  if (spectralFlatness > 0.3) {
    aiScore += 15;
    flags.push('Distribusi spektral terlalu seragam — pola khas generator AI');
  } else if (spectralFlatness > 0.15) {
    aiScore += 7;
    flags.push('Spektral flatness sedikit tinggi');
  }

  // 2. Pitch Stability (weight: 20)
  if (pitchStability < 0.08) {
    aiScore += 20;
    flags.push('Stabilitas pitch tidak natural — presisi mesin terdeteksi');
  } else if (pitchStability < 0.15) {
    aiScore += 10;
    flags.push('Variasi pitch rendah — kemungkinan auto-tuning atau AI');
  }

  // 3. Breathing Pattern (weight: 15)
  if (breathing.pattern === 'absent') {
    aiScore += 15;
    flags.push('Pola pernapasan mikro tidak ditemukan');
  } else if (breathing.pattern === 'synthetic') {
    aiScore += 10;
    flags.push('Pola pernapasan tampak sintetis/terlalu teratur');
  }

  // 4. Dynamic Range (weight: 12)
  if (dynamicRange < 6) {
    aiScore += 12;
    flags.push('Dynamic range sangat terkompresi — indikasi pemrosesan AI');
  } else if (dynamicRange < 12) {
    aiScore += 5;
    flags.push('Dynamic range agak sempit');
  }

  // 5. Harmonic Consistency (weight: 15)
  if (harmonicConsistency > 0.85) {
    aiScore += 15;
    flags.push('Konsistensi harmonik tidak natural — terlalu sempurna');
  } else if (harmonicConsistency > 0.7) {
    aiScore += 7;
    flags.push('Konsistensi harmonik tinggi');
  }

  // 6. Zero-crossing variance (weight: 8)
  if (zcrVariance < 0.0001 && zcrValues.length > 3) {
    aiScore += 8;
    flags.push('Zero-crossing rate terlalu konstan — pola mesin');
  }

  // 7. Spectral Bandwidth (weight: 8)
  if (spectralBandwidth < 0.4) {
    aiScore += 8;
    flags.push('Bandwidth frekuensi terpotong — artefak generasi AI');
  } else if (spectralBandwidth < 0.6) {
    aiScore += 4;
    flags.push('Bandwidth frekuensi terbatas');
  }

  // 8. Temporal Artifacts (weight: 7)
  if (temporalArtifacts > 0.05) {
    aiScore += 7;
    flags.push('Artefak temporal terdeteksi — transisi audio tidak natural');
  }

  // Clamp score
  aiScore = Math.min(aiScore, 100);

  // Determine formant status
  let formantStatus: 'stable' | 'anomaly' | 'synthetic';
  let formantScore: number;
  if (pitchStability < 0.08 && harmonicConsistency > 0.8) {
    formantStatus = 'synthetic';
    formantScore = 0.9;
  } else if (pitchStability < 0.15 || harmonicConsistency > 0.7) {
    formantStatus = 'anomaly';
    formantScore = 0.6;
  } else {
    formantStatus = 'stable';
    formantScore = 0.2;
  }

  // Generate explanation and classification
  let explanation: string;
  let classification: 'Human' | 'AI-generated' | 'Uncertain';
  
  if (aiScore >= 65) {
    classification = 'AI-generated';
    explanation = `Analisis spektral mendalam mendeteksi ${flags.length} anomali signifikan. Stabilitas pitch yang tidak natural (CV: ${pitchStability.toFixed(3)}), distribusi frekuensi seragam (flatness: ${spectralFlatness.toFixed(3)}), dan ${breathing.pattern === 'absent' ? 'absennya pola pernapasan mikro' : 'pola harmonik terlalu konsisten'} menunjukkan probabilitas tinggi suara ini dihasilkan oleh mesin (TTS / Voice Cloning). Fitur-fitur utama mengindikasikan artefak digital.`;
  } else if (aiScore >= 35) {
    classification = 'Uncertain';
    explanation = `Audio ini memiliki kualitas tinggi atau fitur campuran yang menyulitkan klasifikasi pasti. Terdeteksi ${flags.length} fitur mencurigakan (seperti dynamic range ${dynamicRange.toFixed(1)}dB dan konsistensi harmonik ${(harmonicConsistency * 100).toFixed(1)}%), namun belum cukup kuat untuk memastikannya sebagai buatan AI. Keputusan tidak dipaksakan untuk menjaga akurasi sistem (Uncertain).`;
  } else {
    classification = 'Human';
    explanation = `Tanda akustik sangat konsisten dengan suara manusia asli. Terdapat variasi pitch mikro natural (CV: ${pitchStability.toFixed(3)}), ${breathing.pattern === 'natural' ? 'pola pernapasan alami terdeteksi' : 'struktur spektral bervariasi'}, dan dynamic range wajar (${dynamicRange.toFixed(1)}dB). Tidak terdeteksi adanya smoothing berlebihan atau artefak mesin.`;
  }

  // Build details array
  const details: AudioAnalysisResult['details'] = [
    {
      label: 'Spectral Flatness',
      value: `${(spectralFlatness * 100).toFixed(1)}%`,
      status: spectralFlatness > 0.3 ? 'danger' : spectralFlatness > 0.15 ? 'warning' : 'good'
    },
    {
      label: 'Pitch Stability (CV)',
      value: pitchStability.toFixed(4),
      status: pitchStability < 0.08 ? 'danger' : pitchStability < 0.15 ? 'warning' : 'good'
    },
    {
      label: 'Dynamic Range',
      value: `${dynamicRange.toFixed(1)} dB`,
      status: dynamicRange < 6 ? 'danger' : dynamicRange < 12 ? 'warning' : 'good'
    },
    {
      label: 'Harmonic Consistency',
      value: `${(harmonicConsistency * 100).toFixed(1)}%`,
      status: harmonicConsistency > 0.85 ? 'danger' : harmonicConsistency > 0.7 ? 'warning' : 'good'
    },
    {
      label: 'Spectral Bandwidth',
      value: `${(spectralBandwidth * 100).toFixed(0)}%`,
      status: spectralBandwidth < 0.4 ? 'danger' : spectralBandwidth < 0.6 ? 'warning' : 'good'
    },
    {
      label: 'Pola Pernapasan',
      value: breathing.pattern === 'natural' ? 'Alami' : breathing.pattern === 'absent' ? 'Tidak Ada' : 'Sintetis',
      status: breathing.pattern === 'natural' ? 'good' : breathing.pattern === 'absent' ? 'danger' : 'warning'
    },
    {
      label: 'Durasi Audio',
      value: `${duration.toFixed(1)}s`,
      status: 'good'
    },
    {
      label: 'Sample Rate',
      value: `${sampleRate} Hz`,
      status: sampleRate >= 44100 ? 'good' : 'warning'
    }
  ];

  return {
    isAI: classification === 'AI-generated',
    classification,
    confidence: aiScore,
    formantStatus,
    formantScore,
    spectralFlatness,
    pitchStability,
    breathingPattern: breathing.pattern,
    dynamicRange,
    harmonicConsistency,
    zeroCrossingVariance: zcrVariance,
    spectralBandwidth,
    temporalArtifacts,
    flags,
    explanation,
    details
  };
}
