"""Pure textbook packaging geometry and kinematic conversion functions.

Zero third-party dependencies. All formulas use standard SI/metric geometry.
"""

from __future__ import annotations

import math
from dataclasses import asdict, dataclass
from typing import Any


def _assert_positive(name: str, value: float) -> None:
    if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value) or value <= 0:
        raise ValueError(f"{name} must be a finite number > 0 (received {value!r}).")


def _assert_non_negative(name: str, value: float) -> None:
    if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value) or value < 0:
        raise ValueError(f"{name} must be a finite number >= 0 (received {value!r}).")


@dataclass(frozen=True)
class WrapAroundResult:
    bottle_diameter_mm: float
    circumference_mm: float
    overlap_mm: float
    cut_length_mm: float
    label_height_mm: float
    visible_panel_width_mm: float
    bleed_mm: float
    bleed_width_mm: float
    bleed_height_mm: float
    safe_margin_mm: float
    safe_width_mm: float
    safe_height_mm: float
    label_area_cm2: float

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class FrontBackResult:
    bottle_diameter_mm: float
    circumference_mm: float
    front_width_mm: float
    back_width_mm: float
    label_height_mm: float
    front_coverage_deg: float
    back_coverage_deg: float
    remaining_side_gap_each_mm: float
    bleed_mm: float
    safe_margin_mm: float
    front_bleed_width_mm: float
    back_bleed_width_mm: float
    bleed_height_mm: float

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class LineSpeedResult:
    bph: float
    bpm: float
    bps: float
    pitch_mm: float
    conveyor_speed_m_per_min: float
    conveyor_speed_m_per_sec: float
    label_web_speed_m_per_min: float | None
    daily_bottles: int
    annual_bottles: int

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class LabelRollResult:
    roll_outer_diameter_mm: float
    core_outer_diameter_mm: float
    web_thickness_um: float
    roll_length_m: float
    pitch_on_web_mm: float
    estimated_labels_per_roll: int
    theoretical_runtime_min: float | None

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def wrap_around_geometry(
    bottle_diameter_mm: float,
    label_height_mm: float,
    overlap_mm: float = 12.0,
    bleed_mm: float = 2.0,
    safe_margin_mm: float = 3.0,
) -> WrapAroundResult:
    """Compute wrap-around cylindrical label dimensions from bottle diameter & overlap."""
    _assert_positive("bottle_diameter_mm", bottle_diameter_mm)
    _assert_positive("label_height_mm", label_height_mm)
    _assert_non_negative("overlap_mm", overlap_mm)
    _assert_non_negative("bleed_mm", bleed_mm)
    _assert_non_negative("safe_margin_mm", safe_margin_mm)

    circumference = math.pi * bottle_diameter_mm
    if overlap_mm >= circumference:
        raise ValueError(
            f"overlap_mm ({overlap_mm}) must be smaller than circumference ({circumference:.2f} mm)."
        )

    cut_length = circumference + overlap_mm
    safe_width = cut_length - 2.0 * safe_margin_mm
    safe_height = label_height_mm - 2.0 * safe_margin_mm
    if safe_width <= 0 or safe_height <= 0:
        raise ValueError(
            f"safe_margin_mm ({safe_margin_mm}) is too large for label ({cut_length:.2f} x {label_height_mm} mm)."
        )

    return WrapAroundResult(
        bottle_diameter_mm=round(bottle_diameter_mm, 2),
        circumference_mm=round(circumference, 2),
        overlap_mm=round(overlap_mm, 2),
        cut_length_mm=round(cut_length, 2),
        label_height_mm=round(label_height_mm, 2),
        visible_panel_width_mm=round(circumference - overlap_mm, 2),
        bleed_mm=round(bleed_mm, 2),
        bleed_width_mm=round(cut_length + 2.0 * bleed_mm, 2),
        bleed_height_mm=round(label_height_mm + 2.0 * bleed_mm, 2),
        safe_margin_mm=round(safe_margin_mm, 2),
        safe_width_mm=round(safe_width, 2),
        safe_height_mm=round(safe_height, 2),
        label_area_cm2=round((cut_length * label_height_mm) / 100.0, 2),
    )


def front_back_geometry(
    bottle_diameter_mm: float,
    front_width_mm: float,
    label_height_mm: float,
    back_width_mm: float | None = None,
    bleed_mm: float = 2.0,
    safe_margin_mm: float = 3.0,
) -> FrontBackResult:
    """Compute front & back panel label geometry on a cylindrical container."""
    back_w = front_width_mm if back_width_mm is None else back_width_mm
    _assert_positive("bottle_diameter_mm", bottle_diameter_mm)
    _assert_positive("front_width_mm", front_width_mm)
    _assert_positive("back_width_mm", back_w)
    _assert_positive("label_height_mm", label_height_mm)
    _assert_non_negative("bleed_mm", bleed_mm)
    _assert_non_negative("safe_margin_mm", safe_margin_mm)

    circumference = math.pi * bottle_diameter_mm
    total_span = front_width_mm + back_w
    if total_span >= circumference:
        raise ValueError(
            f"Combined front + back widths ({total_span:.2f} mm) must be less than circumference ({circumference:.2f} mm)."
        )
    if (
        front_width_mm - 2.0 * safe_margin_mm <= 0
        or back_w - 2.0 * safe_margin_mm <= 0
        or label_height_mm - 2.0 * safe_margin_mm <= 0
    ):
        raise ValueError(f"safe_margin_mm ({safe_margin_mm}) is too large for panel dimensions.")

    return FrontBackResult(
        bottle_diameter_mm=round(bottle_diameter_mm, 2),
        circumference_mm=round(circumference, 2),
        front_width_mm=round(front_width_mm, 2),
        back_width_mm=round(back_w, 2),
        label_height_mm=round(label_height_mm, 2),
        front_coverage_deg=round((front_width_mm / circumference) * 360.0, 1),
        back_coverage_deg=round((back_w / circumference) * 360.0, 1),
        remaining_side_gap_each_mm=round((circumference - total_span) / 2.0, 2),
        bleed_mm=round(bleed_mm, 2),
        safe_margin_mm=round(safe_margin_mm, 2),
        front_bleed_width_mm=round(front_width_mm + 2.0 * bleed_mm, 2),
        back_bleed_width_mm=round(back_w + 2.0 * bleed_mm, 2),
        bleed_height_mm=round(label_height_mm + 2.0 * bleed_mm, 2),
    )


def line_speed_kinematics(
    bph: float,
    bottle_diameter_mm: float,
    bottle_gap_mm: float = 10.0,
    label_length_mm: float | None = None,
    web_gap_mm: float = 3.0,
    hours_per_day: float = 16.0,
    days_per_year: float = 300.0,
) -> LineSpeedResult:
    """Pure kinematic conversion between BPH, BPM, BPS, conveyor speed, and web speed."""
    _assert_positive("bph", bph)
    _assert_positive("bottle_diameter_mm", bottle_diameter_mm)
    _assert_non_negative("bottle_gap_mm", bottle_gap_mm)
    _assert_non_negative("web_gap_mm", web_gap_mm)
    _assert_positive("hours_per_day", hours_per_day)
    _assert_positive("days_per_year", days_per_year)
    if label_length_mm is not None:
        _assert_positive("label_length_mm", label_length_mm)

    bpm = bph / 60.0
    bps = bph / 3600.0
    pitch = bottle_diameter_mm + bottle_gap_mm
    conveyor_m_min = (bpm * pitch) / 1000.0
    conveyor_m_sec = conveyor_m_min / 60.0

    web_speed = (
        round((bpm * (label_length_mm + web_gap_mm)) / 1000.0, 2)
        if label_length_mm is not None
        else None
    )
    daily = round(bph * hours_per_day)
    annual = round(daily * days_per_year)

    return LineSpeedResult(
        bph=round(bph, 2),
        bpm=round(bpm, 2),
        bps=round(bps, 2),
        pitch_mm=round(pitch, 2),
        conveyor_speed_m_per_min=round(conveyor_m_min, 2),
        conveyor_speed_m_per_sec=round(conveyor_m_sec, 3),
        label_web_speed_m_per_min=web_speed,
        daily_bottles=daily,
        annual_bottles=annual,
    )


def label_roll_geometry(
    roll_outer_diameter_mm: float,
    core_outer_diameter_mm: float,
    web_thickness_um: float,
    label_length_mm: float,
    web_gap_mm: float = 0.0,
    bpm: float | None = None,
) -> LabelRollResult:
    """Estimate roll web length & label count using spiral cross-sectional area conservation."""
    _assert_positive("roll_outer_diameter_mm", roll_outer_diameter_mm)
    _assert_positive("core_outer_diameter_mm", core_outer_diameter_mm)
    _assert_positive("web_thickness_um", web_thickness_um)
    _assert_positive("label_length_mm", label_length_mm)
    _assert_non_negative("web_gap_mm", web_gap_mm)
    if bpm is not None:
        _assert_positive("bpm", bpm)
    if roll_outer_diameter_mm <= core_outer_diameter_mm:
        raise ValueError(
            f"roll_outer_diameter_mm ({roll_outer_diameter_mm}) must exceed core_outer_diameter_mm ({core_outer_diameter_mm})."
        )

    thickness_mm = web_thickness_um / 1000.0
    annular_area_mm2 = (math.pi / 4.0) * (
        roll_outer_diameter_mm**2 - core_outer_diameter_mm**2
    )
    roll_length_mm = annular_area_mm2 / thickness_mm
    roll_length_m = roll_length_mm / 1000.0
    pitch_on_web = label_length_mm + web_gap_mm
    labels_per_roll = math.floor(roll_length_mm / pitch_on_web)
    runtime_min = round(labels_per_roll / bpm, 1) if bpm is not None else None

    return LabelRollResult(
        roll_outer_diameter_mm=round(roll_outer_diameter_mm, 2),
        core_outer_diameter_mm=round(core_outer_diameter_mm, 2),
        web_thickness_um=round(web_thickness_um, 2),
        roll_length_m=round(roll_length_m, 1),
        pitch_on_web_mm=round(pitch_on_web, 2),
        estimated_labels_per_roll=labels_per_roll,
        theoretical_runtime_min=runtime_min,
    )
