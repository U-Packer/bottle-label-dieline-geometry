import test from 'node:test';
import assert from 'node:assert/strict';

import { generateWrapAroundSvg } from '../src/index.mjs';

for (const [diameter, height, overlap, cut] of [
  [6, 40, 2, 20.85],
  [16, 40, 3, 53.27],
  [8, 8, 0, 25.13],
  [64, 60, 12, 213.06],
]) {
  test(`wrap SVG keeps the ruler, legend and cut at 1:1 for OD ${diameter} mm`, () => {
    const svg = generateWrapAroundSvg({
      bottleDiameterMm: diameter,
      labelHeightMm: height,
      overlapMm: overlap,
    });
    const [, width, pageHeight] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    assert.ok(svg.includes(`width="${width}mm"`));
    assert.ok(svg.includes(`height="${pageHeight}mm"`));
    const [, trimWidth, trimHeight] = svg.match(/id="trim-cut-line">\s*<rect [^>]*width="([\d.]+)" height="([\d.]+)"/);
    assert.equal(Number(trimWidth), cut);
    assert.equal(Number(trimHeight), height);

    const [, rulerX] = svg.match(/<rect x="([\d.]+)" [^>]*width="50" height="3"/);
    assert.ok(Number(rulerX) + 50 <= Number(width));
    const legend = [...svg.matchAll(/<text x="([\d.]+)"[^>]*>[^<]*(Red: Trim|Blue: Bleed|Green: Safe Zone)/g)];
    assert.equal(legend.length, 3);
    for (const [, x] of legend) assert.ok(Number(x) + 26 < Number(width));
    const [, noteY] = svg.match(/<text [^>]*y="([\d.]+)"[^>]*>PRIMARY PRINT/);
    if (diameter < 20) {
      assert.ok(Number(noteY) > 26 + height + 4);
    } else {
      assert.deepEqual([Number(width), Number(pageHeight)], [259.06, 118]);
      assert.ok(Number(noteY) > 28 && Number(noteY) < 28 + height);
    }
  });
}
