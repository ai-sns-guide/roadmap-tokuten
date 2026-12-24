/* プロフィール作成ツールとリール動画作成ツール。data.js の文章を組み合わせるだけで、AIも通信も使わない。
   H は index.html から渡される共通部品（paint, esc, calm, home） */
window.Tools = (() => {
const G = window.GENRES, IMG = (id, n) => `img/${id}${n}.webp`;
const MOODS = {
  soft: {name: "やさしい", mark: "🌷", cta: "気になる投稿は保存してね", say: "あとで見返せるように、保存しておいてね。", col: ["#ffd9e6", "#fff3ea", "#e8589c"]},
  chic: {name: "おしゃれ", mark: "◽️", cta: "日々の記録をゆっくり更新", say: "気に入ったら、保存して見返してください。", col: ["#e6e1da", "#f7f5f1", "#6b6257"]},
  fun:  {name: "元気", mark: "✨", cta: "保存して一緒にやってみよう！", say: "保存して、一緒にやってみよう！", col: ["#ffe08a", "#ffd0b5", "#e8622c"]},
  pro:  {name: "頼れる", mark: "✓ ", cta: "役立つ投稿は保存がおすすめです", say: "役に立ったら、保存して見返してください。", col: ["#cfe0ff", "#eef3ff", "#3f6fd6"]}
};
const STYLES = {
  still: {name: "写真だけ", note: "顔出しなし", hook: "いちばんきれいな1枚から始める", point: "言葉に合う写真を1枚。ゆっくり近づく動きをつける", end: "全体が写る1枚で終わる"},
  hand:  {name: "手元", note: "手だけ映す", hook: "手が動き出す瞬間から始める", point: "真上か斜め上から、手元を大きく撮る", end: "手で「保存」のマークの方向を指す"},
  talk:  {name: "話す", note: "顔を出す", hook: "カメラを見て、すぐに話し始める", point: "話す映像の途中に、物や手元の映像をはさむ", end: "ひと呼吸おいて、笑顔で話す"}
};
const GOALS = {
  save:    {name: "保存", note: "見返してもらう", cap: () => "保存して見返してね", say: (c, t, m) => m.say, end: "最後に「保存」の文字を大きく出し、3つのポイントを1画面にまとめる", why: "最後に3つをまとめて見せるので、あとで見返すための保存につながりやすい"},
  follow:  {name: "フォロー", note: "次も見てもらう", cap: () => "フォローして続きを見てね", say: (c, t, m, long) => long ? `${c[2]}を発信しています。フォローして、次も見てね。` : "フォローして、次も見てね。", end: "最後に次回のネタを1行だけ見せて、続きが気になる形で終える", why: "何を発信している人かを最後に伝えるので、フォローする理由がはっきりする"},
  comment: {name: "コメント", note: "話しかけてもらう", cap: (c, t) => t.y.q, say: (c, t, m, long) => t.y.q.replace(/？$/, long ? "？コメントで教えてね。" : "？").replace(/教えて$/, "教えてね。").replace(/教えてね$/, "教えてね。"), end: "最後の質問を画面のまん中に出し、答えを選べる感じにする", why: "ひとことで答えられる質問で終わるので、コメントしやすい"}
};
const PKEY = "ura-profile-v1";
const len = s => [...s].length;
let H, P = {}, R = {}, stop = null;
const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)) } catch (e) {} };
const loadP = () => { try { const p = JSON.parse(localStorage.getItem(PKEY)); if (p && G[p.g]?.c[p.c] && MOODS[p.mood]) return p } catch (e) {} return null };

/* ---------- 共通の部品 ---------- */
const q = s => document.querySelector("#app " + s), qa = s => [...document.querySelectorAll("#app " + s)];
const BACK = '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function page(title, step, total, body, back, cls = "") {
  stop?.(); stop = null;
  H.paint(`<section class="tool ${cls}"><div class="nav"><button class="round glass" id="tback" aria-label="戻る">${BACK}</button>
    <div class="prog glass">${total ? `<i style="--w:${step / total * 100}%"></i><span>${step} / ${total}</span>` : `<span class="tname">${title}</span>`}</div></div>${body}</section>`);
  q("#tback").onclick = back;
}
async function copy(text, btn) {
  let ok = true;
  try { await navigator.clipboard.writeText(text) } catch (e) {
    const a = document.createElement("textarea"); a.value = text; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select();
    try { ok = document.execCommand("copy") } catch (e2) { ok = false } a.remove();
  }
  const old = btn.dataset.t ||= btn.textContent; btn.textContent = ok ? "コピーしました" : "長押しで選んでコピーしてください";
  clearTimeout(btn._t); btn._t = setTimeout(() => btn.textContent = old, 2000);
}
const tiles = (items, sel) => `<div class="tiles">${items.map(([img, t], i) => `<button data-i="${i}" aria-pressed="${i === sel}"><img src="${img}" alt=""><b>${t}</b></button>`).join("")}</div>`;
const rows = (items, sel) => `<div class="opts">${items.map(([t, s], i) => `<button class="glass" data-i="${i}" aria-pressed="${i === sel}"><span>${t}${s ? `<small>${s}</small>` : ""}</span><i aria-hidden="true"></i></button>`).join("")}</div>`;
function pick(fn) { let done = false; qa(".tiles button,.opts button").forEach(b => b.onclick = () => { if (done) return; done = true;
  qa(".tiles button,.opts button").forEach(x => x.setAttribute("aria-pressed", x === b)); setTimeout(() => fn(+b.dataset.i), H.calm ? 80 : 320) }) }

/* ---------- プロフィール作成 ---------- */
const NAME_TYPES = ["呼び名が先", "発信内容を強調", "発信内容が先"], BIO_TYPES = ["できることを伝える型", "見る前と後の変化を伝える型", "悩みに寄りそう型"];
const PA = () => (window.PROFAI || {})[P.g + "-" + P.c];
const nickIn = s => s.replace(/〇〇/g, P.nick || "〇〇");
function names() { const c = G[P.g].c[P.c], n = P.nick, a = PA(); if (a) return a.n.map(nickIn); return n ? [`${n}｜${c[5]}`, `${n}【${c[5]}】`, `${c[6]}｜${n}`] : [c[5], `${c[5]}ノート`, c[6]] }
function bios() {
  const c = G[P.g].c[P.c], [, , what, how, pain] = c, x = c.x, m = MOODS[P.mood], self = P.self ? P.self + "\n" : "", a = PA();
  if (a) return a.b.map(b => nickIn(b).split("\n").map(l => l.includes("{自分のこと}") ? (P.self ? l.replace("{自分のこと}", P.self) : "") : l).filter(Boolean).join("\n"));
  return [`${x.copy}\n${c[8].map(t => m.mark + t[0]).join("\n")}\n${self}${m.cta}`,
    `${x.T}へ\n${x.before}\n↓\n${x.after}\n${self}${m.cta}`,
    `「${pain}」\n${x.T}に届けたい\n${m.mark}${what}\n${m.mark}${how}\n${self}${m.cta}`];
}
const ids = () => { const a = PA(); if (a) return a.u; const i = G[P.g].c[P.c][7]; return [i, i + ".note", i + "_diary"] };

function p1() { page("", 1, 4, `<h1 tabindex="-1">どんなジャンルで<wbr>発信する？</h1>${tiles(G.map(g => [IMG(g.id, 1), g.name]), P.g)}`, H.home);
  pick(i => { if (P.g !== i) { P.g = i; delete P.c } p2() }) }
function p2() { page("", 2, 4, `<h1 tabindex="-1">コンセプトを<wbr>選んでください</h1>${rows(G[P.g].c.map(c => [c[0], c[1] + "へ"]), P.c)}`, p1);
  pick(i => { P.c = i; p3() }) }
function p3() { const k = Object.keys(MOODS);
  page("", 3, 4, `<h1 tabindex="-1">どんな雰囲気に<wbr>したい？</h1><div class="tiles mood">${k.map((m, i) => { const c = MOODS[m].col; return `<button data-i="${i}" aria-pressed="${P.mood === m}" style="background:linear-gradient(150deg,${c[0]},${c[1]})"><i style="background:${c[2]}"></i><b>${MOODS[m].name}</b></button>` }).join("")}</div>`, p2);
  pick(i => { P.mood = k[i]; p4() }) }
function p4() {
  page("", 4, 4, `<h1 tabindex="-1">最後に、<wbr>あなたのことを少しだけ</h1><form class="card glass form" id="pf">
    <label for="nick">呼び名</label><input id="nick" maxlength="10" autocomplete="off" placeholder="例：もも">
    <label for="self">自分のこと（書かなくてもOK）</label><input id="self" maxlength="24" autocomplete="off" placeholder="例：2人の子どもと暮らす会社員">
    <button class="main">プロフィールを作る</button></form>`, p3);
  q("#nick").value = P.nick || ""; q("#self").value = P.self || "";
  q("#pf").onsubmit = e => { e.preventDefault(); P.nick = q("#nick").value.trim(); P.self = q("#self").value.trim(); Object.assign(P, {n: 0, b: 0, u: 0, i: 1}); saveP(); making("プロフィールを組み立てています", profile) };
}
function making(t, next) {
  if (H.calm) return next();
  H.paint(`<section class="think"><div class="ball glass"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="tg"><stop stop-color="#c8387d"/><stop offset="1" stop-color="#3f6fd6"/></linearGradient></defs><circle cx="100" cy="100" r="97" pathLength="100"/></svg>${["script", "ops", "reel"].map(x => `<img src="img/${x}.webp" alt="">`).join("")}</div><h1 tabindex="-1">${t}</h1></section>`);
  setTimeout(next, 1950);
}
function profile() {
  const g = G[P.g], c = g.c[P.c], m = MOODS[P.mood], E = H.esc, x = c.x, plus = (P.self ? P.self + " × " : "") + c[0] + " × " + c[3];
  const set = (k, list, pre, lab) => `<div class="picks" role="group">${list.map((t, i) => `<button data-k="${k}" data-i="${i}" aria-pressed="${P[k] === i}">${lab ? `<small>${lab[i]}</small>` : ""}${pre ? E(t).replace(/\n/g, "<br>") : E(t)}</button>`).join("")}</div>`;
  page("AIプロフィールメーカー", 0, 0, `<h1 tabindex="-1" class="done">プロフィールが<wbr>できました</h1>
    <div class="split"><div class="ig" id="ig" style="--m:${m.col[2]}"></div><div class="side">
    <section class="card glass concept"><h2>あなたのコンセプト</h2><p class="copyline">${x.copy}</p><dl><dt>誰に</dt><dd>${c[1]}</dd><dt>何を</dt><dd>${c[2]}</dd><dt>強み</dt><dd>${E(plus)}</dd></dl></section>
    <section class="card glass"><h2>名前</h2>${set("n", names(), 0, NAME_TYPES)}</section>
    <section class="card glass"><h2>自己紹介</h2>${set("b", bios(), 1, BIO_TYPES)}</section>
    <section class="card glass"><h2>ユーザーネーム</h2>${set("u", ids())}<p class="tip">同じ名前が使われていることがあります。インスタの画面で、使えるか確かめてください。</p></section>
    <section class="card glass"><h2>アイコン</h2><p class="strat">${E(PA()?.icon || x.icon)}</p><div class="icons" role="group">${[1, 2, 3].map(i => `<button data-k="i" data-i="${i}" aria-pressed="${P.i === i}" aria-label="アイコンの案${i}"><img src="${IMG(g.id, i)}" alt=""></button>`).join("")}</div><p class="tip">写真は雰囲気の見本です。自分用のアイコンは、下の指示文をChatGPTに貼ると作れます。</p><button class="glassbtn glass wideb" id="cicon">アイコンの指示文をコピー</button></section></div></div>
    ${PA() ? `<section class="card glass"><h2>プロファイの設計メモ</h2><dl class="memo"><dt>記号の選び方</dt><dd>${E(PA().sym)}</dd><dt>プロフィールで伝える変化</dt><dd>${E(PA().story)}</dd></dl><p class="tip">名前と自己紹介は、ChatGPTのプロファイが書いた3案から選べます。</p></section>` : ""}
    <section class="card glass"><h2>見る人の気持ちを深掘り</h2><ol class="deep"><li><b>口にする悩み</b>${x.surface}</li><li><b>言えない本音</b>${x.deep}</li><li><b>本当に求めていること</b>${x.real}</li></ol>
      <div class="ba"><p><b>見る前</b>${x.before}</p><p><b>見た後</b>${x.after}</p></div><p class="tip">投稿に迷ったら「言えない本音」に答える内容を考えると、ネタがぶれません。</p></section>
    <button class="main" id="call">名前と自己紹介をコピーする</button><button class="glassbtn glass wideb" id="call2">設計図をまるごとコピー</button>
    <section class="card glass ideas"><h2>最初に作るリール</h2>${c[8].map((t, i) => `<button class="idea" data-t="${i}"><img src="${IMG(g.id, i + 1)}" alt=""><span><b>${t.y.v}</b>このネタでリールを作る</span></button>`).join("")}<h3>その次に作るネタ</h3><ul class="later">${x.more.map(t => `<li>${t}</li>`).join("")}</ul></section>
    <button class="text" id="redo">最初から作り直す</button>`, H.home, "out");
  const draw = () => {
    const bio = bios()[P.b];
    const all = [...c[8].map((t, i) => [t[0], i + 1]), ...x.more.map((t, i) => [t, i + 4])];
    q("#ig").dataset.look = LOOK_OF[P.mood];
    q("#ig").innerHTML = `<p class="uid">${E(ids()[P.u])}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></p><div class="igtop"><img src="${IMG(g.id, P.i)}" alt=""><dl><div><dt>0</dt><dd>投稿</dd></div><div><dt>0</dt><dd>フォロワー</dd></div><div><dt>0</dt><dd>フォロー中</dd></div></dl></div>
      <p class="igname">${E(names()[P.n])}</p><p class="igbio">${E(bio).replace(/\n/g, "<br>")}</p><p class="cnt">自己紹介 ${len(bio)} / 150文字</p>
      <div class="igbtn" aria-hidden="true"><b>フォロー</b><b>メッセージ</b></div>
      <div class="hls" aria-hidden="true">${["はじめに", "やり方", "私のこと", "Q&amp;A"].map((t, i) => `<div><i><img src="${IMG(g.id, [6, 2, 3, 5][i])}" alt=""></i>${t}</div>`).join("")}</div>
      <div class="tabs" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4zM9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16"/></svg><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5"/><path d="M10 9l5 3-5 3z"/></svg></div>
      <div class="iggrid">${all.map(([t, n], i) => `<div><img src="${IMG(g.id, n)}" alt=""><b>${lines(t, 6.6).map(x => `<span>${x}</span>`).join("")}</b></div>`).join("")}</div>`;
    qa("[data-k]").forEach(b => b.setAttribute("aria-pressed", P[b.dataset.k] === +b.dataset.i)); saveP();
  };
  draw();
  qa("[data-k]").forEach(b => b.onclick = () => { P[b.dataset.k] = +b.dataset.i; draw() });
  q("#call").onclick = e => copy(`${names()[P.n]}\n\n${bios()[P.b]}`, e.currentTarget);
  q("#call2").onclick = e => copy(`【キャッチコピー】${x.copy}\n\n【コンセプト】\n誰に：${c[1]}\n何を：${c[2]}\n強み：${plus}\n\n【名前】${names()[P.n]}\n【ユーザーネーム】${ids()[P.u]}\n\n【自己紹介】\n${bios()[P.b]}\n\n【見る人の気持ち】\n口にする悩み：${x.surface}\n言えない本音：${x.deep}\n本当に求めていること：${x.real}\n\n【見る前→見た後】\n${x.before}\n→ ${x.after}\n\n【アイコン】${PA()?.icon || x.icon}\n\n【投稿ネタ】\n${[...c[8].map(t => t.y.v), ...x.more].map((t, i) => `${i + 1}. ${t}`).join("\n")}`, e.currentTarget);
  q("#cicon").onclick = e => copy(`インスタのアイコン画像を1枚作ってください。\nジャンル：${g.name}（${c[0]}）\n見る人：${c[1]}\n雰囲気：${m.name}、清潔感、やわらかい自然光\nイメージ：${x.icon}\n構図：正方形。丸く切り抜いても切れないように、主役をまん中に大きく1つだけ\n入れないもの：文字、ロゴ、細かい背景`, e.currentTarget);
  qa(".idea").forEach(b => b.onclick = () => { R = {g: P.g, c: P.c, t: +b.dataset.t, from: "p"}; r3() });
  q("#redo").onclick = () => { P = {}; p1() };
}

/* ---------- リール動画作成 ---------- */
function r0() { page("", 1, 4, `<h1 tabindex="-1">どのジャンルの<wbr>リールを作る？</h1>${tiles(G.map(g => [IMG(g.id, 3), g.name]), R.g)}`, H.home);
  pick(i => { R = {g: i}; r1() }) }
function r1() { page("", 2, 4, `<h1 tabindex="-1">コンセプトを<wbr>選んでください</h1>${rows(G[R.g].c.map(c => [c[0], c[1] + "へ"]), R.c)}`, r0);
  pick(i => { R.c = i; delete R.t; r2() }) }
function r2() { const c = G[R.g].c[R.c];
  page("", 3, 4, `<h1 tabindex="-1">どのネタで<wbr>作りますか？</h1>${rows(c[8].map(t => [t.y.v, t[0]]), R.t)}${R.from ? `<button class="text" id="other">ほかのジャンルから選ぶ</button>` : ""}`, R.from ? H.home : r1);
  if (R.from) q("#other").onclick = () => { R = {}; r0() };
  pick(i => { R.t = i; photos.forEach(u => URL.revokeObjectURL(u)); photos = []; r3() }) }
function r3() {
  loadPosters(G[R.g].id);
  page("", 4, 4, `<h1 tabindex="-1">あなたの体験を<wbr>入れますか？</h1><div class="card glass form"><label for="exp">あなたの体験や結果（書かなくてもOK）</label><input id="exp" maxlength="18" autocomplete="off" placeholder="例：朝の支度が10分短くなった"><p class="tip">書くと、体験から始まる一言も選べます。実際にあったことだけを書いてください。</p><button class="main" id="mk">リールを作る</button></div>`, () => R.from === "p" ? profile() : r2());
  q("#exp").value = R.exp || "";
  q("#mk").onclick = () => { R.exp = q("#exp").value.trim().replace(/[。！!]+$/, ""); R.hook = R.exp ? 3 : 0; R.edit = {}; making("台本と構成を組み立てています", reel) };
}
const HOOK_TYPES = [["誰に＋数で伝える型", "「誰のための、いくつの話か」が最初にわかるので、自分のことだと気づいてもらいやすい"], ["やりがちに気づかせる型", "「自分もやっているかも」と思う問いかけで、続きを見る理由ができる"], ["共感から入る型", "見る人の気持ちをそのまま言葉にするので、手を止めてもらいやすい"], ["自分の体験から入る型", "実際の体験から始まるので、話に説得力が出る"]];
const hooks = () => { const c = G[R.g].c[R.c], t = c[8][R.t]; return [t.y.v, t.y.ng, t.y.feel, ...(R.exp ? [R.exp] : [])] };
function scenes() {  // リールアイの台本の場面（秒数・画面の文字・読み上げ・映像）をそのまま使う。差しかえるのは「最初の一言」だけ
  const t = G[R.g].c[R.c][8][R.t], sc = t.y.raw.sc, h = hooks()[R.hook], p3 = sc.findIndex(x => x[5] === 3);
  let pk = "h";
  const list = sc.map(([at, sec, cap, say, shot, no, more], i) => {
    let k, ck;
    if (i === 0) { k = ck = "h"; cap = h; say = h }
    else if (no) k = ck = pk = "p" + no;
    else if (i === sc.length - 1) k = ck = "e";
    else { k = "m" + i; ck = i > p3 ? "e" : pk }
    return {k, ck, at, sec, cap, say, shot, no, more};
  });
  R.len = list.at(-1).at + list.at(-1).sec;
  return list.map(x => ({...x, cap: R.edit[editKey(x.k)] ?? x.cap}));
}
const frames = () => { const t = G[R.g].c[R.c][8][R.t]; return ["冒頭3秒は、文字を画面の上のほうに大きく。数字だけ色を変える", `やりがちな場面を先に見せて、いい例に切りかえる（${t.y.ng}）`, "①②③の番号は、毎回同じ場所に出す", "2秒ごとに、全体・寄り・手元と見せ方を変える", (GOALS[R.goal] || GOALS.save).end] };
const whys = () => { const t = G[R.g].c[R.c][8][R.t]; return [HOOK_TYPES[R.hook][1], ...(t.y.tips?.length ? t.y.tips : ["番号つきで3つにしぼり、短い文でテンポよく進むので、最後まで見てもらいやすい"]), (GOALS[R.goal] || GOALS.save).why] };
const editKey = k => k + (k === "h" ? R.hook : "");
function post() {
  const g = G[R.g], c = g.c[R.c], t = c[8][R.t], m = MOODS[P.mood] || MOODS.soft, tag = x => "#" + x.replace(/[\s　・、。！？]/g, "");
  const tags = [...new Set([t[4], c[5], g.tag, ...(window.TAGS[g.id] || []), c[6]].map(tag))].slice(0, 9);
  if (t.y.cap) return t.y.cap;  // リールアイが書いた投稿文をそのまま使う
  return `${t.y.v}\n\n「${t.y.feel}」\nそんな${c.x.T}へ。\n\n${[1, 2, 3].map(i => `${"①②③"[i - 1]} ${t[i]}\n${t.y.d[i - 1]}`).join("\n\n")}\n\n${R.exp ? `私の場合は、${R.exp}。\n\n` : ""}${t.y.q}\n${m.cta}\n\n${tags.join(" ")}`;
}
let photos = [];
/* 場面ごとの動画の素材。割り当ては media.js */
const clipOf = k => {  // その場面で使う素材の名前。「悩み」で割り当てがない時だけ null（ジャンルの写真を使う）
  const M = window.MEDIA, t = G[R.g].id + R.c + R.t, n = {h: M.hook[t] || t + 3, w: M.worry[t], e: t + 3}[k] ?? (k[0] === "p" ? t + k[1] : null);
  return n && (M.same[n] || n);
};
const clip = {}, posters = {};
/* 表紙の画像はジャンルごとに1つにまとめてある（poster/ジャンル.js。作り直しは build-posters.js） */
const poster = n => window.POSTER?.[n] || "";
const loadPosters = id => posters[id] ||= new Promise(ok => { const s = document.createElement("script"); s.src = `poster/${id}.js`; s.onload = s.onerror = ok; document.head.append(s) });
function video(n) {  // 1つの部品を使い回して、場面が変わるたびに頭から再生する。短い時は、寄りの画でもう一度見せる
  if (clip[n]) return clip[n];
  const v = clip[n] = Object.assign(document.createElement("video"), {src: `vid/${n}.mp4`, muted: true, playsInline: true, preload: "auto", poster: poster(n)});
  v.onended = () => { if (!v.isConnected) return; v.parentNode.classList.add("close"); v.currentTime = 0; v.play().catch(() => {}) };
  return v;
}

/* 動画の見本のデザイン */
const LOOKS = {simple: "シンプル", band: "白帯", mag: "雑誌風"}, LOOK_OF = {soft: "simple", chic: "mag", fun: "band", pro: "simple"};
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter("ja", {granularity: "word"}) : null;
/* 文節に分ける */
function words(t) {
  const o = [], K = "[一-龠々]";
  const join = (p, x) => {
    if (/^[おご]$/.test(x)) return false;
    if (/^([？！。、」』）｜・]|[とはがをにでのもへや]$)/.test(x) || /落ち$/.test(p) || /[「『（]$/.test(p) || /^[おご]$/.test(p)) return true;
    if (/[0-9]分$/.test(p) || /^[「『（]/.test(x) || /[、。｜]$/.test(p) || len(p + x) > 9) return false;
    return /^[ぁ-んー]+$/.test(x) || /[0-9０-９]$/.test(p) || /[ァ-ヶー]$/.test(p) && /^[ァ-ヶー]/.test(x)
      || new RegExp(K + "$").test(p) && new RegExp("^" + K).test(x) || /^方/.test(x) && /[ぁ-ん]$/.test(p) || /焼け$/.test(p) && /^止/.test(x) || /^.の$/.test(p) || new RegExp("^" + K + "$").test(p) && /^[ァ-ヶー]/.test(x);
  };
  for (const part of t.split(/(?=いませんか？)/)) { let first = true;
    for (const x of seg ? [...seg.segment(part)].map(y => y.segment) : [part]) { const p = o[o.length - 1];
      if (!first && join(p, x)) o[o.length - 1] = p + x; else o.push(x); first = false } }
  return o;
}
const wide = t => [...t].reduce((n, c) => n + (/[ -~]/.test(c) ? .56 : /[、。「」・]/.test(c) ? .85 : 1), 0);
/* 意味の切れ目で改行する。行数は少なく、行の長さはなるべくそろえ、助詞のあとで切る */
function lines(t, max) {
  if (window.BR?.[t]) return BR[t].split("/");  // 手で決めた改行があればそれを使う
  const w = words(t), n = w.length, best = Array(n + 1).fill(null); best[n] = {c: 0, l: []};
  for (let i = n - 1; i >= 0; i--) for (let j = i + 1, s = ""; j <= n; j++) {
    s += w[j - 1]; const W = wide(s); if (W > max && j > i + 1) break;
    const last = j === n, next = last ? "" : w[j];
    let c = 30 + (W > max ? 200 : 0) + (max - W) ** 2 * .55 + best[j].c;
    if (!last) c += /[、。！？」]$/.test(s) ? -8 : /[はがをにでともへ]$/.test(s) ? 0 : /の$/.test(s) ? 9 : 14;
    if (!last && /^([0-9]つ|いませんか|[0-9]ワザ)/.test(next)) c += 26;
    if (!last && /^(人|前|中|所|こと|もの|服|髪|店|通販|旅で|量)/.test(next)) c += 24;
    if (W < 3) c += 40;
    if (!best[i] || c < best[i].c) best[i] = {c, l: [s, ...best[j].l]};
  }
  return best[0].l;
}
const IC = {
  heart: '<path d="M12 20.500C3 14.500 2 10 2 7.800A5.200 5.200 0 0 1 12 5.600 5.200 5.200 0 0 1 22 7.800c0 2.200-1 6.700-10 12.700z"/>',
  bubble: '<path d="M12 3a9 8.500 0 1 0 4.200 16l4.300 1.300-1.300-4A8.500 8.500 0 0 0 12 3z"/>',
  send: '<path d="M21.500 3L2.500 9.500l7.800 3.700zM21.500 3l-6.700 18-4.500-7.800z"/>',
  save: '<path d="M5 3h14v18l-7-6-7 6z"/>',
  plus: '<circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3-6.500 7-6.500 1.500 0 2.900.4 4 1M18 13v7M14.500 16.500h7"/>'
};
const ic = (n, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
function shotView(s, i, src, mov) {
  const c = G[R.g].c[R.c], t = c[8][R.t], im = `<img src="${src}" alt="">`, mv = mov ? "<s data-v></s>" : im;
  // 文字：[基準の大きさ, 1行の最大文字数]。幅は画面の約7割に収める
  const tx = (z, max) => { const l = lines(s.cap, max), w = Math.max(...l.map(wide)); return `<h4 style="--z:${Math.min(z, 70 / (w * 1.06)).toFixed(2)}">${l.map(x => `<span>${H.esc(x)}</span>`).join("")}</h4>` };
  if (s.k === "h") { const m = s.cap.match(/^(.{2,22}?へ)[。！!、]\s*(.+)$/), cap = s.cap;  // 「〇〇な人へ。」は上の小さい行に出す
    if (m) s.cap = m[2].replace(/。$/, ""); const out = `<div class="ph">${mv}</div><div class="shade"></div><div class="tl hk"><p class="who">${H.esc(m ? m[1] : c.x.T + "へ")}</p>${tx(8, 9)}</div>`; s.cap = cap; return out }
  if (s.k[0] === "w" || s.k[0] === "m") return `<div class="ph dim">${mv}</div><div class="tl fl">${tx(6.4, 10.5)}</div>`;
  if (s.k === "e") return `<div class="ph blur">${im}</div><div class="en"><div class="sum"><b>まとめ</b><ol>${[1, 2, 3].map(k => `<li><i>${k}</i><span>${H.esc(R.edit["p" + k] ?? t.y.raw.sc.find(x => x[5] === k)[2])}</span></li>`).join("")}</ol></div>
    <div class="act">${ic(/？/.test(s.cap) ? "bubble" : "save")}</div>${tx(5.6, 11)}</div>`;
  return `<div class="ph">${mv}</div><div class="shade"></div><div class="tl pt"><i class="no">${s.no}</i>${tx(6.8, 10)}${s.more ? `<p class="dt">${lines(s.more, 14).map(x => `<span>${H.esc(x)}</span>`).join("")}</p>` : ""}</div>`;
}

const rawText = r => `${r.title}\n${r.note ? r.note + "\n" : ""}\n` + (r.rows ? r.rows.map(([a, b, c]) => `${a}　${b}\n（映像：${c}）`).join("\n\n") : r.script);
function rawCard() { const r = G[R.g].c[R.c][8][R.t].y.raw, E = H.esc; if (!r) return "";
  return `<section class="card glass"><h2>リールアイが書いた台本</h2><p class="tip">${E(r.title)}${r.note ? `（${E(r.note)}）` : ""}</p>${r.rows ? `<ol class="how">${r.rows.map(([a, b, c]) => `<li><b>${E(a)}</b>　${E(b)}<br><small>映像：${E(c)}</small></li>`).join("")}</ol>` : `<p class="post">${E(r.script).replace(/\n/g, "<br>")}</p>`}<button class="glassbtn glass wideb" id="craw">この台本をコピー</button></section>`; }

const SIM = {n: [1, 10, 1, "社"], lo: [1, 50, 1, "万円"], hi: [1, 50, 1, "万円"], m: [1, 24, 1, "ヶ月"]};
const yen = v => "¥" + Math.round(v).toLocaleString("ja-JP");
function simCard() { R.sim ||= {n: 3, lo: 5, hi: 20, m: 12}; const v = R.sim;
  const step = (k, label) => `<div class="simrow"><div class="simhead"><b>${label}</b><span class="simnum"><button type="button" data-sk="${k}" data-sd="-1" aria-label="${label}を減らす">−</button><input type="number" inputmode="numeric" id="sim_${k}" value="${v[k]}" min="${SIM[k][0]}" max="${SIM[k][1]}"><button type="button" data-sk="${k}" data-sd="1" aria-label="${label}を増やす">＋</button><small>${SIM[k][3]}</small></span></div><input type="range" id="simr_${k}" min="${SIM[k][0]}" max="${SIM[k][1]}" step="1" value="${v[k]}" aria-label="${label}"></div>`;
  return `<section class="card glass sim"><h2>報酬シミュレーション</h2><p class="tip">インスタ運用代行を続けた場合の、報酬の目安です。数字は自由に変えられます。</p>
    <div class="simgrid"><div>${step("n", "担当するアカウント数")}
      <div class="simrow"><div class="simhead"><b>1社あたりの月額</b><span class="simnum"><input type="number" inputmode="numeric" id="sim_lo" value="${v.lo}" min="1" max="50" aria-label="月額の下限"><small>万円 〜</small><input type="number" inputmode="numeric" id="sim_hi" value="${v.hi}" min="1" max="50" aria-label="月額の上限"><small>万円</small></span></div>
        <label class="simsub">下限<input type="range" id="simr_lo" min="1" max="50" step="1" value="${v.lo}"></label><label class="simsub">上限<input type="range" id="simr_hi" min="1" max="50" step="1" value="${v.hi}"></label></div>
      ${step("m", "続ける期間")}</div>
    <div class="simout" aria-live="polite"><p>1ヶ月の報酬</p><strong id="sim_mon"></strong><hr><p><b id="sim_mlabel"></b></p><strong class="big" id="sim_total"></strong><p class="tip">入力した数字にもとづく試算です。実際の報酬を保証するものではありません。</p></div></div></section>`; }
function simBind() { const v = R.sim, cl = (k, x) => Math.max(SIM[k][0], Math.min(SIM[k][1], Math.round(+x || SIM[k][0])));
  const draw = () => { ["n", "lo", "hi", "m"].forEach(k => { q("#sim_" + k).value = v[k]; q("#simr_" + k).value = v[k] });
    q("#sim_mon").textContent = `${yen(v.n * v.lo * 1e4)}〜${yen(v.n * v.hi * 1e4)}`;
    q("#sim_mlabel").textContent = `${v.m}ヶ月の合計`; q("#sim_total").textContent = `${yen(v.n * v.lo * 1e4 * v.m)}〜${yen(v.n * v.hi * 1e4 * v.m)}` };
  const set = (k, x) => { v[k] = cl(k, x); if (k === "lo" && v.lo > v.hi) v.hi = v.lo; if (k === "hi" && v.hi < v.lo) v.lo = v.hi; draw() };
  ["n", "lo", "hi", "m"].forEach(k => { q("#simr_" + k).oninput = e => set(k, e.target.value); q("#sim_" + k).onchange = e => set(k, e.target.value) });
  qa("[data-sk]").forEach(b => b.onclick = () => set(b.dataset.sk, v[b.dataset.sk] + +b.dataset.sd));
  draw(); }
function reel() {
  const g = G[R.g], E = H.esc;
  R.look ||= LOOK_OF[P.mood] || "simple"; R.goal ||= "save";
  scenes();  // 台本の長さ（R.len）を先に決める
  page("AIリール動画メーカー", 0, 0, `<h1 tabindex="-1" class="done">リールの台本が<wbr>できました</h1>
    <div class="split"><div class="stage"><div class="phone" id="phone"><div class="scr" id="scr"></div>
      <div class="ui" aria-hidden="true"><div class="rail">${ic("heart", "lv")}${ic("bubble")}${ic("send")}${ic("save")}</div><div class="who2"><img src="${IMG(g.id, P.i || 1)}" alt=""><b>${E(P.g === R.g && P.c === R.c ? ids()[P.u || 0] : G[R.g].c[R.c][7])}</b><span>フォロー</span></div></div>
      <div class="bars" id="bars"></div><button class="tap" id="tap" aria-label="再生と停止"></button></div>
      <div class="looks" role="group" aria-label="動画のデザイン">${Object.entries(LOOKS).map(([k, n]) => `<button data-look="${k}" aria-pressed="${R.look === k}"><i class="${k}">あ</i>${n}</button>`).join("")}</div>
      <div class="ctl"><button class="glassbtn glass" id="play"></button><label class="glassbtn glass" for="pics">自分の写真を入れる</label><input type="file" id="pics" accept="image/*" multiple></div><p class="tip" id="pmsg" role="status">見本の動画です。写真はこのスマホの中だけで使い、どこにも送りません。</p></div>
    <div class="side"><section class="card glass"><h2>最初の一言</h2><div class="picks" role="group">${hooks().map((t, i) => `<button data-h="${i}" aria-pressed="${R.hook === i}"><small>${HOOK_TYPES[i][0]}</small>${E(t)}</button>`).join("")}</div></section>
    <section class="card glass"><h2>${R.len}秒の台本</h2><p class="tip">画面の文字は書きかえられます。見本の動画にもすぐ入ります。</p><ol class="script" id="script"></ol><button class="glassbtn glass wideb" id="cs">台本をコピー</button></section></div></div>
    <div class="two"><section class="card glass"><h2>画面の見せ方</h2><ol class="how">${frames().map(x => `<li>${x}</li>`).join("")}</ol></section>
    <section class="card glass"><h2>この台本のねらい</h2><ol class="how" id="why"></ol></section></div>
    <section class="card glass"><h2>投稿文</h2><p class="post" id="post">${E(post()).replace(/\n/g, "<br>")}</p><button class="glassbtn glass wideb" id="cp">投稿文をコピー</button></section>
    ${rawCard()}
    <section class="card glass"><h2>動画にする手順</h2><ol class="how"><li>台本の「映像」を見ながら、場面の数だけ撮る</li><li>インスタのリール作成画面で、順番に並べる</li><li>画面の文字を貼り、台本の秒数に合わせる</li><li>音楽はインスタの中から選び、投稿文を貼って投稿する</li></ol></section>
    ${simCard()}
    <button class="main" id="next">別のネタで作る</button><button class="text" id="homeb">ツールの一覧に戻る</button>`, r3, "out");
  simBind();
  let S, t = 0, on = !H.calm, last = 0, raf = 0, cur = -1;
  const src = i => { if (photos.length) return photos[i % photos.length]; const s = S[i];
    const n = clipOf(s.ck || s.k); return n ? poster(n) || IMG(g.id, 6) : IMG(g.id, 4) };
  const show = i => { if (cur === i) return; cur = i; const s = S[i], box = q("#scr"), n = document.createElement("div");
    n.className = `sc k${s.k[0] === "m" ? "w" : s.k[0]}`; const mk = !photos.length && s.k !== "e" && clipOf(s.ck || s.k); n.innerHTML = shotView(s, i, src(i), mk);
    if (mk) { const v = video(mk); v.currentTime = 0; v.playbackRate = Math.max(.7, Math.min(1, (v.duration || 2.2) / s.sec)); n.querySelector("[data-v]").replaceWith(v); if (on) v.play().catch(() => {}) } n.style.setProperty("--d", s.sec + "s");
    box.replaceChildren(n);
    qa("#script li").forEach((l, k) => l.classList.toggle("on", k === i)) };
  const frame = now => { raf = requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!on || document.hidden) return;
    t += dt; if (t >= R.len) t = 0; tick() };
  const tick = () => { const i = Math.max(0, S.findLastIndex ? S.findLastIndex(s => s.at <= t) : S.map(s => s.at <= t).lastIndexOf(true)); show(i);
    qa("#bars i").forEach((b, k) => b.style.setProperty("--w", k < i ? "100%" : k > i ? "0%" : ((t - S[i].at) / S[i].sec * 100).toFixed(1) + "%")) };
  const build = () => { S = scenes(); cur = -1;
    q("#bars").innerHTML = S.map(s => `<i style="flex:${s.sec}"></i>`).join("");
    q("#script").innerHTML = S.map((s, i) => `<li><button class="sec" data-go="${i}" aria-label="${s.at}秒から見る">${s.at}〜${s.at + s.sec}秒</button><label for="cap${i}">画面の文字</label><input id="cap${i}" data-e="${i}" maxlength="40" autocomplete="off"><p><b>読み上げ</b><span class="say">${H.esc(s.say || "（読み上げなし）").replace(/\n/g, "<br>")}</span></p><p><b>映像</b>${H.esc(s.shot)}</p></li>`).join("");
    qa("[data-e]").forEach(x => { const s = S[+x.dataset.e]; x.value = s.cap; x.oninput = () => { R.edit[editKey(s.k)] = s.cap = x.value; t = s.at + .6; cur = -1; tick(); q("#scr .sc")?.classList.add("still") } });
    qa("[data-go]").forEach(b => b.onclick = () => { t = S[+b.dataset.go].at + .01; cur = -1; tick(); q(".stage").scrollIntoView({behavior: H.calm ? "auto" : "smooth", block: "center"}) });
    q("#why").innerHTML = whys().map(x => `<li>${x}</li>`).join("");
    tick() };
  const label = () => { q("#play").textContent = on ? "止める" : "再生する"; q("#phone").classList.toggle("paused", !on); const v = q("#scr video"); if (v) on ? v.ended || v.play().catch(() => {}) : v.pause() };
  const look = () => { q("#phone").dataset.look = R.look; qa("[data-look]").forEach(b => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", b.dataset.look === R.look)) };
  look();
  build(); label(); last = performance.now(); raf = requestAnimationFrame(frame); stop = () => cancelAnimationFrame(raf);
  q("#play").onclick = q("#tap").onclick = () => { on = !on; label() };
  qa("button[data-look]").forEach(b => b.onclick = () => { R.look = b.dataset.look; look(); t = 0; cur = -1; tick(); on = true; label() });
  S.forEach((x, i) => { const im = new Image(); im.src = src(i) });
  S.forEach(x => { const n = x.k !== "e" && clipOf(x.ck || x.k); if (n) video(n) });  // 先に読み込んでおく
  qa("[data-h]").forEach(b => b.onclick = () => { R.hook = +b.dataset.h; qa("[data-h]").forEach(x => x.setAttribute("aria-pressed", x === b)); t = 0; build() });
  q("#pics").onchange = e => { const f = [...e.target.files].filter(x => x.type.startsWith("image/")).slice(0, 10); if (!f.length) return;
    photos.forEach(u => URL.revokeObjectURL(u)); photos = f.map(x => URL.createObjectURL(x)); q("#pmsg").textContent = `${f.length}枚の写真を入れました。`; t = 0; cur = -1; tick() };
  q("#cs").onclick = e => copy(`【${R.len}秒リールの台本】${G[R.g].c[R.c][8][R.t].y.v}\n\n` + S.map(s => `■ ${s.at}〜${s.at + s.sec}秒\n画面の文字：${s.cap}\n読み上げ：${s.say.replace(/\n/g, "")}\n映像：${s.shot}`).join("\n\n") + `\n\n■ 画面の見せ方\n${frames().map(x => "・" + x).join("\n")}`, e.currentTarget);
  q("#cp").onclick = e => copy(post(), e.currentTarget);
  q("#craw")?.addEventListener("click", e => { const r = G[R.g].c[R.c][8][R.t].y.raw; copy(rawText(r), e.currentTarget) });
  q("#next").onclick = () => { R = {g: R.g, c: R.c, len: R.len, style: R.style, goal: R.goal, look: R.look, sim: R.sim, from: "s"}; r2() };
  q("#homeb").onclick = H.home;
}

return {
  leave() { stop?.(); stop = null },
  open(kind, h) { H = h; const old = loadP();
    if (kind === "profile") { if (old) { P = old; profile() } else { P = {}; p1() } }
    else { P = old || {}; if (old) { R = {g: old.g, c: old.c, from: "s"}; r2() } else { R = {}; r0() } } },
  _test: {G, MOODS, STYLES, GOALS, run(p, r) { P = p; R = {edit: {}, hook: 0, goal: "save", ...r}; return {names: names(), bios: bios(), ids: ids(), hooks: r && hooks(), scenes: r && scenes(), post: r && post(), frames: r && frames(), whys: r && whys()} }}
};
})();
