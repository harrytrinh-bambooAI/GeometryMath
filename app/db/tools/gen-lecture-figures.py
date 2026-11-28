#!/usr/bin/env python3
"""T-261128-79 (UAT-12): sinh server/src/main/resources/knowledge/lecture-figures.json.

Hình tĩnh cho 10 bài giảng mẫu (phủ 100 % từ khóa vì mọi từ khóa trỏ về một trong 10 bài): tọa độ 3D chính xác
(z hướng lên), web (shared/lecture/LectureFigure.tsx) chiếu xiên kiểu SGK thành SVG. hl = đối tượng chính tô sáng,
hl2 = đối tượng phụ (màu thứ hai), dash = nét khuất. Chạy (từ app/): python3 db/tools/gen-lecture-figures.py
"""
import json
import math
import os

F = {}


def seg(a, b, **k):
    d = {"a": a, "b": b}
    d.update(k)
    return d


PLANE = {"P1": [-3, -2, 0], "P2": [3, -2, 0], "P3": [3, 2, 0], "P4": [-3, 2, 0]}

F["duong-thang-vuong-goc-voi-mat-phang"] = {
    "caption": "d ⊥ a và d ⊥ b, với a, b cắt nhau tại O trong (P) ⇒ d ⊥ (P).",
    "points": {**PLANE, "O": [0, 0, 0], "D": [0, 0, 3], "A1": [-2.4, 0, 0], "A2": [2.4, 0, 0],
               "B1": [-1.2, -1.8, 0], "B2": [1.2, 1.8, 0]},
    "faces": [{"pts": ["P1", "P2", "P3", "P4"], "label": "(P)", "labelAt": "P2"}],
    "segments": [seg("O", "D", hl=True, label="d"), seg("A1", "A2", label="a"), seg("B1", "B2", label="b")],
    "rightAngles": [{"at": "O", "a": "D", "b": "A2"}, {"at": "O", "a": "D", "b": "B2"}],
    "labels": ["O"],
    "legend": "Tô đỏ: đường thẳng d vuông góc với mặt phẳng (P).",
}

F["hinh-chieu-vuong-goc"] = {
    "caption": "H là hình chiếu vuông góc của M trên (P): MH ⊥ (P), H ∈ (P).",
    "points": {**PLANE, "M": [0.5, 0.3, 2.6], "H": [0.5, 0.3, 0], "A": [-1.8, -0.6, 0]},
    "faces": [{"pts": ["P1", "P2", "P3", "P4"], "label": "(P)", "labelAt": "P2"}],
    "segments": [seg("M", "H", hl=True), seg("M", "A"), seg("A", "H", hl2=True)],
    "rightAngles": [{"at": "H", "a": "M", "b": "A"}],
    "labels": ["M", "H", "A"],
    "legend": "Tô đỏ: đoạn MH vuông góc với (P); tô xanh: AH là hình chiếu của AM.",
}

F["goc-giua-duong-thang-va-mat-phang"] = {
    "caption": "Góc giữa SA và (P) là góc SAH, với H là hình chiếu của S trên (P).",
    "points": {"P1": [-3.5, -2, 0], "P2": [3, -2, 0], "P3": [3, 2, 0], "P4": [-3.5, 2, 0],
               "S": [1.2, 0.4, 2.6], "H": [1.2, 0.4, 0], "A": [-2, -0.6, 0]},
    "faces": [{"pts": ["P1", "P2", "P3", "P4"], "label": "(P)", "labelAt": "P2"}],
    "segments": [seg("S", "A", hl=True), seg("A", "H", hl=True), seg("S", "H", dash=True)],
    "rightAngles": [{"at": "H", "a": "S", "b": "A"}],
    "angles": [{"at": "A", "a": "S", "b": "H", "label": "φ", "hl": True}],
    "labels": ["S", "A", "H"],
    "legend": "Tô đỏ: SA, hình chiếu AH và góc φ = SAH.",
}

F["khoang-cach-giua-hai-mat-phang-song-song"] = {
    "caption": "(P) ∥ (Q): khoảng cách bằng MH, với M ∈ (P) và H là hình chiếu của M trên (Q).",
    "points": {"P1": [-3, -2, 2.4], "P2": [3, -2, 2.4], "P3": [3, 2, 2.4], "P4": [-3, 2, 2.4],
               "Q1": [-3, -2, 0], "Q2": [3, -2, 0], "Q3": [3, 2, 0], "Q4": [-3, 2, 0],
               "M": [0, 0, 2.4], "H": [0, 0, 0], "K": [1.8, 0, 0]},
    "faces": [{"pts": ["P1", "P2", "P3", "P4"], "label": "(P)", "labelAt": "P2"},
              {"pts": ["Q1", "Q2", "Q3", "Q4"], "label": "(Q)", "labelAt": "Q2"}],
    "segments": [seg("M", "H", hl=True, label="d")],
    "rightAngles": [{"at": "H", "a": "M", "b": "K"}],
    "labels": ["M", "H"],
    "legend": "Tô đỏ: đoạn vuông góc MH giữa hai mặt phẳng song song.",
}

F["the-tich-khoi-lang-tru"] = {
    "caption": "V = S_đáy · h: diện tích đáy ABC nhân chiều cao h = AA'.",
    "points": {"A": [0, 0, 0], "B": [3, 0, 0], "C": [1, 2.2, 0], "A'": [0, 0, 2.6], "B'": [3, 0, 2.6],
               "C'": [1, 2.2, 2.6]},
    "faces": [{"pts": ["A", "B", "C"], "hl": True}],
    "segments": [seg("A", "B"), seg("B", "C", dash=True), seg("C", "A", dash=True), seg("A'", "B'"),
                 seg("B'", "C'"), seg("C'", "A'"), seg("A", "A'", hl=True, label="h"), seg("B", "B'"),
                 seg("C", "C'", dash=True)],
    "rightAngles": [{"at": "A", "a": "A'", "b": "B"}],
    "labels": ["A", "B", "C", "A'", "B'", "C'"],
    "legend": "Tô đỏ: đáy ABC và chiều cao h = AA'.",
}

F["dien-tich-xung-quanh-hinh-non"] = {
    "caption": "S_xq = π·r·l, với r là bán kính đáy và l = SA là đường sinh.",
    "points": {"S": [0, 0, 3.2], "O": [0, 0, 0], "A": [2, 0, 0], "A2": [-2, 0, 0]},
    "circles": [{"c": [0, 0, 0], "r": 2, "backDash": True}],
    "segments": [seg("S", "A", hl=True, label="l"), seg("S", "A2"), seg("O", "A", hl2=True, label="r"),
                 seg("S", "O", dash=True, label="h")],
    "rightAngles": [{"at": "O", "a": "S", "b": "A"}],
    "labels": ["S", "O", "A"],
    "legend": "Tô đỏ: đường sinh l = SA; tô xanh: bán kính đáy r.",
}

F["dien-tich-toan-phan-hinh-tru"] = {
    "caption": "S_tp = 2πrh + 2πr²: diện tích xung quanh cộng hai đáy.",
    "points": {"O": [0, 0, 0], "O'": [0, 0, 2.8], "A": [2, 0, 0], "A'": [2, 0, 2.8], "B": [-2, 0, 0],
               "B'": [-2, 0, 2.8]},
    "circles": [{"c": [0, 0, 0], "r": 2, "backDash": True, "hl": True}, {"c": [0, 0, 2.8], "r": 2, "hl": True}],
    "segments": [seg("A", "A'", hl2=True, label="h"), seg("B", "B'"), seg("O", "A", label="r"),
                 seg("O", "O'", dash=True)],
    "labels": ["O", "O'", "A", "A'"],
    "legend": "Tô đỏ: hai đường tròn đáy bán kính r; tô xanh: chiều cao h = AA'.",
}

F["ti-so-luong-giac-trong-tam-giac-vuong"] = {
    "caption": "Tam giác ABC vuông tại A: sin B = AC/BC, cos B = AB/BC, tan B = AC/AB.",
    "flat": True,
    "points": {"A": [0, 0, 0], "B": [4, 0, 0], "C": [0, 3, 0]},
    "segments": [seg("A", "B", label="cạnh kề"), seg("A", "C", label="cạnh đối"),
                 seg("B", "C", hl=True, label="cạnh huyền")],
    "rightAngles": [{"at": "A", "a": "B", "b": "C"}],
    "angles": [{"at": "B", "a": "A", "b": "C", "label": "B", "hl": True}],
    "labels": ["A", "B", "C"],
    "legend": "Tô đỏ: cạnh huyền BC và góc B.",
}

c = 2.6
F["hai-duong-thang-cheo-nhau"] = {
    "caption": "AB và CC' chéo nhau (không cùng nằm trong một mặt phẳng); BC là đoạn vuông góc chung.",
    "points": {"A": [0, 0, 0], "B": [c, 0, 0], "C": [c, c, 0], "D": [0, c, 0], "A'": [0, 0, c], "B'": [c, 0, c],
               "C'": [c, c, c], "D'": [0, c, c]},
    "segments": [seg("A", "B", hl=True), seg("C", "C'", hl=True), seg("B", "C", hl2=True, label="d"),
                 seg("C", "D", dash=True), seg("D", "A", dash=True), seg("A'", "B'"), seg("B'", "C'"),
                 seg("C'", "D'"), seg("D'", "A'"), seg("A", "A'"), seg("B", "B'"), seg("D", "D'", dash=True)],
    "rightAngles": [{"at": "B", "a": "A", "b": "C"}, {"at": "C", "a": "B", "b": "C'"}],
    "labels": ["A", "B", "C", "D", "A'", "B'", "C'", "D'"],
    "legend": "Tô đỏ: hai đường thẳng chéo nhau AB, CC'; tô xanh: đoạn vuông góc chung BC.",
}

s = 2.4
F["mat-cau-ngoai-tiep"] = {
    "caption": "SA ⊥ (ABC), AB ⊥ BC ⇒ tâm I là trung điểm SC và IS = IA = IB = IC = R.",
    "points": {"A": [0, 0, 0], "B": [s, 0, 0], "C": [s, s, 0], "S": [0, 0, s], "I": [s / 2, s / 2, s / 2]},
    "sphere": {"c": "I", "r": round(math.sqrt(3 * s * s) / 2, 4)},
    "segments": [seg("S", "A"), seg("S", "B"), seg("S", "C", hl=True), seg("A", "B"), seg("B", "C"),
                 seg("A", "C", dash=True), seg("I", "B", hl2=True, label="R")],
    "rightAngles": [{"at": "A", "a": "S", "b": "B"}, {"at": "B", "a": "A", "b": "C"}],
    "labels": ["S", "A", "B", "C", "I"],
    "legend": "Tô đỏ: đường kính SC; tô xanh: bán kính R = IB.",
}

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "server", "src", "main", "resources", "knowledge",
                   "lecture-figures.json")
DOC = ("Phiên bản: v1.0 · 2026-11-28 · T-261128-79 (UAT-12). SINH TỰ ĐỘNG bởi app/db/tools/gen-lecture-figures.py: "
       "không sửa tay. Hình tĩnh của 10 bài giảng (phủ 100 % từ khóa).")
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"_doc": DOC, "figures": F}, f, ensure_ascii=False, indent=1)
    f.write("\n")
print(f"{len(F)} hình -> {os.path.normpath(OUT)}")
