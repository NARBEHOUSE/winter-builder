/**
 * Winter Builder - this game's own settings and progress.
 *
 * Text to Speech, Voice, Auto Scan and Scan Speed belong to the shared hub
 * managers (NarbeVoiceManager, NarbeScanManager). This file never copies
 * them; it only keeps what is this game's own, under its own key.
 */

window.SB = window.SB || {};

SB.Settings = (function () {
    'use strict';

    // Retain the original storage key so existing galleries on the same
    // origin survive the rename. Untyped records represent snowmen.
    const KEY = 'snowman-builder-v1';

    /** The most snowmen kept in My Snowmen; past this the oldest makes room. */
    const MAX_SAVED = 100;

    const DEFAULTS = {
        sound: true,        // Sound Effects
        music: true,        // soft winter music
        motion: undefined,  // follow OS reduced motion until explicitly set
        built: 0,           // how many snowmen have been finished ("Snowman number 3")
        snowmen: [],        // My Snowmen, oldest first, with each piece's style and a buddy
        draft: null,        // last unfinished build, including its current choice page
        lastMode: 'just'    // just | custom
    };

    let settings = Object.assign({}, DEFAULTS);
    let temporary = false;

    function clamp() {
        settings.sound = settings.sound !== false;
        settings.music = settings.music !== false;
        if (typeof settings.motion !== 'boolean') settings.motion = undefined;
        settings.built = Number.isSafeInteger(settings.built) && settings.built > 0 ? settings.built : 0;
        settings.snowmen = (Array.isArray(settings.snowmen) ? settings.snowmen : [])
            .filter(s => s && Number.isSafeInteger(s.n) && s.n > 0)
            .slice(-MAX_SAVED);
        for (const s of settings.snowmen) settings.built = Math.max(settings.built, s.n);
        if (settings.lastMode !== 'custom') settings.lastMode = 'just';
    }

    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) {
                const data = JSON.parse(raw);
                for (const key of Object.keys(DEFAULTS)) {
                    if (Object.prototype.hasOwnProperty.call(data, key)) settings[key] = data[key];
                }
                // Older saves kept only a count, with no snowmen to show for it.
                // Start the count again so the numbers match My Snowmen.
                if (!Array.isArray(data.snowmen)) settings.built = 0;
            }
        } catch (e) {
            console.warn('[SB] Could not read settings:', e);
            settings = Object.assign({}, DEFAULTS);
        }
        clamp();
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(settings));
            temporary = false;
        } catch (e) {
            // Keep playing in memory if the browser blocks storage or the disk is full.
            temporary = true;
        }
    }

    load();

    return {
        isTemporary: function () { return temporary; },
        get: function (key) { return settings[key]; },
        set: function (key, value) { settings[key] = value; clamp(); save(); },
        toggle: function (key) { settings[key] = !settings[key]; clamp(); save(); return settings[key]; },
        /** Save a finished snowman ({ scene, expression, ... }) to My Snowmen straight away. Returns its number. */
        addSnowman: function (styles) {
            settings.draft = null;
            settings.built += 1;
            settings.snowmen.push(Object.assign({}, styles, { n: settings.built }));
            if (settings.snowmen.length > MAX_SAVED) settings.snowmen.shift();
            save();
            return settings.built;
        },
        /** A copy of My Snowmen, oldest first. */
        snowmen: function () { return settings.snowmen.map(s => Object.assign({}, s)); },
        /** Change one piece of a saved snowman, saved straight away. */
        updateSnowman: function (n, step, style) {
            const s = settings.snowmen.find(x => x.n === n);
            if (!s) return;
            s[step] = style;
            save();
        },
        /** Called only after confirming Reset Progress. */
        resetProgress: function () { settings.built = 0; settings.snowmen = []; settings.draft = null; save(); }
    };
})();
