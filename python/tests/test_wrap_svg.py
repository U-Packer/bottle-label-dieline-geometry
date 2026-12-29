from xml.etree import ElementTree as ET

import pytest

from bottle_label_geometry import generate_wrap_around_svg


@pytest.mark.parametrize(
    "diameter,height,overlap,cut",
    [(6, 40, 2, 20.85), (16, 40, 3, 53.27), (8, 8, 0, 25.13), (64, 60, 12, 213.06)],
)
def test_wrap_layout_keeps_true_scale(diameter, height, overlap, cut):
    root = ET.fromstring(generate_wrap_around_svg(diameter, height, overlap))
    _, _, width, page_height = root.get("viewBox").split()
    assert root.get("width") == width + "mm"
    assert root.get("height") == page_height + "mm"
    trim = root.find(".//{*}g[@id='trim-cut-line']/{*}rect")
    assert float(trim.get("width")) == cut
    assert float(trim.get("height")) == height

    ruler = root.find(".//{*}g[@id='calibration-ruler']")
    scale = ruler.find("{*}rect[@width='50'][@height='3']")
    assert float(scale.get("x")) + 50 <= float(width)
    for caption in ("Red: Trim", "Blue: Bleed", "Green: Safe Zone"):
        legend = next(t for t in ruler.findall("{*}text") if caption in t.text)
        assert float(legend.get("x")) + 26 < float(width)
    note = root.find(".//{*}g[@id='safe-artwork-zone']/{*}text")
    if diameter < 20:
        assert float(note.get("y")) > 26 + height + 4
    else:
        assert (float(width), float(page_height)) == (259.06, 118)
        assert 28 < float(note.get("y")) < 28 + height
