/* リールの見本に出す素材の割り当て。
   素材の名前＝ジャンル＋コンセプト番号＋ネタ番号＋ポイント番号（food001 = 料理・1つ目のコンセプト・1つ目のネタ・ポイント1）。
   動画は vid/名前.mp4、表紙は vid/名前.webp。
   same: 専用の動画がなく、別の素材を使う所。hook: 最初の一言で見せる素材（書いていない所はポイント3）。
   worry: 30秒の「悩み」の場面の素材（書いていない所はジャンル共通の写真 img/ジャンル4.webp） */
window.MEDIA = {
  same: {
    food212: "food013", beauty002: "beautyp", beauty023: "beauty013", beauty221: "beauty213", trip012: "trip221", kids211: "food112",
    kids212: "food023", kids222: "kids213", home203: "kids123", home222: "body002", home223: "body003", fashion213: "fashion113",
    body221: "body023"
  },
  hook: {
    food02: "food022", food12: "food123", beauty01: "beautyh", beauty11: "beauty112", beauty20: "beauty213", beauty22: "beauty222",
    kids00: "kids002", kids12: "kids122", kids20: "kids221", kids21: "kidsp", kids22: "kidsp",
    trip01: "triph", trip02: "trip022", trip10: "trip102", trip11: "trip101", trip12: "trip122", trip20: "trip202",
    home12: "home122", home20: "home202", fashion00: "fashion002", fashion01: "fashion012", fashion11: "fashion112", fashion12: "fashion122",
    fashion21: "fashion212", body00: "bodyh", body01: "body012", body02: "bodyh", body20: "body211", body21: "body212",
    body22: "bodyp", study00: "study002", study10: "study102", study20: "study213", study21: "study212"
  },
  worry: {
    food10: "food102", food11: "food112", food12: "food111", food20: "food002", food21: "food202", food22: "trip023",
    beauty02: "trip212", beauty10: "beauty102", beauty11: "beauty113", beauty12: "beauty122", beauty20: "beauty211", beauty21: "beauty212",
    beauty22: "beauty223", kids01: "kidsrain", kids10: "kids121", kids11: "kids112", kids12: "home022", kids20: "kids203",
    kids21: "kids201", kids22: "kids202", trip00: "trip203", trip01: "trip013", trip02: "kidsrain", trip10: "trip001",
    trip12: "trip123", trip20: "trip203", trip21: "tripp", trip22: "trip202", home10: "home022", home11: "homenight",
    home12: "home012", home20: "home001", home21: "homenight", home22: "home213", fashion01: "fashionh", fashion10: "fashion112",
    fashion11: "fashion103", fashion12: "fashion123", fashion20: "fashion001", fashion21: "fashionh", fashion22: "fashion003", body20: "body203",
    body21: "body201", body22: "body211", study02: "study022", study12: "study122", study20: "trip013", study21: "study201",
    study22: "study213"
  }
};
