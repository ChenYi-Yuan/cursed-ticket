// Original ticket portraits. The receipt and results share the same 200 × 160 drawing.
export const roles = {
  ㄅ: ["飆速外送王", "餐還沒接，定位已經到你家。"],
  ㄆ: ["排隊扛霸子", "椅子一放，整條街都知道我來了。"],
  ㄇ: ["廟口神算", "掐指一算，剛好輪到我。"],
  ㄈ: ["飛奔打卡仔", "人還在巷口，手已經打完卡。"],
  ㄦ: ["二號候補仔", "前面只剩一位，偏偏他有來。"],
  "∞": ["泡茶里長伯", "免緊張，茶泡第二輪才好喝。"],
} as const;
export type Rank = keyof typeof roles;
export function portrait(c: CanvasRenderingContext2D, grade: Rank) {
  const ink = "#171717",
    red = "#f43f34",
    paper = "#fff9e7",
    jade = "#56d59b",
    blue = "#6fc4ff";
  c.save();
  c.lineWidth = 6;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.strokeStyle = ink;
  function path(d: string, fill?: string) {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    c.stroke(shape);
  }
  function dot(x: number, y: number, r: number, fill = ink) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
    c.stroke();
  }
  path("M29 44H171V73 Q147 86 171 99V134H29V99Q53 86 29 73Z", "#f5de43");
  c.lineWidth = 4;
  c.setLineDash([6, 8]);
  path("M137 49V132");
  c.setLineDash([]);
  c.lineWidth = 6;
  path("M53 134L44 148H30 M115 134L127 148H142");
  if (grade === "ㄅ") {
    path("M24 60Q24 9 92 9Q150 9 163 57L191 65H24Z", jade);
    path("M51 39L65 26M68 39L82 26", paper);
    path("M44 75H132L122 101H97L88 86L81 101H53Z", ink);
    c.strokeStyle = paper;
    path("M63 83L58 91M111 83L106 91");
    c.strokeStyle = ink;
    path("M75 111Q88 125 109 108");
    path("M5 66H16 M9 83H23 M5 101H15");
  } else if (grade === "ㄆ") {
    path("M31 53Q84 -18 165 40L156 59L22 74L8 61Z", red);
    dot(65, 87, 16, paper);
    dot(111, 87, 16, paper);
    path("M81 86H95");
    dot(68, 87, 3);
    dot(114, 87, 3);
    path("M74 113L107 110");
    path("M147 89H185L179 137H153Z", paper);
    path("M145 88H188M163 86L174 62");
    c.lineWidth = 3;
    for (const x of [159, 167, 175]) dot(x, 124, 2);
  } else if (grade === "ㄇ") {
    path("M45 57L52 16L93 27L132 16L143 57Z", ink);
    path("M22 55H160V68H22Z", red);
    dot(92, 45, 11, "#f5de43");
    path(
      "M51 87L75 80M104 80L128 87M89 103Q67 96 54 115Q80 115 89 108Q100 115 127 115Q112 96 89 103Z",
      ink,
    );
    path("M142 78Q179 87 185 121Q151 119 142 78Z", red);
  } else if (grade === "ㄈ") {
    path("M145 47Q174 16 192 22L166 54L191 70L146 62", red);
    path("M23 39L165 31L171 55L25 63Z", paper);
    dot(87, 47, 8, red);
    path("M54 77L73 87L54 93M120 77L102 87L120 93");
    dot(87, 111, 12, ink);
    path("M151 74Q124 107 151 110Q176 107 151 74Z", blue);
  } else if (grade === "ㄦ") {
    path("M48 79L76 83M101 83L127 79M71 114Q89 99 108 114");
    c.lineWidth = 4;
    path("M56 82V124Q63 132 70 124V82ZM107 82V124Q114 132 121 124V82Z", blue);
    c.translate(126, 9);
    c.rotate(0.18);
    path("M0 0H58V54L48 47L39 54L30 47L19 54L10 47L0 54Z", paper);
    c.fillStyle = "#b52a25";
    c.font = "900 33px Arial";
    c.textAlign = "center";
    c.fillText("02", 29, 36);
  } else {
    path("M13 61L94 9L184 61Q95 78 13 61Z", "#efa746");
    path("M87 28L58 54M104 28L134 54");
    path("M50 91Q61 75 73 91M101 91Q112 75 124 91M72 107Q88 126 105 107");
    path("M136 104H188Q189 139 162 139Q136 139 136 104Z", jade);
    path("M154 93Q145 86 154 77M171 93Q162 86 171 77");
  }
  c.restore();
}
