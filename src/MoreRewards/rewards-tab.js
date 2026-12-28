// The Rewards tab in the Mod Manager: what each end-of-day reward costs, how many levels it has, what it gives, the
// pools it shows up in and the text the player reads, saved to MoreRewards.Rewards.json. Runs in Root.html; the plugin
// sends it again whenever the page reloads. Talks to the plugin through
// vuplex.postMessage("slmod|morerewards|rewards|...") and is answered through window.__slmrRewards.
(function () {
  if (window.__slmrRewards) return;
  if (!window.ExiledEditor || window.ExiledEditor.version < 4) return;

  // The shared editor from Exiled's Toolkit. It reads this tab's side from T, filled in below, and the tab's words from
  // T.words. The plugin puts them on the page ahead of this script, and puts them there again whenever it sends the
  // scripts again, so T.words reads them from the page each time. Each level is a talent of its own, and the game adds
  // its numbers to the levels below it. That goes in before make, since make words a few effects as a raise per level
  // for it.
  const T = { levelsAddUp: true, get words() { return window.__slmrRewardsWords; } };
  const {
    FX, FX_BY_ID, GAME_PREFIX, L, Lf, Ln, listOn, say, zhOf, packWords, itemCount, MAX_GIVES, MAX_LEVELS, NO_SCRIPT,
    REWARD_ICONS, TOAST_MS, VARS, adopt, afterRemove,
    autoDesc, autoLevelText, availableOptions, baseText, cat, choose, chooseButton, clampLevel, clone, closeIcons,
    closeOverlays, closePicker, closeToast, defaultAt, descOf, descTarget, discard, display, drawPaged, drawTab, editorParts, SEARCH_ICON, fillIcons, entryOf,
    entryOrGhost, esc, escapeTab, fieldName, fixedFrom, fmt, fromRoot, fx, fxIcon, fxName, givesChanged, h,
    hasLevelDescs, hasNoScript, hideTab, hidesOf, injectStyle, isArr, isAutoOn, isEditable, isNum, isObj,
    levelCount, listIds, markChanged, match, matchesQuery, nameOf, nameOptions, nextStep, normText, num, numText, numsOf,
    onDocDown, onInput, onPickerDouble, onPickerKey, paramRow, pct, pickHtml, picksOf, range, rawCache, rawFx,
    readsHtml, renderPicker, resetOrDelete, round2, roundTrips, saved, scriptOfGive, select, send, setPick, setText,
    showIconGroup, stepper, tag, talentIcons, talentName, textIn, toRaw, unitOf, winEl, writeText, editorCss,
    noMatchHtml, clearSearch, onSearchKey, showSelectedRow, fitHeight, watchHeight,
    renderAfterChange, watchPresses, refreshSaved, keepSelectionInView, addsUp, totalText, totalNoteHtml, plainDesc, gameCardsHtml, RAW_NOTE
  } = window.ExiledEditor.make(T);

  const PREFIX = 'slmod|morerewards|rewards|';
  const GUID = 'com.dev.survivallog.morerewards';
  const TAB_ID = 'rewards';
  // The tab's title in Mod Manager's tab bar, which asks for it in English or Chinese. A translation pack's word wins.
  const titleIn = zh => Object.prototype.hasOwnProperty.call(packWords(), 'Rewards') ? packWords().Rewards : zh ? zhOf('Rewards') : 'Rewards';
  const TITLE = { get en() { return titleIn(false); }, get zh() { return titleIn(true); } };
  const FILE_NAME = 'MoreRewards.Rewards.json';
  const STYLE_ID = 'slmr-rewards-css';
  // New rewards take IDs from here; 39001 to 39003 are the wind rewards, and 39010 to 39099 the extra rewards.
  const FIRST_NEW = 39100;
  const LAST_ID = 39999;
  const MR_PREFIX = 'mr:';

  // ===== Style =====

  // Each line starts with who it is for: N the tab, P the effect picker, B both, I the icon picker, T the toast, D the
  // pool picker. "&" is the element itself; anything else sits inside it.
  const SCOPES = {
    N: ['#slmm .mr'],
    P: ['#slmm .mr-fxp'],
    B: ['#slmm .mr', '#slmm .mr-fxp'],
    I: ['#slmm .mr-icons'],
    T: ['#slmm .mr-toast'],
    D: ['#slmm .mr-pools']
  };

  const CSS = editorCss("mr", [
    'N .pl{padding:4px 10px;border-radius:10px;background:#211b16}',
    'N .pl-row{display:grid;grid-template-columns:minmax(0,1fr) auto 26px;gap:12px;align-items:center;padding:6px 0}',
    'N .pl-row+.pl-row,.pm+.pl-row{border-top:1px solid #ffffff12}',
    'N .pl-id{min-width:0;color:#f4efe6;font-weight:700}',
    'N .pl-id .tg{margin-left:8px}',
    'N .pl-id small{display:block;margin-top:1px;color:var(--td);font-size:12px;font-weight:400}',
    'N .pl-row .x{width:26px;line-height:26px;border-radius:6px;text-align:center;cursor:pointer;color:var(--td)}',
    'N .pl-row .x:hover{color:#ff8a78}',
    'N .pl-add{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0 6px}',
    'N .pl-add:empty{display:none}',
    'N .pk-btn{display:inline-flex;align-items:center;min-height:32px;box-sizing:border-box;padding:4px 14px;border-radius:8px;background:#40372d;color:#ffc933;cursor:pointer;font-weight:700}',
    'N .pk-btn:hover{background:#5a4d3e}',
    'N .pk-btn.is-open{background:#ffc933;color:#201a10}',
    'N .chs{margin:0}',
    'N .ro{color:var(--td);line-height:1.4}',
    'N .dy{display:flex;align-items:center;gap:8px;min-height:38px;box-sizing:border-box;margin-bottom:5px;padding:4px 12px;border-radius:8px;border:1px solid transparent;background:#262d33;color:#f4efe6;cursor:pointer;contain:content}',
    'N .dy:hover{background:#303940}',
    'N .dy.is-sel{background:#51442f;border-color:#ffc933}',
    'N .dy small{margin-left:auto;color:#aeb4b8;font-size:12px}',
    'N .dpl{grid-template-columns:minmax(0,1fr) 60px auto 26px}',
    'N .dpl .pl-id{cursor:pointer}',
    'N .dpl .pl-id:hover{color:#ffc933}',
    'N .mv{display:flex;gap:4px}',
    'N .mv b{width:28px;height:28px;line-height:28px;border-radius:8px;text-align:center;font-size:10px;font-weight:400;user-select:none}',
    'N .mv b[data-a]{background:#40372d;color:#f4efe6;cursor:pointer}',
    'N .mv b[data-a]:hover{background:#5a4d3e}',
    'N .pm{margin:0 0 8px;padding:4px 10px;max-height:280px;overflow-y:auto;border-radius:8px;background:#17130f;contain:content}',
    'N .pm div{display:grid;grid-template-columns:28px minmax(0,1fr) 90px 60px;gap:10px;align-items:center;min-height:32px}',
    'N .pm .is-none{display:block;padding:7px 0;color:var(--td)}',
    'N .pm img{width:28px;height:28px;object-fit:contain}',
    'N .pm span{text-align:right;color:var(--td)}',
    'N .pm span+span{color:#ffc933}',
    'N .drw.is-cut{opacity:.5}',
    'N .drw .nm2{text-align:right}',
    'N .pl-row.drw{grid-template-columns:minmax(0,1fr) auto 90px}',
    'N .drw-n{display:flex;align-items:center;gap:10px;min-width:0;color:#f4efe6}',
    'N .drw-n img{width:34px;height:34px;object-fit:contain;flex:none}',
    'N .nm2{color:var(--td);font-size:12px}',
    'N .tx{grid-template-columns:150px minmax(0,1fr) minmax(0,1fr)}',
    'N .rl{margin:0;padding:10px;border-radius:10px;background:#211b16}',
    'N .rl+.chk{margin-top:12px}',
    'N .chw{grid-column:span 2;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}',
    'N .tx-n{grid-column:span 2;color:var(--td);font-size:12px}',
    'D &{' + VARS + 'position:absolute;z-index:60;width:500px;max-width:calc(100% - 20px);box-sizing:border-box;background:#211b16;border:1px solid #c9a46a;border-radius:12px;overflow:hidden;color:var(--tm);font-size:13px;line-height:1.35}',
    'D ::-webkit-scrollbar{width:6px}',
    'D ::-webkit-scrollbar-thumb{background:#5a4d3e;border-radius:3px}',
    'D .pq{display:flex;align-items:center;height:32px;box-sizing:border-box;margin:10px;padding:0 10px;border:1px solid #ffffff1c;border-radius:8px;background:#0e0b09}',
    'D .pq:focus-within{border-color:#c9a46a}',
    'D .pq input{flex:1;min-width:0;background:none;border:0;outline:none;color:#f4efe6;font:inherit;padding:0;user-select:text}',
    'D .pq input::placeholder{color:#8b8276}',
    'D .po-list{position:relative;max-height:390px;overflow-y:auto;padding:0 6px 6px 10px;contain:content}',
    'D .po-sec{padding:10px 4px 6px;font-size:14px;font-weight:700;color:#f4efe6}',
    'D .po-sec small{display:block;font-weight:400;color:var(--td);font-size:12px}',
    'D .po{margin-bottom:5px;padding:7px 10px;border:1px solid transparent;border-radius:8px;background:#2c251e;cursor:pointer;contain:content}',
    'D .po:hover{background:#3a3128}',
    'D .po.is-at{background:#51442f;border-color:#ffc933}',
    'D .po-h{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 12px}',
    'D .po-h b{color:#f4efe6}',
    'D .po-h span{color:var(--td);font-size:12px}',
    'D .po.is-empty .po-h b{color:var(--td)}',
    'D .po-r{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:12px;color:#d9cfc0;min-width:0}',
    'D .po-r img{width:26px;height:26px;object-fit:contain;flex:none}',
    'D .po-r span{min-width:0}',
    'D .po-none{padding:18px;text-align:center;color:var(--td)}',
    'D .po-ft{padding:7px 14px;font-size:12px;color:var(--td);border-top:1px solid #ffffff1c;background:#14100d}'
  ]);

  // ===== State =====

  const st = {
    data: null,
    file: null,
    game: [],
    byId: {},
    scripts: new Set(),
    templates: {},
    allPools: [],
    builtIn: {},
    extraIds: new Set(),
    entries: [],
    ghosts: {},
    sel: 0,
    lv: 0,
    view: 'file',
    lang: 'en',
    pvLang: 'en',
    dirty: false,
    root: null,
    ctx: null,
    asked: false,
    picker: null,
    pickerEl: null,
    iconsEl: null,
    icons: [],
    iconGroup: REWARD_ICONS,
    toastEl: null,
    toastTimer: 0,
    pending: null,
    textOpen: false,
    problems: [],
    characters: [],
    gameDays: [],
    poolSizes: {},
    cards: 3,
    dayEdits: {},
    day: 0,
    peek: 0,
    drawn: null,
    q: '',
    menu: null,
    menuEl: null
  };

  // ===== Small helpers =====

  // ===== What a reward can give =====

  // ---- The game's effect scripts, with names and units a player can read. ----

  // ---- Game scripts only the game's in-run talents use. ----

  // ---- More Rewards: effects it runs itself, written to the file as "mr:<name>". ----

  // Offered only with Wind Power installed; it multiplies Wind Power's turbines.
  fx({ id: 'mr:wind-power', src: 'mr', mr: 'wind-power', needs: 'windPower', cat: 'home', scripts: [],
    en: 'Better wind turbines', what: 'Wind turbines make more power. Needs Wind Power.',
    params: [pct('FloatValue0', 'More power', [15, 15, 15])],
    line: v => '+' + fmt(v.FloatValue0) + '%',
    desc: 'Wind turbine output increased by {0}%.' });

  fx({ id: 'mr:investor', src: 'mr', mr: 'investor', cat: 'money', scripts: [],
    en: 'Higher interest', what: 'Your survival points earn more interest each day, and the most a day can pay goes up.',
    params: [num('IntValue0', 'More interest', '%', [2, 2, 2]), num('IntValue1', 'Higher limit', 'points', [5, 5, 5])],
    line: v => '+' + fmt(v.IntValue0) + '% / +' + fmt(v.IntValue1),
    desc: 'Interest on survival points +{0}%, and the most it pays a day +{1}.' });
  fx({ id: 'mr:more-cards', src: 'mr', mr: 'more-cards', cat: 'money', scripts: [],
    en: 'More cards to pick from', what: 'The end of the day and each refresh show more cards, up to 20.',
    params: [num('IntValue0', 'More cards', '', [1, 1, 1])],
    line: v => '+' + fmt(v.IntValue0),
    desc: 'The rewards screen shows {0|more card}.' });
  fx({ id: 'mr:more-locks', src: 'mr', mr: 'more-locks', cat: 'money', scripts: [],
    en: 'More locks', what: 'You can lock more cards on the rewards screen. One card is always left unlocked.',
    params: [num('IntValue0', 'More locks', '', [1])],
    line: v => '+' + fmt(v.IntValue0),
    desc: 'Lock {0|more card} on the rewards screen.' });
  // plural() only adds an s, so "refreshes" gets a line of its own.
  fx({ id: 'mr:free-refresh', src: 'mr', mr: 'free-refresh', cat: 'money', scripts: [],
    en: 'Free refreshes', what: 'The first refreshes each day cost nothing.',
    params: [num('IntValue0', 'Free a day', '', [1])],
    line: '{0} free a day',
    desc: (v, zh) => say(zh, v.IntValue0 === 1 ? '{0} free refresh every day.' : '{0} free refreshes every day.', v.IntValue0) });
  fx({ id: 'mr:ban-tokens', src: 'mr', mr: 'ban-tokens', cat: 'money', scripts: [],
    en: 'Free bans', what: 'Ban cards for free, even with the ban button turned off in the settings. Each one is used up.',
    params: [num('IntValue0', 'Free bans', '', [3])],
    line: v => fmt(v.IntValue0),
    desc: '{0|free ban} of cards you never want to see.' });
  fx({ id: 'mr:lottery', src: 'mr', mr: 'lottery', cat: 'money', scripts: [],
    en: 'Lottery', what: 'Pays out a random number of survival points when bought.',
    params: [num('IntValue0', 'Least', 'points', [0], { stack: 'each' }), num('IntValue1', 'Most', 'points', [15], { stack: 'each' })],
    line: v => fmt(v.IntValue0) + '-' + fmt(v.IntValue1),
    desc: 'Win {0} to {1} survival points.' });
  // The items are a list of item IDs (Items) and how many of each (Counts); the tab keeps them as the file has them.
  fx({ id: 'mr:supply-crate', src: 'mr', mr: 'supply-crate', cat: 'items', scripts: [],
    en: 'Supply crate', what: 'Puts a set list of items in your bag when bought. Change the items in MoreRewards.Rewards.json.',
    params: [],
    line: (v, zh) => itemCount(isArr(v.Items) ? v.Items.length : 0, zh),
    desc: 'A crate of supplies.' });

  FX.forEach(f => { FX_BY_ID[f.id] = f; });

  // ---- Params of an effect, and what a number in the file reads as. ----

  const isAvailable = f => f.needs ? !!(st.data && st.data[f.needs]) : !!f.mr || f.scripts.some(s => st.scripts.has(s));

  // Scripts that only do something before the disaster: money, shopping, the loan, the countdown and food in the cupboards.
  // End-of-day rewards come after the disaster, when there is no money, so NEW REWARD leaves them out. A reward in the
  // file that already uses one still shows and saves as it is.
  const BEFORE_DISASTER = ['PreDisaster_AddCountDownTime', 'PreDisaster_AddGold', 'PreDisaster_AddWeight', 'PreDisaster_AddDiscount',
    'PreDisaster_AddRandomItem', 'BigVolume_Discount', 'VehicleTimeReduce', 'LoanMaxBonus', 'AE_FurnitureDiscount'];

  const isBeforeDisaster = f => f.scripts.length > 0 && f.scripts.every(s => BEFORE_DISASTER.indexOf(s) >= 0);

  // ---- Which effect a script and its numbers are. ----

  // ---- The whole catalogue, built once the game's data is in. ----

  function buildCatalogue() {
    Object.keys(rawCache).forEach(k => { delete rawCache[k]; });
    FX.forEach(f => { f.usedBy = []; });
    nameOptions();

    cat.icons = st.icons.length ? st.icons : talentIcons();
    cat.defaultIcon = cat.icons[0] || { icon: '', unityIcon: '' };

    st.game.forEach(t => {
      const first = t.levels[0];

      if (!first || NO_SCRIPT.indexOf(first.script) >= 0 || !st.scripts.has(first.script)) return;

      match(first.script, first.values).usedBy.push(t.id);
    });

    const covered = new Set();

    FX.filter(f => f.pickable && isAvailable(f)).forEach(f => f.scripts.forEach(s => covered.add(s)));
    st.scripts.forEach(s => { if (NO_SCRIPT.indexOf(s) < 0 && !covered.has(s)) rawFx(s); });

    cat.list = FX.filter(f => f.pickable && isAvailable(f)).concat(Object.keys(rawCache).sort().map(k => rawCache[k]).filter(f => !covered.has(f.script)))
      .filter(f => !isBeforeDisaster(f));
  }

  // ===== Gives: one effect of a reward, with its picks and a number per level =====

  // The lowest effect row in the game that runs this script, which the plugin copies for every give.
  function firstTpl(script) {
    return script && isObj(st.templates[script]) ? st.templates[script] : {};
  }

  // Every give starts from the same row, whichever reward and level it is on.
  const tplValues = script => firstTpl(script);

  function makeGive(f, script, tid, levelValues, count) {
    const has = isArr(levelValues) && levelValues.length > 0;
    const v0 = has ? levelValues[0] : null;
    const g = { fx: f, tid, script: '', pick: {}, per: {}, fixed: {}, field: '' };

    picksOf(f).forEach(p => {
      const options = availableOptions(p);

      if (v0 && p.virtual) g.pick[p.key] = p.from(v0, script);
      else if (v0 && p.key in v0) g.pick[p.key] = v0[p.key];
      else g.pick[p.key] = options.some(o => o.v === p.def) || !options.length ? p.def : options[0].v;
    });

    g.script = f.mr ? '' : f.scriptOf ? f.scriptOf(g) : (script || f.scripts[0]);

    if (f.init) f.init(g, tplValues(g.script, tid, 1));

    numsOf(f).forEach(p => {
      g.per[p.key] = range(count).map(i => has ? display(p, levelValues[Math.min(i, levelValues.length - 1)][fieldName(g, p)]) : defaultAt(p, i));
    });
    g.fixed = v0 ? fixedFrom(g, v0) : {};

    return g;
  }

  function writeGive(g, count) {
    const f = g.fx;
    const choice = clone(g.fixed) || {};
    const nums = numsOf(f);
    const out = { effect: f.mr ? MR_PREFIX + f.mr : GAME_PREFIX + g.script };

    hidesOf(f).forEach(p => { choice[p.key] = p.def; });
    picksOf(f).filter(p => !p.virtual).forEach(p => { choice[p.key] = g.pick[p.key]; });

    if (f.zeroOthers) {
      [tplValues(g.script, g.tid, 1), firstTpl(g.script)].forEach(t => Object.keys(t).forEach(k => {
        if (!(k in choice) && isNum(t[k]) && t[k] !== 0 && f.zeroOthers(k, g)) choice[k] = 0;
      }));
    }

    if (Object.keys(choice).length) out.fields = choice;

    if (nums.length) {
      out.levels = range(count).map(i => {
        const level = {};

        nums.forEach(p => {
          const field = fieldName(g, p);

          level[field] = toRaw(p, field, g.per[p.key][i]);
        });

        return level;
      });
    }

    return out;
  }

  // The effect row a give in the file ends up as at level i, the way the plugin builds it.
  function effectValues(give, tid, i) {
    const levels = isArr(give.levels) ? give.levels : [];
    const level = levels.length ? levels[Math.min(i, levels.length - 1)] : {};

    return Object.assign({}, tplValues(scriptOfGive(give), tid, i + 1), isObj(give.fields) ? give.fields : {}, isObj(level) ? level : {});
  }

  function giveFor(fileGive, tid, count) {
    if (!isObj(fileGive) || typeof fileGive.effect !== 'string') return null;

    if (fileGive.effect.indexOf(MR_PREFIX) === 0) return mrGiveFor(fileGive, tid, count);

    if (fileGive.effect.indexOf(GAME_PREFIX) !== 0) return null;

    const script = scriptOfGive(fileGive);

    if (!st.scripts.has(script)) return null;

    const vals = range(count).map(i => effectValues(fileGive, tid, i));

    for (const f of [match(script, vals[0]), rawFx(script)]) {
      const g = makeGive(f, script, tid, vals, count);

      if (roundTrips(g, vals, count)) return g;
    }

    return null;
  }

  function mrGiveFor(fileGive, tid, count) {
    const name = fileGive.effect.slice(MR_PREFIX.length);
    const f = FX.find(x => x.mr === name && isAvailable(x));

    if (!f) return null;

    const vals = range(count).map(i => effectValues(fileGive, tid, i));
    const g = makeGive(f, '', tid, vals, count);

    return roundTrips(g, vals, count) ? g : null;
  }

  // What a game reward gives as it stands. Shown locked when the tab could not write it back the same way.
  function baseGives(e, base, count) {
    const levels = base.levels;
    const script = levels.length ? levels[0].script : '';

    if (NO_SCRIPT.indexOf(script) >= 0) return [];

    const vals = levels.map(l => l.values);
    const g = makeGive(match(script, vals[0]), script, e.id, vals, count);
    const isMixed = levels.some(l => l.script !== script);

    if (!st.scripts.has(script) || isMixed || !roundTrips(g, vals, count)) e.givesLocked = true;

    return [g];
  }

  // ===== Pools: { "pool ID": weight } =====

  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  function poolsFrom(obj) {
    const out = {};

    Object.keys(obj).forEach(k => {
      const id = Number(k);
      const w = obj[k];

      if (Number.isInteger(id) && id > 0 && isNum(w)) out[id] = Math.max(0, Math.round(w));
    });

    return out;
  }

  // The pools a level is in: its own when set, else the game's.
  const poolsOf = l => l.pools ? Object.assign({}, l.gamePools, l.pools) : l.gamePools || {};

  // A level's pools as the file writes them: only the ones that differ from the game's.
  function poolsOut(pools) {
    const out = {};

    Object.keys(pools).forEach(k => { out[String(k)] = pools[k]; });

    return out;
  }

  // ===== Entries: the rewards in the file, as the tab edits them =====

  // A reward made from scratch starts with the game's defaults: any run, every character, from the first day. The game
  // has no last day, any day weight or always offered card, so those start off on every reward.
  const NO_RULES = { isReget: false, endless: 0, chars: [], layers: 0, fromDay: 0, toDay: 0, anyDay: 0, always: false };

  function entryFromRaw(raw, rawIndex) {
    const id = raw.id;
    const game = st.byId[id] || null;
    const copySrc = isNum(raw.copyFrom) ? st.byId[raw.copyFrom] || null : null;
    const fields = isObj(raw.fields) ? raw.fields : {};
    const fresh = !game && isArr(raw.gives) && typeof fields.WebIcon === 'string';
    const kind = game ? 'changed' : st.builtIn[id] ? 'builtIn' : copySrc || fresh ? 'new' : 'unknown';
    const base = fresh ? null : (game || copySrc);
    const rawLevels = isArr(raw.levels) ? raw.levels : null;
    const baseCount = base ? base.levels.length : 0;
    const count = rawLevels ? rawLevels.length : baseCount;
    const e = {
      id, kind, fresh, game, base, copySrc, raw, rawIndex,
      enabled: raw.enabled !== false,
      copyFrom: raw.copyFrom,
      name: normText(raw.name),
      description: normText(raw.description),
      needs: isArr(raw.needs) ? raw.needs.filter(isNum) : null,
      furniture: isArr(raw.furniture) ? raw.furniture.filter(isNum) : null,
      icon: fresh ? fromRoot(fields.WebIcon) : base ? base.icon : cat.defaultIcon.icon,
      unityIcon: typeof fields.Icon === 'string' ? fields.Icon : base ? base.unityIcon : cat.defaultIcon.unityIcon,
      levels: [],
      gives: [],
      givesLocked: false,
      givesTouched: false,
      frozen: false,
      autoText: false,
      autoManual: false,
      touched: false,
      removed: false
    };

    e.gameRules = base ? base.rules : NO_RULES;
    e.rules = {
      isReget: typeof fields.IsReget === 'boolean' ? fields.IsReget : e.gameRules.isReget,
      endless: isNum(fields.EndlessMode) ? fields.EndlessMode : e.gameRules.endless,
      chars: isArr(fields.PlayerSelectId) ? fields.PlayerSelectId.filter(isNum) : e.gameRules.chars.slice(),
      layers: isNum(raw.layers) ? raw.layers : base ? e.gameRules.layers : 1,
      fromDay: isNum(raw.fromDay) ? raw.fromDay : e.gameRules.fromDay,
      toDay: isNum(raw.toDay) ? raw.toDay : 0,
      anyDay: isNum(raw.anyDay) ? raw.anyDay : 0,
      always: raw.alwaysOffered === true
    };

    e.levels = range(count).map(i => {
      const rl = rawLevels && isObj(rawLevels[i]) ? rawLevels[i] : {};
      const bl = baseCount ? base.levels[Math.min(i, baseCount - 1)] : null;

      const ownPools = isObj(rl.pools) ? rl.pools : isObj(raw.pools) ? raw.pools : null;

      return {
        cost: isNum(rl.cost) ? rl.cost : isNum(raw.cost) ? raw.cost : bl ? bl.cost : 0,
        gameCost: bl && i < baseCount ? bl.cost : null,
        name: normText(rl.name),
        gameName: bl && i < baseCount && game ? bl.name : null,
        desc: normText(rl.description),
        gameDesc: bl ? bl.desc : null,
        pools: ownPools ? poolsFrom(ownPools) : null,
        gamePools: bl && i < baseCount && game ? bl.pools : {},
        isNew: !game || i >= baseCount,
        raw: rawLevels ? rl : null
      };
    });

    const hasExtras = ['effects', 'buffs', 'give'].some(k => k in raw) || e.levels.some(l => l.raw && isObj(l.raw.fields) && Object.keys(l.raw.fields).length > 0);

    if (kind === 'unknown' || count === 0 || count > MAX_LEVELS || hasExtras) e.frozen = true;

    if (!e.frozen) {
      if (isArr(raw.gives)) e.gives = raw.gives.map(gv => giveFor(gv, id, count));
      else if (base) e.gives = baseGives(e, base, count);
    }

    if (e.gives.some(g => !g)) {
      e.frozen = true;
      e.gives = [];
    }

    // Text the editor wrote before the cards named their totals still counts as the editor's, so it gets the totals.
    const wroteIt = (l, i, write) => l.desc.en === write(e, i, false) && l.desc.zh === write(e, i, true);

    e.autoText = e.gives.length > 0 && e.levels.every((l, i) => !!l.desc && (wroteIt(l, i, autoDesc) || wroteIt(l, i, plainDesc)));

    return e;
  }

  const canEditGives = e => isEditable(e) && !e.givesLocked;

  // ===== The text the player reads =====

  // The short line of numbers under the name: what each level gives, as the tab works it out.
  function levelLineOf(e, lang) {
    return e.gives.length ? autoLevelText(e, lang === 'zh') : '';
  }

  // A level's name: its own, else the game's, else the reward's name with the level's number, as the plugin writes it.
  function levelNameOf(e, i, lang) {
    const l = e.levels[i];
    const own = l ? textIn(l.name, lang) : '';

    return own || defaultLevelName(e, i, lang);
  }

  function defaultLevelName(e, i, lang) {
    const l = e.levels[i];
    const game = l && !e.name ? textIn(l.gameName, lang) : '';

    if (game) return game;

    const name = nameOf(e, lang);

    return e.levels.length === 1 ? name : lang === 'zh' ? name + ' Lv' + (i + 1) : name + ' ' + ROMAN[i];
  }

  // ===== Building and changing the list =====

  // The file's days as the tab edits them: day to [{ pool, amount }], in the order the game draws them.
  function daysFromFile(file) {
    const out = {};

    (file && isArr(file.days) ? file.days : []).forEach(x => {
      if (isObj(x) && isNum(x.day) && isArr(x.pools)) out[x.day] = x.pools.filter(p => isObj(p) && isNum(p.pool) && isNum(p.amount)).map(p => ({ pool: p.pool, amount: p.amount }));
    });

    return out;
  }

  function buildEntries(keepId) {
    const rewards = st.file && isArr(st.file.rewards) ? st.file.rewards : [];

    st.entries = [];
    st.ghosts = {};
    st.dayEdits = daysFromFile(st.file);
    st.drawn = null;
    rewards.forEach((raw, i) => {
      if (isObj(raw) && isNum(raw.id)) st.entries.push(entryFromRaw(raw, i));
    });
    st.dirty = false;

    st.sel = keepId && entryOrGhost(keepId) ? keepId : 0;

    if (st.view !== 'days') keepSelectionInView();

    st.lv = Math.min(st.lv, Math.max(0, levelCount(st.sel) - 1));
  }

  // A reward the file does not name yet: one of the game's, or one the mod adds itself (the wind rewards).
  function ghostOf(id) {
    if (!st.byId[id] && !st.builtIn[id]) return null;

    if (!st.ghosts[id]) st.ghosts[id] = entryFromRaw(st.byId[id] ? { id, enabled: true } : clone(st.builtIn[id]), -1);

    return st.ghosts[id];
  }

  // Level n of a reward is its ID + n - 1, so a new reward needs room for ten levels.
  function usedIds() {
    const used = new Set();

    st.game.forEach(t => t.levels.forEach(l => used.add(l.id)));
    Object.keys(st.builtIn).forEach(id => range(isArr(st.builtIn[id].levels) ? st.builtIn[id].levels.length : 1).forEach(i => used.add(Number(id) + i)));
    st.entries.filter(e => !e.removed).forEach(e => range(e.levels.length).forEach(i => used.add(e.id + i)));

    return used;
  }

  function nextFreeId() {
    const used = usedIds();

    for (let id = FIRST_NEW; id + MAX_LEVELS - 1 <= LAST_ID; id++) {
      if (range(MAX_LEVELS).every(i => !used.has(id + i))) return id;
    }

    return 0;
  }

  // A new reward starts from a game reward the game offers, which gives it its look and needs.
  function freshCopyFrom() {
    const t = st.game.find(x => x.available === 1) || st.game[0];

    return t ? t.id : 0;
  }

  const levelPools = (src, i) => src && src.levels.length ? clone(src.levels[Math.min(i, src.levels.length - 1)].pools) : {};

  function copyInto(srcId) {
    const src = st.byId[srcId];
    const id = nextFreeId();

    if (!src || !id) return null;

    const e = entryFromRaw({
      id, enabled: true, copyFrom: srcId, name: { en: say(false, '{0} (copy)', src.name.en), zh: say(true, '{0} (copy)', src.name.zh) },
      levels: src.levels.map((l, i) => ({ cost: l.cost, pools: levelPools(src, i) }))
    }, -1);

    st.entries.push(e);
    markChanged(e);

    return e;
  }

  function newReward() {
    const id = nextFreeId();

    if (!id) return null;

    const icon = cat.defaultIcon;
    const copyFrom = freshCopyFrom();
    const src = st.byId[copyFrom];
    const e = entryFromRaw({
      id, enabled: true, copyFrom, name: { en: 'New reward', zh: zhOf('New reward') },
      fields: { WebIcon: '../../' + icon.icon, Icon: icon.unityIcon },
      levels: [5, 10, 15].map((cost, i) => ({ cost, pools: levelPools(src, i) })), gives: []
    }, -1);

    e.autoText = true;
    st.entries.push(e);
    markChanged(e);

    return e;
  }

  // ---- Levels ----

  function addLevel(e) {
    const gameLevel = e.game && e.levels.length < e.game.levels.length ? e.game.levels[e.levels.length] : null;

    if (gameLevel) {
      putBackGameLevel(e, gameLevel);

      return;
    }

    const costs = e.levels.map(l => l.cost);
    const last = e.levels[e.levels.length - 1];

    e.levels.push({
      cost: Math.max(0, Math.round(nextStep(costs))), gameCost: null, name: null, gameName: null,
      desc: last && last.desc ? clone(last.desc) : null, gameDesc: last ? last.gameDesc : null,
      pools: last ? clone(poolsOf(last)) : {}, gamePools: {}, isNew: true, raw: null
    });
    e.gives.forEach(g => numsOf(g.fx).forEach(p => {
      const per = g.per[p.key];

      per.push(Math.max(p.min, round2(nextStep(per))));
    }));

    if (canEditGives(e)) e.givesTouched = true;

    markChanged(e);
  }

  // A game level the player removed comes back as the game has it, and keeps the game's effect while the effects are untouched.
  function putBackGameLevel(e, gameLevel) {
    e.levels.push({
      cost: gameLevel.cost, gameCost: gameLevel.cost, name: null, gameName: gameLevel.name,
      desc: null, gameDesc: gameLevel.desc, pools: null, gamePools: gameLevel.pools, isNew: false, raw: null
    });

    if (e.givesTouched) e.gives.forEach(g => numsOf(g.fx).forEach(p => g.per[p.key].push(g.per[p.key][g.per[p.key].length - 1])));
    else e.gives = baseGives(e, e.base, e.levels.length);

    markChanged(e);
  }

  // Removing a game level switches it off in the game, along with any game level above it.
  function removeLevel(e) {
    if (e.levels.length < 2) return;

    const removed = e.levels.pop();

    e.gives.forEach(g => numsOf(g.fx).forEach(p => { g.per[p.key].pop(); }));

    if (removed.isNew && canEditGives(e)) e.givesTouched = true;

    markChanged(e);
  }

  // ---- Gives ----

  // ---- The day table: which pools each day draws from, and how many from each ----

  const gameDay = day => st.gameDays.find(x => x.day === day) || null;
  const dayPools = day => st.dayEdits[day] || (gameDay(day) ? gameDay(day).pools : []);
  const dayName = day => Lf('Day {0}', day);

  // A day that matches the game's again is dropped from the file.
  function setDayPools(day, pools) {
    const game = gameDay(day);
    const isSame = !!game && game.pools.length === pools.length && game.pools.every((p, i) => p.pool === pools[i].pool && p.amount === pools[i].amount);

    if (isSame) delete st.dayEdits[day];
    else st.dayEdits[day] = pools;

    st.dirty = true;
    st.drawn = null;
  }

  function setDayAmount(day, pool, amount) {
    if (!isFinite(amount)) return;

    setDayPools(day, dayPools(day).map(p => p.pool === pool ? { pool, amount: Math.max(0, Math.round(amount)) } : p));
  }

  function stepDay(key, dir) {
    const pool = Number(key.slice(2));
    const p = dayPools(st.day).find(x => x.pool === pool);

    if (p) setDayAmount(st.day, pool, p.amount + dir);

    render();
  }

  function moveDayPool(day, pool, dir) {
    const pools = dayPools(day).slice();
    const i = pools.findIndex(p => p.pool === pool);
    const j = i + dir;

    if (i < 0 || j < 0 || j >= pools.length) return;

    pools.splice(j, 0, pools.splice(i, 1)[0]);
    setDayPools(day, pools);
  }

  // The reward as the game would have it with this tab's changes, unsaved ones too, or null when it is not in the game.
  function liveReward(id) {
    const own = entryOf(id);

    if (own && own.enabled) return own;

    if (st.byId[id]) return st.byId[id].available === 0 ? null : ghostOf(id);

    return own ? null : ghostOf(id);
  }

  // A level by the name the player sees on its card.
  const levelLabel = (look, i) => levelNameOf(look, i, st.lang);

  // The pool a day draws most from: the one with the most rewards that it draws at least one from, the first on a tie.
  // The plugin picks it the same way (MainPools.cs).
  function mainPoolOf(pools) {
    let best = 0;
    let bestSize = -1;

    pools.forEach(p => {
      const size = st.poolSizes[p.pool] || 0;

      if (p.amount > 0 && size > bestSize) {
        best = p.pool;
        bestSize = size;
      }
    });

    return best;
  }

  // Each day's biggest pool, each pool once, with the day changes in this tab.
  function mainPools() {
    const pools = [];

    st.gameDays.forEach(x => {
      const pool = mainPoolOf(dayPools(x.day));

      if (pool && pools.indexOf(pool) < 0) pools.push(pool);
    });

    return pools;
  }

  // A level's pools once "any day" is in: each day's biggest pool at the any day weight, except a pool the level
  // names itself, which keeps its own weight.
  function livePools(look, l, main) {
    const pools = poolsOf(l);
    const weight = look.rules ? look.rules.anyDay : 0;

    if (!(weight > 0)) return pools;

    const out = Object.assign({}, pools);

    main.forEach(pool => {
      if (!(l.pools && pool in l.pools)) out[pool] = weight;
    });

    return out;
  }

  // Every pool's reward levels with their weights, in one pass over the rewards.
  function poolIndex() {
    const index = {};
    const main = mainPools();

    allIds().forEach(id => {
      const look = liveReward(id);

      if (!look) return;

      look.levels.forEach((l, i) => {
        const pools = livePools(look, l, main);

        Object.keys(pools).forEach(pool => {
          if (pools[pool] > 0) (index[pool] = index[pool] || []).push({ id: id + i, name: levelLabel(look, i), icon: look.icon, weight: pools[pool], rules: look.rules });
        });
      });
    });

    return index;
  }

  // One redraw asks for this several times, so it works it out once.
  let isDrawing = false;
  let drawnIndex = null;

  function indexNow() {
    if (!isDrawing) return poolIndex();

    return drawnIndex || (drawnIndex = poolIndex());
  }

  const byWeight = (a, b) => b.weight - a.weight || a.id - b.id;

  const poolMembers = (pool, index) => ((index || indexNow())[pool] || []).slice().sort(byWeight);

  // The days whose draw uses a pool, as runs of days in a row: [[1, 4], [7, 7]].
  function poolDayRuns(pool) {
    const runs = [];

    st.gameDays.forEach((x, k) => {
      if (!dayPools(x.day).some(p => p.pool === pool)) return;

      const run = runs[runs.length - 1];

      if (run && run.k === k - 1) {
        run.to = x.day;
        run.k = k;
        run.days++;
      } else runs.push({ from: x.day, to: x.day, k, days: 1 });
    });

    return runs;
  }

  // "Days 1-4, 7". The game keeps using the last day after it, so a run that reaches it reads "12+". A long list is cut
  // to its first few runs and a count.
  function daysText(runs) {
    const first = st.gameDays.length ? st.gameDays[0].day : 0;
    const last = st.gameDays.length ? st.gameDays[st.gameDays.length - 1].day : -1;
    const runText = r => r.to === last ? r.from + '+' : r.from === r.to ? String(r.from) : r.from + '-' + r.to;

    if (runs.length === 1 && runs[0].from === first && runs[0].to === last) return L('Every day');

    if (runs.length > 4) {
      const total = runs.reduce((n, r) => n + r.days, 0);
      const from = runs[0].from;
      const to = runs[runs.length - 1].to;

      // More than 4 runs, so never 1 day.
      return Lf('{0} days in {1}-{2}', total, from, to);
    }

    const isOneDay = runs.length === 1 && runs[0].from === runs[0].to && runs[0].to !== last;

    return isOneDay ? Lf('Day {0}', runText(runs[0])) : Lf('Days {0}', listOn(runs.map(runText)));
  }

  const rewardCount = n => Ln('{0} reward', '{0} rewards', n);

  // Whether a reward can come up on a day by its first and last day.
  const isInDays = (r, day) => !r || ((r.fromDay <= 0 || day >= r.fromDay) && (r.toDay <= 0 || day <= r.toDay));

  // One pick by weight from the members not taken yet; null when none is left.
  function drawOne(members, taken) {
    const left = members.filter(m => !taken.has(m.id));

    if (!left.length) return null;

    const total = left.reduce((sum, m) => sum + m.weight, 0);
    let roll = Math.floor(Math.random() * total) + 1;

    return left.find(m => (roll -= m.weight) <= 0) || left[left.length - 1];
  }

  // The first level of each always offered reward that can come up on the day, in file order. One card is always
  // left for the draw.
  function alwaysCards(day) {
    return st.entries.filter(e => e.enabled && !e.removed && e.rules.always && isInDays(e.rules, day)).slice(0, Math.max(0, st.cards - 1))
      .map(e => ({ id: e.id, pool: 0, name: levelLabel(e, 0), icon: e.icon, isShown: true }));
  }

  // One end-of-day draw done the way the game and More Rewards do it. The game goes down the pools in order, draws each
  // one's amount by weight, never the same reward twice, and keeps the first 3. More Rewards puts the always offered
  // rewards first, then the game's picks, then draws the rest from the day's pools by their amounts until there are as
  // many cards as the tab was told (OptionCount). It knows the first and last days, but not what the player owns,
  // their character or their needs, so the game may skip some of these.
  function testDraw(day) {
    const index = poolIndex();
    const members = pool => poolMembers(pool, index).filter(m => isInDays(m.rules, day));
    const pools = dayPools(day);
    const taken = new Set();
    const gamePicks = [];

    pools.forEach(p => {
      for (let n = 0; n < p.amount; n++) {
        const pick = drawOne(members(p.pool), taken);

        if (!pick) break;

        taken.add(pick.id);
        gamePicks.push({ id: pick.id, pool: p.pool, name: pick.name, icon: pick.icon });
      }
    });

    const shown = alwaysCards(day);
    const held = new Set(shown.map(c => c.id));
    const kept = gamePicks.slice(0, 3).filter(c => !held.has(c.id)).slice(0, st.cards - shown.length);

    kept.forEach(c => { shown.push(Object.assign({}, c, { isShown: true })); held.add(c.id); });
    topUp(shown, held, pools, members);

    return shown.concat(gamePicks.filter(c => !held.has(c.id)).map(c => Object.assign({}, c, { isShown: false })));
  }

  // More Rewards' extra cards: each pool once per reward it draws, round and round, so a pool that draws 2 gives
  // twice as many extras as a pool that draws 1. A pool with nothing left drops out (OfferFill.cs).
  function topUp(shown, held, pools, members) {
    const turns = [];
    const dry = new Set();

    pools.forEach(p => { for (let n = 0; n < p.amount; n++) turns.push(p.pool); });

    const poolCount = new Set(turns).size;

    for (let turn = 0; shown.length < st.cards && dry.size < poolCount; turn++) {
      const pool = turns[turn % turns.length];

      if (dry.has(pool)) continue;

      const pick = drawOne(members(pool), held);

      if (!pick) {
        dry.add(pool);

        continue;
      }

      held.add(pick.id);
      shown.push({ id: pick.id, pool, name: pick.name, icon: pick.icon, isShown: true });
    }
  }

  // The days of the draw, with a note after the last one.
  function daysView() {
    const days = st.gameDays;
    const lastNote = '<div class="nnote">' + (days.length ? L('After the last day, the game keeps using the last one.') : L('The game sent no day table.')) + '</div>';

    return {
      key: 'days',
      head: L('Days') + '<small>' + days.length + '</small>',
      count: days.length + 1,
      rowAt: i => i < days.length ? dayRowHtml(days[i].day) : lastNote,
      at: days.findIndex(x => x.day === st.day)
    };
  }

  function dayRowHtml(day) {
    const total = dayPools(day).reduce((sum, p) => sum + p.amount, 0);

    return '<div class="dy' + (day === st.day ? ' is-sel' : '') + '" data-a="day" data-v="' + day + '"><span>' + dayName(day) + '</span>' +
      (st.dayEdits[day] ? tag('is-chg', 'Changed') : '') + '<small>' + Ln('{0} reward', '{0} rewards', total) + '</small></div>';
  }

  function dayParts() {
    if (!gameDay(st.day)) return [];

    return [
      { key: 'day', html: dayPoolsHtml(st.day) },
      { key: 'draw', html: drawHtml() }
    ];
  }

  const dayHtml = day => dayPoolsHtml(day) + drawHtml();

  const drawHtml = () => '<div class="sec-h">' + L('Test draw') + '</div>' +
    '<div class="nnote">' + L('Uses the pools and weights in this tab, unsaved changes too, and the first and last days. It does not know what you own, your character or your needs, so the game may skip some of these.') + '</div>' +
    '<div class="pl-add"><span class="gbtn" data-a="draw">' + L('Draw') + '</span></div>' + drawnHtml();

  function dayPoolsHtml(day) {
    const pools = dayPools(day);
    const index = indexNow();
    const main = mainPoolOf(pools);
    const free = st.allPools.filter(id => !pools.some(p => p.pool === id));
    const rows = pools.map((p, i) => {
      const count = poolMembers(p.pool, index).length;
      const runs = poolDayRuns(p.pool);
      const biggest = p.pool === main ? tag('src-game', 'Biggest') : '';
      const countText = count ? rewardCount(count) : L('empty');
      const up = i > 0 ? '<b data-a="dpup" data-v="' + p.pool + '" title="' + L('Draw earlier') + '">&#9650;</b>' : '<b></b>';
      const down = i < pools.length - 1 ? '<b data-a="dpdn" data-v="' + p.pool + '" title="' + L('Draw later') + '">&#9660;</b>' : '';

      return '<div class="pl-row dpl"><span class="pl-id" data-a="peek" data-v="' + p.pool + '">' + (st.peek === p.pool ? '&#9660; ' : '&#9654; ') +
        Lf('Pool {0}', p.pool) + biggest + '<small>' + (runs.length ? Lf('{0}, {1}', countText, daysText(runs)) : countText) + '</small></span>' +
        '<span class="mv">' + up + down + '</span>' +
        stepper('d:' + p.pool, p.amount, L('drawn'), false) +
        '<span class="x" data-a="rmdpool" data-v="' + p.pool + '" title="' + L('Remove') + '">&#x2715;</span></div>' +
        (st.peek === p.pool ? membersHtml(p.pool) : '');
    }).join('');
    const add = free.length ? poolButton('day', L('Add a pool')) : '';
    const reset = st.dayEdits[day] ? '<span class="gbtn dim" data-a="dayreset">' + L('Back to the game\'s') + '</span>' : '';
    const none = pools.length ? '' : '<div class="nnote">' + L('No pools, so this day offers nothing.') + '</div>';

    return '<div class="sec-h">' + esc(dayName(day)) + '</div>' +
      '<div class="pl">' + rows + none + '<div class="pl-add">' + add + reset + '</div></div>' +
      '<div class="nnote">' + drawNote() + '</div>';
  }

  // How a day's cards are drawn, with the number of cards OptionCount gives.
  function drawNote() {
    const game = L('At the end of this day the game goes down this list in order and draws that many rewards from each pool, never the same one twice. It keeps the first 3, so a pool lower down only comes up when the ones above come up short.');
    const more = st.cards > 3 ? ' ' + Lf('You get {0} cards a day (OptionCount), so More Rewards draws the other {1} from these pools. A pool that draws 2 gives twice as many of them as a pool that draws 1. More cards means every reward comes up more often.', st.cards, st.cards - 3) : '';
    const always = st.entries.some(e => e.enabled && !e.removed && e.rules.always) ? ' ' + L('Always offered rewards take the first cards.') : '';

    return game + more + always + ' ' + L('Click a pool to see what is in it.');
  }

  function membersHtml(pool) {
    const members = poolMembers(pool);
    const total = members.reduce((sum, m) => sum + m.weight, 0);

    if (!members.length) return '<div class="pm"><div class="is-none">' + L('Nothing is in this pool.') + '</div></div>';

    return '<div class="pm">' + members.map(m => '<div><img src="' + esc(m.icon) + '" loading="lazy" alt="">' + esc(m.name) + '<span>' + Lf('weight {0}', m.weight) + '</span><span>' +
      Math.round(m.weight * 1000 / total) / 10 + '%</span></div>').join('') + '</div>';
  }

  function drawnHtml() {
    if (!st.drawn) return '';

    if (!st.drawn.length) return '<div class="nnote">' + L('Nothing came up: these pools are empty.') + '</div>';

    return '<div class="pl">' + st.drawn.map(p => '<div class="pl-row drw' + (p.isShown ? '' : ' is-cut') + '"><span class="drw-n"><img src="' + esc(p.icon) + '" alt=""><span>' + esc(p.name) + '</span></span>' +
      '<span class="nm2">' + (p.pool ? Lf('Pool {0}', p.pool) : L('Always offered')) + '</span><span class="nm2">' + (p.isShown ? '' : L('not shown')) + '</span></div>').join('') + '</div>';
  }

  // ===== Saving =====

  const writesGives = e => canEditGives(e) && (e.givesTouched || e.fresh) && e.gives.length > 0;

  function writesLevels(e) {
    const base = e.base;

    if (e.fresh || isAutoOn(e) || writesGives(e) || isArr(e.raw.levels)) return true;

    if (!base || base.levels.length !== e.levels.length) return true;

    return e.levels.some(l => l.desc || l.name || l.pools || l.cost !== l.gameCost);
  }

  function outLevels(e, auto) {
    const writeGivesNow = writesGives(e);

    return e.levels.map((l, i) => {
      const out = l.raw ? clone(l.raw) : {};
      const hadCost = l.raw && 'cost' in l.raw;

      if (l.isNew || hadCost || l.cost !== l.gameCost) out.cost = l.cost;
      else delete out.cost;

      const desc = auto ? { en: autoDesc(e, i, false), zh: autoDesc(e, i, true) } : l.desc ? writeText(l.desc, l.gameDesc) : undefined;
      const name = l.name ? writeText(l.name, l.gameName) : undefined;
      const pools = l.pools ? poolsOut(l.pools) : null;

      if (desc) out.description = desc;
      else delete out.description;

      if (name) out.name = name;
      else delete out.name;

      if (pools && Object.keys(pools).length) out.pools = pools;
      else delete out.pools;

      return out;
    });
  }

  function outEntry(e) {
    if (e.frozen) return Object.assign(clone(e.raw), { enabled: e.enabled });

    const auto = isAutoOn(e);
    const out = { id: e.id, enabled: e.enabled };
    const managed = ['id', 'enabled', 'copyFrom', 'name', 'description', 'cost', 'pools', 'needs', 'furniture', 'levels', 'gives', 'fields', 'fromDay', 'toDay', 'anyDay', 'alwaysOffered', 'layers'];
    const name = writeText(e.name, baseText(e, 'name'));
    const description = auto ? undefined : writeText(e.description, null);

    if (isNum(e.copyFrom)) out.copyFrom = e.copyFrom;

    if (e.name || e.fresh || e.kind === 'new') out.name = name;

    if (description) out.description = description;

    if (e.needs) out.needs = e.needs.slice();

    if (e.furniture) out.furniture = e.furniture.slice();

    const fields = rulesFields(e);

    if (e.fresh) Object.assign(fields, { Icon: e.unityIcon, WebIcon: '../../' + e.icon });

    if (Object.keys(fields).length) out.fields = fields;

    if (e.rules.fromDay !== e.gameRules.fromDay) out.fromDay = e.rules.fromDay;

    if (e.rules.toDay > 0) out.toDay = e.rules.toDay;

    if (e.rules.anyDay > 0) out.anyDay = e.rules.anyDay;

    if (e.rules.always) out.alwaysOffered = true;

    if (e.rules.layers !== e.gameRules.layers) out.layers = e.rules.layers;

    if (writesLevels(e)) out.levels = outLevels(e, auto);

    if (writesGives(e)) out.gives = e.gives.map(g => writeGive(g, e.levels.length));
    else if (isArr(e.raw.gives) && !e.givesTouched) out.gives = clone(e.raw.gives);

    Object.keys(e.raw).forEach(k => {
      if (managed.indexOf(k) < 0) out[k] = clone(e.raw[k]);
    });

    return out;
  }

  const sortedIds = ids => ids.slice().sort((a, b) => a - b).join();

  // The file's own fields, with each rule written only while it differs from the game's.
  function rulesFields(e) {
    const fields = isObj(e.raw.fields) ? clone(e.raw.fields) : {};
    const r = e.rules;
    const g = e.gameRules;
    const put = (key, value, isSame) => {
      if (isSame) delete fields[key];
      else fields[key] = value;
    };

    put('IsReget', r.isReget, r.isReget === g.isReget);
    put('EndlessMode', r.endless, r.endless === g.endless);
    put('PlayerSelectId', r.chars.slice(), sortedIds(r.chars) === sortedIds(g.chars));

    return fields;
  }

  // Changed days in day order; an entry the tab could not read is kept as it was.
  function daysOut() {
    const days = Object.keys(st.dayEdits).map(Number).sort((a, b) => a - b).map(day => ({
      day,
      pools: st.dayEdits[day].map(p => ({ pool: p.pool, amount: p.amount }))
    }));
    const unread = isArr(st.file.days) ? st.file.days.filter(x => !(isObj(x) && isNum(x.day) && isArr(x.pools))).map(clone) : [];

    return days.concat(unread);
  }

  function toFile() {
    const file = clone(st.file);
    const rewards = isArr(st.file.rewards) ? st.file.rewards : [];
    const out = [];

    rewards.forEach((raw, i) => {
      const e = st.entries.find(x => x.rawIndex === i);

      if (!e) out.push(clone(raw));
      else if (e.removed) return;
      else if (e.touched) out.push(outEntry(e));
      else out.push(Object.assign(clone(raw), { enabled: e.enabled }));
    });
    st.entries.filter(e => e.rawIndex < 0 && !e.removed).forEach(e => out.push(outEntry(e)));
    file.rewards = out;

    const days = daysOut();

    if (days.length) file.days = days;
    else delete file.days;

    return file;
  }

  // Why the tab will not save right now, or '' when it can.
  function saveBlocker() {
    if (!st.file) return L('The rewards file could not be read, so this tab will not save over it.');

    const empty = st.entries.find(e => !e.removed && e.fresh && !e.gives.length);

    if (empty) return Lf('Choose what it gives first: {0}', nameOf(empty, st.lang));

    const unpooled = st.entries.find(e => !e.removed && e.enabled && e.kind === 'new' && e.levels.some(l => !Object.keys(poolsOf(l)).length));

    if (unpooled) return Lf('Put every level in a pool first, or it is never offered: {0}', nameOf(unpooled, st.lang));

    return '';
  }

  function save() {
    const blocker = saveBlocker();

    if (blocker) {
      toast(esc(blocker));

      return;
    }

    st.pending = toFile();
    send('save|' + JSON.stringify(st.pending));
  }

  // ===== Drawing the tab =====

  const isOwn = e => e.kind === 'new';

  function render() {
    if (!st.root) return;

    isDrawing = true;

    try {
      drawTab(tabView());
    } finally {
      isDrawing = false;
      drawnIndex = null;
    }

    footer();
  }

  // What the shared editor draws: the head, the list on the left and the open reward or day on the right.
  function tabView() {
    if (!st.data) return { top: topHtml(), wait: L('Reading the rewards...') };

    const isDays = st.view === 'days';
    const open = isDays ? null : entryOrGhost(st.sel);

    return {
      top: topHtml(),
      notes: bannersHtml(),
      hasSearch: !isDays,
      chips: chipsHtml(),
      list: isDays ? daysView() : listView(),
      ed: isDays ? dayParts() : open ? editorParts(open) : [],
      edKey: isDays ? 'd' + st.day : 'r' + st.sel
    };
  }

  function topHtml() {
    return '<div class="mr-head"><div class="mr-title">' + L('End-of-day rewards') + '</div>' +
      '<div class="mr-sub">' + L('What each reward costs, its levels, what it gives and the pools it comes from. Saving applies at once.') + '</div></div>' +
      '<span class="new-btn" data-a="new">+ ' + L('New reward') + '</span>' +
      '<span class="key-btn" data-a="discard">' + L('Discard') + '</span>' +
      '<span class="key-btn' + (st.dirty ? ' is-due' : '') + '" data-a="save">' + L('Save') + '</span>';
  }

  function chipsHtml() {
    const chip = (v, en, count) => '<span data-a="view" data-v="' + v + '"' + (st.view === v ? ' class="is-on"' : '') + '>' + Lf(en, '<b>' + count + '</b>') + '</span>';

    return chip('file', 'Changed {0}', st.entries.filter(e => !e.removed).length) +
      chip('all', 'All rewards {0}', allIds().length) +
      chip('days', 'Day draw {0}', st.gameDays.length);
  }

  function bannersHtml() {
    let html = '';

    if (st.problems.length) html += '<div class="mr-probs">' + st.problems.map(esc).join('<br>') + '</div>';

    if (st.data && !st.file) {
      html += '<div class="mr-bad">' + L('The rewards file could not be read, so this tab will not save over it. Fix or delete MoreRewards.Rewards.json, then restart the game.') + '</div>';
    }

    return html;
  }

  // ---- The list ----

  function allIds() {
    const ids = st.game.map(t => t.id).concat(Object.keys(st.builtIn).map(Number));

    const known = new Set(ids);

    st.entries.forEach(e => {
      if (!e.removed && !known.has(e.id)) ids.push(e.id);
    });

    return ids;
  }

  function listView() {
    const ids = listIds();

    return {
      key: st.view + '\n' + st.q,
      head: (st.view === 'all' ? L('All rewards') : L('Changed')) + '<small>' + ids.length + '</small>',
      count: ids.length || 1,
      rowAt: i => ids.length ? rowHtml(ids[i]) : emptyHtml(),
      at: ids.indexOf(st.sel)
    };
  }

  function emptyHtml() {
    if (st.q.trim()) return noMatchHtml();

    return '<div class="nomatch">' + L('You have not changed any rewards yet.') +
      '<br><span class="gbtn dim" data-a="view" data-v="all">' + L('Show all rewards') + '</span></div>';
  }

  function rowTag(e, id) {
    if (!e) return st.builtIn[id] ? tag('src-mr', 'More Rewards') : '';

    if (isOwn(e)) return tag('new', 'New');

    return tag('is-chg', 'Changed');
  }

  function rowHtml(id) {
    const e = entryOf(id);
    const t = st.byId[id];
    const look = e || ghostOf(id);
    const name = look ? nameOf(look, st.lang) : '#' + id;
    const icon = look ? look.icon : '';
    const count = look ? look.levels.length : 0;
    const desc = look && count ? descOf(look, 0, st.lang) : '';
    const cls = ['ab'];

    if (id === st.sel) cls.push('is-sel');

    if (!e && t && t.available === 0) cls.push('is-out');

    if (e && !e.enabled) cls.push('is-off');

    const toggle = e ? '<label class="setting-toggle" title="' + esc(e.kind === 'changed' ? L('Switch your changes on or off') : L('Switch this reward on or off')) + '">' +
      '<input type="checkbox" data-a="tog" data-v="' + id + '"' + (e.enabled ? ' checked' : '') + '><span class="track"></span><span class="knob"></span></label>' : '<span></span>';

    return '<div class="' + cls.join(' ') + '" data-a="sel" data-v="' + id + '">' +
      '<img src="' + esc(icon) + '" alt="">' +
      '<div><div class="nm">' + esc(name) + '</div>' + (desc ? '<div class="ds">' + esc(desc) + '</div>' : '') + '<div class="mt">' + rowTag(e, id) + '<span class="lvn">' + Ln('{0} level', '{0} levels', count) + '</span>' +
      (count ? '<span class="pt">' + Ln('{0} point', '{0} points', look.levels[0].cost) + '</span>' : '') + '</div></div>' +
      toggle + '</div>';
  }

  // ---- The editor ----

  // The selected level's card. In the game every level is a reward of its own, so the card shows only that level.
  function previewHtml(e) {
    const lang = st.pvLang;
    // The card shows the reward as the game will, so it uses the text written to the game's files.
    const Lp = (en, ...args) => say(lang === 'zh', en, ...args);
    const n = e.levels.length;
    const i = Math.max(0, Math.min(st.lv, n - 1));
    const desc = descOf(e, i, lang);
    const cost = n ? e.levels[i].cost : 0;

    return '<div class="pv">' +
      '<img src="' + esc(e.icon) + '" alt="">' +
      '<div><div class="pv-name">' + esc(levelNameOf(e, i, lang)) + '</div>' +
      (desc ? '<div class="pv-desc">' + esc(desc) + '</div>' : '<div class="pv-desc is-empty">' + Lp('Pick what it gives and its description shows up here.') + '</div>') +
      '<div class="pv-cost">' + Lp(cost === 1 ? 'Cost {0} survival point' : 'Cost {0} survival points', '<b>' + numText(cost) + '</b>') + '</div></div>' +
      '</div>';
  }

  function whyHtml(e, ghost) {
    const note = text => '<div class="nnote">' + text + '</div>';
    let html;

    if (e.frozen && !ghost) html = note(L('This reward uses parts of the file the tab cannot edit. Change it in MoreRewards.Rewards.json.'));
    else if (ghost && e.kind === 'builtIn' && st.extraIds.has(e.id)) html = note(L('More Rewards adds this reward while ExtraRewards is on. Change it here and your version replaces it.'));
    else if (ghost && e.kind === 'builtIn') html = note(L('More Rewards adds this reward while Wind Power is installed. Change it here and your version replaces it.'));
    else if (ghost) html = note(L('This is one of the game\'s rewards, and it hasn\'t been changed.'));
    else if (e.kind === 'builtIn') html = note(L('Your version of a reward More Rewards adds. Reset puts back the mod\'s.'));
    else if (e.fresh) html = note(L('A reward of your own. Pick its icon, name, effects and pools. The description is made from the numbers.'));
    else if (e.kind === 'new') html = note(Lf('A new reward, copied from {0}', '<b>' + esc(e.copySrc ? textIn(e.copySrc.name, st.lang) : '#' + e.copyFrom) + '</b>'));
    else html = note(L('You can change what it gives, its cost, levels and text here.'));

    if (!ghost && !e.frozen && e.givesLocked) html += note(L('You can change this reward\'s cost, levels and text here, but not what it gives.'));

    if (hasNoScript(e)) html += note(L('The game\'s code runs this reward, so there is no effect to show. Any effect you add works on top of it.'));

    return html;
  }

  function lookHtml(e) {
    const name = e.name || { en: '', zh: '' };

    return '<div class="sec-h">' + L('Look') + '<small>' + L('Icon and name') + '</small></div>' +
      '<div class="look">' +
      '<div class="look-ic" data-a="icon"><img src="' + esc(e.icon) + '" alt=""><span>' + L('Change') + '</span></div>' +
      '<div class="look-f">' +
      '<span></span><span class="k">English</span><span class="k">中文</span>' + // text-rules: each column is named in its own language
      '<span class="k">' + L('Name') + '</span>' +
      '<input data-a="txt" data-k="name:en" value="' + esc(name.en) + '">' +
      '<input data-a="txt" data-k="name:zh" value="' + esc(name.zh) + '">' +
      '</div></div>';
  }

  function srcTag(f) {
    return f.src === 'mr' ? tag('src-mr', 'More Rewards') : tag('src-game', 'Game');
  }

  function givesHtml(e) {
    const editable = canEditGives(e);
    const canRemove = editable && (e.fresh || e.gives.length > 1);
    const head = '<div class="sec-h">' + L('What it gives') + '<small>' + L('Effects from the game and More Rewards') + '</small></div>';

    if (!e.gives.length) {
      if (!editable) return '';

      return head + '<div class="gv"><div class="gv-empty">' + L('Nothing yet. A reward needs at least one effect.') +
        '<br><span class="gbtn" data-a="add">' + L('Choose what it gives') + '</span></div></div>';
    }

    const rows = e.gives.map((g, gi) => '<div class="gv-row">' +
      '<img src="' + esc(fxIcon(g.fx)) + '" alt="">' +
      '<div><div class="gv-n">' + esc(fxName(g.fx, st.lang === 'zh')) + srcTag(g.fx) + '</div><div class="gv-w">' + esc(L(g.fx.what[0])) + '</div></div>' +
      '<div class="gv-picks">' + picksOf(g.fx).map(p => pickHtml(e, g, gi, p)).join('') + '</div>' +
      (editable ? '<a data-a="chg" data-c="' + gi + '">' + L('Change') + '</a>' : '<span></span>') +
      (canRemove ? '<span class="x" data-a="rm" data-c="' + gi + '" title="' + L('Remove') + '">&#x2715;</span>' : '<span></span>') +
      '</div>').join('');
    const add = editable && e.gives.length < MAX_GIVES ? '<div class="gv-add" data-a="add">+ ' + L('Add another effect') + '</div>' : '';

    return head + '<div class="gv">' + rows + add + '</div>';
  }

  const levelsHtml = e => levelParts(e).map(p => p.html).join('');

  // Apart, so changing a number in the table does not draw the pools and the rules again.
  const levelParts = e => [
    { key: 'lvs', html: levelChipsHtml(e) },
    { key: 'table', html: levelTableHtml(e) + chainHtml(e) + switchedOffHtml(e) },
    { key: 'pools', html: poolsHtml(e) },
    { key: 'offered', html: offeredHtml(e) }
  ];

  function levelChipsHtml(e) {
    const n = e.levels.length;
    const total = e.levels.reduce((sum, l) => sum + l.cost, 0);
    const chips = e.levels.map((l, i) => '<span data-a="lv" data-v="' + i + '"' + (i === st.lv ? ' class="is-on"' : '') + '>Lv.' + (i + 1) + '</span>').join('');
    const canAdd = n < MAX_LEVELS;

    return '<div class="lvs">' + chips +
      (canAdd ? '<span class="is-add" data-a="addlv">+ ' + L('Level') + '</span>' : '') +
      '<span class="total">' + Ln('To max level: {0} point', 'To max level: {0} points', total, '<b>' + numText(total) + '</b>') + '</span></div>';
  }

  // Each effect's number is what that level gives on its own, so where the levels add up its column says "this level".
  function levelTableHtml(e) {
    const n = e.levels.length;
    const valuesLocked = e.givesLocked;
    const cols = [];

    e.gives.forEach((g, gi) => numsOf(g.fx).forEach(p => cols.push({ g, gi, p })));

    const many = e.gives.length > 1;
    const sums = addsUp(e);
    const zh = st.lang === 'zh';
    const head = '<tr><th>' + L('Level') + '</th><th>' + L('Cost') + '</th>' +
      cols.map(c => '<th>' + esc(L(c.p.en, c.p.zh)) + (many ? '<small>' + esc(fxName(c.g.fx, zh)) + '</small>' : '') +
        (sums ? '<small>' + L('this level') + '</small>' : '') + '</th>').join('') +
      (sums ? '<th>' + L('In total') + '</th>' : '') + '<th></th></tr>';
    const rows = e.levels.map((l, i) => '<tr' + (i === st.lv ? ' class="is-on"' : '') + '>' +
      '<td class="l" data-a="lv" data-v="' + i + '">Lv.' + (i + 1) + '</td>' +
      '<td>' + stepper('c:' + i, l.cost, '', false) + '</td>' +
      cols.map(c => '<td>' + stepper('g:' + c.gi + ':' + c.p.key + ':' + i, c.g.per[c.p.key][i], unitOf(c.p), valuesLocked) + '</td>').join('') +
      (sums ? '<td class="t">' + esc(totalText(e, i, zh)) + '</td>' : '') +
      (i > 0 && i === n - 1 ? '<td class="x" data-a="rmlv" title="' + L('Remove') + '">&#x2715;</td>' : '<td></td>') +
      '</tr>').join('');

    return '<table class="lt">' + head + rows + '</table>' + (sums ? totalNoteHtml(e) : '');
  }

  function chainHtml(e) {
    if (e.levels.length < 2) return '';

    return '<div class="nnote">' + L('In the game each level is a reward of its own, with its own name, text and cost. A level only comes up once the player owns the one below it.') + '</div>';
  }

  function switchedOffHtml(e) {
    const n = e.levels.length;

    if (!e.game || n >= e.game.levels.length) return '';

    return '<div class="nnote">' + Lf('The game\'s levels above Lv.{0} are switched off, so they are never offered. + Level puts them back.', n) + '</div>';
  }

  // The pools the selected level is drawn from. A game level keeps the game's pools; you can add more and set weights.
  function poolsHtml(e) {
    const i = Math.min(st.lv, e.levels.length - 1);
    const l = e.levels[i];
    const pools = poolsOf(l);
    const ids = Object.keys(pools).map(Number).sort((a, b) => a - b);
    const free = st.allPools.filter(id => !(id in pools));
    const index = indexNow();
    const about = id => {
      const runs = poolDayRuns(id);

      return '<small>' + Lf('{0}, {1}', rewardCount(poolMembers(id, index).length), runs.length ? daysText(runs) : L('not in the day draw')) + '</small>';
    };
    const rows = ids.map(id => '<div class="pl-row"><span class="pl-id">' + Lf('Pool {0}', id) + (id in l.gamePools ? tag('src-game', 'Game') : '') + about(id) + '</span>' +
      stepper('p:' + id + ':' + i, pools[id], L('weight'), false) +
      (id in l.gamePools ? '<span></span>' : '<span class="x" data-a="rmpool" data-v="' + id + '" title="' + L('Remove') + '">&#x2715;</span>') + '</div>').join('');
    const add = free.length ? poolButton('reward', L('Add to a pool')) : '';
    const same = e.levels.length > 1 ? '<span class="gbtn dim" data-a="poolsall">' + L('Use these pools for every level') + '</span>' : '';
    const none = ids.length || e.rules.anyDay > 0 ? '' : '<div class="nnote">' + L('Not in any pool, so the game never offers this level.') + '</div>';
    const main = mainPools().filter(id => !(l.pools && id in l.pools));
    const mainInOrder = main.slice().sort((a, b) => a - b);
    const poolList = listOn(mainInOrder.map(String));
    // The number of pools is not in the line, so one sentence for one pool and one for more is all it needs.
    const anyDayText = main.length === 1 ?
      Lf('"Any day" also puts it in pool {1} at weight {0}. That is a day\'s biggest pool.', e.rules.anyDay, poolList) :
      Lf('"Any day" also puts it in pools {1} at weight {0}. Those are the biggest pools of each day.', e.rules.anyDay, poolList);
    const anyDay = e.rules.anyDay > 0 && main.length ? '<div class="nnote">' + anyDayText + '</div>' : '';

    return '<div class="sec-h">' + Lf('Pools (Lv.{0})', i + 1) + '<small>' + L('Where the game draws it from. A higher weight comes up more often.') + '</small></div>' +
      '<div class="pl">' + rows + none + '<div class="pl-add">' + add + same + '</div></div>' + anyDay +
      (Object.keys(l.gamePools).length ? '<div class="nnote">' + L('You can\'t remove the game\'s pools, only change their weight.') + '</div>' : '');
  }

  // The rules on level 1: when it can come up, for which runs and characters, what it needs first, and buying it again.
  function offeredHtml(e) {
    const base = e.base;
    const r = e.rules;
    const row = (key, en, own, game) => '<span class="k">' + L(en) + '</span>' +
      '<input data-a="ids" data-k="' + key + '" value="' + esc(own ? own.join(', ') : '') + '" placeholder="' + esc(game.length ? game.join(', ') : L('none')) + '">' + // text-rules: item ids the player edits as text
      '<span class="nm2">' + esc(listOn((own || game).map(id => idName(id)))) + '</span>';
    const fromDay = r.fromDay > 0 ? Lf('Offered from day {0}', r.fromDay) : L('Offered from the first day');
    const toDay = r.toDay <= 0 ? L('No last day') : r.toDay < r.fromDay ? L('Before its first day, so it is never offered') : Lf('Not offered after day {0}', r.toDay);
    const anyDay = r.anyDay > 0 ? L('In the biggest pool of every day at this weight') : L('Off. Give it a weight to add it to the biggest pool of every day.');
    const also = base && base.also.length ? '<span class="k">' + L('Also needs') + '</span><span class="ro">' + esc(base.also.join('; ')) + '</span>' + // text-rules: raw condition fields from the game's table
      '<span class="nm2">' + L('Set by the game') + '</span>' : '';

    return '<div class="sec-h">' + L('When it is offered') + '<small>' + L('When the game can offer it, and to whom.') + '</small></div>' +
      '<div class="tx rl">' +
      '<span class="k">' + L('From day') + '</span>' + stepper('r:fromDay', r.fromDay, '', false) + '<span class="nm2">' + fromDay + '</span>' +
      '<span class="k">' + L('To day') + '</span>' + stepper('r:toDay', r.toDay, '', false) + '<span class="nm2">' + toDay + '</span>' +
      '<span class="k">' + L('Any day') + '</span>' + stepper('r:anyDay', r.anyDay, L('weight'), false) + '<span class="nm2">' + anyDay + '</span>' +
      '<span class="k">' + L('Runs') + '</span>' + runsHtml(r.endless, e.gameRules.endless) + '<span></span>' +
      '<span class="k">' + L('Characters') + '</span><div class="chw">' + charsHtml(r.chars) +
      (r.chars.length ? '' : '<span class="nm2">' + L('None picked, so every character gets it') + '</span>') + '</div>' +
      row('needs', 'Rewards you need first', e.needs, base ? base.needs : []) +
      row('furniture', 'Furniture you can build', e.furniture, base ? base.furniture : []) +
      '<span></span><span class="tx-n">' + L('Type IDs split by commas. Leave a box empty to keep the game\'s list.') + '</span>' +
      also +
      '</div>' + alwaysHtml(e) + buyAgainHtml(e);
  }

  // One card every day it can be offered, until it is bought. A reward you can buy again keeps its card for good.
  function alwaysHtml(e) {
    const r = e.rules;
    const note = r.always ? '<div class="nnote">' + Lf('Its card comes first, and one card is always left for the day\'s draw. With {0} cards a day, {1} rewards at most can be always offered. Past that, the first ones in the file get the cards.', st.cards, st.cards - 1) +
      (r.isReget ? ' ' + L('It can be bought again, so it takes a card every day.') : '') + '</div>' : '';

    return '<label class="chk"><input type="checkbox" data-a="always"' + (r.always ? ' checked' : '') + '>' + L('Always offered: it takes a card every day it can be offered, until you buy it') + '</label>' + note;
  }

  // EndlessMode 6 is endless runs only. Any other value the game uses is kept and shown as it is.
  function runsHtml(value, game) {
    const options = [[0, L('Any run')], [6, L('Endless Mode only')]];

    [game, value].forEach(v => {
      if (!options.some(o => o[0] === v)) options.push([v, Lf('As the game has it ({0})', v)]);
    });

    return '<select class="nsel" data-a="rule" data-k="endless">' +
      options.map(o => '<option value="' + o[0] + '"' + (o[0] === value ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
  }

  function charsHtml(chosen) {
    if (!st.characters.length) return '<span class="nm2">' + L('The game sent no characters.') + '</span>';

    return '<div class="lvs chs">' + st.characters.map(c => '<span data-a="char" data-v="' + c.id + '"' + (chosen.indexOf(c.id) >= 0 ? ' class="is-on"' : '') + '>' + esc(textIn(c.name, st.lang)) + '</span>').join('') + '</div>';
  }

  // Bought again, the reward's effect stacks once more each time, up to its limit.
  function buyAgainHtml(e) {
    const r = e.rules;
    const hasEffect = e.gives.length > 0 || e.gameRules.layers > 0;
    const stacks = r.isReget && hasEffect ? '<div class="tx"><span class="k">' + L('Stacks up to') + '</span>' + stepper('r:layers', r.layers, L('times'), false) +
      '<span class="nm2">' + L('Each time it is bought, its effect stacks once more, up to this many.') + '</span></div>' : '';

    return '<label class="chk"><input type="checkbox" data-a="reget"' + (r.isReget ? ' checked' : '') + '>' + L('Can be offered and bought again after you own it') + '</label>' + stacks;
  }

  function toggleChar(e, id) {
    const chars = e.rules.chars;

    e.rules.chars = chars.indexOf(id) >= 0 ? chars.filter(c => c !== id) : chars.concat([id]).sort((a, b) => a - b);
    markChanged(e);
  }

  // From day is 0 or more (0 is the first day); a reward stacks at least once.
  function setRule(e, key, value) {
    e.rules[key] = Math.max(key === 'layers' ? 1 : 0, Math.round(value));

    // A copy needs its own effect rows to stack differently from the reward it copies.
    if (key === 'layers' && !e.game && canEditGives(e)) e.givesTouched = true;

    markChanged(e);
  }

  // A reward's or a level's name, for the IDs in "when it is offered".
  function idName(id) {
    for (const t of st.game) {
      const k = t.levels.findIndex(l => l.id === id);

      if (k >= 0) return textIn(t.levels[k].name, st.lang) || '#' + id;
    }

    const e = entryOrGhost(id);

    return e ? nameOf(e, st.lang) : '#' + id;
  }

  function textHtml(e) {
    const open = st.textOpen;
    const head = '<div class="fold"><div class="fold-t" data-a="fold">' + (open ? '&#9660; ' : '&#9654; ') + L('Text the player sees') + '</div>';

    if (!open) return head + '</div>';

    const canAuto = e.gives.length > 0 && e.gives.every(g => !g.fx.raw) && !e.givesLocked;
    const auto = isAutoOn(e);
    const i = Math.min(st.lv, e.levels.length - 1);
    const d = descTarget(e);
    const inputs = (key, own, game) => ['en', 'zh'].map(lang => '<input data-a="txt" data-k="' + key + ':' + lang + '" value="' + esc(own ? own[lang] : '') + '" placeholder="' + esc(textIn(game, lang)) + '">').join('');
    const autoCells = (en, zh) => '<span class="auto">' + esc(en) + '</span><span class="auto">' + esc(zh) + '</span>';
    const descLabel = auto || d.perLevel ? Lf('Description (Lv.{0})', i + 1) : L('Description');
    let html = head;

    if (canAuto) html += '<label class="chk"><input type="checkbox" data-a="auto"' + (auto ? ' checked' : '') + '>' + L('Write the description from the numbers above') + '</label>';

    html += '<div class="tx"><span></span><span class="hd2">English</span><span class="hd2">中文</span>'; // text-rules: each column is named in its own language
    html += '<span class="k">' + descLabel + '</span>' + (auto ? autoCells(autoDesc(e, i, false), autoDesc(e, i, true)) : inputs('desc', d.own, d.game));
    if (!e.fresh) html += '<span class="k">' + L('Name') + '</span>' + inputs('name', e.name, baseText(e, 'name'));

    if (e.levels.length > 1) {
      const l = e.levels[i];
      const fallback = { en: defaultLevelName(e, i, 'en'), zh: defaultLevelName(e, i, 'zh') };

      html += '<span class="k">' + Lf('Level name (Lv.{0})', i + 1) + '</span>' + inputs('lname', l.name, fallback);
    }

    html += '</div>';
    html += '<div class="nnote">' + (auto ? L('Untick the box to write your own text.') : L('Empty boxes use the game\'s text, shown in grey.')) + '</div>';

    return html + '</div>';
  }

  function actionsHtml(e) {
    const label = isOwn(e) ? L('Delete this reward') : L('Reset this reward');

    return '<div class="ed-acts"><span class="gbtn dim" data-a="reset">' + label + '</span></div>';
  }

  function footer() {
    if (!st.ctx || typeof st.ctx.footer !== 'function') return;

    try {
      if (st.dirty) st.ctx.footer('<em>' + L('Unsaved changes') + '</em> &middot; ' + L('they apply when you save'), true);
      else st.ctx.footer('<b>' + FILE_NAME + '</b> &middot; ' + L('saved'), false);
    } catch (err) {}
  }

  // ===== The effect picker =====

  function openPicker(mode, gi) {
    const e = entryOf(st.sel);
    const win = winEl();

    if (!e || !win) return;

    closeOverlays();

    const current = mode === 'replace' && e.gives[gi] ? e.gives[gi].fx.id : '';

    st.picker = { mode, gi, q: '', src: 'all', cat: 'all', selId: current };
    st.pickerEl = h('<div class="mr-fxp" data-own=""></div>');
    st.pickerEl.addEventListener('click', onClick);
    st.pickerEl.addEventListener('dblclick', onPickerDouble);
    st.pickerEl.addEventListener('input', onInput);
    st.pickerEl.addEventListener('keydown', onPickerKey);
    win.appendChild(st.pickerEl);
    renderPicker(true);
  }

  function pickerHead(e) {
    const p = st.picker;
    const old = p.mode === 'replace' && e.gives[p.gi] ? e.gives[p.gi].fx : null;
    const sub = (old ? Lf('Replacing {0}', esc(fxName(old, st.lang === 'zh'))) + ' &middot; ' : '') + esc(nameOf(e, st.lang));
    const words = p.q.toLowerCase().split(/\s+/).filter(Boolean);
    const byQuery = cat.list.filter(f => matchesQuery(f, words) && (p.cat === 'all' || f.cat === p.cat));
    const src = (v, en) => '<span data-a="src" data-v="' + v + '"' + (p.src === v ? ' class="is-on"' : '') + '>' + L(en) + '<b>' + byQuery.filter(f => v === 'all' || f.src === v).length + '</b></span>';

    return '<div class="fxp-hd">' +
      '<div class="t">' + L('Choose what it gives') + '<small>' + sub + '</small></div>' +
      '<label class="fxp-q">' + SEARCH_ICON + '<input data-a="q" value="' + esc(p.q) + '" placeholder="' + esc(L('Search by name, what it does, or a reward that uses it...')) + '"></label>' +
      '<div class="fxp-src">' + src('all', 'All') + src('game', 'Game') + src('mr', 'More Rewards') + '</div>' +
      '<span class="fxp-x" data-a="close" title="' + L('Close') + '">&#x2715;</span>' +
      '</div>';
  }

  function detailHtml(e, shown) {
    const f = shown.find(x => x.id === st.picker.selId);

    if (!f) return '<div class="fxd"></div>';

    const count = e.levels.length;
    const shownParams = f.params.filter(p => p.type !== 'hide');
    const users = f.finishes.concat(f.usedBy);
    const notes = [];

    if (f.modes === 'endless') notes.push(L('The game only applies this in Endless mode.'));

    if (f.mr) notes.push(L('More Rewards runs this effect itself.'));

    if (f.raw) notes.push(L(RAW_NOTE[0], RAW_NOTE[1]));

    if (!numsOf(f).length) notes.push(L('This effect has no numbers, so a reward with only this effect is the same at every level.'));

    let html = '<div class="fxd"><div class="fxd-top"><img src="' + esc(fxIcon(f)) + '" alt=""><div>' +
      '<div class="fxd-n">' + esc(fxName(f, st.lang === 'zh')) + '</div>' +
      '<div class="fxd-s">' + srcTag(f) + (f.mr ? [MR_PREFIX + f.mr] : f.scripts).map(s => '<code>' + esc(s) + '</code>').join('') + '</div></div></div>' +
      '<div class="fxd-w">' + esc(L(f.what[0])) + '</div>';

    if (shownParams.length) html += '<h4>' + L('Numbers it takes') + '</h4><table>' + shownParams.map(p => paramRow(p, count)).join('') + '</table>';

    html += '<h4>' + Ln('How it reads at {0} level', 'How it reads at {0} levels', count) + '</h4>' + readsHtml(e, f, count);

    html += gameCardsHtml(f);

    if (users.length) html += '<h4>' + L('Rewards that use it') + '</h4><div class="ub">' + users.map(id => '<span><img src="' + esc(st.byId[id] ? st.byId[id].icon : '') + '" alt="">' + esc(talentName(id)) + '</span>').join('') + '</div>';

    if (notes.length) html += '<h4>' + L('Notes') + '</h4>' + notes.map(n => '<div class="fn">' + n + '</div>').join('');

    return html + chooseButton(e, f) + '</div>';
  }

  // ===== The pool picker =====

  // kind is 'day' for the day draw and 'reward' for the selected reward level's pools.
  const poolButton = (kind, label) => '<span class="pk-btn' + (st.menu && st.menu.kind === kind ? ' is-open' : '') + '" data-a="poolmenu" data-v="' + kind + '">+ ' + label + '</span>';

  const selectedLevel = e => e.levels[Math.min(st.lv, e.levels.length - 1)];

  function openPoolMenu(anchor, kind) {
    const win = winEl();

    if (!win) return;

    closeOverlays();
    st.menu = { kind, q: '', at: 0, index: poolIndex(), runs: {}, texts: {}, rows: [] };
    st.menuEl = h('<div class="mr-pools" data-own="">' +
      '<div class="pq"><input data-a="pmq" placeholder="' + esc(L('Search by pool number or a reward in it')) + '" spellcheck="false" autocomplete="off"></div>' +
      '<div class="po-list"></div>' +
      '<div class="po-ft">' + L('Up and Down to move, Enter to add, Esc to close') + '</div></div>');
    st.menuEl.addEventListener('click', onClick);
    st.menuEl.addEventListener('input', onMenuInput);
    st.menuEl.addEventListener('keydown', onMenuKey);
    win.appendChild(st.menuEl);
    drawMenuList(true);
    placeMenu(st.menuEl, anchor, win);
    anchor.classList.add('is-open');
    document.addEventListener('mousedown', onMenuDown, true);
    document.addEventListener('scroll', onMenuScroll, true);
    st.menuEl.querySelector('input').focus();
  }

  // Under the button when a few options fit there, else on whichever side has more room, with the list cut to fit. Above
  // the button the menu hangs from its bottom edge, so a search that shortens the list keeps it next to the button.
  function placeMenu(el, anchor, win) {
    const w = win.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    const scale = win.offsetWidth ? w.width / win.offsetWidth : 1;
    const top = Math.min((a.top - w.top) / scale, win.offsetHeight - 14);
    const bottom = (a.bottom - w.top) / scale;
    const roomBelow = win.offsetHeight - bottom - 14;
    const roomAbove = top - 14;
    const isBelow = roomBelow >= Math.min(el.offsetHeight, 300) || roomBelow >= roomAbove;
    const room = isBelow ? roomBelow : roomAbove;
    const list = el.querySelector('.po-list');

    list.style.maxHeight = Math.max(120, Math.min(390, room - (el.offsetHeight - list.offsetHeight))) + 'px';

    el.style.left = Math.max(10, Math.min((a.left - w.left) / scale, win.offsetWidth - el.offsetWidth - 10)) + 'px';

    if (isBelow) el.style.top = bottom + 4 + 'px';
    else el.style.bottom = win.offsetHeight - top + 4 + 'px';
  }

  function closeMenus() {
    if (!st.menuEl) return false;

    if (st.menuEl.parentNode) st.menuEl.parentNode.removeChild(st.menuEl);

    st.menuEl = null;
    st.menu = null;
    document.removeEventListener('mousedown', onMenuDown, true);
    document.removeEventListener('scroll', onMenuScroll, true);

    const open = st.root ? st.root.querySelector('.pk-btn.is-open') : null;

    if (open) open.classList.remove('is-open');

    return true;
  }

  // The button toggles the picker itself, so a press on it is left to the click.
  function onMenuDown(ev) {
    const t = ev.target;

    if (!st.menuEl || st.menuEl.contains(t) || (t.closest && t.closest('[data-a="poolmenu"]'))) return;

    closeMenus();
  }

  // The menu sits where the button was, so scrolling the page under it closes it.
  function onMenuScroll(ev) {
    if (st.menuEl && !st.menuEl.contains(ev.target)) closeMenus();
  }

  const menuRuns = pool => st.menu.runs[pool] || (st.menu.runs[pool] = poolDayRuns(pool));

  // The pools that can still be added, split into the ones worth picking and the rest.
  function menuGroups() {
    const m = st.menu;
    const e = entryOf(st.sel);
    const taken = m.kind === 'day' ? dayPools(st.day).map(p => p.pool) : e ? Object.keys(poolsOf(selectedLevel(e))).map(Number) : [];
    const words = m.q.toLowerCase().split(/\s+/).filter(w => w);
    // "pool 12" finds pool 12 in English and in the tab's language.
    const text = pool => m.texts[pool] || (m.texts[pool] = ['pool ' + pool, Lf('Pool {0}', pool)].concat((m.index[pool] || []).map(x => x.name)).join(' ').toLowerCase());
    const pools = st.allPools.filter(pool => taken.indexOf(pool) < 0 && words.every(w => text(pool).indexOf(w) >= 0));
    const isUseful = m.kind === 'day' ? pool => !!m.index[pool] : pool => menuRuns(pool).length > 0;

    return { useful: pools.filter(isUseful), rest: pools.filter(pool => !isUseful(pool)) };
  }

  // The menu's rows: each group's heading, then its pools.
  function menuRows() {
    const isDay = st.menu.kind === 'day';
    const g = menuGroups();
    const head = (en, note) => '<div class="po-sec">' + L(en) + (note ? '<small>' + L(note) + '</small>' : '') + '</div>';
    const rows = [];

    if (g.useful.length) rows.push({ heading: isDay ? head('Pools with rewards') : head('In the day draw') });

    g.useful.forEach(pool => rows.push({ pool }));

    if (g.rest.length) {
      rows.push({
        heading: isDay ? head('Empty pools', 'These have no rewards in them yet.') :
          head('Not in the day draw', 'A reward that is only in these never shows up.')
      });
    }

    g.rest.forEach(pool => rows.push({ pool }));

    return rows;
  }

  function drawMenuList(isNew) {
    const m = st.menu;

    if (isNew) m.rows = menuRows();

    const pools = m.rows.filter(r => r.pool);

    m.at = Math.max(0, Math.min(m.at, pools.length - 1));

    const at = pools.length ? pools[m.at].pool : 0;
    const row = i => m.rows.length ? m.rows[i].heading || poolOptionHtml(m.rows[i].pool, m.rows[i].pool === at) : '<div class="po-none">' + L('No pool matches.') + '</div>';

    drawPaged(st.menuEl.querySelector('.po-list'), m.rows.length || 1, row, { isNew, upTo: m.rows.findIndex(r => r.pool === at) });
  }

  function poolOptionHtml(pool, isAt) {
    const members = poolMembers(pool, st.menu.index);
    const runs = menuRuns(pool);
    const shown = members.slice(0, 3);
    const names = listOn(shown.map(x => x.name));
    const namesText = members.length > shown.length ? Lf('{0} and {1} more', names, members.length - shown.length) : names;
    const peek = members.length ? '<div class="po-r">' + shown.map(x => '<img src="' + esc(x.icon) + '" alt="">').join('') + '<span>' + esc(namesText) + '</span></div>' : '';

    return '<div class="po' + (isAt ? ' is-at' : '') + (members.length ? '' : ' is-empty') + '" data-a="pmpick" data-v="' + pool + '">' +
      '<div class="po-h"><b>' + Lf('Pool {0}', pool) + '</b><span>' + (members.length ? rewardCount(members.length) : L('Empty')) + '</span>' +
      (runs.length ? '<span>' + daysText(runs) + '</span>' : '') + '</div>' + peek + '</div>';
  }

  function renderMenuList() {
    const list = st.menuEl ? st.menuEl.querySelector('.po-list') : null;

    if (!list) return;

    drawMenuList(false);

    const at = list.querySelector('.is-at');

    if (!at) return;

    const head = at.previousElementSibling && at.previousElementSibling.classList.contains('po-sec') ? at.previousElementSibling.offsetHeight : 0;

    if (at.offsetTop - head < list.scrollTop) list.scrollTop = at.offsetTop - head;
    else if (at.offsetTop + at.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = at.offsetTop + at.offsetHeight - list.clientHeight;
  }

  function onMenuInput(ev) {
    if (ev.target.getAttribute('data-a') !== 'pmq' || !st.menu) return;

    st.menu.q = ev.target.value;
    st.menu.at = 0;
    drawMenuList(true);
  }

  function onMenuKey(ev) {
    if (!st.menu) return;

    // The key stops here. The Mod Manager's Esc would only take the cursor out of the search and leave the menu open.
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      closeMenus();

      return;
    }

    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      st.menu.at += ev.key === 'ArrowDown' ? 1 : -1;
      renderMenuList();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();

      const row = st.menu.rows.filter(r => r.pool)[st.menu.at];

      if (row) addPool(row.pool);
    }
  }

  function addPool(pool) {
    const kind = st.menu ? st.menu.kind : '';
    const e = entryOf(st.sel);

    closeMenus();

    if (kind === 'day') setDayPools(st.day, dayPools(st.day).concat([{ pool, amount: 1 }]));
    else if (kind === 'reward' && e) {
      setPool(selectedLevel(e), pool, 1);
      markChanged(e);
    }

    render();
  }

  // ===== The icon picker =====

  function openIcons(anchor) {
    const win = winEl();

    if (!win || !cat.icons.length) return;

    closeIcons();
    st.iconsEl = h('<div class="mr-icons" data-own=""></div>');
    fillIcons(st.iconsEl);
    st.iconsEl.addEventListener('click', onClick);
    win.appendChild(st.iconsEl);

    const w = win.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    const scale = win.offsetWidth ? w.width / win.offsetWidth : 1;
    const top = Math.max(10, Math.min((a.top - w.top) / scale, win.offsetHeight - st.iconsEl.offsetHeight - 10));
    const left = Math.max(10, Math.min((a.right - w.left) / scale + 10, win.offsetWidth - st.iconsEl.offsetWidth - 10));

    st.iconsEl.style.left = left + 'px';
    st.iconsEl.style.top = top + 'px';
    document.addEventListener('mousedown', onDocDown, true);
  }

  // ===== Toast =====

  function toast(html) {
    const win = winEl();

    closeToast();

    if (!html || !win) return;

    st.toastEl = h('<div class="mr-toast" data-own="">' + html + '</div>');
    win.appendChild(st.toastEl);
    st.toastTimer = setTimeout(closeToast, TOAST_MS);
  }

  // ===== Edits from the editor =====

  function editText(e, key, value) {
    const parts = key.split(':');
    const field = parts[0];
    const lang = parts[1] === 'zh' ? 'zh' : 'en';

    if (field === 'name') e.name = setText(e.name, lang, value);
    else if (field === 'lname') {
      const l = e.levels[Math.min(st.lv, e.levels.length - 1)];

      l.name = setText(l.name, lang, value);
    } else if (field === 'desc' && hasLevelDescs(e)) {
      const l = e.levels[Math.min(st.lv, e.levels.length - 1)];

      l.desc = setText(l.desc, lang, value);
    } else if (field === 'desc') e.description = setText(e.description, lang, value);

    markChanged(e);
  }

  // Unticking keeps what the numbers wrote, so the player starts from that text instead of the game's.
  function setAuto(e, isOn) {
    if (!isOn && isAutoOn(e)) {
      e.levels.forEach((l, i) => { l.desc = { en: autoDesc(e, i, false), zh: autoDesc(e, i, true) }; });
    }

    e.autoText = isOn;
    e.autoManual = !isOn;
    markChanged(e);
  }

  // A stepper key is "c:<level>" for a cost, "p:<pool>:<level>" for a pool weight, or "g:<give>:<param>:<level>" for
  // an effect's number.
  function stepTarget(e, key) {
    const parts = key.split(':');

    if (parts[0] === 'r') return { rule: parts[1], step: 1 };

    if (parts[0] === 'c') return { isCost: true, i: Number(parts[1]), step: 1 };

    if (parts[0] === 'p') return { pool: Number(parts[1]), i: Number(parts[2]), step: 1 };

    const g = e.gives[Number(parts[1])];
    const p = g ? numsOf(g.fx).find(x => x.key === parts[2]) : null;

    return p ? { isCost: false, g, p, i: Number(parts[3]), step: p.step } : null;
  }

  function readValue(e, t) {
    if (t.rule) return e.rules[t.rule];
    if (t.pool) return poolsOf(e.levels[t.i])[t.pool] || 1;

    return t.isCost ? e.levels[t.i].cost : t.g.per[t.p.key][t.i];
  }

  function writeValue(e, t, value) {
    if (t.rule) {
      setRule(e, t.rule, value);

      return;
    }
    if (t.pool) {
      setPool(e.levels[t.i], t.pool, value);
      markChanged(e);

      return;
    }

    if (t.isCost) {
      e.levels[t.i].cost = Math.max(0, Math.round(value));
      markChanged(e);

      return;
    }

    if (e.givesLocked) return;

    t.g.per[t.p.key][t.i] = Math.max(t.p.min, Math.round(value * 10000) / 10000);

    if (canEditGives(e)) e.givesTouched = true;

    markChanged(e);
  }

  function stepValue(e, key, dir) {
    const t = e ? stepTarget(e, key) : null;

    if (!t || !(t.rule || (t.isCost || t.pool ? e.levels[t.i] : t.g.per[t.p.key].length > t.i))) return;

    writeValue(e, t, readValue(e, t) + dir * t.step);
    render();
  }

  // Weights are whole numbers of 1 or more, as the game's are.
  function setPool(l, pool, weight) {
    l.pools = Object.assign({}, l.pools || {});
    l.pools[pool] = Math.max(1, Math.round(weight));
  }

  function removePool(l, pool) {
    if (!l.pools || pool in l.gamePools) return;

    delete l.pools[pool];
  }

  // Every level takes the selected level's pools; a level keeps the pools the game gave it.
  function poolsForAll(e) {
    const from = poolsOf(e.levels[Math.min(st.lv, e.levels.length - 1)]);

    e.levels.forEach(l => {
      const own = {};

      Object.keys(from).forEach(k => {
        if (l.gamePools[k] !== from[k]) own[k] = from[k];
      });
      l.pools = Object.keys(own).length ? own : null;
    });
  }

  function setIds(e, key, text) {
    const ids = String(text).split(/[\s,]+/).filter(x => x).map(Number).filter(x => Number.isInteger(x) && x > 0);

    e[key] = ids.length ? ids : null;
  }

  // ===== Events =====

  // A reward just made: open it in a list that shows it, and scroll the list to it.
  function showMade(made) {
    if (st.view === 'days') st.view = 'file';

    st.q = '';

    select(made.id);
    render();
    showSelectedRow();
  }

  function onClick(ev) {
    const t = ev.target.closest('[data-a]');

    if (!t || (t.getAttribute('data-a') === 'sel' && ev.target.closest('.setting-toggle'))) return;

    const a = t.getAttribute('data-a');
    const v = t.getAttribute('data-v');
    const k = t.getAttribute('data-k');
    const c = Number(t.getAttribute('data-c'));
    const e = entryOf(st.sel);

    switch (a) {
      case 'view': st.view = v === 'all' || v === 'days' ? v : 'file'; closeMenus(); if (st.view !== 'days') keepSelectionInView(); break;
      case 'rqx': clearSearch(); return;
      case 'poolmenu': if (st.menu && st.menu.kind === v) closeMenus(); else openPoolMenu(t, v === 'day' ? 'day' : 'reward'); return;
      case 'pmpick': addPool(Number(v)); return;
      case 'day': st.day = Number(v); st.peek = 0; st.drawn = null; break;
      case 'peek': st.peek = st.peek === Number(v) ? 0 : Number(v); break;
      case 'dpup': case 'dpdn': moveDayPool(st.day, Number(v), a === 'dpup' ? -1 : 1); break;
      case 'rmdpool': setDayPools(st.day, dayPools(st.day).filter(p => p.pool !== Number(v))); break;
      case 'dayreset': delete st.dayEdits[st.day]; st.dirty = true; st.drawn = null; break;
      case 'draw': st.drawn = testDraw(st.day); break;
      case 'char': if (e) toggleChar(e, Number(v)); break;
      case 'new': {
        const made = newReward();

        if (made) { showMade(made); return; }

        toast(esc(L('There is no free reward number left.')));

        break;
      }
      case 'save': save(); return;
      case 'discard': closeOverlays(); discard(); return;
      case 'sel': select(Number(v)); clampLevel(); break;
      case 'lv': st.lv = Number(v); clampLevel(); break;
      case 'addlv': if (e && e.levels.length < MAX_LEVELS) { addLevel(e); st.lv = e.levels.length - 1; } break;
      case 'rmlv': if (e) { removeLevel(e); clampLevel(); } break;
      case 'rmpool': if (e) { removePool(selectedLevel(e), Number(v)); markChanged(e); } break;
      case 'poolsall': if (e) { poolsForAll(e); markChanged(e); } break;
      case 'pvl': st.pvLang = v === 'zh' ? 'zh' : 'en'; st.pvChosen = true; break;
      case 'fold': st.textOpen = !st.textOpen; break;
      case 'icon': if (st.iconsEl) closeIcons(); else openIcons(t); return;
      case 'icg': showIconGroup(v || REWARD_ICONS); return;
      case 'ic': {
        const ic = cat.icons[Number(v)];

        if (e && ic) {
          e.icon = ic.icon;
          e.unityIcon = ic.unityIcon;
          markChanged(e);
        }

        closeIcons();
        break;
      }
      case 'add': if (e && canEditGives(e) && e.gives.length < MAX_GIVES) openPicker('add', -1); return;
      case 'chg': if (e && canEditGives(e)) openPicker('replace', c); return;
      case 'rm': if (e && canEditGives(e) && (e.fresh || e.gives.length > 1)) { e.gives.splice(c, 1); givesChanged(e); } break;
      case 'reset': case 'delete': if (e) { resetOrDelete(e); afterRemove(); } break;
      case 'edit': adopt(st.sel); break;
      case 'copy': {
        const made = copyInto(st.sel);

        if (made) { showMade(made); return; }

        toast(esc(L('There is no free reward number left.')));

        break;
      }
      case 'dec': case 'inc':
        if (k && k.indexOf('d:') === 0) stepDay(k, a === 'inc' ? 1 : -1);
        else stepValue(e, k, a === 'inc' ? 1 : -1);

        return;
      case 'card': st.picker.selId = v; renderPicker(false); return;
      case 'src': st.picker.src = v; renderPicker(true); return;
      case 'cat': st.picker.cat = v; renderPicker(false); return;
      case 'close': closePicker(); return;
      case 'choose': choose(); return;
      default: return;
    }

    render();
  }

  // The id lists are written when you leave the field, so Save lights up while you type.
  function onTabInput(ev) {
    if (ev.target.getAttribute('data-a') === 'ids') refreshSaved(true);
    else onInput(ev);
  }

  function onChange(ev) {
    const t = ev.target;
    const a = t.getAttribute('data-a');
    const e = entryOf(st.sel);

    if (a === 'tog') {
      const target = entryOf(Number(t.getAttribute('data-v')));

      if (target) {
        target.enabled = t.checked;
        st.dirty = true;
      }
    } else if (a === 'pk' && e) {
      const g = e.gives[Number(t.getAttribute('data-c'))];
      let value;

      try { value = JSON.parse(t.value); } catch (err) { value = t.value; }

      if (g) setPick(e, g, t.getAttribute('data-k'), value);
    } else if (a === 'val' && String(t.getAttribute('data-k')).indexOf('d:') === 0) setDayAmount(st.day, Number(t.getAttribute('data-k').slice(2)), parseFloat(t.value));
    else if (a === 'reget' && e) {
      e.rules.isReget = t.checked;
      markChanged(e);
    } else if (a === 'always' && e) {
      e.rules.always = t.checked;
      markChanged(e);
    } else if (a === 'rule' && e) {
      e.rules.endless = Number(t.value);
      markChanged(e);
    } else if (a === 'val' && e) {
      const target = stepTarget(e, t.getAttribute('data-k'));
      const value = parseFloat(t.value);

      if (target && isFinite(value)) writeValue(e, target, value);
    } else if (a === 'auto' && e) setAuto(e, t.checked);
    else if (a === 'ids' && e) {
      setIds(e, t.getAttribute('data-k') === 'furniture' ? 'furniture' : 'needs', t.value);
      markChanged(e);
    } else return;

    renderAfterChange();
  }

  // ===== Wiring =====

  function load() {
    if (st.asked) return;

    st.asked = true;

    if (window.vuplex) send('load');
    else window.addEventListener('vuplexready', () => send('load'), { once: true });
  }

  function showTab(el, ctx) {
    injectStyle();
    st.ctx = ctx || null;
    st.lang = ctx && ctx.lang === 'zh' ? 'zh' : 'en';

    if (!st.pvChosen) st.pvLang = st.lang;

    if (!st.root) {
      st.root = document.createElement('div');
      st.root.className = 'mr';
      st.root.addEventListener('click', onClick);
      st.root.addEventListener('change', onChange);
      st.root.addEventListener('input', onTabInput);
      st.root.addEventListener('keydown', onSearchKey);
    }

    if (st.root.parentNode !== el) el.appendChild(st.root);

    load();
    render();
    fitHeight();
    watchHeight();
    watchPresses();
  }

  function data(d) {
    if (!isObj(d)) return;

    st.data = d;
    st.game = isArr(d.game) ? d.game.filter(t => isObj(t) && isNum(t.id) && isArr(t.levels) && t.levels.length).map(gameReward) : [];
    st.byId = {};
    st.game.forEach(t => { st.byId[t.id] = t; });
    st.templates = isObj(d.templates) ? d.templates : {};
    st.scripts = new Set(Object.keys(st.templates));
    st.allPools = isArr(d.pools) ? d.pools.filter(isNum) : [];
    st.characters = isArr(d.characters) ? d.characters.filter(c => isObj(c) && isNum(c.id)).map(c => ({ id: c.id, name: normText(c.name) || { en: '#' + c.id, zh: '#' + c.id } })) : [];
    st.gameDays = isArr(d.days) ? d.days.filter(x => isObj(x) && isNum(x.day) && isArr(x.pools)).map(x => ({
      day: x.day,
      pools: x.pools.filter(p => isArr(p) && isNum(p[0]) && isNum(p[1])).map(p => ({ pool: p[0], amount: p[1] }))
    })) : [];

    st.poolSizes = {};
    Object.keys(isObj(d.poolSizes) ? d.poolSizes : {}).forEach(k => {
      if (isNum(d.poolSizes[k])) st.poolSizes[Number(k)] = d.poolSizes[k];
    });
    st.cards = isNum(d.cards) && d.cards >= 3 ? d.cards : 3;

    if (!gameDay(st.day)) st.day = st.gameDays.length ? st.gameDays[0].day : 0;
    readBuiltIn(d);
    st.icons = isArr(d.icons) ? d.icons.filter(i => isObj(i) && typeof i.icon === 'string' && i.icon).map(i => ({
      icon: i.icon,
      unityIcon: typeof i.unityIcon === 'string' ? i.unityIcon : '',
      group: typeof i.group === 'string' && i.group ? i.group : REWARD_ICONS
    })) : [];
    st.file = isObj(d.file) ? d.file : null;
    st.problems = isArr(d.problems) ? d.problems.map(String) : [];
    st.pending = null;
    closeOverlays();
    buildCatalogue();
    buildEntries(st.sel);
    render();
  }

  function readBuiltIn(d) {
    st.builtIn = {};
    st.extraIds = new Set(isArr(d.extraIds) ? d.extraIds.filter(isNum) : []);
    (isObj(d.builtIn) && isArr(d.builtIn.rewards) ? d.builtIn.rewards : []).forEach(r => {
      if (isObj(r) && isNum(r.id) && !st.byId[r.id]) st.builtIn[r.id] = r;
    });
  }

  // ExtraRewards was turned on or off while the game runs. Only the rewards the mod adds change, so the player's
  // unsaved edits stay. Before the first data there is nothing to change, and that data has the new list anyway.
  function builtIn(d) {
    if (!isObj(d) || !st.data) return;

    readBuiltIn(d);

    if (st.sel && !entryOrGhost(st.sel)) st.sel = 0;

    st.drawn = null;
    render();
  }

  // The plugin sends each game reward with its levels; the tab reads the first level's name and text as the reward's.
  function gameReward(t) {
    const levels = t.levels.map(l => ({
      id: isNum(l.id) ? l.id : t.id,
      cost: isNum(l.cost) ? l.cost : 0,
      name: normText(l.name) || { en: '', zh: '' },
      desc: normText(l.desc),
      script: typeof l.script === 'string' ? l.script : '',
      values: isObj(l.values) ? l.values : {},
      pools: isObj(l.pools) ? poolsFrom(l.pools) : {}
    }));

    return {
      id: t.id,
      available: isNum(t.available) ? t.available : 1,
      icon: typeof t.icon === 'string' ? t.icon : '',
      unityIcon: typeof t.unityIcon === 'string' ? t.unityIcon : '',
      needs: isArr(t.needs) ? t.needs.filter(isNum) : [],
      furniture: isArr(t.furniture) ? t.furniture.filter(isNum) : [],
      name: levels[0].name,
      desc: levels[0].desc,
      rules: {
        isReget: t.isReget === true,
        endless: isNum(t.endless) ? t.endless : 0,
        chars: isArr(t.chars) ? t.chars.filter(isNum) : [],
        layers: isNum(t.layers) ? t.layers : 0,
        fromDay: isNum(t.fromDay) ? t.fromDay : 0,
        toDay: 0,
        anyDay: 0,
        always: false
      },
      also: isArr(t.also) ? t.also.map(String) : [],
      levels
    };
  }

  // Level names are searched too, since a level's card can carry its own name.
  const searchExtra = e => range(e.levels.length).map(i => levelNameOf(e, i, 'en') + ' ' + levelNameOf(e, i, 'zh')).join(' ');

  Object.assign(T, {
    cls: 'mr', listView, levelParts, CSS, PREFIX, SCOPES, STYLE_ID, actionsHtml, allIds, buildEntries, canEditGives, closeMenus, dayHtml, detailHtml, editText,
    effectValues, firstTpl, footer, ghostOf, givesHtml, isAvailable, levelTableHtml, levelsHtml, lookHtml, mainPools, makeGive,
    offeredHtml, outEntry, pickerHead, poolIndex, poolsHtml, previewHtml, render, searchExtra, srcTag, st, testDraw,
    textHtml, toast, tplValues, whyHtml, writeGive
  });

  window.__slmrRewards = { data, builtIn, saved };

  if (!isArr(window.__modmanagerTabs)) window.__modmanagerTabs = [];

  window.__modmanagerTabs.push({ guid: GUID, id: TAB_ID, title: TITLE, show: showTab, hide: hideTab, escape: escapeTab });

  try {
    if (window.__modmanager && typeof window.__modmanager.tabsChanged === 'function') window.__modmanager.tabsChanged();
  } catch (err) {}
})();
