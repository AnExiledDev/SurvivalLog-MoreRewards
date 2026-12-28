// More Rewards' web half. Runs in Root.html, the document every game page iframe sits in. On the end-of-day rewards
// page (RogueSelect.html) it:
// - lays out more than the game's three cards in even rows of at most five, smaller once there is more than one row,
//   and lets the cards scroll when they still do not fit, so no card is ever cut off;
// - adds the mod's buttons to the cards (ban, and a permanent, one-time or how-long label) and to the footer (the
//   lock count, tomorrow's interest, the cash-out note, the shop, the ban list and the settings), and draws the shop,
//   the ban list, the settings and short notices;
// - takes over the lock button when the player may lock more than one card.
// The plugin tells the page what to draw through window.__slmorerewards.setup/shop/bans/settings/toast, and to take it
// all away again through off() when the mod is turned off. It collects notes for its log through take(), and hears
// the buttons through Exiled's Toolkit's send ("slmod|morerewards|<verb>|<args>"). The page draws only what the
// plugin said; every click is checked again by the plugin, which owns the points and the cards.
(function () {
  if (window.__slmorerewards) return;

  var GAME_CARDS = 3;
  var MOST_PER_ROW = 5;
  var CHECK_MS = 250;
  var TOAST_MS = 2200;
  var PREFIX = 'slmod|morerewards|';
  var REWARDS_PAGE = 'RogueSelect.html';
  var STYLE_ID = 'slmr-style';
  var MANY = 'slmr-many';
  var COMPACT = 'slmr-compact';
  var LOCKS_LEFT = 'slmr-locks';
  var LOCKS_FULL = 'slmr-full';
  var COLUMNS = '--slmr-columns';
  var FOOT = 'slmr-foot';
  // How many shop rows are drawn at first, and how many more each time the end of the list comes near.
  var ROW_STEP = 40;
  // The mod's icons, as the shapes of a 24 by 24 drawing.
  var LOCK = '<path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/>';
  var BASKET = '<path d="M8.5 3 5 9H2v2h1.2l1.7 8.3A2 2 0 0 0 6.9 21h10.2a2 2 0 0 0 2-1.7L20.8 11H22V9h-3l-3.5-6-1.7 1 2.9 5H7.3l2.9-5zM8 13h2v5H8zm6 0h2v5h-2z"/>';
  var BLOCKED = '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4.5 12a7.5 7.5 0 0 1 12-6L6 16.5A7.4 7.4 0 0 1 4.5 12zm7.5 7.5a7.4 7.4 0 0 1-4.5-1.5L18 7.5a7.5 7.5 0 0 1-6 12z"/>';
  var GEAR = '<path d="M10 2h4l.6 2.7 1.9.8 2.4-1.5 2.8 2.8-1.5 2.4.8 1.9L22 10v4l-2.7.6-.8 1.9 1.5 2.4-2.8 2.8-2.4-1.5-1.9.8L14 22h-4l-.6-2.7-1.9-.8-2.4 1.5-2.8-2.8 1.5-2.4-.8-1.9L2 14v-4l2.7-.6.8-1.9L4 5.1l2.8-2.8 2.4 1.5 1.9-.8zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/>';
  var LENS = '<path d="M10 3a7 7 0 1 0 4.3 12.5l5 5 1.4-1.4-5-5A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>';
  // The game's page is a flex column (.panel > .content) with the card grid between the title and the footer. Many
  // cards: the grid takes only the height left over and scrolls inside it, and its columns come from --slmr-columns.
  // A scrolling box clips what spills over its edges, so the padding holds what the game's cards draw outside
  // themselves: the hover lift and glow (6px up, 32px glow, 34px on an exclusive card), the buy flash (scaled to 1.04
  // with a 24px glow) and the bought stamp (10px past the right edge). Compact: smaller cards, so two rows fit a 1080p
  // screen, and at five across (about 240px a card) long names, costs and button labels wrap inside the card.
  var LAYOUT_CSS = [
    'html.slmr-many .content{min-height:0}',
    'html.slmr-many .card-grid{flex:0 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;' +
      'grid-template-columns:repeat(var(--slmr-columns),minmax(0,320px));justify-content:center;gap:16px;padding:42px 36px 36px}',
    'html.slmr-many .card-grid::-webkit-scrollbar{width:8px}',
    'html.slmr-many .card-grid::-webkit-scrollbar-track{background:rgba(0,0,0,.25);border-radius:4px}',
    'html.slmr-many .card-grid::-webkit-scrollbar-thumb{background:rgba(255,200,80,.35);border-radius:4px}',
    'html.slmr-compact .card-slot{display:flex}',
    'html.slmr-compact .card{flex:1;min-height:0;padding:16px 16px 16px}',
    'html.slmr-compact .icon-frame{width:64px;height:64px;margin-bottom:10px}',
    'html.slmr-compact .card-name{font-size:16px;letter-spacing:0;overflow-wrap:anywhere;margin-bottom:8px;padding-bottom:8px}',
    'html.slmr-compact .card-desc{font-size:13px;line-height:1.5;overflow-wrap:anywhere;margin-bottom:10px}',
    'html.slmr-compact .card-cost{overflow-wrap:anywhere;margin-bottom:8px}',
    'html.slmr-compact .card-btn{font-size:14px;letter-spacing:2px;white-space:normal;overflow-wrap:anywhere;padding:9px 6px 10px}'
  ];
  function picture(color, shape) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#' + color + '">' + shape + '</svg>') + '")';
  }

  // The game greys every lock button but the locked one once a card is locked; with more locks allowed, the mod lifts
  // that while locks are left and greys the rest itself when they run out. The shop and the notices are fixed to the
  // window, so they sit above the cards however the page scrolls.
  var MOD_CSS = [
    'html.slmr-locks .pin-btn.blocked{cursor:pointer}',
    'html.slmr-locks .pin-btn.blocked svg{opacity:1}',
    'html.slmr-locks .pin-btn.blocked:hover{color:var(--text-main);border-color:var(--border-highlight)}',
    'html.slmr-full .pin-btn{cursor:default}',
    'html.slmr-full .pin-btn svg{opacity:.4}',
    'html.slmr-full .pin-btn.on{cursor:pointer}',
    'html.slmr-full .pin-btn.on svg{opacity:1}',
    '.card .mr-life{position:absolute;top:10px;left:10px;z-index:3;padding:2px 8px;border-radius:9px;background:#2c251e;color:#d9cfc0;font:700 11px/14px var(--font-main);letter-spacing:0}',
    // The star the game puts on a special card has the corner, so the label goes under it.
    '.card.exclusive .mr-life{top:46px}',
    '.mr-life.perm{color:#74d162}',
    '.mr-life.once{color:#ffb02e}',
    '.mr-life.timed{color:#8ec5e8}',
    '.mr-acts{display:flex;margin-top:10px}',
    '.mr-acts button,.mr-foot-btns button{border:0;border-radius:8px;background:#40372d;color:#f4efe6;font:700 13px/18px var(--font-main);letter-spacing:0;cursor:pointer}',
    '.mr-acts button:hover,.mr-foot-btns button:hover{background:#5a4d3e}',
    '.mr-acts button{flex:1;padding:6px 8px}',
    '.mr-acts button b{margin-left:6px;color:#ffc933}',
    '.pin-count{flex:none;margin-left:14px;padding-left:20px;background:' + picture('ffc933', LOCK) + ' left center/16px no-repeat;color:#ffc933;font:700 14px var(--font-main)}',
    '.mr-foot-btns{display:flex;gap:8px;margin-left:14px}',
    '.mr-foot-btns button{padding:10px 14px 10px 38px;white-space:nowrap;background-repeat:no-repeat;background-position:13px center;background-size:18px}',
    '.mr-foot-btns .mr-shop-btn{background-image:' + picture('ffc933', BASKET) + '}',
    '.mr-foot-btns .mr-bans-btn{background-image:' + picture('ffc933', BLOCKED) + '}',
    '.mr-foot-btns .mr-set-btn{background-image:' + picture('ffc933', GEAR) + '}',
    // The game keeps its footer 1050px wide, too narrow for the three extra buttons on one line.
    'html.slmr-foot .footer{max-width:min(1500px,96vw)}',
    '.footer-left{min-width:max-content;overflow:visible}',
    '.mr-foot small{display:block;color:var(--text-meta);font-size:13px;margin-top:2px;white-space:nowrap}',
    // ----- The windows -----
    '.shop,.mr-pane{z-index:200}',
    '.shop[hidden],.mr-pane[hidden]{display:none!important}',
    '.shop-card{width:min(1180px,96vw);height:min(780px,92vh)}',
    '.mr-pane-card{width:min(860px,94vw);height:min(720px,90vh)}',
    '.mr-pane-bans .mr-pane-card{height:min(560px,90vh)}',
    '.shop .ex-logo,.mr-pane .ex-logo{background-repeat:no-repeat;background-position:center;background-size:24px}',
    '.shop .ex-logo{background-image:' + picture('ffc933', BASKET) + '}',
    '.mr-pane-bans .ex-logo{background-image:' + picture('ffc933', BLOCKED) + '}',
    '.mr-pane-settings .ex-logo{background-image:' + picture('ffc933', GEAR) + '}',
    '.shop .ex-find::before{content:"";width:16px;height:16px;flex:none;background:' + picture('a9a196', LENS) + ' center/16px no-repeat}',
    '.shop .ex-side{width:218px}',
    '.shop-cats button{display:flex;align-items:center;gap:9px;width:100%;height:38px;margin-bottom:4px;padding:0 10px 0 7px;border:0;border-radius:8px;background:transparent;color:#d9cfc0;font:inherit;text-align:left;cursor:pointer}',
    '.shop-cats button:hover{background:#2c251e}',
    '.shop-cats button.on{background:#51442f;color:#fff}',
    '.shop-cats i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;flex:none}',
    '.shop-cats button:first-child i{background:' + picture('ffc933', BASKET) + ' center/20px no-repeat}',
    '.shop-cats img{max-width:28px;max-height:28px;object-fit:contain}',
    '.shop-cats span{flex:1;min-width:0}',
    '.shop-cats b{color:#a9a196;font-size:12px}',
    '.shop-cats .on b{color:#ffc933}',
    '.shop-picks,.shop-life{display:flex;flex-wrap:wrap;gap:6px}',
    '.shop-picks{flex:none;gap:6px 18px;padding-right:8px}',
    '.shop-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    '.sr{display:flex;align-items:flex-start;gap:10px;min-height:76px;contain:layout paint style}',
    '.sr>img,.mr-ban>img{width:48px;height:48px;flex:none;object-fit:contain}',
    '.sr .txt,.mr-ban .txt,.mr-setting .txt{flex:1;min-width:0}',
    '.sr .n{display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px}',
    '.sr .n b{font-size:14px;overflow-wrap:anywhere}',
    '.sr .d{margin-top:3px;color:#a9a196;font-size:12px;line-height:1.4;overflow-wrap:anywhere}',
    '.sr .why{margin-top:3px;color:#ffb02e;font-size:12px;white-space:pre-line}',
    '.sr.grey>img,.sr.grey .n,.sr.grey .d,.sr.grey .p{opacity:.5}',
    '.tag{font-size:11px;font-weight:700}',
    '.tag.perm{color:#74d162}',
    '.tag.once{color:#ffb02e}',
    '.tag.timed{color:#8ec5e8}',
    '.buy{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex:none}',
    '.buy .p{display:flex;align-items:baseline;gap:6px;color:#ffc933;font-size:18px;font-weight:700;line-height:1.1}',
    '.buy s{color:#a9a196;font-size:12px;font-weight:400}',
    '.sr.poor .p{color:#ff8a78}',
    '.mr-pane .ex-main{padding-left:14px}',
    '.mr-pane-note{flex:none;padding-right:12px;color:#a9a196;line-height:1.45}',
    '.mr-ban,.mr-setting{display:flex;align-items:center;gap:12px;margin-bottom:6px;padding:8px 10px;border-radius:8px;background:#211b16}',
    '.mr-ban .n{font-weight:700;overflow-wrap:anywhere}',
    '.mr-ban .r{color:#ffc933;font-size:16px;font-weight:700}',
    '.mr-group h3{margin:4px 0 8px;color:#ffc933;font-size:14px;letter-spacing:0}',
    '.mr-setting{background:#17130f;contain:layout paint style}',
    '.mr-setting:last-child{margin-bottom:0}',
    '.mr-setting .n{font-weight:700}',
    '.mr-setting .rs{margin-left:8px;color:#ffb02e;font-size:12px;font-weight:400}',
    '.mr-setting .d{margin-top:2px;color:#a9a196;font-size:12px;line-height:1.4}',
    '.mr-setting .ctl{display:flex;flex:none;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;max-width:45%}',
    '.mr-setting input{width:64px;text-align:center;user-select:text}',
    '.toast2{position:fixed;left:50%;top:40px;z-index:300;padding:11px 20px;transform:translateX(-50%);border:1px solid #ffc93366;border-radius:10px;background:#17130f;color:#f4efe6;font:700 14px/1.35 var(--font-main)}'
  ];

  // The page keeps only the English. The mod sends the words for the game's language as window.__slmorerewardsWords
  // (Texts.Page in the mod), and tr() looks each line up there.

  // The shop's category chips, keyed by the category the mod gives a reward.
  var CATS = [['all', 'All'], ['body', 'Body'], ['food', 'Food'], ['farming', 'Farming'], ['recipes', 'Recipes'], ['cooking', 'Cooking'],
    ['traps', 'Traps'], ['trade', 'Trade'], ['power', 'Power'], ['airdrops', 'Airdrops'], ['skills', 'Skills'], ['defense', 'Defense'],
    ['storage', 'Storage'], ['crafting', 'Crafting'], ['speed', 'Speed']];

  // The shop's how-long-it-lasts filter, keyed by the kind lifeLabel gives.
  var LIVES = [['all', 'All'], ['perm', 'Permanent'], ['once', 'One-time'], ['timed', 'Temporary']];

  // How the shop's price rise resets, by the setting's value.
  var RESETS = {
    day: 'Each purchase adds {0}, resets every day',
    week: 'Each purchase adds {0}, resets every 7 days',
    never: 'Each purchase adds {0}, never resets'
  };

  var notes = [];
  var shownShape = '';
  var hasReportedAccess = false;
  var hasReportedCards = false;
  var lastFailure = '';
  var setupData = null;
  var shopData = null;
  var isShopAsked = false;
  var bansData = null;
  var settingsData = null;
  // Settings sent to the plugin that it has not answered yet.
  var answersDue = 0;
  var asked = { bans: false, settings: false };
  var rewardsDoc = null;
  var rewardsFrame = null;
  // The mod's style sheet, joined the first time it is added.
  var styleText = null;
  // Whether the plugin was last told a text box here has the keyboard.
  var isTyping = false;
  var shopView = { query: '', cat: 'all', life: 'all', onlyBuyable: false };

  // ---------- Pure helpers (also used by the tests) ----------

  // Rows of at most five, as even as they can be: 6 cards are 3 + 3, 7 are 4 + 3, 10 are 5 + 5, 11 are 4 + 4 + 3.
  function layout(cardCount) {
    if (cardCount <= GAME_CARDS) return null;

    var rows = Math.ceil(cardCount / MOST_PER_ROW);

    return { rows: rows, columns: Math.ceil(cardCount / rows) };
  }

  // What the points held now pay when the day ends: the rate, rounded down, at least 1 and at most the cap. The tiny
  // nudge keeps a product like 0.29 * 100 from landing just under a whole number.
  function interest(points, rate, cap) {
    if (points <= 0 || rate <= 0) return 0;

    return Math.max(1, Math.min(cap, Math.floor(points * rate + 1e-9)));
  }

  // What the shop lists for a search: the category chips and the how-long-it-lasts chips with their counts, and the
  // rows in the chosen category and kind, the ones that can be bought first, cheapest first. Each set of counts follows
  // the other filter, and a choice with nothing in it falls back to all. With no buys left today every row says so.
  function shopList(data, view) {
    var query = (view.query || '').trim().toLowerCase();
    var noBuys = data.left === 0 ? tr('No shop purchases left today') : null;
    var matching = data.rows.map(function (row) {
      return { row: row, life: lifeKind(row.life), why: row.why || noBuys, isPoor: !row.why && !noBuys && row.price > data.points };
    }).filter(function (entry) {
      if (view.onlyBuyable && (entry.why || entry.isPoor)) return false;

      return !query || searchText(entry.row).indexOf(query) >= 0;
    });
    var inLife = function (life) { return function (entry) { return life === 'all' || entry.life === life; }; };
    var inCat = function (cat) { return function (entry) { return cat === 'all' || entry.row.cat === cat; }; };
    var catCounts = tally(matching.filter(inLife(view.life || 'all')), 'cat');
    var cat = catCounts[view.cat] ? view.cat : 'all';
    var lifeCounts = tally(matching.filter(inCat(cat)), 'life');
    var life = lifeCounts[view.life] ? view.life : 'all';

    catCounts = tally(matching.filter(inLife(life)), 'cat');

    var rows = matching.filter(function (entry) { return inCat(cat)(entry) && inLife(life)(entry); });

    rows.sort(function (a, b) { return (a.why ? 1 : 0) - (b.why ? 1 : 0) || a.row.price - b.row.price; });

    return {
      cat: cat,
      cats: chipsOf(CATS, catCounts),
      life: life,
      lives: chipsOf(LIVES, lifeCounts),
      rows: rows
    };
  }

  // Kept on the row, so typing does not join and lower-case every reward's text again.
  function searchText(row) {
    return row.__slmrText || (row.__slmrText = (row.name + ' ' + row.desc).toLowerCase());
  }

  function tally(entries, key) {
    var counts = { all: entries.length };

    entries.forEach(function (entry) {
      var value = key === 'cat' ? entry.row.cat : entry.life;

      counts[value] = (counts[value] || 0) + 1;
    });

    return counts;
  }

  function chipsOf(list, counts) {
    return list.filter(function (c) { return counts[c[0]]; }).map(function (c) { return { key: c[0], label: tr(c[1]), count: counts[c[0]] }; });
  }

  // A card's or shop row's label from how long its reward lasts, in game seconds: below 0 is permanent, 0 is one-time,
  // and anything else is how long, in whole days from 2 days up, otherwise in hours or minutes.
  function lifeLabel(seconds) {
    var kind = lifeKind(seconds);

    if (kind === 'perm') return { kind: kind, text: tr('Permanent') };

    if (kind === 'once') return { kind: kind, text: tr('One-time') };

    if (seconds >= 2 * 86400 && seconds % 86400 === 0) return timed(seconds / 86400, '{0} day', '{0} days');

    if (seconds % 3600 === 0) return timed(seconds / 3600, '{0} hour', '{0} hours');

    return timed(Math.round(seconds / 60), '{0} min', '{0} min');
  }

  function lifeKind(seconds) {
    if (seconds === undefined || seconds === null || seconds < 0) return 'perm';

    return seconds === 0 ? 'once' : 'timed';
  }

  function timed(count, one, many) {
    return { kind: 'timed', text: window.ExiledText.count(window.__slmorerewardsWords, one, many, count) };
  }

  // A line in the game's language, with {0}, {1}, ... filled in from the rest of the arguments.
  function tr(en) {
    return window.ExiledText.tr.apply(null, [window.__slmorerewardsWords].concat(Array.prototype.slice.call(arguments)));
  }

  // Adds a line to parent with each {n} filled in from values, in bold.
  function boldLine(parent, en, values) {
    var doc = parent.ownerDocument;

    tr(en).split(/\{(\d+)\}/).forEach(function (part, i) {
      if (i % 2) parent.appendChild(el(doc, 'b', '', String(values[+part])));
      else if (part) parent.appendChild(el(doc, 'span', '', part));
    });
  }

  // ---------- Talking to the plugin ----------

  // Exiled's Toolkit's page API, once its script has loaded. Until then, what the page hands the Toolkit waits in
  // order in the Toolkit's ready list, and goes through as soon as the script loads.
  var etk = null;

  (window.ExiledToolkitReady = window.ExiledToolkitReady || []).push(function (api) { etk = api; });

  function withToolkit(fn) {
    if (etk) fn(etk);
    else (window.ExiledToolkitReady = window.ExiledToolkitReady || []).push(fn);
  }

  function post(message) {
    withToolkit(function (api) { api.send(PREFIX, message); });
  }

  // The game sends typed keys to the web UI only while it is told a text box has focus, as its own search boxes tell
  // it; without that a box takes focus and nothing typed reaches it. Checked when focus moves and with every check,
  // since closing a panel or the game dropping the page takes the box away without a blur.
  function syncTyping(doc) {
    var field = doc && doc.activeElement;
    var panel = field && (field.closest('.shop') || field.closest('.mr-pane'));
    var typing = !!panel && !panel.hidden && String(field.tagName).toUpperCase() === 'INPUT' && field.isConnected;

    if (typing === isTyping) return;

    isTyping = typing;
    post('focus|' + (typing ? '1' : '0'));
  }

  function watchTyping(panel) {
    var doc = panel.ownerDocument;
    var later = function () { setTimeout(function () { syncTyping(doc); }, 0); };

    panel.addEventListener('focusin', later);
    panel.addEventListener('focusout', later);
  }

  function setup(data) {
    setupData = data;
  }

  // The mod was turned off. The page forgets what it was told and takes what it added off the rewards page: the card
  // buttons and labels, the lock count and lock tips, the footer lines and buttons, and the shop, ban list and settings.
  // Extra cards already on screen keep their layout while they are there, so none is cut off.
  function off() {
    setupData = null;
    shopData = null;
    bansData = null;
    settingsData = null;
    answersDue = 0;
    isShopAsked = false;
    asked.bans = false;
    asked.settings = false;

    if (rewardsDoc && rewardsDoc.documentElement) strip(rewardsDoc);
  }

  function strip(doc) {
    var root = doc.documentElement;

    root.classList.remove(LOCKS_LEFT);
    root.classList.remove(LOCKS_FULL);
    root.classList.remove(FOOT);
    ['.mr-life', '.mr-acts', '.mr-foot', '.mr-foot-btns', '.pin-count', '.shop', '.mr-pane'].forEach(function (selector) { removeAll(doc, selector); });

    // A card keeps the key of what it last showed; cleared, a later setup draws its buttons again.
    var cards = doc.querySelectorAll('.card');

    for (var c = 0; c < cards.length; c++) cards[c].__slmrKey = null;

    var tips = doc.querySelectorAll('.pin-tip');

    for (var i = 0; i < tips.length; i++) {
      if (tips[i].__slmrText !== undefined && tips[i].textContent === tips[i].__slmrText) tips[i].textContent = tips[i].__slmrGameText;

      tips[i].__slmrText = undefined;
    }
  }

  function shop(data) {
    shopData = data;

    var doc = rewardsDoc;

    if (!doc || !(isShopAsked || isShopOpen(doc))) return;

    isShopAsked = false;
    drawShop(doc);
  }

  function bans(data) {
    bansData = data;
    drawIfWanted('bans', drawBans);
  }

  function settings(data) {
    settingsData = data;
    answersDue = Math.max(0, answersDue - 1);
    drawIfWanted('settings', drawSettings);
  }

  // A panel is drawn when it was just opened, or again with new data while it is open.
  function drawIfWanted(name, draw) {
    var doc = rewardsDoc;

    if (!doc || !doc.body) return;

    var panel = doc.body.querySelector('.mr-pane-' + name);

    if (!asked[name] && !(panel && !panel.hidden)) return;

    asked[name] = false;
    draw(doc);
  }

  function toast(text) {
    var doc = rewardsDoc;

    if (!doc || !doc.body) return;

    var note = el(doc, 'div', 'toast2', text);

    doc.body.appendChild(note);
    uiSize(note, { fit: false });
    setTimeout(function () { note.remove(); }, TOAST_MS);
  }

  function lang() {
    return setupData ? setupData.lang : 'en';
  }

  // ---------- The rewards page ----------

  // The page's own Vue state, where the cards and the points are. The production build of Vue keeps the root
  // component on the mount element as _vnode; a development build also has it on __vue_app__.
  function vueState(doc) {
    var app = doc.__slmrApp;

    if (!app || !app.isConnected) app = doc.__slmrApp = doc.getElementById('app');

    var component = app && app._vnode && app._vnode.component;

    if (component && component.setupState) return component.setupState;

    var vueApp = app && app.__vue_app__;

    return vueApp && vueApp._instance ? vueApp._instance.setupState : null;
  }

  // One of the game page's elements, found once and kept on its document so the next check does not search for
  // it; searched again once the page has dropped it. (check() has already made sure the document is still shown.)
  function keptOnDoc(doc, key, selector) {
    var node = doc[key];

    if (node && node.isConnected) return node;

    node = doc[key] = doc.querySelector(selector);

    return node;
  }

  // The card slots, read off the grid's own children: the game's page draws them straight into the grid.
  function cardSlots(doc) {
    var grid = keptOnDoc(doc, '__slmrGrid', '.card-grid');
    var slots = [];

    if (!grid) return slots;

    var children = grid.children;

    for (var i = 0; i < children.length; i++) {
      if (children[i].classList.contains('card-slot')) slots.push(children[i]);
    }

    return slots;
  }

  function arrange(doc, slots) {
    var root = doc.documentElement;
    var cardCount = slots.length;
    var shape = layout(cardCount);

    if (!shape) {
      root.classList.remove(MANY);
      root.classList.remove(COMPACT);
      shownShape = '';

      return;
    }

    addStyle(doc);
    root.classList.add(MANY);

    if (shape.rows > 1) root.classList.add(COMPACT);
    else root.classList.remove(COMPACT);

    var columns = String(shape.columns);

    if (root.style.getPropertyValue(COLUMNS) !== columns) root.style.setProperty(COLUMNS, columns);

    noteShape(cardCount, shape);
  }

  function noteShape(cardCount, shape) {
    var key = cardCount + ':' + shape.columns;

    if (key === shownShape) return;

    shownShape = key;
    notes.push('showing ' + cardCount + ' rewards in ' + shape.rows + (shape.rows === 1 ? ' row' : ' rows') + ' of up to ' + shape.columns);
  }

  // The page may reload and lose the style, so it is checked on every check; the Toolkit keeps the one it added on the
  // document and never adds it twice. Before the Toolkit's script has loaded, each document waits for it only once.
  function addStyle(doc) {
    if (!etk) {
      if (doc.__slmrStyleWaits) return;

      doc.__slmrStyleWaits = true;
    }

    withToolkit(function (api) {
      if (styleText === null) styleText = LAYOUT_CSS.concat(MOD_CSS).join('\n');

      api.addStyle(doc, STYLE_ID, styleText);
    });
  }

  // The mod's additions, once the plugin has said what to draw.
  function decorate(doc, slots) {
    var state = vueState(doc);

    if (!state || !state.cards) {
      if (!hasReportedCards) notes.push('cannot read the rewards page cards, the mod buttons on the cards are not shown');

      hasReportedCards = true;

      return;
    }

    addStyle(doc);
    listen(doc);

    var locked = 0;

    for (var c = 0; c < state.cards.length; c++) {
      if (state.cards[c] && state.cards[c].pinned) locked++;
    }

    for (var i = 0; i < slots.length; i++) {
      if (state.cards[i]) decorateCard(slots[i], state.cards[i], locked);
    }

    showLocks(doc, locked);
    decorateFooter(doc, state, locked);
  }

  // Rebuilt only when what the card shows changes (Vue keeps the slot and swaps its card after a refresh).
  function decorateCard(slot, card, locked) {
    var cardEl = slot.__slmrCard;

    if (!cardEl || cardEl.parentElement !== slot) cardEl = slot.__slmrCard = slot.querySelector('.card');

    if (!cardEl) return;

    var isOpen = card.state !== 'bought' && card.state !== 'locked' && !card.pinned;
    var key = [card.id, isOpen, lang(), setupData.labels, setupData.ban, setupData.banCost].join('|');

    if (cardEl.__slmrKey !== key) {
      cardEl.__slmrKey = key;
      removeAll(cardEl, '.mr-life');
      removeAll(cardEl, '.mr-acts');

      if (setupData.labels) addLife(cardEl, card);

      if (isOpen && setupData.ban) addActs(cardEl, card, slot);
    }

    if (setupData.maxLocked > 1) setTip(cardEl, card, locked);
  }

  function addLife(cardEl, card) {
    var label = lifeLabel(setupData.life ? setupData.life[card.id] : undefined);

    cardEl.insertBefore(el(cardEl.ownerDocument, 'span', 'mr-life ' + label.kind, label.text), cardEl.firstChild);
  }

  function addActs(cardEl, card, slot) {
    var doc = cardEl.ownerDocument;
    var acts = el(doc, 'div', 'mr-acts');
    var ban = acts.appendChild(button(doc, 'ban', tr('Ban'), function () { post('ban|' + card.id + '|' + slotIndex(slot)); }));

    if (setupData.banCost > 0) ban.appendChild(el(doc, 'b', '', String(setupData.banCost)));

    cardEl.appendChild(acts);
  }

  // The game draws the lock button (and its tip) only on cards that are not bought or locked.
  function setTip(cardEl, card, locked) {
    if (card.state === 'bought' || card.state === 'locked') return;

    var tip = cardEl.__slmrTip;

    if (!tip || !tip.isConnected) tip = cardEl.__slmrTip = cardEl.querySelector('.pin-tip');

    var text = card.pinned ? tr('Locked: kept through refreshes and into tomorrow. Click again to unlock.') : locked < setupData.maxLocked
      ? tr('Lock: keep it through refreshes and into tomorrow ({0}/{1})', locked, setupData.maxLocked) : tr('All locks are in use. Unlock a card first.');

    if (!tip || tip.textContent === text) return;

    // The game's text is kept, so turning the mod off can put it back.
    if (tip.textContent !== tip.__slmrText) tip.__slmrGameText = tip.textContent;

    tip.textContent = text;
    tip.__slmrText = text;
  }

  function showLocks(doc, locked) {
    var root = doc.documentElement;
    var isMany = setupData.maxLocked > 1;

    if (isMany && locked < setupData.maxLocked) root.classList.add(LOCKS_LEFT);
    else root.classList.remove(LOCKS_LEFT);

    if (isMany && locked >= setupData.maxLocked) root.classList.add(LOCKS_FULL);
    else root.classList.remove(LOCKS_FULL);
  }

  function decorateFooter(doc, state, locked) {
    var left = keptOnDoc(doc, '__slmrLeft', '.footer-left');
    var center = keptOnDoc(doc, '__slmrCenter', '.footer-center');
    var points = Number(state.ownPoints) || 0;

    if (left) {
      setText(left, 'pin-count', setupData.maxLocked > 1 ? locked + '/' + setupData.maxLocked : null);
      footLines(left, points);
    }

    if (center) footButtons(doc, center);

    if (!doc.documentElement.classList.contains(FOOT)) doc.documentElement.classList.add(FOOT);
  }

  function footLines(left, points) {
    var foot = ownChild(left, '__slmrFoot', '.mr-foot') || (left.__slmrFoot = left.appendChild(el(left.ownerDocument, 'div', 'mr-foot')));
    var lines = [tr('Interest tomorrow: +{0}', interest(points, setupData.rate, setupData.cap))];

    if (setupData.cashOut > 0) lines.push(tr('Cash when you leave: ${0}', points * setupData.cashOut));

    var key = lines.join('\n');

    if (foot.__slmrKey === key) return;

    foot.__slmrKey = key;
    removeAll(foot, 'small');
    lines.forEach(function (line) { foot.appendChild(el(left.ownerDocument, 'small', '', line)); });
  }

  // Shop (when it is on), the ban list (when bans are on) and the settings, in that order, drawn again only when one
  // of them comes or goes or the language changes.
  function footButtons(doc, center) {
    var box = ownChild(center, '__slmrButtons', '.mr-foot-btns') || (center.__slmrButtons = center.appendChild(el(doc, 'span', 'mr-foot-btns')));
    var key = [lang(), setupData.shop, setupData.ban].join('|');

    if (box.__slmrKey === key) return;

    box.__slmrKey = key;
    removeChildren(box);

    if (setupData.shop) {
      box.appendChild(button(doc, 'mr-shop-btn', tr('Shop'), function () {
        isShopAsked = true;
        post('shop');
      }));
    }

    if (setupData.ban) {
      box.appendChild(button(doc, 'mr-bans-btn', tr('Bans'), function () {
        asked.bans = true;
        post('bans');
      }));
    }

    box.appendChild(button(doc, 'mr-set-btn', tr('Settings'), function () {
      asked.settings = true;
      post('settings');
    }));
  }

  // One capture listener per page document, so it hears a click before the game's handlers. With more than one
  // lock allowed the lock button is the mod's: the game would refuse a second lock. Leaving cashes out first when
  // cashing out is on; the game still gets the click.
  function listen(doc) {
    if (doc.__slmrListening) return;

    doc.__slmrListening = true;
    doc.addEventListener('click', function (e) {
      try {
        onPageClick(e);
      } catch (err) {
        notes.push('rewards page click failed: ' + err);
      }
    }, true);
  }

  function onPageClick(e) {
    if (!setupData || !e.target || !e.target.closest) return;

    var pin = e.target.closest('.pin-btn');

    if (pin && setupData.maxLocked > 1) {
      e.stopPropagation();
      e.preventDefault();
      pinClicked(pin);

      return;
    }

    if (setupData.cashOut > 0 && e.target.closest('.primary-btn') && e.target.closest('.footer-right')) post('cashout');
  }

  function pinClicked(pin) {
    var slot = pin.closest('.card-slot');
    var state = vueState(pin.ownerDocument);
    var index = slot ? slotIndex(slot) : -1;
    var card = state && state.cards ? state.cards[index] : null;

    if (card) post('pin|' + card.id + '|' + index);
  }

  function slotIndex(slot) {
    var slots = slot.ownerDocument.querySelectorAll('.card-slot');

    for (var i = 0; i < slots.length; i++) {
      if (slots[i] === slot) return i;
    }

    return -1;
  }

  // ---------- The windows ----------

  // The shared look (Exiled's Toolkit), which the mod sends ahead of this script.
  function look() {
    return window.ExiledLook;
  }

  // The frame the shop, the ban list and the settings share, built once: a full-screen mask with a window on it, and in
  // the window's head an icon, a title, a line under it, the figures and the close button. One listener hears every
  // click in the window: the node clicked, or one around it, says what to do in __act.
  function openable(doc, className, cardClass, acts) {
    var L = look();
    var panel = L.el(doc, 'div', className + ' ex-ui ex-mask');
    var card = panel.appendChild(L.el(doc, 'div', cardClass + ' ex-win'));
    var head = card.appendChild(L.el(doc, 'div', 'ex-head'));

    head.appendChild(L.el(doc, 'div', 'ex-logo'));

    var names = head.appendChild(L.el(doc, 'div'));

    head.appendChild(L.el(doc, 'div', 'ex-gap'));

    var figures = head.appendChild(L.el(doc, 'div', 'ex-figs rate'));

    head.appendChild(acting(L.el(doc, 'button', 'x ex-x', 'X'), 'close'));
    acts.close = function () { panel.hidden = true; };
    panel.__bits = {
      doc: doc,
      card: card,
      title: names.appendChild(L.el(doc, 'div', 'ex-title')),
      sub: names.appendChild(L.el(doc, 'div', 'ex-sub')),
      figures: figures
    };
    panel.addEventListener('click', function (e) {
      if (e.target === panel) acts.close();
      else actOn(e.target, panel, acts);
    });
    // Typed keys stay in the window: the game must not read them as hotkeys. Escape closes it.
    panel.addEventListener('keydown', function (e) {
      if (String(e.target.tagName).toUpperCase() !== 'INPUT') return;

      e.stopPropagation();

      if (e.key === 'Escape') acts.close();
    });
    watchTyping(panel);

    return panel;
  }

  // Marks a node with what a click on it does; no name takes it away again.
  function acting(node, act, arg) {
    node.__act = act;
    node.__arg = arg;

    return node;
  }

  function actOn(node, panel, acts) {
    while (node && node !== panel && !node.__act) node = node.parentElement;

    if (node && node !== panel && acts[node.__act]) acts[node.__act](node.__arg);
  }

  // Drawn at the player's UI size (Exiled's Toolkit). The full-screen mask always fills the screen, so the window on it
  // is what must fit.
  function place(panel) {
    panel.__bits.doc.body.appendChild(panel);
    uiSize(panel, { fit: panel.__bits.card });
  }

  // The style the windows need, and the shared one, before a window is drawn.
  function dress(doc) {
    look().dress(doc);
    addStyle(doc);
  }

  // A line kept in node with each {n} in bold, written again only when it reads differently.
  function keptLine(node, en, values) {
    var key = lang() + en + values.join('|');

    if (node.__slmrLine === key) return;

    node.__slmrLine = key;
    removeChildren(node);
    boldLine(node, en, values);
  }

  // ---------- The shop ----------

  function isShopOpen(doc) {
    var panel = doc.body && doc.body.querySelector('.shop');

    return !!panel && !panel.hidden;
  }

  function drawShop(doc) {
    if (!shopData || !doc.body) return;

    dress(doc);

    var panel = doc.body.querySelector('.shop') || buildShop(doc);

    // Shown before the list is drawn, so the end of the list can ask for more rows.
    panel.hidden = false;
    drawShopHeader(panel.__bits);
    drawShopList(panel.__bits);
  }

  function buildShop(doc) {
    var L = look();
    var bits = null;
    var again = function () {
      bits.shown = ROW_STEP;
      bits.scroll.scrollTop = 0;
      drawShopList(bits);
    };
    var choose = function (key) {
      return function (value) {
        shopView[key] = value;
        again();
      };
    };
    var panel = openable(doc, 'shop', 'shop-card', {
      cat: choose('cat'),
      life: choose('life'),
      only: function () { choose('onlyBuyable')(!shopView.onlyBuyable); },
      buy: function (id) { post('shopbuy|' + id); }
    });

    bits = panel.__bits;
    bits.shown = ROW_STEP;
    bits.rise = bits.figures.appendChild(L.el(doc, 'div', 'ex-fig'));
    bits.left = bits.figures.appendChild(L.el(doc, 'div', 'ex-fig'));
    bits.points = bits.figures.appendChild(L.el(doc, 'div', 'ex-fig'));

    var columns = bits.card.appendChild(L.el(doc, 'div', 'ex-cols'));
    var side = columns.appendChild(L.el(doc, 'div', 'ex-side'));
    var main = columns.appendChild(L.el(doc, 'div', 'ex-main'));
    var find = main.appendChild(L.el(doc, 'div', 'shop-tools ex-find'));
    var picks = main.appendChild(L.el(doc, 'div', 'shop-picks'));

    bits.cats = side.appendChild(L.el(doc, 'div', 'shop-cats ex-scroll'));
    bits.input = find.appendChild(doc.createElement('input'));
    bits.lives = picks.appendChild(L.el(doc, 'div', 'shop-life'));
    bits.only = picks.appendChild(acting(L.el(doc, 'button'), 'only'));
    bits.none = main.appendChild(L.el(doc, 'div', 'shop-none ex-note'));
    bits.scroll = main.appendChild(L.el(doc, 'div', 'shop-scroll ex-scroll'));
    bits.list = bits.scroll.appendChild(L.el(doc, 'div', 'shop-list'));
    bits.foot = bits.card.appendChild(L.el(doc, 'div', 'shop-ft ex-foot'));
    bits.grow = L.grow(bits.scroll, function () { moreRows(bits); });
    bits.input.value = shopView.query;
    bits.input.addEventListener('input', function () {
      shopView.query = bits.input.value;
      again();
    });
    place(panel);

    return panel;
  }

  function drawShopHeader(bits) {
    var L = look();
    var hasLimit = shopData.left !== null && shopData.left !== undefined;
    var resets = RESETS[setupData ? setupData.shopReset : 'day'] || RESETS.day;
    var search = tr('Search rewards by name or what they do');

    L.text(bits.title, tr('Shop'));
    L.text(bits.sub, tr(resets, setupData ? setupData.shopIncrease + '%' : ''));
    keptLine(bits.rise, 'Prices now: card price {0}', ['+' + shopData.rise + '%']);
    L.show(bits.left, hasLimit);

    if (hasLimit) keptLine(bits.left, 'Purchases left today: {0}', [shopData.left]);

    keptLine(bits.points, 'Survival points: {0}', [shopData.points]);
    L.text(bits.only, tr('Only what I can buy'));
    L.text(bits.none, tr('No reward matches.'));
    L.text(bits.foot, tr('You can buy any reward the game could offer you here, even ones that would not show up today.'));

    if (bits.input.placeholder !== search) bits.input.placeholder = search;
  }

  // Works out what the filters leave, then draws the first rows of it; the rest follow as the list is scrolled.
  function drawShopList(bits) {
    var L = look();
    var view = shopList(shopData, shopView);

    shopView.cat = view.cat;
    shopView.life = view.life;
    bits.rows = view.rows;
    drawCats(bits, view);
    drawLives(bits, view);
    L.cls(bits.only, 'only-buyable ex-chip' + (shopView.onlyBuyable ? ' on' : ''));
    L.show(bits.none, !view.rows.length);
    L.show(bits.scroll, view.rows.length > 0);
    drawRows(bits);
  }

  function drawRows(bits) {
    var doc = bits.doc;
    // Without the observer nothing asks for more rows, so all of them are drawn.
    var isPaged = typeof IntersectionObserver !== 'undefined';
    var rows = isPaged ? bits.rows.slice(0, bits.shown) : bits.rows;

    look().list(bits.list, rows, function (entry) { return entry.row.id; }, function () { return makeShopRow(doc); }, drawShopRow);
    bits.grow.again();
  }

  function moreRows(bits) {
    if (!bits.rows || bits.shown >= bits.rows.length) return;

    bits.shown += ROW_STEP;
    drawRows(bits);
  }

  // The categories, each with the picture of the first reward in it.
  function drawCats(bits, view) {
    var L = look();
    var doc = bits.doc;
    var pictures = catPictures();

    L.list(bits.cats, view.cats, function (cat) { return cat.key; }, function (cat) {
      var node = acting(L.el(doc, 'button'), 'cat', cat.key);

      node.__icon = node.appendChild(L.el(doc, 'i')).appendChild(doc.createElement('img'));
      node.__name = node.appendChild(L.el(doc, 'span'));
      node.__count = node.appendChild(L.el(doc, 'b'));

      return node;
    }, function (node, cat) {
      L.cls(node, cat.key === view.cat ? 'on' : '');
      L.img(node.__icon, pictures[cat.key]);
      L.text(node.__name, cat.label);
      L.text(node.__count, cat.count);
    });
  }

  // Found once for each answer from the plugin.
  function catPictures() {
    if (shopData.__slmrPictures) return shopData.__slmrPictures;

    var pictures = shopData.__slmrPictures = {};

    shopData.rows.forEach(function (row) {
      if (row.icon && !pictures[row.cat]) pictures[row.cat] = row.icon;
    });

    return pictures;
  }

  function drawLives(bits, view) {
    var L = look();
    var doc = bits.doc;

    L.list(bits.lives, view.lives, function (life) { return life.key; }, function (life) {
      var node = acting(L.el(doc, 'button'), 'life', life.key);

      node.__name = node.appendChild(L.el(doc, 'span'));
      node.__count = node.appendChild(L.el(doc, 'b'));

      return node;
    }, function (node, life) {
      L.cls(node, 'ex-chip' + (life.key === view.life ? ' on' : ''));
      L.text(node.__name, life.label);
      L.text(node.__count, life.count);
    });
  }

  function makeShopRow(doc) {
    var L = look();
    var node = L.el(doc, 'div');
    var icon = node.appendChild(doc.createElement('img'));
    var text = node.appendChild(L.el(doc, 'div', 'txt'));
    var name = text.appendChild(L.el(doc, 'div', 'n'));
    var side = L.el(doc, 'div', 'buy');
    var price = side.appendChild(L.el(doc, 'div', 'p'));

    node.__bits = {
      icon: icon,
      name: name.appendChild(L.el(doc, 'b')),
      life: name.appendChild(L.el(doc, 'span')),
      desc: text.appendChild(L.el(doc, 'div', 'd')),
      why: text.appendChild(L.el(doc, 'div', 'why')),
      cost: price.appendChild(L.el(doc, 's')),
      price: price.appendChild(L.el(doc, 'span')),
      buy: side.appendChild(L.el(doc, 'button', 'ex-btn on'))
    };
    node.appendChild(side);

    return node;
  }

  function drawShopRow(node, entry) {
    var L = look();
    var bits = node.__bits;
    var row = entry.row;
    var label = setupData && setupData.labels ? lifeLabel(row.life) : null;
    var why = shopReason(entry);
    var canBuy = !entry.why && !entry.isPoor;

    L.cls(node, 'sr ex-card' + (entry.why ? ' grey' : '') + (entry.isPoor ? ' poor' : ''));
    L.img(bits.icon, row.icon);
    L.text(bits.name, row.name);
    L.show(bits.life, !!label);

    if (label) {
      L.cls(bits.life, 'tag ' + label.kind);
      L.text(bits.life, label.text);
    }

    L.text(bits.desc, row.desc);
    L.show(bits.why, !!why);
    L.text(bits.why, why);
    L.show(bits.cost, row.cost !== row.price);
    L.text(bits.cost, row.cost);
    L.text(bits.price, row.price);
    L.text(bits.buy, tr('Buy'));
    L.show(bits.buy, canBuy);
    acting(bits.buy, canBuy ? 'buy' : null, row.id);
  }

  // Why the reward cannot be bought, or why it costs double, or how many points are still missing.
  function shopReason(entry) {
    if (entry.why) return entry.why;

    var early = entry.row.early ? tr('Needs another reward first: double price') : '';

    if (!entry.isPoor) return early;

    var missing = entry.row.price - shopData.points;
    var short = window.ExiledText.count(window.__slmorerewardsWords, 'You need {0} more point', 'You need {0} more points', missing);

    return early ? early + '\n' + short : short;
  }

  // ---------- The ban list and the settings ----------

  // One of the two, built the first time, with its title and note.
  function openPane(doc, name, title, note, acts) {
    dress(doc);

    var L = look();
    var panel = doc.body.querySelector('.mr-pane-' + name);

    if (!panel) {
      panel = openable(doc, 'mr-pane mr-pane-' + name, 'mr-pane-card', acts);

      var main = panel.__bits.card.appendChild(L.el(doc, 'div', 'ex-main'));

      panel.__bits.note = main.appendChild(L.el(doc, 'div', 'mr-pane-note'));
      panel.__bits.none = main.appendChild(L.el(doc, 'div', 'mr-pane-none ex-note'));
      panel.__bits.list = main.appendChild(L.el(doc, 'div', 'mr-pane-list ex-scroll'));
      place(panel);
    }

    panel.hidden = false;
    L.text(panel.__bits.title, title);
    L.text(panel.__bits.note, note);

    return panel.__bits;
  }

  function drawBans(doc) {
    if (!bansData) return;

    var L = look();
    var note = tr('Removing a ban lets its rewards be offered again and gives back {0}% of what it cost.', bansData.refund);
    var bits = openPane(doc, 'bans', tr('Bans'), note, { unban: function (id) { post('unban|' + id); } });
    var isEmpty = !bansData.rows.length;

    bits.free = bits.free || bits.figures.appendChild(L.el(doc, 'div', 'ex-fig'));
    L.show(bits.free, bansData.free > 0);

    if (bansData.free > 0) keptLine(bits.free, 'Free bans left: {0}', [bansData.free]);

    L.text(bits.none, tr('Nothing is banned this run.'));
    L.show(bits.none, isEmpty);
    L.show(bits.list, !isEmpty);
    L.list(bits.list, bansData.rows, function (row) { return row.id; }, function (row) { return makeBan(doc, row); }, drawBan);
  }

  function makeBan(doc, row) {
    var L = look();
    var node = L.el(doc, 'div', 'mr-ban');

    node.__icon = node.appendChild(doc.createElement('img'));
    node.__names = node.appendChild(L.el(doc, 'div', 'txt')).appendChild(L.el(doc, 'div', 'n'));
    node.__refund = node.appendChild(L.el(doc, 'span', 'r'));
    node.__remove = node.appendChild(acting(L.el(doc, 'button', 'ex-btn'), 'unban', row.id));

    return node;
  }

  function drawBan(node, row) {
    var L = look();

    L.img(node.__icon, row.icon);
    L.text(node.__names, row.names.join(tr(', ')));
    L.text(node.__refund, row.refund > 0 ? '+' + row.refund : '');
    L.text(node.__remove, tr('Remove'));
  }

  function drawSettings(doc) {
    if (!settingsData) return;

    var L = look();
    var note = tr('More Rewards settings. Changes are saved and apply at once, except the ones marked as needing a restart.');
    var bits = openPane(doc, 'settings', tr('Settings'), note, {
      set: function (change) { setSetting(change.row, change.value); },
      step: function (step) { sendNumber(step.node, (Number(step.node.__sent) || 0) + step.by); }
    });

    L.show(bits.none, false);
    L.list(bits.list, settingGroups(settingsData.rows), function (group) { return group.name; }, function () { return makeGroup(doc); }, function (node, group) {
      L.text(node.__title, tr(group.name));
      L.list(node.__rows, group.rows, function (row) { return row.key; }, function (row) { return makeSetting(doc, row); }, drawSetting);
    });
  }

  // The settings to show, under their section, in the order they were sent.
  function settingGroups(rows) {
    var groups = [];

    rows.forEach(function (row) {
      if (!row.shown) return;

      var last = groups[groups.length - 1];

      if (!last || last.name !== row.section) groups.push(last = { name: row.section, rows: [] });

      last.rows.push(row);
    });

    return groups;
  }

  function makeGroup(doc) {
    var L = look();
    var node = L.el(doc, 'div', 'mr-group ex-grp');

    node.__title = node.appendChild(L.el(doc, 'h3'));
    node.__rows = node.appendChild(L.el(doc, 'div'));

    return node;
  }

  function makeSetting(doc, row) {
    var L = look();
    var node = L.el(doc, 'div', 'mr-setting');
    var text = node.appendChild(L.el(doc, 'div', 'txt'));
    var name = text.appendChild(L.el(doc, 'div', 'n'));

    node.__name = name.appendChild(L.el(doc, 'span'));
    node.__restart = name.appendChild(L.el(doc, 'span', 'rs'));
    node.__desc = text.appendChild(L.el(doc, 'div', 'd'));
    node.__controls = node.appendChild(L.el(doc, 'div', 'ctl'));

    if (row.kind === 'bool') node.__switch = node.__controls.appendChild(L.el(doc, 'button'));
    else if (row.kind !== 'choice') makeNumber(doc, node);

    return node;
  }

  function drawSetting(node, row) {
    var L = look();

    node.__row = row;
    // The config file's name for it, with its words apart: OptionCount reads Option Count.
    L.text(node.__name, row.name.replace(/([a-z])([A-Z])/g, '$1 $2'));
    L.text(node.__restart, tr('takes effect after a restart'));
    L.show(node.__restart, row.restart);
    L.text(node.__desc, row.desc);

    if (row.kind === 'bool') drawSwitch(node, row);
    else if (row.kind === 'choice') drawChoices(node, row);
    else drawNumber(node, row);
  }

  function drawSwitch(node, row) {
    var isOn = row.value === 'true';

    look().cls(node.__switch, 'ex-sw' + (isOn ? ' on' : ''));
    acting(node.__switch, 'set', { row: row, value: isOn ? 'false' : 'true' });
  }

  function drawChoices(node, row) {
    var L = look();
    var doc = node.ownerDocument;

    L.list(node.__controls, row.options, function (option) { return option; }, function (option) {
      return L.el(doc, 'button', '', option);
    }, function (chip, option) {
      L.cls(chip, 'ex-chip' + (option === row.value ? ' on' : ''));
      acting(chip, 'set', { row: row, value: option });
    });
  }

  // A number box between - and +, and a button for the default while the number is another one. A typed number is sent
  // when the box loses focus or on Enter.
  function makeNumber(doc, node) {
    var L = look();
    var box = node.__controls;
    var input = doc.createElement('input');
    // Number('') is 0, so a box left blank would set the lowest value.
    var send = function () { sendNumber(node, input.value.trim() === '' ? NaN : Number(input.value)); };

    node.__default = L.el(doc, 'button', 'to-default ex-btn');
    node.__input = input;
    input.className = 'ex-in';
    box.appendChild(acting(L.el(doc, 'button', 'ex-btn', '-'), 'step', { node: node, by: -1 }));
    box.appendChild(input);
    box.appendChild(acting(L.el(doc, 'button', 'ex-btn', '+'), 'step', { node: node, by: 1 }));
    box.insertBefore(node.__default, box.firstChild);
    input.addEventListener('change', send);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') send();
    });
  }

  function drawNumber(node, row) {
    var L = look();
    var isChanged = row.standard !== undefined && row.standard !== row.value;

    // Quick presses on + are answered one by one. An answer to an earlier press would set the number back, so only the
    // last one counts.
    if (answersDue > 0 && node.__sent !== undefined) return;

    // A number being typed stays while something else is changed.
    if (node.__sent !== row.value) node.__input.value = row.value;

    node.__sent = row.value;
    L.show(node.__default, isChanged);
    L.text(node.__default, tr('Default: {0}', row.standard));
    acting(node.__default, isChanged ? 'set' : null, { row: row, value: row.standard });
  }

  // The box always ends up showing the number the setting will have: a blank box or one with no number in it changes
  // nothing and shows the setting again, and a number past the range shows the end of the range it was held to.
  function sendNumber(node, number) {
    var row = node.__row;

    if (isNaN(number)) {
      node.__input.value = row.value;
      return;
    }

    var held = String(Math.max(row.min, Math.min(row.max, Math.round(number))));

    node.__input.value = held;

    if (held === node.__sent) return;

    // What the plugin answers is what the box shows, also when it keeps the old number.
    node.__sent = held;
    setSetting(row, held);
  }

  function setSetting(row, value) {
    answersDue++;
    post('set|' + row.key + '|' + value);
  }

  // ---------- Small DOM helpers ----------

  function el(doc, tag, className, text) {
    var node = doc.createElement(tag);

    if (className) node.className = className;

    if (text !== undefined) node.textContent = text;

    return node;
  }

  // Hands a panel to Exiled's Toolkit to be drawn at the player's UI size. The mod's buttons on the game's cards and
  // footer are not handed: they keep the game's size, like the game's buttons around them.
  function uiSize(node, options) {
    options = Object.assign({ mod: 'MoreRewards' }, options);
    withToolkit(function (api) { api.size(node, options); });
  }

  // The mod's buttons keep their clicks to themselves, so a click never reaches the card's own handlers.
  function button(doc, className, text, onClick) {
    var node = el(doc, 'button', className, text);

    node.addEventListener('click', function (e) {
      e.stopPropagation();
      onClick();
    });

    return node;
  }

  function setText(parent, className, text) {
    var key = '__slmr_' + className;
    var node = ownChild(parent, key, '.' + className);

    if (text === null) {
      if (node) node.remove();

      parent[key] = null;

      return;
    }

    if (!node) node = parent[key] = parent.appendChild(el(parent.ownerDocument, 'span', className));

    if (node.textContent !== text) node.textContent = text;
  }

  // One of the mod's own nodes straight under parent, kept on parent so later checks do not search for it. Only the
  // mod adds these nodes, and it keeps what it kept up to date when it adds or removes one, so "there is none" is kept
  // too; it is searched again only once the game's page has moved or dropped it.
  function ownChild(parent, key, selector) {
    var node = parent[key];

    if (node === null || (node && node.parentElement === parent)) return node;

    node = parent[key] = parent.querySelector(selector);

    return node;
  }

  function removeAll(parent, selector) {
    var found = parent.querySelectorAll(selector);

    for (var i = 0; i < found.length; i++) found[i].remove();
  }

  function removeChildren(parent) {
    while (parent.firstChild) parent.removeChild(parent.firstChild);
  }

  // ---------- The check ----------

  // The rewards page is a same-origin iframe, so its document can be reached from here; polled because the game
  // creates and drops that iframe whenever it likes. The frame found is kept while it still shows the same page, so a
  // check with the page up searches nothing.
  function check() {
    if (!isStillShown(rewardsFrame, rewardsDoc)) findRewards();

    syncTyping(rewardsDoc);

    if (!rewardsDoc) return;

    var slots = cardSlots(rewardsDoc);

    arrange(rewardsDoc, slots);

    if (setupData) decorate(rewardsDoc, slots);
  }

  // A document kept from inside an iframe still answers after the game removes the iframe or loads another page into
  // it, so it is checked through its frame.
  function isStillShown(frame, doc) {
    if (!frame || !frame.isConnected || (frame.src || '').indexOf(REWARDS_PAGE) < 0) return false;

    try {
      return frame.contentDocument === doc && !!doc.documentElement;
    } catch (e) {
      return false;
    }
  }

  function findRewards() {
    var frames = document.querySelectorAll('iframe');

    rewardsFrame = null;
    rewardsDoc = null;

    for (var i = 0; i < frames.length; i++) {
      if ((frames[i].src || '').indexOf(REWARDS_PAGE) < 0) continue;

      var doc = null;

      try {
        doc = frames[i].contentDocument;
      } catch (e) {}

      if (!doc || !doc.documentElement) {
        if (!hasReportedAccess) notes.push('cannot reach the rewards page document (root ' + location.protocol + ', iframe ' + frames[i].src + ')');

        hasReportedAccess = true;

        continue;
      }

      rewardsFrame = frames[i];
      rewardsDoc = doc;
    }
  }

  // The plugin's check. "needs setup" asks for what to draw while the rewards page is up and the page has not been told.
  function take() {
    if (rewardsDoc && !setupData) notes.push('needs setup');

    var text = notes.join('\n');

    notes = [];

    return text || 'ok';
  }

  setInterval(function () {
    try {
      check();
    } catch (e) {
      var failure = 'check failed: ' + e;

      if (failure !== lastFailure) notes.push(failure);

      lastFailure = failure;
    }
  }, CHECK_MS);

  window.__slmorerewards = { take: take, check: check, layout: layout, setup: setup, off: off, shop: shop, bans: bans, settings: settings, toast: toast, interest: interest, shopList: shopList, lifeLabel: lifeLabel };
})();
