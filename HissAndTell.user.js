// ==UserScript==
// @name         Hiss and Tell — MeowStreets Helper (SHAT Edition)
// @namespace    shat.hiss-and-tell
// @version      1.2.0
// @description  Tactical HUD, Timers, Market Analytics, Gym & Crime Advisor, Crew Monitor, and Player Dossier for MeowStreets. Reads the game and changes how it looks; never takes game actions for you. Styled in the SHAT (Shiny Hoard Avian Team) brand palette.
// @author       SHAT — Shiny Hoard Avian Team
// @license      MIT
// @match        https://meowstreets.com/*
// @match        https://www.meowstreets.com/*
// @grant        GM_notification
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        unsafeWindow
// @connect      api.github.com
// @run-at       document-idle
// ==/UserScript==

// Hiss & Tell is an independent, from-scratch implementation inspired by
// "Furrensics - MeowStreets" by Queen Warly-Woo:
// https://greasyfork.org/en/scripts/598438-furrensics-meowstreets
// Cat hiss sound created by the author with ElevenLabs.

(function () {
  'use strict';

  // Prevent duplicate injection
  const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  if (pageWin.__HISS_AND_TELL_LOADED__) return;
  pageWin.__HISS_AND_TELL_LOADED__ = true;

  /* ==========================================================================
   * 0. EMBEDDED ASSETS, CROW ICONOGRAPHY & SHAT BRAND PALETTE
   * ========================================================================== */

  // Embedded Cat Hiss clip (audio frames only; metadata header stripped)
  const EMBEDDED_HISS_MP3_URI = 'data:audio/mpeg;base64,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';

  // Custom SHAT Crow SVG Icons (Raven silhouette with Hoard Gold & Iridescent Purple accents)
  const CROW_ICONS = {
    // Primary Crow Emblem (clutching shiny gold coin)
    emblem: `<svg viewBox="0 0 32 32" width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="23.5" cy="23.5" r="4.5" fill="#F5C542" stroke="#19171F" stroke-width="1.2"/>
      <circle cx="23.5" cy="23.5" r="2.2" fill="none" stroke="#19171F" stroke-width="0.9" stroke-dasharray="2 1"/>
      <path d="M5 24C6.5 18.5 10.2 13.5 15.5 11.2C15.8 8.3 18.2 5.5 21.8 5.2C23.5 5.1 24.9 5.8 25.8 6.8L30 7.6L26.5 10.2C26.2 12.1 24.9 13.8 23.2 14.7C22.8 18.6 20.1 21.8 16.2 23.2L19.5 26.5H15.8L13.5 23.8C10.5 24.4 7.5 24.5 5 24Z" fill="#19171F" stroke="#F5C542" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M11 18.5C13.5 15.8 16.8 14.5 20.2 14.6" stroke="#713BA6" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="22.2" cy="8.3" r="1.4" fill="#F5C542"/>
    </svg>`,

    // Settings Crow Icon (Crow with a golden gear/monocle sheen)
    settings: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3.5 18.5C4.8 14.2 7.8 10.6 11.8 8.8C12.1 6.4 14 4.2 16.8 4C18.1 3.9 19.2 4.5 19.9 5.2L23 5.8L20.3 7.9C20 9.4 19 10.7 17.6 11.4C17.2 14.5 15.1 17 12.1 18.1L14.5 20.5H11.8L10 18.4C7.7 18.9 5.4 19 3.5 18.5Z" fill="#19171F" stroke="#F5C542" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M8.5 14.2C10.4 12.1 13 11.1 15.6 11.2" stroke="#713BA6" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="17" cy="6.4" r="1.3" fill="#F5C542"/>
      <circle cx="18.5" cy="17.5" r="3.2" fill="#F5C542" stroke="#19171F" stroke-width="1"/>
      <circle cx="18.5" cy="17.5" r="1.3" fill="#19171F"/>
    </svg>`,

    // Mini Crow Silhouette for badges & HUD
    mini: `<svg viewBox="0 0 20 20" width="14" height="14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M2.5 15.5C3.6 11.8 6.2 8.7 9.6 7.2C9.9 5.1 11.5 3.3 13.9 3.1C15 3 16 3.5 16.6 4.1L19.2 4.6L16.9 6.4C16.7 7.7 15.8 8.8 14.6 9.4C14.3 12 12.5 14.1 9.9 15.1L11.9 17.2H9.6L8.1 15.4C6.1 15.8 4.1 15.9 2.5 15.5Z" fill="#F5C542"/>
      <circle cx="14.1" cy="5.2" r="1.1" fill="#19171F"/>
    </svg>`
  };

  /* ==========================================================================
   * 1. PERSISTENT STORAGE & DEFAULT CONFIGURATION
   * ========================================================================== */

  const STORAGE_KEYS = {
    SETTINGS: 'hat_settings_v1',
    STATE_CACHE: 'hat_shared_state_v1',
    POLL_LOCK: 'hat_poll_lock_v1',
    PRICE_HISTORY: 'hat_price_history_v1',
    PRICE_TARGETS: 'hat_price_targets_v1',
    STOCK_HISTORY: 'hat_stock_history_v1',
    NET_WORTH_HISTORY: 'hat_networth_history_v1',
    CRIME_LOG: 'hat_crime_log_v1',
    DAILY_TALLIES: 'hat_daily_tallies_v1',
    PLAYER_NOTES: 'hat_player_notes_v1',
    ALERTS_LIST: 'hat_alerts_v1',
    FIRED_KEYS: 'hat_fired_keys_v1',
    WATCH_KEYS: 'hat_watch_keys_v1',
    CHAIN_DAY_BEST: 'hat_chain_day_best_v1'
  };

  const DEFAULT_SETTINGS = {
    // UI & HUD
    miniHudPosition: 'top', // 'top' | 'bottom' | 'hidden'
    miniHudCollapsed: false,
    activeDrawerTab: 'timers',
    fabPosition: { bottom: 22, right: 22 },
    // Layout: 'auto' = compact on phone-sized screens, full elsewhere
    layoutMode: 'auto', // 'auto' | 'compact' | 'full'
    // First-run choice. '' = not chosen yet (shows the welcome card once)
    uiProfile: '', // '' | 'essentials' | 'power'
    inPageEnhancements: true, // Advisor panels & badges inside game pages
    hudShowVitals: true, // Energy / Nerve / Happy / Net Worth pills in the HUD (full and phone layouts)
    hudShowCityStatus: true, // Extra HUD pills when Education, Bank CD, Jail/Vet, or Bounty need attention
    expandedBanners: {}, // Compact layout: which in-page panels the player opened
    hintsSeen: {}, // One-time explainer lines already shown

    // Polling & Network (Rule 2 & Rule 8 safe)
    enableBackgroundPoller: true,
    pollIntervalSec: 60,

    // Multi-Channel Alerts & Audio
    audioMode: 'chime', // 'chime' | 'hiss' (embedded cat hiss) | 'mute'
    audioVolume: 0.75,
    desktopNotifications: true,
    titleAlertPrefix: true,
    toastPopups: true,

    // Alert Toggles & Thresholds
    alertConsumableReady: true,
    alertCafeReady: true,
    alertCompanionReady: true,
    alertBarOverflow: true,
    barOverflowLeadMinutes: 5, // Warn 5m before full + when full
    alertPriceDrops: true,
    alertCrewChain: true,
    crewChainWarnSeconds: 120,
    chainWarnOnlyDayBest: true, // Once today's longest chain has died, a shorter chain isn't worth saving
    alertCrewJobDone: true,
    alertEducationReady: true,
    alertBankDepositReady: true,
    alertShiftHeistReady: true,
    alertJailVetRelease: true,
    muteOverflowWhenLocked: true, // Pause Energy/Nerve full alerts while in Purrgatory or at the Vet
    alertBountyOnMe: true,
    alertTradeNeedsYou: true,
    alertMeowlUnread: false, // Opt-in: fires when unread Meowl mail arrives
    alertContractsMerits: false, // Opt-in: fires when contracts are ready to collect or merits are unspent
    alertMewsUnread: false, // Off by default: fires on every new feed event, very noisy
    settingsRev: 3,
    sidebarAttentionMarkers: true, // Dot on left-menu links whose page has something ready

    // Daily Usage Caps (user-adjustable reference limits)
    dailyCaps: {
      tuna: 10,
      catnip: 10,
      yarn: 5
    },

    // Gym & Stat Ratio Balancer
    statBuildPreset: 'balanced', // 'balanced' | 'striker' | 'tank' | 'ghost' | 'custom'
    customStatRatios: { strength: 25, defense: 25, speed: 25, dexterity: 25 },
    statMilestoneStep: 100, // Next 50 / 100 / 250 / 500 stat goal

    // Trading & Bazaar Calculator defaults
    tradingFeePercent: 5,

    // Custom Keyboard Navigation (disabled in inputs)
    keyboardShortcutsEnabled: true,
    shortcuts: {
      p: '/purrse',
      g: '/cat-tree',
      c: '/crimes',
      s: '/whiskers',
      w: '/crew',
      x: '/claw-street-ex',
      t: '/trading',
      f: '/cat-cafe',
      o: '/companion',
      m: '/mews',
      e: '/education',
      b: '/feline-bank',
      j: '/heists',
      l: '/hiss-list',
      i: '/meowl',
      r: '/merits',
      n: '/pier-nine',
      h: '__toggle_drawer__'
    },

    // Cloud Gist Sync
    gistPat: '',
    gistId: '',
    gistLastSync: 0
  };

  // Per-type alert switches shown in Settings › Mini-HUD & Alert Triggers
  const ALERT_TOGGLES = [
    { key: 'alertConsumableReady', label: 'Consumable cooldowns ready', hint: 'Tuna, Catnip Tea, Yarn, etc. — once per cooldown' },
    { key: 'alertCafeReady', label: 'Cat Café ready', hint: 'Pet / brush timers — once per timer' },
    { key: 'alertCompanionReady', label: 'Companion ready', hint: 'Companion care timers — once per timer' },
    { key: 'alertCrewJobDone', label: 'Crew job returned', hint: 'Once per crew job' },
    { key: 'alertEducationReady', label: 'Education course finished', hint: 'Once when your enrolled course completes' },
    { key: 'alertBankDepositReady', label: 'Bank deposit matured', hint: 'Once when a Feline Bank CD matures' },
    { key: 'alertShiftHeistReady', label: 'Shift & Heist finished', hint: 'Once when a Purrfessions shift or Heist completes' },
    { key: 'alertJailVetRelease', label: 'Jail / Vet release', hint: 'Once when your Purrgatory or Vet timer ends' },
    { key: 'muteOverflowWhenLocked', label: 'Pause full-bar alerts in jail/vet', hint: 'Mute Energy & Nerve full warnings while you cannot spend them in Purrgatory or at the Vet' },
    { key: 'alertBountyOnMe', label: 'Bounty placed on your head', hint: 'High-priority warning when a bounty is active on you' },
    { key: 'alertTradeNeedsYou', label: 'Direct trade needs your action', hint: 'When a trade offer is waiting for your reply or accept' },
    { key: 'alertCrewChain', label: 'Crew chain dying / milestone', hint: 'Chain about to expire or near a milestone' },
    { key: 'chainWarnOnlyDayBest', label: 'Only warn if it\'s today\'s longest chain', hint: 'After today\'s longest chain has died, skip the "dying" warning for a shorter chain until it is halfway to the next milestone your crew can still earn today, or passes today\'s best' },
    { key: 'alertBarOverflow', label: 'Energy / Nerve / Happy full', hint: 'Near-full warning, then every 30 min while a bar stays full' },
    { key: 'alertPriceDrops', label: 'Shop bargains & price targets', hint: 'Re-fires when an item hits a new low price' },
    { key: 'alertContractsMerits', label: 'Contracts claimable / merits unspent', hint: 'Opt-in reminder when daily/weekly contracts can be collected or merits are unspent' },
    { key: 'alertMeowlUnread', label: 'Unread Meowl mail', hint: 'Opt-in alert when unread Meowl messages arrive' },
    { key: 'alertMewsUnread', label: 'Mews events (noisy)', hint: 'Fires for every new event in your Mews feed' }
  ];

  const STAT_BUILD_PRESETS = {
    balanced: { label: 'Balanced All-Rounder (25/25/25/25)', strength: 25, defense: 25, speed: 25, dexterity: 25 },
    striker: { label: 'Glass Cannon Striker (35/15/30/20)', strength: 35, defense: 15, speed: 30, dexterity: 20 },
    tank: { label: 'Alley Bruiser Tank (30/40/15/15)', strength: 30, defense: 40, speed: 15, dexterity: 15 },
    ghost: { label: 'Dodge & Dex Phantom (20/15/30/35)', strength: 20, defense: 15, speed: 30, dexterity: 35 }
  };

  const PLAYER_TAG_PRESETS = [
    { id: 'trusted', label: 'Trusted Trader', color: '#00C9B1', bg: '#145C54' },
    { id: 'chain', label: 'Chain Partner', color: '#F5C542', bg: '#3E3215' },
    { id: 'target', label: 'Shiny Target', color: '#E64B58', bg: '#471B22' },
    { id: 'ally', label: 'Crew Ally', color: '#C7B8D8', bg: '#713BA6' },
    { id: 'avoid', label: 'Avoid / Whale', color: '#BEB5C8', bg: '#403349' }
  ];

  const CREW_MILESTONES = [10, 25, 50, 100, 250, 500, 1000, 2500];

  function loadJson(key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        const gmVal = GM_getValue(key, null);
        if (gmVal !== null && gmVal !== undefined) {
          return typeof gmVal === 'string' ? JSON.parse(gmVal) : gmVal;
        }
      }
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      if (typeof GM_setValue === 'function') {
        GM_setValue(key, serialized);
      }
    } catch (e) {
      // Ignore quota errors
    }
  }

  // Cross-tab coordination read: localStorage is synchronous and shared across same-origin tabs,
  // so it is the freshest copy for read-check-write sequences (locks, dedupe keys, histories).
  function loadJsonShared(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // fall through to GM storage
    }
    return loadJson(key, fallback);
  }

  // Runtime state container
  const HAT = {
    tabId: 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now(),
    settings: loadJson(STORAGE_KEYS.SETTINGS, null), // raw; normalized (defaults + migrations) below
    gameState: loadJson(STORAGE_KEYS.STATE_CACHE, null),
    lastStateTimestamp: 0,
    pollBackoffStep: 0,
    nextPollAllowedAt: 0,
    priceHistory: loadJson(STORAGE_KEYS.PRICE_HISTORY, {}),
    priceTargets: loadJson(STORAGE_KEYS.PRICE_TARGETS, {}),
    stockHistory: loadJson(STORAGE_KEYS.STOCK_HISTORY, {}),
    netWorthHistory: loadJson(STORAGE_KEYS.NET_WORTH_HISTORY, []),
    crimeLog: loadJson(STORAGE_KEYS.CRIME_LOG, { byCrime: {}, recent: [] }),
    dailyTallies: loadJson(STORAGE_KEYS.DAILY_TALLIES, { dateKey: '', counts: { tuna: 0, catnip: 0, yarn: 0, bandages: 0, cafe_pet: 0, cafe_brush: 0 } }),
    playerNotes: loadJson(STORAGE_KEYS.PLAYER_NOTES, {}),
    alerts: loadJson(STORAGE_KEYS.ALERTS_LIST, []),
    firedKeys: loadJson(STORAGE_KEYS.FIRED_KEYS, {}),
    watchKeys: loadJson(STORAGE_KEYS.WATCH_KEYS, {}),
    watchKeysDirty: false,
    drawerOpen: false,
    selectedShopChartItem: 'tuna',
    selectedStockChartCo: 'tuna',
    originalDocTitle: document.title.replace(/^\[Alert(?:\s*·\s*\d+)?\]\s*/i, ''),
    audioCtx: null,
    hissBufferPromise: null,
    rawFetch: null,
    lastWatchSaveAt: 0,
    gymGuide: null,
    lastTickCheckAt: Date.now(),
    lastObservedPath: window.location.pathname || '/',
    fullSyncPending: false,
    lastFullSyncAt: 0
  };

  // Merge defaults, including nested objects, so partial/older settings never lose keys
  function normalizeSettings(raw) {
    const s = Object.assign({}, DEFAULT_SETTINGS, raw || {});
    // Migration: settings saved before rev 2 have Mews alerts on; switch them off once.
    if (!raw || !(Number(raw.settingsRev) >= 2)) {
      s.alertMewsUnread = false;
      s.settingsRev = DEFAULT_SETTINGS.settingsRev;
    }
    // Migration: before rev 3 the default sound was the cat hiss. Move everyone on it to
    // the chime once; muted players stay muted, and anyone can pick the hiss again after.
    if (!raw || !(Number(raw.settingsRev) >= 3)) {
      if (s.audioMode !== 'mute') s.audioMode = 'chime';
      s.settingsRev = DEFAULT_SETTINGS.settingsRev;
    }
    s.dailyCaps = Object.assign({}, DEFAULT_SETTINGS.dailyCaps, s.dailyCaps || {});
    s.customStatRatios = Object.assign({}, DEFAULT_SETTINGS.customStatRatios, s.customStatRatios || {});
    s.shortcuts = Object.assign({}, DEFAULT_SETTINGS.shortcuts, s.shortcuts || {});
    s.fabPosition = Object.assign({}, DEFAULT_SETTINGS.fabPosition, s.fabPosition || {});
    s.expandedBanners = Object.assign({}, s.expandedBanners || {});
    s.hintsSeen = Object.assign({}, s.hintsSeen || {});
    if (!['auto', 'compact', 'full'].includes(s.layoutMode)) s.layoutMode = 'auto';
    return s;
  }
  {
    // Normalize the raw stored copy (not one pre-merged with defaults) so migrations can
    // see which revision it was saved at, then persist so each migration runs only once.
    const storedRev = HAT.settings ? Number(HAT.settings.settingsRev) || 0 : null;
    HAT.settings = normalizeSettings(HAT.settings);
    if (storedRev !== null && storedRev < DEFAULT_SETTINGS.settingsRev) {
      saveJson(STORAGE_KEYS.SETTINGS, HAT.settings);
    }
  }

  function saveSettings() {
    saveJson(STORAGE_KEYS.SETTINGS, HAT.settings);
  }

  /* ==========================================================================
   * 2. FORMATTING, SPA NAVIGATION & CHART UTILITIES
   * ========================================================================== */

  function getServerDateKey(ts = Date.now()) {
    return new Date(ts).toISOString().slice(0, 10); // UTC YYYY-MM-DD
  }

  function ensureDailyTalliesDate() {
    const today = getServerDateKey();
    if (HAT.dailyTallies.dateKey !== today) {
      HAT.dailyTallies = {
        dateKey: today,
        counts: { tuna: 0, catnip: 0, yarn: 0, bandages: 0, haunted_tuna: 0, sunfruit: 0, cafe_pet: 0, cafe_brush: 0 }
      };
      saveJson(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies);
    }
  }
  ensureDailyTalliesDate();

  function fmtMoney(n) {
    if (n === null || n === undefined || isNaN(n)) return '$0';
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(Math.round(Number(n)));
    return sign + '$' + abs.toLocaleString('en-US');
  }

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  // "29,930 energy trained · Cathedral opens at 40,000 · 10,070 to go" (from analyzeGymAndStats().gymUnlock)
  function gymUnlockHtml(u) {
    if (!u) return '';
    const parts = [];
    if (u.buyable) {
      parts.push(`<b>${escapeHtml(u.buyable.name)}</b> ${u.buyable.count > 1 ? 'are' : 'is'} open to join${u.buyable.price ? ` for ${fmtMoney(u.buyable.price)}${u.buyable.count > 1 ? ' each' : ''}` : ''}`);
    }
    if (u.next) {
      const n = u.next;
      parts.push(`<b>${fmtNum(u.energyTrained)}</b> energy trained · ${escapeHtml(n.name)} ${n.count > 1 ? 'open' : 'opens'} at ${fmtNum(n.required)} · <b>${fmtNum(n.toGo)} to go</b> (${n.pct}%${n.toGo > 0 ? ` · ~${n.daysNatural}d of natural Energy` : ''}${n.price ? ` · then ${fmtMoney(n.price)}${n.count > 1 ? ' each' : ''} to join` : ''})`);
    } else if (u.energyTrained > 0) {
      parts.push(`<b>${fmtNum(u.energyTrained)}</b> energy trained${u.buyable ? '' : ' · every gym is open'}`);
    }
    return parts.join(' · ');
  }

  function fmtCompactMoney(n) {
    if (n === null || n === undefined || isNaN(n)) return '$0';
    const abs = Math.abs(Number(n));
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + '$' + (abs / 1e9).toFixed(2) + 'B';
    if (abs >= 1e6) return sign + '$' + (abs / 1e6).toFixed(2) + 'M';
    if (abs >= 1e4) return sign + '$' + (abs / 1e3).toFixed(1) + 'k';
    return fmtMoney(n);
  }

  function fmtDuration(ms) {
    if (!ms || ms <= 0) return 'Ready';
    const totalSec = Math.ceil(ms / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  function fmtClockTime(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '—';
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Navigate within MeowStreets React SPA without full page reload (Rule 2 safe: navigation only)
  function navigateSpa(path) {
    if (!path) return;
    const cleanPath = path.startsWith('/') ? path : '/' + path;
    // Prefer clicking the existing sidebar nav link so React Router handles state transitions naturally
    const navLink = document.querySelector(`aside.sidebar nav.side-nav a.link-button[href="${cleanPath}"]`);
    if (navLink) {
      navLink.click();
      return;
    }
    if (window.location.pathname !== cleanPath) {
      window.history.pushState({}, '', cleanPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }

  // Safely set a React 18 controlled input's value (user still manually clicks Buy/Submit)
  function setReactInputValue(inputEl, newValue) {
    if (!inputEl) return;
    const proto = Object.getPrototypeOf(inputEl);
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value') ||
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (descriptor && descriptor.set) {
      descriptor.set.call(inputEl, String(newValue));
    } else {
      inputEl.value = String(newValue);
    }
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    inputEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Generate an inline SVG sparkline & min/max chart for Shop Prices, Stocks, or Net Worth
  function renderSvgSparkline(points, opts = {}) {
    const width = opts.width || 240;
    const height = opts.height || 54;
    const stroke = opts.stroke || '#F5C542';
    const fill = opts.fill || 'rgba(245, 197, 66, 0.14)';
    const refValue = opts.refValue || null;

    if (!Array.isArray(points) || points.length === 0) {
      return `<div class="hat-spark-empty">No history points recorded yet</div>`;
    }

    const vals = points.map(p => Number(typeof p === 'object' ? p.v : p)).filter(v => !isNaN(v));
    if (vals.length === 0) {
      return `<div class="hat-spark-empty">No numeric points</div>`;
    }
    if (vals.length === 1) {
      vals.push(vals[0]);
    }

    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    if (refValue !== null && !isNaN(refValue)) {
      minV = Math.min(minV, Number(refValue));
      maxV = Math.max(maxV, Number(refValue));
    }
    const range = maxV - minV || 1;
    const padX = 4;
    const padY = 6;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const coords = vals.map((v, i) => {
      const x = padX + (i / (vals.length - 1)) * innerW;
      const y = padY + innerH - ((v - minV) / range) * innerH;
      return [x.toFixed(1), y.toFixed(1)];
    });

    const polyline = coords.map(c => c.join(',')).join(' ');
    const areaPoints = `${padX},${height - padY} ${polyline} ${width - padX},${height - padY}`;
    const lastCoord = coords[coords.length - 1];

    let refLineSvg = '';
    if (refValue !== null && !isNaN(refValue)) {
      const refY = (padY + innerH - ((Number(refValue) - minV) / range) * innerH).toFixed(1);
      refLineSvg = `<line x1="${padX}" y1="${refY}" x2="${width - padX}" y2="${refY}" stroke="#713BA6" stroke-width="1" stroke-dasharray="3 2" />`;
    }

    return `<svg class="hat-sparkline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <polygon points="${areaPoints}" fill="${fill}" />
      ${refLineSvg}
      <polyline points="${polyline}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lastCoord[0]}" cy="${lastCoord[1]}" r="2.6" fill="${stroke}" stroke="#19171F" stroke-width="1" />
    </svg>`;
  }

  /* ==========================================================================
   * 3. MULTI-CHANNEL ALERT ENGINE & CUSTOM AUDIO (HISS / CHIME / MUTE)
   * ========================================================================== */

  // MeowStreets' CSP (default-src 'self', no media-src) blocks <audio> with data:/blob: sources,
  // so the hiss is decoded and played through the Web Audio API, which media-src does not govern.
  // One shared AudioContext is reused for both the hiss and the chime.
  function getAudioCtx() {
    if (HAT.audioCtx) return HAT.audioCtx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    HAT.audioCtx = new AudioCtx();
    return HAT.audioCtx;
  }

  // Browsers keep an AudioContext suspended until a user gesture; resume it on the first one.
  function installAudioUnlock() {
    const unlock = () => {
      const ctx = getAudioCtx();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      loadHissBuffer().catch(() => {});
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
  }

  function loadHissBuffer() {
    if (HAT.hissBufferPromise) return HAT.hissBufferPromise;
    const ctx = getAudioCtx();
    if (!ctx) return Promise.reject(new Error('Web Audio unavailable'));
    HAT.hissBufferPromise = (async () => {
      const b64 = EMBEDDED_HISS_MP3_URI.slice(EMBEDDED_HISS_MP3_URI.indexOf(',') + 1);
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      // Callback form keeps older Safari happy; promise form covers everything else.
      return await new Promise((resolve, reject) => {
        const p = ctx.decodeAudioData(bytes.buffer, resolve, reject);
        if (p && typeof p.then === 'function') p.then(resolve, reject);
      });
    })();
    HAT.hissBufferPromise.catch(() => { HAT.hissBufferPromise = null; });
    return HAT.hissBufferPromise;
  }

  async function playHiss(vol) {
    const ctx = getAudioCtx();
    if (!ctx) throw new Error('Web Audio unavailable');
    if (ctx.state === 'suspended') {
      try { await ctx.resume(); } catch (e) { /* still suspended until a gesture */ }
    }
    const buffer = await loadHissBuffer();
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffer;
    gain.gain.value = vol;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  function playAlertSound(forceMode = null) {
    const mode = forceMode || HAT.settings.audioMode || 'chime';
    if (mode === 'mute') return;

    const vol = Math.max(0, Math.min(1, Number(HAT.settings.audioVolume ?? 0.75)));

    if (mode === 'hiss') {
      playHiss(vol).catch(err => {
        console.warn('[HissAndTell] hiss playback failed, falling back to chime', err);
        playSynthesizedChime(vol);
      });
    } else if (mode === 'chime') {
      playSynthesizedChime(vol);
    }
  }

  function playSynthesizedChime(vol = 0.75) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const notes = [587.33, 880.0, 1174.66]; // D5 -> A5 -> D6 shiny hoard chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.05, vol * 0.35), now + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.3);
      });
    } catch (e) {
      // Ignore WebAudio restrictions
    }
  }

  function sendDesktopNotification(title, body, linkPath = '/') {
    const fullTitle = `🐦‍⬛ Hiss & Tell · ${title}`;
    if (typeof GM_notification === 'function') {
      try {
        GM_notification({
          title: fullTitle,
          text: body,
          timeout: 7000,
          onclick: () => {
            window.focus();
            if (linkPath) navigateSpa(linkPath);
          }
        });
        return;
      } catch (e) {
        // Fallback to Notification API
      }
    }
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        const n = new Notification(fullTitle, { body });
        n.onclick = () => {
          window.focus();
          if (linkPath) navigateSpa(linkPath);
        };
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(perm => {
          if (perm === 'granted') {
            const n = new Notification(fullTitle, { body });
            n.onclick = () => {
              window.focus();
              if (linkPath) navigateSpa(linkPath);
            };
          }
        });
      }
    }
  }

  function updateDocumentTitleAlertBadge() {
    const rawTitle = document.title.replace(/^\[Alert(?:\s*·\s*\d+)?\]\s*/i, '');
    const unreadCount = HAT.alerts.filter(a => !a.read).length;
    if (HAT.settings.titleAlertPrefix && unreadCount > 0) {
      const nextTitle = `[Alert · ${unreadCount}] ${rawTitle}`;
      if (document.title !== nextTitle) {
        document.title = nextTitle;
      }
    } else if (document.title !== rawTitle) {
      document.title = rawTitle;
    }
  }

  /**
   * Trigger a Multi-Channel Alert with Late Reminder Flagging
   * @param {Object} opts
   * @param {string} opts.dedupeKey - Unique key so we don't spam the same timer expiry
   * @param {string} opts.title - Short alert headline
   * @param {string} opts.body - Detailed message
   * @param {string} opts.category - 'timer' | 'overflow' | 'shop' | 'crew' | 'mews' | 'test'
   * @param {string} opts.severity - 'gold' | 'emerald' | 'red' | 'purple'
   * @param {string} opts.linkPath - Quick-jump SPA route (e.g. '/purrse', '/cat-tree', '/crew')
   * @param {string} opts.linkLabel - Button label (e.g. 'Open Purrse')
   * @param {number} [opts.dueAt] - Target expiry timestamp for Late Reminder Flagging
   */
  function triggerAlert(opts) {
    const now = Date.now();
    const dedupeKey = opts.dedupeKey || `${opts.category}_${opts.title}_${ Math.floor(now / 60000) }`;

    if (opts.dedupeKey) {
      // Re-read the shared copy so a key fired by another open tab suppresses this one
      // (one sound / notification / alert entry no matter how many tabs are open).
      HAT.firedKeys = Object.assign({}, HAT.firedKeys, loadJsonShared(STORAGE_KEYS.FIRED_KEYS, {}));
      if (HAT.firedKeys[dedupeKey]) {
        return; // Already fired for this specific timer/event
      }
      HAT.firedKeys[dedupeKey] = now;
      // Prune old fired keys (> 48h). Values here are always fire timestamps.
      const cutoff = now - 48 * 3600 * 1000;
      for (const k of Object.keys(HAT.firedKeys)) {
        if (!(Number(HAT.firedKeys[k]) >= cutoff)) delete HAT.firedKeys[k];
      }
      saveJson(STORAGE_KEYS.FIRED_KEYS, HAT.firedKeys);
    }

    // Merge in alerts other tabs may have added since our last storage event
    const sharedAlerts = loadJsonShared(STORAGE_KEYS.ALERTS_LIST, null);
    if (Array.isArray(sharedAlerts)) HAT.alerts = sharedAlerts;

    // Late Reminder Flagging: check if timer expired > 65s ago (e.g. while tab was asleep/suspended)
    let isLate = false;
    let lateByMs = 0;
    if (opts.dueAt && now - opts.dueAt > 65000) {
      isLate = true;
      lateByMs = now - opts.dueAt;
    }

    const alertItem = {
      id: 'al_' + now + '_' + Math.random().toString(36).slice(2, 7),
      dedupeKey,
      title: opts.title,
      body: opts.body,
      category: opts.category || 'timer',
      severity: isLate ? 'red' : (opts.severity || 'gold'),
      linkPath: opts.linkPath || '/',
      linkLabel: opts.linkLabel || 'Inspect',
      createdAt: now,
      dueAt: opts.dueAt || now,
      isLate,
      lateByMs,
      read: false
    };

    HAT.alerts.unshift(alertItem);
    if (HAT.alerts.length > 60) {
      HAT.alerts.length = 60;
    }
    saveJson(STORAGE_KEYS.ALERTS_LIST, HAT.alerts);

    // 1. Audio Channel
    playAlertSound();

    // 2. Desktop Notification Channel
    if (HAT.settings.desktopNotifications) {
      const latePrefix = isLate ? `[OVERDUE by ${fmtDuration(lateByMs)}] ` : '';
      sendDesktopNotification(alertItem.title, latePrefix + alertItem.body, alertItem.linkPath);
    }

    // 3. Document Title Prefix
    updateDocumentTitleAlertBadge();

    // 4. Floating Toast Card
    if (HAT.settings.toastPopups) {
      showAlertToast(alertItem);
    }

    // 5. Refresh UI badges & drawer
    refreshAllUI(true);
  }

  function showAlertToast(alertItem) {
    let container = document.getElementById('hat-toast-container');
    if (!container) return;
    // Phone layout: one card at a time so toasts never stack over the game
    if (isCompactLayout()) container.querySelectorAll('.hat-toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = `hat-toast hat-sev-${alertItem.severity}`;
    const lateBadge = alertItem.isLate
      ? `<span class="hat-badge hat-badge-red">OVERDUE · ${fmtDuration(alertItem.lateByMs)} late</span>`
      : '';

    toast.innerHTML = `
      <div class="hat-toast-head">
        <span class="hat-toast-icon">${CROW_ICONS.mini}</span>
        <strong class="hat-toast-title">${escapeHtml(alertItem.title)}</strong>
        ${lateBadge}
        <button type="button" class="hat-toast-close" aria-label="Dismiss">×</button>
      </div>
      <div class="hat-toast-body">${escapeHtml(alertItem.body)}</div>
      <div class="hat-toast-foot">
        <button type="button" class="hat-btn hat-btn-xs hat-btn-gold hat-toast-go">${escapeHtml(alertItem.linkLabel)} →</button>
        <small class="hat-muted">${fmtClockTime(alertItem.createdAt)}</small>
      </div>
    `;

    toast.querySelector('.hat-toast-close').addEventListener('click', () => toast.remove());
    toast.querySelector('.hat-toast-go').addEventListener('click', () => {
      alertItem.read = true;
      saveJson(STORAGE_KEYS.ALERTS_LIST, HAT.alerts);
      updateDocumentTitleAlertBadge();
      navigateSpa(alertItem.linkPath);
      toast.remove();
      refreshAllUI();
    });

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 9500);
  }

  /* ==========================================================================
   * 4. STATE INGESTION, POLLER, CROSS-TAB LOCK & ANALYTICS RECORDERS
   * ========================================================================== */

  function calculateNetWorth(st = HAT.gameState) {
    if (!st || !st.player) {
      return { cash: 0, bank: 0, deposits: 0, stocks: 0, inventory: 0, total: 0 };
    }
    const cash = Number(st.player.cash || 0);
    const bank = Number(st.player.bank || 0);

    let deposits = 0;
    if (Array.isArray(st.deposits)) {
      for (const dep of st.deposits) {
        if (dep && dep.status !== 'broken') {
          deposits += Number(dep.amount || 0);
        }
      }
    }

    let stocks = 0;
    if (st.stocks && Array.isArray(st.stocks.companies)) {
      for (const co of st.stocks.companies) {
        stocks += Number(co.shares || 0) * Number(co.price || 0);
      }
    }

    let inventory = 0;
    const itemMap = {};
    if (Array.isArray(st.items)) {
      for (const it of st.items) {
        itemMap[it.id] = it;
      }
    }
    if (Array.isArray(st.inventory)) {
      for (const inv of st.inventory) {
        const meta = itemMap[inv.item];
        const unitVal = meta ? Number(meta.sellPrice || meta.sellBack || meta.price || meta.reference_price || 0) : 0;
        inventory += Number(inv.quantity || 0) * unitVal;
      }
    }

    const total = cash + bank + deposits + stocks + inventory;
    return { cash, bank, deposits, stocks, inventory, total };
  }

  // Compute live bars (extrapolated using regen rate since last state snapshot)
  function getLiveVitals(st = HAT.gameState) {
    const now = Date.now();
    if (!st || !st.player) {
      return {
        energy: { cur: 0, cap: 150, rate: 0.5, fullAt: 0, msToFull: 0, pct: 0 },
        nerve: { cur: 0, cap: 60, rate: 0.2, fullAt: 0, msToFull: 0, pct: 0 },
        happiness: { cur: 0, cap: 150, rate: 1.0, fullAt: 0, msToFull: 0, pct: 0 },
        health: { cur: 0, cap: 150, rate: 1.4, fullAt: 0, msToFull: 0, pct: 0 }
      };
    }

    const baseTime = Number(st._hatFetchedAt || st.serverTime || now);
    const elapsedMin = Math.max(0, (now - baseTime) / 60000);
    const p = st.player;
    const caps = st.caps || {};
    const regen = st.regen || {};

    function calcPool(key, defaultCap, defaultRate) {
      const cap = Number(caps[key] || p[key + '_cap'] || defaultCap);
      const rawCur = Number(p[key] ?? 0);
      const rate = Number(regen[key] || defaultRate); // points per minute
      const cur = rawCur >= cap ? rawCur : Math.min(cap, Math.floor(rawCur + elapsedMin * rate));
      const missing = Math.max(0, cap - (rawCur + elapsedMin * rate));
      const msToFull = missing > 0 && rate > 0 ? Math.round((missing / rate) * 60000) : 0;
      const fullAt = msToFull > 0 ? now + msToFull : 0;
      const pct = cap > 0 ? Math.min(100, Math.round((cur / cap) * 100)) : 0;
      return { cur, cap, rate, fullAt, msToFull, pct };
    }

    return {
      energy: calcPool('energy', 150, 0.5),
      nerve: calcPool('nerve', 60, 0.2),
      happiness: calcPool('happiness', 150, 1.0),
      health: calcPool('health', 150, 1.4)
    };
  }

  function reloadSharedRecorders() {
    HAT.priceHistory = loadJsonShared(STORAGE_KEYS.PRICE_HISTORY, HAT.priceHistory) || {};
    HAT.stockHistory = loadJsonShared(STORAGE_KEYS.STOCK_HISTORY, HAT.stockHistory) || {};
    HAT.netWorthHistory = loadJsonShared(STORAGE_KEYS.NET_WORTH_HISTORY, HAT.netWorthHistory) || [];
    HAT.crimeLog = loadJsonShared(STORAGE_KEYS.CRIME_LOG, HAT.crimeLog) || { byCrime: {}, recent: [] };
    HAT.dailyTallies = loadJsonShared(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies) || HAT.dailyTallies;
  }

  /* ---- Today's longest crew chain (the day rolls over at 00:00 UTC) ----
   * Once the day's longest chain has died, a new shorter chain doesn't need saving until it
   * passes that mark. Source of truth is the game's crew data (/api/crew?id=…, the same data the
   * Crew page's Chain window shows): `chainBestToday` (includes the live chain) and
   * `milestonesPaid`. We read it whenever the game's own page fetches it, and at most once a
   * minute when a chain is about to die. As a fallback, we keep the highest `crew.chainToday`
   * seen in /api/state today.
   */
  function utcDayKey(ts) {
    return new Date(ts).toISOString().slice(0, 10);
  }

  function getChainDayBest(now = Date.now()) {
    const cache = HAT._chainDayBest;
    let rec = cache && (now - cache.loadedAt) < 5000 ? cache.rec : null;
    if (!rec) {
      rec = loadJson(STORAGE_KEYS.CHAIN_DAY_BEST, null);
      HAT._chainDayBest = { rec, loadedAt: now };
    }
    if (!rec || rec.day !== utcDayKey(now)) return { day: utcDayKey(now), best: 0, source: '', paid: [], crewAt: 0 };
    return rec;
  }

  function saveChainDayRec(rec, now) {
    saveJson(STORAGE_KEYS.CHAIN_DAY_BEST, rec);
    HAT._chainDayBest = { rec, loadedAt: now };
  }

  // From the game's crew data: authoritative, may lower what we tracked.
  function ingestCrewInfo(data, now = Date.now()) {
    if (!data || typeof data !== 'object' || data.chainBestToday == null) return;
    const best = Math.max(0, Math.floor(Number(data.chainBestToday) || 0));
    const paid = Array.isArray(data.milestonesPaid) ? data.milestonesPaid.map(Number).filter(Boolean) : [];
    const prev = getChainDayBest(now);
    saveChainDayRec({ day: utcDayKey(now), best, source: 'crew', paid, crewAt: now }, now);
    if (prev.best !== best || prev.source !== 'crew' || String(prev.paid) !== String(paid)) {
      try { refreshAllUI(true); } catch (e) { /* UI not mounted yet */ }
    }
  }

  // From /api/state: only ever raises the day's best (chainToday = live chain's links since 00:00 UTC).
  function trackCrewChainDayBest(st, now) {
    const crew = st && st.crew;
    if (!crew || typeof crew !== 'object') return;
    if (!(Number(crew.chainEndsAt || 0) > now)) return; // only a live chain counts
    const n = Math.floor(Number(crew.chainToday != null ? crew.chainToday : crew.chain) || 0);
    const cur = getChainDayBest(now);
    if (n > cur.best) saveChainDayRec(Object.assign({}, cur, { best: n, source: cur.source === 'crew' ? 'crew+seen' : 'seen' }), now);
  }

  // Returns true while a fresh read is pending (so the caller can hold its alert briefly).
  function refreshCrewChainInfoIfStale() {
    const now = Date.now();
    const rec = getChainDayBest(now);
    if (now - (rec.crewAt || 0) < 3 * 60000) return false;
    if (HAT._crewInfoPending) return now - HAT._crewInfoPending < 8000;
    if (now - (HAT._crewInfoLastTry || 0) < 60000) return false; // tried recently and failed: don't hammer
    const crewId = HAT.gameState && HAT.gameState.crew && HAT.gameState.crew.id;
    if (!crewId) return false;
    HAT._crewInfoPending = now;
    HAT._crewInfoLastTry = now;
    const rawFetch = HAT.rawFetch || pageWin.fetch;
    Promise.resolve()
      .then(() => rawFetch.call(pageWin, `/api/crew?id=${encodeURIComponent(crewId)}`, { method: 'GET', credentials: 'same-origin', headers: { 'Accept': 'application/json' } }))
      .then(res => (res && res.ok ? res.json() : null))
      .then(data => ingestCrewInfo(data))
      .catch(() => {})
      .then(() => { HAT._crewInfoPending = 0; });
    return true;
  }

  function getPathEntry(obj, pathStr) {
    if (!obj || typeof obj !== 'object') return { ok: false };
    const parts = pathStr.split('.');
    const leaf = parts.pop();
    let cur = obj;
    for (const seg of parts) {
      if (!cur || typeof cur !== 'object') return { ok: false };
      cur = cur[seg];
    }
    if (!cur || typeof cur !== 'object') return { ok: false };
    const present = Array.isArray(cur)
      ? cur[leaf] !== null && cur[leaf] !== undefined
      : Object.prototype.hasOwnProperty.call(cur, leaf) && cur[leaf] !== undefined;
    return present ? { ok: true, value: cur[leaf] } : { ok: false };
  }

  function setPathValue(obj, pathStr, value) {
    if (!obj || typeof obj !== 'object') return false;
    const parts = pathStr.split('.');
    const leaf = parts.pop();
    let cur = obj;
    for (const seg of parts) {
      if (!cur[seg] || typeof cur[seg] !== 'object') {
        cur[seg] = {};
      }
      cur = cur[seg];
    }
    cur[leaf] = value;
    return true;
  }

  function cloneJsonSafe(val) {
    if (val === null || val === undefined || typeof val !== 'object') return val;
    try {
      return JSON.parse(JSON.stringify(val));
    } catch (e) {
      return val;
    }
  }

  function isStateComplete(st) {
    return Boolean(st && st.player && Array.isArray(st.gyms) && Array.isArray(st.items) && Array.isArray(st.crimes));
  }

  // MeowStreets' /api/state and /api/action responses use X-Meow-Have + `_h` section hashes
  // to omit unchanged sections (gyms, items, crimes, stocks, etc.). Re-hydrate omitted paths
  // from our cached state so delta responses never wipe out overlay data.
  function rehydrateDeltaState(stateObj, prevState) {
    const incomingHashes = stateObj && stateObj._h && typeof stateObj._h === 'object' ? stateObj._h : null;
    if (!incomingHashes) {
      // Legacy full response or cross-tab storage: preserve core sections if somehow missing
      if (prevState && typeof prevState === 'object') {
        for (const key of ['gyms', 'items', 'crimes', 'stocks']) {
          if (stateObj[key] === undefined && prevState[key] !== undefined) {
            stateObj[key] = cloneJsonSafe(prevState[key]);
          }
        }
      }
      return { needsFullSync: false };
    }

    const prevHashes = (prevState && prevState._hatHashes && typeof prevState._hatHashes === 'object')
      ? prevState._hatHashes
      : {};
    let sharedState = null;
    let sharedLoaded = false;
    const getShared = () => {
      if (!sharedLoaded) {
        sharedLoaded = true;
        sharedState = loadJsonShared(STORAGE_KEYS.STATE_CACHE, null);
      }
      return sharedState;
    };

    const resolvedHashes = {};
    let needsFullSync = false;

    for (const [pathStr, hash] of Object.entries(incomingHashes)) {
      const incoming = getPathEntry(stateObj, pathStr);
      if (incoming.ok) {
        resolvedHashes[pathStr] = hash;
        continue;
      }

      // Section omitted by server because the client already has `hash`
      const cached = getPathEntry(prevState, pathStr);
      if (cached.ok && prevHashes[pathStr] === hash) {
        setPathValue(stateObj, pathStr, cloneJsonSafe(cached.value));
        resolvedHashes[pathStr] = hash;
        continue;
      }

      const shared = getShared();
      const sharedHashes = (shared && shared._hatHashes && typeof shared._hatHashes === 'object') ? shared._hatHashes : {};
      const sharedCached = getPathEntry(shared, pathStr);
      if (sharedCached.ok && sharedHashes[pathStr] === hash) {
        setPathValue(stateObj, pathStr, cloneJsonSafe(sharedCached.value));
        resolvedHashes[pathStr] = hash;
        continue;
      }

      // Hash not in our cache yet (e.g. game fetched initial state before our hook ran).
      // Keep the best available previous copy so overlays stay visible while we fetch once.
      if (cached.ok) {
        setPathValue(stateObj, pathStr, cloneJsonSafe(cached.value));
      } else if (sharedCached.ok) {
        setPathValue(stateObj, pathStr, cloneJsonSafe(sharedCached.value));
      }
      needsFullSync = true;
    }

    delete stateObj._h;
    stateObj._hatHashes = resolvedHashes;
    return { needsFullSync };
  }

  function requestFullStateSync() {
    const now = Date.now();
    if (HAT.fullSyncPending) return;
    if (now - (HAT.lastFullSyncAt || 0) < 30000) return;
    if (HAT.pollBackoffStep > 0 && now < HAT.nextPollAllowedAt) return;
    HAT.lastFullSyncAt = now;
    HAT.fullSyncPending = true;
    setTimeout(async () => {
      try {
        await pollStateWithCrossTabLock(true);
      } finally {
        HAT.fullSyncPending = false;
      }
    }, 250);
  }

  // Server-authoritative daily cap for a consumable (from state.rules) with local fallback
  function getServerDailyCap(itemId, st = HAT.gameState) {
    const rules = st && st.rules && typeof st.rules === 'object' ? st.rules : null;
    if (rules) {
      if (Array.isArray(rules.dailyCapExempt) && rules.dailyCapExempt.includes(itemId)) return 0;
      if (rules.dailyCapFor && rules.dailyCapFor[itemId] != null) return Number(rules.dailyCapFor[itemId]) || 0;
      if (rules.dailyConsumableCap != null) return Number(rules.dailyConsumableCap) || 0;
    }
    return HAT.settings.dailyCaps[itemId] || null;
  }

  // Live Trading market fees from state.modifiers / state.anonListing (with sensible fallbacks)
  function getTradingFeeConfig(st = HAT.gameState) {
    const rawStd = Number(st?.modifiers?.feeRate);
    const standardPct = Number.isFinite(rawStd) && rawStd > 0
      ? +(rawStd * 100).toFixed(2)
      : Number(HAT.settings.tradingFeePercent || 2);
    const rawAnonList = Number(st?.anonListing?.listRate);
    const rawAnonSale = Number(st?.anonListing?.saleRate);
    const anonListPct = Number.isFinite(rawAnonList) && rawAnonList >= 0 ? +(rawAnonList * 100).toFixed(2) : 2;
    const anonSalePct = Number.isFinite(rawAnonSale) && rawAnonSale >= 0 ? +(rawAnonSale * 100).toFixed(2) : 8;
    const anonTotalPct = +(anonListPct + anonSalePct).toFixed(2);
    return { standardPct, anonListPct, anonSalePct, anonTotalPct };
  }

  // Ingest /api/stocks/chart?range=... ({ points: { [companyId]: [[ts, price], ...] } })
  function ingestStocksChart(data) {
    if (!data || !data.points || typeof data.points !== 'object') return;
    reloadSharedRecorders();
    let changed = false;
    for (const [coId, rawPts] of Object.entries(data.points)) {
      if (!coId || !Array.isArray(rawPts) || rawPts.length === 0) continue;
      if (!HAT.stockHistory[coId]) {
        HAT.stockHistory[coId] = { high: 0, low: 0, points: [] };
      }
      const entry = HAT.stockHistory[coId];
      const byTs = new Map();
      for (const p of (entry.points || [])) {
        if (p && Number(p.v) > 0) byTs.set(Number(p.t), Number(p.v));
      }
      for (const pair of rawPts) {
        if (!Array.isArray(pair) || pair.length < 2) continue;
        const t = Number(pair[0]);
        const v = Number(pair[1]);
        if (!Number.isFinite(t) || !Number.isFinite(v) || v <= 0) continue;
        byTs.set(t, v);
        if (!entry.high || v > entry.high) entry.high = v;
        if (!entry.low || v < entry.low) entry.low = v;
      }
      const sorted = Array.from(byTs.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([t, v]) => ({ t, v }));
      if (sorted.length > 60) {
        // Keep up to 60 evenly spaced points (always preserving the earliest & latest)
        const step = (sorted.length - 1) / 59;
        const sampled = [];
        for (let i = 0; i < 60; i++) sampled.push(sorted[Math.round(i * step)]);
        entry.points = sampled;
      } else {
        entry.points = sorted;
      }
      changed = true;
    }
    if (changed) {
      saveJson(STORAGE_KEYS.STOCK_HISTORY, HAT.stockHistory);
      try {
        refreshAllUI(true);
        applyPageEnhancements();
      } catch (e) { /* UI not mounted yet */ }
    }
  }

  function ingestGameState(rawState, source = 'fetch') {
    if (!rawState || typeof rawState !== 'object') return;
    // Some action responses wrap state inside `.state`
    const stateObj = rawState.player ? rawState : (rawState.state && rawState.state.player ? rawState.state : null);
    if (!stateObj) return;

    const { needsFullSync } = rehydrateDeltaState(stateObj, HAT.gameState);

    const now = Date.now();
    stateObj._hatFetchedAt = now;
    HAT.gameState = stateObj;
    HAT.lastStateTimestamp = now;
    HAT.pollBackoffStep = 0;

    if (source !== 'storage') {
      saveJson(STORAGE_KEYS.STATE_CACHE, stateObj);
    }

    if (needsFullSync && source !== 'poller' && source !== 'storage') {
      requestFullStateSync();
    }

    // Other tabs append to the same histories; start from the shared copy so the last
    // writer doesn't clobber points recorded elsewhere.
    reloadSharedRecorders();
    ensureDailyTalliesDate();
    trackCrewChainDayBest(stateObj, now);

    // 1. Sync server-authoritative usedToday & usedUp daily status
    let talliesChanged = false;
    if (stateObj.usedToday && typeof stateObj.usedToday === 'object') {
      for (const [itemId, count] of Object.entries(stateObj.usedToday)) {
        const n = Math.max(0, Number(count) || 0);
        if (HAT.dailyTallies.counts[itemId] !== n) {
          HAT.dailyTallies.counts[itemId] = n;
          talliesChanged = true;
        }
      }
    }
    if (Array.isArray(stateObj.usedUp)) {
      for (const itemId of stateObj.usedUp) {
        const cap = getServerDailyCap(itemId, stateObj) || HAT.settings.dailyCaps[itemId] || 10;
        if (cap > 0 && (HAT.dailyTallies.counts[itemId] || 0) < cap) {
          HAT.dailyTallies.counts[itemId] = cap;
          talliesChanged = true;
        }
      }
    }
    if (talliesChanged) {
      saveJson(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies);
    }

    // 2. Record Shop Price History & Check Price Targets / Drops
    if (Array.isArray(stateObj.items)) {
      let historyChanged = false;
      for (const it of stateObj.items) {
        if (!it || !it.id || !it.price) continue;
        const price = Number(it.price);
        if (!HAT.priceHistory[it.id]) {
          HAT.priceHistory[it.id] = [];
        }
        const arr = HAT.priceHistory[it.id];
        const last = arr[arr.length - 1];
        if (!last || last.v !== price || now - last.t > 1800000) {
          arr.push({ t: now, v: price });
          if (arr.length > 60) arr.shift();
          historyChanged = true;
        }

        // Check user price target or major drop below reference_price
        if (HAT.settings.alertPriceDrops) {
          const target = Number(HAT.priceTargets[it.id] || 0);
          const ref = Number(it.reference_price || 0);
          if (target > 0 && price <= target) {
            triggerAlert({
              dedupeKey: `shop_target_${it.id}_${price}_${getServerDateKey(now)}`,
              title: `Shop Target Hit: ${it.name}`,
              body: `${it.name} is now ${fmtMoney(price)} at Whiskers & Co. (Your target: ≤ ${fmtMoney(target)}).`,
              category: 'shop',
              severity: 'emerald',
              linkPath: '/whiskers',
              linkLabel: 'Visit Whiskers & Co.'
            });
          } else if (ref > 0 && price <= ref * 0.85) {
            const pctDrop = Math.round(((ref - price) / ref) * 100);
            triggerAlert({
              dedupeKey: `shop_drop_${it.id}_${price}_${getServerDateKey(now)}`,
              title: `Bargain Alert: ${it.name} (-${pctDrop}%)`,
              body: `${it.name} dropped to ${fmtMoney(price)} (Reference: ${fmtMoney(ref)}). Shiny profit awaits!`,
              category: 'shop',
              severity: 'gold',
              linkPath: '/whiskers',
              linkLabel: 'Grab at Whiskers'
            });
          }
        }
      }
      if (historyChanged) {
        saveJson(STORAGE_KEYS.PRICE_HISTORY, HAT.priceHistory);
      }
    }

    // 3. Record Stock Market Trend & High/Low History
    if (stateObj.stocks && Array.isArray(stateObj.stocks.companies)) {
      let stocksChanged = false;
      for (const co of stateObj.stocks.companies) {
        if (!co || !co.id || !co.price) continue;
        const price = Number(co.price);
        if (!HAT.stockHistory[co.id]) {
          HAT.stockHistory[co.id] = { high: price, low: price, points: [] };
        }
        const entry = HAT.stockHistory[co.id];
        if (price > (entry.high || 0)) { entry.high = price; stocksChanged = true; }
        if (!entry.low || price < entry.low) { entry.low = price; stocksChanged = true; }

        // Seed from stateObj.stocks.history if points are sparse
        if (entry.points.length < 3 && Array.isArray(stateObj.stocks.history)) {
          const histForCo = stateObj.stocks.history.filter(h => h.company === co.id);
          for (const h of histForCo) {
            const pVal = Number(h.price);
            if (pVal > 0) {
              entry.points.push({ t: h.at || now, v: pVal });
              if (pVal > entry.high) entry.high = pVal;
              if (pVal < entry.low) entry.low = pVal;
            }
          }
          if (entry.points.length > 60) entry.points = entry.points.slice(-60);
          stocksChanged = true;
        }

        const lastPt = entry.points[entry.points.length - 1];
        if (!lastPt || lastPt.v !== price || now - lastPt.t > 900000) {
          entry.points.push({ t: now, v: price });
          if (entry.points.length > 60) entry.points.shift();
          stocksChanged = true;
        }
      }
      if (stocksChanged) {
        saveJson(STORAGE_KEYS.STOCK_HISTORY, HAT.stockHistory);
      }
    }

    // 4. Record Net Worth History Snapshot
    const nw = calculateNetWorth(stateObj);
    if (nw.total > 0) {
      const lastNw = HAT.netWorthHistory[HAT.netWorthHistory.length - 1];
      if (!lastNw || Math.abs(lastNw.v - nw.total) >= 50 || now - lastNw.t > 1800000) {
        HAT.netWorthHistory.push({ t: now, v: nw.total, cash: nw.cash, bank: nw.bank, stocks: nw.stocks, inv: nw.inventory });
        if (HAT.netWorthHistory.length > 80) HAT.netWorthHistory.shift();
        saveJson(STORAGE_KEYS.NET_WORTH_HISTORY, HAT.netWorthHistory);
      }
    }

    // 5. Sync Crime Attempts & Successes from server state
    if (Array.isArray(stateObj.crimes)) {
      let crimeChanged = false;
      for (const c of stateObj.crimes) {
        if (!c || !c.id) continue;
        if (!HAT.crimeLog.byCrime[c.id]) {
          HAT.crimeLog.byCrime[c.id] = {
            id: c.id,
            name: c.name,
            cost: c.cost || 1,
            attempts: Number(c.attempts || 0),
            successes: Number(c.successes || 0),
            critFails: 0,
            totalCash: 0,
            recordedRuns: 0
          };
          crimeChanged = true;
        } else {
          const rec = HAT.crimeLog.byCrime[c.id];
          rec.name = c.name || rec.name;
          rec.cost = c.cost || rec.cost;
          if (Number(c.attempts || 0) > rec.attempts) {
            rec.attempts = Number(c.attempts);
            crimeChanged = true;
          }
          if (Number(c.successes || 0) > rec.successes) {
            rec.successes = Number(c.successes);
            crimeChanged = true;
          }
        }
      }
      if (crimeChanged) {
        saveJson(STORAGE_KEYS.CRIME_LOG, HAT.crimeLog);
      }
    }

    // 6. Check Mews Unread Events
    if (HAT.settings.alertMewsUnread && Array.isArray(stateObj.events) && Number(stateObj.mewsUnread || 0) > 0) {
      const newest = stateObj.events[0];
      if (newest && newest.id) {
        triggerAlert({
          dedupeKey: `mews_event_${newest.id}`,
          title: `New Mews (${stateObj.mewsUnread} unread)`,
          body: newest.body || `New ${newest.kind || 'city'} event recorded in The Mews.`,
          category: 'mews',
          severity: newest.kind === 'fight' || newest.kind === 'attack' ? 'red' : 'purple',
          linkPath: '/mews',
          linkLabel: 'Read The Mews'
        });
      }
    }

    checkTimersAndFireAlerts();
    refreshAllUI(true);
    applyPageEnhancements();
  }

  // Passively inspect user-initiated /api/action responses to tally daily consumables & crime loot
  function ingestActionResponse(reqBody, respData) {
    try {
      reloadSharedRecorders();
      ensureDailyTalliesDate();
      const payload = typeof reqBody === 'string' ? JSON.parse(reqBody) : (reqBody || {});
      const actType = payload.action || payload.type || payload.act || '';
      const itemId = payload.item || payload.id || '';

      // Track daily consumable usage (Tuna, Catnip Tea, Ball of Yarn, etc.)
      if ((actType === 'use' || actType === 'consume') && itemId) {
        HAT.dailyTallies.counts[itemId] = (HAT.dailyTallies.counts[itemId] || 0) + 1;
        saveJson(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies);
      }
      if (actType === 'cafe' || payload.cat === 'pet' || payload.cat === 'brush') {
        const sub = payload.cat || payload.kind || 'pet';
        const key = 'cafe_' + sub;
        HAT.dailyTallies.counts[key] = (HAT.dailyTallies.counts[key] || 0) + 1;
        saveJson(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies);
      }

      // Track crime outcomes if this was a crime action
      const stateAfter = respData && (respData.player ? respData : respData.state);
      if (stateAfter && stateAfter.street && stateAfter.street.last) {
        const last = stateAfter.street.last;
        const cId = last.crime || payload.crime || payload.id;
        if (cId && last.at && (!HAT.crimeLog._lastAt || HAT.crimeLog._lastAt !== last.at)) {
          HAT.crimeLog._lastAt = last.at;
          if (!HAT.crimeLog.byCrime[cId]) {
            HAT.crimeLog.byCrime[cId] = { id: cId, name: cId, cost: last.cost || 3, attempts: 0, successes: 0, critFails: 0, totalCash: 0, recordedRuns: 0 };
          }
          const rec = HAT.crimeLog.byCrime[cId];
          rec.recordedRuns = (rec.recordedRuns || 0) + 1;
          const cashWon = Number(last.cash || last.pay || 0);
          rec.totalCash = (rec.totalCash || 0) + cashWon;
          if (last.jail || last.vet || last.outcome === 'jail' || last.critical) {
            rec.critFails = (rec.critFails || 0) + 1;
          }
          HAT.crimeLog.recent.unshift({
            t: Date.now(),
            crime: cId,
            win: Boolean(last.win || last.ok || cashWon > 0),
            jail: Boolean(last.jail),
            cash: cashWon
          });
          if (HAT.crimeLog.recent.length > 35) HAT.crimeLog.recent.length = 35;
          saveJson(STORAGE_KEYS.CRIME_LOG, HAT.crimeLog);
        }
      }

      if (stateAfter) {
        ingestGameState(stateAfter, 'action');
      }
    } catch (e) {
      // Ignore parse errors
    }
  }

  /* ==========================================================================
   * 5. UNIFIED TIMERS, BOOSTER SYNC, CHORE CHECKLIST & CROSS-TAB POLLER
   * ========================================================================== */

  const ITEM_LABELS = {
    tuna: 'Premium Tuna',
    haunted_tuna: 'Haunted Tuna',
    catnip: 'Catnip Tea',
    yarn: 'Ball of Yarn',
    bandages: 'Alley Bandages',
    sunfruit: 'Sunfruit',
    vetpass: 'Vet Pass'
  };

  function getInventoryQty(itemId, st = HAT.gameState) {
    if (!st || !Array.isArray(st.inventory)) return 0;
    const found = st.inventory.find(x => x.item === itemId);
    return found ? Number(found.quantity || 0) : 0;
  }

  function getItemMeta(itemId, st = HAT.gameState) {
    if (!st || !Array.isArray(st.items)) return null;
    return st.items.find(x => x.id === itemId) || null;
  }

  // Returns all tracked timers (Consumables, Ball of Yarn, Cat Café, Companion, Crew Chain, Crew Jobs)
  function getUnifiedTimers(st = HAT.gameState) {
    const now = Date.now();
    const result = {
      consumables: [],
      yarn: { qty: 0, itemCooldownExpires: 0, companionPlayAt: 0, ready: false },
      cafe: [],
      companion: [],
      chains: [],
      crewJobs: [],
      education: null,
      deposits: [],
      shift: null,
      heist: null,
      lockout: { inJail: false, jailUntil: 0, jailRemainingMs: 0, inVet: false, vetUntil: 0, vetRemainingMs: 0, locked: false },
      inbox: { bountyOnMe: 0, tradesNeedingYou: [], meowlUnread: 0, meritsAvailable: 0, contractsReady: 0, contractsCollected: 0, contractsCap: 0 }
    };
    if (!st) return result;

    const cdMap = {};
    if (Array.isArray(st.cooldowns)) {
      for (const cd of st.cooldowns) {
        if (cd && cd.item && cd.expires) {
          cdMap[cd.item] = Number(cd.expires);
        }
      }
    }

    // 1. Consumables (always show key supplies + any active cooldowns)
    const watchedItems = ['tuna', 'catnip', 'yarn', 'bandages', 'haunted_tuna', 'sunfruit'];
    const allIds = Array.from(new Set([...watchedItems, ...Object.keys(cdMap)]));
    for (const id of allIds) {
      const expires = cdMap[id] || 0;
      const qty = getInventoryQty(id, st);
      const usedUp = Array.isArray(st.usedUp) && st.usedUp.includes(id);
      if (watchedItems.includes(id) || expires > now) {
        const serverUsed = st.usedToday && st.usedToday[id] != null ? Number(st.usedToday[id]) : null;
        const dailyCap = getServerDailyCap(id, st);
        result.consumables.push({
          id,
          name: ITEM_LABELS[id] || (getItemMeta(id, st)?.name) || id,
          expires,
          remainingMs: Math.max(0, expires - now),
          ready: expires <= now && !usedUp,
          usedUp,
          qty,
          dailyCount: serverUsed !== null && !isNaN(serverUsed) ? serverUsed : (HAT.dailyTallies.counts[id] || 0),
          dailyCap: dailyCap > 0 ? dailyCap : null
        });
      }
    }

    // 2. Ball of Yarn Dedicated Tracker
    const yarnExpires = cdMap.yarn || 0;
    const compPlayAt = Number(st.companion?.playAt || 0);
    const yarnQty = getInventoryQty('yarn', st);
    result.yarn = {
      qty: yarnQty,
      itemCooldownExpires: yarnExpires,
      itemRemainingMs: Math.max(0, yarnExpires - now),
      companionPlayAt: compPlayAt,
      companionPlayRemainingMs: Math.max(0, compPlayAt - now),
      readyToUsePurrse: yarnQty > 0 && yarnExpires <= now && !(st.usedUp || []).includes('yarn'),
      readyToPlayCompanion: Boolean(st.companion?.stray) && yarnQty > 0 && compPlayAt <= now
    };

    // 3. Cat Café Timers
    if (st.cafe) {
      if (st.cafe.pet) {
        const exp = Number(st.cafe.pet.readyAt || 0);
        result.cafe.push({
          id: 'cafe_pet',
          name: 'Cat Café · Pet the Cat',
          sub: `+${st.cafe.pet.gain || 24} Happy ($${st.cafe.pet.price || 72})`,
          expires: exp,
          remainingMs: Math.max(0, exp - now),
          ready: exp <= now,
          linkPath: '/cat-cafe'
        });
      }
      if (st.cafe.brush) {
        const exp = Number(st.cafe.brush.readyAt || 0);
        result.cafe.push({
          id: 'cafe_brush',
          name: 'Cat Café · Brush the Cat',
          sub: `+${st.cafe.brush.gain || 5} Nerve ($${st.cafe.brush.price || 50})`,
          expires: exp,
          remainingMs: Math.max(0, exp - now),
          ready: exp <= now,
          linkPath: '/cat-cafe'
        });
      }
    }

    // 4. Companion Timers
    if (st.companion && (st.companion.stray || st.companion.name)) {
      const compName = st.companion.name || st.companion.strayName || 'Companion';
      const mealAt = Number(st.companion.mealAt || 0);
      result.companion.push({
        id: 'comp_feed',
        name: `${compName} · Feed (Tuna)`,
        sub: st.companion.hungry ? 'Hungry now!' : (st.companion.overdue ? 'Overdue!' : 'Meal schedule'),
        expires: mealAt,
        remainingMs: Math.max(0, mealAt - now),
        ready: mealAt <= now || Boolean(st.companion.hungry),
        urgent: Boolean(st.companion.overdue || st.companion.hungry),
        linkPath: '/companion'
      });

      const playAt = Number(st.companion.playAt || 0);
      result.companion.push({
        id: 'comp_play',
        name: `${compName} · Play (Ball of Yarn)`,
        sub: yarnQty > 0 ? `${yarnQty} yarn in bag` : 'Need Ball of Yarn in Purrse',
        expires: playAt,
        remainingMs: Math.max(0, playAt - now),
        ready: playAt <= now && yarnQty > 0,
        linkPath: '/companion'
      });

      const groomAt = Number(st.companion.groomAt || 0);
      result.companion.push({
        id: 'comp_groom',
        name: `${compName} · Groom`,
        sub: 'Keep coat shiny',
        expires: groomAt,
        remainingMs: Math.max(0, groomAt - now),
        ready: groomAt <= now,
        linkPath: '/companion'
      });

      const errUntil = Number(st.companion.errandUntil || 0);
      result.companion.push({
        id: 'comp_errand',
        name: `${compName} · Errand`,
        sub: st.companion.back ? 'Bag ready to collect!' : (st.companion.out ? 'Out on errand' : 'Ready to send out'),
        expires: errUntil,
        remainingMs: Math.max(0, errUntil - now),
        ready: Boolean(st.companion.back) || (!st.companion.out && errUntil <= now),
        linkPath: '/companion'
      });
    }

    // 5. Crew Chain & Personal Crime Chain
    if (st.crew && Number(st.crew.chain || 0) > 0 && Number(st.crew.chainEndsAt || 0) > now) {
      const count = Number(st.crew.chain);
      const exp = Number(st.crew.chainEndsAt);
      // Milestones count this chain's links since 00:00 UTC (crew.chainToday) and pay once a day,
      // like the game's own Chain card. Show the target as a chain number, as the game does.
      const today = Number.isFinite(Number(st.crew.chainToday)) ? Number(st.crew.chainToday) : count;
      const dayRec = getChainDayBest(now);
      const miles = Array.isArray(st.crewChainMilestones) && st.crewChainMilestones.length
        ? st.crewChainMilestones.map(m => Number(m.at)).filter(Boolean)
        : CREW_MILESTONES;
      // Paid today: what the crew data says, plus anything today's best chain already reached.
      const paid = (Array.isArray(dayRec.paid) ? dayRec.paid : []).concat(miles.filter(m => m <= (dayRec.best || 0)));
      const nextAt = miles.find(m => m > today && !paid.includes(m));
      const nextMile = nextAt ? count - today + nextAt : Number(st.crewChainMax || 2500);
      // The chain is force-reset at 00:00 UTC every day, so near midnight the fuse is capped at the
      // reset and can't be saved by hitting. Flag it so we don't nag (or re-alert on every hit).
      const nextUtcMidnight = Math.ceil(now / 86400000) * 86400000;
      const endsAtDailyReset = exp >= nextUtcMidnight - 90000;
      // Today's longest chain (crew.chainBestToday) already died and this one hasn't caught up:
      // no need to save it.
      const dayBest = dayRec.best;
      const belowDayBest = dayBest > today;
      // ...unless it's closing in on the next milestone the crew can still earn today: once a
      // chain is past halfway there, it's worth saving again even though it's below today's best.
      const nearMilestone = Boolean(nextAt) && today >= nextAt / 2;
      const noSaveNeeded = endsAtDailyReset || (belowDayBest && !nearMilestone && HAT.settings.chainWarnOnlyDayBest !== false);
      result.chains.push({
        id: 'crew_chain',
        name: `Crew Chain (${count}/${nextMile})`,
        count,
        nextMilestone: nextMile,
        hitsToMilestone: nextAt ? Math.max(0, nextAt - today) : 0,
        today,
        milestoneAt: nextAt || 0,
        expires: exp,
        remainingMs: Math.max(0, exp - now),
        endsAtDailyReset,
        dayBest,
        belowDayBest,
        nearMilestone,
        noSaveNeeded,
        linkPath: '/crimes' // chain hits come from crimes
      });
    }
    if (st.chain && Number(st.chain.count || 0) > 0 && Number(st.chain.expiresAt || 0) > now) {
      result.chains.push({
        id: 'street_chain',
        name: `Crime Chain (×${st.chain.count})`,
        count: Number(st.chain.count),
        expires: Number(st.chain.expiresAt),
        remainingMs: Math.max(0, Number(st.chain.expiresAt) - now),
        linkPath: '/crimes'
      });
    }

    // 6. Active Crew Jobs
    // Only jobs still running, or that finished within the last hour. Older runs and
    // jobs with no end time are history, not something to track (they piled up as
    // a dozen permanent "Complete" badges and kept the Crew menu dot lit).
    const JOB_RECENT_MS = 60 * 60 * 1000;
    const seenJobIds = new Set();
    if (Array.isArray(st.crewJobs)) {
      for (const job of st.crewJobs) {
        if (!job) continue;
        if (job.status === 'running' || job.mine || job.id === st.activeJobId) {
          const exp = Number(job.ends_at || job.expires_at || 0);
          if (exp <= 0) continue;
          if (exp <= now && now - exp > JOB_RECENT_MS) continue;
          if (seenJobIds.has(job.id)) continue;
          seenJobIds.add(job.id);
          result.crewJobs.push({
            id: `job_${job.id}`,
            jobId: job.id,
            name: job.name || `Crew Job #${job.id}`,
            status: job.status,
            mine: Boolean(job.mine),
            expires: exp,
            remainingMs: Math.max(0, exp - now),
            ready: exp > 0 && exp <= now,
            linkPath: '/crew'
          });
        }
      }
      // Running jobs first (soonest to finish), then recently finished (newest first)
      result.crewJobs.sort((a, b) => {
        if (a.ready !== b.ready) return a.ready ? 1 : -1;
        return a.ready ? b.expires - a.expires : a.expires - b.expires;
      });
    }

    // 7. Education Course Timer & Idle-Seat Detection
    if (Array.isArray(st.courses) && st.courses.length > 0) {
      const studying = st.courses.find(c => c && c.status === 'studying') || null;
      const anyAvailable = st.courses.some(c => c && (c.status === 'available' || c.status === 'open'));
      if (studying) {
        const exp = Number(studying.ends_at || 0);
        result.education = {
          active: true,
          idle: false,
          id: studying.id,
          name: studying.name || 'Education Course',
          expires: exp,
          remainingMs: Math.max(0, exp - now),
          ready: exp > 0 && exp <= now,
          linkPath: '/education'
        };
      } else {
        result.education = {
          active: false,
          idle: anyAvailable,
          id: '',
          name: anyAvailable ? 'No course enrolled' : 'All courses complete',
          expires: 0,
          remainingMs: 0,
          ready: false,
          linkPath: '/education'
        };
      }
    }

    // 8. Feline Bank Open Deposits (CD Maturity)
    if (Array.isArray(st.deposits)) {
      for (const dep of st.deposits) {
        if (!dep || dep.status !== 'open') continue;
        const exp = Number(dep.ends_at || 0);
        if (exp <= 0) continue;
        result.deposits.push({
          id: String(dep.id || exp),
          amount: Number(dep.amount || 0),
          rate: Number(dep.rate || 0),
          expires: exp,
          remainingMs: Math.max(0, exp - now),
          ready: exp <= now,
          linkPath: '/feline-bank'
        });
      }
      result.deposits.sort((a, b) => a.expires - b.expires);
    }

    // 9. Purrfessions Shift Timer
    if (st.shift && Number(st.shift.ends_at || 0) > 0 && !st.shift.claimed) {
      const exp = Number(st.shift.ends_at);
      const jobObj = Array.isArray(st.jobs) ? st.jobs.find(j => j && j.id === st.shift.job) : null;
      result.shift = {
        id: String(st.shift.id || st.shift.started_at || exp),
        name: jobObj?.name || st.shift.job || 'Purrfessions Shift',
        pay: Number(st.shift.pay || 0),
        expires: exp,
        remainingMs: Math.max(0, exp - now),
        ready: exp <= now,
        linkPath: '/purrfessions'
      };
    }

    // 10. Running Heist Timer
    if (Array.isArray(st.heists)) {
      const activeHeist = st.heists.find(h => h && (h.id === st.activeHeistId || h.status === 'running') && Number(h.ends_at || 0) > 0) || null;
      if (activeHeist) {
        const exp = Number(activeHeist.ends_at);
        result.heist = {
          id: String(activeHeist.id || exp),
          name: activeHeist.name || `Heist #${activeHeist.id || ''}`.trim(),
          expires: exp,
          remainingMs: Math.max(0, exp - now),
          ready: exp <= now,
          linkPath: '/heists'
        };
      }
    }

    // 11. Jail (Purrgatory) & Vet Lockout Timers
    const jailUntil = Number(st.player?.jail_until || 0);
    const vetUntil = Number(st.player?.hospital_until || 0);
    const inJail = jailUntil > now;
    const inVet = vetUntil > now;
    result.lockout = {
      inJail,
      jailUntil,
      jailRemainingMs: Math.max(0, jailUntil - now),
      inVet,
      vetUntil,
      vetRemainingMs: Math.max(0, vetUntil - now),
      locked: inJail || inVet
    };

    // 12. Actionable Inbox & Status (Bounty, Direct Trades, Meowl, Merits, Claimable Contracts)
    const contracts = Array.isArray(st.contracts) ? st.contracts : [];
    const contractCap = Number(st.contractClaimCap) || contracts.length;
    const contractCollected = contracts.filter(c => c && c.claimed).length;
    const dailyReady = contractCollected < contractCap
      ? contracts.filter(c => c && !c.claimed && Number(c.progress || 0) >= Number(c.target || 1)).length
      : 0;
    const weeklies = Array.isArray(st.weeklies) ? st.weeklies : (st.weekly ? [st.weekly] : []);
    const weeklyReady = weeklies.filter(w => w && !w.claimed && Number(w.progress || 0) >= Number(w.target || 1)).length;
    const contractsReady = Math.min(Math.max(0, contractCap - contractCollected), dailyReady) + weeklyReady;
    const tradesNeedingYou = Array.isArray(st.trades) ? st.trades.filter(t => t && t.needsYou) : [];

    result.inbox = {
      bountyOnMe: Math.max(0, Number(st.bountyOnMe || 0)),
      tradesNeedingYou,
      meowlUnread: Math.max(0, Number(st.meowlUnread || 0)),
      meritsAvailable: Math.max(0, Number(st.merits?.available || 0)),
      contractsReady,
      contractsCollected: contractCollected,
      contractsCap: contractCap
    };

    return result;
  }

  // Booster & Cooldown Sync Indicator (QoL): compares Tuna/Catnip cooldown vs Energy 100%
  function getBoosterEnergySyncStatus(st = HAT.gameState) {
    const vitals = getLiveVitals(st);
    const timers = getUnifiedTimers(st);
    const tuna = timers.consumables.find(c => c.id === 'tuna');
    const catnip = timers.consumables.find(c => c.id === 'catnip');
    const primary = (tuna && tuna.remainingMs > 0) ? tuna : ((catnip && catnip.remainingMs > 0) ? catnip : tuna);

    if (!primary) {
      return { status: 'ready', label: 'Boosters Ready Now', detail: 'No active consumable cooldown blocking your stack.', color: 'emerald' };
    }
    if (vitals.energy.msToFull <= 0) {
      return {
        status: 'full',
        label: 'Energy Already 100%!',
        detail: primary.remainingMs > 0
          ? `${primary.name} ready in ${fmtDuration(primary.remainingMs)} — burn natural Energy first!`
          : `Energy is full and ${primary.name} is ready — train now!`,
        color: 'red'
      };
    }
    if (primary.remainingMs <= 0) {
      return {
        status: 'ready_before',
        label: `${primary.name} Ready · Energy Full in ${fmtDuration(vitals.energy.msToFull)}`,
        detail: `Consumable is off cooldown ${fmtDuration(vitals.energy.msToFull)} before Energy hits 100%. Perfect for a stacked session.`,
        color: 'emerald'
      };
    }

    const diffMs = vitals.energy.msToFull - primary.remainingMs;
    if (diffMs >= 0) {
      return {
        status: 'sync_good',
        label: `Sync OK: ${primary.name} ready ${fmtDuration(diffMs)} BEFORE Full Energy`,
        detail: `${primary.name} cooldown ends at ${fmtClockTime(primary.expires)}, while Energy hits 100% at ${fmtClockTime(vitals.energy.fullAt)}.`,
        color: 'emerald'
      };
    } else {
      const overMs = Math.abs(diffMs);
      return {
        status: 'sync_bad',
        label: `Desync: Energy hits 100% ${fmtDuration(overMs)} BEFORE ${primary.name}`,
        detail: `Energy fills at ${fmtClockTime(vitals.energy.fullAt)}, before ${primary.name} cooldown (${fmtClockTime(primary.expires)}). Spend some Energy so regen isn't wasted!`,
        color: 'red'
      };
    }
  }

  // Daily Reset Countdown & Auto-Checking Chore Checklist (QoL)
  function getDailyResetAndChores(st = HAT.gameState) {
    const now = Date.now();
    // Next UTC midnight or contractResetAt
    const nextUtcMidnight = new Date(now);
    nextUtcMidnight.setUTCHours(24, 0, 0, 0);
    const resetAt = Number(st?.contractResetAt || nextUtcMidnight.getTime());
    const msToReset = Math.max(0, resetAt - now);

    const shopBought = Number(st?.shopBought || 0);
    const shopLimit = Number(st?.shopLimit || 50);
    const usedUp = Array.isArray(st?.usedUp) ? st.usedUp : [];
    const timers = getUnifiedTimers(st);
    const tunaCount = st?.usedToday?.tuna != null ? Number(st.usedToday.tuna) : (HAT.dailyTallies.counts.tuna || 0);
    const catnipCount = st?.usedToday?.catnip != null ? Number(st.usedToday.catnip) : (HAT.dailyTallies.counts.catnip || 0);
    const tunaCap = getServerDailyCap('tuna', st) || HAT.settings.dailyCaps.tuna || 10;
    const catnipCap = getServerDailyCap('catnip', st) || HAT.settings.dailyCaps.catnip || 10;
    const cafePetOnCd = Number(st?.cafe?.pet?.readyAt || 0) > now;
    const cafeBrushOnCd = Number(st?.cafe?.brush?.readyAt || 0) > now;
    const compFed = Boolean(st?.companion?.fed && !st?.companion?.hungry);
    const compGroomed = Boolean(st?.companion?.groomed || Number(st?.companion?.groomAt || 0) > now);
    const shiftClaimed = Boolean(st?.shift && (st.shift.claimed || Number(st.shift.ends_at || 0) > now));
    const contractsDone = timers.inbox.contractsCap > 0 && timers.inbox.contractsCollected >= timers.inbox.contractsCap;

    const chores = [
      {
        id: 'shop_cap',
        label: `Whiskers & Co. Daily Limit (${shopBought}/${shopLimit})`,
        done: shopBought >= shopLimit,
        progress: `${shopBought}/${shopLimit}`,
        linkPath: '/whiskers'
      },
      {
        id: 'tuna_daily',
        label: `Premium Tuna Tally (${tunaCount}/${tunaCap})`,
        done: usedUp.includes('tuna') || (tunaCap > 0 && tunaCount >= tunaCap),
        progress: usedUp.includes('tuna') ? 'Capped' : `${tunaCount} used`,
        linkPath: '/purrse'
      },
      {
        id: 'catnip_daily',
        label: `Catnip Tea Tally (${catnipCount}/${catnipCap})`,
        done: usedUp.includes('catnip') || (catnipCap > 0 && catnipCount >= catnipCap),
        progress: usedUp.includes('catnip') ? 'Capped' : `${catnipCount} used`,
        linkPath: '/purrse'
      },
      {
        id: 'cafe_visit',
        label: `Cat Café Pet & Brush`,
        done: cafePetOnCd && cafeBrushOnCd,
        progress: (cafePetOnCd ? 'Pet ✓ ' : 'Pet Ready ') + (cafeBrushOnCd ? 'Brush ✓' : 'Brush Ready'),
        linkPath: '/cat-cafe'
      },
      {
        id: 'companion_care',
        label: `Companion Care (Feed & Groom)`,
        done: compFed && compGroomed,
        progress: (compFed ? 'Fed ✓ ' : 'Hungry ') + (compGroomed ? 'Groomed ✓' : 'Groom Ready'),
        linkPath: '/companion'
      },
      {
        id: 'daily_contracts',
        label: `Daily Street Contracts (${timers.inbox.contractsCollected}/${timers.inbox.contractsCap || 0})`,
        done: contractsDone,
        progress: contractsDone ? 'Complete ✓' : (timers.inbox.contractsReady > 0 ? `${timers.inbox.contractsReady} Ready!` : 'In Progress'),
        linkPath: '/contracts'
      },
      {
        id: 'purrfession_shift',
        label: `Purrfessions Shift / Wages`,
        done: shiftClaimed,
        progress: timers.shift && timers.shift.ready ? 'Collect Wages!' : (shiftClaimed ? 'Active/Claimed ✓' : 'Check Shift'),
        linkPath: '/purrfessions'
      },
      ...(timers.education ? [{
        id: 'education_seat',
        label: `Education Enrollment`,
        done: !timers.education.idle && !timers.education.ready,
        progress: timers.education.ready ? 'Course Done!' : (timers.education.active ? `${fmtDuration(timers.education.remainingMs)} left` : (timers.education.idle ? 'Idle Seat!' : 'All Done ✓')),
        linkPath: '/education'
      }] : [])
    ];

    return { resetAt, msToReset, chores };
  }

  // Evaluate all active timers and fire alerts when ready / overdue / overflowing
  // Watch keys track "seen this timer running" (state 1) -> "fired on expiry" (state 2).
  // They live in their own store, keyed with the expiry timestamp, so pruning fired-alert
  // timestamps can never wipe them, and they persist across reloads so a timer that expired
  // while the tab was closed still fires (flagged OVERDUE) on the next visit.
  function armWatch(key, expiresAt) {
    if (HAT.watchKeys[key]) return;
    HAT.watchKeys[key] = { s: 1, ts: Number(expiresAt) || Date.now() };
    HAT.watchKeysDirty = true;
  }

  function consumeWatch(key) {
    // Re-read shared state so only one tab consumes a given expiry
    HAT.watchKeys = Object.assign({}, HAT.watchKeys, loadJsonShared(STORAGE_KEYS.WATCH_KEYS, {}));
    const entry = HAT.watchKeys[key];
    if (!entry || entry.s !== 1) return false;
    entry.s = 2;
    saveJson(STORAGE_KEYS.WATCH_KEYS, HAT.watchKeys);
    HAT.watchKeysDirty = false;
    return true;
  }

  function flushWatchKeys() {
    if (!HAT.watchKeysDirty) return;
    const merged = Object.assign({}, loadJsonShared(STORAGE_KEYS.WATCH_KEYS, {}));
    for (const [k, v] of Object.entries(HAT.watchKeys)) {
      // Never downgrade a key another tab already consumed (s:2) back to armed (s:1)
      if (!merged[k] || (merged[k].s || 0) < v.s) merged[k] = v;
    }
    const cutoff = Date.now() - 48 * 3600 * 1000;
    for (const k of Object.keys(merged)) {
      if (!(Number(merged[k] && merged[k].ts) >= cutoff)) delete merged[k];
    }
    HAT.watchKeys = merged;
    saveJson(STORAGE_KEYS.WATCH_KEYS, merged);
    HAT.watchKeysDirty = false;
  }

  function checkTimersAndFireAlerts() {
    try {
      checkTimersAndFireAlertsInner();
    } finally {
      flushWatchKeys();
    }
  }

  function checkTimersAndFireAlertsInner() {
    const st = HAT.gameState;
    if (!st || !st.player) return;
    const now = Date.now();
    const timers = getUnifiedTimers(st);
    const vitals = getLiveVitals(st);

    // 1. Consumable Cooldown Alerts (fires when a previously observed cooldown expires)
    if (HAT.settings.alertConsumableReady) {
      for (const c of timers.consumables) {
        if (c.expires > 0) {
          const watchKey = `watch_cd_${c.id}_${c.expires}`;
          if (c.expires > now) {
            armWatch(watchKey, c.expires); // Arm the trigger for this specific expiry timestamp
          } else if (consumeWatch(watchKey)) {
            triggerAlert({
              dedupeKey: `cd_ready_${c.id}_${c.expires}`,
              title: `${c.name} Cooldown Ready!`,
              body: `Your ${c.name} cooldown has expired (${c.qty} left in Purrse).`,
              category: 'timer',
              severity: 'emerald',
              linkPath: '/purrse',
              linkLabel: 'Open Purrse',
              dueAt: c.expires
            });
          }
        }
      }
    }

    // 2. Cat Café Timers
    if (HAT.settings.alertCafeReady) {
      for (const cf of timers.cafe) {
        if (cf.expires > 0) {
          const watchKey = `watch_${cf.id}_${cf.expires}`;
          if (cf.expires > now) {
            armWatch(watchKey, cf.expires); // Arm the trigger for this specific expiry timestamp
          } else if (consumeWatch(watchKey)) {
            triggerAlert({
              dedupeKey: `cafe_ready_${cf.id}_${cf.expires}`,
              title: `${cf.name} Ready!`,
              body: `${cf.name} (${cf.sub}) is ready again.`,
              category: 'timer',
              severity: 'gold',
              linkPath: '/cat-cafe',
              linkLabel: 'Visit Cat Café',
              dueAt: cf.expires
            });
          }
        }
      }
    }

    // 3. Companion Timers
    if (HAT.settings.alertCompanionReady) {
      for (const cp of timers.companion) {
        if (cp.expires > 0) {
          const watchKey = `watch_${cp.id}_${cp.expires}`;
          if (cp.expires > now) {
            armWatch(watchKey, cp.expires); // Arm the trigger for this specific expiry timestamp
          } else if (consumeWatch(watchKey)) {
            triggerAlert({
              dedupeKey: `comp_ready_${cp.id}_${cp.expires}`,
              title: `${cp.name} Ready!`,
              body: `${cp.name} timer has finished (${cp.sub}).`,
              category: 'timer',
              severity: cp.urgent ? 'red' : 'emerald',
              linkPath: '/companion',
              linkLabel: 'Open Companion',
              dueAt: cp.expires
            });
          }
        }
      }
    }

    // 4. Full-Bar Overflow Warnings (Energy, Nerve, Happiness)
    const overflowMuted = HAT.settings.muteOverflowWhenLocked !== false && timers.lockout.locked;
    if (HAT.settings.alertBarOverflow && !overflowMuted) {
      const leadMs = Math.max(1, Number(HAT.settings.barOverflowLeadMinutes || 5)) * 60000;
      const barConfigs = [
        { key: 'energy', name: 'Energy', link: '/cat-tree', action: 'Train at Cat Tree' },
        { key: 'nerve', name: 'Nerve', link: '/crimes', action: 'Run Crimes' },
        { key: 'happiness', name: 'Happiness', link: '/cat-tree', action: 'Use Happy at Gym' }
      ];
      for (const b of barConfigs) {
        const pool = vitals[b.key];
        if (!pool) continue;
        const fullBucket = pool.fullAt ? Math.round(pool.fullAt / 120000) : Math.floor(now / 1800000);
        if (pool.msToFull > 0 && pool.msToFull <= leadMs) {
          triggerAlert({
            dedupeKey: `bar_near_${b.key}_${fullBucket}`,
            title: `${b.name} Almost Full (${pool.cur}/${pool.cap})`,
            body: `${b.name} hits 100% in ${fmtDuration(pool.msToFull)} (at ${fmtClockTime(pool.fullAt)}). Don't waste natural regen!`,
            category: 'overflow',
            severity: 'gold',
            linkPath: b.link,
            linkLabel: b.action
          });
        } else if (pool.cur >= pool.cap && pool.cap > 0) {
          triggerAlert({
            dedupeKey: `bar_full_${b.key}_${Math.floor(now / 1800000)}`,
            title: `${b.name} Bar Full (${pool.cur}/${pool.cap})!`,
            body: `Your ${b.name} bar is at 100% capacity — natural regeneration is currently overflowing into the void.`,
            category: 'overflow',
            severity: 'red',
            linkPath: b.link,
            linkLabel: b.action
          });
        }
      }
    }

    // 5. Crew Chain Countdown & Milestone Warnings
    if (HAT.settings.alertCrewChain) {
      const warnMs = Math.max(30, Number(HAT.settings.crewChainWarnSeconds || 120)) * 1000;
      for (const ch of timers.chains) {
        if (ch.id === 'crew_chain') {
          // Skip when the fuse is just the 00:00 UTC daily reset, or when today's longest chain has
          // already died and this one is shorter (nothing to save). Dedupe on the expiry only, not
          // the hit count, so teammates adding hits don't re-fire the alert.
          const inWarnWindow = ch.remainingMs > 0 && ch.remainingMs <= warnMs && !ch.endsAtDailyReset;
          // Before warning, make sure today's best is current (one read of the game's crew data,
          // and the alert waits a few seconds for it).
          const waitingForCrewInfo = inWarnWindow && HAT.settings.chainWarnOnlyDayBest !== false && refreshCrewChainInfoIfStale();
          if (inWarnWindow && !waitingForCrewInfo && !ch.noSaveNeeded) {
            triggerAlert({
              dedupeKey: `crew_chain_dying_${Math.floor(ch.expires / 60000)}`,
              title: `🚨 CREW CHAIN DYING (${ch.count})!`,
              body: `Crew chain ${ch.count} expires in ${fmtDuration(ch.remainingMs)}!${ch.belowDayBest && ch.nearMilestone ? ` It's ${ch.hitsToMilestone} link(s) from today's ${ch.milestoneAt} milestone.` : ''} Get a hit in immediately!`,
              category: 'crew',
              severity: 'red',
              linkPath: '/crimes',
              linkLabel: 'Save the Chain at Crimes'
            });
          }
          // Same for milestones: check which ones today's earlier chains already paid out.
          if (ch.hitsToMilestone > 0 && ch.hitsToMilestone <= 5 && !refreshCrewChainInfoIfStale()) {
            triggerAlert({
              dedupeKey: `crew_chain_mile_${utcDayKey(Date.now())}_${ch.milestoneAt}`,
              title: `⚡ Crew Milestone Approaching: ${ch.count}/${ch.nextMilestone}`,
              body: `Only ${ch.hitsToMilestone} more hit(s) needed to lock in today's ${ch.milestoneAt}-link Crew Chain milestone!`,
              category: 'crew',
              severity: 'gold',
              linkPath: '/crimes',
              linkLabel: 'Hit Crimes'
            });
          }
        }
      }
    }

    // 6. Crew Job Return Reminders
    if (HAT.settings.alertCrewJobDone) {
      for (const jb of timers.crewJobs) {
        if (jb.expires > 0) {
          const watchKey = `watch_job_${jb.jobId}_${jb.expires}`;
          if (jb.expires > now) {
            armWatch(watchKey, jb.expires); // Arm the trigger for this specific expiry timestamp
          } else if (consumeWatch(watchKey)) {
            triggerAlert({
              dedupeKey: `crew_job_done_${jb.jobId}_${jb.expires}`,
              title: `Crew Job Complete: ${jb.name}`,
              body: `Crew job "${jb.name}" has returned! Check the Crew Desk for payout and respect.`,
              category: 'crew',
              severity: 'emerald',
              linkPath: '/crew',
              linkLabel: 'Crew Jobs',
              dueAt: jb.expires
            });
          }
        }
      }
    }

    // 7. Education Course Completion
    if (HAT.settings.alertEducationReady && timers.education && timers.education.expires > 0) {
      const ed = timers.education;
      const watchKey = `watch_edu_${ed.id}_${ed.expires}`;
      if (ed.expires > now) {
        armWatch(watchKey, ed.expires);
      } else if (consumeWatch(watchKey)) {
        triggerAlert({
          dedupeKey: `edu_done_${ed.id}_${ed.expires}`,
          title: `🎓 Course Finished: ${ed.name}`,
          body: `${ed.name} is complete! Enroll in your next course so study time isn't wasted.`,
          category: 'timer',
          severity: 'emerald',
          linkPath: '/education',
          linkLabel: 'Open Education',
          dueAt: ed.expires
        });
      }
    }

    // 8. Feline Bank Deposit Maturity
    if (HAT.settings.alertBankDepositReady) {
      for (const dep of timers.deposits) {
        const watchKey = `watch_dep_${dep.id}_${dep.expires}`;
        if (dep.expires > now) {
          armWatch(watchKey, dep.expires);
        } else if (consumeWatch(watchKey)) {
          triggerAlert({
            dedupeKey: `dep_done_${dep.id}_${dep.expires}`,
            title: `🏦 Bank Deposit Matured (${fmtMoney(dep.amount)})`,
            body: `Your ${fmtMoney(dep.amount)} Feline Bank deposit has matured! Reinvest or collect your payout.`,
            category: 'timer',
            severity: 'gold',
            linkPath: '/feline-bank',
            linkLabel: 'Open Feline Bank',
            dueAt: dep.expires
          });
        }
      }
    }

    // 9. Purrfessions Shift & Heists Completion
    if (HAT.settings.alertShiftHeistReady) {
      if (timers.shift && timers.shift.expires > 0) {
        const sh = timers.shift;
        const watchKey = `watch_shift_${sh.id}_${sh.expires}`;
        if (sh.expires > now) {
          armWatch(watchKey, sh.expires);
        } else if (consumeWatch(watchKey)) {
          triggerAlert({
            dedupeKey: `shift_done_${sh.id}_${sh.expires}`,
            title: `💼 Shift Finished: ${sh.name}`,
            body: `Your shift has ended${sh.pay ? ` (${fmtMoney(sh.pay)} wages waiting)` : ''}!`,
            category: 'timer',
            severity: 'emerald',
            linkPath: '/purrfessions',
            linkLabel: 'Collect Wages',
            dueAt: sh.expires
          });
        }
      }
      if (timers.heist && timers.heist.expires > 0) {
        const hs = timers.heist;
        const watchKey = `watch_heist_${hs.id}_${hs.expires}`;
        if (hs.expires > now) {
          armWatch(watchKey, hs.expires);
        } else if (consumeWatch(watchKey)) {
          triggerAlert({
            dedupeKey: `heist_done_${hs.id}_${hs.expires}`,
            title: `🎭 Heist Finished: ${hs.name}`,
            body: `${hs.name} has wrapped up! Check Heists for the outcome.`,
            category: 'timer',
            severity: 'gold',
            linkPath: '/heists',
            linkLabel: 'Open Heists',
            dueAt: hs.expires
          });
        }
      }
    }

    // 10. Jail / Vet Release Alerts
    if (HAT.settings.alertJailVetRelease) {
      const lk = timers.lockout;
      if (lk.jailUntil > 0) {
        const watchKey = `watch_jail_${lk.jailUntil}`;
        if (lk.jailUntil > now) armWatch(watchKey, lk.jailUntil);
        else if (consumeWatch(watchKey)) {
          triggerAlert({
            dedupeKey: `jail_free_${lk.jailUntil}`,
            title: `🔓 Free from Purrgatory!`,
            body: `Your jail sentence has ended — you're back on the streets.`,
            category: 'timer',
            severity: 'emerald',
            linkPath: '/',
            linkLabel: 'Back to City',
            dueAt: lk.jailUntil
          });
        }
      }
      if (lk.vetUntil > 0) {
        const watchKey = `watch_vet_${lk.vetUntil}`;
        if (lk.vetUntil > now) armWatch(watchKey, lk.vetUntil);
        else if (consumeWatch(watchKey)) {
          triggerAlert({
            dedupeKey: `vet_free_${lk.vetUntil}`,
            title: `🏥 Discharged from the Vet!`,
            body: `Your vet recovery is complete — you're free to roam.`,
            category: 'timer',
            severity: 'emerald',
            linkPath: '/',
            linkLabel: 'Back to City',
            dueAt: lk.vetUntil
          });
        }
      }
    }

    // 11. Bounty on Your Head
    if (HAT.settings.alertBountyOnMe && timers.inbox.bountyOnMe > 0) {
      triggerAlert({
        dedupeKey: `bounty_on_me_${timers.inbox.bountyOnMe}_${getServerDateKey(now)}`,
        title: `🎯 Bounty on Your Head (${fmtMoney(timers.inbox.bountyOnMe)})!`,
        body: `There is an active ${fmtMoney(timers.inbox.bountyOnMe)} bounty on you on The Hiss List. Bank your cash!`,
        category: 'social',
        severity: 'red',
        linkPath: '/hiss-list',
        linkLabel: 'Check Hiss List'
      });
    }

    // 12. Direct Trade Waiting on You
    if (HAT.settings.alertTradeNeedsYou && timers.inbox.tradesNeedingYou.length > 0) {
      for (const tr of timers.inbox.tradesNeedingYou) {
        triggerAlert({
          dedupeKey: `trade_needs_${tr.id}_${tr.last || 0}`,
          title: `🤝 Trade Waiting on You`,
          body: `${tr.with?.name ? `Trade with ${tr.with.name}` : 'A direct trade'} needs your response or confirmation.`,
          category: 'social',
          severity: 'gold',
          linkPath: '/trading',
          linkLabel: 'Open Trading'
        });
      }
    }

    // 13. Unread Meowl (opt-in)
    if (HAT.settings.alertMeowlUnread && timers.inbox.meowlUnread > 0) {
      triggerAlert({
        dedupeKey: `meowl_unread_${timers.inbox.meowlUnread}_${getServerDateKey(now)}`,
        title: `✉️ Unread Meowl (${timers.inbox.meowlUnread})`,
        body: `You have ${timers.inbox.meowlUnread} unread Meowl message${timers.inbox.meowlUnread > 1 ? 's' : ''}.`,
        category: 'social',
        severity: 'purple',
        linkPath: '/meowl',
        linkLabel: 'Open Meowl'
      });
    }

    // 14. Claimable Contracts & Unspent Merits (opt-in)
    if (HAT.settings.alertContractsMerits) {
      if (timers.inbox.contractsReady > 0) {
        triggerAlert({
          dedupeKey: `contracts_ready_${timers.inbox.contractsReady}_${getServerDateKey(now)}`,
          title: `📋 ${timers.inbox.contractsReady} Contract${timers.inbox.contractsReady > 1 ? 's' : ''} Ready to Collect`,
          body: `You have ${timers.inbox.contractsReady} completed contract${timers.inbox.contractsReady > 1 ? 's' : ''} ready to claim!`,
          category: 'timer',
          severity: 'emerald',
          linkPath: '/contracts',
          linkLabel: 'Collect Contracts'
        });
      }
      if (timers.inbox.meritsAvailable > 0) {
        triggerAlert({
          dedupeKey: `merits_avail_${timers.inbox.meritsAvailable}_${getServerDateKey(now)}`,
          title: `🏅 ${timers.inbox.meritsAvailable} Unspent Merit Point${timers.inbox.meritsAvailable > 1 ? 's' : ''}`,
          body: `You have ${timers.inbox.meritsAvailable} merit point${timers.inbox.meritsAvailable > 1 ? 's' : ''} ready to spend.`,
          category: 'timer',
          severity: 'gold',
          linkPath: '/merits',
          linkLabel: 'Open Merits'
        });
      }
    }
  }

  // Passive Fetch Interceptor + Cross-Tab Locked Background /api/state Poller
  function setupNetworkAndPoller() {
    // 1. Hook fetch on pageWin to passively observe MeowStreets' own API calls
    const origFetch = pageWin.fetch;
    if (typeof origFetch === 'function' && !origFetch.__hatHooked) {
      // Keep the untouched fetch for our own poller so its responses aren't ingested twice
      HAT.rawFetch = origFetch;
      // Not async: hand the page back its *own* promise untouched and observe on the side.
      // (Also required under Firefox Xray wrappers, where a sandbox-made promise is opaque to the page.)
      const wrappedFetch = function (...args) {
        const p = origFetch.apply(this || pageWin, args);
        try {
          const reqInfo = args[0];
          const reqInit = args[1] || {};
          const url = typeof reqInfo === 'string' ? reqInfo : (reqInfo && reqInfo.url ? String(reqInfo.url) : String(reqInfo || ''));
          // The Crew page's own crew data: today's longest chain and today's paid milestones
          if (/\/api\/crew(?:\?|$)/.test(url)) {
            p.then(res => {
              if (res && res.ok) res.clone().json().then(data => ingestCrewInfo(data)).catch(() => {});
            }, () => {});
          }
          // Claw Street Ex historical price chart data
          if (/\/api\/stocks\/chart(?:\?|$)/.test(url)) {
            p.then(res => {
              if (res && res.ok) res.clone().json().then(data => ingestStocksChart(data)).catch(() => {});
            }, () => {});
          }
          if (url.includes('/api/state') || url.includes('/api/action')) {
            const reqBody = reqInit.body;
            p.then(res => {
              if (!res || !res.ok) return;
              if (url.includes('/api/state')) {
                res.clone().json().then(data => ingestGameState(data, 'fetch')).catch(() => {});
              } else {
                res.clone().json().then(data => ingestActionResponse(reqBody, data)).catch(() => {});
              }
            }, () => {});
          }
        } catch (e) {
          // Never interfere with the game's own fetch pipeline
        }
        return p;
      };
      const exported = typeof exportFunction === 'function' ? exportFunction(wrappedFetch, pageWin) : wrappedFetch;
      try { exported.__hatHooked = true; } catch (e) { /* non-extensible export */ }
      pageWin.fetch = exported;
    } else if (typeof origFetch === 'function') {
      HAT.rawFetch = origFetch;
    }

    // 2. Listen for cross-tab state broadcasts via localStorage
    window.addEventListener('storage', (ev) => {
      if (ev.key === STORAGE_KEYS.STATE_CACHE && ev.newValue) {
        try {
          const sharedState = JSON.parse(ev.newValue);
          if (sharedState && sharedState.player) {
            ingestGameState(sharedState, 'storage');
          }
        } catch (e) {}
      } else if (ev.key === STORAGE_KEYS.ALERTS_LIST && ev.newValue) {
        try {
          HAT.alerts = JSON.parse(ev.newValue) || [];
          updateDocumentTitleAlertBadge();
          refreshAllUI(true);
        } catch (e) {}
      } else if (ev.key === STORAGE_KEYS.PLAYER_NOTES && ev.newValue) {
        try {
          HAT.playerNotes = JSON.parse(ev.newValue) || {};
          applyPageEnhancements();
        } catch (e) {}
      }
    });

    // 3. Initial gentle state fetch if we don't have fresh, complete state (< 25s old)
    const cachedAge = HAT.gameState && HAT.gameState._hatFetchedAt ? (Date.now() - HAT.gameState._hatFetchedAt) : Infinity;
    if (cachedAge > 25000 || !isStateComplete(HAT.gameState)) {
      setTimeout(() => pollStateWithCrossTabLock(true), isStateComplete(HAT.gameState) ? 1200 : 400);
    }

    // 4. 1-second ticker: timer alerts + live countdowns + route/overlay safety net;
    //    the cross-tab locked poller inside it only requests /api/state when due.
    let tickCount = 0;
    setInterval(() => {
      tickCount++;
      checkTimersAndFireAlerts();
      // Phone HUD lists only what's ready, so it must notice a timer finishing
      // (it skips the DOM write when nothing changed)
      if (isCompactLayout()) {
        renderMiniHud();
        if (tickCount % 3 === 0) measureBottomStack();
      }
      updateLiveCountdownsInDOM();
      updateSidebarAttentionMarkers();
      const curPath = window.location.pathname || '/';
      if (curPath !== HAT.lastObservedPath || isCurrentPageMissingOverlay()) {
        HAT.lastObservedPath = curPath;
        applyPageEnhancements();
      }
      if (HAT.settings.enableBackgroundPoller) {
        pollStateWithCrossTabLock(false);
      }
    }, 1000);
  }

  async function pollStateWithCrossTabLock(forceInitial = false) {
    const now = Date.now();
    if (!forceInitial && now < HAT.nextPollAllowedAt) return;

    const intervalMs = Math.max(45, Number(HAT.settings.pollIntervalSec || 60)) * 1000;
    const sharedState = loadJsonShared(STORAGE_KEYS.STATE_CACHE, null);
    const lastFetchedAt = Math.max(
      HAT.lastStateTimestamp || 0,
      Number(sharedState && sharedState._hatFetchedAt ? sharedState._hatFetchedAt : 0)
    );

    // Skip polling if any tab already received complete state within (intervalMs - 5s)
    if (!forceInitial && isStateComplete(HAT.gameState) && now - lastFetchedAt < intervalMs - 5000) {
      return;
    }

    // Acquire cross-tab lock in localStorage so only 1 tab polls
    const lock = loadJsonShared(STORAGE_KEYS.POLL_LOCK, null);
    if (!forceInitial && lock && lock.tabId !== HAT.tabId && now - Number(lock.ts || 0) < intervalMs - 5000) {
      return;
    }

    saveJson(STORAGE_KEYS.POLL_LOCK, { tabId: HAT.tabId, ts: now });
    HAT.nextPollAllowedAt = now + intervalMs;

    try {
      const rawFetch = HAT.rawFetch || pageWin.fetch;
      const resp = await rawFetch.call(pageWin, '/api/state', {
        method: 'GET',
        credentials: 'same-origin',
        // X-Meow-Have: - asks the server for a full snapshot with `_h` section hashes
        headers: { 'Accept': 'application/json', 'X-Meow-Have': '-' }
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data = await resp.json();
      ingestGameState(data, 'poller');
    } catch (err) {
      // Exponential error backoff (Rule 8 safe: 2m -> 4m -> 8m -> 15m)
      HAT.pollBackoffStep = Math.min(4, (HAT.pollBackoffStep || 0) + 1);
      const backoffMs = Math.min(15 * 60000, Math.pow(2, HAT.pollBackoffStep) * 60000);
      HAT.nextPollAllowedAt = Date.now() + backoffMs;
    }
  }

  /* ==========================================================================
   * 6. GYM, CRIME, SHOP, STOCK & CLOUD GIST ANALYTICS ENGINES
   * ========================================================================== */

  const STATS_ORDER = ['strength', 'defense', 'speed', 'dexterity'];
  const STAT_LABELS = {
    strength: 'Strength',
    defense: 'Defense',
    speed: 'Speed',
    dexterity: 'Dexterity'
  };

  function analyzeGymAndStats(st = HAT.gameState) {
    const result = {
      currentGym: null,
      ownedGyms: [],
      nextGym: null,
      stats: {},
      totalStats: 0,
      laggingStat: null,
      buildLabel: ''
    };
    if (!st || !st.player) return result;

    const gyms = Array.isArray(st.gyms) ? st.gyms : [];
    const currentGym = gyms.find(g => g.state === 'here' || g.id === st.player.gym) || gyms[0] || null;
    const ownedGyms = gyms.filter(g => g.state === 'owned' || g.state === 'here');
    const nextGym = gyms.find(g => g.state === 'open' || g.state === 'next') || null;

    result.currentGym = currentGym;
    result.ownedGyms = ownedGyms;
    result.nextGym = nextGym;

    // Progress to the next gym. Gyms open by total energy trained (gymEnergySpent against the
    // gym's `required`); the game only shows this as a thin bar inside the gym hall.
    //   'open' = unlocked, waiting to be bought · 'next' = opens as you train
    const energyTrained = Number(st.gymEnergySpent) || 0;
    const energyPerDay = Math.max(1, Number(st.regen?.energy || 0.5) * 60 * 24);
    const buyable = gyms.find(g => g.state === 'open') || null;
    // Several gyms can open at the same amount (e.g. Ice House and Clocktower): take the
    // nearest threshold and name every gym that opens there.
    const upcoming = gyms.filter(g => g.state === 'next' && Number(g.required) > 0)
      .sort((a, b) => Number(a.required) - Number(b.required));
    const training = upcoming[0] || null;
    const sameStep = training ? upcoming.filter(g => Number(g.required) === Number(training.required)) : [];
    const joinNames = (list, key) => list.map(g => g[key] || g.name || g.short || 'Next gym').join(' & ');
    result.gymUnlock = {
      energyTrained,
      buyable: buyable ? (() => {
        const open = gyms.filter(g => g.state === 'open');
        return {
          name: joinNames(open, 'name'),
          count: open.length,
          price: open.every(g => Number(g.price || 0) === Number(buyable.price || 0)) ? Number(buyable.price || 0) : 0
        };
      })() : null,
      next: training ? (() => {
        const required = Number(training.required);
        const toGo = Math.max(0, required - energyTrained);
        return {
          name: joinNames(sameStep, 'name'),
          short: joinNames(sameStep, 'short'),
          count: sameStep.length,
          required,
          toGo,
          pct: Math.min(100, Math.floor((energyTrained / required) * 100)),
          price: sameStep.every(g => Number(g.price || 0) === Number(training.price || 0)) ? Number(training.price || 0) : 0,
          daysNatural: +(toGo / energyPerDay).toFixed(1)
        };
      })() : null
    };

    const presetKey = HAT.settings.statBuildPreset || 'balanced';
    const targetBuild = presetKey === 'custom'
      ? Object.assign({ label: 'Custom Ratio Build' }, HAT.settings.customStatRatios)
      : (STAT_BUILD_PRESETS[presetKey] || STAT_BUILD_PRESETS.balanced);
    result.buildLabel = targetBuild.label || 'Balanced';

    const targetSum = STATS_ORDER.reduce((acc, k) => acc + Math.max(1, Number(targetBuild[k] || 25)), 0);

    // Compute exact stat values including trainProgress decimals
    let totalStats = 0;
    const rawVals = {};
    for (const k of STATS_ORDER) {
      const base = Number(st.player[k] || 0);
      const sub = Number(st.trainProgress?.[k] || 0) / 100;
      rawVals[k] = +(base + sub).toFixed(2);
      totalStats += rawVals[k];
    }
    result.totalStats = +totalStats.toFixed(2);

    const step = Math.max(10, Number(HAT.settings.statMilestoneStep || 100));
    const happyMult = 1 + (Number(st.player.happiness || 100) / 500);
    const naturalEnergyPerDay = Number(st.regen?.energy || 0.5) * 60 * 24; // e.g., 720 energy/day

    let worstDiff = Infinity;
    let laggingStat = null;

    for (const k of STATS_ORDER) {
      const curGain = Number(currentGym?.gains?.[k] || 1.0);
      const curAlso = currentGym?.also?.[k] || null;
      let bestGym = currentGym;
      let bestGain = curGain;
      let bestAlso = curAlso;

      for (const og of ownedGyms) {
        const gVal = Number(og.gains?.[k] || 0);
        const ogAlso = og.also?.[k] || null;
        if (gVal > bestGain + 0.0001 || (Math.abs(gVal - bestGain) <= 0.0001 && ogAlso && !bestAlso)) {
          bestGain = gVal;
          bestGym = og;
          bestAlso = ogAlso;
        }
      }

      const isOptimal = !bestGym || (curGain >= bestGain - 0.001 && (!bestAlso || Boolean(curAlso)));
      const val = rawVals[k];
      const nextMilestone = (Math.floor(val / step) + 1) * step;
      const pointsNeeded = Math.max(0.01, +(nextMilestone - val).toFixed(2));

      // Empirical gain per 5-energy train (~0.18 * gymMultiplier * happyMult)
      const estGainPerTrain = Math.max(0.05, +(0.18 * bestGain * happyMult).toFixed(3));
      const trainsNeeded = Math.ceil(pointsNeeded / estGainPerTrain);
      const energyNeeded = trainsNeeded * 5;
      const daysNatural = +(energyNeeded / Math.max(100, naturalEnergyPerDay)).toFixed(1);

      const actualPct = totalStats > 0 ? +((val / totalStats) * 100).toFixed(1) : 25;
      const targetPct = +((Number(targetBuild[k] || 25) / targetSum) * 100).toFixed(1);
      const diffPct = +(actualPct - targetPct).toFixed(1);

      if (diffPct < worstDiff) {
        worstDiff = diffPct;
        laggingStat = k;
      }

      result.stats[k] = {
        key: k,
        label: STAT_LABELS[k],
        value: val,
        currentGain: curGain,
        currentAlso: curAlso,
        currentAlsoLabel: curAlso ? (STAT_LABELS[curAlso] || curAlso) : '',
        bestGain,
        bestAlso,
        bestAlsoLabel: bestAlso ? (STAT_LABELS[bestAlso] || bestAlso) : '',
        bestGymId: bestGym?.id || '',
        bestGymName: bestGym?.name || 'Current Gym',
        bestGymShort: bestGym?.short || bestGym?.name || 'Current',
        isOptimal,
        nextMilestone,
        pointsNeeded,
        estGainPerTrain,
        trainsNeeded,
        energyNeeded,
        daysNatural,
        actualPct,
        targetPct,
        diffPct
      };
    }

    result.laggingStat = laggingStat;
    return result;
  }

  function analyzeCrimesReadiness(st = HAT.gameState) {
    if (!st || !Array.isArray(st.crimes)) return [];
    const invIds = new Set((st.inventory || []).filter(i => i.quantity > 0).map(i => i.item));

    // Each crime has several spots (targets) with their own pay and live odds; the game lists
    // them under street.crimes[].targets[].acts[]. Odds move around (lamps, patrols), pay doesn't.
    const streetById = {};
    if (st.street && Array.isArray(st.street.crimes)) {
      st.street.crimes.forEach(sc => { if (sc && sc.id) streetById[sc.id] = sc; });
    }

    return st.crimes.map((c, idx) => {
      const cost = Math.max(1, Number(c.cost || 1));
      let chance = Number(c.chance ?? c.baseChance ?? 50);
      let minPay = Number(c.payMin ?? c.min ?? 0);
      let maxPay = Number(c.payMax ?? c.max ?? minPay);

      // Spots you can run right now, with what each pays
      const spots = [];
      const sc = streetById[c.id];
      // 'spent' = you're only short of Nerve for it. That passes with time, so it still counts
      // for rankings; a missing tool or a closed spot does not.
      const nerveShort = Boolean(sc && sc.state === 'spent');
      if (sc && Array.isArray(sc.targets)) {
        for (const t of sc.targets) {
          if (!t || !Array.isArray(t.acts)) continue;
          // Acts that can't be run right now (tool missing, spot closed) still carry their pay,
          // so keep them for reference but never recommend them.
          const acts = t.acts.filter(a => a && Number(a.payMax) > 0);
          for (const a of acts) {
            const pct = a.odds && a.odds.pct != null && Number.isFinite(Number(a.odds.pct)) ? Number(a.odds.pct) : chance;
            const aCost = Math.max(1, Number(a.cost || cost));
            const pMin = Number(a.payMin || 0);
            const pMax = Number(a.payMax);
            spots.push({
              name: (acts.length > 1 && a.verb ? `${t.name || t.id} (${a.verb})` : (t.name || t.id || '')),
              pct,
              ok: Boolean(a.ok) || nerveShort,
              cost: aCost,
              minPay: pMin,
              maxPay: pMax,
              evPerNerve: +(((pct / 100) * ((pMin + pMax) / 2)) / aCost).toFixed(1)
            });
          }
        }
      }
      // Runnable spots first, then by expected $/Nerve at the current odds
      spots.sort((a, b) => (Number(b.ok) - Number(a.ok)) || (b.evPerNerve - a.evPerNerve));
      // Some crimes (the catnip stall) have runnable acts with no listed pay; they still count.
      const anyActOk = Boolean(sc && Array.isArray(sc.targets) && sc.targets.some(t => t && Array.isArray(t.acts) && t.acts.some(a => a && a.ok)));
      const available = !sc || nerveShort || anyActOk;
      const bestSpot = spots[0] || null;
      const richest = spots.filter(s => bestSpot && s.ok === bestSpot.ok).reduce((top, s) => (!top || s.maxPay > top.maxPay ? s : top), null);
      const topPaySpot = richest && richest !== bestSpot && richest.maxPay > bestSpot.maxPay ? richest : null;
      if (bestSpot) {
        chance = bestSpot.pct;
        minPay = bestSpot.minPay;
        maxPay = bestSpot.maxPay;
      }

      const avgPay = (minPay + maxPay) / 2;
      const evCash = (chance / 100) * avgPay;
      const evPerNerve = bestSpot ? bestSpot.evPerNerve : +(evCash / cost).toFixed(1);

      const needsTool = Boolean(c.toolId || c.tool);
      const hasTool = !needsTool || invIds.has(c.toolId || c.tool) || Boolean(c.tool && c.tool !== 'missing');
      const isHot = Boolean(c.hot || Number(c.heat || 0) >= 75);

      let tier = 'SAFE';
      let tierColor = 'emerald';
      if (!hasTool || (c.level && Number(st.player?.level || 1) < Number(c.level))) {
        tier = 'LOCKED';
        tierColor = 'purple';
      } else if (!available) {
        // The game won't let you run it right now (missing tool, nothing open)
        tier = 'NOT NOW';
        tierColor = 'purple';
      } else if (chance < 60 || isHot) {
        tier = isHot ? 'HOT / RISKY' : 'RISKY';
        tierColor = 'red';
      } else if (chance < 82) {
        tier = 'MODERATE';
        tierColor = 'gold';
      }

      const logRec = HAT.crimeLog.byCrime[c.id] || {
        attempts: Number(c.attempts || 0),
        successes: Number(c.successes || 0),
        critFails: 0,
        totalCash: 0,
        recordedRuns: 0
      };
      const empRate = logRec.attempts > 0 ? Math.round((logRec.successes / logRec.attempts) * 100) : null;
      const empCashPerNerve = logRec.recordedRuns > 0 ? +((logRec.totalCash / logRec.recordedRuns) / cost).toFixed(1) : evPerNerve;

      return {
        index: idx + 1,
        id: c.id,
        name: c.name,
        district: c.district || 'alleys',
        cost,
        chance,
        minPay,
        maxPay,
        avgPay,
        evPerNerve,
        spots,
        bestSpot,
        topPaySpot,
        available,
        whyNot: available ? '' : String((sc && sc.why) || ''),
        heat: Number(c.heat || 0),
        isHot,
        toolName: c.toolName || c.toolId || '',
        hasTool,
        masteryLevel: Number(c.masteryLevel || 0),
        tier,
        tierColor,
        attempts: logRec.attempts,
        successes: logRec.successes,
        empRate,
        critFails: logRec.critFails || 0,
        empCashPerNerve
      };
    });
  }

  function analyzeConsumableCostPerStat(st = HAT.gameState) {
    if (!st || !Array.isArray(st.items)) return [];
    const out = [];
    for (const it of st.items) {
      if (!it || (!it.resource && !['tuna', 'haunted_tuna', 'catnip', 'yarn', 'bandages', 'sunfruit'].includes(it.id))) continue;
      const price = Number(it.price || it.reference_price || 0);
      const refPrice = Number(it.reference_price || price);
      let gain = Number(it.gain || 0);
      let res = it.resource || '';

      if (!res || !gain) {
        if (it.id === 'tuna') { res = 'energy'; gain = 25; }
        else if (it.id === 'haunted_tuna') { res = 'energy'; gain = 50; }
        else if (it.id === 'catnip') { res = 'nerve'; gain = 10; }
        else if (it.id === 'yarn') { res = 'happiness'; gain = 25; }
        else if (it.id === 'bandages') { res = 'health'; gain = 35; }
        else if (it.id === 'sunfruit') { res = 'happiness'; gain = 50; }
      }
      if (gain <= 0 || price <= 1) continue;

      const costPerPoint = +(price / gain).toFixed(2);
      const diffPct = refPrice > 0 ? Math.round(((price - refPrice) / refPrice) * 100) : 0;
      const targetPrice = Number(HAT.priceTargets[it.id] || 0);

      out.push({
        id: it.id,
        name: it.name,
        resource: res,
        gain,
        price,
        refPrice,
        diffPct,
        costPerPoint,
        targetPrice,
        belowTarget: targetPrice > 0 && price <= targetPrice,
        qtyOwned: getInventoryQty(it.id, st)
      });
    }
    return out.sort((a, b) => a.costPerPoint - b.costPerPoint);
  }

  function analyzeStockPerks(st = HAT.gameState) {
    if (!st || !st.stocks || !Array.isArray(st.stocks.companies)) return [];
    const now = Date.now();
    return st.stocks.companies.map(co => {
      const price = Number(co.price || 0);
      const shares = Number(co.shares || 0);
      const perkShares = Number(co.perkShares || 1000);
      const missingShares = Math.max(0, perkShares - shares);
      const costToPerk = missingShares * price;
      const currentWorth = shares * price;
      const perkStartsAt = Number(co.perkStartsAt || 0);
      const settleRemainingMs = Math.max(0, perkStartsAt - now);
      const isSettling = missingShares <= 0 && !co.perkOn && settleRemainingMs > 0;
      const hist = HAT.stockHistory[co.id] || { high: price, low: price, points: [{ t: now, v: price }] };
      const pts = hist.points || [];
      const firstVal = pts.length > 0 ? Number(pts[0].v || price) : price;
      const deltaPct = firstVal > 0 ? +(((price - firstVal) / firstVal) * 100).toFixed(2) : 0;

      return {
        id: co.id,
        name: co.name,
        sector: co.sector || '',
        price,
        shares,
        perkShares,
        missingShares,
        costToPerk,
        currentWorth,
        perkLabel: co.perkLabel || co.perk || 'Company Perk',
        perkOn: Boolean(co.perkOn),
        settled: Boolean(co.settled),
        perkStartsAt,
        settleRemainingMs,
        isSettling,
        high: hist.high || price,
        low: hist.low || price,
        deltaPct,
        points: pts
      };
    });
  }

  // Backup Export & Restore + Cloud GitHub Gist Sync
  // Secrets & per-device sync bookkeeping never leave this browser via backups or the Gist itself.
  const NON_EXPORTED_SETTINGS = ['gistPat', 'gistId', 'gistLastSync'];

  function buildFullBackupPayload() {
    const exportedSettings = Object.assign({}, HAT.settings);
    for (const k of NON_EXPORTED_SETTINGS) delete exportedSettings[k];
    return {
      schema: 'hiss_and_tell_v1',
      exportedAt: new Date().toISOString(),
      settings: exportedSettings,
      priceHistory: HAT.priceHistory,
      priceTargets: HAT.priceTargets,
      stockHistory: HAT.stockHistory,
      netWorthHistory: HAT.netWorthHistory,
      crimeLog: HAT.crimeLog,
      dailyTallies: HAT.dailyTallies,
      playerNotes: HAT.playerNotes
    };
  }

  function applyFullBackupPayload(data) {
    if (!data || typeof data !== 'object') throw new Error('Invalid backup JSON');
    if (data.settings) {
      const preserved = {};
      for (const k of NON_EXPORTED_SETTINGS) preserved[k] = HAT.settings[k];
      HAT.settings = normalizeSettings(Object.assign({}, data.settings, preserved));
      saveSettings();
    }
    if (data.priceHistory) {
      HAT.priceHistory = data.priceHistory;
      saveJson(STORAGE_KEYS.PRICE_HISTORY, HAT.priceHistory);
    }
    if (data.priceTargets) {
      HAT.priceTargets = data.priceTargets;
      saveJson(STORAGE_KEYS.PRICE_TARGETS, HAT.priceTargets);
    }
    if (data.stockHistory) {
      HAT.stockHistory = data.stockHistory;
      saveJson(STORAGE_KEYS.STOCK_HISTORY, HAT.stockHistory);
    }
    if (data.netWorthHistory) {
      HAT.netWorthHistory = data.netWorthHistory;
      saveJson(STORAGE_KEYS.NET_WORTH_HISTORY, HAT.netWorthHistory);
    }
    if (data.crimeLog) {
      HAT.crimeLog = data.crimeLog;
      saveJson(STORAGE_KEYS.CRIME_LOG, HAT.crimeLog);
    }
    if (data.dailyTallies) {
      HAT.dailyTallies = data.dailyTallies;
      saveJson(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies);
    }
    if (data.playerNotes) {
      HAT.playerNotes = data.playerNotes;
      saveJson(STORAGE_KEYS.PLAYER_NOTES, HAT.playerNotes);
    }
    refreshAllUI();
    applyPageEnhancements();
  }

  // The page CSP (connect-src 'self') blocks fetch() to api.github.com, so cross-origin calls go
  // through GM_xmlhttpRequest (authorised by @grant + @connect api.github.com in the header).
  function gmRequest({ method = 'GET', url, headers = {}, body = null }) {
    return new Promise((resolve, reject) => {
      if (typeof GM_xmlhttpRequest !== 'function') {
        reject(new Error('GM_xmlhttpRequest is unavailable (check @grant)'));
        return;
      }
      GM_xmlhttpRequest({
        method,
        url,
        headers,
        data: body,
        timeout: 30000,
        onload: (r) => resolve({
          status: r.status,
          ok: r.status >= 200 && r.status < 300,
          json: async () => JSON.parse(r.responseText || 'null')
        }),
        onerror: () => reject(new Error('Network error contacting GitHub')),
        ontimeout: () => reject(new Error('GitHub request timed out'))
      });
    });
  }

  async function syncWithGitHubGist(direction = 'push', statusEl = null) {
    const pat = (HAT.settings.gistPat || '').trim();
    const gistId = (HAT.settings.gistId || '').trim();
    const setStatus = (msg, isErr = false) => {
      if (statusEl) {
        statusEl.textContent = msg;
        statusEl.style.color = isErr ? '#E64B58' : '#00C9B1';
      }
    };

    if (!pat) {
      setStatus('Please enter a GitHub Personal Access Token (with gist scope) first.', true);
      return;
    }

    setStatus(direction === 'push' ? 'Uploading shiny hoard to GitHub Gist...' : 'Pulling hoard from GitHub Gist...');

    const headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${pat}`,
      'Content-Type': 'application/json'
    };

    try {
      if (direction === 'push') {
        const contentStr = JSON.stringify(buildFullBackupPayload(), null, 2);
        const bodyObj = {
          description: 'Hiss and Tell — MeowStreets Helper Cloud Sync (SHAT)',
          public: false,
          files: {
            'hiss_and_tell_sync.json': { content: contentStr }
          }
        };
        const url = gistId ? `https://api.github.com/gists/${encodeURIComponent(gistId)}` : 'https://api.github.com/gists';
        const method = gistId ? 'PATCH' : 'POST';
        const resp = await gmRequest({ method, url, headers, body: JSON.stringify(bodyObj) });
        if (!resp.ok) throw new Error(`GitHub API HTTP ${resp.status}`);
        const json = await resp.json();
        if (json && json.id) {
          HAT.settings.gistId = json.id;
          HAT.settings.gistLastSync = Date.now();
          saveSettings();
          setStatus(`Synced to private Gist (${json.id}) at ${fmtClockTime(Date.now())}!`);
          refreshAllUI();
        }
      } else {
        if (!gistId) {
          setStatus('Enter an existing Gist ID to pull from (or Push first to create one).', true);
          return;
        }
        const resp = await gmRequest({ method: 'GET', url: `https://api.github.com/gists/${encodeURIComponent(gistId)}`, headers });
        if (!resp.ok) throw new Error(`GitHub API HTTP ${resp.status}`);
        const json = await resp.json();
        const fileObj = json?.files?.['hiss_and_tell_sync.json'] || Object.values(json?.files || {})[0];
        if (!fileObj || !fileObj.content) throw new Error('No sync file found inside Gist');
        const parsed = JSON.parse(fileObj.content);
        // Preserve current PAT & Gist ID
        const savedPat = HAT.settings.gistPat;
        const savedGistId = HAT.settings.gistId;
        applyFullBackupPayload(parsed);
        HAT.settings.gistPat = savedPat;
        HAT.settings.gistId = savedGistId;
        HAT.settings.gistLastSync = Date.now();
        saveSettings();
        setStatus(`Restored from Gist (${gistId}) at ${fmtClockTime(Date.now())}!`);
      }
    } catch (err) {
      setStatus(`Gist Sync Failed: ${err.message}`, true);
    }
  }

  /* ==========================================================================
   * 7. SHAT BRAND PALETTE STYLESHEET
   * ========================================================================== */

  function injectStyles() {
    if (document.getElementById('hat-shat-styles')) return;
    const style = document.createElement('style');
    style.id = 'hat-shat-styles';
    style.textContent = `
      :root {
        --shat-gold: #F5C542;
        --shat-black: #19171F;
        --shat-purple: #713BA6;
        --shat-emerald: #00C9B1;
        --shat-red: #E64B58;
        --shat-bone: #E8E2D4;
        --shat-panel: #292431;
        --shat-divider: #403349;
        --shat-text-muted: #BEB5C8;
        --shat-lavender-muted: #C7B8D8;
        --shat-emerald-dark: #145C54;
      }

      /* Compact Mini-HUD Bar */
      #hat-mini-hud {
        position: fixed;
        left: 0;
        right: 0;
        z-index: 9990;
        background: linear-gradient(90deg, #19171F 0%, #292431 50%, #19171F 100%);
        color: var(--shat-bone);
        border-bottom: 1.5px solid var(--shat-divider);
        box-shadow: 0 3px 14px rgba(0, 0, 0, 0.55);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        flex-wrap: wrap;
        padding: 4px 12px;
        column-gap: 8px;
        row-gap: 4px;
        min-height: 30px;
        box-sizing: border-box;
        user-select: none;
      }
      #hat-mini-hud.hat-pos-top { top: 0; border-bottom: 1.5px solid var(--shat-purple); }
      #hat-mini-hud.hat-pos-bottom { bottom: 0; border-top: 1.5px solid var(--shat-purple); border-bottom: none; }
      #hat-mini-hud.hat-pos-hidden { display: none !important; }
      /* --hat-hud-h tracks the bar's real height, so the page is pushed down by
         exactly as many lines as the bar wraps onto in a narrow window */
      body.hat-hud-top-pad { padding-top: var(--hat-hud-h, 30px) !important; }
      body.hat-hud-top-pad aside.sidebar { top: var(--hat-hud-h, 30px) !important; }
      body.hat-hud-bottom-pad { padding-bottom: var(--hat-hud-h, 30px) !important; }

      /* Both groups dissolve into one flowing row of pills: when the window is narrow,
         Net Worth / Reset / Crow wrap along with everything else instead of being
         stranded right-aligned on a line of their own. */
      .hat-hud-left, .hat-hud-right {
        display: contents;
      }
      #hat-mini-hud { column-gap: 6px; }
      /* Keep pills from changing size every second as numbers tick:
         equal-width digits everywhere in the bar, plus a minimum width for every
         number and countdown (wide enough for the longest normal value, e.g. "23h 59m"). */
      #hat-mini-hud { font-variant-numeric: tabular-nums; }
      #hat-mini-hud [data-hat-cd],
      #hat-mini-hud .hat-hud-num {
        display: inline-block;
        text-align: right;
        white-space: nowrap;
      }
      #hat-mini-hud [data-hat-cd] { min-width: 7.5ch; }
      #hat-mini-hud .hat-hud-num-ratio { min-width: 7ch; }
      #hat-mini-hud .hat-hud-num-paren { min-width: 9.5ch; text-align: left; }
      #hat-mini-hud .hat-hud-num-paren [data-hat-cd] { min-width: 0; display: inline; }
      #hat-mini-hud .hat-hud-num-money { min-width: 6.5ch; }
      /* Divider in front of Net Worth / Reset / Crow. Drawn on the NW pill itself so it
         always travels with it when the bar wraps, never left dangling at a line end. */
      .hat-hud-pill.hat-hud-group-start { position: relative; margin-left: 11px; }
      .hat-hud-pill.hat-hud-group-start::before {
        content: "";
        position: absolute;
        left: -10px;
        top: 15%;
        height: 70%;
        width: 1.5px;
        border-radius: 1px;
        background: var(--shat-purple);
        pointer-events: none;
      }
      .hat-hud-brand {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: var(--shat-panel);
        border: 1px solid var(--shat-gold);
        color: var(--shat-gold);
        font-weight: 700;
        font-size: 11.5px;
        padding: 2px 8px;
        border-radius: 999px;
        cursor: pointer;
        letter-spacing: 0.3px;
      }
      .hat-hud-brand:hover {
        background: #362d42;
      }
      .hat-hud-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: var(--shat-panel);
        border: 1px solid var(--shat-divider);
        color: var(--shat-bone);
        padding: 2px 7px;
        border-radius: 6px;
        font-size: 11px;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s;
        white-space: nowrap;
      }
      .hat-hud-pill:hover {
        border-color: var(--shat-gold);
        background: #332c3d;
      }
      .hat-hud-pill b { color: var(--shat-gold); font-weight: 600; }
      .hat-hud-pill.hat-pill-emerald { border-color: var(--shat-emerald); background: rgba(20, 92, 84, 0.35); }
      .hat-hud-pill.hat-pill-emerald b { color: var(--shat-emerald); }
      .hat-hud-pill.hat-pill-red { border-color: var(--shat-red); background: rgba(230, 75, 88, 0.18); }
      .hat-hud-pill.hat-pill-red b { color: var(--shat-red); }
      .hat-hud-pill.hat-pill-purple { border-color: var(--shat-purple); }

      /* Floating Crow Launcher Button */
      #hat-fab {
        position: fixed;
        bottom: 22px;
        right: 22px;
        z-index: 9995;
        display: flex;
        align-items: center;
        gap: 7px;
        background: var(--shat-black);
        color: var(--shat-gold);
        border: 2px solid var(--shat-gold);
        border-radius: 999px;
        padding: 7px 13px 7px 10px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.65), 0 0 0 2px rgba(113, 59, 166, 0.45);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      #hat-fab:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(245, 197, 66, 0.28), 0 0 0 2px var(--shat-purple);
      }
      #hat-fab-badge {
        background: var(--shat-red);
        color: #fff;
        font-size: 10.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        min-width: 18px;
        text-align: center;
      }
      #hat-fab-badge.hat-zero {
        background: var(--shat-purple);
        color: var(--shat-bone);
      }

      /* Sidebar Injected Crow Button */
      #hat-sidebar-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        margin: 6px 0;
        padding: 7px 10px;
        background: linear-gradient(135deg, #19171F 0%, #292431 100%);
        color: var(--shat-gold);
        border: 1px solid var(--shat-gold);
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-align: left;
        box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      }
      /* Best-gym shortcut: glow the game button the player should click themselves */
      .hat-guide-target {
        outline: 2px solid var(--shat-gold) !important;
        outline-offset: 2px;
        box-shadow: 0 0 14px rgba(245, 197, 66, 0.65) !important;
        animation: hat-guide-pulse 1.2s ease-in-out infinite;
      }
      @keyframes hat-guide-pulse {
        0%, 100% { box-shadow: 0 0 6px rgba(245, 197, 66, 0.45); }
        50% { box-shadow: 0 0 18px rgba(245, 197, 66, 0.9); }
      }
      @media (prefers-reduced-motion: reduce) {
        .hat-guide-target { animation: none; }
      }
      /* Left-menu "needs attention" markers */
      .hat-nav-dot {
        display: inline-block;
        width: 9px;
        height: 9px;
        margin-left: 6px;
        border-radius: 50%;
        vertical-align: middle;
        flex: 0 0 auto;
        background: var(--shat-gold);
        box-shadow: 0 0 0 2px rgba(245, 197, 66, 0.25);
      }
      .hat-nav-dot.hat-nav-dot-urgent {
        background: var(--shat-red);
        box-shadow: 0 0 0 2px rgba(230, 75, 88, 0.3);
        animation: hat-nav-pulse 1.4s ease-in-out infinite;
      }
      @keyframes hat-nav-pulse {
        0%, 100% { box-shadow: 0 0 0 2px rgba(230, 75, 88, 0.3); }
        50% { box-shadow: 0 0 0 5px rgba(230, 75, 88, 0.05); }
      }
      @media (prefers-reduced-motion: reduce) {
        .hat-nav-dot.hat-nav-dot-urgent { animation: none; }
      }
      #hat-sidebar-btn:hover {
        background: #322a3d;
        border-color: var(--shat-emerald);
      }
      #hat-sidebar-btn .hat-sb-left {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      /* Slide-Out Drawer */
      #hat-drawer-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(12, 10, 16, 0.55);
        z-index: 9996;
        display: none;
      }
      #hat-drawer-backdrop.hat-open { display: block; }

      #hat-drawer {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(500px, 95vw);
        background: var(--shat-black);
        color: var(--shat-bone);
        border-left: 2px solid var(--shat-gold);
        box-shadow: -8px 0 32px rgba(0, 0, 0, 0.8);
        z-index: 9997;
        display: flex;
        flex-direction: column;
        transform: translateX(104%);
        transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 13px;
      }
      #hat-drawer.hat-open {
        transform: translateX(0);
      }

      .hat-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        background: var(--shat-panel);
        border-bottom: 1px solid var(--shat-divider);
      }
      .hat-brand-title {
        display: flex;
        align-items: center;
        gap: 9px;
      }
      .hat-brand-title h2 {
        margin: 0;
        font-size: 15.5px;
        font-weight: 800;
        color: var(--shat-gold);
        letter-spacing: 0.4px;
      }
      .hat-brand-title small {
        display: block;
        font-size: 10.5px;
        color: var(--shat-lavender-muted);
      }
      .hat-head-actions {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      /* Drawer Navigation Tabs */
      .hat-drawer-tabs {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        background: #141219;
        border-bottom: 1px solid var(--shat-divider);
        padding: 4px 6px 0;
        gap: 3px;
      }
      .hat-tab-btn {
        background: transparent;
        color: var(--shat-text-muted);
        border: none;
        border-bottom: 2.5px solid transparent;
        padding: 7px 4px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        border-radius: 6px 6px 0 0;
        transition: color 0.15s, background 0.15s;
      }
      .hat-tab-btn:hover {
        color: var(--shat-bone);
        background: rgba(113, 59, 166, 0.18);
      }
      .hat-tab-btn.hat-active {
        color: var(--shat-gold);
        background: var(--shat-panel);
        border-bottom-color: var(--shat-gold);
      }

      .hat-drawer-body {
        flex: 1;
        overflow-y: auto;
        padding: 12px 14px 28px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      /* Cards, Badges, Buttons & Tables */
      .hat-card {
        background: var(--shat-panel);
        border: 1px solid var(--shat-divider);
        border-radius: 9px;
        padding: 10px 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
      }
      .hat-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
        padding-bottom: 5px;
        border-bottom: 1px solid var(--shat-divider);
      }
      .hat-card-head h3 {
        margin: 0;
        font-size: 13px;
        font-weight: 800;
        color: var(--shat-gold);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .hat-grid-2 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .hat-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 7px;
      }
      .hat-stat-box {
        background: var(--shat-black);
        border: 1px solid var(--shat-divider);
        border-radius: 7px;
        padding: 7px 9px;
      }
      .hat-stat-box small {
        display: block;
        color: var(--shat-text-muted);
        font-size: 10.5px;
      }
      .hat-stat-box strong {
        font-size: 13.5px;
        color: var(--shat-bone);
      }

      .hat-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 1.5px 6px;
        border-radius: 5px;
        font-size: 10.5px;
        font-weight: 700;
        line-height: 1.3;
      }
      .hat-badge-gold { background: rgba(245, 197, 66, 0.18); color: var(--shat-gold); border: 1px solid rgba(245, 197, 66, 0.5); }
      .hat-badge-emerald { background: var(--shat-emerald-dark); color: var(--shat-emerald); border: 1px solid var(--shat-emerald); }
      .hat-badge-red { background: rgba(230, 75, 88, 0.2); color: var(--shat-red); border: 1px solid var(--shat-red); }
      .hat-badge-purple { background: rgba(113, 59, 166, 0.28); color: var(--shat-lavender-muted); border: 1px solid var(--shat-purple); }

      .hat-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 5px 10px;
        border-radius: 6px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid var(--shat-divider);
        background: var(--shat-black);
        color: var(--shat-bone);
        transition: all 0.14s ease;
      }
      .hat-btn:hover {
        border-color: var(--shat-gold);
        color: var(--shat-gold);
      }
      .hat-btn-xs { padding: 2px 7px; font-size: 10.5px; border-radius: 5px; }
      .hat-btn-gold {
        background: var(--shat-gold);
        color: var(--shat-black);
        border-color: var(--shat-gold);
      }
      .hat-btn-gold:hover {
        background: #ffd35c;
        color: var(--shat-black);
      }
      .hat-btn-emerald {
        background: var(--shat-emerald-dark);
        color: var(--shat-emerald);
        border-color: var(--shat-emerald);
      }
      .hat-btn-purple {
        background: rgba(113, 59, 166, 0.35);
        color: var(--shat-bone);
        border-color: var(--shat-purple);
      }
      .hat-btn-red {
        background: rgba(230, 75, 88, 0.22);
        color: var(--shat-red);
        border-color: var(--shat-red);
      }

      .hat-row-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .hat-row-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 8px;
        background: var(--shat-black);
        border: 1px solid var(--shat-divider);
        border-radius: 6px;
      }
      .hat-muted { color: var(--shat-text-muted); font-size: 11px; }
      .hat-input, .hat-select, .hat-textarea {
        background: var(--shat-black);
        color: var(--shat-bone);
        border: 1px solid var(--shat-divider);
        border-radius: 6px;
        padding: 5px 8px;
        font-size: 12px;
        font-family: inherit;
      }
      .hat-input:focus, .hat-select:focus, .hat-textarea:focus {
        outline: none;
        border-color: var(--shat-gold);
      }
      #hat-drawer input[type="checkbox"], .hat-inpage-banner input[type="checkbox"] {
        width: 16px !important;
        height: 16px !important;
        min-height: 0 !important;
        margin: 0 !important;
        flex: 0 0 16px !important;
        accent-color: var(--shat-gold);
        cursor: pointer;
      }
      label.hat-row-item {
        justify-content: flex-start;
        cursor: pointer;
      }

      /* Floating Toast Alerts */
      #hat-toast-container {
        position: fixed;
        top: calc(var(--hat-hud-h, 30px) + 8px);
        right: 18px;
        z-index: 9998;
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-width: 340px;
        pointer-events: none;
      }
      .hat-toast {
        pointer-events: auto;
        background: var(--shat-black);
        color: var(--shat-bone);
        border: 1.5px solid var(--shat-gold);
        border-left-width: 5px;
        border-radius: 8px;
        padding: 9px 11px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.75);
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
      }
      .hat-toast.hat-sev-emerald { border-color: var(--shat-emerald); }
      .hat-toast.hat-sev-red { border-color: var(--shat-red); }
      .hat-toast.hat-sev-purple { border-color: var(--shat-purple); }
      .hat-toast-head {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
      }
      .hat-toast-title { flex: 1; color: var(--shat-gold); font-size: 12.5px; }
      .hat-toast-close {
        background: none;
        border: none;
        color: var(--shat-text-muted);
        cursor: pointer;
        font-size: 15px;
        padding: 0 3px;
      }
      .hat-toast-body { color: var(--shat-bone); margin-bottom: 7px; line-height: 1.35; }
      .hat-toast-foot { display: flex; align-items: center; justify-content: space-between; }

      /* In-Page DOM Injections (Gym, Shop, Purrse, Trading, Stocks, Crimes, Crew, Profile) */
      .hat-inpage-banner {
        background: linear-gradient(135deg, #19171F 0%, #292431 100%);
        color: var(--shat-bone);
        border: 1.5px solid var(--shat-purple);
        border-left: 4px solid var(--shat-gold);
        border-radius: 9px;
        padding: 10px 13px;
        margin: 8px 0 12px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
        box-sizing: border-box;
        min-width: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
      }
      .hat-inpage-banner .hat-badge { white-space: normal; }
      .hat-inpage-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 7px;
      }
      .hat-inpage-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-weight: 800;
        color: var(--shat-gold);
        font-size: 12.5px;
      }
      .hat-gym-opt {
        outline: 2px solid var(--shat-emerald) !important;
        box-shadow: inset 0 0 10px rgba(0, 201, 177, 0.22) !important;
      }
      .hat-gym-subopt {
        outline: 2px solid var(--shat-red) !important;
        box-shadow: inset 0 0 10px rgba(230, 75, 88, 0.22) !important;
      }
      .hat-gym-pill {
        display: inline-block;
        font-size: 10px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 4px;
        margin-left: 4px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .hat-shop-quickbar {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        margin-top: 4px;
      }
      .hat-inline-meta {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 4px;
        font-size: 11px;
      }

      /* Collapsible in-page panels: the summary row only shows in the compact layout */
      .hat-inpage-summary { display: none; }
      .hat-inpage-hint-x {
        background: none;
        border: none;
        color: var(--shat-text-muted);
        cursor: pointer;
        font-size: 13px;
        padding: 0 4px;
      }

      /* ======================================================================
       * COMPACT (PHONE) LAYOUT — body.hat-compact
       * One-line HUD, one entry point, collapsed panels, bottom toasts and a
       * full-screen drawer. --hat-bnav-h is the height of the game's own
       * bottom tab bar (measured at runtime), so nothing of ours covers it.
       * ====================================================================== */
      body.hat-compact #hat-mini-hud {
        flex-wrap: nowrap;
        padding: 0 8px 0 6px;
        min-height: 40px;
        gap: 6px;
        font-size: 12.5px;
      }
      body.hat-compact #hat-mini-hud.hat-pos-bottom { bottom: var(--hat-bnav-h, 0px); }
      .hat-chud-crow {
        position: relative;
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 32px;
        border-radius: 9px;
        background: var(--shat-panel);
        border: 1.5px solid var(--shat-gold);
        cursor: pointer;
        padding: 0;
      }
      .hat-chud-crow svg { width: 20px; height: 20px; }
      .hat-chud-badge {
        position: absolute;
        top: -6px;
        right: -7px;
        min-width: 17px;
        height: 17px;
        padding: 0 4px;
        box-sizing: border-box;
        border-radius: 999px;
        background: var(--shat-red);
        color: #fff;
        font-size: 10.5px;
        font-weight: 800;
        line-height: 17px;
        text-align: center;
        border: 1.5px solid var(--shat-black);
      }
      .hat-chud-strip {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        padding: 4px 0;
        -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 18px), transparent 100%);
                mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 18px), transparent 100%);
      }
      .hat-chud-strip::-webkit-scrollbar { display: none; }
      .hat-chud-chip {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 30px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--shat-emerald);
        background: rgba(20, 92, 84, 0.4);
        color: var(--shat-bone);
        font-size: 12.5px;
        font-weight: 600;
        white-space: nowrap;
        cursor: pointer;
      }
      .hat-chud-chip b { color: var(--shat-emerald); font-weight: 700; }
      .hat-chud-chip.hat-tone-red { border-color: var(--shat-red); background: rgba(230, 75, 88, 0.2); }
      .hat-chud-chip.hat-tone-red b { color: var(--shat-red); }
      .hat-chud-chip.hat-tone-gold { border-color: rgba(245, 197, 66, 0.7); background: rgba(245, 197, 66, 0.12); }
      .hat-chud-chip.hat-tone-gold b { color: var(--shat-gold); }
      .hat-chud-chip.hat-tone-quiet { border-color: var(--shat-divider); background: var(--shat-panel); color: var(--shat-text-muted); font-weight: 500; }
      .hat-chud-chip.hat-tone-quiet b { color: var(--shat-bone); font-weight: 600; }

      /* One entry point: the HUD crow. The header button is hidden, and the
         floating button only appears (icon-only, above the game's tab bar) when
         the HUD itself is hidden. */
      body.hat-compact #hat-sidebar-btn { display: none !important; }
      body.hat-compact:not(.hat-hud-off) #hat-fab { display: none; }
      body.hat-compact #hat-fab {
        left: 12px;
        right: auto;
        bottom: calc(var(--hat-bottom-stack, 0px) + 12px + env(safe-area-inset-bottom, 0px));
        width: 48px;
        height: 48px;
        padding: 0;
        justify-content: center;
      }
      body.hat-compact #hat-fab .hat-fab-label { display: none; }
      body.hat-compact #hat-fab-badge { position: absolute; top: -4px; right: -4px; }
      body.hat-compact #hat-fab-badge.hat-zero { display: none; }

      /* Toasts: bottom of the screen, above the game's tab bar, one at a time */
      body.hat-compact #hat-toast-container {
        top: auto;
        left: 10px;
        right: 10px;
        max-width: none;
        bottom: calc(var(--hat-bottom-stack, 0px) + 10px + env(safe-area-inset-bottom, 0px));
      }
      body.hat-compact.hat-drawer-open #hat-toast-container { display: none; }
      body.hat-compact .hat-toast { font-size: 13px; }
      body.hat-compact .hat-toast-close { font-size: 20px; padding: 0 6px; }
      body.hat-compact .hat-toast-go { padding: 6px 12px; font-size: 12.5px; }

      /* Drawer: full-screen sheet with bigger touch targets */
      body.hat-compact #hat-drawer {
        width: 100vw;
        border-left: none;
        font-size: 14px;
        padding-top: env(safe-area-inset-top, 0px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }
      body.hat-compact.hat-drawer-open { overflow: hidden; }
      body.hat-compact .hat-drawer-head { padding: 10px 12px; }
      body.hat-compact .hat-brand-title small { display: none; }
      body.hat-compact .hat-head-actions .hat-btn { min-height: 36px; padding: 0 12px; font-size: 13px; }
      body.hat-compact #hat-head-close-btn { min-width: 40px; font-size: 16px; }
      body.hat-compact .hat-drawer-tabs {
        display: flex;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 4px 6px 0;
      }
      body.hat-compact .hat-drawer-tabs::-webkit-scrollbar { display: none; }
      body.hat-compact .hat-tab-btn { flex: 0 0 auto; padding: 11px 12px; font-size: 13px; }
      body.hat-compact .hat-drawer-body { padding: 12px 12px 32px; }
      body.hat-compact .hat-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      body.hat-compact #hat-drawer .hat-grid-2:has(> label.hat-row-item) { grid-template-columns: 1fr; }
      body.hat-compact #hat-drawer .hat-btn { min-height: 34px; }
      body.hat-compact #hat-drawer .hat-btn-xs { min-height: 30px; padding: 2px 10px; font-size: 12px; }
      /* 16px inputs stop iOS from zooming the page on focus */
      body.hat-compact .hat-input, body.hat-compact .hat-select, body.hat-compact .hat-textarea { font-size: 16px; }
      body.hat-compact #hat-drawer table { display: block; overflow-x: auto; }
      /* Charts are drawn at a fixed width; let them shrink to fit (viewBox keeps the shape) */
      body.hat-compact #hat-drawer svg.hat-sparkline { max-width: 100%; height: auto; }
      /* Rows wrap their action button underneath when both don't fit side by side */
      body.hat-compact #hat-drawer .hat-row-item { flex-wrap: wrap; }
      body.hat-compact #hat-drawer .hat-row-item > div:first-child { flex: 1 1 190px !important; min-width: 0; }
      body.hat-compact .hat-card-head { flex-wrap: wrap; gap: 6px; }
      body.hat-compact .hat-card-head h3 { flex: 1 1 170px; }
      body.hat-compact #hat-drawer .hat-btn { white-space: nowrap; }
      body.hat-compact #hat-drawer .hat-row-item > .hat-alert-jump { margin-left: auto; }

      /* In-page panels collapse to a single tappable line */
      body.hat-compact .hat-inpage-banner.hat-collapsible .hat-inpage-summary {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-height: 34px;
        padding: 0;
        background: none;
        border: none;
        color: var(--shat-bone);
        font: inherit;
        font-size: 13px;
        text-align: left;
        cursor: pointer;
      }
      /* width: 0 + a 0px basis keeps the one-line text out of the page's width maths; with
         "flex: 1" the full unwrapped line counted as the panel's minimum width, which pushed
         the whole game page wider than a phone screen. */
      .hat-inpage-summary-text {
        flex: 1 1 0px;
        width: 0;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .hat-inpage-summary-text b { color: var(--shat-gold); }
      .hat-inpage-chevron { color: var(--shat-gold); transition: transform 0.15s; flex: 0 0 auto; }
      body.hat-compact .hat-inpage-banner.hat-collapsible { padding: 4px 11px; margin: 6px 0 10px; }
      body.hat-compact .hat-inpage-banner.hat-collapsible:not(.hat-expanded) > :not(.hat-inpage-summary) { display: none !important; }
      body.hat-compact .hat-inpage-banner.hat-collapsible.hat-expanded { padding-bottom: 10px; }
      body.hat-compact .hat-inpage-banner.hat-expanded .hat-inpage-chevron { transform: rotate(180deg); }
      body.hat-compact .hat-inpage-banner.hat-collapsible .hat-inpage-title { display: none; }
      body.hat-compact .hat-inpage-banner.hat-collapsible .hat-inpage-head { justify-content: flex-start; }

      /* First-run welcome card (bottom sheet on phones) */
      #hat-welcome {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(12, 10, 16, 0.66);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      body.hat-compact #hat-welcome { align-items: flex-end; padding: 0; }
      .hat-welcome-card {
        width: min(440px, 100%);
        box-sizing: border-box;
        background: var(--shat-black);
        color: var(--shat-bone);
        border: 2px solid var(--shat-gold);
        border-radius: 14px;
        padding: 18px 16px 16px;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.8);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      body.hat-compact .hat-welcome-card {
        width: 100%;
        border-radius: 16px 16px 0 0;
        border-bottom: none;
        padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
      }
      .hat-welcome-head { display: flex; align-items: center; gap: 10px; margin-bottom: 2px; }
      .hat-welcome-head svg { width: 34px; height: 34px; flex: 0 0 auto; }
      .hat-welcome-head h2 { margin: 0; font-size: 17px; color: var(--shat-gold); }
      .hat-welcome-head small { color: var(--shat-lavender-muted); font-size: 12.5px; }
      .hat-welcome-opt {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 3px;
        width: 100%;
        text-align: left;
        background: var(--shat-panel);
        color: var(--shat-bone);
        border: 1.5px solid var(--shat-divider);
        border-radius: 11px;
        padding: 12px 13px;
        cursor: pointer;
        font: inherit;
      }
      .hat-welcome-opt:hover, .hat-welcome-opt:focus-visible { border-color: var(--shat-gold); outline: none; }
      .hat-welcome-opt.hat-welcome-rec { border-color: var(--shat-emerald); }
      .hat-welcome-opt strong { font-size: 14.5px; color: var(--shat-gold); display: flex; align-items: center; gap: 7px; }
      .hat-welcome-opt span { font-size: 12.5px; color: var(--shat-text-muted); line-height: 1.4; }
      .hat-welcome-foot { font-size: 11.5px; color: var(--shat-text-muted); text-align: center; }
    `;
    document.head.appendChild(style);
  }

  /* ==========================================================================
   * 8. GLOBAL SHELL UI (MINI-HUD, FLOATING CROW BUTTON, SIDEBAR & DRAWER)
   * ========================================================================== */

  // ---- Layout mode (compact phone layout vs full desktop layout) ----
  const COMPACT_MEDIA = '(max-width: 760px), (pointer: coarse) and (max-height: 500px)';
  let compactMql = null;

  function isCompactLayout() {
    const mode = HAT.settings.layoutMode || 'auto';
    if (mode === 'compact') return true;
    if (mode === 'full') return false;
    try {
      if (!compactMql) compactMql = window.matchMedia(COMPACT_MEDIA);
      return compactMql.matches;
    } catch (e) {
      return window.innerWidth <= 760;
    }
  }

  function applyLayoutMode() {
    if (!document.body) return;
    document.body.classList.toggle('hat-compact', isCompactLayout());
    measureBottomStack();
  }

  // Height of the game's own fixed bottom tab bar (phones), so our toasts and
  // floating button sit above it instead of covering Trade / City.
  function measureBottomStack() {
    const root = document.documentElement;
    // The open drawer covers the screen, so a reading now would be wrong; keep the last one
    if (HAT.drawerOpen) return;
    let navH = 0;
    if (document.body && document.body.classList.contains('hat-compact')) {
      try {
        const vh = window.innerHeight;
        const els = document.elementsFromPoint(Math.round(window.innerWidth / 2), vh - 3);
        const top = els.find(el => !isInsideOwnUI(el) && !isOwnElement(el));
        let n = top;
        while (n && n !== document.body && n !== document.documentElement) {
          const pos = getComputedStyle(n).position;
          if (pos === 'fixed' || pos === 'sticky') {
            const r = n.getBoundingClientRect();
            if (r.bottom >= vh - 2 && r.height > 0 && r.height < vh * 0.3) navH = Math.ceil(vh - r.top);
            break;
          }
          n = n.parentElement;
        }
      } catch (e) {
        navH = 0;
      }
    }
    let stack = navH;
    const hud = document.getElementById('hat-mini-hud');
    if (hud && hud.classList.contains('hat-pos-bottom')) {
      stack += Math.ceil(hud.getBoundingClientRect().height) || 0;
    }
    const navVal = `${navH}px`;
    const stackVal = `${stack}px`;
    if (root.style.getPropertyValue('--hat-bnav-h') !== navVal) root.style.setProperty('--hat-bnav-h', navVal);
    if (root.style.getPropertyValue('--hat-bottom-stack') !== stackVal) root.style.setProperty('--hat-bottom-stack', stackVal);
  }

  function watchLayoutChanges() {
    const onChange = () => {
      applyLayoutMode();
      refreshAllUI();
      applyPageEnhancements();
    };
    try {
      if (!compactMql) compactMql = window.matchMedia(COMPACT_MEDIA);
      if (compactMql.addEventListener) compactMql.addEventListener('change', onChange);
      else if (compactMql.addListener) compactMql.addListener(onChange);
    } catch (e) {
      // matchMedia unavailable: the resize listener below still keeps the bar measured
    }
    window.addEventListener('resize', () => measureBottomStack());
  }

  // ---- First-run profile (Essentials vs Everything) ----
  function applyUiProfile(profile) {
    HAT.settings.uiProfile = profile;
    if (profile === 'essentials') {
      HAT.settings.inPageEnhancements = false;
      HAT.settings.hudShowVitals = false;
      HAT.settings.hudShowCityStatus = false;
    } else if (profile === 'power') {
      HAT.settings.inPageEnhancements = true;
      HAT.settings.hudShowVitals = true;
      HAT.settings.hudShowCityStatus = true;
    }
    saveSettings();
    if (!HAT.settings.inPageEnhancements) removeInPageEnhancements();
    refreshAllUI();
    applyPageEnhancements();
  }

  function maybeShowWelcome() {
    if (HAT.settings.uiProfile || document.getElementById('hat-welcome')) return;
    const compact = isCompactLayout();
    const wrap = document.createElement('div');
    wrap.id = 'hat-welcome';
    wrap.innerHTML = `
      <div class="hat-welcome-card" role="dialog" aria-modal="true" aria-labelledby="hat-welcome-title">
        <div class="hat-welcome-head">
          ${CROW_ICONS.emblem}
          <div>
            <h2 id="hat-welcome-title">Welcome to Hiss &amp; Tell</h2>
            <small>How much do you want on screen?</small>
          </div>
        </div>
        <button type="button" class="hat-welcome-opt ${compact ? 'hat-welcome-rec' : ''}" data-profile="essentials">
          <strong>🪶 Essentials${compact ? ' <span class="hat-badge hat-badge-emerald">Recommended</span>' : ''}</strong>
          <span>Alerts, plus one bar showing only what's ready right now. Game pages stay exactly as they are.</span>
        </button>
        <button type="button" class="hat-welcome-opt ${compact ? '' : 'hat-welcome-rec'}" data-profile="power">
          <strong>🐦‍⬛ Everything</strong>
          <span>Every timer, Energy/Nerve/Happy, net worth, and advisor panels on the Gym, Crimes, Shop, Crew and other pages.</span>
        </button>
        <div class="hat-welcome-foot">You can change this any time: tap the crow, then <b>Crow</b> settings.</div>
      </div>
    `;
    wrap.querySelectorAll('[data-profile]').forEach(btn => {
      btn.addEventListener('click', () => {
        wrap.remove();
        applyUiProfile(btn.getAttribute('data-profile'));
      });
    });
    document.body.appendChild(wrap);
  }

  // Strip every panel/badge we put inside game pages (used when the player turns them off)
  function removeInPageEnhancements() {
    document.querySelectorAll('.hat-inpage-banner, .hat-crime-pill, .hat-ws-meta, .hat-shop-quickbar, .hat-gym-pill, .hat-dir-tag').forEach(el => el.remove());
    document.querySelectorAll('.hat-gym-opt, .hat-gym-subopt').forEach(el => el.classList.remove('hat-gym-opt', 'hat-gym-subopt'));
    clearGymGuide();
  }

  // ---- Collapsible in-page panels (compact layout) ----
  function bannerSummaryHtml(summaryHtml) {
    return `
      <button type="button" class="hat-inpage-summary" aria-label="Show or hide Hiss &amp; Tell details">
        ${CROW_ICONS.mini}
        <span class="hat-inpage-summary-text">${summaryHtml}</span>
        <span class="hat-inpage-chevron" aria-hidden="true">▾</span>
      </button>
    `;
  }

  function prepCollapsibleBanner(banner, key) {
    banner.classList.add('hat-collapsible');
    banner.classList.toggle('hat-expanded', Boolean(HAT.settings.expandedBanners[key]));
    if (banner.dataset.hatWired === '1') return;
    banner.dataset.hatWired = '1';
    // Delegated on the banner itself, so it survives every innerHTML rebuild
    banner.addEventListener('click', (ev) => {
      if (!ev.target.closest('.hat-inpage-summary')) return;
      ev.preventDefault();
      ev.stopPropagation();
      const open = !banner.classList.contains('hat-expanded');
      banner.classList.toggle('hat-expanded', open);
      if (open) HAT.settings.expandedBanners[key] = true;
      else delete HAT.settings.expandedBanners[key];
      saveSettings();
    });
  }

  // Explainer lines are shown during the first page load that renders them, then never again
  const hintsShownThisLoad = new Set();
  function hintOnce(key) {
    if (hintsShownThisLoad.has(key)) return true;
    if (HAT.settings.hintsSeen[key]) return false;
    HAT.settings.hintsSeen[key] = Date.now();
    saveSettings();
    hintsShownThisLoad.add(key);
    return true;
  }

  function mountGlobalShellUI() {
    injectStyles();
    applyLayoutMode();

    // 1. Toast Container
    if (!document.getElementById('hat-toast-container')) {
      const tc = document.createElement('div');
      tc.id = 'hat-toast-container';
      document.body.appendChild(tc);
    }

    // 2. Compact Mini-HUD Bar
    if (!document.getElementById('hat-mini-hud')) {
      const hud = document.createElement('div');
      hud.id = 'hat-mini-hud';
      document.body.appendChild(hud);

      // One delegated handler for every pill/chip (the HUD is re-rendered often)
      hud.addEventListener('keydown', (ev) => {
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('[role="button"]')) {
          ev.preventDefault();
          ev.target.click();
        }
      });
      hud.addEventListener('click', (ev) => {
        const navEl = ev.target.closest('[data-hat-nav]');
        if (navEl && hud.contains(navEl)) {
          navigateSpa(navEl.getAttribute('data-hat-nav'));
          return;
        }
        const openEl = ev.target.closest('[data-hat-open]');
        if (openEl && hud.contains(openEl)) {
          if (openEl.hasAttribute('data-hat-toggle') && HAT.drawerOpen) toggleDrawer(false);
          else switchDrawerTab(openEl.getAttribute('data-hat-open'));
        }
      });

      // Keep the page offset equal to the bar's real height (it wraps in narrow windows)
      const syncHudHeight = () => {
        const h = Math.ceil(hud.getBoundingClientRect().height) || 30;
        const next = `${h}px`;
        if (document.documentElement.style.getPropertyValue('--hat-hud-h') !== next) {
          document.documentElement.style.setProperty('--hat-hud-h', next);
        }
      };
      if (typeof ResizeObserver === 'function') {
        new ResizeObserver(syncHudHeight).observe(hud);
      } else {
        window.addEventListener('resize', syncHudHeight);
      }
      syncHudHeight();
    }

    // 3. Floating Crow Launcher Button
    if (!document.getElementById('hat-fab')) {
      const fab = document.createElement('button');
      fab.id = 'hat-fab';
      fab.type = 'button';
      fab.title = 'Open Hiss & Tell (Shortcut: H)';
      fab.innerHTML = `
        <span class="hat-fab-icon">${CROW_ICONS.emblem}</span>
        <span class="hat-fab-label">Hiss &amp; Tell</span>
        <span id="hat-fab-badge" class="hat-zero">0</span>
      `;
      fab.setAttribute('aria-label', 'Open Hiss & Tell');
      fab.addEventListener('click', () => toggleDrawer());
      document.body.appendChild(fab);
    }

    // 4. Backdrop & Slide-Out Drawer
    if (!document.getElementById('hat-drawer-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'hat-drawer-backdrop';
      bd.addEventListener('click', () => toggleDrawer(false));
      document.body.appendChild(bd);
    }

    if (!document.getElementById('hat-drawer')) {
      const drawer = document.createElement('aside');
      drawer.id = 'hat-drawer';
      drawer.setAttribute('aria-label', 'Hiss and Tell Control Drawer');
      drawer.innerHTML = `
        <header class="hat-drawer-head">
          <div class="hat-brand-title">
            <span>${CROW_ICONS.emblem}</span>
            <div>
              <h2>HISS &amp; TELL</h2>
              <small>SHAT · Shiny Hoard Avian Team Intelligence</small>
            </div>
          </div>
          <div class="hat-head-actions">
            <button type="button" class="hat-btn hat-btn-xs hat-btn-purple" id="hat-head-poll-btn" title="Refresh /api/state now">↻ Sync</button>
            <button type="button" class="hat-btn hat-btn-xs" id="hat-head-settings-btn" title="Crow Settings">${CROW_ICONS.settings} Settings</button>
            <button type="button" class="hat-btn hat-btn-xs hat-btn-red" id="hat-head-close-btn" title="Close Drawer">✕</button>
          </div>
        </header>
        <nav class="hat-drawer-tabs" role="tablist">
          <button type="button" class="hat-tab-btn" data-tab="alerts">🔔 Alerts</button>
          <button type="button" class="hat-tab-btn" data-tab="timers">⏱ Timers</button>
          <button type="button" class="hat-tab-btn" data-tab="market">💰 Market</button>
          <button type="button" class="hat-tab-btn" data-tab="gym">💪 Gym/Crime</button>
          <button type="button" class="hat-tab-btn" data-tab="crew">🐦‍⬛ Crew/Cats</button>
          <button type="button" class="hat-tab-btn" data-tab="settings">${CROW_ICONS.settings} Crow</button>
        </nav>
        <div class="hat-drawer-body" id="hat-drawer-body"></div>
      `;
      document.body.appendChild(drawer);

      drawer.querySelector('#hat-head-close-btn').addEventListener('click', () => toggleDrawer(false));
      drawer.querySelector('#hat-head-settings-btn').addEventListener('click', () => switchDrawerTab('settings'));
      drawer.querySelector('#hat-head-poll-btn').addEventListener('click', () => pollStateWithCrossTabLock(true));
      drawer.querySelectorAll('.hat-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchDrawerTab(btn.getAttribute('data-tab')));
      });
    }

    ensureSidebarButton();
    refreshAllUI();
    watchLayoutChanges();
    maybeShowWelcome();
  }

  function ensureSidebarButton() {
    const sidebar = document.querySelector('aside.sidebar');
    if (!sidebar) return;
    let btn = document.getElementById('hat-sidebar-btn');
    const unread = HAT.alerts.filter(a => !a.read).length;

    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'hat-sidebar-btn';
      btn.type = 'button';
      btn.addEventListener('click', () => toggleDrawer());
      const vitals = sidebar.querySelector('.rail-vitals');
      if (vitals && vitals.nextSibling) {
        sidebar.insertBefore(btn, vitals.nextSibling);
      } else {
        sidebar.prepend(btn);
      }
    }

    btn.innerHTML = `
      <span class="hat-sb-left">
        ${CROW_ICONS.settings}
        <span>Hiss &amp; Tell</span>
      </span>
      <span class="hat-badge ${unread > 0 ? 'hat-badge-red' : 'hat-badge-gold'}">${unread} alerts</span>
    `;
  }

  // Work out which left-menu pages have something waiting. Returns { path: { urgent, reasons[] } }.
  function getNavAttention(st = HAT.gameState) {
    const out = {};
    if (!st || !st.player) return out;
    const add = (path, reason, urgent = false) => {
      if (!out[path]) out[path] = { urgent: false, reasons: [] };
      out[path].reasons.push(reason);
      if (urgent) out[path].urgent = true;
    };
    const timers = getUnifiedTimers(st);

    // Companion: feed / play / groom / errand
    for (const c of timers.companion) {
      if (c.ready) add('/companion', `${c.name}${c.urgent ? ' — ' + c.sub : ''}`, c.urgent);
    }

    // Cat Café
    for (const c of timers.cafe) {
      if (c.ready) add('/cat-cafe', c.name);
    }

    // Purrse: cooldown boosters that are off cooldown, in stock, and not capped for the day
    for (const c of timers.consumables) {
      if (['tuna', 'catnip', 'yarn'].includes(c.id) && c.ready && c.qty > 0) {
        add('/purrse', `${c.name} ready (${c.qty} in Purrse)`);
      }
    }

    // Crew: returned jobs, dying chain
    for (const j of timers.crewJobs) {
      if (j.ready) add('/crew', `Crew job returned: ${j.name}`);
    }
    const warnMs = Math.max(30, Number(HAT.settings.crewChainWarnSeconds || 120)) * 1000;
    for (const ch of timers.chains) {
      if (ch.id === 'crew_chain' && ch.remainingMs > 0 && ch.remainingMs <= warnMs && !ch.noSaveNeeded) {
        add('/crimes', `Crew chain ${ch.count} expires in ${fmtDuration(ch.remainingMs)}`, true);
      }
    }

    // Full bars: regen being wasted (skip while locked in jail/vet if enabled)
    const vitals = getLiveVitals(st);
    const muteLocked = HAT.settings.muteOverflowWhenLocked !== false && timers.lockout.locked;
    if (!muteLocked) {
      if (vitals.energy.cap > 0 && vitals.energy.cur >= vitals.energy.cap) add('/cat-tree', 'Energy is full');
      if (vitals.nerve.cap > 0 && vitals.nerve.cur >= vitals.nerve.cap) add('/crimes', 'Nerve is full');
    }

    // Education: finished course or idle seat
    if (timers.education) {
      if (timers.education.ready) add('/education', `Course finished: ${timers.education.name}`);
      else if (timers.education.idle) add('/education', 'No education course enrolled');
    }

    // Feline Bank: matured CD deposits
    for (const dep of timers.deposits) {
      if (dep.ready) add('/feline-bank', `Deposit matured (${fmtMoney(dep.amount)})`);
    }

    // Purrfessions shift & Heists
    if (timers.shift && timers.shift.ready) add('/purrfessions', `Shift complete: ${timers.shift.name}`);
    if (timers.heist && timers.heist.ready) add('/heists', `Heist complete: ${timers.heist.name}`);

    // Contracts, Merits, Direct Trades, Meowl & Bounty
    if (timers.inbox.contractsReady > 0) add('/contracts', `${timers.inbox.contractsReady} contract${timers.inbox.contractsReady > 1 ? 's' : ''} ready to collect`);
    if (timers.inbox.meritsAvailable > 0) add('/merits', `${timers.inbox.meritsAvailable} unspent merit point${timers.inbox.meritsAvailable > 1 ? 's' : ''}`);
    if (timers.inbox.tradesNeedingYou.length > 0) add('/trading', `${timers.inbox.tradesNeedingYou.length} direct trade${timers.inbox.tradesNeedingYou.length > 1 ? 's' : ''} waiting on you`);
    if (timers.inbox.meowlUnread > 0) add('/meowl', `${timers.inbox.meowlUnread} unread Meowl message${timers.inbox.meowlUnread > 1 ? 's' : ''}`);
    if (timers.inbox.bountyOnMe > 0) add('/hiss-list', `Bounty on your head: ${fmtMoney(timers.inbox.bountyOnMe)}`, true);

    return out;
  }

  // Put a dot on each left-menu link whose page needs attention (runs on the 1s ticker).
  function updateSidebarAttentionMarkers() {
    const nav = document.querySelector('aside.sidebar nav.side-nav');
    if (!nav) return;
    const attention = HAT.settings.sidebarAttentionMarkers ? getNavAttention() : {};

    nav.querySelectorAll('a.link-button[href]').forEach(link => {
      let path = link.getAttribute('href') || '';
      try { path = new URL(path, location.origin).pathname; } catch (e) { /* keep raw */ }
      const info = attention[path];
      let dot = link.querySelector(':scope > .hat-nav-dot');

      if (!info) {
        if (dot) dot.remove();
        return;
      }
      if (!dot) {
        dot = document.createElement('span');
        dot.className = 'hat-nav-dot';
        dot.setAttribute('aria-hidden', 'true');
        link.appendChild(dot);
      }
      // Only touch the DOM when something actually changed
      const sig = (info.urgent ? '!' : '') + info.reasons.join('\n');
      if (dot.dataset.sig !== sig) {
        dot.dataset.sig = sig;
        dot.classList.toggle('hat-nav-dot-urgent', info.urgent);
        dot.title = info.reasons.join('\n');
        link.setAttribute('data-hat-attn', info.reasons.join('; '));
      }
    });
    // Clear leftover screen-reader hints on links that no longer need attention
    nav.querySelectorAll('a.link-button[data-hat-attn]').forEach(link => {
      if (!link.querySelector(':scope > .hat-nav-dot')) link.removeAttribute('data-hat-attn');
    });
  }

  function toggleDrawer(forceState = null) {
    HAT.drawerOpen = forceState !== null ? Boolean(forceState) : !HAT.drawerOpen;
    const drawer = document.getElementById('hat-drawer');
    const backdrop = document.getElementById('hat-drawer-backdrop');
    if (drawer) drawer.classList.toggle('hat-open', HAT.drawerOpen);
    if (backdrop) backdrop.classList.toggle('hat-open', HAT.drawerOpen);
    document.body.classList.toggle('hat-drawer-open', HAT.drawerOpen);
    if (!HAT.drawerOpen) measureBottomStack();
    if (HAT.drawerOpen) {
      renderDrawerBody();
    }
  }

  function switchDrawerTab(tabId) {
    HAT.settings.activeDrawerTab = tabId;
    saveSettings();
    if (!HAT.drawerOpen) {
      toggleDrawer(true);
    } else {
      renderDrawerBody();
    }
  }

  function refreshAllUI(passive = false) {
    renderMiniHud();
    measureBottomStack();
    ensureSidebarButton();
    const unread = HAT.alerts.filter(a => !a.read).length;
    const fabBadge = document.getElementById('hat-fab-badge');
    if (fabBadge) {
      fabBadge.textContent = String(unread);
      fabBadge.classList.toggle('hat-zero', unread === 0);
    }
    updateDocumentTitleAlertBadge();
    if (HAT.drawerOpen) {
      // A background data refresh must not rebuild the drawer under an open dropdown or a
      // field being typed in (it closes the dropdown and wipes the text).
      const el = document.activeElement;
      const body = document.getElementById('hat-drawer-body');
      const busy = passive && el && body && body.contains(el) &&
        (el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' ||
          (el.tagName === 'INPUT' && !/^(checkbox|radio|button|range)$/i.test(el.type || '')));
      if (!busy) renderDrawerBody();
    }
  }

  // Render the Compact Mini-HUD Bar (QoL)
  function renderMiniHud() {
    const hud = document.getElementById('hat-mini-hud');
    if (!hud) return;

    const pos = HAT.settings.miniHudPosition || 'top';
    const compact = isCompactLayout();
    hud.className = `hat-pos-${pos}${compact ? ' hat-hud-compact' : ''}`;
    document.body.classList.toggle('hat-hud-top-pad', pos === 'top');
    document.body.classList.toggle('hat-hud-bottom-pad', pos === 'bottom');
    document.body.classList.toggle('hat-hud-off', pos === 'hidden');
    if (pos === 'hidden') {
      hud.dataset.sig = '';
      return;
    }
    if (compact) {
      renderCompactHud(hud);
      return;
    }
    hud.dataset.sig = '';

    const showVitals = HAT.settings.hudShowVitals !== false;
    const showCityStatus = HAT.settings.hudShowCityStatus !== false;
    const vitals = getLiveVitals();
    const timers = getUnifiedTimers();
    const sync = getBoosterEnergySyncStatus();
    const nw = calculateNetWorth();
    const resetInfo = getDailyResetAndChores();

    const tuna = timers.consumables.find(c => c.id === 'tuna');
    const catnip = timers.consumables.find(c => c.id === 'catnip');
    const yarn = timers.yarn;
    const cafePet = timers.cafe.find(c => c.id === 'cafe_pet');
    const compReadyCount = timers.companion.filter(c => c.ready).length;
    const crewChain = timers.chains.find(c => c.id === 'crew_chain');
    const activeJob = timers.crewJobs[0] || null;
    const maturedDeposits = timers.deposits.filter(d => d.ready).length;
    const nextDeposit = timers.deposits[0] || null;

    const eFullText = vitals.energy.msToFull > 0 ? fmtDuration(vitals.energy.msToFull) : 'FULL!';
    const nFullText = vitals.nerve.msToFull > 0 ? fmtDuration(vitals.nerve.msToFull) : 'FULL!';
    const hFullText = vitals.happiness.msToFull > 0 ? fmtDuration(vitals.happiness.msToFull) : 'FULL!';

    // Plain-language states: "Ready · 6 left", "None left", never bare "(×0)" or "[1]"
    const supplyText = (c) => {
      if (!c) return '—';
      if (c.usedUp) return 'Daily cap hit';
      if (c.remainingMs > 0) return fmtDuration(c.remainingMs);
      return c.qty > 0 ? `Ready · ${c.qty} left` : 'None left';
    };
    const usedToday = (id) => {
      const n = HAT.dailyTallies.counts[id] || 0;
      return n > 0 ? ` <span class="hat-muted" title="Used today">· ${n} today</span>` : '';
    };
    const tunaText = supplyText(tuna);
    const teaText = supplyText(catnip);
    const yarnText = yarn.itemRemainingMs > 0 ? fmtDuration(yarn.itemRemainingMs) : (yarn.qty > 0 ? `Ready · ${yarn.qty} left` : 'None left');
    const cafeText = cafePet ? (cafePet.remainingMs > 0 ? fmtDuration(cafePet.remainingMs) : 'Ready!') : '—';

    hud.innerHTML = `
      <div class="hat-hud-left">
        <span class="hat-hud-brand" data-hat-open="timers" title="Open Hiss & Tell Drawer">
          ${CROW_ICONS.mini}
          <span>SHAT HUD</span>
        </span>
        ${showVitals ? `
        <span class="hat-hud-pill ${vitals.energy.msToFull === 0 ? 'hat-pill-red' : ''}" data-hat-nav="/cat-tree" title="Energy (time until full) · Click for Cat Tree">
          ⚡ Energy <b class="hat-hud-num hat-hud-num-ratio">${vitals.energy.cur}/${vitals.energy.cap}</b> <span class="hat-hud-num hat-hud-num-paren">(${eFullText})</span>
        </span>
        <span class="hat-hud-pill ${vitals.nerve.msToFull === 0 ? 'hat-pill-red' : ''}" data-hat-nav="/crimes" title="Nerve (time until full) · Click for Crimes">
          🔥 Nerve <b class="hat-hud-num hat-hud-num-ratio">${vitals.nerve.cur}/${vitals.nerve.cap}</b> <span class="hat-hud-num hat-hud-num-paren">(${nFullText})</span>
        </span>
        <span class="hat-hud-pill" data-hat-nav="/cat-cafe" title="Happy (time until full)">
          😺 Happy <b class="hat-hud-num hat-hud-num-ratio">${vitals.happiness.cur}/${vitals.happiness.cap}</b> <span class="hat-hud-num hat-hud-num-paren">(${hFullText})</span>
        </span>
        ` : ''}
        <span class="hat-hud-pill ${sync.color === 'red' ? 'hat-pill-red' : 'hat-pill-emerald'}" data-hat-open="timers" title="${escapeHtml(sync.detail)}">
          🔄 <b>${escapeHtml(sync.status === 'sync_bad' ? 'Desync!' : 'Sync OK')}</b>
        </span>
        <span class="hat-hud-pill ${tuna && tuna.ready && tuna.qty > 0 ? 'hat-pill-emerald' : ''}" data-hat-nav="/purrse" title="Premium Tuna cooldown">
          🐟 Tuna: <b data-hat-cd="${tuna?.expires || 0}">${tunaText}</b>${usedToday('tuna')}
        </span>
        <span class="hat-hud-pill ${catnip && catnip.ready && catnip.qty > 0 ? 'hat-pill-emerald' : ''}" data-hat-nav="/purrse" title="Catnip Tea cooldown">
          🍵 Tea: <b data-hat-cd="${catnip?.expires || 0}">${teaText}</b>${usedToday('catnip')}
        </span>
        <span class="hat-hud-pill ${yarn.readyToUsePurrse || yarn.readyToPlayCompanion ? 'hat-pill-emerald' : ''}" data-hat-nav="/purrse" title="Ball of Yarn">
          🧶 Yarn: <b data-hat-cd="${yarn.itemCooldownExpires || 0}">${yarnText}</b>
        </span>
        <span class="hat-hud-pill ${cafePet && cafePet.ready ? 'hat-pill-emerald' : ''}" data-hat-nav="/cat-cafe" title="Cat Café: pet the cat">
          ☕ Café: <b data-hat-cd="${cafePet?.expires || 0}">${cafeText}</b>
        </span>
        <span class="hat-hud-pill ${compReadyCount > 0 ? 'hat-pill-emerald' : ''}" data-hat-nav="/companion" title="Companion care">
          🐾 Companion: <b>${compReadyCount > 0 ? `${compReadyCount} ready` : 'Not yet'}</b>
        </span>
        ${crewChain ? `
          <span class="hat-hud-pill ${crewChain.remainingMs < 120000 && !crewChain.noSaveNeeded ? 'hat-pill-red' : 'hat-pill-purple'}" data-hat-nav="/crimes" title="${crewChain.endsAtDailyReset ? 'Chain resets at 00:00 UTC' : crewChain.belowDayBest && !crewChain.nearMilestone ? `Today's longest chain (${crewChain.dayBest}) already ended; this one doesn't need saving until it's halfway to the next unpaid milestone or passes that` : 'Active Crew Chain Fuse'} · Click for Crimes">
            ⛓ Chain <b>${crewChain.count}/${crewChain.nextMilestone}</b> <span class="hat-hud-num hat-hud-num-paren">(${crewChain.endsAtDailyReset ? 'resets ' : ''}<b data-hat-cd="${crewChain.expires}">${fmtDuration(crewChain.remainingMs)}</b>)</span>
          </span>
        ` : ''}
        ${activeJob ? `
          <span class="hat-hud-pill ${activeJob.ready ? 'hat-pill-emerald' : ''}" data-hat-nav="/crew" title="Active Crew Job Timer">
            💼 Job: <b data-hat-cd="${activeJob.expires}">${activeJob.remainingMs > 0 ? fmtDuration(activeJob.remainingMs) : 'Ready'}</b>
          </span>
        ` : ''}
        ${showCityStatus && timers.inbox.bountyOnMe > 0 ? `
          <span class="hat-hud-pill hat-pill-red" data-hat-nav="/hiss-list" title="Active bounty on your head">
            🎯 Bounty: <b>${fmtCompactMoney(timers.inbox.bountyOnMe)}</b>
          </span>
        ` : ''}
        ${showCityStatus && timers.lockout.inJail ? `
          <span class="hat-hud-pill hat-pill-red" data-hat-nav="/purrgatory" title="Time remaining in Purrgatory">
            🔒 Jail: <b data-hat-cd="${timers.lockout.jailUntil}">${fmtDuration(timers.lockout.jailRemainingMs)}</b>
          </span>
        ` : ''}
        ${showCityStatus && timers.lockout.inVet ? `
          <span class="hat-hud-pill hat-pill-red" data-hat-nav="/purrse" title="Time remaining at the Vet">
            🏥 Vet: <b data-hat-cd="${timers.lockout.vetUntil}">${fmtDuration(timers.lockout.vetRemainingMs)}</b>
          </span>
        ` : ''}
        ${showCityStatus && timers.education && (timers.education.active || timers.education.idle) ? `
          <span class="hat-hud-pill ${timers.education.ready || timers.education.idle ? 'hat-pill-emerald' : ''}" data-hat-nav="/education" title="Education: ${escapeHtml(timers.education.name)}">
            🎓 Edu: ${timers.education.active ? `<b data-hat-cd="${timers.education.expires}">${timers.education.remainingMs > 0 ? fmtDuration(timers.education.remainingMs) : 'Done!'}</b>` : `<b>Enroll!</b>`}
          </span>
        ` : ''}
        ${showCityStatus && maturedDeposits > 0 ? `
          <span class="hat-hud-pill hat-pill-emerald" data-hat-nav="/feline-bank" title="Matured Feline Bank deposit ready">
            🏦 Bank: <b>${maturedDeposits} ready</b>
          </span>
        ` : (showCityStatus && nextDeposit && nextDeposit.remainingMs > 0 && nextDeposit.remainingMs < 3600000 ? `
          <span class="hat-hud-pill" data-hat-nav="/feline-bank" title="Next bank deposit maturity">
            🏦 Bank: <b data-hat-cd="${nextDeposit.expires}">${fmtDuration(nextDeposit.remainingMs)}</b>
          </span>
        ` : '')}
        ${showCityStatus && timers.inbox.tradesNeedingYou.length > 0 ? `
          <span class="hat-hud-pill hat-pill-emerald" data-hat-nav="/trading" title="Direct trade waiting on you">
            🤝 Trade: <b>${timers.inbox.tradesNeedingYou.length} waiting</b>
          </span>
        ` : ''}
      </div>
      <div class="hat-hud-right">
        ${showVitals ? `
        <span class="hat-hud-pill hat-hud-group-start" data-hat-open="market" title="Total Net Worth Snapshot">
          💎 Net worth: <b class="hat-hud-num hat-hud-num-money">${fmtCompactMoney(nw.total)}</b>
        </span>
        ` : ''}
        <span class="hat-hud-pill ${showVitals ? '' : 'hat-hud-group-start'}" data-hat-open="timers" title="Time until Daily Server Reset">
          🌙 Reset: <b data-hat-cd="${resetInfo.resetAt}">${fmtDuration(resetInfo.msToReset)}</b>
        </span>
        <span class="hat-hud-pill" data-hat-open="settings" title="Crow Settings">
          ${CROW_ICONS.settings}
        </span>
      </div>
    `;
    // Clicks are handled by the delegated listener set up in mountGlobalShellUI()
  }

  // Things the player can act on right now, for the one-line phone HUD.
  // Each: { icon, text, nav | open, tone: 'emerald' | 'red' | 'gold', cd? }
  function getActionableHudItems() {
    const items = [];
    const st = HAT.gameState;
    if (!st || !st.player) return items;
    const timers = getUnifiedTimers();
    const vitals = getLiveVitals();
    const sync = getBoosterEnergySyncStatus();
    const warnMs = Math.max(30, Number(HAT.settings.crewChainWarnSeconds || 120)) * 1000;

    // Urgent first
    const chain = timers.chains.find(c => c.id === 'crew_chain');
    if (chain && chain.remainingMs > 0 && chain.remainingMs <= warnMs && !chain.noSaveNeeded) {
      items.push({ icon: '⛓', text: `Chain ${chain.count} dies in`, cd: chain.expires, nav: '/crimes', tone: 'red' });
    }
    if (HAT.settings.hudShowCityStatus !== false) {
      if (timers.inbox.bountyOnMe > 0) {
        items.push({ icon: '🎯', text: `Bounty <b>${fmtCompactMoney(timers.inbox.bountyOnMe)}</b>`, nav: '/hiss-list', tone: 'red' });
      }
      if (timers.lockout.inJail) {
        items.push({ icon: '🔒', text: 'Jail', cd: timers.lockout.jailUntil, nav: '/purrgatory', tone: 'red' });
      } else if (timers.lockout.inVet) {
        items.push({ icon: '🏥', text: 'Vet', cd: timers.lockout.vetUntil, nav: '/purrse', tone: 'red' });
      }
    }
    const hungry = timers.companion.find(c => c.urgent);
    if (hungry) items.push({ icon: '🐾', text: 'Companion <b>hungry</b>', nav: '/companion', tone: 'red' });
    if (sync.status === 'sync_bad') items.push({ icon: '🔄', text: 'Booster <b>desync</b>', open: 'timers', tone: 'red' });

    // Ready to do
    if (HAT.settings.hudShowCityStatus !== false) {
      if (timers.inbox.tradesNeedingYou.length > 0) {
        items.push({ icon: '🤝', text: `Trade <b>waiting</b>`, nav: '/trading', tone: 'gold' });
      }
      const maturedDeps = timers.deposits.filter(d => d.ready).length;
      if (maturedDeps > 0) items.push({ icon: '🏦', text: `Bank CD <b>ready</b>`, nav: '/feline-bank', tone: 'emerald' });
      if (timers.education && timers.education.ready) items.push({ icon: '🎓', text: 'Course <b>done</b>', nav: '/education', tone: 'emerald' });
      else if (timers.education && timers.education.idle) items.push({ icon: '🎓', text: 'Edu <b>idle</b>', nav: '/education', tone: 'gold' });
      if (timers.shift && timers.shift.ready) items.push({ icon: '💼', text: 'Shift <b>done</b>', nav: '/purrfessions', tone: 'emerald' });
      if (timers.heist && timers.heist.ready) items.push({ icon: '🎭', text: 'Heist <b>done</b>', nav: '/heists', tone: 'emerald' });
      if (timers.inbox.contractsReady > 0) items.push({ icon: '📋', text: `<b>${timers.inbox.contractsReady}</b> contract${timers.inbox.contractsReady > 1 ? 's' : ''}`, nav: '/contracts', tone: 'emerald' });
    }
    const compReady = timers.companion.filter(c => c.ready && !c.urgent).length;
    if (compReady > 0) items.push({ icon: '🐾', text: `Companion <b>${compReady > 1 ? compReady + ' ready' : 'ready'}</b>`, nav: '/companion', tone: 'emerald' });
    const cafeReady = timers.cafe.filter(c => c.ready);
    if (cafeReady.length) items.push({ icon: '☕', text: `Café <b>${cafeReady.length > 1 ? cafeReady.length + ' ready' : 'ready'}</b>`, nav: '/cat-cafe', tone: 'emerald' });
    const supplyIcons = { tuna: '🐟', catnip: '🍵', yarn: '🧶' };
    const supplyNames = { tuna: 'Tuna', catnip: 'Tea', yarn: 'Yarn' };
    for (const c of timers.consumables) {
      if (supplyIcons[c.id] && c.ready && c.qty > 0) {
        items.push({ icon: supplyIcons[c.id], text: `${supplyNames[c.id]} <b>ready</b>`, nav: '/purrse', tone: 'emerald' });
      }
    }
    const jobsBack = timers.crewJobs.filter(j => j.ready).length;
    if (jobsBack) items.push({ icon: '💼', text: `Crew job <b>back</b>`, nav: '/crew', tone: 'emerald' });
    const muteLockedHud = HAT.settings.muteOverflowWhenLocked !== false && timers.lockout.locked;
    if (!muteLockedHud) {
      if (vitals.energy.cap > 0 && vitals.energy.cur >= vitals.energy.cap) items.push({ icon: '⚡', text: 'Energy <b>full</b>', nav: '/cat-tree', tone: 'gold' });
      if (vitals.nerve.cap > 0 && vitals.nerve.cur >= vitals.nerve.cap) items.push({ icon: '🔥', text: 'Nerve <b>full</b>', nav: '/crimes', tone: 'gold' });
    }

    if (items.length === 0) {
      // Nothing to do: show the next thing that will be ready
      const upcoming = [
        ...timers.consumables.filter(c => supplyIcons[c.id] && !c.usedUp && c.qty > 0 && c.remainingMs > 0)
          .map(c => ({ name: supplyNames[c.id], expires: c.expires, nav: '/purrse' })),
        ...timers.cafe.filter(c => c.remainingMs > 0).map(c => ({ name: 'Café', expires: c.expires, nav: '/cat-cafe' })),
        ...timers.crewJobs.filter(j => j.remainingMs > 0).map(j => ({ name: 'Crew job', expires: j.expires, nav: '/crew' }))
      ].sort((a, b) => a.expires - b.expires);
      const compNext = timers.companion.filter(c => c.remainingMs > 0).sort((a, b) => a.expires - b.expires)[0];
      if (compNext && (!upcoming[0] || compNext.expires < upcoming[0].expires)) {
        upcoming.unshift({ name: 'Companion', expires: compNext.expires, nav: '/companion' });
      }
      const next = upcoming[0];
      items.push(next
        ? { icon: '✓', text: `All caught up · ${next.name} in`, cd: next.expires, nav: next.nav, tone: 'quiet' }
        : { icon: '✓', text: 'All caught up', open: 'timers', tone: 'quiet' });
    }
    return items;
  }

  // Phone HUD: crow button (the single way into Hiss & Tell) + a scrollable strip of
  // only the things you can act on. Everything else lives in the drawer.
  function renderCompactHud(hud) {
    const unread = HAT.alerts.filter(a => !a.read).length;
    const items = getActionableHudItems();
    // "Energy, Nerve, Happy & net worth in the bar" applies here too: quiet chips after the
    // actionable ones (a full Energy/Nerve bar already has its own gold "full" chip).
    if (HAT.settings.hudShowVitals !== false && HAT.gameState && HAT.gameState.player) {
      const vitals = getLiveVitals();
      const bars = [
        { key: 'energy', icon: '⚡', label: 'Energy', nav: '/cat-tree', hasFullChip: true },
        { key: 'nerve', icon: '🔥', label: 'Nerve', nav: '/crimes', hasFullChip: true },
        { key: 'happiness', icon: '😺', label: 'Happy', nav: '/cat-cafe', hasFullChip: false }
      ];
      for (const b of bars) {
        const v = vitals[b.key];
        const full = v.cap > 0 && v.cur >= v.cap;
        if (full && b.hasFullChip) continue;
        items.push({
          icon: b.icon,
          text: `${b.label} <b>${v.cur}/${v.cap}</b>${full ? '' : ' · full in'}`,
          cd: full ? 0 : v.fullAt,
          nav: b.nav,
          tone: 'quiet'
        });
      }
      items.push({ icon: '💎', text: `Net worth <b>${fmtCompactMoney(calculateNetWorth().total)}</b>`, open: 'market', tone: 'quiet' });
    }
    const chips = items.map(it => `
      <span class="hat-chud-chip hat-tone-${it.tone}" ${it.nav ? `data-hat-nav="${it.nav}"` : `data-hat-open="${it.open || 'timers'}"`} role="button" tabindex="0">
        <span aria-hidden="true">${it.icon}</span>
        <span>${it.text}${it.cd ? ` <b data-hat-cd="${it.cd}">${fmtDuration(Math.max(0, it.cd - Date.now()))}</b>` : ''}</span>
      </span>
    `).join('');
    const html = `
      <button type="button" class="hat-chud-crow" data-hat-open="${unread > 0 ? 'alerts' : 'timers'}" data-hat-toggle="1"
        aria-label="Open Hiss & Tell${unread > 0 ? ` (${unread} unread alerts)` : ''}">
        ${CROW_ICONS.mini}
        ${unread > 0 ? `<span class="hat-chud-badge">${unread > 99 ? '99+' : unread}</span>` : ''}
      </button>
      <div class="hat-chud-strip">${chips}</div>
    `;
    // Re-rendered every second on phones; only touch the DOM when something other
    // than a ticking countdown changed (keeps the strip's scroll position too).
    const sig = html.replace(/(data-hat-cd="\d+"[^>]*>)[^<]*/g, '$1');
    if (hud.dataset.sig === sig) return;
    const strip = hud.querySelector('.hat-chud-strip');
    const scrollX = strip ? strip.scrollLeft : 0;
    hud.dataset.sig = sig;
    hud.innerHTML = html;
    const newStrip = hud.querySelector('.hat-chud-strip');
    if (newStrip && scrollX) newStrip.scrollLeft = scrollX;
  }

  // Live 1-second ticker for all [data-hat-cd] elements in HUD, Drawer & In-Page banners
  function updateLiveCountdownsInDOM() {
    const now = Date.now();
    document.querySelectorAll('[data-hat-cd]').forEach(el => {
      const exp = Number(el.getAttribute('data-hat-cd') || 0);
      if (!exp) return;
      const rem = exp - now;
      if (rem > 0) {
        const next = fmtDuration(rem);
        if (el.textContent !== next) el.textContent = next;
        el.setAttribute('data-hat-ticking', '1');
        return;
      }
      // Expired. If the renderer drew it already-expired, leave its label alone
      // ("Complete", "Capped", "Ready (2)" ...); overwriting it with a different word made the
      // text flash every time the page re-rendered. Only finish a countdown we were running.
      if (el.getAttribute('data-hat-ticking') === '1') {
        el.removeAttribute('data-hat-ticking');
        el.textContent = el.getAttribute('data-hat-done') || 'Ready!';
      }
    });
  }

  /* ==========================================================================
   * 8B. DRAWER TABS RENDERER (ALERTS, TIMERS, MARKET, GYM, CREW, SETTINGS)
   * ========================================================================== */

  function renderDrawerBody() {
    const body = document.getElementById('hat-drawer-body');
    const drawer = document.getElementById('hat-drawer');
    if (!body || !drawer) return;

    const activeTab = HAT.settings.activeDrawerTab || 'timers';
    drawer.querySelectorAll('.hat-tab-btn').forEach(btn => {
      btn.classList.toggle('hat-active', btn.getAttribute('data-tab') === activeTab);
    });

    if (activeTab === 'alerts') {
      renderTabAlerts(body);
    } else if (activeTab === 'timers') {
      renderTabTimers(body);
    } else if (activeTab === 'market') {
      renderTabMarket(body);
    } else if (activeTab === 'gym') {
      renderTabGymCrimes(body);
    } else if (activeTab === 'crew') {
      renderTabCrewDossier(body);
    } else if (activeTab === 'settings') {
      renderTabSettings(body);
    }
  }

  // TAB 1: ALERTS & MEWS FEED
  function renderTabAlerts(body) {
    const unreadCount = HAT.alerts.filter(a => !a.read).length;
    const events = Array.isArray(HAT.gameState?.events) ? HAT.gameState.events.slice(0, 10) : [];

    body.innerHTML = `
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>${CROW_ICONS.mini} Multi-Channel Alert Feed (${unreadCount} unread)</h3>
          <div style="display:flex;gap:5px;">
            <button type="button" class="hat-btn hat-btn-xs hat-btn-emerald" id="hat-mark-all-read">✓ Mark Read</button>
            <button type="button" class="hat-btn hat-btn-xs hat-btn-red" id="hat-clear-alerts">🗑 Clear</button>
          </div>
        </div>
        <div class="hat-row-list">
          ${HAT.alerts.length === 0 ? `<div class="hat-muted" style="padding:10px;text-align:center;">No alerts recorded yet. The crows are watching the rooftops...</div>` : ''}
          ${HAT.alerts.slice(0, 25).map(a => `
            <div class="hat-row-item" style="border-left: 3.5px solid var(--shat-${a.severity === 'emerald' ? 'emerald' : (a.severity === 'red' ? 'red' : (a.severity === 'purple' ? 'purple' : 'gold'))}); opacity: ${a.read ? '0.68' : '1'};">
              <div style="flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="color:var(--shat-gold);">${escapeHtml(a.title)}</strong>
                  ${a.isLate ? `<span class="hat-badge hat-badge-red">OVERDUE · ${fmtDuration(a.lateByMs)} late</span>` : ''}
                  ${!a.read ? `<span class="hat-badge hat-badge-emerald">NEW</span>` : ''}
                </div>
                <div style="font-size:11.5px;margin-top:2px;">${escapeHtml(a.body)}</div>
                <small class="hat-muted">${fmtClockTime(a.createdAt)}</small>
              </div>
              <button type="button" class="hat-btn hat-btn-xs hat-btn-gold hat-alert-jump" data-id="${a.id}" data-link="${escapeHtml(a.linkPath)}">
                ${escapeHtml(a.linkLabel || 'Go')} →
              </button>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="hat-card">
        <div class="hat-card-head">
          <h3>📰 The Mews Event Monitor (${HAT.gameState?.mewsUnread || 0} unread in-game)</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-purple" data-hat-go="/mews">Open Mews →</button>
        </div>
        <div class="hat-row-list">
          ${events.length === 0 ? `<div class="hat-muted">No recent Mews events in state snapshot.</div>` : ''}
          ${events.map(ev => `
            <div class="hat-row-item">
              <div style="flex:1;">
                <span class="hat-badge hat-badge-purple">${escapeHtml(ev.kind || 'event')}</span>
                <span style="margin-left:5px;">${escapeHtml(ev.body || '')}</span>
              </div>
              <small class="hat-muted">${fmtClockTime(ev.created_at)}</small>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    body.querySelector('#hat-mark-all-read')?.addEventListener('click', () => {
      HAT.alerts.forEach(a => { a.read = true; });
      saveJson(STORAGE_KEYS.ALERTS_LIST, HAT.alerts);
      refreshAllUI();
    });
    body.querySelector('#hat-clear-alerts')?.addEventListener('click', () => {
      HAT.alerts = [];
      saveJson(STORAGE_KEYS.ALERTS_LIST, HAT.alerts);
      refreshAllUI();
    });
    body.querySelectorAll('.hat-alert-jump').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const link = btn.getAttribute('data-link');
        const found = HAT.alerts.find(x => x.id === id);
        if (found) found.read = true;
        saveJson(STORAGE_KEYS.ALERTS_LIST, HAT.alerts);
        toggleDrawer(false);
        navigateSpa(link);
        refreshAllUI();
      });
    });
    body.querySelectorAll('[data-hat-go]').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleDrawer(false);
        navigateSpa(btn.getAttribute('data-hat-go'));
      });
    });
  }

  // TAB 2: TIMERS, RESOURCES & DAILY HABITS
  function renderTabTimers(body) {
    const vitals = getLiveVitals();
    const timers = getUnifiedTimers();
    const sync = getBoosterEnergySyncStatus();
    const resetInfo = getDailyResetAndChores();

    body.innerHTML = `
      <!-- Full-Bar Overflow Warnings & Booster Sync Indicator -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>⚡ Full-Bar Overflow &amp; Booster Sync</h3>
          <span class="hat-badge hat-badge-${sync.color === 'red' ? 'red' : 'emerald'}">${escapeHtml(sync.status === 'sync_bad' ? 'DESYNC WARNING' : 'SYNC OPTIMAL')}</span>
        </div>
        <div class="hat-row-item" style="margin-bottom:8px; border-left:3.5px solid var(--shat-${sync.color === 'red' ? 'red' : 'emerald'});">
          <div>
            <strong style="color:var(--shat-gold);">${escapeHtml(sync.label)}</strong>
            <div class="hat-muted" style="margin-top:2px;">${escapeHtml(sync.detail)}</div>
          </div>
        </div>
        <div class="hat-grid-2">
          ${[
            { key: 'energy', label: 'Energy', icon: '⚡', link: '/cat-tree' },
            { key: 'nerve', label: 'Nerve', icon: '🔥', link: '/crimes' },
            { key: 'happiness', label: 'Happiness', icon: '😺', link: '/cat-cafe' },
            { key: 'health', label: 'Health', icon: '❤️', link: '/purrse' }
          ].map(b => {
            const p = vitals[b.key];
            const isFull = p.msToFull <= 0;
            return `
              <div class="hat-stat-box" style="cursor:pointer;" data-hat-go="${b.link}">
                <small>${b.icon} ${b.label} (${p.cur}/${p.cap}) · +${p.rate}/m</small>
                <strong style="color:${isFull ? 'var(--shat-red)' : 'var(--shat-emerald)'};">
                  ${isFull ? '100% FULL (Overflowing!)' : `Full in <span data-hat-cd="${p.fullAt}">${fmtDuration(p.msToFull)}</span>`}
                </strong>
                <small class="hat-muted">${isFull ? 'Spend now!' : `At ${fmtClockTime(p.fullAt)}`}</small>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Consumable Cooldowns & Daily Usage Tallies (Tuna & Tea) -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🐟 Consumable Cooldowns &amp; Daily Tallies</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/purrse">Open Purrse →</button>
        </div>
        <div class="hat-row-list">
          ${timers.consumables.map(c => `
            <div class="hat-row-item">
              <div>
                <strong>${escapeHtml(c.name)}</strong>
                <span class="hat-badge hat-badge-purple" style="margin-left:5px;">×${c.qty} in bag</span>
                ${c.usedUp ? `<span class="hat-badge hat-badge-red" style="margin-left:4px;">Daily Cap Hit</span>` : ''}
                <div class="hat-muted">
                  Cooldown: <b style="color:${c.ready ? 'var(--shat-emerald)' : 'var(--shat-gold)'};" data-hat-cd="${c.expires}">${c.remainingMs > 0 ? fmtDuration(c.remainingMs) : (c.usedUp ? 'Capped Today' : 'Ready Now!')}</b>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;">
                <span class="hat-badge hat-badge-gold" title="Used Today">Today: ${c.dailyCount}${c.dailyCap ? `/${c.dailyCap}` : ''}</span>
                <button type="button" class="hat-btn hat-btn-xs" data-tally-item="${c.id}" data-tally-delta="-1">−</button>
                <button type="button" class="hat-btn hat-btn-xs" data-tally-item="${c.id}" data-tally-delta="1">+</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Ball of Yarn Dedicated Tracker -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🧶 Ball of Yarn Tracker</h3>
          <span class="hat-badge ${timers.yarn.qty > 0 ? 'hat-badge-emerald' : 'hat-badge-red'}">${timers.yarn.qty} Owned</span>
        </div>
        <div class="hat-grid-2">
          <div class="hat-stat-box" data-hat-go="/purrse" style="cursor:pointer;">
            <small>Purrse Consumable (+25 Happy)</small>
            <strong style="color:${timers.yarn.readyToUsePurrse ? 'var(--shat-emerald)' : 'var(--shat-gold)'};" data-hat-cd="${timers.yarn.itemCooldownExpires}">
              ${timers.yarn.itemRemainingMs > 0 ? fmtDuration(timers.yarn.itemRemainingMs) : (timers.yarn.qty > 0 ? 'Ready to Use!' : 'None in Bag')}
            </strong>
          </div>
          <div class="hat-stat-box" data-hat-go="/companion" style="cursor:pointer;">
            <small>Companion Play Toss</small>
            <strong style="color:${timers.yarn.readyToPlayCompanion ? 'var(--shat-emerald)' : 'var(--shat-gold)'};" data-hat-cd="${timers.yarn.companionPlayAt}">
              ${timers.yarn.companionPlayRemainingMs > 0 ? fmtDuration(timers.yarn.companionPlayRemainingMs) : (timers.yarn.qty > 0 ? 'Ready to Throw!' : 'Buy Yarn at Whiskers')}
            </strong>
          </div>
        </div>
      </section>

      <!-- Cat Café & Companion Timers -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>☕ Cat Café &amp; 🐾 Companion Timers</h3>
          <div style="display:flex;gap:5px;">
            <button type="button" class="hat-btn hat-btn-xs" data-hat-go="/cat-cafe">Café →</button>
            <button type="button" class="hat-btn hat-btn-xs" data-hat-go="/companion">Companion →</button>
          </div>
        </div>
        <div class="hat-row-list">
          ${[...timers.cafe, ...timers.companion].map(t => `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="${t.linkPath}">
              <div>
                <strong>${escapeHtml(t.name)}</strong>
                <div class="hat-muted">${escapeHtml(t.sub || '')}</div>
              </div>
              <span class="hat-badge ${t.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}" data-hat-cd="${t.expires}">
                ${t.remainingMs > 0 ? fmtDuration(t.remainingMs) : 'Ready!'}
              </span>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- City Timers: Education, Bank CDs, Shift, Heist & Status -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🏙 City Timers &amp; Status</h3>
          <div style="display:flex;gap:5px;">
            <button type="button" class="hat-btn hat-btn-xs" data-hat-go="/education">Edu →</button>
            <button type="button" class="hat-btn hat-btn-xs" data-hat-go="/feline-bank">Bank →</button>
          </div>
        </div>
        <div class="hat-row-list">
          ${timers.inbox.bountyOnMe > 0 ? `
            <div class="hat-row-item" style="cursor:pointer;border-left:3.5px solid var(--shat-red);" data-hat-go="/hiss-list">
              <div><strong>🎯 Active Bounty on Your Head</strong><div class="hat-muted">Bank your pocket cash and watch out!</div></div>
              <span class="hat-badge hat-badge-red">${fmtMoney(timers.inbox.bountyOnMe)}</span>
            </div>
          ` : ''}
          ${timers.lockout.inJail ? `
            <div class="hat-row-item" style="cursor:pointer;border-left:3.5px solid var(--shat-red);" data-hat-go="/purrgatory">
              <div><strong>🔒 In Purrgatory</strong><div class="hat-muted">Release time</div></div>
              <span class="hat-badge hat-badge-red" data-hat-cd="${timers.lockout.jailUntil}">${fmtDuration(timers.lockout.jailRemainingMs)}</span>
            </div>
          ` : ''}
          ${timers.lockout.inVet ? `
            <div class="hat-row-item" style="cursor:pointer;border-left:3.5px solid var(--shat-red);" data-hat-go="/purrse">
              <div><strong>🏥 At the Vet</strong><div class="hat-muted">Recovery time</div></div>
              <span class="hat-badge hat-badge-red" data-hat-cd="${timers.lockout.vetUntil}">${fmtDuration(timers.lockout.vetRemainingMs)}</span>
            </div>
          ` : ''}
          ${timers.education ? `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="/education">
              <div>
                <strong>🎓 Education · ${escapeHtml(timers.education.name)}</strong>
                <div class="hat-muted">${timers.education.idle ? 'Seat is empty — enroll to keep learning!' : (timers.education.active ? 'In progress' : 'All courses finished')}</div>
              </div>
              <span class="hat-badge ${timers.education.ready ? 'hat-badge-emerald' : (timers.education.idle ? 'hat-badge-red' : 'hat-badge-gold')}" ${timers.education.expires ? `data-hat-cd="${timers.education.expires}"` : ''}>
                ${timers.education.active ? (timers.education.remainingMs > 0 ? fmtDuration(timers.education.remainingMs) : 'Complete!') : (timers.education.idle ? 'Idle Seat' : 'Done ✓')}
              </span>
            </div>
          ` : ''}
          ${timers.deposits.map(dep => `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="/feline-bank">
              <div>
                <strong>🏦 Feline Bank CD · ${fmtMoney(dep.amount)}</strong>
                <div class="hat-muted">${dep.rate ? `Rate: +${(dep.rate * 100).toFixed(1)}%` : 'Open deposit'}</div>
              </div>
              <span class="hat-badge ${dep.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}" data-hat-cd="${dep.expires}">
                ${dep.remainingMs > 0 ? fmtDuration(dep.remainingMs) : 'Matured!'}
              </span>
            </div>
          `).join('')}
          ${timers.shift ? `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="/purrfessions">
              <div>
                <strong>💼 Shift · ${escapeHtml(timers.shift.name)}</strong>
                <div class="hat-muted">${timers.shift.pay ? `Est. wages: ${fmtMoney(timers.shift.pay)}` : 'Purrfessions shift'}</div>
              </div>
              <span class="hat-badge ${timers.shift.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}" data-hat-cd="${timers.shift.expires}">
                ${timers.shift.remainingMs > 0 ? fmtDuration(timers.shift.remainingMs) : 'Collect!'}
              </span>
            </div>
          ` : ''}
          ${timers.heist ? `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="/heists">
              <div>
                <strong>🎭 Heist · ${escapeHtml(timers.heist.name)}</strong>
                <div class="hat-muted">Active crew/city heist</div>
              </div>
              <span class="hat-badge ${timers.heist.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}" data-hat-cd="${timers.heist.expires}">
                ${timers.heist.remainingMs > 0 ? fmtDuration(timers.heist.remainingMs) : 'Finished!'}
              </span>
            </div>
          ` : ''}
          ${(timers.inbox.tradesNeedingYou.length > 0 || timers.inbox.meowlUnread > 0 || timers.inbox.meritsAvailable > 0 || timers.inbox.contractsReady > 0) ? `
            <div class="hat-row-item" style="flex-wrap:wrap;gap:6px;">
              ${timers.inbox.tradesNeedingYou.length > 0 ? `<button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/trading">🤝 ${timers.inbox.tradesNeedingYou.length} Trade Waiting</button>` : ''}
              ${timers.inbox.contractsReady > 0 ? `<button type="button" class="hat-btn hat-btn-xs hat-btn-emerald" data-hat-go="/contracts">📋 ${timers.inbox.contractsReady} Contract Ready</button>` : ''}
              ${timers.inbox.meritsAvailable > 0 ? `<button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/merits">🏅 ${timers.inbox.meritsAvailable} Unspent Merit</button>` : ''}
              ${timers.inbox.meowlUnread > 0 ? `<button type="button" class="hat-btn hat-btn-xs hat-btn-purple" data-hat-go="/meowl">✉️ ${timers.inbox.meowlUnread} Unread Meowl</button>` : ''}
            </div>
          ` : ''}
          ${!timers.education && timers.deposits.length === 0 && !timers.shift && !timers.heist && !timers.lockout.locked && timers.inbox.bountyOnMe <= 0 && timers.inbox.tradesNeedingYou.length === 0 && timers.inbox.meritsAvailable <= 0 && timers.inbox.contractsReady <= 0 && timers.inbox.meowlUnread <= 0 ? `
            <div class="hat-muted">No active education, bank deposits, shifts, or heists detected.</div>
          ` : ''}
        </div>
      </section>

      <!-- Daily Reset Countdown & Auto-Checking Chore Checklist -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🌙 Daily Reset &amp; Auto-Chore Checklist</h3>
          <span class="hat-badge hat-badge-purple">Resets in <b data-hat-cd="${resetInfo.resetAt}">${fmtDuration(resetInfo.msToReset)}</b></span>
        </div>
        <div class="hat-row-list">
          ${resetInfo.chores.map(ch => `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="${ch.linkPath}">
              <div style="display:flex;align-items:center;gap:7px;">
                <span style="font-size:14px;">${ch.done ? '✅' : '⬜'}</span>
                <span style="${ch.done ? 'text-decoration:line-through;color:var(--shat-text-muted);' : 'font-weight:600;'}">${escapeHtml(ch.label)}</span>
              </div>
              <span class="hat-badge ${ch.done ? 'hat-badge-emerald' : 'hat-badge-gold'}">${escapeHtml(ch.progress)}</span>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    body.querySelectorAll('[data-tally-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.getAttribute('data-tally-item');
        const delta = Number(btn.getAttribute('data-tally-delta') || 0);
        ensureDailyTalliesDate();
        HAT.dailyTallies.counts[item] = Math.max(0, (HAT.dailyTallies.counts[item] || 0) + delta);
        saveJson(STORAGE_KEYS.DAILY_TALLIES, HAT.dailyTallies);
        refreshAllUI();
      });
    });

    body.querySelectorAll('[data-hat-go]').forEach(el => {
      el.addEventListener('click', () => {
        toggleDrawer(false);
        navigateSpa(el.getAttribute('data-hat-go'));
      });
    });
  }

  // TAB 3: SHOP, STOCKS & FINANCIAL TOOLS
  function renderTabMarket(body) {
    const nw = calculateNetWorth();
    const costPerStat = analyzeConsumableCostPerStat();
    const stocks = analyzeStockPerks();
    const allItems = Array.isArray(HAT.gameState?.items) ? HAT.gameState.items.filter(i => i.price > 1) : [];
    const selShopItem = allItems.find(i => i.id === HAT.selectedShopChartItem) || allItems[0] || { id: 'tuna', name: 'Premium Tuna', price: 310, reference_price: 300 };
    const shopPts = HAT.priceHistory[selShopItem.id] || [{ t: Date.now(), v: selShopItem.price }];

    body.innerHTML = `
      <!-- Net Worth & Liquid Cash Snapshot + Sparkline -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>💎 Net Worth &amp; Shiny Hoard Snapshot</h3>
          <strong style="color:var(--shat-emerald);font-size:14px;">${fmtMoney(nw.total)}</strong>
        </div>
        <div class="hat-grid-3" style="margin-bottom:8px;">
          <div class="hat-stat-box"><small>Pocket Cash</small><strong>${fmtCompactMoney(nw.cash)}</strong></div>
          <div class="hat-stat-box"><small>Bank + Vault</small><strong>${fmtCompactMoney(nw.bank + nw.deposits)}</strong></div>
          <div class="hat-stat-box"><small>Stocks + Bag</small><strong>${fmtCompactMoney(nw.stocks + nw.inventory)}</strong></div>
        </div>
        <div>
          <small class="hat-muted">Net Worth Sparkline (${HAT.netWorthHistory.length} observations)</small>
          ${renderSvgSparkline(HAT.netWorthHistory, { width: 430, height: 52, stroke: '#00C9B1', fill: 'rgba(0, 201, 177, 0.14)' })}
        </div>
      </section>

      <!-- Item Cost-Per-Stat Breakdown -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🧪 Consumable Cost-Per-Stat Breakdown</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/whiskers">Whiskers &amp; Co. →</button>
        </div>
        <div class="hat-row-list">
          ${costPerStat.map(c => `
            <div class="hat-row-item">
              <div>
                <strong>${escapeHtml(c.name)}</strong>
                <span class="hat-badge hat-badge-purple">+${c.gain} ${escapeHtml(c.resource)}</span>
                <div class="hat-muted">
                  Live: <b>${fmtMoney(c.price)}</b> (Ref: ${fmtMoney(c.refPrice)}, ${c.diffPct >= 0 ? '+' : ''}${c.diffPct}%)
                </div>
              </div>
              <div style="text-align:right;">
                <span class="hat-badge hat-badge-emerald">$${c.costPerPoint.toFixed(2)} / ${escapeHtml(c.resource)}</span>
                <div style="margin-top:3px;display:flex;align-items:center;gap:4px;justify-content:flex-end;">
                  <small class="hat-muted">Alert ≤$</small>
                  <input type="number" class="hat-input hat-target-input" data-item="${c.id}" value="${c.targetPrice || ''}" placeholder="${c.refPrice}" style="width:64px;padding:2px 5px;font-size:11px;" />
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Shop Price History Chart -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>📈 Whiskers &amp; Co. Price History Chart</h3>
          <select class="hat-select" id="hat-shop-chart-select" style="max-width:170px;">
            ${allItems.map(it => `<option value="${escapeHtml(it.id)}" ${it.id === selShopItem.id ? 'selected' : ''}>${escapeHtml(it.name)} (${fmtMoney(it.price)})</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;">
          <span>Current: <b style="color:var(--shat-gold);">${fmtMoney(selShopItem.price)}</b></span>
          <span>Ref Baseline: <b style="color:var(--shat-lavender-muted);">${fmtMoney(selShopItem.reference_price || selShopItem.price)}</b></span>
          <span>Min/Max Seen: <b>${fmtMoney(Math.min(...shopPts.map(p => p.v)))} – ${fmtMoney(Math.max(...shopPts.map(p => p.v)))}</b></span>
        </div>
        ${renderSvgSparkline(shopPts, { width: 430, height: 64, stroke: '#F5C542', refValue: selShopItem.reference_price })}
      </section>

      <!-- Stock Market Trend, High/Low & Stock Perk Share Calculator -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>📊 Claw Street Ex · Trends &amp; Perk Calculator</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/claw-street-ex">Open Exchange →</button>
        </div>
        <div class="hat-row-list">
          ${stocks.map(s => `
            <div class="hat-row-item" style="flex-direction:column;align-items:stretch;gap:5px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <strong style="color:var(--shat-gold);">${escapeHtml(s.name)} (${escapeHtml(s.id.toUpperCase())})</strong>
                  <span class="hat-badge ${s.deltaPct >= 0 ? 'hat-badge-emerald' : 'hat-badge-red'}">${s.deltaPct >= 0 ? '▲' : '▼'} ${Math.abs(s.deltaPct)}%</span>
                  ${s.perkOn ? `<span class="hat-badge hat-badge-emerald">PERK ACTIVE</span>` : ''}
                </div>
                <strong style="font-size:13.5px;">${fmtMoney(s.price)}/sh</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:11px;" class="hat-muted">
                <span>High/Low: <b>${fmtMoney(s.high)}</b> / <b>${fmtMoney(s.low)}</b></span>
                <span>Held: <b>${s.shares.toLocaleString()} / ${s.perkShares.toLocaleString()} sh</b> (${fmtCompactMoney(s.currentWorth)})</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;background:#141219;padding:4px 7px;border-radius:5px;">
                <span style="color:var(--shat-lavender-muted);">Perk: ${escapeHtml(s.perkLabel)}</span>
                ${s.missingShares > 0
                  ? `<span class="hat-badge hat-badge-gold">Need ${s.missingShares.toLocaleString()} sh · ${fmtMoney(s.costToPerk)}</span>`
                  : s.isSettling
                    ? `<span class="hat-badge hat-badge-purple">⏳ Settling (<b data-hat-cd="${s.perkStartsAt}">${fmtDuration(s.settleRemainingMs)}</b>)</span>`
                    : `<span class="hat-badge hat-badge-emerald">✓ Perk Active!</span>`
                }
              </div>
              ${renderSvgSparkline(s.points, { width: 410, height: 36, stroke: s.deltaPct >= 0 ? '#00C9B1' : '#E64B58', fill: 'transparent' })}
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Bazaar & Trading Profit Calculator (QoL) -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>⚖️ Bazaar &amp; Trading Flip Profit Calculator</h3>
          <button type="button" class="hat-btn hat-btn-xs" data-hat-go="/trading">Open Trading →</button>
        </div>
        <div class="hat-grid-2" style="margin-bottom:8px;">
          <div>
            <small class="hat-muted">Buy / Unit Cost ($)</small>
            <input type="number" class="hat-input" id="hat-calc-buy" value="300" style="width:100%;" />
          </div>
          <div>
            <small class="hat-muted">List / Sell Price ($)</small>
            <input type="number" class="hat-input" id="hat-calc-sell" value="360" style="width:100%;" />
          </div>
          <div>
            <small class="hat-muted">Quantity</small>
            <input type="number" class="hat-input" id="hat-calc-qty" value="10" style="width:100%;" />
          </div>
          <div>
            <small class="hat-muted">Market Tax / Fee (%)</small>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="number" class="hat-input" id="hat-calc-fee" value="${getTradingFeeConfig().standardPct}" step="0.5" style="width:100%;" />
              <label style="display:flex;align-items:center;gap:4px;font-size:11px;white-space:nowrap;" title="Anonymous listing (${getTradingFeeConfig().anonListPct}% list + ${getTradingFeeConfig().anonSalePct}% sale)">
                <input type="checkbox" id="hat-calc-anon" /> Anon
              </label>
            </div>
          </div>
        </div>
        <div id="hat-calc-result" class="hat-row-item"></div>
      </section>
    `;

    body.querySelector('#hat-shop-chart-select')?.addEventListener('change', (e) => {
      HAT.selectedShopChartItem = e.target.value;
      renderTabMarket(body);
    });

    body.querySelectorAll('.hat-target-input').forEach(inp => {
      inp.addEventListener('change', () => {
        const item = inp.getAttribute('data-item');
        const val = Number(inp.value || 0);
        if (val > 0) HAT.priceTargets[item] = val;
        else delete HAT.priceTargets[item];
        saveJson(STORAGE_KEYS.PRICE_TARGETS, HAT.priceTargets);
      });
    });

    const feeCfg = getTradingFeeConfig();
    const updateFlipCalc = () => {
      const buy = Number(body.querySelector('#hat-calc-buy')?.value || 0);
      const sell = Number(body.querySelector('#hat-calc-sell')?.value || 0);
      const qty = Math.max(1, Number(body.querySelector('#hat-calc-qty')?.value || 1));
      const feePct = Math.max(0, Number(body.querySelector('#hat-calc-fee')?.value || 0));
      const isAnon = Boolean(body.querySelector('#hat-calc-anon')?.checked);
      if (!isAnon) {
        HAT.settings.tradingFeePercent = feePct;
        saveSettings();
      }

      const gross = sell * qty;
      const fee = Math.ceil(gross * (feePct / 100));
      const netRev = gross - fee;
      const totalCost = buy * qty;
      const netProfit = netRev - totalCost;
      const roi = totalCost > 0 ? +((netProfit / totalCost) * 100).toFixed(1) : 0;
      const breakEven = feePct < 100 ? Math.ceil(buy / (1 - feePct / 100)) : buy;

      const resEl = body.querySelector('#hat-calc-result');
      if (resEl) {
        resEl.innerHTML = `
          <div>
            <div>Fee (${feePct}%${isAnon ? ' anon' : ''}): <b>-${fmtMoney(fee)}</b> · Break-Even List: <b>${fmtMoney(breakEven)}</b></div>
            <small class="hat-muted">Total Cost: ${fmtMoney(totalCost)} → Net Take-Home: ${fmtMoney(netRev)}</small>
          </div>
          <div style="text-align:right;">
            <strong style="font-size:14px;color:${netProfit >= 0 ? 'var(--shat-emerald)' : 'var(--shat-red)'};">
              ${netProfit >= 0 ? '+' : ''}${fmtMoney(netProfit)} (${roi}%)
            </strong>
          </div>
        `;
      }
    };
    body.querySelector('#hat-calc-anon')?.addEventListener('change', (ev) => {
      const feeInp = body.querySelector('#hat-calc-fee');
      if (feeInp) feeInp.value = String(ev.target.checked ? feeCfg.anonTotalPct : feeCfg.standardPct);
      updateFlipCalc();
    });
    ['#hat-calc-buy', '#hat-calc-sell', '#hat-calc-qty', '#hat-calc-fee'].forEach(sel => {
      body.querySelector(sel)?.addEventListener('input', updateFlipCalc);
    });
    updateFlipCalc();

    body.querySelectorAll('[data-hat-go]').forEach(el => {
      el.addEventListener('click', () => {
        toggleDrawer(false);
        navigateSpa(el.getAttribute('data-hat-go'));
      });
    });
  }

  // TAB 4: GYM & CRIME ANALYTICS
  function renderTabGymCrimes(body) {
    const gymInfo = analyzeGymAndStats();
    const crimes = analyzeCrimesReadiness();

    body.innerHTML = `
      <!-- Gym Efficiency Highlighting & Click-to-Switch Shortcuts -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🏋️ Gym Efficiency &amp; Milestone Estimator</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/cat-tree">Open Cat Tree →</button>
        </div>
        <div class="hat-muted" style="margin-bottom:8px;">
          Active Gym: <b style="color:var(--shat-gold);">${escapeHtml(gymInfo.currentGym?.name || 'Unknown')}</b>
          ${gymInfo.nextGym ? ` · Next Unlock: <b>${escapeHtml(gymInfo.nextGym.name)}</b>` : ''}
        </div>
        ${gymUnlockHtml(gymInfo.gymUnlock) ? `
          <div class="hat-row-item" style="display:block;margin-bottom:8px;border-left:3.5px solid var(--shat-gold);">
            <div>⚡ ${gymUnlockHtml(gymInfo.gymUnlock)}</div>
            ${gymInfo.gymUnlock.next ? `<div style="height:5px;border-radius:3px;background:var(--shat-divider);margin-top:6px;overflow:hidden;"><div style="height:100%;width:${gymInfo.gymUnlock.next.pct}%;background:var(--shat-gold);"></div></div>` : ''}
          </div>
        ` : ''}
        <div class="hat-row-list">
          ${STATS_ORDER.map(k => {
            const st = gymInfo.stats[k];
            if (!st) return '';
            return `
              <div class="hat-row-item" style="border-left: 3.5px solid var(--shat-${st.isOptimal ? 'emerald' : 'red'});">
                <div>
                  <strong>${escapeHtml(st.label)}: ${st.value}</strong>
                  <span class="hat-badge ${st.isOptimal ? 'hat-badge-emerald' : 'hat-badge-red'}">
                    ${st.isOptimal ? `★ OPTIMAL (×${st.currentGain}${st.currentAlsoLabel ? ` +${st.currentAlsoLabel}` : ''})` : `⚠ ×${st.currentGain} vs Best ×${st.bestGain}${st.bestAlsoLabel ? ` +${st.bestAlsoLabel}` : ''}`}
                  </span>
                  <div class="hat-muted">
                    To <b>${st.nextMilestone}</b> (+${st.pointsNeeded}): ~<b>${st.trainsNeeded} trains</b> (${st.energyNeeded} E · ~${st.daysNatural}d natural)
                  </div>
                </div>
                <div>
                  ${!st.isOptimal ? `
                    <button type="button" class="hat-btn hat-btn-xs hat-btn-gold hat-switch-gym-btn" data-gym-id="${escapeHtml(st.bestGymId)}" data-gym-name="${escapeHtml(st.bestGymName)}">
                      Show me → ${escapeHtml(st.bestGymShort)}
                    </button>
                  ` : `<span class="hat-badge hat-badge-emerald">Best Gym Active</span>`}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Stat Ratio Balancer (QoL) -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>⚖️ Stat Ratio Balancer (Total: ${gymInfo.totalStats})</h3>
          <select class="hat-select" id="hat-stat-preset-select" style="max-width:190px;">
            ${Object.entries(STAT_BUILD_PRESETS).map(([k, v]) => `
              <option value="${k}" ${HAT.settings.statBuildPreset === k ? 'selected' : ''}>${escapeHtml(v.label)}</option>
            `).join('')}
            <option value="custom" ${HAT.settings.statBuildPreset === 'custom' ? 'selected' : ''}>Custom Target Ratios</option>
          </select>
        </div>
        ${HAT.settings.statBuildPreset === 'custom' ? `
          <div class="hat-grid-2" style="margin-bottom:8px;">
            ${STATS_ORDER.map(k => `
              <div>
                <small class="hat-muted">${STAT_LABELS[k]} Weight (%)</small>
                <input type="number" class="hat-input hat-custom-ratio" data-stat="${k}" value="${HAT.settings.customStatRatios[k] || 25}" style="width:100%;" />
              </div>
            `).join('')}
          </div>
        ` : ''}
        <div class="hat-row-list">
          ${STATS_ORDER.map(k => {
            const st = gymInfo.stats[k];
            if (!st) return '';
            const isLagging = gymInfo.laggingStat === k;
            return `
              <div class="hat-row-item">
                <div>
                  <strong>${escapeHtml(st.label)}</strong>
                  ${isLagging ? `<span class="hat-badge hat-badge-red">LAGGING STAT — TRAIN NEXT</span>` : ''}
                </div>
                <div style="text-align:right;font-size:11.5px;">
                  <span>Actual: <b>${st.actualPct}%</b> / Target: <b>${st.targetPct}%</b></span>
                  <span class="hat-badge ${st.diffPct >= 0 ? 'hat-badge-emerald' : 'hat-badge-red'}" style="margin-left:5px;">
                    ${st.diffPct >= 0 ? '+' : ''}${st.diffPct}%
                  </span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Crime Readiness Guidance & Empirical Loot Logger -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🕵️ Crime Readiness &amp; Empirical Loot Logger</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/crimes">Open Crimes →</button>
        </div>
        <div class="hat-row-list">
          ${crimes.map(c => `
            <div class="hat-row-item" style="cursor:pointer;" data-hat-go="/crimes/${escapeHtml(c.id)}">
              <div>
                <strong>#${c.index} ${escapeHtml(c.name)}</strong>
                <span class="hat-badge hat-badge-${c.tierColor}">${escapeHtml(c.tier)}</span>
                <span class="hat-badge hat-badge-purple">${c.cost} Nerve</span>
                <div class="hat-muted">
                  ${c.bestSpot && c.spots.length > 1 ? `${c.available ? 'Best now' : 'Best spot'}: <b>${escapeHtml(c.bestSpot.name)}</b> · ` : ''}Odds: <b>${c.chance}%</b> · Pay: ${fmtMoney(c.minPay)}–${fmtMoney(c.maxPay)} · Heat: ${c.heat}%
                  ${c.attempts > 0 ? ` · Logged: <b>${c.successes}/${c.attempts} (${c.empRate}%)</b>` : ''}
                </div>
                ${c.topPaySpot ? `<div class="hat-muted">Top pay: <b>${escapeHtml(c.topPaySpot.name)}</b> · ${fmtMoney(c.topPaySpot.minPay)}–${fmtMoney(c.topPaySpot.maxPay)} at ${c.topPaySpot.pct}% odds ($${c.topPaySpot.evPerNerve}/Nerve)</div>` : ''}
              </div>
              <div style="text-align:right;">
                <span class="hat-badge hat-badge-gold">$${c.evPerNerve}/Nerve EV</span>
                ${c.critFails > 0 ? `<div class="hat-muted" style="color:var(--shat-red);">${c.critFails} jails/crits</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    body.querySelector('#hat-stat-preset-select')?.addEventListener('change', (e) => {
      HAT.settings.statBuildPreset = e.target.value;
      saveSettings();
      renderTabGymCrimes(body);
      applyPageEnhancements();
    });

    body.querySelectorAll('.hat-custom-ratio').forEach(inp => {
      inp.addEventListener('change', () => {
        const k = inp.getAttribute('data-stat');
        HAT.settings.customStatRatios[k] = Math.max(1, Number(inp.value || 25));
        saveSettings();
        renderTabGymCrimes(body);
        applyPageEnhancements();
      });
    });

    body.querySelectorAll('.hat-switch-gym-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const gymId = btn.getAttribute('data-gym-id');
        toggleDrawer(false);
        openGymHallAndHighlight(gymId);
      });
    });

    body.querySelectorAll('[data-hat-go]').forEach(el => {
      el.addEventListener('click', () => {
        toggleDrawer(false);
        navigateSpa(el.getAttribute('data-hat-go'));
      });
    });
  }

  // Best-gym shortcut: navigation + highlighting only. It never clicks the game's own buttons
  // (City Rule 2: no automated actions). The player opens the gym hall and picks the gym themselves;
  // we just make the right door glow until they do (or for 3 minutes).
  function openGymHallAndHighlight(targetGymId) {
    const gyms = HAT.gameState?.gyms || [];
    const gym = gyms.find(g => g.id === targetGymId);
    HAT.gymGuide = {
      gymId: targetGymId,
      name: gym?.name || 'your best gym',
      until: Date.now() + 3 * 60 * 1000
    };
    if (window.location.pathname !== '/cat-tree') {
      navigateSpa('/cat-tree');
    }
    // The page may still be rendering after navigation; apply now and again shortly after
    applyGymGuideHighlight();
    setTimeout(applyGymGuideHighlight, 300);
    setTimeout(applyGymGuideHighlight, 900);
  }

  function clearGymGuide() {
    HAT.gymGuide = null;
    document.querySelectorAll('.hat-guide-target').forEach(el => el.classList.remove('hat-guide-target'));
  }

  function applyGymGuideHighlight() {
    const guide = HAT.gymGuide;
    document.querySelectorAll('.hat-guide-target').forEach(el => el.classList.remove('hat-guide-target'));
    if (!guide) return;
    if (Date.now() > guide.until || !window.location.pathname.startsWith('/cat-tree')) {
      clearGymGuide();
      return;
    }
    const gyms = HAT.gameState?.gyms || [];
    const targetIdx = gyms.findIndex(g => g.id === guide.gymId);
    const allDoors = Array.from(document.querySelectorAll('button.gy-thing.co-door'));
    if (targetIdx >= 0 && allDoors[targetIdx]) {
      // Gym hall is open: glow the gym to pick
      allDoors[targetIdx].classList.add('hat-guide-target');
    } else {
      // Gym hall is closed: glow the door that opens it
      document.querySelector('button.gy-thing.gy-door')?.classList.add('hat-guide-target');
    }
  }

  // Once the player clicks the highlighted gym themselves, stop guiding.
  // Also refresh the Gym & Stat Advisor when switching active stat buttons.
  document.addEventListener('click', (ev) => {
    const target = ev.target && ev.target.closest ? ev.target : null;
    if (target && target.closest('button.gy-seg-b, button.gy-station')) {
      setTimeout(enhanceGymPage, 40);
    }
    if (HAT.gymGuide && target && target.closest('button.co-door.hat-guide-target')) {
      setTimeout(clearGymGuide, 0);
    } else if (HAT.gymGuide) {
      setTimeout(applyGymGuideHighlight, 250); // e.g. they just opened the hall
    }
  }, true);

  // TAB 5: CREW, SOCIAL & PLAYER NOTES DOSSIER
  function renderTabCrewDossier(body) {
    const timers = getUnifiedTimers();
    const crew = HAT.gameState?.crew || null;
    const notesEntries = Object.entries(HAT.playerNotes || {});

    body.innerHTML = `
      <!-- Crew Chain Countdown, Milestone Warnings & Job Reminders -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>⛓ Crew Chain &amp; Job Return Monitor</h3>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-hat-go="/crew">Open Crew Desk →</button>
        </div>
        ${crew ? `
          <div class="hat-grid-3" style="margin-bottom:8px;">
            <div class="hat-stat-box">
              <small>Crew Name</small>
              <strong>${escapeHtml(crew.name)}</strong>
            </div>
            <div class="hat-stat-box">
              <small>Active Chain</small>
              <strong style="color:var(--shat-gold);">${crew.chain || 0} (Best: ${crew.chain_best || 0})</strong>
            </div>
            <div class="hat-stat-box">
              <small>Respect &amp; Treasury</small>
              <strong>${(crew.respect || 0).toLocaleString()} · ${fmtCompactMoney(crew.treasury || 0)}</strong>
            </div>
          </div>
        ` : `<div class="hat-muted" style="margin-bottom:8px;">No active crew detected in state.</div>`}
        <div class="hat-row-list">
          ${timers.chains.map(ch => `
            <div class="hat-row-item">
              <div>
                <strong>${escapeHtml(ch.name)}</strong>
                ${ch.hitsToMilestone ? `<span class="hat-badge hat-badge-gold">${ch.hitsToMilestone} hits to milestone ${ch.nextMilestone}</span>` : ''}
              </div>
              <span class="hat-badge ${ch.remainingMs < 120000 && !ch.noSaveNeeded ? 'hat-badge-red' : 'hat-badge-emerald'}" data-hat-cd="${ch.expires}">
                ${fmtDuration(ch.remainingMs)}
              </span>
            </div>
          `).join('')}
          ${timers.crewJobs.map(jb => `
            <div class="hat-row-item">
              <div>
                <strong>💼 ${escapeHtml(jb.name)}</strong>
                <span class="hat-badge hat-badge-purple">${escapeHtml(jb.status)}</span>
                ${jb.mine ? `<span class="hat-badge hat-badge-emerald">Joined</span>` : ''}
              </div>
              <span class="hat-badge ${jb.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}" data-hat-cd="${jb.expires}">
                ${jb.remainingMs > 0 ? fmtDuration(jb.remainingMs) : 'Complete!'}
              </span>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Player Notes & Custom Tags Manager (QoL) -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🗂 The Murder Board · Player Notes &amp; Custom Tags</h3>
          <button type="button" class="hat-btn hat-btn-xs" data-hat-go="/players">Players Directory →</button>
        </div>
        <div class="hat-grid-2" style="margin-bottom:8px;">
          <input type="text" class="hat-input" id="hat-note-id" placeholder="Cat ID or Name (e.g. 342)" />
          <select class="hat-select" id="hat-note-tag">
            ${PLAYER_TAG_PRESETS.map(t => `<option value="${t.id}">${escapeHtml(t.label)}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <input type="text" class="hat-input" id="hat-note-text" placeholder="Custom dossier note (e.g. Pays fast on tuna, chain partner)..." style="flex:1;" />
          <button type="button" class="hat-btn hat-btn-gold" id="hat-note-save-btn">+ Save</button>
        </div>
        <div class="hat-row-list">
          ${notesEntries.length === 0 ? `<div class="hat-muted">No player notes saved yet. Add one above or directly on any <code>/cat/&lt;id&gt;</code> profile page!</div>` : ''}
          ${notesEntries.map(([key, item]) => {
            const preset = PLAYER_TAG_PRESETS.find(p => p.id === item.tag) || PLAYER_TAG_PRESETS[0];
            return `
              <div class="hat-row-item">
                <div style="flex:1;">
                  <strong style="color:var(--shat-gold);cursor:pointer;" data-hat-go="/cat/${escapeHtml(key)}">${escapeHtml(item.name || `Cat #${key}`)} [${escapeHtml(key)}]</strong>
                  <span class="hat-badge" style="background:${preset.bg};color:${preset.color};border:1px solid ${preset.color};margin-left:5px;">
                    ${escapeHtml(preset.label)}
                  </span>
                  <div class="hat-muted" style="margin-top:2px;">${escapeHtml(item.note || '')}</div>
                </div>
                <button type="button" class="hat-btn hat-btn-xs hat-btn-red hat-del-note" data-key="${escapeHtml(key)}">✕</button>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    body.querySelector('#hat-note-save-btn')?.addEventListener('click', () => {
      const rawKey = (body.querySelector('#hat-note-id')?.value || '').trim();
      const tag = body.querySelector('#hat-note-tag')?.value || 'trusted';
      const note = (body.querySelector('#hat-note-text')?.value || '').trim();
      if (!rawKey) return;
      HAT.playerNotes[rawKey] = {
        id: rawKey,
        name: HAT.playerNotes[rawKey]?.name || `Cat ${rawKey}`,
        tag,
        note,
        updatedAt: Date.now()
      };
      saveJson(STORAGE_KEYS.PLAYER_NOTES, HAT.playerNotes);
      renderTabCrewDossier(body);
      applyPageEnhancements();
    });

    body.querySelectorAll('.hat-del-note').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-key');
        delete HAT.playerNotes[k];
        saveJson(STORAGE_KEYS.PLAYER_NOTES, HAT.playerNotes);
        renderTabCrewDossier(body);
        applyPageEnhancements();
      });
    });

    body.querySelectorAll('[data-hat-go]').forEach(el => {
      el.addEventListener('click', () => {
        toggleDrawer(false);
        navigateSpa(el.getAttribute('data-hat-go'));
      });
    });
  }

  // TAB 6: CROW SETTINGS (Audio Tester, Shortcuts, Gist Sync, Local Backup/Restore)
  function renderTabSettings(body) {
    const s = HAT.settings;
    const compactNow = isCompactLayout();
    body.innerHTML = `
      <!-- Layout & How Much To Show -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>📱 Layout &amp; How Much To Show</h3>
          <span class="hat-badge ${compactNow ? 'hat-badge-emerald' : 'hat-badge-purple'}">${compactNow ? 'Phone layout on' : 'Full layout on'}</span>
        </div>
        <div class="hat-grid-2" style="margin-bottom:8px;">
          <div>
            <small class="hat-muted">Layout</small>
            <select class="hat-select" id="hat-set-layout" style="width:100%;">
              <option value="auto" ${s.layoutMode === 'auto' ? 'selected' : ''}>Auto</option>
              <option value="compact" ${s.layoutMode === 'compact' ? 'selected' : ''}>Always phone</option>
              <option value="full" ${s.layoutMode === 'full' ? 'selected' : ''}>Always full</option>
            </select>
            <small class="hat-muted">Auto uses the phone layout on small screens.</small>
          </div>
          <div>
            <small class="hat-muted">Quick setup</small>
            <div style="display:flex;gap:6px;margin-top:2px;">
              <button type="button" class="hat-btn ${s.uiProfile === 'essentials' ? 'hat-btn-gold' : ''}" data-hat-profile="essentials" style="flex:1;">🪶 Essentials</button>
              <button type="button" class="hat-btn ${s.uiProfile === 'power' ? 'hat-btn-gold' : ''}" data-hat-profile="power" style="flex:1;">🐦‍⬛ Everything</button>
            </div>
          </div>
        </div>
        <div class="hat-grid-2">
          <label class="hat-row-item" title="Advisor panels and badges on the Gym, Crimes, Shop, Purrse, Crew, Stocks, Trading and profile pages">
            <input type="checkbox" id="hat-set-inpage" ${s.inPageEnhancements !== false ? 'checked' : ''}/> <span>Helper panels inside game pages</span>
          </label>
          <label class="hat-row-item" title="In the phone layout these sit after the chips for things that are ready; swipe the bar sideways to see them.">
            <input type="checkbox" id="hat-set-hud-vitals" ${s.hudShowVitals !== false ? 'checked' : ''}/> <span>Energy, Nerve, Happy &amp; net worth in the bar</span>
          </label>
          <label class="hat-row-item" title="Show HUD pills for active Bounty, Jail/Vet release, Education seat, matured Bank CDs, and waiting Trades">
            <input type="checkbox" id="hat-set-hud-city" ${s.hudShowCityStatus !== false ? 'checked' : ''}/> <span>City status pills in the bar (Edu, Bank, Jail, Bounty, Trades)</span>
          </label>
        </div>
      </section>

      <!-- Audio Alerts & Multi-Channel Tester -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>${CROW_ICONS.settings} Custom Audio Alerts &amp; Multi-Channel Tester</h3>
        </div>
        <div class="hat-grid-2" style="margin-bottom:8px;">
          <div>
            <small class="hat-muted">Alert Sound Clip</small>
            <select class="hat-select" id="hat-set-audio-mode" style="width:100%;">
              <option value="hiss" ${s.audioMode === 'hiss' ? 'selected' : ''}>🐱 Cat Hiss</option>
              <option value="chime" ${s.audioMode === 'chime' ? 'selected' : ''}>🔔 SHAT Hoard Chime (WebAudio)</option>
              <option value="mute" ${s.audioMode === 'mute' ? 'selected' : ''}>🔇 Mute Audio</option>
            </select>
          </div>
          <div>
            <small class="hat-muted">Volume (${Math.round((s.audioVolume ?? 0.75) * 100)}%)</small>
            <input type="range" id="hat-set-audio-vol" min="0" max="1" step="0.05" value="${s.audioVolume ?? 0.75}" style="width:100%;margin-top:6px;" />
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" class="hat-btn hat-btn-gold" id="hat-test-hiss-btn">🔊 Test Cat Hiss MP3</button>
          <button type="button" class="hat-btn hat-btn-purple" id="hat-test-chime-btn">🎵 Test Chime</button>
          <button type="button" class="hat-btn hat-btn-emerald" id="hat-test-desktop-btn">🖥 Test Desktop &amp; Toast Alert</button>
        </div>
        <div class="hat-grid-2">
          <label class="hat-row-item"><input type="checkbox" id="hat-set-desktop" ${s.desktopNotifications ? 'checked' : ''}/> <span>Desktop Notifications</span></label>
          <label class="hat-row-item"><input type="checkbox" id="hat-set-title" ${s.titleAlertPrefix ? 'checked' : ''}/> <span><code>[Alert]</code> Tab Title Prefix</span></label>
          <label class="hat-row-item"><input type="checkbox" id="hat-set-toasts" ${s.toastPopups ? 'checked' : ''}/> <span>Floating Toast Cards</span></label>
          <label class="hat-row-item"><input type="checkbox" id="hat-set-poller" ${s.enableBackgroundPoller ? 'checked' : ''}/> <span>60s Cross-Tab Poller</span></label>
          <label class="hat-row-item" title="Gold dot = ready, pulsing red = urgent (e.g. hungry companion, dying chain)"><input type="checkbox" id="hat-set-nav-dots" ${s.sidebarAttentionMarkers ? 'checked' : ''}/> <span>Left-Menu Attention Dots</span></label>
        </div>
      </section>

      <!-- Mini-HUD Position & Alert Thresholds -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>🧭 Mini-HUD &amp; Alert Triggers</h3>
        </div>
        <small class="hat-muted">Alert Types (sound, toast &amp; desktop pop-up)</small>
        <div class="hat-grid-2" style="margin:6px 0 10px;">
          ${ALERT_TOGGLES.map(t => `
            <label class="hat-row-item" title="${escapeHtml(t.hint)}">
              <input type="checkbox" class="hat-alert-toggle" data-setting="${t.key}" ${s[t.key] ? 'checked' : ''}/>
              <span>${escapeHtml(t.label)}</span>
            </label>
          `).join('')}
        </div>
        <div class="hat-grid-3" style="margin-bottom:8px;">
          <div>
            <small class="hat-muted">Mini-HUD Bar Dock</small>
            <select class="hat-select" id="hat-set-hud-pos" style="width:100%;">
              <option value="top" ${s.miniHudPosition === 'top' ? 'selected' : ''}>Pinned Top</option>
              <option value="bottom" ${s.miniHudPosition === 'bottom' ? 'selected' : ''}>Pinned Bottom</option>
              <option value="hidden" ${s.miniHudPosition === 'hidden' ? 'selected' : ''}>Hidden</option>
            </select>
          </div>
          <div>
            <small class="hat-muted">Overflow Warn (mins)</small>
            <input type="number" class="hat-input" id="hat-set-overflow-min" value="${s.barOverflowLeadMinutes || 5}" min="1" max="60" style="width:100%;" />
          </div>
          <div>
            <small class="hat-muted">Chain Warn (secs)</small>
            <input type="number" class="hat-input" id="hat-set-chain-sec" value="${s.crewChainWarnSeconds || 120}" min="15" max="600" style="width:100%;" />
          </div>
        </div>
      </section>

      <!-- Custom Keyboard Navigation (QoL) -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>⌨️ Custom Keyboard Navigation (Disabled in Text Inputs)</h3>
          <label style="display:flex;align-items:center;gap:5px;font-size:11.5px;">
            <input type="checkbox" id="hat-set-kb-enabled" ${s.keyboardShortcutsEnabled ? 'checked' : ''} /> Enabled
          </label>
        </div>
        <div class="hat-grid-2">
          ${Object.entries(s.shortcuts || {}).map(([key, route]) => `
            <div class="hat-row-item">
              <span class="hat-badge hat-badge-gold" style="font-family:monospace;font-size:12px;">Key [${escapeHtml(key.toUpperCase())}]</span>
              <input type="text" class="hat-input hat-kb-route" data-key="${escapeHtml(key)}" value="${escapeHtml(route)}" style="width:140px;font-size:11px;" />
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Cloud Gist Sync (QoL) -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>☁️ Cloud Gist Sync (Desktop ↔ Mobile)</h3>
          <small class="hat-muted">${s.gistLastSync ? `Last: ${fmtClockTime(s.gistLastSync)}` : 'Not synced yet'}</small>
        </div>
        <div class="hat-grid-2" style="margin-bottom:8px;">
          <div>
            <small class="hat-muted">GitHub Token (<code>gist</code> scope)</small>
            <input type="password" class="hat-input" id="hat-gist-pat" value="${escapeHtml(s.gistPat || '')}" placeholder="ghp_..." style="width:100%;" />
          </div>
          <div>
            <small class="hat-muted">Gist ID (blank to auto-create)</small>
            <input type="text" class="hat-input" id="hat-gist-id" value="${escapeHtml(s.gistId || '')}" placeholder="e.g. a1b2c3d4..." style="width:100%;" />
          </div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <button type="button" class="hat-btn hat-btn-gold" id="hat-gist-push-btn">⬆ Push to Gist</button>
          <button type="button" class="hat-btn hat-btn-emerald" id="hat-gist-pull-btn">⬇ Pull from Gist</button>
          <span id="hat-gist-status" class="hat-muted" style="flex:1;"></span>
        </div>
      </section>

      <!-- Local JSON Backup & Restore -->
      <section class="hat-card">
        <div class="hat-card-head">
          <h3>💾 Local JSON Backup &amp; Restore</h3>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <button type="button" class="hat-btn hat-btn-gold" id="hat-export-json-btn">⬇ Export Backup (.json)</button>
          <label class="hat-btn hat-btn-emerald" style="cursor:pointer;">
            ⬆ Import Backup File
            <input type="file" id="hat-import-file-inp" accept=".json,application/json" style="display:none;" />
          </label>
        </div>
        <div id="hat-backup-status" class="hat-muted"></div>
      </section>
    `;

    // Wire Settings Event Listeners
    body.querySelector('#hat-set-layout')?.addEventListener('change', (e) => {
      HAT.settings.layoutMode = e.target.value;
      saveSettings();
      applyLayoutMode();
      refreshAllUI();
      applyPageEnhancements();
    });
    body.querySelectorAll('[data-hat-profile]').forEach(btn => {
      btn.addEventListener('click', () => applyUiProfile(btn.getAttribute('data-hat-profile')));
    });
    body.querySelector('#hat-set-inpage')?.addEventListener('change', (e) => {
      HAT.settings.inPageEnhancements = Boolean(e.target.checked);
      HAT.settings.uiProfile = HAT.settings.uiProfile || 'custom';
      saveSettings();
      if (HAT.settings.inPageEnhancements) applyPageEnhancements();
      else removeInPageEnhancements();
    });
    body.querySelector('#hat-set-hud-vitals')?.addEventListener('change', (e) => {
      HAT.settings.hudShowVitals = Boolean(e.target.checked);
      HAT.settings.uiProfile = HAT.settings.uiProfile || 'custom';
      saveSettings();
      renderMiniHud();
    });
    body.querySelector('#hat-set-hud-city')?.addEventListener('change', (e) => {
      HAT.settings.hudShowCityStatus = Boolean(e.target.checked);
      HAT.settings.uiProfile = HAT.settings.uiProfile || 'custom';
      saveSettings();
      renderMiniHud();
    });
    body.querySelector('#hat-set-audio-mode')?.addEventListener('change', (e) => {
      HAT.settings.audioMode = e.target.value;
      saveSettings();
    });
    body.querySelector('#hat-set-audio-vol')?.addEventListener('input', (e) => {
      HAT.settings.audioVolume = Number(e.target.value);
      saveSettings();
    });
    body.querySelector('#hat-test-hiss-btn')?.addEventListener('click', () => playAlertSound('hiss'));
    body.querySelector('#hat-test-chime-btn')?.addEventListener('click', () => playAlertSound('chime'));
    body.querySelector('#hat-test-desktop-btn')?.addEventListener('click', () => {
      triggerAlert({
        dedupeKey: '',
        title: 'SHAT Crow Test Alert',
        body: 'Hiss & Tell multi-channel alert engine (Audio + Toast + Desktop Notification + Title Badge) is armed and ready!',
        category: 'test',
        severity: 'gold',
        linkPath: '/cat-tree',
        linkLabel: 'Test Navigation'
      });
    });

    const bindCheck = (sel, key) => {
      body.querySelector(sel)?.addEventListener('change', (e) => {
        HAT.settings[key] = Boolean(e.target.checked);
        saveSettings();
        refreshAllUI();
      });
    };
    bindCheck('#hat-set-desktop', 'desktopNotifications');
    bindCheck('#hat-set-title', 'titleAlertPrefix');
    bindCheck('#hat-set-toasts', 'toastPopups');
    bindCheck('#hat-set-poller', 'enableBackgroundPoller');
    bindCheck('#hat-set-kb-enabled', 'keyboardShortcutsEnabled');
    bindCheck('#hat-set-nav-dots', 'sidebarAttentionMarkers');
    body.querySelectorAll('.hat-alert-toggle').forEach(inp => {
      inp.addEventListener('change', () => {
        const key = inp.getAttribute('data-setting');
        if (!ALERT_TOGGLES.some(t => t.key === key)) return;
        HAT.settings[key] = Boolean(inp.checked);
        saveSettings();
      });
    });

    body.querySelector('#hat-set-hud-pos')?.addEventListener('change', (e) => {
      HAT.settings.miniHudPosition = e.target.value;
      saveSettings();
      renderMiniHud();
    });
    body.querySelector('#hat-set-overflow-min')?.addEventListener('change', (e) => {
      HAT.settings.barOverflowLeadMinutes = Math.max(1, Number(e.target.value || 5));
      saveSettings();
    });
    body.querySelector('#hat-set-chain-sec')?.addEventListener('change', (e) => {
      HAT.settings.crewChainWarnSeconds = Math.max(15, Number(e.target.value || 120));
      saveSettings();
    });

    body.querySelectorAll('.hat-kb-route').forEach(inp => {
      inp.addEventListener('change', () => {
        const k = inp.getAttribute('data-key');
        HAT.settings.shortcuts[k] = inp.value.trim();
        saveSettings();
      });
    });

    body.querySelector('#hat-gist-pat')?.addEventListener('change', (e) => {
      HAT.settings.gistPat = e.target.value.trim();
      saveSettings();
    });
    body.querySelector('#hat-gist-id')?.addEventListener('change', (e) => {
      HAT.settings.gistId = e.target.value.trim();
      saveSettings();
    });
    body.querySelector('#hat-gist-push-btn')?.addEventListener('click', () => {
      HAT.settings.gistPat = (body.querySelector('#hat-gist-pat')?.value || '').trim();
      HAT.settings.gistId = (body.querySelector('#hat-gist-id')?.value || '').trim();
      saveSettings();
      syncWithGitHubGist('push', body.querySelector('#hat-gist-status'));
    });
    body.querySelector('#hat-gist-pull-btn')?.addEventListener('click', () => {
      HAT.settings.gistPat = (body.querySelector('#hat-gist-pat')?.value || '').trim();
      HAT.settings.gistId = (body.querySelector('#hat-gist-id')?.value || '').trim();
      saveSettings();
      syncWithGitHubGist('pull', body.querySelector('#hat-gist-status'));
    });

    body.querySelector('#hat-export-json-btn')?.addEventListener('click', () => {
      const payload = JSON.stringify(buildFullBackupPayload(), null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hiss-and-tell-backup-${getServerDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      const stEl = body.querySelector('#hat-backup-status');
      if (stEl) stEl.textContent = 'Backup exported successfully!';
    });

    body.querySelector('#hat-import-file-inp')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          applyFullBackupPayload(parsed);
          const stEl = body.querySelector('#hat-backup-status');
          if (stEl) stEl.textContent = 'Backup restored successfully!';
        } catch (err) {
          const stEl = body.querySelector('#hat-backup-status');
          if (stEl) stEl.textContent = 'Error restoring backup: ' + err.message;
        }
      };
      reader.readAsText(file);
    });
  }

  /* ==========================================================================
   * 9. IN-PAGE DOM ENHANCEMENTS & KEYBOARD NAVIGATION
   * ========================================================================== */

  function isCurrentPageMissingOverlay() {
    if (HAT.settings.inPageEnhancements === false) return false;
    const path = window.location.pathname || '/';
    if (path.startsWith('/cat-tree')) return Boolean(document.querySelector('.gy-wrap, section.gy') && !document.getElementById('hat-gym-banner'));
    if (path.startsWith('/whiskers')) return Boolean(document.querySelector('.ws-page') && !document.getElementById('hat-whiskers-banner'));
    if (path.startsWith('/purrse')) return Boolean(document.querySelector('.pu-page') && !document.getElementById('hat-purrse-banner'));
    if (path.startsWith('/trading')) return Boolean(document.querySelector('.e1, .tx') && !document.getElementById('hat-trading-banner'));
    if (path.startsWith('/claw-street-ex')) return Boolean(document.querySelector('.sx') && !document.getElementById('hat-stocks-banner'));
    if (path.startsWith('/crimes')) return Boolean(document.querySelector('.cs-page, .cs') && !document.getElementById('hat-crimes-banner'));
    if (path.startsWith('/crew')) return Boolean(document.querySelector('.tf') && !document.getElementById('hat-crew-banner'));
    if (path.startsWith('/cat/')) return Boolean(document.querySelector('.cp.p3, .p3-card, section.cp-deck, .cp-card') && !document.getElementById('hat-profile-dossier'));
    return false;
  }

  function applyPageEnhancements() {
    ensureSidebarButton();
    if (HAT.settings.inPageEnhancements === false) return;
    const path = window.location.pathname || '/';
    HAT.lastObservedPath = path;

    if (path.startsWith('/cat-tree')) {
      enhanceGymPage();
    } else if (path.startsWith('/whiskers')) {
      enhanceWhiskersShopPage();
    } else if (path.startsWith('/purrse')) {
      enhancePurrsePage();
    } else if (path.startsWith('/trading')) {
      enhanceTradingPage();
    } else if (path.startsWith('/claw-street-ex')) {
      enhanceStocksPage();
    } else if (path.startsWith('/crimes')) {
      enhanceCrimesPage();
    } else if (path.startsWith('/crew')) {
      enhanceCrewPage();
    } else if (path.startsWith('/cat/')) {
      enhancePlayerProfilePage();
    } else if (path.startsWith('/players') || path.startsWith('/hiss-list') || path.startsWith('/purrgatory')) {
      enhancePlayerDirectoryRows();
    }
  }

  // 9.1 GYM (/cat-tree): Efficiency Highlighting, Click-to-Switch Shortcuts, Gain Estimator & Stat Balancer
  function enhanceGymPage() {
    const gymWrap = document.querySelector('.gy-wrap') || document.querySelector('section.gy');
    if (!gymWrap) return;

    const info = analyzeGymAndStats();
    if (!info.currentGym) return;

    // 1. Highlight the 4 stat buttons (.gy-seg-b)
    const statBtns = Array.from(document.querySelectorAll('button.gy-seg-b'));
    let activeStatKey = 'strength';
    statBtns.forEach((btn, idx) => {
      const k = STATS_ORDER[idx] || 'strength';
      if (btn.getAttribute('aria-pressed') === 'true') {
        activeStatKey = k;
      }
      const st = info.stats[k];
      if (!st) return;

      btn.classList.toggle('hat-gym-opt', st.isOptimal);
      btn.classList.toggle('hat-gym-subopt', !st.isOptimal);

      let badge = btn.querySelector('.hat-gym-pill');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'hat-gym-pill';
        const nameEl = btn.querySelector('.gy-seg-name') || btn;
        nameEl.appendChild(badge);
      }
      if (st.isOptimal) {
        badge.textContent = `★ ×${st.currentGain}${st.currentAlsoLabel ? ` +${st.currentAlsoLabel.slice(0, 3)}` : ''}`;
        badge.style.background = '#145C54';
        badge.style.color = '#00C9B1';
      } else {
        badge.textContent = `⚠ Best: ×${st.bestGain}${st.bestAlsoLabel ? ` +${st.bestAlsoLabel.slice(0, 3)}` : ''}`;
        badge.style.background = 'rgba(230, 75, 88, 0.25)';
        badge.style.color = '#E64B58';
      }
    });

    // 2. Inject Hiss & Tell Gym Advisor Banner inside .gy-panel
    const gyPanel = document.querySelector('.gy-panel') || gymWrap;
    let banner = document.getElementById('hat-gym-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'hat-gym-banner';
      banner.className = 'hat-inpage-banner';
      gyPanel.prepend(banner);
    } else if (banner.parentElement !== gyPanel) {
      gyPanel.prepend(banner);
    }

    const activeSt = info.stats[activeStatKey] || info.stats.strength;
    const lagSt = info.stats[info.laggingStat] || activeSt;
    prepCollapsibleBanner(banner, 'gym');
    const gymSummary = activeSt && !activeSt.isOptimal
      ? `⚠ Better gym for ${escapeHtml(activeSt.label)}: <b>${escapeHtml(activeSt.bestGymName)} ×${activeSt.bestGain}${activeSt.bestAlsoLabel ? ` (+${escapeHtml(activeSt.bestAlsoLabel)})` : ''}</b>`
      : `✓ Best gym for ${escapeHtml(activeSt?.label || 'this stat')} <b>×${activeSt?.currentGain || 1}${activeSt?.currentAlsoLabel ? ` (+${escapeHtml(activeSt.currentAlsoLabel)})` : ''}</b>`;
    const unlock = info.gymUnlock;
    const unlockLine = gymUnlockHtml(unlock);
    const unlockShort = unlock && unlock.next ? ` · ${escapeHtml(unlock.next.short)} in <b>${fmtNum(unlock.next.toGo)} E</b>` : '';

    const bannerHtml = `
      ${bannerSummaryHtml(gymSummary + unlockShort)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} SHAT Gym &amp; Stat Advisor · ${escapeHtml(info.currentGym.name)}</span>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${activeSt && !activeSt.isOptimal ? `
            <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" id="hat-gym-switch-now">
              ⚡ Show me ${escapeHtml(activeSt.bestGymName)} (×${activeSt.bestGain}${activeSt.bestAlsoLabel ? ` +${escapeHtml(activeSt.bestAlsoLabel)}` : ''}) →
            </button>
          ` : `<span class="hat-badge hat-badge-emerald">✓ Optimal Gym for ${escapeHtml(activeSt?.label || 'Stat')} (×${activeSt?.currentGain || 1}${activeSt?.currentAlsoLabel ? ` +${escapeHtml(activeSt.currentAlsoLabel)}` : ''})</span>`}
          <button type="button" class="hat-btn hat-btn-xs" id="hat-gym-open-drawer">Full Analytics</button>
        </div>
      </div>
      <div class="hat-inline-meta">
        ${activeSt ? `
          <span>🎯 <b>${escapeHtml(activeSt.label)} Milestone ${activeSt.nextMilestone}</b> (+${activeSt.pointsNeeded}): ~<b>${activeSt.trainsNeeded} trains</b> (${activeSt.energyNeeded} E · ~${activeSt.daysNatural}d natural)</span>
        ` : ''}
        ${lagSt ? `
          <span>⚖️ <b>Balancer (${escapeHtml(info.buildLabel.split('(')[0].trim())}):</b> Lagging <b style="color:var(--shat-red);">${escapeHtml(lagSt.label)}</b> (${lagSt.actualPct}% vs ${lagSt.targetPct}% target)</span>
        ` : ''}
      </div>
      ${unlockLine ? `<div class="hat-inline-meta"><span>⚡ ${unlockLine}</span></div>` : ''}
      ${HAT.gymGuide && Date.now() <= HAT.gymGuide.until ? `
        <div class="hat-inline-meta" style="color:var(--shat-gold);">
          👉 Open the gym hall and pick <b>${escapeHtml(HAT.gymGuide.name)}</b>. The glowing door is the one to click.
        </div>
      ` : ''}
    `;
    if (banner.dataset.sig !== bannerHtml) {
      banner.dataset.sig = bannerHtml;
      banner.innerHTML = bannerHtml;
      banner.querySelector('#hat-gym-switch-now')?.addEventListener('click', () => {
        if (activeSt) openGymHallAndHighlight(activeSt.bestGymId);
      });
      banner.querySelector('#hat-gym-open-drawer')?.addEventListener('click', () => switchDrawerTab('gym'));
    }
    applyGymGuideHighlight();
  }

  // 9.2 WHISKERS & CO. SHOP (/whiskers): Quick-Fill Buy Buttons, Cost-Per-Stat & Price Drop Badges
  function enhanceWhiskersShopPage() {
    const wsPage = document.querySelector('.ws-page');
    if (!wsPage) return;

    const st = HAT.gameState;
    const cash = Number(st?.player?.cash || 0);
    const shopBought = Number(st?.shopBought || 0);
    const shopLimit = Number(st?.shopLimit || 50);
    const remCap = Math.max(0, shopLimit - shopBought);
    const costList = analyzeConsumableCostPerStat(st);
    const costMap = {};
    costList.forEach(c => { costMap[c.id] = c; });

    // 1. Top Summary Banner
    let banner = document.getElementById('hat-whiskers-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'hat-whiskers-banner';
      banner.className = 'hat-inpage-banner';
      wsPage.prepend(banner);
    }
    const bestE = costList.find(c => c.resource === 'energy');
    const bestH = costList.find(c => c.resource === 'happiness');
    prepCollapsibleBanner(banner, 'whiskers');
    const wsSummary = `${bestE ? `Best $/Energy: <b>${escapeHtml(bestE.name)}</b> · ` : ''}${remCap}/${shopLimit} buys left today`;
    const wsHint = hintOnce('whiskers') ? '<span class="hat-muted">Use the quick-fill buttons on any row to pre-fill quantity without auto-buying.</span>' : '';

    banner.innerHTML = `
      ${bannerSummaryHtml(wsSummary)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} SHAT Shop Intelligence · Daily Capacity: ${remCap}/${shopLimit} remaining</span>
        <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" id="hat-ws-open-market">Price Charts &amp; Targets →</button>
      </div>
      <div class="hat-inline-meta">
        ${bestE ? `<span class="hat-badge hat-badge-emerald">Best $/Energy: ${escapeHtml(bestE.name)} ($${bestE.costPerPoint}/E)</span>` : ''}
        ${bestH ? `<span class="hat-badge hat-badge-gold">Best $/Happy: ${escapeHtml(bestH.name)} ($${bestH.costPerPoint}/H)</span>` : ''}
        ${wsHint}
      </div>
    `;
    banner.querySelector('#hat-ws-open-market')?.addEventListener('click', () => switchDrawerTab('market'));

    // 2. Enhance each item row with Quick-Fill Buttons (+5, +10, Fill Capacity, Max Affordable) & Cost-Per-Stat
    document.querySelectorAll('div.ws-row[data-item]').forEach(row => {
      const itemId = row.getAttribute('data-item');
      if (!itemId) return;
      const meta = getItemMeta(itemId, st);
      const priceText = row.querySelector('.ws-each b')?.textContent || '';
      const livePrice = Number(meta?.price || priceText.replace(/[^0-9.]/g, '') || 0);
      const refPrice = Number(meta?.reference_price || livePrice);
      const cps = costMap[itemId];

      // Inject Cost-Per-Stat & Price Comparison badge under .ws-text
      const textCol = row.querySelector('.ws-text');
      if (textCol && !textCol.querySelector('.hat-ws-meta')) {
        const metaDiv = document.createElement('div');
        metaDiv.className = 'hat-inline-meta hat-ws-meta';
        const diffPct = refPrice > 0 ? Math.round(((livePrice - refPrice) / refPrice) * 100) : 0;
        const target = Number(HAT.priceTargets[itemId] || 0);

        metaDiv.innerHTML = `
          ${cps ? `<span class="hat-badge hat-badge-emerald">$${cps.costPerPoint.toFixed(2)} / ${escapeHtml(cps.resource)}</span>` : ''}
          ${refPrice > 0 ? `<span class="hat-badge ${diffPct <= 0 ? 'hat-badge-gold' : 'hat-badge-purple'}">Ref ${fmtMoney(refPrice)} (${diffPct >= 0 ? '+' : ''}${diffPct}%)</span>` : ''}
          ${target > 0 && livePrice <= target ? `<span class="hat-badge hat-badge-emerald">★ TARGET HIT (≤$${target})</span>` : ''}
        `;
        textCol.appendChild(metaDiv);
      }

      // Inject Quick-Fill Buttons (+5, +10, Fill Capacity, Max Affordable) next to input
      const ctl = row.querySelector('.ws-ctl');
      const numInput = ctl ? ctl.querySelector('input[inputmode="numeric"], input') : null;
      if (ctl && numInput && !ctl.querySelector('.hat-shop-quickbar')) {
        const qBar = document.createElement('div');
        qBar.className = 'hat-shop-quickbar';
        qBar.innerHTML = `
          <button type="button" class="hat-btn hat-btn-xs" data-qmode="add" data-qval="5">+5</button>
          <button type="button" class="hat-btn hat-btn-xs" data-qmode="add" data-qval="10">+10</button>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-purple" data-qmode="cap" title="Fill remaining daily shop capacity (${remCap})">Fill Cap (${remCap})</button>
          <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" data-qmode="max" title="Max affordable with pocket cash (capped by limit)">Max Afford</button>
        `;

        qBar.querySelectorAll('button').forEach(b => {
          b.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const mode = b.getAttribute('data-qmode');
            const curVal = Math.max(0, parseInt(numInput.value || '0', 10) || 0);
            const latestCash = Number(HAT.gameState?.player?.cash || cash);
            const latestRem = Math.max(0, Number(HAT.gameState?.shopLimit || 50) - Number(HAT.gameState?.shopBought || 0));
            const maxByCash = livePrice > 0 ? Math.floor(latestCash / livePrice) : latestRem;

            let nextVal = curVal;
            if (mode === 'add') {
              const delta = parseInt(b.getAttribute('data-qval') || '5', 10);
              nextVal = Math.min(latestRem > 0 ? latestRem : 999, curVal + delta);
            } else if (mode === 'cap') {
              nextVal = latestRem;
            } else if (mode === 'max') {
              nextVal = latestRem > 0 ? Math.min(latestRem, maxByCash) : maxByCash;
            }
            setReactInputValue(numInput, Math.max(0, nextVal));
          });
        });

        ctl.appendChild(qBar);
      }
    });
  }

  // 9.3 PURRSE (/purrse): Learn Cooldowns from DOM + Inject Consumable & Booster Sync Strip
  function enhancePurrsePage() {
    const puRoot = document.querySelector('.pu-page > .pu') || document.querySelector('.pu-page');
    if (!puRoot) return;

    // Learn any visible cooldown <time datetime="..."> in Purrse
    document.querySelectorAll('p.pu-wait[id^="why-use-"]').forEach(p => {
      const id = p.id.replace('why-use-', '').trim();
      const timeEl = p.querySelector('time[datetime]');
      if (id && timeEl) {
        const dt = Date.parse(timeEl.getAttribute('datetime') || '');
        if (!isNaN(dt) && dt > Date.now() && HAT.gameState) {
          if (!Array.isArray(HAT.gameState.cooldowns)) HAT.gameState.cooldowns = [];
          const existing = HAT.gameState.cooldowns.find(c => c.item === id);
          if (existing) existing.expires = dt;
          else HAT.gameState.cooldowns.push({ item: id, expires: dt });
        }
      }
    });

    let banner = document.getElementById('hat-purrse-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'hat-purrse-banner';
      banner.className = 'hat-inpage-banner';
      puRoot.prepend(banner);
    }

    const sync = getBoosterEnergySyncStatus();
    const timers = getUnifiedTimers();
    prepCollapsibleBanner(banner, 'purrse');
    const readyNames = timers.consumables.filter(c => c.ready && c.qty > 0).map(c => c.name);
    const puSummary = `${readyNames.length ? `<b>${readyNames.length} ready:</b> ${escapeHtml(readyNames.join(', '))}` : 'Nothing ready yet'} · ${escapeHtml(sync.label)}`;
    banner.innerHTML = `
      ${bannerSummaryHtml(puSummary)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} Purrse Cooldowns, Daily Tallies &amp; Booster Sync</span>
        <span class="hat-badge hat-badge-${sync.color === 'red' ? 'red' : 'emerald'}">${escapeHtml(sync.label)}</span>
      </div>
      <div class="hat-inline-meta">
        ${timers.consumables.map(c => `
          <span class="hat-badge ${c.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}">
            ${escapeHtml(c.name)}: <b data-hat-cd="${c.expires}">${c.remainingMs > 0 ? fmtDuration(c.remainingMs) : 'Ready'}</b> (Today: ${c.dailyCount})
          </span>
        `).join('')}
        <span class="hat-badge hat-badge-purple">🧶 Yarn: ×${timers.yarn.qty}</span>
      </div>
    `;
  }

  // 9.4 TRADING (/trading): Bazaar & Trading Profit Calculator Banner
  function enhanceTradingPage() {
    const txRoot = document.querySelector('.e1') || document.querySelector('.tx');
    if (!txRoot || document.getElementById('hat-trading-banner')) return;

    const feeCfg = getTradingFeeConfig();
    const banner = document.createElement('div');
    banner.id = 'hat-trading-banner';
    banner.className = 'hat-inpage-banner';
    prepCollapsibleBanner(banner, 'trading');
    banner.innerHTML = `
      ${bannerSummaryHtml('Trade profit calculator <b>(tap to open)</b>')}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} SHAT Bazaar &amp; Trading Net Profit Calculator</span>
        <span class="hat-badge hat-badge-gold" id="hat-tx-fee-badge">Tax/Fee: ${feeCfg.standardPct}%</span>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <label style="display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-size:11px;margin:0;">Buy $ <input type="number" class="hat-input" id="hat-tx-buy" value="280" style="width:68px;height:26px;min-height:0;padding:2px 6px;" /></label>
        <label style="display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-size:11px;margin:0;">List $ <input type="number" class="hat-input" id="hat-tx-sell" value="340" style="width:68px;height:26px;min-height:0;padding:2px 6px;" /></label>
        <label style="display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-size:11px;margin:0;">Qty <input type="number" class="hat-input" id="hat-tx-qty" value="10" style="width:52px;height:26px;min-height:0;padding:2px 6px;" /></label>
        <label style="display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-size:11px;margin:0;">Fee % <input type="number" class="hat-input" id="hat-tx-fee" value="${feeCfg.standardPct}" step="0.5" style="width:50px;height:26px;min-height:0;padding:2px 6px;" /></label>
        <label style="display:inline-flex;flex-direction:row;align-items:center;gap:4px;font-size:11px;margin:0;cursor:pointer;" title="Anonymous listing (${feeCfg.anonListPct}% list + ${feeCfg.anonSalePct}% sale)">
          <input type="checkbox" id="hat-tx-anon" /> Anon (${feeCfg.anonTotalPct}%)
        </label>
        <span id="hat-tx-out" style="font-weight:700;color:var(--shat-emerald);margin-left:auto;"></span>
      </div>
    `;
    txRoot.prepend(banner);

    const recalc = () => {
      const b = Number(banner.querySelector('#hat-tx-buy')?.value || 0);
      const s = Number(banner.querySelector('#hat-tx-sell')?.value || 0);
      const q = Math.max(1, Number(banner.querySelector('#hat-tx-qty')?.value || 1));
      const f = Math.max(0, Number(banner.querySelector('#hat-tx-fee')?.value || 0));
      const isAnon = Boolean(banner.querySelector('#hat-tx-anon')?.checked);
      const gross = s * q;
      const tax = Math.ceil(gross * (f / 100));
      const net = gross - tax - b * q;
      const be = f < 100 ? Math.ceil(b / (1 - f / 100)) : b;
      const badgeEl = banner.querySelector('#hat-tx-fee-badge');
      if (badgeEl) badgeEl.textContent = `Tax/Fee: ${f}%${isAnon ? ' (Anon)' : ''}`;
      const outEl = banner.querySelector('#hat-tx-out');
      if (outEl) {
        outEl.style.color = net >= 0 ? 'var(--shat-emerald)' : 'var(--shat-red)';
        outEl.textContent = `Net Profit: ${net >= 0 ? '+' : ''}${fmtMoney(net)} (Fee: -${fmtMoney(tax)} · Break-Even: ${fmtMoney(be)})`;
      }
    };
    banner.querySelector('#hat-tx-anon')?.addEventListener('change', (ev) => {
      const feeInp = banner.querySelector('#hat-tx-fee');
      if (feeInp) feeInp.value = String(ev.target.checked ? feeCfg.anonTotalPct : feeCfg.standardPct);
      recalc();
    });
    ['#hat-tx-buy', '#hat-tx-sell', '#hat-tx-qty', '#hat-tx-fee'].forEach(sel => {
      banner.querySelector(sel)?.addEventListener('input', recalc);
    });
    recalc();
  }

  // 9.5 STOCKS (/claw-street-ex): High/Low & Stock Perk Share Calculator Banner
  function enhanceStocksPage() {
    const sxRoot = document.querySelector('.sx');
    if (!sxRoot) return;
    const stocks = analyzeStockPerks();
    if (stocks.length === 0) return;

    let banner = document.getElementById('hat-stocks-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'hat-stocks-banner';
      banner.className = 'hat-inpage-banner';
      sxRoot.prepend(banner);
    }

    prepCollapsibleBanner(banner, 'stocks');
    const perksActive = stocks.filter(s => s.perkOn).length;
    const perksSettling = stocks.filter(s => s.isSettling).length;
    const sxHtml = `
      ${bannerSummaryHtml(`Stock perks: <b>${perksActive}/${stocks.length} active</b>${perksSettling ? ` · ${perksSettling} settling` : ''} · tap for highs, lows &amp; costs`)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} Claw Street Ex · High/Low &amp; Perk Block Calculator</span>
        <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" id="hat-sx-open-drawer">Full Stock Charts →</button>
      </div>
      <div class="hat-inline-meta">
        ${stocks.map(s => `
          <span class="hat-badge ${s.perkOn ? 'hat-badge-emerald' : (s.isSettling ? 'hat-badge-purple' : 'hat-badge-gold')}" title="High: ${fmtMoney(s.high)} / Low: ${fmtMoney(s.low)} · Perk: ${escapeHtml(s.perkLabel)}">
            <b>${escapeHtml(s.id.toUpperCase())}</b> ${fmtMoney(s.price)} (H:${fmtMoney(s.high)} L:${fmtMoney(s.low)}) ·
            ${s.missingShares > 0 ? `Need ${s.missingShares} sh (${fmtCompactMoney(s.costToPerk)})` : (s.isSettling ? `⏳ Settling <b data-hat-cd="${s.perkStartsAt}">${fmtDuration(s.settleRemainingMs)}</b>` : '✓ Perk Active')}
          </span>
        `).join('')}
      </div>
    `;
    const sxSig = sxHtml.replace(/(data-hat-cd="\d+"[^>]*>)[^<]*/g, '$1');
    if (banner.dataset.sig !== sxSig) {
      banner.dataset.sig = sxSig;
      banner.innerHTML = sxHtml;
      banner.querySelector('#hat-sx-open-drawer')?.addEventListener('click', () => switchDrawerTab('market'));
    }
  }

  // 9.6 CRIMES (/crimes): Readiness Guidance & Empirical Loot Logger
  function enhanceCrimesPage() {
    const csRoot = document.querySelector('.cs-page') || document.querySelector('.cs');
    if (!csRoot) return;
    const crimes = analyzeCrimesReadiness();
    if (crimes.length === 0) return;

    const bestEv = [...crimes].filter(c => c.tier !== 'LOCKED' && c.available).sort((a, b) => b.evPerNerve - a.evPerNerve)[0];

    let banner = document.getElementById('hat-crimes-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'hat-crimes-banner';
      banner.className = 'hat-inpage-banner';
      csRoot.prepend(banner);
    }

    prepCollapsibleBanner(banner, 'crimes');
    const crimeMap = {};
    crimes.forEach(c => { crimeMap[c.id] = c; });
    // Only worth naming the spot when the crime has more than one
    const spotAt = (c) => (c.bestSpot && c.spots.length > 1 ? ` at ${escapeHtml(c.bestSpot.name)}` : '');

    // On a crime's own page (/crimes/<id>): rank its spots by expected $/Nerve at the live odds
    const pageMatch = window.location.pathname.match(/^\/crimes\/([^/?#]+)/);
    const here = pageMatch ? crimeMap[decodeURIComponent(pageMatch[1])] : null;
    const topMax = here ? Math.max(0, ...here.spots.map(s => s.maxPay)) : 0;
    const spotBadges = here && here.spots.length > 1
      ? here.spots.map((s, i) => `<span class="hat-badge ${i === 0 && s.ok ? 'hat-badge-emerald' : 'hat-badge-purple'}">${i === 0 && s.ok ? '★ ' : ''}${escapeHtml(s.name)}: ${fmtMoney(s.minPay)}–${fmtMoney(s.maxPay)} · ${s.pct}% · $${s.evPerNerve}/Nerve${s.maxPay === topMax && i !== 0 ? ' · top pay' : ''}${s.ok ? '' : ' · not available now'}</span>`).join('')
      : '';

    const crSummary = here && here.bestSpot && here.available
      ? `★ Best spot: <b>${escapeHtml(here.bestSpot.name)}</b> · $${here.bestSpot.evPerNerve}/Nerve · ${here.bestSpot.pct}%`
      : bestEv
        ? `★ Best: <b>${escapeHtml(bestEv.name)}</b>${spotAt(bestEv)} · $${bestEv.evPerNerve}/Nerve · ${bestEv.chance}%`
        : 'Crime readiness &amp; loot log';
    const crHint = hintOnce('crimes') ? '<span class="hat-muted">Badges on crime cards show live readiness tier &amp; expected $/Nerve.</span>' : '';
    const bannerHtml = `
      ${bannerSummaryHtml(crSummary)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} SHAT Crime Readiness &amp; Loot Logger</span>
        <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" id="hat-cr-open-drawer">Full Crime Ledger →</button>
      </div>
      <div class="hat-inline-meta">
        ${bestEv ? `<span class="hat-badge hat-badge-emerald">★ Best $/Nerve: #${bestEv.index} ${escapeHtml(bestEv.name)}${spotAt(bestEv)} ($${bestEv.evPerNerve}/Nerve · ${bestEv.chance}% odds)</span>` : ''}
        ${crHint}
      </div>
      ${spotBadges ? `<div class="hat-inline-meta"><span class="hat-muted">${escapeHtml(here.name)} spots, best first:</span>${spotBadges}</div>` : ''}
    `;
    // Rebuild only when the content changes (spot odds move while you stand on the page)
    if (banner.dataset.sig !== bannerHtml) {
      banner.dataset.sig = bannerHtml;
      banner.innerHTML = bannerHtml;
      banner.querySelector('#hat-cr-open-drawer')?.addEventListener('click', () => switchDrawerTab('gym'));
    }

    // Readiness badge on each crime link in .cs-quad, kept current as odds change
    // (the game has used a.cs-li and, later, a.cs-door for these cards)
    document.querySelectorAll('a.cs-door[data-spot], a.cs-li[data-spot]').forEach(card => {
      const spot = card.getAttribute('data-spot');
      const info = crimeMap[spot];
      if (!info) return;
      const pillHtml = `
        <span class="hat-badge hat-badge-${info.tierColor}"${info.whyNot ? ` title="${escapeHtml(info.whyNot)}"` : ''}>${escapeHtml(info.tier)} (${info.chance}%)</span>
        <span class="hat-badge hat-badge-gold" title="${info.bestSpot ? `Best spot right now: ${escapeHtml(info.bestSpot.name)}, ${fmtMoney(info.minPay)}–${fmtMoney(info.maxPay)}` : 'Expected cash per Nerve'}">$${info.evPerNerve}/Nerve</span>
        ${info.topPaySpot ? `<span class="hat-badge hat-badge-purple" title="Highest-paying spot: ${escapeHtml(info.topPaySpot.name)} at ${info.topPaySpot.pct}% odds">Top pay ${fmtMoney(info.topPaySpot.maxPay)}</span>` : ''}
        ${info.attempts > 0 ? `<span class="hat-badge hat-badge-purple">${info.successes}/${info.attempts} (${info.empRate}%)</span>` : ''}
      `;
      let pill = card.querySelector('.hat-crime-pill');
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'hat-inline-meta hat-crime-pill';
        card.appendChild(pill);
      }
      if (pill.dataset.sig !== pillHtml) {
        pill.dataset.sig = pillHtml;
        pill.innerHTML = pillHtml;
      }
    });
  }

  // 9.7 CREW (/crew): Crew Chain Milestone & Job Timer Banner
  function enhanceCrewPage() {
    const tfRoot = document.querySelector('.tf');
    if (!tfRoot) return;
    const timers = getUnifiedTimers();

    let banner = document.getElementById('hat-crew-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'hat-crew-banner';
      banner.className = 'hat-inpage-banner';
      tfRoot.prepend(banner);
    }

    const ch = timers.chains.find(x => x.id === 'crew_chain');
    prepCollapsibleBanner(banner, 'crew');
    const jobsBack = timers.crewJobs.filter(j => j.ready).length;
    const crewSummary = `${ch ? `⛓ Chain <b>${ch.count}/${ch.nextMilestone}</b> · fuse <b data-hat-cd="${ch.expires}">${fmtDuration(ch.remainingMs)}</b>` : 'Crew chain idle'}${jobsBack ? ` · <b>${jobsBack} job${jobsBack > 1 ? 's' : ''} back</b>` : ''}`;
    const html = `
      ${bannerSummaryHtml(crewSummary)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} SHAT Crew War &amp; Job Desk</span>
        <button type="button" class="hat-btn hat-btn-xs hat-btn-gold" id="hat-crew-open-drawer">Crew &amp; Dossier Tab →</button>
      </div>
      <div class="hat-inline-meta">
        ${ch ? `
          <span class="hat-badge ${ch.remainingMs < 120000 && !ch.noSaveNeeded ? 'hat-badge-red' : 'hat-badge-emerald'}">
            ⛓ Active Chain: <b>${ch.count}/${ch.nextMilestone}</b> (${ch.hitsToMilestone} hits to milestone · Fuse: <b data-hat-cd="${ch.expires}">${fmtDuration(ch.remainingMs)}</b>)
          </span>
        ` : `<span class="hat-badge hat-badge-purple">Crew Chain Idle</span>`}
        ${(() => {
          const db = getChainDayBest();
          if (!db.best) return '';
          const from = /^crew/.test(db.source) ? 'from the Chain window' : 'tracked by Hiss &amp; Tell';
          const note = !ch || !ch.belowDayBest ? ''
            : ch.nearMilestone ? ` · current chain (${ch.today} today) is past halfway to the ${ch.milestoneAt} milestone, so warnings are back on`
            : ch.milestoneAt ? ` · current chain (${ch.today} today) doesn't need saving until it reaches ${Math.ceil(ch.milestoneAt / 2)} (halfway to the ${ch.milestoneAt} milestone)`
            : ` · current chain (${ch.today} today) doesn't need saving: every milestone is paid for today`;
          return `<span class="hat-badge hat-badge-gold" title="Resets 00:00 UTC">🏆 Today's longest: <b>${db.best}</b> (${from})${note}</span>`;
        })()}
        ${timers.crewJobs.map(j => `
          <span class="hat-badge ${j.ready ? 'hat-badge-emerald' : 'hat-badge-gold'}">💼 ${escapeHtml(j.name)}: <b data-hat-cd="${j.expires}" data-hat-done="Complete">${j.remainingMs > 0 ? fmtDuration(j.remainingMs) : 'Complete'}</b></span>
        `).join('')}
      </div>
    `;
    // Rebuild only when the content changes, not every time the game re-renders the page.
    // Live countdowns are excluded from the comparison (the 1s ticker updates them in place).
    const sig = html.replace(/(data-hat-cd="\d+"[^>]*>)[^<]*/g, '$1');
    if (banner.dataset.sig === sig) return;
    banner.dataset.sig = sig;
    banner.innerHTML = html;
    banner.querySelector('#hat-crew-open-drawer')?.addEventListener('click', () => switchDrawerTab('crew'));
  }

  // 9.8 PLAYER PROFILE (/cat/<id>): Persistent Player Notes & Custom Tags Widget
  function enhancePlayerProfilePage(force = false) {
    const p3Root = document.querySelector('.cp.p3');
    const p3Card = p3Root ? p3Root.querySelector('article.p3-card') : document.querySelector('.p3-card');
    const cpDeck = p3Card || p3Root || document.querySelector('section.cp-deck') || document.querySelector('.cp-card');
    if (!cpDeck) return;

    const match = window.location.pathname.match(/\/cat\/([^/?#]+)/);
    const catId = match ? match[1] : '';
    if (!catId) return;

    const nameEl = document.querySelector('.p3-name h2, .cp-name h2');
    const catName = nameEl ? nameEl.textContent.trim() : `Cat #${catId}`;
    const existing = HAT.playerNotes[catId] || { id: catId, name: catName, tag: 'trusted', note: '' };

    let box = document.getElementById('hat-profile-dossier');
    if (!box) {
      box = document.createElement('div');
      box.id = 'hat-profile-dossier';
      box.className = 'hat-inpage-banner';
      if (p3Root && p3Card) {
        p3Card.insertAdjacentElement('afterend', box);
      } else {
        cpDeck.appendChild(box);
      }
    }

    const preset = PLAYER_TAG_PRESETS.find(p => p.id === existing.tag) || PLAYER_TAG_PRESETS[0];
    prepCollapsibleBanner(box, 'dossier');
    const hasNote = Boolean(HAT.playerNotes[catId]);
    const dossierSummary = hasNote
      ? `Your note: <b>${escapeHtml(preset.label)}</b>${existing.note ? ` · ${escapeHtml(existing.note)}` : ''}`
      : 'Add a private note / tag for this cat';

    const boxHtml = `
      ${bannerSummaryHtml(dossierSummary)}
      <div class="hat-inpage-head">
        <span class="hat-inpage-title">${CROW_ICONS.mini} SHAT Dossier · ${escapeHtml(catName)} [${escapeHtml(catId)}]</span>
        ${existing.note || HAT.playerNotes[catId] ? `
          <span class="hat-badge" style="background:${preset.bg};color:${preset.color};border:1px solid ${preset.color};">${escapeHtml(preset.label)}</span>
        ` : `<span class="hat-muted">Untagged</span>`}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <select class="hat-select" id="hat-prof-tag">
          ${PLAYER_TAG_PRESETS.map(t => `<option value="${t.id}" ${existing.tag === t.id ? 'selected' : ''}>${escapeHtml(t.label)}</option>`).join('')}
        </select>
        <input type="text" class="hat-input" id="hat-prof-note" value="${escapeHtml(existing.note || '')}" placeholder="Write a persistent note for ${escapeHtml(catName)}..." style="flex:1;min-width:180px;" />
        <button type="button" class="hat-btn hat-btn-gold" id="hat-prof-save">Save Note</button>
      </div>
    `;
    // This runs every time the game touches the page (chat lines, clocks). Rebuilding the box
    // each time closed the tag dropdown the moment it opened and wiped a half-typed note, so
    // only rebuild when what it shows has actually changed, and never while it's in use.
    if (box.dataset.sig === boxHtml) return;
    if (box.dataset.sig && box.contains(document.activeElement) && !force) return;
    box.dataset.sig = boxHtml;
    box.innerHTML = boxHtml;

    box.querySelector('#hat-prof-save')?.addEventListener('click', () => {
      const tag = box.querySelector('#hat-prof-tag')?.value || 'trusted';
      const note = (box.querySelector('#hat-prof-note')?.value || '').trim();
      HAT.playerNotes[catId] = { id: catId, name: catName, tag, note, updatedAt: Date.now() };
      saveJson(STORAGE_KEYS.PLAYER_NOTES, HAT.playerNotes);
      enhancePlayerProfilePage(true);
    });
  }

  // Resolve a saved player dossier note by cat ID or cat name (for lists without [id] in DOM)
  function findPlayerNote(id, name = '') {
    const notes = HAT.playerNotes || {};
    if (id && notes[String(id)]) return notes[String(id)];
    const normName = String(name || '').trim().toLowerCase();
    if (!normName) return null;
    if (notes[name]) return notes[name];
    // Match against saved note names first
    for (const entry of Object.values(notes)) {
      if (entry && entry.name && String(entry.name).trim().toLowerCase() === normName) return entry;
    }
    // Cross-reference cat name -> id from gameState players/cells/bounties
    const st = HAT.gameState;
    if (st) {
      const pools = [st.players, st.cells];
      for (const arr of pools) {
        if (!Array.isArray(arr)) continue;
        const found = arr.find(p => p && p.name && String(p.name).trim().toLowerCase() === normName);
        if (found && found.id != null && notes[String(found.id)]) return notes[String(found.id)];
      }
      if (Array.isArray(st.bounties)) {
        const b = st.bounties.find(x => x && x.target_name && String(x.target_name).trim().toLowerCase() === normName);
        if (b && b.target_id != null && notes[String(b.target_id)]) return notes[String(b.target_id)];
      }
    }
    return null;
  }

  function createDirectoryTagBadge(entry) {
    const preset = PLAYER_TAG_PRESETS.find(p => p.id === entry.tag) || PLAYER_TAG_PRESETS[0];
    const badge = document.createElement('span');
    badge.className = 'hat-badge hat-dir-tag';
    badge.style.cssText = `background:${preset.bg};color:${preset.color};border:1px solid ${preset.color};margin-left:6px;`;
    badge.title = entry.note || preset.label;
    badge.textContent = preset.label;
    return badge;
  }

  // 9.9 PLAYERS / HISS LIST / PURRGATORY: Inline Custom Tag Badges
  function enhancePlayerDirectoryRows() {
    if (!HAT.playerNotes || Object.keys(HAT.playerNotes).length === 0) return;

    // 1. Players Directory rows (.reg-row)
    document.querySelectorAll('.reg-row').forEach(row => {
      if (row.querySelector('.hat-dir-tag')) return;
      const uidEl = row.querySelector('span.uid');
      const id = uidEl ? uidEl.textContent.replace(/[^0-9a-zA-Z_-]/g, '') : '';
      const nameEl = row.querySelector('.reg-name');
      const entry = findPlayerNote(id, nameEl ? nameEl.textContent : '');
      if (!entry) return;
      (nameEl || row).appendChild(createDirectoryTagBadge(entry));
    });

    // 2. The Hiss List wanted entries (.hl-list button & active dossier header .hl-file .hl-top)
    document.querySelectorAll('.hl-list button').forEach(btn => {
      if (btn.querySelector('.hat-dir-tag')) return;
      const nameEl = btn.querySelector('b');
      if (!nameEl) return;
      const entry = findPlayerNote('', nameEl.textContent);
      if (!entry) return;
      nameEl.appendChild(createDirectoryTagBadge(entry));
    });
    document.querySelectorAll('.hl-file .hl-top h3, .hl-poster h3').forEach(h3 => {
      if (h3.querySelector('.hat-dir-tag')) return;
      const entry = findPlayerNote('', h3.textContent);
      if (!entry) return;
      h3.appendChild(createDirectoryTagBadge(entry));
    });

    // 3. Purrgatory jail rows (li.jl-row)
    document.querySelectorAll('li.jl-row').forEach(row => {
      if (row.querySelector('.hat-dir-tag')) return;
      const nameBtn = row.querySelector('button.jl-name');
      if (!nameBtn) return;
      const entry = findPlayerNote('', nameBtn.textContent);
      if (!entry) return;
      (row.querySelector('.jl-who') || row).appendChild(createDirectoryTagBadge(entry));
    });
  }

  // 9.10 CUSTOM KEYBOARD NAVIGATION (QoL — Disabled inside text inputs)
  function setupKeyboardNavigation() {
    window.addEventListener('keydown', (ev) => {
      if (!HAT.settings.keyboardShortcutsEnabled) return;
      if (ev.ctrlKey || ev.altKey || ev.metaKey) return;

      const target = ev.target;
      if (target && (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable ||
        target.closest('[contenteditable="true"]')
      )) {
        return; // Strictly disabled inside text inputs
      }

      const key = (ev.key || '').toLowerCase();
      if (key === 'escape' && HAT.drawerOpen) {
        toggleDrawer(false);
        return;
      }

      const route = HAT.settings.shortcuts?.[key];
      if (!route) return;

      ev.preventDefault();
      if (route === '__toggle_drawer__') {
        toggleDrawer();
      } else {
        navigateSpa(route);
      }
    });
  }

  /* ==========================================================================
   * 10. INITIALIZATION & SPA ROUTING / MUTATION OBSERVER
   * ========================================================================== */

  // An element Hiss & Tell created: its id or *first* class starts with "hat-".
  // (Game elements we merely tag, e.g. "gy-seg-b hat-gym-opt" or <body class="hat-hud-top-pad">,
  // must NOT count, or React's real updates inside them would be ignored.)
  function isOwnElement(el) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (el.id && el.id.startsWith('hat-')) return true;
    const first = el.classList && el.classList[0];
    return Boolean(first && first.startsWith('hat-'));
  }

  function isInsideOwnUI(node) {
    let el = node && (node.nodeType === 1 ? node : node.parentElement);
    while (el && el !== document.body) {
      if (isOwnElement(el)) return true;
      el = el.parentElement;
    }
    return false;
  }

  // True when a mutation came from the game (React), not from our own injected UI
  function isForeignMutation(rec) {
    if (isInsideOwnUI(rec.target)) return false;
    const changed = [...rec.addedNodes, ...rec.removedNodes];
    if (changed.length === 0) return true;
    return changed.some(n => !isOwnElement(n));
  }

  function initHissAndTell() {
    installAudioUnlock();
    mountGlobalShellUI();
    setupNetworkAndPoller();
    setupKeyboardNavigation();
    applyPageEnhancements();

    // Observe React SPA DOM updates & URL route changes.
    // Mutations made by Hiss & Tell itself (banners, badges, countdown text) are ignored,
    // otherwise every enhancement pass would re-trigger the observer in an endless loop.
    // A max-wait cap ensures continuous game activity (chat/animations) can never starve it.
    let debounceTimer = null;
    let firstMutAt = 0;
    const scheduleEnhancements = (delay = 150) => {
      const now = Date.now();
      if (!firstMutAt) firstMutAt = now;
      if (debounceTimer) clearTimeout(debounceTimer);
      const wait = now - firstMutAt >= 450 ? 0 : delay;
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        firstMutAt = 0;
        applyPageEnhancements();
      }, wait);
    };

    const observer = new MutationObserver((records) => {
      if (!records.some(isForeignMutation)) return;
      scheduleEnhancements(150);
    });

    const rootEl = document.getElementById('root') || document.body;
    if (rootEl) {
      observer.observe(rootEl, { childList: true, subtree: true });
    }

    const onRouteChange = () => {
      scheduleEnhancements(60);
      // Code-split pages (Cat Tree, Crimes, Profile) swap out a Suspense fallback once their
      // JS chunk loads; re-check shortly after navigation as a safety net.
      setTimeout(applyPageEnhancements, 350);
    };
    window.addEventListener('popstate', onRouteChange);
    for (const method of ['pushState', 'replaceState']) {
      try {
        const orig = pageWin.history && pageWin.history[method];
        if (typeof orig === 'function' && !orig.__hatHooked) {
          const wrapped = function (...args) {
            const ret = orig.apply(this, args);
            try { onRouteChange(); } catch (e) {}
            return ret;
          };
          const exported = typeof exportFunction === 'function' ? exportFunction(wrapped, pageWin) : wrapped;
          try { exported.__hatHooked = true; } catch (e) { /* non-extensible export */ }
          pageWin.history[method] = exported;
        }
      } catch (e) {
        // Fallback: the 1s ticker also watches pathname changes
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHissAndTell);
  } else {
    initHissAndTell();
  }
})();
