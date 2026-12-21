/**
 * Winter Builder - boot, game flow and the way back to the hub.
 *
 *   Just Build    one Build button. Each press adds the next piece in a
 *                 surprise style. A surprise buddy joins in.
 *   Custom Build  the player picks every style and a buddy, with live
 *                 previews, short pages of choices and an Undo button.
 *                 Snowballs and the face go on with a single Add press.
 *
 * Every finished creation gets a celebration and a visiting animal, and is
 * saved to My Creations, where the player can look through them and change any
 * piece. There is no score, no timer and nothing to lose. While building,
 * Pause is always the last choice.
 *
 * All of these use the play screen (the scene, a banner and a bar of buttons);
 * `view` says which one is up: build, gallery (My Creations) or edit.
 */

window.SB = window.SB || {};

SB.Game = (function () {
    'use strict';

    /** Only the snowman has fixed pieces. A different craft's face can be a style choice. */
    const SNOWBALL_STEPS = {
        bottom: { label: 'Bottom Snowball', speak: 'Add the bottom snowball.', line: 'Bottom snowball. Nice and big.' },
        middle: { label: 'Middle Snowball', speak: 'Add the middle snowball.', line: 'Middle snowball.' },
        head: { label: 'Head', speak: 'Add the head.', line: 'The head.' },
        face: { label: 'Face', speak: 'Add a face.', line: 'A face.' }
    };

    const PAGE_SIZE = 4;

    let view = 'build';          // build | gallery | edit
    let mode = 'just';
    let type = 'snowman';
    let craft;
    let steps = [];
    let allSteps = [];
    let editSteps = [];
    let labels = {};
    let stepIndex = 0;
    let phase = 'build';         // build | finish
    const lastPicks = {};       // surprise styles are remembered separately for each craft
    let page = 0;                // current page of styles or editable pieces
    let finishTimer = null;

    let gallery = [];            // My Creations, oldest first
    let galleryAt = 0;           // the one on screen
    let editStep = null;         // in edit: the piece being changed, or null for "what to change"

    const A = () => SB.Art;

    function knownType(id) {
        return typeof id === 'string' && Object.prototype.hasOwnProperty.call(SB.Crafts, id);
    }

    /** Pure so checking for a saved draft never switches the art behind another screen. */
    function stepsFor(id, style) {
        const parts = SB.Crafts[id].steps.map(s => s.id);
        if (style === 'custom') return ['scene', ...parts, 'buddy'];
        // The snowman's surprise expression is placed with its face. The buddy
        // arrives automatically with the final piece in every Just Build.
        return ['scene', ...parts.filter(k => id !== 'snowman' || k !== 'expression')];
    }

    function useType(id) {
        type = knownType(id) ? id : 'snowman'; // older snowman saves have no type
        A().use(type);
        craft = SB.Crafts[type];
        labels = { scene: 'Scene', buddy: 'Buddy' };
        for (const part of craft.steps) labels[part.id] = part.name;
        allSteps = stepsFor(type, 'custom');
        editSteps = allSteps.filter(k => !fixedPiece(k));
        steps = mode === 'custom' ? allSteps : stepsFor(type, 'just');
    }

    function fixedPiece(step) {
        return type === 'snowman' ? SNOWBALL_STEPS[step] : undefined;
    }

    function pieceName(step) {
        return (fixedPiece(step)?.label || labels[step]).toLowerCase();
    }

    function prompt(step) {
        if (fixedPiece(step)) return fixedPiece(step).speak;
        if (step === 'scene') return 'Pick a scene.';
        if (step === 'buddy') return 'Pick a buddy.';
        return 'Pick the ' + pieceName(step) + '.';
    }

    function pickStyle(step) {
        const key = type + ':' + step;
        const options = A().OPTIONS[step];
        const list = options.length > 1 ? options.filter(o => o.id !== lastPicks[key]) : options;
        const o = list[Math.floor(Math.random() * list.length)];
        lastPicks[key] = o.id;
        return o.id;
    }

    function line(step, style) {
        const o = A().option(step, style);
        return o ? o.line || o.name + '.' : '';
    }

    // --- the play screen ----------------------------------------------------------------

    function pauseItem() {
        return { id: 'pause', kind: 'pause', icon: 'pause', tone: 'slate', label: 'Pause', speak: 'Pause', onFocus: function () { preview(null); }, action: pause };
    }

    function undoItem() {
        return { id: 'undo', kind: 'pause', icon: 'back', tone: 'blue', label: 'Undo', speak: 'Undo the last step', onFocus: () => preview(null), action: undo };
    }

    function editItem() {
        return { id: 'edit', kind: 'wide', icon: 'pencil', tone: 'plum', label: 'Edit', speak: () => 'Edit this ' + craft.name, action: openEditor };
    }

    function pageLabel(list) {
        return list && list.length > PAGE_SIZE ? ' · Page ' + (page + 1) + ' of ' + Math.ceil(list.length / PAGE_SIZE) : '';
    }

    /** Every page is a fresh choice context. More wraps around to the first page. */
    function choicePage(key, list, makeItem, controls) {
        const start = page * PAGE_SIZE;
        const items = list.slice(start, start + PAGE_SIZE).map(makeItem);
        const pages = Math.ceil(list.length / PAGE_SIZE);
        if (pages > 1) {
            const next = (page + 1) % pages;
            items.push({
                id: 'more', kind: 'pause', icon: 'next', tone: 'teal', label: 'More',
                speak: 'More. Go to page ' + (next + 1) + ' of ' + pages, onFocus: () => preview(null),
                action: function () {
                    preview(null);
                    page = next;
                    if (view === 'build' && stepIndex > 0) saveDraft();
                    renderPlay();
                    SB.Input.refresh(true);
                    SB.Input.announce('Page ' + (page + 1) + ' of ' + pages + '.');
                }
            });
        }
        SB.UI.setBar({ key: key + ':' + page, layout: 'choices', items: items.concat(controls) });
    }

    /** The editor and Custom Build use the same style previews and pages. */
    function stylePage(step, controls, current) {
        const editing = view === 'edit';
        choicePage((editing ? 'edit:' : 'choose:') + step, A().OPTIONS[step], function (o) {
            const selected = o.id === current;
            return {
                id: step + ':' + o.id, kind: 'choice', thumb: { step: step, style: o.id }, label: o.name,
                selected, speak: selected ? o.name + '. The one it has now.' : o.name, quiet: true,
                onFocus: () => preview(step, o.id),
                action: () => editing ? change(step, o.id) : choose(step, o.id)
            };
        }, controls);
    }

    function updateBanner() {
        const step = steps[stepIndex];
        const sub = (stepIndex ? '' : craft.name + ' · ') + 'Step ' + (stepIndex + 1) + ' of ' + steps.length;
        if (mode === 'just') SB.UI.setBanner(stepIndex === 0 ? 'Press Build to start!' : 'Next: the ' + pieceName(step), sub);
        else SB.UI.setBanner(prompt(step).replace(/\.$/, ''), sub + pageLabel(A().OPTIONS[step]));
    }

    function finishedLabel() {
        return 'Creation number ' + SB.Settings.get('built') +
            (SB.Settings.isTemporary() ? '. Only here until you close the game' : ', saved in My Creations');
    }

    /** Put up the buttons for where the build is now. */
    function renderPlay() {
        if (view === 'gallery') { renderGallery(); return; }
        if (view === 'edit') { renderEdit(); return; }
        const step = steps[stepIndex];
        if (phase === 'finish') {
            SB.UI.setBar({
                key: 'finish', layout: 'finish', items: [
                    { id: 'again', kind: 'wide', icon: 'snowflake', tone: 'green', label: 'Build Another', speak: 'Build another ' + craft.name, action: restart },
                    editItem(),
                    { id: 'menu', kind: 'wide', icon: 'home', tone: 'teal', label: 'Main Menu', speak: 'Main Menu', action: toMenu },
                    pauseItem()
                ]
            });
            SB.UI.setBanner('Your ' + craft.name + ' is done!', finishedLabel());
            return;
        }
        if (mode === 'just') {
            SB.UI.setBar({
                key: 'just', layout: 'build', items: [
                    { id: 'build', kind: 'big', icon: 'snowflake', tone: 'build', label: 'Build', speak: 'Build', quiet: true, action: build },
                    pauseItem()
                ]
            });
        } else if (fixedPiece(step)) {
            SB.UI.setBar({
                key: 'add', layout: 'build', items: [
                    {
                        id: 'add', kind: 'big', icon: 'plus', tone: 'build', label: 'Add ' + fixedPiece(step).label, quiet: true, action: add,
                        speak: () => fixedPiece(steps[stepIndex])?.speak || 'Add'
                    },
                    undoItem(),
                    pauseItem()
                ]
            });
        } else {
            stylePage(step, stepIndex ? [undoItem(), pauseItem()] : [pauseItem()]);
        }
        updateBanner();
    }

    /** What is said on arriving at the play screen (from the menu, or back from Pause). */
    function arrivalLine() {
        if (view === 'gallery') return galleryLine(true);
        if (view === 'edit') return editLine();
        if (phase === 'finish') return 'Your ' + craft.name + ' is done. Build another, edit it, or go to the main menu.';
        const step = steps[stepIndex];
        if (mode === 'just') return stepIndex === 0 ? 'Just Build. Press Build to start your ' + craft.name + '.' : 'Keep building your ' + craft.name + '. Next, the ' + pieceName(step) + '.';
        return (stepIndex === 0 ? 'Custom Build. ' : '') + craft.name + '. ' + prompt(step);
    }

    // --- building -----------------------------------------------------------------------

    /** Save only committed pieces. A preview can never become part of the draft. */
    function saveDraft() {
        SB.Settings.set('draft', stepIndex ? { type, mode, stepIndex, page, styles: A().styles() } : null);
    }

    function hasDraft() {
        const d = SB.Settings.get('draft');
        const id = d?.type ?? 'snowman';
        return !!(d && knownType(id) && (d.mode === 'custom' || d.mode === 'just') &&
            Number.isInteger(d.stepIndex) && d.stepIndex > 0 && d.stepIndex < stepsFor(id, d.mode).length &&
            d.styles && typeof d.styles === 'object');
    }

    /** Recreate the completed steps, including the expression added with Just Build's face. */
    function restorePieces(styles) {
        const pieces = steps.slice(0, stepIndex);
        if (type === 'snowman' && mode === 'just' && pieces.includes('face')) pieces.push('expression');
        A().showcase(toState(styles, pieces));
    }

    function resume() {
        if (!hasDraft()) return;
        const draft = SB.Settings.get('draft');
        enterBuild(draft.mode, draft.type);
        stepIndex = draft.stepIndex;
        const list = A().OPTIONS[steps[stepIndex]];
        if (mode === 'custom' && list && Number.isInteger(draft.page) &&
            draft.page >= 0 && draft.page * PAGE_SIZE < list.length) page = draft.page;
        restorePieces(draft.styles);
        SB.UI.show('play');
    }

    function undo() {
        if (view !== 'build' || mode !== 'custom' || phase !== 'build' || !stepIndex) return;
        const styles = A().styles();
        const step = steps[--stepIndex];
        // Return to the page the player picked from, without previewing the removed piece.
        page = stylePageIndex(step, styles[step]);
        restorePieces(styles);
        saveDraft();
        renderPlay();
        SB.Input.refresh(true);
        SB.Input.announce('Undone. ' + arrivalLine());
    }

    function stylePageIndex(step, style) {
        const index = (A().OPTIONS[step] || []).findIndex(o => o.id === style);
        return Math.floor(Math.max(0, index) / PAGE_SIZE);
    }

    /** Just Build: each press adds the next piece in a surprise style. */
    function build() {
        if (SB.UI.current() !== 'play' || mode !== 'just' || phase !== 'build') return;
        const step = steps[stepIndex];
        let said;
        if (type === 'snowman' && step === 'face') {
            const ex = pickStyle('expression');
            A().place('face', true);
            A().place('expression', ex);
            said = line('expression', ex);
        } else if (!fixedPiece(step)) {
            const style = pickStyle(step);
            A().place(step, style);
            said = line(step, style);
        } else {
            A().place(step, true);
            said = fixedPiece(step).line;
        }
        SB.Sound.piece(step, stepIndex);
        SB.UI.bump('build');
        stepIndex++;
        if (stepIndex >= steps.length) {
            const buddy = pickStyle('buddy');
            A().place('buddy', buddy);
            finish(said + ' ' + line('buddy', buddy));
            return;
        }
        saveDraft();
        updateBanner();
        SB.Input.announce(said);
    }

    /** Custom Build: add a snowball or the face. */
    function add() {
        if (SB.UI.current() !== 'play' || mode !== 'custom' || phase !== 'build') return;
        const step = steps[stepIndex];
        const part = fixedPiece(step);
        if (!part) return;
        A().place(step, true);
        SB.Sound.piece(step, stepIndex);
        SB.UI.bump('add');
        stepIndex++;
        saveDraft();
        const next = steps[stepIndex];
        if (fixedPiece(next)) {
            // Same button, next piece: the highlight stays on Add.
            SB.UI.setBarLabel('add', 'Add ' + fixedPiece(next).label);
            updateBanner();
            SB.Input.announce(part.line);
        } else {
            renderPlay();
            SB.Input.refresh(true);
            SB.Input.announce(part.line + ' ' + prompt(next));
        }
    }

    /** Custom Build: keep the chosen style. */
    function choose(step, style) {
        if (SB.UI.current() !== 'play' || phase !== 'build' || steps[stepIndex] !== step) return;
        preview(null);
        A().place(step, style);
        SB.Sound.piece(step, stepIndex);
        stepIndex++;
        page = 0;
        const said = line(step, style);
        if (stepIndex >= steps.length) { finish(said); return; }
        saveDraft();
        const next = steps[stepIndex];
        renderPlay();
        SB.Input.refresh(true);
        SB.Input.announce(said + ' ' + prompt(next));
    }

    function finish(said) {
        phase = 'finish';
        SB.Settings.addSnowman({ ...A().styles(), type });
        gallery = SB.Settings.snowmen();
        galleryAt = gallery.length - 1;
        celebrate();
        renderPlay();
        SB.Input.refresh(true);
        SB.Input.announce(said + ' Your ' + craft.name + ' is done! ' + finishedLabel() + '.');
    }

    function celebrate() {
        A().celebrate(toState(shown()).buddy.style);
        clearTimeout(finishTimer);
        finishTimer = setTimeout(function () { SB.Sound.finish(); }, 160);
    }

    /** Highlighting a choice tries it on the creation. */
    function preview(step, style) {
        if (!step) { A().setPreview(null); return; }
        if (SB.UI.current() !== 'play') return;
        const choosing = view === 'edit' ? editStep : (view === 'build' && phase === 'build' ? steps[stepIndex] : null);
        if (choosing !== step) return;
        A().setPreview(step, style);
    }

    // --- My Creations -------------------------------------------------------------------

    /** Missing styles, including new pieces on older snowmen, use their first option. */
    function toState(s, pieces = allSteps) {
        const st = {};
        pieces.forEach(function (k) {
            if (fixedPiece(k)) { st[k] = { style: true }; return; }
            st[k] = { style: A().option(k, s[k]) ? s[k] : A().OPTIONS[k][0].id };
        });
        return st;
    }

    /** Read back the current picture in the order it was built. */
    function describe(s) {
        const styles = toState(s);
        const parts = editSteps.map(k => line(k, styles[k].style).replace(/\.$/, ''));
        return craft.name + ' number ' + s.n + '. ' + parts.join(', ') + '.';
    }

    function shown() { return gallery[galleryAt]; }

    function showCreation() {
        useType(shown().type);
        A().showcase(toState(shown()), true);
    }

    /** Open My Creations at the newest creation. */
    function openGallery() {
        view = 'gallery';
        editStep = null;
        page = 0;
        gallery = SB.Settings.snowmen();
        galleryAt = Math.max(0, gallery.length - 1);
        if (shown()) showCreation();
        else A().clear();
        SB.UI.show('play');
    }

    function galleryLine(arriving) {
        if (!gallery.length) return 'My Creations. No creations yet. Everything you finish is saved here. Go to the main menu to build one.';
        return (arriving ? 'My Creations. ' : '') + describe(shown()) +
            (arriving && gallery.length > 1 ? ' You have ' + gallery.length + ' creations. Choose Next to see another.' : '');
    }

    function renderGallery() {
        const n = gallery.length;
        if (!n) {
            SB.UI.setBar({
                key: 'gallery:empty', layout: 'gallery', items: [
                    { id: 'menu', kind: 'wide', icon: 'home', tone: 'teal', label: 'Main Menu', speak: 'Main Menu', action: toMenu }
                ]
            });
            SB.UI.setBanner('No creations yet', 'Everything you finish is saved here');
            return;
        }
        const items = [];
        if (n > 1) {
            items.push(
                { id: 'next', kind: 'wide', icon: 'next', tone: 'blue', label: 'Next', speak: 'Next', action: function () { flip(1); } },
                { id: 'prev', kind: 'wide', icon: 'back', tone: 'blue', label: 'Previous', speak: 'Previous', action: function () { flip(-1); } }
            );
        }
        items.push(
            editItem(),
            { id: 'replay', kind: 'wide', icon: 'replay', tone: 'green', label: 'Replay', speak: 'Replay the celebration', action: replay },
            { id: 'menu', kind: 'wide', icon: 'home', tone: 'teal', label: 'Main Menu', speak: 'Main Menu', action: toMenu }
        );
        SB.UI.setBar({ key: 'gallery', layout: 'gallery', items: items });
        galleryBanner();
    }

    function galleryBanner() {
        SB.UI.setBanner(craft.name + ' number ' + shown().n, (galleryAt + 1) + ' of ' + gallery.length + ' in My Creations');
    }

    function replay() {
        if (view !== 'gallery' || !shown()) return;
        celebrate();
        SB.Input.announce('Hooray for your ' + craft.name + '! ' + line('buddy', toState(shown()).buddy.style));
    }

    /** Next or Previous: the highlight stays put, so the player can keep pressing. */
    function flip(d) {
        if (view !== 'gallery' || gallery.length < 2) return;
        clearTimeout(finishTimer);
        galleryAt = (galleryAt + d + gallery.length) % gallery.length;
        showCreation();
        galleryBanner();
        SB.Input.announce(describe(shown()));
    }

    // --- editing a saved creation ---------------------------------------------------------

    function openEditor() {
        if (!shown()) return;
        clearTimeout(finishTimer);
        A().showcase(toState(shown()));
        view = 'edit';
        editStep = null;
        page = 0;
        renderPlay();
        SB.Input.refresh(true);
        SB.Input.announce(editLine());
    }

    function editLine() {
        if (editStep) return prompt(editStep) + ' Now it is ' + A().option(editStep, toState(shown())[editStep].style).name + '.';
        return 'Edit ' + craft.name + ' number ' + shown().n + '. What do you want to change?';
    }

    function renderEdit() {
        const s = toState(shown());
        const sub = craft.name + ' number ' + shown().n;
        if (!editStep) {
            // What to change: a picture of each piece as it is now, then Done.
            choicePage('edit', editSteps, function (k) {
                const name = A().option(k, s[k].style).name;
                return {
                    id: 'piece:' + k, kind: 'choice', thumb: { step: k, style: s[k].style }, label: labels[k],
                    speak: labels[k] + '. ' + name, action: function () { pickPiece(k); }
                };
            }, [
                { id: 'done', kind: 'pause', icon: 'check', tone: 'green', label: 'Done', speak: 'Done. Back to My Creations.', action: closeEditor }
            ]);
            SB.UI.setBanner('What do you want to change?', sub + pageLabel(editSteps));
            return;
        }
        // The styles for one piece. Highlighting one tries it on; Back keeps the piece as it was.
        const step = editStep;
        stylePage(step, [
            { id: 'back', kind: 'pause', icon: 'back', tone: 'slate', label: 'Back', speak: 'Back. Keep it as it is.', onFocus: () => preview(null), action: () => backToPieces() }
        ], s[step].style);
        SB.UI.setBanner(prompt(step).replace(/\.$/, ''), sub + pageLabel(A().OPTIONS[step]));
    }

    function pickPiece(k) {
        if (view !== 'edit') return;
        editStep = k;
        page = stylePageIndex(k, shown()[k]);
        renderPlay();
        SB.Input.refresh(true);
        SB.Input.announce(editLine());
    }

    function change(step, style) {
        if (view !== 'edit' || editStep !== step) return;
        preview(null);
        A().place(step, style);
        SB.Sound.piece(step, allSteps.indexOf(step));
        shown()[step] = style;
        SB.Settings.updateSnowman(shown().n, step, style);
        const status = SB.Settings.isTemporary() ? ' Changed for this session.' : ' Saved.';
        backToPieces(line(step, style) + status + ' Change something else, or choose Done.');
    }

    function backToPieces(message) {
        if (view !== 'edit') return;
        preview(null);
        const previous = editStep;
        page = Math.floor(editSteps.indexOf(previous) / PAGE_SIZE);
        editStep = null;
        renderPlay();
        SB.Input.refresh(true, 'play:piece:' + previous);
        if (message) SB.Input.announce(message);
    }

    function closeEditor() {
        if (view !== 'edit') return;
        view = 'gallery';
        editStep = null;
        page = 0;
        renderPlay();
        SB.Input.refresh(true, 'play:edit');
        SB.Input.announce(describe(shown()));
    }

    // --- flow ---------------------------------------------------------------------------

    function enterBuild(m, id) {
        clearTimeout(finishTimer);
        view = 'build';
        editStep = null;
        page = 0;
        mode = m === 'custom' ? 'custom' : 'just';
        useType(id);
        SB.Settings.set('lastMode', mode);
        stepIndex = 0;
        phase = 'build';
    }

    function start(m, id) {
        // Leave the previous draft intact until the first new piece goes on.
        enterBuild(m, id);
        A().clear();
        SB.UI.show('play');
    }

    function restart() { start(mode, type); }

    /** Pause is for building. My Creations and editing have their own way out (Main Menu, Done). */
    function pause() {
        if (SB.UI.current() !== 'play' || view !== 'build') return;
        preview(null);
        SB.UI.show('pause');
    }

    function toMenu() {
        clearTimeout(finishTimer);
        view = 'build';
        editStep = null;
        phase = 'build';
        page = 0;
        A().hero();
        SB.UI.show('menu');
    }

    function exit() {
        clearTimeout(finishTimer);
        SB.Voice.speak('Goodbye.');
        try {
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ action: 'focusBackButton' }, '*');
            } else {
                window.location.href = '/bennyshub/index.html';
            }
        } catch (e) {
            console.warn('[SB] Could not message the hub:', e);
        }
    }

    async function boot() {
        await Promise.all([window.NarbeScanManager?.ready, window.NarbeVoiceManager?.ready]);
        SB.UI.build();
        SB.Art.init(SB.UI.stageEl());
        A().hero();
        SB.Sound.init();
        SB.Input.init();
        SB.Input.setProvider(SB.UI.scannables);
        SB.UI.show('menu');

        // Browsers only allow sound after a press or tap; the music starts then.
        const unlock = function () { SB.Sound.unlock(); };
        document.addEventListener('keydown', unlock, true);
        document.addEventListener('pointerdown', unlock, true);

        // Voices load asynchronously, so the first greeting may have had no
        // voice to speak with. Say it again once they are ready.
        try {
            if (!window.NarbeVoiceManager.areVoicesLoaded()) window.NarbeVoiceManager.waitForVoices().then(function (loaded) {
                if (loaded && SB.UI.current() === 'menu' && !(SB.Input.state() || {}).id) {
                    SB.Input.announce('Winter Builder. How do you want to build?');
                }
            });
        } catch (e) { /* no voice manager */ }
    }

    return {
        boot: boot,
        start: start,
        hasDraft: hasDraft,
        resume: resume,
        openGallery: openGallery,
        restart: restart,
        pause: pause,
        toMenu: toMenu,
        exit: exit,
        renderPlay: renderPlay,
        arrivalLine: arrivalLine,
        preview: preview,
        /** Where the build is (for testing). */
        state: function () { return { view, mode, type, step: steps[stepIndex] || null, stepIndex, phase, galleryAt, editStep, page }; }
    };
})();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', SB.Game.boot);
} else {
    SB.Game.boot();
}
