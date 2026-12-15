"""Zero-dependency Python CLI for bottle-label-dieline-geometry."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .geometry import (
    front_back_geometry,
    label_roll_geometry,
    line_speed_kinematics,
    wrap_around_geometry,
)
from .svg import generate_front_back_svg, generate_wrap_around_svg


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="bottle-dieline",
        description="Pure-geometry bottle label die-line & line-speed toolkit (U-Packer).",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_wrap = sub.add_parser("wrap", help="Wrap-around cylindrical label geometry & SVG.")
    p_wrap.add_argument("--diameter", type=float, required=True)
    p_wrap.add_argument("--height", type=float, required=True)
    p_wrap.add_argument("--overlap", type=float, default=12.0)
    p_wrap.add_argument("--bleed", type=float, default=2.0)
    p_wrap.add_argument("--safe", type=float, default=3.0)
    p_wrap.add_argument("--title", type=str, default=None)
    p_wrap.add_argument("--svg", type=Path, default=None)

    p_fb = sub.add_parser("front-back", help="Front & back panel label geometry & SVG.")
    p_fb.add_argument("--diameter", type=float, required=True)
    p_fb.add_argument("--front", type=float, required=True)
    p_fb.add_argument("--back", type=float, default=None)
    p_fb.add_argument("--height", type=float, required=True)
    p_fb.add_argument("--bleed", type=float, default=2.0)
    p_fb.add_argument("--safe", type=float, default=3.0)
    p_fb.add_argument("--title", type=str, default=None)
    p_fb.add_argument("--svg", type=Path, default=None)

    p_spd = sub.add_parser("speed", help="Pure BPH/BPM/conveyor/web speed conversion.")
    p_spd.add_argument("--bph", type=float, required=True)
    p_spd.add_argument("--diameter", type=float, required=True)
    p_spd.add_argument("--gap", type=float, default=10.0)
    p_spd.add_argument("--label-length", type=float, default=None)
    p_spd.add_argument("--web-gap", type=float, default=3.0)
    p_spd.add_argument("--hours", type=float, default=16.0)
    p_spd.add_argument("--days", type=float, default=300.0)

    p_roll = sub.add_parser("roll", help="Spiral label roll length & theoretical runtime.")
    p_roll.add_argument("--od", type=float, required=True)
    p_roll.add_argument("--core", type=float, required=True)
    p_roll.add_argument("--thickness", type=float, required=True)
    p_roll.add_argument("--label-length", type=float, required=True)
    p_roll.add_argument("--web-gap", type=float, default=0.0)
    p_roll.add_argument("--bpm", type=float, default=None)

    args = parser.parse_args(argv)

    if args.command == "wrap":
        res = wrap_around_geometry(
            bottle_diameter_mm=args.diameter,
            label_height_mm=args.height,
            overlap_mm=args.overlap,
            bleed_mm=args.bleed,
            safe_margin_mm=args.safe,
        )
        if args.svg is not None:
            svg = generate_wrap_around_svg(
                bottle_diameter_mm=args.diameter,
                label_height_mm=args.height,
                overlap_mm=args.overlap,
                bleed_mm=args.bleed,
                safe_margin_mm=args.safe,
                title=args.title,
            )
            args.svg.write_text(svg, encoding="utf-8")
            print(f"Wrote 1:1 true-scale SVG die-line to {args.svg}", file=sys.stderr)
    elif args.command == "front-back":
        res = front_back_geometry(
            bottle_diameter_mm=args.diameter,
            front_width_mm=args.front,
            back_width_mm=args.back,
            label_height_mm=args.height,
            bleed_mm=args.bleed,
            safe_margin_mm=args.safe,
        )
        if args.svg is not None:
            svg = generate_front_back_svg(
                bottle_diameter_mm=args.diameter,
                front_width_mm=args.front,
                back_width_mm=args.back,
                label_height_mm=args.height,
                bleed_mm=args.bleed,
                safe_margin_mm=args.safe,
                title=args.title,
            )
            args.svg.write_text(svg, encoding="utf-8")
            print(f"Wrote 1:1 true-scale SVG die-line to {args.svg}", file=sys.stderr)
    elif args.command == "speed":
        res = line_speed_kinematics(
            bph=args.bph,
            bottle_diameter_mm=args.diameter,
            bottle_gap_mm=args.gap,
            label_length_mm=args.label_length,
            web_gap_mm=args.web_gap,
            hours_per_day=args.hours,
            days_per_year=args.days,
        )
    else:
        res = label_roll_geometry(
            roll_outer_diameter_mm=args.od,
            core_outer_diameter_mm=args.core,
            web_thickness_um=args.thickness,
            label_length_mm=args.label_length,
            web_gap_mm=args.web_gap,
            bpm=args.bpm,
        )

    print(json.dumps(res.to_dict(), indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
