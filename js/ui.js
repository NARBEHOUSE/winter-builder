/**
 * Winter Builder - the screens on top of the scene.
 *
 * Screens: menu, play, settings, pause, help. The main menu shares
 * the live scene, scaled to fit the window so nothing ever scrolls. In play,
 * a banner at the top says what comes next and the buttons sit along the
 * bottom; the game (main.js) decides which buttons those are.
 * The scan list for whichever screen is up comes from scannables().
 */

window.SB = window.SB || {};

SB.UI = (function () {
    'use strict';

    let screen = 'menu';
    let buildMode = 'just';
    let settingsFrom = 'menu';
    let resetArmed = false;
    let bar = { key: 'none', items: [] };
    let barItems = [];
    const el = {};

    function S() { return SB.Settings; }

    const MODES = [
        { id: 'just', name: 'Just Build', sub: 'Build with surprise pieces', speak: 'Just Build. Each press adds a surprise piece.' },
        { id: 'custom', name: 'Custom Build', sub: 'Choose every piece', speak: 'Custom Build. Choose every piece.' }
    ];

    // --- helpers -------------------------------------------------------------------

    function node(tag, cls, parent, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        if (parent) parent.appendChild(n);
        return n;
    }

    function button(cls, parent, label) {
        const b = node('button', 'sb-btn ' + (cls || ''), parent);
        b.type = 'button';
        if (label !== undefined) b.textContent = label;
        return b;
    }

    function onOff(v) { return v ? 'On' : 'Off'; }

    const ICON = (function () {
        const svg = body => '<svg class="sb-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + body + '</svg>';
        let teeth = '';
        for (let i = 0; i < 8; i++) {
            const a = Math.PI / 4 * i;
            teeth += '<line x1="' + (24 + Math.cos(a) * 13.5).toFixed(1) + '" y1="' + (24 + Math.sin(a) * 13.5).toFixed(1) +
                '" x2="' + (24 + Math.cos(a) * 18.5).toFixed(1) + '" y2="' + (24 + Math.sin(a) * 18.5).toFixed(1) + '" stroke-width="5.5"/>';
        }
        let flake = '';
        for (let i = 0; i < 6; i++) {
            const a = Math.PI / 3 * i, c = Math.cos(a), s = Math.sin(a);
            const p = (r, d) => (24 + c * r - s * d).toFixed(1) + ' ' + (24 + s * r + c * d).toFixed(1);
            flake += '<path d="M24 24L' + p(19, 0) + 'M' + p(12, 0) + 'L' + p(16, -5) + 'M' + p(12, 0) + 'L' + p(16, 5) + '"/>';
        }
        return {
            replay: svg('<path d="M10 17a16 16 0 1 1-1 13M9 6v12h12"/><path class="sb-fill" d="M20 16v16l12-8z"/>'),
            magic: svg('<path d="M7 36 25 18l5 5-18 18z" fill="#ffe7aa"/><path d="m31 5 2 7 8 2-8 3-2 7-3-7-7-3 7-2zm5 23 1 5 6 1-6 2-1 5-2-5-5-2 5-1zM11 9v10m-5-5h10" fill="white" stroke-width="2.7"/>'),
            palette: svg('<path d="M41 23C39 5 17 3 9 17 2 29 11 42 24 41c6 0 6-4 3-8s1-7 5-5c7 3 10 0 9-5Z" stroke-width="3.3"/><g class="sb-fill"><circle cx="15" cy="24" r="3"/><circle cx="19" cy="16" r="3"/><circle cx="29" cy="16" r="3"/><circle cx="34" cy="22" r="3"/></g>'),
            photo: svg('<rect x="7" y="8" width="34" height="32" rx="5"/><circle class="sb-fill" cx="17" cy="18" r="4"/><path d="m9 33 9-7 6 5 8-10 8 9"/>'),
            help: svg('<circle cx="24" cy="24" r="17"/><path d="M19 19a5 5 0 1 1 5 7v2"/><circle cx="24" cy="34" r="1.8" class="sb-dot"/>'),
            settings: svg('<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="5.5"/>' + teeth),
            exit: svg('<path d="M28 10H12v28h16"/><path d="M24 24h14"/><path d="M32 18l6 6-6 6"/>'),
            play: svg('<circle cx="24" cy="24" r="17"/><path d="M20 17l12 7-12 7z"/>'),
            home: svg('<path d="M8 23 24 10l16 13"/><path d="M12 23v17h24V23"/><path d="M20 40V30h8v10"/>'),
            hand: svg('<path d="M17 25V12a3 3 0 0 1 6 0v10M23 21V9a3 3 0 0 1 6 0v12M29 21v-8a3 3 0 0 1 6 0v14c0 8-5 13-12 13-5 0-8-3-11-8l-4-7a3 3 0 0 1 5-3l3 4"/>'),
            back: svg('<path d="M30 12 18 24l12 12"/>'),
            next: svg('<path d="M18 12l12 12-12 12"/>'),
            pencil: svg('<path d="M11 37l3-10 17-17 7 7-17 17z"/><path d="M27 14l7 7"/>'),
            check: svg('<path d="M10 25l9 9 19-20"/>'),
            snowman: svg('<circle cx="24" cy="33" r="9"/><circle cx="24" cy="15" r="6"/><path d="M13 24l-6-4M35 24l6-4"/>'),
            restart: svg('<path d="M36 24a12 12 0 1 1-4-9"/><path d="M33 7v9h-9"/>'),
            plus: svg('<circle cx="24" cy="24" r="17"/><path d="M24 15v18M15 24h18"/>'),
            speaker: svg('<path d="M9 19h7l9-7v24l-9-7H9z"/><path d="M32 18a9 9 0 0 1 0 12"/><path d="M37 13a16 16 0 0 1 0 22"/>'),
            snowflake: svg(flake),
            pause: '<svg class="sb-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="13" y="10" width="8" height="28" rx="3" class="sb-fill"/><rect x="27" y="10" width="8" height="28" rx="3" class="sb-fill"/></svg>'
        };
    })();

    function menuItem(parent, label, icon, tone) {
        const b = button('sb-menu-item', parent);
        if (tone) b.dataset.tone = tone;
        node('span', 'sb-icon-chip', b).innerHTML = ICON[icon] || '';
        node('span', 'sb-menu-label', b, label);
        return b;
    }

    function card(screenEl, title, sub) {
        const c = node('div', 'sb-card', screenEl);
        if (title) node('h2', 'sb-title', c, title);
        if (sub !== undefined) node('p', 'sb-sub', c, sub);
        return c;
    }

    // --- build -----------------------------------------------------------------------

    function build() {
        el.root = document.getElementById('sb');
        el.stage = node('canvas', 'sb-stage', el.root);
        el.stage.setAttribute('aria-hidden', 'true');

        // Play: the banner (what comes next) and the button bar.
        el.hud = node('div', 'sb-hud', el.root);
        el.banner = node('div', 'sb-banner', el.hud);
        el.banner.setAttribute('role', 'status');
        el.bannerMain = node('div', 'sb-banner-main', el.banner);
        el.bannerSub = node('div', 'sb-banner-sub', el.banner);
        el.bar = node('div', 'sb-bar', el.hud);

        // Main menu.
        el.menu = node('section', 'sb-screen sb-screen-menu', el.root);
        const mc = node('div', 'sb-card sb-card-menu', el.menu);
        const head = node('div', 'sb-brand', mc);
        const title = node('h1', 'sb-brand-title', head);
        node('span', '', title, 'Winter');
        node('span', '', title, 'Builder');
        for (const side of ['left','right']) node('span', 'sb-spark ' + side, head).innerHTML = ICON.snowflake;
        el.tiles = node('div', 'sb-tiles', mc);
        function tile(mode,icon,name,sub) {
            const b = button('sb-tile', el.tiles);
            b.dataset.mode = mode;
            node('span', 'sb-icon-chip', b).innerHTML = ICON[icon];
            const copy = node('span', 'sb-copy', b);
            node('span', 'sb-tile-label', copy, name);
            if (sub) node('span', 'sb-tile-sub', copy, sub);
            node('span', 'sb-arrow', b).innerHTML = ICON.next;
            return b;
        }
        el.resume = tile('resume','play','Continue');
        MODES.forEach(m => tile(m.id, m.id === 'just' ? 'magic' : 'palette', m.name, m.sub));
        el.gallery = tile('gallery', 'photo', 'My Creations');
        el.saved = node('span', 'sb-count', el.gallery.querySelector('.sb-copy'));
        el.menuUtil = node('div', 'sb-util', mc);
        menuItem(el.menuUtil, 'How to Play', 'help', 'teal').dataset.menu = 'help';
        menuItem(el.menuUtil, 'Settings', 'settings', 'plum').dataset.menu = 'settings';
        menuItem(el.menuUtil, 'Exit Game', 'exit', 'slate').dataset.menu = 'exit';

        el.picker = node('section','sb-screen sb-screen-picker',el.root);
        const pcards = card(el.picker,'What will you build?');
        const library = node('div','sb-library',pcards);
        const scenes = {snowman:'night',gingerbread:'candy',tree:'aurora',house:'sunset',reindeer:'forest',globe:'mountains'};
        el.crafts = Object.entries(SB.Crafts).map(([id,craft]) => {
            const b = button('sb-activity',library);
            b.dataset.type = id;
            const cv = node('canvas','sb-cover',b);
            cv.width=500; cv.height=294;
            SB.Art.cover(cv,id,scenes[id]);
            const label = id === 'house' ? 'Decorate a House' : craft.name;
            node('span','',b,label);
            return {id:'craft:'+id, el:b, speak:label, action:() => SB.Game.start(buildMode,id)};
        });
        el.pickerBack = menuItem(pcards,'Back','back','slate');

        // Settings.
        el.settings = node('section', 'sb-screen', el.root);
        el.settingsCard = card(el.settings, 'Settings');
        el.settingsCard.classList.add('sb-card-settings');
        el.settingsList = node('div', 'sb-settings-list', el.settingsCard);

        // Pause.
        el.pause = node('section', 'sb-screen', el.root);
        const pc = card(el.pause, 'Paused');
        pc.classList.add('sb-card-narrow');
        el.pauseList = node('div', 'sb-list', pc);
        PAUSE_ITEMS.forEach(function (m, i) { menuItem(el.pauseList, m.label, m.icon, m.tone).dataset.pause = String(i); });

        // How to play.
        el.help = node('section', 'sb-screen', el.root);
        const hc = node('div', 'sb-card sb-card-narrow', el.help);
        el.helpTitle = button('sb-help-title', hc);
        el.helpTitle.innerHTML = '<span class="sb-icon-chip">' + ICON.speaker + '</span><span>How to Play</span>';
        el.helpBody = node('div', 'sb-help-body', hc);
        el.helpBack = menuItem(hc, 'Back', 'back', 'slate');

        window.addEventListener('contextmenu', function (e) { if (screen === 'play') e.preventDefault(); });
        document.fonts.ready.then(() => { fit(); updateInsets(); });
        window.addEventListener('resize', function () { fit(); updateInsets(); });
        try {
            window.NarbeVoiceManager.onSettingsChange(refreshSettingsValues);
            window.NarbeScanManager.subscribe(refreshSettingsValues);
        } catch (e) { /* managers missing */ }
    }

    function refreshSettingsValues() {
        if (screen !== 'settings') return;
        renderSettings();
        SB.Input.refresh(false);
    }

    // --- screens ----------------------------------------------------------------------

    function show(name, restoreId = null) {
        screen = name;
        resetArmed = false;
        ['menu', 'settings', 'pause', 'help', 'picker'].forEach(function (k) { el[k].classList.toggle('show', k === name); });
        el.hud.classList.toggle('show', name === 'play');
        el.root.dataset.screen = name;

        if (name === 'menu') {
            el.resume.hidden = !SB.Game.hasDraft();
            el.menu.classList.toggle('with-draft', !el.resume.hidden);
            el.saved.textContent = S().snowmen().length;
        }
        if (name === 'settings') renderSettings();
        if (name === 'help') renderHelp();
        if (name === 'play') SB.Game.renderPlay();

        fit();
        updateInsets();
        SB.Input.refresh(true, restoreId);

        const line = name === 'play' ? SB.Game.arrivalLine() : {
            menu: 'Winter Builder. How do you want to build?',
            picker: (buildMode === 'just' ? 'Just Build.' : 'Custom Build.') + ' What will you build?',
            settings: 'Settings.',
            pause: 'Paused.',
            help: 'How to play. Choose the title to hear the directions.'
        }[name];
        if (line) SB.Input.announce(line);
    }

    function current() { return screen; }

    /** Scale the card to fit the window, so nothing is ever cut off or scrolled. */
    function fit() {
        if (screen === 'menu') return;
        const sec = el[screen];
        const c = sec && sec.querySelector && sec.querySelector('.sb-card');
        if (!c) return;
        c.style.setProperty('--card-scale', '1');
        const w = c.offsetWidth, h = c.offsetHeight;
        if (!w || !h) return;
        const s = Math.min(1, (window.innerWidth - 16) / w, (window.innerHeight - 16) / h);
        c.style.setProperty('--card-scale', s.toFixed(3));
    }

    /** Tell the art how much room the banner and buttons take, so the build fits between them. */
    function updateInsets() {
        if (screen === 'play') {
            SB.Art.setInsets(el.bar.offsetHeight + 10, el.banner.offsetTop + el.banner.offsetHeight + 12);
        } else if (screen === 'menu') {
            SB.Art.setInsets(window.innerHeight * 0.04, 16);
        }
    }

    // --- play: banner and buttons ------------------------------------------------------

    function setBanner(main, sub) {
        el.bannerMain.textContent = main;
        el.bannerSub.textContent = sub || '';
        el.bannerSub.hidden = !sub;
        if (screen === "play") updateInsets();
    }

    /**
     * Put a new set of buttons along the bottom. Each item: id, label, speak,
     * action, and optionally kind (big | choice | wide | pause), tone, icon,
     * thumb ({ step, style } for a picture), onFocus and quiet.
     */
    function setBar(spec) {
        bar = spec;
        barItems = [];
        el.bar.innerHTML = '';
        el.bar.dataset.layout = spec.layout || 'build';
        el.bar.style.setProperty('--n', String(spec.items.length));
        spec.items.forEach(function (it) {
            const b = button('sb-bar-btn sb-' + (it.kind || 'choice'), el.bar);
            b.dataset.id = it.id;
            if (it.selected) {
                b.classList.add('sb-selected');
                b.setAttribute('aria-pressed', 'true');
                node('span', 'sb-tick', b).innerHTML = ICON.check;
            }
            if (it.tone) b.dataset.tone = it.tone;
            if (it.thumb) {
                const cv = node('canvas', 'sb-thumb', b);
                cv.width = 256; cv.height = 160;
                SB.Art.drawThumb(cv, it.thumb.step, it.thumb.style);
            }
            if (it.icon) node('span', 'sb-bar-icon', b).innerHTML = ICON[it.icon] || '';
            const label = node('span', 'sb-bar-label', b, it.label);
            if (it.thumb) {
                // A mouse resting on a choice tries it on, the same as the switch highlight.
                b.addEventListener('mouseenter', function () { SB.Game.preview(it.thumb.step, it.thumb.style); });
                b.addEventListener('mouseleave', function () { SB.Game.preview(null); });
            }
            barItems.push(Object.assign({}, it, { el: b, labelEl: label }));
        });
        if (screen === 'play') updateInsets();
    }

    function setBarLabel(id, text) {
        const it = barItems.find(function (i) { return i.id === id; });
        if (it) it.labelEl.textContent = text;
    }

    function bump(id) {
        const it = barItems.find(function (i) { return i.id === id; });
        if (!it) return;
        it.el.classList.remove('bump');
        void it.el.offsetWidth;
        it.el.classList.add('bump');
    }

    function playScannables() {
        return barItems.map(function (it) {
            return { id: 'play:' + it.id, el: it.el, speak: it.speak, quiet: it.quiet, onFocus: it.onFocus, action: it.action };
        });
    }

    /** Nothing is highlighted (the park step): stop trying anything on. */
    function onBlur() { if (screen === 'play' && SB.Game) SB.Game.preview(null); }

    // --- main menu --------------------------------------------------------------------

    function menuScannables() {
        const list = MODES.map(function (m) {
            return {
                id: 'menu:' + m.id,
                el: el.tiles.querySelector('[data-mode="' + m.id + '"]'),
                speak: m.speak,
                action: function () { buildMode = m.id; show('picker'); }
            };
        });
        if (!el.resume.hidden) list.unshift({id:'menu:resume', el:el.resume, speak:'Continue your winter creation.', action:SB.Game.resume});
        return list.concat([
            { id: 'menu:gallery', el: el.gallery, speak: function () { return 'My Creations. ' + savedLabel() + '.'; }, action: function () { SB.Game.openGallery(); } },
            { id: 'menu:help', el: el.menuUtil.querySelector('[data-menu="help"]'), speak: 'How to Play', action: function () { show('help'); } },
            { id: 'menu:settings', el: el.menuUtil.querySelector('[data-menu="settings"]'), speak: 'Settings', action: function () { settingsFrom = 'menu'; show('settings'); } },
            { id: 'menu:exit', el: el.menuUtil.querySelector('[data-menu="exit"]'), speak: 'Exit Game', action: function () { SB.Game.exit(); } }
        ]);
    }

    // --- pause ------------------------------------------------------------------------

    const PAUSE_ITEMS = [
        { label: 'Continue', icon: 'play', tone: 'green' },
        { label: 'Restart', icon: 'restart', tone: 'blue', speak: 'Restart this build.' },
        { label: 'Settings', icon: 'settings', tone: 'plum' },
        { label: 'I Need Help', icon: 'hand', tone: 'help', quiet: true, speak: 'I need help. Choose this to call a helper.' },
        { label: 'Main Menu', icon: 'home', tone: 'teal' },
        { label: 'Exit Game', icon: 'exit', tone: 'slate' }
    ];

    /** I Need Help, as in the other NARBE games: said on the speaker chosen in Hub Settings
     *  (Speaker Mode), otherwise in the hub voice, even with Text to Speech off. The game stays paused. */
    function callForHelp() {
        const message = 'I need help, please! I need help, please!';
        const fallback = function () { try { return window.NarbeVoiceManager.speak(message, { force: true }); } catch (e) { return null; } };
        const ticket = window.NarbeCommunicationSpeech ? window.NarbeCommunicationSpeech.help(fallback, message) : fallback();
        window.NarbeChoiceScanAdapter.holdForSpeech(ticket, message);
    }

    function pauseScannables() {
        const at = i => el.pauseList.querySelector('[data-pause="' + i + '"]');
        const actions = [
            function () { show('play'); },
            function () { SB.Game.restart(); },
            function () { settingsFrom = 'pause'; show('settings'); },
            callForHelp,
            function () { SB.Game.toMenu(); },
            function () { SB.Game.exit(); }
        ];
        return PAUSE_ITEMS.map(function (m, i) {
            return { id: 'pause:' + i, el: at(i), speak: m.speak || m.label, quiet: m.quiet, action: actions[i] };
        });
    }

    // --- how to play ------------------------------------------------------------------

    /** Printed AND read aloud from these same lines, so the two never drift. */
    function helpLines() {
        let auto = false;
        try { auto = !!window.NarbeScanManager.getSettings().autoScan; } catch (e) { /* no scan manager */ }
        return [
            '*Just Build* adds a surprise piece each time you choose Build. First, pick a project, like a snow globe or a house.',
            '*Custom Build* lets you choose each piece and a buddy. Preview a style by highlighting it. Choose *More* for the next page or *Undo* to go back a step.',
            auto ? 'The highlight moves by itself. *Enter* chooses. If parked, press Enter to start scanning.'
                 : '*Tap Space* to move the highlight. Hold Space to go backward. *Enter* chooses. You can also tap any button.',
            '*Pause* opens the menu while you build. *Continue* brings you back to your unfinished creation. Starting another build replaces it when you add the first piece.',
            '*My Creations* keeps your last 100 creations. Choose *Edit* to change a piece or *Replay* for another celebration.'
        ];
    }

    function renderHelp() {
        el.helpBody.innerHTML = helpLines().map(function (line) {
            return '<p>' + line.replace(/\*([^*]+)\*/g, '<b>$1</b>') + '</p>';
        }).join('');
    }

    /** Read the directions, holding the scanner still; any press stops it. */
    function readAloud() {
        const text = helpLines().map(l => l.replace(/\*/g, '')).join(' ');
        const ticket = SB.Voice.speak(text);
        if (!ticket) return;
        let released = false;
        const release = function () {
            if (released) return;
            released = true;
            clearTimeout(timer);
            document.removeEventListener('keydown', onPress, true);
            document.removeEventListener('pointerdown', onPress, true);
            SB.Input.setEnabled(true);
        };
        const onPress = function () { SB.Voice.cancel(); release(); };
        SB.Input.setEnabled(false);
        const timer = setTimeout(release, Math.ceil(text.length / 13 * 1000) + 800);
        Promise.resolve(ticket.finished).then(function (r) { if (r && r.reason !== 'timeout') release(); });
        document.addEventListener('keydown', onPress, true);
        document.addEventListener('pointerdown', onPress, true);
    }

    function helpScannables() {
        return [
            { id: 'help:read', el: el.helpTitle, speak: 'How to Play', action: readAloud },
            { id: 'help:back', el: el.helpBack, speak: 'Back', action: function () { SB.Voice.cancel(); show('menu','menu:help'); } }
        ];
    }

    // --- settings ---------------------------------------------------------------------

    function vm() { return window.NarbeVoiceManager; }
    function sm() { return window.NarbeScanManager; }
    function ttsOn() { try { return !!vm().getSettings().ttsEnabled; } catch (e) { return false; } }
    function voiceName() { try { return vm().getVoiceDisplayName(vm().getCurrentVoice()); } catch (e) { return 'Default'; } }
    function autoOn() { try { return !!sm().getSettings().autoScan; } catch (e) { return false; } }
    function speedLabel() { try { return (sm().getScanInterval() / 1000) + ' s'; } catch (e) { return '2 s'; } }
    function savedLabel() {
        const n = S().snowmen().length;
        return n === 0 ? 'No creations saved' : n === 1 ? '1 creation saved' : n + ' creations saved';
    }

    let settingsCache = [];

    /**
     * Hub canonical order: Text to Speech, Voice, the game's own options,
     * Auto Scan, Scan Speed, Sound Effects, Reset Progress, Back. `after` is
     * what is said once an option is chosen.
     */
    function settingsItems() {
        const s = S();
        return [
            {
                id: 'tts', label: 'Text to Speech', value: () => onOff(ttsOn()),
                action: () => { try { vm().toggleTTS(); } catch (e) { /* none */ } },
                after: () => ttsOn() ? 'Text to speech on. Everything is read aloud.' : ''
            },
            {
                id: 'voice', label: 'Voice', value: voiceName,
                action: () => { try { vm().cycleVoice(); } catch (e) { /* none */ } },
                after: () => 'Voice, ' + voiceName() + '. This is the voice you will hear.'
            },
            {
                id: 'music', label: 'Music', value: () => onOff(s.get('music')),
                action: () => { s.toggle('music'); SB.Sound.musicSetting(); },
                after: () => s.get('music') ? 'Music on. Soft winter music plays while you build.' : 'Music off.'
            },
            {
                id: 'motion', label: 'Animation', value: () => onOff(SB.Art.moving()),
                action: () => { s.set('motion', !SB.Art.moving()); SB.Art.applyMotion(); },
                after: () => 'Animation ' + onOff(SB.Art.moving())
            },
            {
                id: 'auto', label: 'Auto Scan', value: () => autoOn() ? 'On — One Switch' : 'Off — Two Switches',
                action: () => { try { sm().toggleAutoScan(); } catch (e) { /* none */ } },
                after: () => autoOn()
                    ? 'Auto scan on. One switch. The highlight moves by itself and Enter chooses.'
                    : 'Auto scan off. Two switches. Space moves the highlight and Enter chooses.'
            },
            {
                id: 'speed', label: 'Scan Speed', value: speedLabel,
                action: () => { try { sm().cycleScanSpeed(); } catch (e) { /* none */ } },
                after: () => 'Scan speed, ' + speedLabel() + '.'
            },
            {
                id: 'sound', label: 'Sound Effects', value: () => onOff(s.get('sound')),
                action: () => { s.toggle('sound'); SB.Sound.sample(); },
                after: () => s.get('sound') ? 'Sound effects on.' : 'Sound effects off.'
            },
            {
                // Two steps: the first choice only arms it; moving away disarms it.
                id: 'reset', label: 'Reset Progress', value: () => resetArmed ? 'Are you sure? Choose again' : savedLabel(),
                action: () => {
                    if (!resetArmed) { resetArmed = true; return; }
                    resetArmed = false;
                    s.resetProgress();
                    SB.Game.toMenu();
                    SB.Input.announce("Progress reset. Main menu.");
                },
                after: () => resetArmed
                    ? 'Reset progress. Are you sure? Choose it again to delete all your saved creations and your unfinished build. Move on to keep them.'
                    : 'Progress reset. Your saved creations are deleted.'
            },
            {
                id: 'back', label: '← Back', value: () => '', nav: true,
                action: () => show(settingsFrom, settingsFrom === 'pause' ? 'pause:2' : 'menu:settings')
            }
        ];
    }

    function renderSettings() {
        settingsCache = settingsItems();
        el.settingsList.innerHTML = '';
        settingsCache.forEach(function (item) {
            const b = button('sb-row' + (item.nav ? ' sb-row-nav' : ''), el.settingsList);
            b.dataset.setting = item.id;
            if (item.id === 'reset' && resetArmed) b.classList.add('sb-armed');
            node('span', 'sb-row-label', b, item.label);
            node('span', 'sb-row-value', b, item.value());
        });
        fit();
    }

    function disarmReset() {
        if (!resetArmed) return;
        resetArmed = false;
        const row = el.settingsList.querySelector('[data-setting="reset"]');
        if (row) {
            row.classList.remove('sb-armed');
            row.querySelector('.sb-row-value').textContent = savedLabel();
        }
    }

    function settingsScannables() {
        return settingsCache.map(function (item) {
            return {
                id: 'set:' + item.id,
                el: el.settingsList.querySelector('[data-setting="' + item.id + '"]'),
                speak: function () { const v = item.value(); return v ? item.label + ', ' + v : 'Back'; },
                onFocus: item.id === 'reset' ? null : disarmReset,
                action: function () {
                    item.action();
                    if (item.nav || screen !== 'settings') return;
                    // Redraw and stay on the same row, then say what it means now.
                    renderSettings();
                    SB.Input.refresh(false);
                    const line = item.after && item.after();
                    if (line) SB.Input.announce(line);
                }
            };
        });
    }

    // --- the scan list for each screen --------------------------------------------------

    function scannables() {
        switch (screen) {
            case 'menu': return menuScannables();
            case 'picker': return el.crafts.concat({
                id:'craft:back', el:el.pickerBack, speak:'Back',
                action:() => show('menu','menu:' + buildMode)
            });
            case 'settings': return settingsScannables();
            case 'pause': return pauseScannables();
            case 'help': return helpScannables();
            case 'play': return playScannables();
            default: return [];
        }
    }

    let scanHost = null;
    /** Where the shared "Parked" badge lives, outside the choices. */
    function scanContext() {
        if (!scanHost) scanHost = node('div', 'sb-scan-status');
        const parent = screen === 'play' ? el.hud : el[screen] && el[screen].querySelector('.sb-card');
        if (parent && scanHost.parentElement !== parent) parent.prepend(scanHost);
        return { key: screen + (screen === 'play' ? ':' + bar.key : ''), host: scanHost };
    }

    return {
        build: build,
        show: show,
        current: current,
        scannables: scannables,
        scanContext: scanContext,
        setBanner: setBanner,
        setBar: setBar,
        setBarLabel: setBarLabel,
        bump: bump,
        onBlur: onBlur,
        stageEl: function () { return el.stage; }
    };
})();
