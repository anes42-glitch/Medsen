export const SENSOR_DEFINITIONS = [
  {
    id: 'mq135',
    name: 'MQ-135',
    family: 'NH₃ / Amines & Aromatics',
    shortFamily: 'Ammonia / Amines',
    unit: 'ppm',
    color: '#38BDF8',
    defaultR0: 14.8,
    baselineValue: 2.4,
    warnThreshold: 4.5,
    alertThreshold: 7.5,
    maxScale: 16.0,
    burnInTargetSec: 180,
  },
  {
    id: 'mq3',
    name: 'MQ-3',
    family: 'Ethanol & Volatile Alcohols',
    shortFamily: 'Alcohols / VOC',
    unit: 'ppm',
    color: '#10B981',
    defaultR0: 11.2,
    baselineValue: 1.8,
    warnThreshold: 4.2,
    alertThreshold: 7.2,
    maxScale: 15.0,
    burnInTargetSec: 180,
  },
  {
    id: 'mq138',
    name: 'MQ-138',
    family: 'Ketones, Acetone & Aldehydes',
    shortFamily: 'Ketones / Acetone',
    unit: 'ppm',
    color: '#F59E0B',
    defaultR0: 18.5,
    baselineValue: 1.6,
    warnThreshold: 3.6,
    alertThreshold: 6.2,
    maxScale: 14.0,
    burnInTargetSec: 180,
  },
  {
    id: 'mq2',
    name: 'MQ-2',
    family: 'Hydrocarbons & Methane / H₂',
    shortFamily: 'Hydrocarbons / H₂',
    unit: 'ppm',
    color: '#A78BFA',
    defaultR0: 9.6,
    baselineValue: 2.1,
    warnThreshold: 4.4,
    alertThreshold: 7.4,
    maxScale: 15.0,
    burnInTargetSec: 180,
  },
  {
    id: 'bme680',
    name: 'BME680',
    family: 'Chamber VOC Index / Gas R',
    shortFamily: 'Composite VOC IAQ',
    unit: 'IAQ',
    color: '#F472B6',
    defaultR0: 42.0,
    baselineValue: 48.0,
    warnThreshold: 95.0,
    alertThreshold: 145.0,
    maxScale: 240.0,
    burnInTargetSec: 120,
  },
];

export const SIMULATION_PROFILES = {
  normal: {
    id: 'normal',
    label: 'Normal Healthy Profile',
    sampleType: 'Breath',
    peaks: { mq135: 2.9, mq3: 2.2, mq138: 1.9, mq2: 2.5, bme680: 58.0 },
  },
  ketone: {
    id: 'ketone',
    label: 'Elevated Ketone / Acetone',
    sampleType: 'Breath',
    peaks: { mq135: 3.8, mq3: 4.6, mq138: 9.4, mq2: 3.3, bme680: 168.0 },
  },
  ammonia: {
    id: 'ammonia',
    label: 'Elevated Ammonia / Amines',
    sampleType: 'Urine',
    peaks: { mq135: 10.6, mq3: 2.8, mq138: 3.4, mq2: 3.9, bme680: 154.0 },
  },
  alcohol: {
    id: 'alcohol',
    label: 'Volatile Ethanol Spike',
    sampleType: 'Saliva',
    peaks: { mq135: 3.4, mq3: 11.2, mq138: 4.1, mq2: 6.2, bme680: 176.0 },
  },
};

export const SAMPLE_TYPES = ['Breath', 'Sweat', 'Saliva', 'Urine'];

export const INITIAL_HISTORY_SCANS = [
  {
    id: 'SCAN-2026-041',
    timestamp: '2026-12-18T11:12:00+01:00',
    sampleType: 'Breath',
    pattern: 'Normal Baseline Profile',
    severity: 'healthy',
    confidence: 94.2,
    explanation:
      'All five cross-reactive channels remained within ±18% of clean-air R0 reference. Minimal ketone (MQ-138) and amine (MQ-135) response indicates a balanced physiological breath profile.',
    contributions: [
      { sensor: 'MQ-138', weight: 31 },
      { sensor: 'BME680', weight: 28 },
      { sensor: 'MQ-135', weight: 22 },
      { sensor: 'MQ-3', weight: 19 },
    ],
    env: { tempC: 31.2, humidity: 47.4, pressureHpa: 1013.4, driftCorrection: true },
    vector: { mq135: 2.6, mq3: 2.0, mq138: 1.7, mq2: 2.2, bme680: 54.0 },
    baseline: { mq135: 2.4, mq3: 1.8, mq138: 1.6, mq2: 2.1, bme680: 48.0 },
  },
  {
    id: 'SCAN-2026-040',
    timestamp: '2026-12-18T10:38:00+01:00',
    sampleType: 'Breath',
    pattern: 'Elevated Ketone / Acetone Pattern',
    severity: 'alert',
    confidence: 89.6,
    explanation:
      'Pronounced MQ-138 surge (+468% vs. baseline) paired with elevated BME680 composite VOC index (+242%) and secondary MQ-3 cross-sensitivity aligns with elevated volatile acetone/ketone markers.',
    contributions: [
      { sensor: 'MQ-138', weight: 52 },
      { sensor: 'BME680', weight: 26 },
      { sensor: 'MQ-3', weight: 14 },
      { sensor: 'MQ-135', weight: 8 },
    ],
    env: { tempC: 31.6, humidity: 49.1, pressureHpa: 1013.2, driftCorrection: true },
    vector: { mq135: 3.6, mq3: 4.4, mq138: 9.1, mq2: 3.1, bme680: 164.0 },
    baseline: { mq135: 2.4, mq3: 1.8, mq138: 1.6, mq2: 2.1, bme680: 48.0 },
  },
  {
    id: 'SCAN-2026-039',
    timestamp: '2026-12-18T09:54:00+01:00',
    sampleType: 'Urine',
    pattern: 'Elevated Ammonia / Nitrogenous Pattern',
    severity: 'alert',
    confidence: 87.4,
    explanation:
      'MQ-135 amine/ammonia channel peaked at 10.2 ppm (+325% above baseline) with concurrent hydrocarbon drift on MQ-2, suggesting elevated volatile nitrogenous compounds in headspace.',
    contributions: [
      { sensor: 'MQ-135', weight: 56 },
      { sensor: 'BME680', weight: 22 },
      { sensor: 'MQ-2', weight: 13 },
      { sensor: 'MQ-138', weight: 9 },
    ],
    env: { tempC: 31.4, humidity: 51.8, pressureHpa: 1012.9, driftCorrection: true },
    vector: { mq135: 10.2, mq3: 2.7, mq138: 3.2, mq2: 3.8, bme680: 149.0 },
    baseline: { mq135: 2.4, mq3: 1.8, mq138: 1.6, mq2: 2.1, bme680: 48.0 },
  },
  {
    id: 'SCAN-2026-038',
    timestamp: '2026-12-17T17:20:00+01:00',
    sampleType: 'Sweat',
    pattern: 'Borderline VOC Drift / Mild Elevation',
    severity: 'warning',
    confidence: 76.8,
    explanation:
      'Moderate elevation across MQ-3 (+111%) and MQ-138 (+88%) with slightly higher chamber humidity (54.2% RH). Drift compensation applied; repeat scan recommended after full purge.',
    contributions: [
      { sensor: 'MQ-3', weight: 38 },
      { sensor: 'MQ-138', weight: 33 },
      { sensor: 'BME680', weight: 18 },
      { sensor: 'MQ-2', weight: 11 },
    ],
    env: { tempC: 31.1, humidity: 54.2, pressureHpa: 1014.1, driftCorrection: true },
    vector: { mq135: 3.2, mq3: 3.8, mq138: 3.0, mq2: 3.1, bme680: 98.0 },
    baseline: { mq135: 2.4, mq3: 1.8, mq138: 1.6, mq2: 2.1, bme680: 48.0 },
  },
];

export function classifySensorVector(vector, baselines) {
  const ratio = (id) => {
    const base = baselines[id] || 1;
    return (vector[id] || base) / base;
  };

  const r135 = ratio('mq135');
  const r3 = ratio('mq3');
  const r138 = ratio('mq138');
  const r2 = ratio('mq2');
  const rBme = ratio('bme680');

  const maxRatio = Math.max(r135, r3, r138, r2, rBme);

  if (maxRatio < 1.45) {
    return {
      pattern: 'Normal Baseline Profile',
      severity: 'healthy',
      confidence: Number((92.5 + Math.max(0, (1.45 - maxRatio) * 12)).toFixed(1)),
      explanation:
        'Cross-reactive array response remains tightly clustered near calibrated clean-air baselines. No significant ketone, amine, or volatile alcohol signature detected.',
      contributions: [
        { sensor: 'MQ-138', weight: 30 },
        { sensor: 'BME680', weight: 27 },
        { sensor: 'MQ-135', weight: 23 },
        { sensor: 'MQ-3', weight: 20 },
      ],
    };
  }

  if (r138 >= r135 && r138 >= r3 && r138 >= 2.2) {
    return {
      pattern: 'Elevated Ketone / Acetone Pattern',
      severity: 'alert',
      confidence: Number(Math.min(96.4, 78 + (r138 - 2.0) * 4.5).toFixed(1)),
      explanation: `Dominant response on MQ-138 (+${Math.round((r138 - 1) * 100)}% vs. baseline) coupled with BME680 VOC index elevation (+${Math.round((rBme - 1) * 100)}%) strongly matches an acetone/ketone headspace profile.`,
      contributions: [
        { sensor: 'MQ-138', weight: 52 },
        { sensor: 'BME680', weight: 26 },
        { sensor: 'MQ-3', weight: 14 },
        { sensor: 'MQ-135', weight: 8 },
      ],
    };
  }

  if (r135 >= r138 && r135 >= r3 && r135 >= 2.1) {
    return {
      pattern: 'Elevated Ammonia / Nitrogenous Pattern',
      severity: 'alert',
      confidence: Number(Math.min(95.2, 77 + (r135 - 2.0) * 5.0).toFixed(1)),
      explanation: `Sharp rise on MQ-135 (+${Math.round((r135 - 1) * 100)}% vs. baseline) alongside elevated BME680 composite gas resistance shift points toward elevated NH₃ / volatile amine concentration.`,
      contributions: [
        { sensor: 'MQ-135', weight: 55 },
        { sensor: 'BME680', weight: 23 },
        { sensor: 'MQ-2', weight: 13 },
        { sensor: 'MQ-138', weight: 9 },
      ],
    };
  }

  if (r3 >= r138 && r3 >= r135 && r3 >= 2.2) {
    return {
      pattern: 'Elevated Ethanol / Alcohol VOC Pattern',
      severity: 'alert',
      confidence: Number(Math.min(95.8, 79 + (r3 - 2.0) * 4.2).toFixed(1)),
      explanation: `MQ-3 selective alcohol channel surged +${Math.round((r3 - 1) * 100)}% above baseline with corroborating MQ-2 hydrocarbon response (+${Math.round((r2 - 1) * 100)}%).`,
      contributions: [
        { sensor: 'MQ-3', weight: 54 },
        { sensor: 'MQ-2', weight: 22 },
        { sensor: 'BME680', weight: 16 },
        { sensor: 'MQ-138', weight: 8 },
      ],
    };
  }

  return {
    pattern: 'Borderline Multi-Channel VOC Elevation',
    severity: 'warning',
    confidence: Number(Math.min(84.0, 68 + (maxRatio - 1.45) * 14).toFixed(1)),
    explanation:
      'Moderate cross-reactive shift observed across multiple MOX channels without a single dominant clinical signature. Environmental drift correction active; verify chamber seal or repeat scan.',
    contributions: [
      { sensor: 'BME680', weight: 34 },
      { sensor: 'MQ-138', weight: 28 },
      { sensor: 'MQ-3', weight: 22 },
      { sensor: 'MQ-135', weight: 16 },
    ],
  };
}
