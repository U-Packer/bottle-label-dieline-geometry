import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  wrapAroundGeometry,
  frontBackGeometry,
  lineSpeedKinematics,
  labelRollGeometry,
  generateWrapAroundSvg,
  generateFrontBackSvg,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../src/cli.mjs');

test('wrapAroundGeometry computes accurate cylindrical wrap dimensions', () => {
  const res = wrapAroundGeometry({
    bottleDiameterMm: 64,
    labelHeightMm: 60,
    overlapMm: 12,
    bleedMm: 2,
    safeMarginMm: 3,
  });

  assert.equal(res.circumferenceMm, 201.06);
  assert.equal(res.cutLengthMm, 213.06);
  assert.equal(res.visiblePanelWidthMm, 189.06);
  assert.equal(res.bleedWidthMm, 217.06);
  assert.equal(res.bleedHeightMm, 64);
  assert.equal(res.safeWidthMm, 207.06);
  assert.equal(res.safeHeightMm, 54);
  assert.equal(res.labelAreaCm2, 127.84);
});

test('wrapAroundGeometry rejects invalid geometry', () => {
  assert.throws(
    () => wrapAroundGeometry({ bottleDiameterMm: -10, labelHeightMm: 50 }),
    RangeError
  );
  assert.throws(
    () => wrapAroundGeometry({ bottleDiameterMm: 20, labelHeightMm: 50, overlapMm: 70 }),
    RangeError
  );
  assert.throws(
    () => wrapAroundGeometry({ bottleDiameterMm: 64, labelHeightMm: 6, safeMarginMm: 4 }),
    RangeError
  );
});

test('frontBackGeometry computes arc coverage and remaining side gaps', () => {
  const res = frontBackGeometry({
    bottleDiameterMm: 80,
    frontWidthMm: 80,
    backWidthMm: 70,
    labelHeightMm: 95,
  });

  assert.equal(res.circumferenceMm, 251.33);
  assert.equal(res.remainingSideGapEachMm, 50.66);
  assert.equal(res.frontCoverageDeg, 114.6);
  assert.equal(res.backCoverageDeg, 100.3);
});

test('frontBackGeometry rejects overlapping panels exceeding circumference', () => {
  assert.throws(
    () =>
      frontBackGeometry({
        bottleDiameterMm: 50,
        frontWidthMm: 90,
        backWidthMm: 90,
        labelHeightMm: 60,
      }),
    RangeError
  );
});

test('lineSpeedKinematics converts BPH to BPM, conveyor speed, and web speed', () => {
  const res = lineSpeedKinematics({
    bph: 18000,
    bottleDiameterMm: 64,
    bottleGapMm: 10,
    labelLengthMm: 213,
    webGapMm: 0,
  });

  assert.equal(res.bpm, 300);
  assert.equal(res.bps, 5);
  assert.equal(res.pitchMm, 74);
  assert.equal(res.conveyorSpeedMPerMin, 22.2);
  assert.equal(res.conveyorSpeedMPerSec, 0.37);
  assert.equal(res.labelWebSpeedMPerMin, 63.9);
  assert.equal(res.dailyBottles, 288000);
});

test('labelRollGeometry computes spiral roll length and theoretical runtime', () => {
  const res = labelRollGeometry({
    rollOuterDiameterMm: 380,
    coreOuterDiameterMm: 76,
    webThicknessUm: 40,
    labelLengthMm: 213,
    webGapMm: 0,
    bpm: 300,
  });

  // (pi/4)*(380^2 - 76^2) / 0.04 / 1000 = 2721.88 m -> 2721.9 m
  assert.equal(res.rollLengthM, 2721.9);
  assert.equal(res.estimatedLabelsPerRoll, 12778);
  assert.equal(res.theoreticalRuntimeMin, 42.6);
});

test('generateWrapAroundSvg emits valid millimeter SVG with calibration ruler', () => {
  const svg = generateWrapAroundSvg({
    bottleDiameterMm: 64,
    labelHeightMm: 60,
    overlapMm: 12,
  });

  assert.ok(svg.startsWith('<?xml version="1.0"'));
  assert.ok(svg.includes('mm"'));
  assert.ok(svg.includes('id="trim-cut-line"'));
  assert.ok(svg.includes('id="overlap-seam-zone"'));
  assert.ok(svg.includes('id="calibration-ruler"'));
  assert.ok(svg.includes('50 mm'));
});

test('generateFrontBackSvg emits valid millimeter SVG with both panels', () => {
  const svg = generateFrontBackSvg({
    bottleDiameterMm: 80,
    frontWidthMm: 80,
    backWidthMm: 70,
    labelHeightMm: 95,
  });

  assert.ok(svg.includes('id="front-label"'));
  assert.ok(svg.includes('id="back-label"'));
  assert.ok(svg.includes('FRONT LABEL'));
  assert.ok(svg.includes('BACK LABEL'));
});

test('CLI executes wrap and speed subcommands cleanly', () => {
  const out = execFileSync(process.execPath, [
    CLI_PATH,
    'speed',
    '--bph',
    '36000',
    '--diameter',
    '64',
    '--gap',
    '10',
  ]).toString('utf8');
  const parsed = JSON.parse(out);
  assert.equal(parsed.bpm, 600);
  assert.equal(parsed.conveyorSpeedMPerMin, 44.4);
});
