// 5 seconds at 44.1kHz
const BUFFER_SIZE: i32 = 220500; // 44,100 × 5 seconds

// Reserve space in WASM memory for the audio buffer
const buffer = new StaticArray<f32>(BUFFER_SIZE);

// Returns where the buffer starts in memory
export function getBufferPointer(): i32 {
  return changetype<i32>(buffer);
}

// Sine wave (pure tone)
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

// Square wave (alternates between max and min)
export function generateSquareWave(
  frequency: f32,
  sampleRate: f32,
  volume: f32
): void {
  const period: f32 = sampleRate / frequency;
  const halfPeriod: f32 = period / 2.0;
  
  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    const phase: f32 = f32(i) % period;
    // Square wave: +1 for first half, -1 for second half
    const value: f32 = phase < halfPeriod ? 1.0 : -1.0;
    buffer[i] = value * volume;
  }
}

// Sawtooth wave (ramps up, drops sharply)
export function generateSawtoothWave(
  frequency: f32,
  sampleRate: f32,
  volume: f32
): void {
  const period: f32 = sampleRate / frequency;
  
  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    const phase: f32 = f32(i) % period;
    // Sawtooth: goes from -1 to +1 linearly
    const value: f32 = (phase / period) * 2.0 - 1.0;
    buffer[i] = value * volume;
  }
}

// Triangle wave (smooth up and down)
export function generateTriangleWave(
  frequency: f32,
  sampleRate: f32,
  volume: f32
): void {
  const period: f32 = sampleRate / frequency;
  const halfPeriod: f32 = period / 2.0;
  
  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    const phase: f32 = f32(i) % period;
    let value: f32;
    
    if (phase < halfPeriod) {
      // Rising edge: -1 to +1
      value = (phase / halfPeriod) * 2.0 - 1.0;
    } else {
      // Falling edge: +1 to -1
      value = 1.0 - ((phase - halfPeriod) / halfPeriod) * 2.0;
    }
    
    buffer[i] = value * volume;
  }
}

// White noise (random values)
export function generateWhiteNoise(volume: f32): void {
  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    // Generate pseudo-random using sine of large number
    const random: f32 = Mathf.abs(Mathf.sin(f32(i) * 1000.0)) * 2.0 - 1.0;
    buffer[i] = random * volume;
  }
}

// Pulse wave with variable width (added effect)
export function generatePulseWave(
  frequency: f32,
  dutyCycle: f32,  // 0.0 to 1.0
  sampleRate: f32,
  volume: f32
): void {
  const period: f32 = sampleRate / frequency;
  const pulseWidth: f32 = period * dutyCycle;
  
  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    const phase: f32 = f32(i) % period;
    buffer[i] = (phase < pulseWidth ? 1.0 : -1.0) * volume;
  }
}

// FM Synthesis (added effect)
export function generateFMWave(
  carrierFreq: f32,
  modFreq: f32,
  modIndex: f32,
  sampleRate: f32,
  volume: f32
): void {
  for (let i: i32 = 0; i < BUFFER_SIZE; i++) {
    const t: f32 = f32(i) / sampleRate;
    // Modulator signal
    const modulator: f32 = Mathf.sin(2.0 * Mathf.PI * modFreq * t) * modIndex;
    // Carrier signal modulated by modulator
    buffer[i] = Mathf.sin(2.0 * Mathf.PI * carrierFreq * t + modulator) * volume;
  }
}