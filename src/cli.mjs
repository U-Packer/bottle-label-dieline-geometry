#!/usr/bin/env node
/**
 * Zero-dependency CLI for @u-packer/bottle-label-dieline-geometry.
 *
 * Commands:
 *   bottle-dieline wrap --diameter 64 --height 60 [--overlap 12] [--svg out.svg]
 *   bottle-dieline front-back --diameter 80 --front 75 [--back 70] --height 95 [--svg out.svg]
 *   bottle-dieline speed --bph 18000 --diameter 64 [--gap 10] [--label-length 213]
 *   bottle-dieline roll --od 380 --core 76 --thickness 40 --label-length 213 [--web-gap 0] [--bpm 300]
 */

import { writeFileSync } from 'node:fs';
import {
  wrapAroundGeometry,
  frontBackGeometry,
  lineSpeedKinematics,
  labelRollGeometry,
  generateWrapAroundSvg,
  generateFrontBackSvg,
} from './index.mjs';

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = rest[i + 1];
    if (next === undefined || next.startsWith('--')) {
      flags[key] = true;
    } else {
      flags[key] = next;
      i += 1;
    }
  }
  return { command, flags };
}

function num(flags, key, fallback = undefined) {
  if (flags[key] === undefined) return fallback;
  const parsed = Number(flags[key]);
  if (!Number.isFinite(parsed)) {
    throw new Error(`--${key} must be a valid number (received "${flags[key]}").`);
  }
  return parsed;
}

function printHelp() {
  console.log(`bottle-dieline — Pure-geometry bottle label & packaging line toolkit (U-Packer)

Usage:
  bottle-dieline wrap --diameter <mm> --height <mm> [--overlap 12] [--bleed 2] [--safe 3] [--title "..."] [--svg <out.svg>]
  bottle-dieline front-back --diameter <mm> --front <mm> [--back <mm>] --height <mm> [--bleed 2] [--safe 3] [--title "..."] [--svg <out.svg>]
  bottle-dieline speed --bph <n> --diameter <mm> [--gap 10] [--label-length <mm>] [--web-gap 3]
  bottle-dieline roll --od <mm> --core <mm> --thickness <um> --label-length <mm> [--web-gap 0] [--bpm <n>]

Note: Pure geometric & unit conversions only. For machine sizing & OPP hot-melt TCO modeling,
visit https://www.u-packer.com/tools/`);
}

function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  if (!command || command === '--help' || command === '-h' || flags.help) {
    printHelp();
    return 0;
  }

  let result;
  let svgOut = null;

  if (command === 'wrap') {
    const input = {
      bottleDiameterMm: num(flags, 'diameter'),
      labelHeightMm: num(flags, 'height'),
      overlapMm: num(flags, 'overlap', 12),
      bleedMm: num(flags, 'bleed', 2),
      safeMarginMm: num(flags, 'safe', 3),
      title: typeof flags.title === 'string' ? flags.title : undefined,
    };
    result = wrapAroundGeometry(input);
    if (typeof flags.svg === 'string') {
      svgOut = generateWrapAroundSvg(input);
      writeFileSync(flags.svg, svgOut, 'utf8');
    }
  } else if (command === 'front-back') {
    const front = num(flags, 'front');
    const input = {
      bottleDiameterMm: num(flags, 'diameter'),
      frontWidthMm: front,
      backWidthMm: num(flags, 'back', front),
      labelHeightMm: num(flags, 'height'),
      bleedMm: num(flags, 'bleed', 2),
      safeMarginMm: num(flags, 'safe', 3),
      title: typeof flags.title === 'string' ? flags.title : undefined,
    };
    result = frontBackGeometry(input);
    if (typeof flags.svg === 'string') {
      svgOut = generateFrontBackSvg(input);
      writeFileSync(flags.svg, svgOut, 'utf8');
    }
  } else if (command === 'speed') {
    result = lineSpeedKinematics({
      bph: num(flags, 'bph'),
      bottleDiameterMm: num(flags, 'diameter'),
      bottleGapMm: num(flags, 'gap', 10),
      labelLengthMm: num(flags, 'label-length'),
      webGapMm: num(flags, 'web-gap', 3),
      hoursPerDay: num(flags, 'hours', 16),
      daysPerYear: num(flags, 'days', 300),
    });
  } else if (command === 'roll') {
    result = labelRollGeometry({
      rollOuterDiameterMm: num(flags, 'od'),
      coreOuterDiameterMm: num(flags, 'core'),
      webThicknessUm: num(flags, 'thickness'),
      labelLengthMm: num(flags, 'label-length'),
      webGapMm: num(flags, 'web-gap', 0),
      bpm: num(flags, 'bpm'),
    });
  } else {
    throw new Error(`Unknown command "${command}". Run with --help for usage.`);
  }

  console.log(JSON.stringify(result, null, 2));
  if (svgOut && typeof flags.svg === 'string') {
    console.error(`Wrote 1:1 true-scale SVG die-line to ${flags.svg}`);
  }
  return 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
