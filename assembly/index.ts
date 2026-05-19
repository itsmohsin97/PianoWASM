// Buffer size for real-time playback
const BUFFER_SIZE: i32 = 44100; // 1 second buffer

// Reserve space in WASM memory
const buffer = new StaticArray<f32>(BUFFER_SIZE);

export function getBufferPointer(): i32 {
  return changetype<i32>(buffer);
}

// ============ PIANO SYNTHESIS ============
// Piano uses multiple harmonics + envelope
export function generatePianoSound(
  frequency: f32,
  sampleRate: f32,
  volume: f32,
  duration: f32
): void {
  const numSamples: i32 = i32(sampleRate * duration);
  const step: f32 = frequency / sampleRate;
  
  for (let i: i32 = 0; i < numSamples && i < BUFFER_SIZE; i++) {
    const t: f32 = step * f32(i);
    const time: f32 = f32(i) / sampleRate;
    
    // Piano envelope: fast attack, slower decay
    let envelope: f32 = 1.0;
    if (time < 0.01) {
      envelope = time / 0.01; // Attack: 10ms
    } else if (time < 0.5) {
      envelope = 1.0 - (time - 0.01) * 0.5; // Decay
    } else {
      envelope = Mathf.max(0.0, 0.75 - (time - 0.5) * 0.3); // Release
    }
    
    // Piano uses multiple harmonics for rich sound
    const fundamental: f32 = Mathf.sin(2.0 * Mathf.PI * t);
    const second: f32 = Mathf.sin(2.0 * Mathf.PI * 2.0 * t) * 0.4;
    const third: f32 = Mathf.sin(2.0 * Mathf.PI * 3.0 * t) * 0.2;
    const fourth: f32 = Mathf.sin(2.0 * Mathf.PI * 4.0 * t) * 0.1;
    const fifth: f32 = Mathf.sin(2.0 * Mathf.PI * 5.0 * t) * 0.05;
    
    // Add a bit of noise for realism
    const noise: f32 = (Mathf.abs(Mathf.sin(f32(i) * 0.05)) - 0.5) * 0.03;
    
    let sample: f32 = (fundamental + second + third + fourth + fifth) * envelope + noise;
    
    // Normalize and apply volume
    buffer[i] = sample * volume;
  }
}

// ============ GUITAR SYNTHESIS (Karplus-Strong) ============
// Simulates a plucked string
export function generateGuitarSound(
  frequency: f32,
  sampleRate: f32,
  volume: f32,
  duration: f32
): void {
  const numSamples: i32 = i32(sampleRate * duration);
  const period: i32 = i32(sampleRate / frequency);
  const delayLine = new StaticArray<f32>(period + 1);
  
  // Initialize delay line with random noise (the "pluck")
  for (let i: i32 = 0; i < period; i++) {
    // Random values between -1 and 1
    delayLine[i] = (Mathf.abs(Mathf.sin(f32(i) * 1000.0)) * 2.0 - 1.0) * 0.5;
  }
  
  // Karplus-Strong algorithm
  let writeIndex: i32 = 0;
  for (let i: i32 = 0; i < numSamples && i < BUFFER_SIZE; i++) {
    // Read from delay line
    let sample: f32 = delayLine[writeIndex];
    
    // Write back with low-pass filter (averaging with next sample)
    let nextIndex: i32 = (writeIndex + 1) % period;
    let filtered: f32 = (sample + delayLine[nextIndex]) * 0.496; // Slight damping
    
    delayLine[writeIndex] = filtered;
    writeIndex = nextIndex;
    
    // Apply envelope (string decay)
    const decay: f32 = Mathf.exp(-f32(i) / (sampleRate * 1.5));
    buffer[i] = sample * decay * volume;
  }
}

// ============ BASIC SINE WAVE (for comparison) ============
export function generateSineWave(
  frequency: f32,
  sampleRate: f32,
  volume: f32
): void {
  const step: f32 = frequency / sampleRate;

  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    buffer[i] = Mathf.sin(2.0 * Mathf.PI * step * f32(i)) * volume;
  }
}

// ============ PITCH BEND EFFECT ============
// Applies a pitch bend effect to a base frequency
export function generatePitchBendSound(
  startFrequency: f32,
  endFrequency: f32,
  sampleRate: f32,
  volume: f32,
  bendDuration: f32,
  totalDuration: f32
): void {
  const numSamples: i32 = i32(sampleRate * totalDuration);
  const bendSamples: i32 = i32(sampleRate * bendDuration);

  let phase: f32 = 0.0;

  for (let i: i32 = 0; i < numSamples && i < BUFFER_SIZE; i++) {
    let frequency: f32 = startFrequency;

    // Apply linear pitch bend for bendDuration
    if (i < bendSamples) {
      const progress: f32 = f32(i) / f32(bendSamples);
      frequency = startFrequency + (endFrequency - startFrequency) * progress;
    } else {
      frequency = endFrequency;
    }

    // Apply envelope
    const time: f32 = f32(i) / sampleRate;
    let envelope: f32 = 1.0;

    if (time < 0.01) {
      envelope = time / 0.01; // Attack
    } else if (time < totalDuration - 0.1) {
      envelope = 1.0; // Sustain
    } else {
      envelope = (totalDuration - time) / 0.1; // Release
    }

    // Generate sine wave with varying frequency
    phase += 2.0 * Mathf.PI * frequency / sampleRate;
    let sample: f32 = Mathf.sin(phase) * envelope;

    buffer[i] = sample * volume;
  }
}