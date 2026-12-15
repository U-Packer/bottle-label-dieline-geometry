# bottle-label-dieline-geometry

Zero-dependency, dual-language (**Node.js / TypeScript** + **Python 3**) pure-geometry toolkit and **1:1 true-scale millimeter SVG die-line generator** for bottle labels and bottling-line kinematics.

Maintained by **U-Packer** — the international brand of **Guangzhou U-Packer Automation Equipment Co., Ltd.** (广州宇派自动化设备有限公司).

---

## Features

- **Wrap-Around Cylindrical Label Geometry**: Computes bottle circumference ($\pi D$), total cut length, bleed box, safe artwork bounds, visible wrap width, and label area.
- **Front & Back Panel Label Geometry**: Computes arc coverage angles (degrees) and symmetric side gaps on cylindrical containers, flagging panel collisions before artwork printing.
- **1:1 Printable Millimeter SVG Die-Lines**: Outputs layered vector SVGs (`bleed-box`, `trim-cut-line`, `safe-artwork-zone`, `overlap-seam-zone`, `dimension-annotations`) ready for Adobe Illustrator, Inkscape, or 100%-scale office printing — complete with a built-in **50 mm physical calibration ruler** so you can verify print scale with a ruler before test-wrapping on a real bottle.
- **Pure BPH / BPM / Conveyor / Web Speed Kinematics**: Converts production throughput (`BPH` ↔ `BPM` ↔ `BPS`), conveyor linear speed (`m/min` and `m/s`), label web speed, and shift output.
- **Label Roll Length & Runtime Estimation**: Classic spiral cross-sectional area conservation formula for roll outer diameter, core diameter, and web thickness (µm).
- **Zero Runtime Dependencies**: Runs natively on Node.js 18+ and Python 3.9+.

---

## Example Generated 1:1 SVG Die-Line

Generated directly by this tool (`500 ml PET water bottle`, OD 64 mm × H 60 mm, 12 mm OPP overlap seam):

![500ml PET Water Wrap-Around Label Die-Line](examples/500ml-pet-water-wrap-dieline.svg)

And a front & back self-adhesive panel layout (`1 L bottle`, OD 80 mm, 80 mm front + 70 mm back × H 95 mm):

![1L Front and Back Label Die-Line](examples/1l-edible-oil-front-back-dieline.svg)

---

## Quick Start — Node.js / CLI

### Command Line

```bash
# 1. Generate a 1:1 wrap-around OPP label die-line SVG
node src/cli.mjs wrap --diameter 64 --height 60 --overlap 12 --svg wrap-500ml.svg

# 2. Generate a front & back self-adhesive label die-line SVG
node src/cli.mjs front-back --diameter 80 --front 80 --back 70 --height 95 --svg front-back-1l.svg

# 3. Convert BPH to conveyor linear speed and web speed
node src/cli.mjs speed --bph 18000 --diameter 64 --gap 10 --label-length 213 --web-gap 0

# 4. Estimate roll web length and theoretical runtime per roll
node src/cli.mjs roll --od 380 --core 76 --thickness 40 --label-length 213 --web-gap 0 --bpm 300
```

### JavaScript / TypeScript API

```js
import {
  wrapAroundGeometry,
  generateWrapAroundSvg,
  lineSpeedKinematics,
  labelRollGeometry,
} from '@u-packer/bottle-label-dieline-geometry';

const dims = wrapAroundGeometry({
  bottleDiameterMm: 64,
  labelHeightMm: 60,
  overlapMm: 12,
});
// { circumferenceMm: 201.06, cutLengthMm: 213.06, visiblePanelWidthMm: 189.06, ... }

const svg = generateWrapAroundSvg({
  bottleDiameterMm: 64,
  labelHeightMm: 60,
  overlapMm: 12,
  title: '500 ml PET Water — OPP Wrap-Around Die-Line',
});
```

---

## Quick Start — Python 3

### Command Line

```bash
PYTHONPATH=python python -m bottle_label_geometry.cli wrap --diameter 64 --height 60 --overlap 12 --svg wrap-500ml.svg
PYTHONPATH=python python -m bottle_label_geometry.cli speed --bph 18000 --diameter 64 --gap 10 --label-length 213
PYTHONPATH=python python -m bottle_label_geometry.cli roll --od 380 --core 76 --thickness 40 --label-length 213 --bpm 300
```

### Python API

```python
from bottle_label_geometry import (
    wrap_around_geometry,
    generate_wrap_around_svg,
    line_speed_kinematics,
    label_roll_geometry,
)

dims = wrap_around_geometry(bottle_diameter_mm=64.0, label_height_mm=60.0, overlap_mm=12.0)
print(dims.cut_length_mm)  # 213.06
```

---

## Pure Geometry Reference

| Calculation | Formula |
|---|---|
| Cylindrical Circumference | $C = \pi \cdot D$ |
| Wrap-Around Cut Length | $L = \pi \cdot D + \text{overlap}$ |
| Front/Back Arc Coverage | $\theta = \frac{W}{\pi \cdot D} \times 360^\circ$ |
| Conveyor Linear Speed | $v_{\text{m/min}} = \frac{\text{BPM} \times (D + \text{gap}_{\text{mm}})}{1000}$ |
| Roll Web Length (Spiral Conservation) | $L_{\text{roll, m}} = \frac{\pi (D_{\text{out}}^2 - D_{\text{core}}^2)}{4 \cdot t_{\text{mm}} \cdot 1000}$ |

---

## Scope Boundary & Full Online Engineering Tools

This open-source library intentionally covers **pure geometric & unit conversions** only. For production machine selection, rotary station sizing, overcapacity buffering, and hot-melt adhesive consumption & TCO modeling, use the full interactive calculators on **[u-packer.com/tools](https://www.u-packer.com/tools/)**:

- **[Labeling Capacity Calculator](https://www.u-packer.com/tools/labeling-capacity-calculator/)** — Line throughput tier matching across 1,200–58,000 BPH
- **[Bottle Label Size Checker](https://www.u-packer.com/tools/bottle-label-size-checker/)** — Interactive container & label feasibility check
- **[Hot-Melt Glue Cost Calculator](https://www.u-packer.com/tools/hot-melt-glue-cost-calculator/)** — OPP hot-melt adhesive operating cost estimator
- **[RFQ & 32-Point FAT Templates](https://github.com/U-Packer/bottle-labeling-rfq-fat-templates)** — Open-source procurement specification & pre-shipment acceptance checklists

---

## Running Tests

```bash
# Node.js built-in test runner (no dependencies required)
npm test

# Python test suite
PYTHONPATH=python pytest -v python/tests
```

## License

MIT License — see [`LICENSE`](LICENSE).  
Questions or packaging engineering feedback: [autumn@u-packer.com](mailto:autumn@u-packer.com) · [https://www.u-packer.com/](https://www.u-packer.com/)
