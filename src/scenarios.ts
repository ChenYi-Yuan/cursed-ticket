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
    termsTitle: "購票條款",
    submit: "確認購票",
    confirm: "確認購票",
    certificate: "搶票受難證明書",
    success: "恭喜搶票成功！",
    share: "搶到一張不存在的演唱會門票。",
    fail: "下輩子再來搶。",
    acknowledgment: "本人確認有可能搶不到票。",
    readSuccess: "居然真的有人看條款。",
    terms: [
      "本公司不保證您能入場。",
      "付款成功不代表購票成功。",
      "座位有權自行離席。",
      "您同意本公司可能不同意。",
      "搖滾區禁止搖動伺服器，尤其是開賣前一分鐘。",
      "排隊序號僅供紀念，請勿拿來對發票。",
      "如遇視線不良，柱子沒有義務向您道歉。",
      "安可曲須另行排隊，喊破喉嚨也不算預約。",
      "每人限帶一支螢光棒，替朋友帶的算朋友本人。",
      "場館內禁止奔跑，逃跑的座位除外。",
      "開場前請將手機轉為靜音，搶不到票可以大哭。",
      "若歌手遲到，等待時間將自動列入暖場表演。",
      "票根若不慎遺失，請憑記憶畫出當天的心情。",
      "散場後請帶走隨身物品，青春可留在現場。",
    ],
    levels: [
      "歹勢，這位有人坐",
      "手速不夠，信仰來湊",
      "購票條款落落長",
      "母湯按這顆",
      "有拜有票",
    ],
    departments: [
      "座位管理部",
      "香火驗證部",
      "票務法務部",
      "訂單處理部",
      "宗教事務部",
    ],
    egg: "神明看見了你的誠意，但售票系統沒有。",
    retry: "我就不信邪。",
    notice: "開賣公告・座位有權自行離席。",
    first: "請選擇您的座位。",
    hint: "認準一張黃色空位的座號，別讓它溜走！",
    denied: [
      "此座已售出，請選黃色空位。",
      "歹勢，這位有人坐。",
      "你怎麼又找到我？",
      "母湯啦！你也太執著了吧！",
    ],
    won: "好啦！事不過三，四次有票！",
    runner: [
      "母湯按我啦！",
      "你是咧急啥？",
      "我今天不想上班。",
      "再按我就離職。",
      "好啦，我累矣。",
    ],
    prayer: "有拜有保庇，有擲沒保證。",

    badge: "神明指定搶票員",
    rank: "搶票界傳奇",
    mode: ["母湯售票", "正常售票"],
    runnerTip: "追著購票按鈕點，跑累了它就會停下來。",
  },
  course: {
    title: "一課難求｜大學選課篇",
    color: "#A9C5E6",
    action: "開始搶課",
    place: "拖延大學學生選課系統",
    description: "想修的課永遠額滿，不想修的課永遠有名額。",
    target: "課程",
    guide: "開放加退選，請認明課程代碼。",
    energy: "學分值",
    pump: "發電補學分",
    verify: "學分驗證",
    termsTitle: "修課規定",
    submit: "確認加選",
    confirm: "確認加選",
    certificate: "選課受難證明書",
    success: "恭喜加選成功！",
    share: "搶到一門根本不存在的課。",
    fail: "下學期再見。",
    acknowledgment: "本人確認有可能延畢。",
    readSuccess: "同學，你比教授還認真。",
    terms: [
      "加選成功不代表能夠畢業。",
      "教授保有隨時加作業之權利。",
      "學分不足請自行祈福。",
      "本課程唯一先修條件為運氣。",
      "早八課程不接受以鬧鐘未響作為抵免證明。",
      "同一時段選兩門課前，請先向教務處出示分身。",
      "旁聽滿十八週，可獲得旁聽滿十八週的經驗。",
      "加簽單須由老師親簽，夢裡答應的不算。",
      "小組報告若只剩一人，請自行選出組長。",
      "課表上的空堂將由各科作業自動填滿。",
      "教授所稱的簡單小考，僅代表教授本人覺得簡單。",
      "點名時代答「有」者，請一併代交期末報告。",
      "期末成績若出乎預料，請先確認是否選對課。",
      "畢業典禮當天借的學士帽，無法折抵學分。",
    ],
    levels: [
      "歹勢，這堂課額滿了",
      "學分不夠，信仰來湊",
      "修課規定比課本還厚",
      "加選按鈕不上課",
      "有拜有學分",
    ],
    departments: [
      "教務處・名額管理組",
      "教務處・學分審核組",
      "教務處・課務組",
      "教務處・加選組",
      "教務處・學分祈福組",
    ],
    egg: "神明看見了你的誠意，但教務處沒有。",
    retry: "下學期再加選",
    notice: "教務公告・熱門課程恕不接受眼神加簽。",
    first: "請選一門尚有名額的課程。",
    hint: "記住課號，重新排序後繼續加選同一門課。",
    denied: [
      "本課程已額滿，請改選其他課程。",
      "加選失敗！課表突然重新排序。",
      "加簽單飛走了，請再找一次課號。",
      "教務處累了，這堂課快被你說服了。",
    ],
    won: "好啦，這門課算你一份！",
    runner: [
      "這節我翹課。",
      "加選單要先點名。",
      "教授還沒簽名！",
      "下課鐘響了。",
      "我累了，快加選。",
    ],
    prayer: "學分靠修，名額靠求。",

    badge: "神明指定加簽生",
    rank: "選課界傳奇",
    mode: ["母湯選課", "正常選課"],
    runnerTip: "追上「確認加選」，別讓它翹課。",
  },
  rail: {
    title: "一位難求｜高鐵返鄉篇",
    color: "#FFAA66",
    action: "開始搶位",
    place: "拖延高速鐵道訂位系統",
    description: "平常都有票，一到連假就只剩夢想。",
    target: "座位",
    guide: "列車即將進站，請認明座號。",
    energy: "返鄉值",
    pump: "發電催列車",
    verify: "返鄉驗證",
    termsTitle: "乘車須知",
    submit: "確認訂位",
    confirm: "確認訂位",
    certificate: "返鄉受難證明書",
    success: "恭喜返鄉有望！",
    share: "終於搶到一個不存在的返鄉座位。",
    fail: "明年再回家。",
    acknowledgment: "本人確認有可能回不了家。",
    readSuccess: "恭喜通過閱讀測驗。",
    terms: [
      "訂位成功不代表回得了家。",
      "連假期間不保證您有位子。",
      "行李比您優先取得座位。",
      "本車保留隨時開往夢想之權利。",
      "車門關閉時請勿衝刺，思鄉之情亦須排隊。",
      "靠窗座位僅保證有窗，不保證窗外不是隧道。",
      "自由座的自由包含選擇站在哪一側。",
      "請勿將行李放在走道，家人託帶的整箱水果也算行李。",
      "站名廣播如有口音，請以窗外月台為準。",
      "車上便當售完時，香味仍會繼續供應。",
      "親友詢問「到哪了」時，旅客得回答「快了」。",
      "列車不因阿嬤說菜快涼了而提前抵達。",
      "請於下車前確認行李，以及紅包是否帶齊。",
      "抵達終點站後，請勿要求列車順路送您到家。",
    ],
    levels: [
      "有家歸不得",
      "車票不夠，信仰來湊",
      "乘車須知看袂完",
      "訂位按鈕先下車",
      "有拜有車位",
    ],
    departments: [
      "旅客服務處・訂位組",
      "返鄉審查室",
      "旅運規章組",
      "車票確認組",
      "旅運祈福室",
    ],
    egg: "神明看見了你的誠意，但連假沒有空位。",
    retry: "再搶下一班",
    notice: "旅客廣播・連假期間，思鄉不保證有位。",
    first: "請在第 06 車選擇橙色空位。",
    hint: "認明座號，追著同一個橙色座號點。",
    denied: [
      "這個位子已經有人啦。",
      "歹勢，座位先上車了。",
      "座位換到走道另一邊了！",
      "座位跑累了，快上車！",
    ],
    won: "座位不跑了，回家吧！",
    runner: [
      "這班車不停本站。",
      "下一站再訂！",
      "先讓旅客下車。",
      "車門即將關閉。",
      "終點站，快訂位。",
    ],
    prayer: "有拜有保庇，返鄉看運氣。",

    badge: "神明指定返鄉客",
    rank: "訂位界傳奇",
    mode: ["母湯訂位", "正常訂位"],
    runnerTip: "追上「確認訂位」，別讓它先下車。",
  },
};
export type ScenarioId = keyof typeof scenarios;
export const scenarioIds = Object.keys(scenarios) as ScenarioId[];
export type Target = { id: string; available: boolean; name: string };
export const courses = [
  ["CS001", "系統崩潰概論", "當機中", 3, "一 2–4", 59, 60],
  ["CS002", "人工拖延導論", "明天交", 2, "二 3–4", 40, 40],
  ["GE003", "準時下課的藝術", "鐘響了", 2, "三 5–6", 77, 80],
  ["GE004", "選課失敗實務", "候補生", 2, "四 7–8", 50, 50],
  ["CS005", "伺服器往生專題", "林連線", 3, "五 2–4", 29, 30],
  ["GE006", "大學生生存指南", "歐趴啦", 2, "一 7–8", 98, 100],
  ["CS007", "人機互相傷害", "按不到", 3, "三 2–4", 45, 45],
  ["GE008", "畢業是一種玄學", "許願池", 2, "五 5–6", 59, 60],
] as const;
export const courseRows = courses.map(
  ([id, name, teacher, credit, time, enrolled, total]) => ({
    id,
    name,
    teacher,
    credit,
    time,
    enrolled,
    total,
    available: enrolled < total,
  }),
);
export const train = { number: "404", from: "南港", to: "左營", car: "06" };
export const targets: Record<ScenarioId, Target[]> = {
  concert: Array.from({ length: 16 }, (_, i) => ({
    id: "ABCD"[i >> 2] + "0" + ((i % 4) + 1),
    available: [0, 1, 2, 3, 5, 10].includes(i),
    name: "世界巡迴",
  })),
  course: courseRows,
  rail: Array.from({ length: 65 }, (_, i) => ({
    id: 1 + Math.floor(i / 5) + "ABCDE"[i % 5],
    available: [
      0, 3, 7, 11, 14, 18, 20, 24, 26, 32, 34, 35, 41, 43, 47, 49, 50, 54, 58,
      60, 64,
    ].includes(i),
    name: "第 06 車",
  })),
};
export function reorder(
  scene: ScenarioId,
  slots: Target[],
  i: number,
  n: number,
) {
  const next = slots.slice();
  if (scene === "course" && n === 1) {
    // Reorder pairs of adjacent rows so that the course stays within easy reach.
    for (let k = 0; k < next.length; k += 2)
      [next[k], next[k + 1]] = [next[k + 1], next[k]];
    return next;
  }
  let j: number;
  if (scene === "rail") {
    const col = i % 5;
    j = i - col + (n === 2 ? [3, 4, 3, 1, 2] : [1, 2, 1, 4, 3])[col];
  } else if (scene === "course") j = (i + (n === 2 ? 4 : 1)) % next.length;
  else
    j =
      n === 2
        ? slots.findIndex((v) => v.id !== slots[i].id && v.available)
        : i + (i % 4 === 3 ? -1 : 1);
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
