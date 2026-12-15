"""Pure-geometry bottle label die-line & packaging line kinematics toolkit (U-Packer)."""

from .geometry import (
    FrontBackResult,
    LabelRollResult,
    LineSpeedResult,
    WrapAroundResult,
    front_back_geometry,
    label_roll_geometry,
    line_speed_kinematics,
    wrap_around_geometry,
)
from .svg import generate_front_back_svg, generate_wrap_around_svg

__all__ = [
    "WrapAroundResult",
    "FrontBackResult",
    "LineSpeedResult",
    "LabelRollResult",
    "wrap_around_geometry",
    "front_back_geometry",
    "line_speed_kinematics",
    "label_roll_geometry",
    "generate_wrap_around_svg",
    "generate_front_back_svg",
]
