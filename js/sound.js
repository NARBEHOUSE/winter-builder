/**
 * Winter Builder - sound effects, winter music and speech.
 *
 * NO WEB AUDIO. An AudioContext can take down the renderer in the hub's
 * Electron desktop build (hub-reference/ACCESSIBILITY.md section 5), so every
 * sound, the music included, is synthesised here sample by sample into a small
 * WAV file in memory. The Hub pools the short effects with SafeAudio.
 * Music uses a single looping HTML audio element scoped to this game.
 *
 * The original score uses low, overlapping chords and a soft solo line.
 * Rendering happens in small slices after boot, so nothing blocks the menu.
 */

window.SB = window.SB || {};

SB.Sound = (function () {
    'use strict';

    const SR = 24000;
    const TAU = Math.PI * 2;
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = a => a[Math.floor(Math.random() * a.length)];

    const SFX_LEVEL = 0.52;
    const MUSIC_LEVEL = 0.14;

    const ready = {};          // family -> list of SafeAudio names that have loaded

    // --- the synthesiser (from the demo) ------------------------------------------

    function buffer(seconds) { return new Float32Array(Math.ceil(seconds * SR)); }

    function envAt(t, attack, peak, decay) {
        if (t < 0) return 0;
        if (t < attack) return 0.0001 * Math.pow(peak / 0.0001, t / attack);
        const u = t - attack;
        if (u > decay) return 0;
        return peak * Math.pow(0.0001 / peak, u / decay);
    }

    function sweep(t, f0, f1, T) {
        if (f0 === f1) return f0;
        const u = Math.min(1, Math.max(0, t / T));
        return f0 * Math.pow(f1 / f0, u);
    }

    function tone(out, t0, f0, f1, dur, peak, attack) {
        f1 = f1 || f0;
        attack = attack || 0.005;
        const T = attack + dur;
        const s0 = Math.floor(t0 * SR), n = Math.ceil((T + 0.02) * SR);
        let ph = Math.random();
        for (let i = 0; i < n && s0 + i < out.length; i++) {
            const t = i / SR;
            const f = sweep(t, f0, f1, T);
            ph += f / SR;
            ph -= Math.floor(ph);
            out[s0 + i] += Math.sin(TAU * ph) * envAt(t, attack, peak, dur);
        }
    }

    function coeffs(type, fc, Q) {
        fc = Math.min(fc, SR * 0.45);
        const w = TAU * fc / SR, cs = Math.cos(w), sn = Math.sin(w), a = sn / (2 * Q);
        let b0, b1, b2;
        if (type === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = (1 - cs) / 2; }
        else if (type === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = (1 + cs) / 2; }
        else { b0 = a; b1 = 0; b2 = -a; }
        const a0 = 1 + a;
        return [b0 / a0, b1 / a0, b2 / a0, (-2 * cs) / a0, (1 - a) / a0];
    }

    function noise(out, t0, dur, type, f0, f1, peak, attack, Q) {
        Q = Q || (type === 'bandpass' ? 1 : 0.9);
        const T = attack + dur;
        const s0 = Math.floor(t0 * SR), n = Math.ceil((T + 0.02) * SR);
        let c = coeffs(type, f0, Q), x1 = 0, x2 = 0, y1 = 0, y2 = 0;
        for (let i = 0; i < n && s0 + i < out.length; i++) {
            const t = i / SR;
            if ((i & 15) === 0) c = coeffs(type, sweep(t, f0, f1, T), Q);
            const x = Math.random() * 2 - 1;
            const y = c[0] * x + c[1] * x1 + c[2] * x2 - c[3] * y1 - c[4] * y2;
            x2 = x1; x1 = x; y2 = y1; y1 = y;
            out[s0 + i] += y * envAt(t, attack, peak, dur);
        }
    }

    function finish(out, target) {
        let peak = 0;
        for (let i = 0; i < out.length; i++) {
            out[i] = Math.tanh(out[i] * 1.4) / 1.4;
            const a = Math.abs(out[i]);
            if (a > peak) peak = a;
        }
        if (peak > 0) {
            const k = target / peak;
            for (let i = 0; i < out.length; i++) out[i] *= k;
        }
        const fade = Math.min(out.length, Math.floor(SR * 0.01));
        for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
        return out;
    }

    function toWavUrl(samples) {
        const n = samples.length;
        const view = new DataView(new ArrayBuffer(44 + n * 2));
        const str = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
        str(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); str(8, 'WAVE');
        str(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
        view.setUint16(22, 1, true); view.setUint32(24, SR, true); view.setUint32(28, SR * 2, true);
        view.setUint16(32, 2, true); view.setUint16(34, 16, true);
        str(36, 'data'); view.setUint32(40, n * 2, true);
        for (let i = 0; i < n; i++) {
            view.setInt16(44 + i * 2, Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), true);
        }
        return URL.createObjectURL(new Blob([view.buffer], { type: 'audio/wav' }));
    }

    // --- the effects -------------------------------------------------------------

    /** A snowball landing: a soft, crunchy pat in the snow. */
    function pat(out) {
        noise(out, 0, rand(0.22, 0.3), 'lowpass', rand(900, 1300), 140, 0.6, 0.004);
        tone(out, 0, rand(105, 125), 62, 0.22, 0.55, 0.004);
        for (let i = 0; i < 6; i++) noise(out, 0.01 + Math.random() * 0.12, 0.03, 'highpass', 2500, 3800, rand(0.04, 0.09), 0.002);
    }

    // No pitched layers on the scan sound. Each choice has a single tactile cue.
    function pop(out) {
        tone(out, 0, rand(245,285), 105, .19, .38, .012);
        noise(out, 0, .14, 'lowpass', 780, 180, .23, .008);
    }

    function swish(out) { noise(out, 0, .45, 'lowpass', 420, 890, .18, .09); }

    // One short A–C–F bell flourish. Let the top note ring a little longer
    // while its bright overtones fade quickly under the spoken result.
    function celebrationChime(out) {
        [440, 523.25, 698.46].forEach((frequency, note) => {
            const start = Math.round(note * .135 * SR);
            const decay = note === 2 ? 5.6 : 8;
            for (let i = start; i < out.length; i++) {
                const t = (i - start) / SR;
                const p = TAU * frequency * t;
                const overtones = .23 * Math.sin(2.01 * p) + .12 * Math.sin(3.04 * p);
                const attack = 1 - Math.exp(-t * 230);
                out[i] += .32 * attack * (Math.sin(p) * Math.exp(-decay*t) + overtones * Math.exp(-15*t));
            }
        });
    }

    // A slow instrumental in F. Separate the moving line from the lower
    // voices. Overlap the ends of the phrases, including across the loop.
    const BARS = [
        // bass, inner voices, [beat, melody note, duration] ...
        [41,53,57,60, [1,64,1.6],[3,65,2]],
        [40,52,55,60, [1.5,67,2.4]],
        [38,53,57,60, [0,69,2.4],[2.7,65,1.4]],
        [34,53,57,62, [0,62,3]],
        [43,50,53,58, [1,65,1.6],[3,62,1]],
        [45,52,55,60, [0,60,2.7]],
        [34,53,57,62, [0,62,2],[2,65,2]],
        [36,52,55,60, [0,64,2.5]],
        [41,53,57,60, [0,65,2],[2.5,69,1.5]],
        [45,52,55,60, [0,67,1.85],[2,64,2.2]],
        [38,53,57,60, [1,65,2.8]],
        [34,53,58,62, [0,62,1.7],[2,60,1.7]],
        [43,50,53,58, [0,58,2],[2,62,2]],
        [36,52,55,60, [0,64,2],[2.4,67,1.3]],
        [34,53,57,62, [0,65,3.2]],
        [36,53,55,60, [0,60,2.5]]
    ];

    /** Rounded attacks and a little detuning give the sustained voices a slow
     * movement without a repeated percussive strike. The highest note is A4. */
    function voice(out, at, note, seconds, level, lead) {
        const w = TAU * 440 * Math.pow(2, (note - 69) / 12) / SR;
        const attack = lead ? .14 : .85;
        const release = lead ? .86 : 1.26;
        const start = Math.round(at * SR);
        const count = Math.round((seconds + release) * SR);
        for (let i = 0; i < count; i++) {
            const t = i / SR;
            const v = Math.min(1, t / attack, (seconds + release - t) / release);
            const env = v * v * (3 - 2 * v);
            const p = w * i;
            const warmth = .14 * Math.sin(2*p) + .045 * Math.sin(3*p);
            const core = lead
                ? Math.exp(-.84*t) * (Math.sin(p) + warmth)
                : .66 * Math.sin(p) + .34 * Math.sin(p*1.0018) + warmth * .56;
            out[(start+i) % out.length] += level * core * env;
        }
    }

    function musicJobs() {
        const beat = 60/68;
        const out = buffer(BARS.length * 4 * beat);
        const jobs = [];
        BARS.forEach(([bass,a,b,c,...melody],bar) => {
            const start = bar*4*beat;
            [bass,a,b,c].forEach((note,i) => {
                jobs.push(() => voice(out,start+i*.04,note,4*beat,i === 0 ? .087 : .047,false));
            });
            for (const [offset,note,duration] of melody) {
                jobs.push(() => voice(out,start+offset*beat,note,duration*beat,.13,true));
            }
        });
        jobs.push(() => out);
        return jobs;
    }

    const RECIPES = [];
    function add(family, seconds, target, draw) { RECIPES.push({ family, seconds, target, draw }); }

    add('blip', .11, .21, o => noise(o,0,.09,'lowpass',630,240,.35,.006));
    add('choose', .2, .34, pop);
    for (let v=0; v<3; v++) {
        add('pat', .4, .6, pat);
        add('pop', .23, .46, pop);
    }
    add('swish', .6, .33, swish);
    add('finish', 1.14, .55, celebrationChime);
    add('hello', .3, .42, pat);

    let renderedUpTo = 0;
    let music = null;               // { jobs, done } while rendering
    let musicReady = false, musicEl = null, unlocked = false;

    function renderSome() {
        const until = performance.now() + 12;
        while (renderedUpTo < RECIPES.length && performance.now() < until) {
            const r = RECIPES[renderedUpTo];
            const name = 'sb-' + r.family + '-' + renderedUpTo;
            renderedUpTo++;
            try {
                const out = buffer(r.seconds);
                r.draw(out);
                window.SafeAudio.preload(name, toWavUrl(finish(out, r.target)));
                (ready[r.family] = ready[r.family] || []).push(name);
            } catch (e) {
                console.warn('[SB] Could not build sound', r.family, e);
            }
        }
        if (renderedUpTo < RECIPES.length) { setTimeout(renderSome, 0); return; }
        prepareMusic();
    }

    function prepareMusic() {
        if (musicReady || music || !SB.Settings.get('music')) return;
        music = { jobs: musicJobs(), done: 0 };
        setTimeout(renderMusic, 200);
    }

    function renderMusic() {
        const until = performance.now() + 12;
        while (music.done < music.jobs.length && performance.now() < until) {
            const job = music.jobs[music.done++];
            try {
                const result = job();
                if (result) {
                    // Desktop SafeAudio.play has no return value. A single owned
                    // element prevents repeated switch presses starting new loops.
                    musicEl = new Audio(toWavUrl(result));
                    musicEl.loop = true;
                    musicEl.volume = MUSIC_LEVEL;
                    musicReady = true;
                    startMusic();
                }
            } catch (e) {
                console.warn('[SB] Could not build the music', e);
                music.done = music.jobs.length;
            }
        }
        if (music.done < music.jobs.length) setTimeout(renderMusic, 0);
        else music = null;
    }

    // --- playing ------------------------------------------------------------------

    function on() { return SB.Settings.get('sound') && !!window.SafeAudio; }

    function play(family, gain) {
        if (!on()) return false;
        const list = ready[family];
        if (!list || !list.length) return false;
        const level = Math.max(0, Math.min(1, SFX_LEVEL * (gain === undefined ? 1 : gain)));
        window.SafeAudio.play(pick(list), level);
        return true;
    }

    /** Music starts once the player has pressed something (browsers need a gesture). */
    function startMusic() {
        if (!musicReady || !unlocked || !SB.Settings.get('music') || document.hidden) return;
        if (!musicEl.paused || !window.SafeAudio?.isEnabled()) return;
        musicEl.play().catch(error => {
            if (!['AbortError','NotAllowedError'].includes(error.name)) console.warn('[SB] Music:',error);
        });
    }

    function stopMusic() {
        musicEl?.pause();
    }

    return {
        init: function () {
            renderSome();
            document.addEventListener('visibilitychange', () => document.hidden ? stopMusic() : startMusic());
            window.addEventListener('pagehide', stopMusic);
            window.addEventListener('pageshow', startMusic);
        },
        /** The first key press or tap: the browser now allows sound, so start the music. */
        unlock: function () { unlocked = true; startMusic(); },
        /** Called after the Music setting changes. */
        musicSetting: function () { if (SB.Settings.get('music')) { prepareMusic(); startMusic(); } else stopMusic(); },
        musicPlaying: function () { return !!(musicEl && !musicEl.paused); },

        piece: function (kind) {
            if (kind === 'scene' || kind === 'arms') play('swish', .65);
            else if (kind === 'bottom' || kind === 'middle' || kind === 'head') play('pat', .8);
            else play('pop', .7);
        },
        finish: function () { play('finish', 0.45); },
        hello: function () { play('hello', 0.55); },
        blip: function () { play('blip', 0.6); },
        choose: function () { play('choose', 0.6); },
        /** A short sample, so a caregiver turning sound on hears it. */
        sample: function () { play('choose', 0.6); }
    };
})();

/**
 * Speech, through the hub's shared voice manager. Text to Speech on/off and
 * the chosen voice live there; this never keeps its own copy.
 */
SB.Voice = (function () {
    'use strict';
    function vm() { return window.NarbeVoiceManager; }
    return {
        speak: function (text) {
            try { return text && vm() ? vm().speak(text) : null; } catch (e) { return null; }
        },
        cancel: function () { try { vm() && vm().cancel(); } catch (e) { /* no voice manager */ } }
    };
})();
