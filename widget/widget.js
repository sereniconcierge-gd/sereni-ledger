// Sereni Ledger quick keys: a gold "Add expense" tag opens the app's Add page, smaller keys open Talk to Sereni, Income, Budget and Expenses, and a money tip changes each day.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold } = FontWeight;
const APP = "https://sereniconcierge-gd.github.io/sereni-ledger/";
const LINKS = { add: APP + "#log", talk: APP + "?talk=1", income: APP + "#income", budget: APP + "#budget", spent: APP + "#expenses" };
const TIPS = [
  "Log spending the moment it happens.",
  "Pay yourself first: save on payday.",
  "Give every bill a due day.",
  "Ask Sereni before a big buy.",
  "Check your weekly report on Sunday.",
  "Keep the receipt with each expense.",
  "Plan next month before it starts.",
  "Small treats add up. Count them too.",
  "Round up each buy and save the change.",
  "Compare two options before you buy.",
];
const K = { ground: P("#15130E", "#0B0B0B"), ink: P("#FFF8E6", "#FFF8E6"), soft: P("#D6CBA8", "#D6CBA8"), box: P("#29251A", "#1F1C14"), line: P("#9C8A52", "#8A7A4A"), accent: P("#D4AF37", "#D4AF37"), onAccent: P("#1A1406", "#1A1406") };

const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (text, m = M) => Row(m, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, Icon("dollarSign", M.size(20), { tint: K.accent }), say(text, 15, Normal, K.soft));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The tag: a gold ledger tag with a punched hole at its start, the main key.
const tag = (ctx, high, room, m = M) => {
  const narrow = room < 150 * ctx.fontScale;
  return Box(m.height(high).clip(RoundedCornerShape(16)).background(K.accent).clickable(openUrl(LINKS.add)).semantics({ contentDescription: "Add an expense" }), { contentAlignment: Alignment.CenterStart },
    Row(M.fillMaxWidth().padding({ horizontal: 10 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
      Box(M.size(8).background(K.ground, CircleShape)),
      narrow ? null : Icon("add", M.size(20), { tint: K.onAccent, bold: true }),
      say(narrow ? "Add\nexpense" : "Add expense", narrow ? 15 : 17, SemiBold, K.onAccent, M.weight(1), { maxLines: 2 })));
};
// A key: an outlined pill that opens one page; its icon shows only where the word has room beside it.
const key = (ctx, text, icon, url, room, m = M) => {
  const pad = room < 110 ? 6 : 10, withIcon = room >= (text.length * 8.6 + 26 + 2 * pad + 6) * ctx.fontScale;
  return OutlinedButton(m.height(40), { onClick: openUrl(url), shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: pad }) },
    withIcon ? [Icon(icon, M.size(20), { tint: K.accent }), Spacer(M.width(6))] : null, say(text, 15, Medium, K.ink));
};
const talkWord = (ctx, room) => (room >= 150 * ctx.fontScale ? "Talk to Sereni" : "Talk");

widget = {
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), inner = W - 2 * E, innerH = H - 2 * E;
    const d = new Date(ctx.now), day = Math.floor((ctx.now - d.getTimezoneOffset() * 60000) / 86400000), at = ((day % TIPS.length) + TIPS.length) % TIPS.length, tip = TIPS[at];
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));
    const name = W < 170 ? "Sereni" : "Sereni Ledger";
    const when = i => i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Intl.DateTimeFormat(ctx.locale, { weekday: "long" }).format(new Date(ctx.now + i * 86400000));
    // A tile key: a wide outlined key that shares the room left, so taller cells get larger keys.
    const tile = (text, icon, url, m) => Box(m.heightIn({ min: 40 }).clip(RoundedCornerShape(16)).border(1, K.line, RoundedCornerShape(16)).clickable(openUrl(url)).semantics({ contentDescription: text }), { contentAlignment: Alignment.Center },
      Row({ verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, Icon(icon, M.size(20), { tint: K.accent }), say(text, 15, Medium, K.ink)));
    if (f === "wide" && H < 160) { const side = W >= 330 ? 150 : 104;
      return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, tag(ctx, 48, inner - side - 12, M.weight(1)), key(ctx, talkWord(ctx, side), "microphone", LINKS.talk, side, M.width(side)))); }

    if (f === "small") return root(label(name), innerH >= 180 ? [Spacer(M.height(8)), say(tip, 13, Normal, K.soft, M, { maxLines: 3 })] : null, Spacer(M.weight(1)), tag(ctx, innerH < 130 ? 48 : 56, inner, M.fillMaxWidth()), Spacer(M.height(8)), key(ctx, talkWord(ctx, inner), "microphone", LINKS.talk, inner, M.fillMaxWidth()));

    if (f === "wide") { const n = inner >= 320 ? 3 : 2, kw = (inner - 8 * (n - 1)) / n, tall = innerH >= 160;
      return root(label(name), tall ? [Spacer(M.height(6)), say(tip, 13, Normal, K.soft, M, { maxLines: 2 })] : null, Spacer(M.weight(1)), tag(ctx, tall ? 56 : 48, inner, M.fillMaxWidth()), Spacer(M.height(8)),
        Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8) }, key(ctx, talkWord(ctx, kw), "microphone", LINKS.talk, kw, M.weight(1)), key(ctx, "Income", "token", LINKS.income, kw, M.weight(1)), n === 3 ? key(ctx, "Budget", "chart", LINKS.budget, kw, M.weight(1)) : null)); }

    if (f === "tall") { const three = innerH >= 330, go = Arrangement.spacedBy(8);
      return root(label(name), Spacer(M.height(12)), say(tip, 13, Normal, K.soft, M, { maxLines: 4 }), Spacer(M.height(12)), tag(ctx, 56, inner, M.fillMaxWidth()), Spacer(M.height(8)),
        Column(M.fillMaxWidth().weight(1), { verticalArrangement: go }, tile(talkWord(ctx, inner - 40), "microphone", LINKS.talk, M.fillMaxWidth().weight(1)), tile("Income", "token", LINKS.income, M.fillMaxWidth().weight(1)), three ? tile("Budget", "chart", LINKS.budget, M.fillMaxWidth().weight(1)) : null)); }

    // large: the tip, the tag, then 4 tile keys as a 2 by 2 grid that fills the room.
    const kw = (inner - 8) / 2, tagH = innerH >= 360 ? 64 : 56, g = Arrangement.spacedBy(8);
    return root(label(name), Spacer(M.height(12)), say(tip, 15, Normal, K.soft, M, { maxLines: 2 }), Spacer(M.height(12)), tag(ctx, tagH, inner, M.fillMaxWidth()), Spacer(M.height(8)),
      Column(M.fillMaxWidth().weight(1), { verticalArrangement: g },
        Row(M.fillMaxWidth().weight(1), { horizontalArrangement: g }, tile(talkWord(ctx, kw - 40), "microphone", LINKS.talk, M.weight(1).fillMaxHeight()), tile("Income", "token", LINKS.income, M.weight(1).fillMaxHeight())),
        Row(M.fillMaxWidth().weight(1), { horizontalArrangement: g }, tile("Budget", "chart", LINKS.budget, M.weight(1).fillMaxHeight()), tile("Expenses", "creditCard", LINKS.spent, M.weight(1).fillMaxHeight()))));
  },
};
