/**
 * Pure textbook packaging geometry & kinematic conversion functions.
 * Zero external dependencies. All formulas use standard SI/metric geometry.
 */

const PI = Math.PI;

function round(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function assertPositive(name, value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number > 0 (received ${value}).`);
  }
}

function assertNonNegative(name, value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite number >= 0 (received ${value}).`);
  }
}

/**
 * Compute wrap-around cylindrical label dimensions from bottle diameter & overlap.
 */
export function wrapAroundGeometry({
  bottleDiameterMm,
  labelHeightMm,
  overlapMm = 12,
  bleedMm = 2,
  safeMarginMm = 3,
}) {
  assertPositive('bottleDiameterMm', bottleDiameterMm);
  assertPositive('labelHeightMm', labelHeightMm);
  assertNonNegative('overlapMm', overlapMm);
  assertNonNegative('bleedMm', bleedMm);
  assertNonNegative('safeMarginMm', safeMarginMm);

  const circumferenceMm = PI * bottleDiameterMm;
  if (overlapMm >= circumferenceMm) {
    throw new RangeError(
      `overlapMm (${overlapMm}) must be smaller than bottle circumference (${round(circumferenceMm)} mm).`
    );
  }

  const cutLengthMm = circumferenceMm + overlapMm;
  const safeWidthMm = cutLengthMm - 2 * safeMarginMm;
  const safeHeightMm = labelHeightMm - 2 * safeMarginMm;

  if (safeWidthMm <= 0 || safeHeightMm <= 0) {
    throw new RangeError(
      `safeMarginMm (${safeMarginMm}) is too large for label dimensions (${round(cutLengthMm)} x ${labelHeightMm} mm).`
    );
  }

  const visiblePanelWidthMm = circumferenceMm - overlapMm;
  const bleedWidthMm = cutLengthMm + 2 * bleedMm;
  const bleedHeightMm = labelHeightMm + 2 * bleedMm;
  const labelAreaCm2 = (cutLengthMm * labelHeightMm) / 100;

  return {
    bottleDiameterMm: round(bottleDiameterMm),
    circumferenceMm: round(circumferenceMm),
    overlapMm: round(overlapMm),
    cutLengthMm: round(cutLengthMm),
    labelHeightMm: round(labelHeightMm),
    visiblePanelWidthMm: round(visiblePanelWidthMm),
    bleedMm: round(bleedMm),
    bleedWidthMm: round(bleedWidthMm),
    bleedHeightMm: round(bleedHeightMm),
    safeMarginMm: round(safeMarginMm),
    safeWidthMm: round(safeWidthMm),
    safeHeightMm: round(safeHeightMm),
    labelAreaCm2: round(labelAreaCm2),
  };
}

/**
 * Compute front & back panel label geometry on a cylindrical container.
 */
export function frontBackGeometry({
  bottleDiameterMm,
  frontWidthMm,
  backWidthMm = frontWidthMm,
  labelHeightMm,
  bleedMm = 2,
  safeMarginMm = 3,
}) {
  assertPositive('bottleDiameterMm', bottleDiameterMm);
  assertPositive('frontWidthMm', frontWidthMm);
  assertPositive('backWidthMm', backWidthMm);
  assertPositive('labelHeightMm', labelHeightMm);
  assertNonNegative('bleedMm', bleedMm);
  assertNonNegative('safeMarginMm', safeMarginMm);

  const circumferenceMm = PI * bottleDiameterMm;
  const totalLabelSpan = frontWidthMm + backWidthMm;
  if (totalLabelSpan >= circumferenceMm) {
    throw new RangeError(
      `Combined front + back widths (${round(totalLabelSpan)} mm) must be less than bottle circumference (${round(circumferenceMm)} mm).`
    );
  }

  if (
    frontWidthMm - 2 * safeMarginMm <= 0 ||
    backWidthMm - 2 * safeMarginMm <= 0 ||
    labelHeightMm - 2 * safeMarginMm <= 0
  ) {
    throw new RangeError(`safeMarginMm (${safeMarginMm}) is too large for panel dimensions.`);
  }

  const remainingSideGapEachMm = (circumferenceMm - totalLabelSpan) / 2;

  return {
    bottleDiameterMm: round(bottleDiameterMm),
    circumferenceMm: round(circumferenceMm),
    frontWidthMm: round(frontWidthMm),
    backWidthMm: round(backWidthMm),
    labelHeightMm: round(labelHeightMm),
    frontCoverageDeg: round((frontWidthMm / circumferenceMm) * 360, 1),
    backCoverageDeg: round((backWidthMm / circumferenceMm) * 360, 1),
    remainingSideGapEachMm: round(remainingSideGapEachMm),
    bleedMm: round(bleedMm),
    safeMarginMm: round(safeMarginMm),
    frontBleedWidthMm: round(frontWidthMm + 2 * bleedMm),
    backBleedWidthMm: round(backWidthMm + 2 * bleedMm),
    bleedHeightMm: round(labelHeightMm + 2 * bleedMm),
  };
}

/**
 * Pure kinematic conversion between BPH, BPM, BPS, conveyor linear speed, and label web speed.
 */
export function lineSpeedKinematics({
  bph,
  bottleDiameterMm,
  bottleGapMm = 10,
  labelLengthMm = undefined,
  webGapMm = 3,
  hoursPerDay = 16,
  daysPerYear = 300,
}) {
  assertPositive('bph', bph);
  assertPositive('bottleDiameterMm', bottleDiameterMm);
  assertNonNegative('bottleGapMm', bottleGapMm);
  assertNonNegative('webGapMm', webGapMm);
  assertPositive('hoursPerDay', hoursPerDay);
  assertPositive('daysPerYear', daysPerYear);
  if (labelLengthMm !== undefined) {
    assertPositive('labelLengthMm', labelLengthMm);
  }

  const bpm = bph / 60;
  const bps = bph / 3600;
  const pitchMm = bottleDiameterMm + bottleGapMm;
  const conveyorSpeedMPerMin = (bpm * pitchMm) / 1000;
  const conveyorSpeedMPerSec = conveyorSpeedMPerMin / 60;

  let labelWebSpeedMPerMin = null;
  if (labelLengthMm !== undefined) {
    labelWebSpeedMPerMin = round((bpm * (labelLengthMm + webGapMm)) / 1000, 2);
  }

  const dailyBottles = Math.round(bph * hoursPerDay);
  const annualBottles = Math.round(dailyBottles * daysPerYear);

  return {
    bph: round(bph, 2),
    bpm: round(bpm, 2),
    bps: round(bps, 2),
    pitchMm: round(pitchMm, 2),
    conveyorSpeedMPerMin: round(conveyorSpeedMPerMin, 2),
    conveyorSpeedMPerSec: round(conveyorSpeedMPerSec, 3),
    labelWebSpeedMPerMin,
    dailyBottles,
    annualBottles,
  };
}

/**
 * Estimate label roll length and label count via spiral cross-sectional area conservation:
 *   L_m = (pi / 4) * (D_out^2 - D_core^2) / (thickness_mm * 1000)
 */
export function labelRollGeometry({
  rollOuterDiameterMm,
  coreOuterDiameterMm,
  webThicknessUm,
  labelLengthMm,
  webGapMm = 0,
  bpm = undefined,
}) {
  assertPositive('rollOuterDiameterMm', rollOuterDiameterMm);
  assertPositive('coreOuterDiameterMm', coreOuterDiameterMm);
  assertPositive('webThicknessUm', webThicknessUm);
  assertPositive('labelLengthMm', labelLengthMm);
  assertNonNegative('webGapMm', webGapMm);
  if (bpm !== undefined) {
    assertPositive('bpm', bpm);
  }
  if (rollOuterDiameterMm <= coreOuterDiameterMm) {
    throw new RangeError(
      `rollOuterDiameterMm (${rollOuterDiameterMm}) must be greater than coreOuterDiameterMm (${coreOuterDiameterMm}).`
    );
  }

  const thicknessMm = webThicknessUm / 1000;
  const annularAreaMm2 = (PI / 4) * (rollOuterDiameterMm ** 2 - coreOuterDiameterMm ** 2);
  const rollLengthMm = annularAreaMm2 / thicknessMm;
  const rollLengthM = rollLengthMm / 1000;
  const pitchOnWebMm = labelLengthMm + webGapMm;
  const estimatedLabelsPerRoll = Math.floor(rollLengthMm / pitchOnWebMm);
  const theoreticalRuntimeMin = bpm !== undefined ? round(estimatedLabelsPerRoll / bpm, 1) : null;

  return {
    rollOuterDiameterMm: round(rollOuterDiameterMm),
    coreOuterDiameterMm: round(coreOuterDiameterMm),
    webThicknessUm: round(webThicknessUm),
    rollLengthM: round(rollLengthM, 1),
    pitchOnWebMm: round(pitchOnWebMm),
    estimatedLabelsPerRoll,
    theoreticalRuntimeMin,
  };
}
