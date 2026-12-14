export const scenarios = {
  concert: {
    title: "一票難求｜演唱會篇",
    color: "#F5DE43",
    action: "開始搶票",
    place: "404 NOT FOUND 世界巡迴演唱會",
    description: "明明準時開搶，卻永遠顯示售罄。",
    target: "座位",
    guide: "舞台　／　請認明座號",
    energy: "香火值",
    pump: "發電添香火",
    verify: "香火值驗證",
    termsTitle: "購票須知",
    submit: "送出訂單",
    confirm: "確認購票",
    certificate: "搶票受難證明書",
    success: "恭喜！你搶到了一張寂寞。",
    share: "搶到一張不存在的演唱會門票。",
    fail: "安可都結束了，我還在排隊。",
    terms: [
      "本公司不保證售票。",
      "系統故障屬於正常現象。",
      "本公司保留拖延一切的權利。",
      "您同意本公司可能不同意。",
    ],
  },
  course: {
    title: "一課難求｜大學選課篇",
    color: "#A9C5E6",
    action: "開始搶課",
    place: "拖延大學選課系統",
    description: "想修的課永遠額滿，不想修的課永遠有名額。",
    target: "課程",
    guide: "教務處　／　請記住課號",
    energy: "學分值",
    pump: "發電補學分",
    verify: "學分驗證",
    termsTitle: "修課規定",
    submit: "確認加選",
    confirm: "確認加選",
    certificate: "選課受難證明書",
    success: "加選成功！學分將於下輩子入帳。",
    share: "搶到一門根本不存在的課。",
    fail: "選課失敗實務，我又被當了。",
    terms: [
      "候補第一位仍然是候補。",
      "點名時間一律早於到校時間。",
      "加簽需先修加簽概論。",
      "本課程不保證準時下課。",
    ],
  },
  rail: {
    title: "一位難求｜高鐵返鄉篇",
    color: "#FFAA66",
    action: "開始搶位",
    place: "拖延高速鐵道",
    description: "平常都有票，一到連假就只剩夢想。",
    target: "座位",
    guide: "返鄉號 888　／　請認明座號",
    energy: "返鄉值",
    pump: "發電催列車",
    verify: "返鄉驗證",
    termsTitle: "乘車須知",
    submit: "確認訂位",
    confirm: "確認訂位",
    certificate: "返鄉受難證明書",
    success: "訂位成功！你比列車早一步到家。",
    share: "終於搶到一個不存在的返鄉座位。",
    fail: "連假結束了，我還在月台上。",
    terms: [
      "本車次只停靠夢想。",
      "靠窗座位可能面對牆壁。",
      "行李請寄放在平行時空。",
      "誤點時間以明年為準。",
    ],
  },
};
export type ScenarioId = keyof typeof scenarios;
export const scenarioIds = Object.keys(scenarios) as ScenarioId[];
const courses = [
  "準時下課的藝術",
  "系統崩潰概論",
  "人工拖延導論",
  "選課失敗實務",
];
function makeTargets(scene: ScenarioId) {
  return Array.from({ length: 16 }, (_, i) => {
    const seat = "ABCD"[i >> 2] + "0" + ((i % 4) + 1);
    return {
      id: scene === "course" ? "CS" + (101 + i) : seat,
      available: [0, 1, 2, 3, 5, 10].includes(i),
      name:
        scene === "course"
          ? courses[i % 4]
          : scene === "rail"
            ? "返鄉號 888"
            : "世界巡迴",
    };
  });
}
export const targets = {
  concert: makeTargets("concert"),
  course: makeTargets("course"),
  rail: makeTargets("rail"),
};
