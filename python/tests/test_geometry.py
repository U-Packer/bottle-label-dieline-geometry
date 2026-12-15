import pytest

from bottle_label_geometry import (
    front_back_geometry,
    generate_front_back_svg,
    generate_wrap_around_svg,
    label_roll_geometry,
    line_speed_kinematics,
    wrap_around_geometry,
)


def test_wrap_around_geometry_parity() -> None:
    res = wrap_around_geometry(
        bottle_diameter_mm=64.0,
        label_height_mm=60.0,
        overlap_mm=12.0,
        bleed_mm=2.0,
        safe_margin_mm=3.0,
    )
    assert res.circumference_mm == 201.06
    assert res.cut_length_mm == 213.06
    assert res.visible_panel_width_mm == 189.06
    assert res.bleed_width_mm == 217.06
    assert res.bleed_height_mm == 64.0
    assert res.safe_width_mm == 207.06
    assert res.safe_height_mm == 54.0
    assert res.label_area_cm2 == 127.84


def test_wrap_around_validation_errors() -> None:
    with pytest.raises(ValueError):
        wrap_around_geometry(bottle_diameter_mm=-5, label_height_mm=50)
    with pytest.raises(ValueError):
        wrap_around_geometry(bottle_diameter_mm=20, label_height_mm=50, overlap_mm=70)


def test_front_back_geometry_parity() -> None:
    res = front_back_geometry(
        bottle_diameter_mm=80.0,
        front_width_mm=80.0,
        back_width_mm=70.0,
        label_height_mm=95.0,
    )
    assert res.circumference_mm == 251.33
    assert res.remaining_side_gap_each_mm == 50.66
    assert res.front_coverage_deg == 114.6
    assert res.back_coverage_deg == 100.3


def test_line_speed_kinematics_parity() -> None:
    res = line_speed_kinematics(
        bph=18000,
        bottle_diameter_mm=64.0,
        bottle_gap_mm=10.0,
        label_length_mm=213.0,
        web_gap_mm=0.0,
    )
    assert res.bpm == 300.0
    assert res.bps == 5.0
    assert res.pitch_mm == 74.0
    assert res.conveyor_speed_m_per_min == 22.2
    assert res.conveyor_speed_m_per_sec == 0.37
    assert res.label_web_speed_m_per_min == 63.9
    assert res.daily_bottles == 288000


def test_label_roll_geometry_parity() -> None:
    res = label_roll_geometry(
        roll_outer_diameter_mm=380.0,
        core_outer_diameter_mm=76.0,
        web_thickness_um=40.0,
        label_length_mm=213.0,
        web_gap_mm=0.0,
        bpm=300.0,
    )
    assert res.roll_length_m == 2721.9
    assert res.estimated_labels_per_roll == 12778
    assert res.theoretical_runtime_min == 42.6


def test_svg_generators_emit_true_scale_mm_output() -> None:
    wrap_svg = generate_wrap_around_svg(bottle_diameter_mm=64.0, label_height_mm=60.0)
    assert 'width="' in wrap_svg and 'mm"' in wrap_svg
    assert 'id="overlap-seam-zone"' in wrap_svg
    assert 'id="calibration-ruler"' in wrap_svg

    fb_svg = generate_front_back_svg(
        bottle_diameter_mm=80.0, front_width_mm=80.0, back_width_mm=70.0, label_height_mm=95.0
    )
    assert 'id="front-label"' in fb_svg
    assert 'id="back-label"' in fb_svg
