/**
 * Winter Builder backgrounds. The stage caches these paintings.
 * Work in a 1000-unit high view, with the ground line supplied by the stage.
 * The landmarks hug the edges so the build area stays open even in portrait.
 */
window.SB = window.SB || {};

SB.Scenes = (function () {
    'use strict';

    function random(seed) {
        let x = seed;
        return () => (x = Math.imul(1664525, x) + 1013904223 >>> 0) / 4294967296;
    }

    function ramp(g, colors) {
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
    }

    function vertical(c, top, bottom, ...colors) {
        return ramp(c.createLinearGradient(0, top, 0, bottom), colors);
    }

    function path(c, color, d) {
        c.fillStyle = color;
        c.fill(new Path2D(d));
    }

    function stroke(c, color, width, d) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.stroke(new Path2D(d));
    }

    function oval(c, color, x, y, rx, ry = rx) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
        c.fillStyle = color;
        c.fill();
    }

    function box(c, color, x, y, w, h, r = 0) {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.fillStyle = color;
        c.fill();
    }

    function glow(c, color, x, y, r) {
        oval(c, ramp(c.createRadialGradient(x, y, 0, x, y, r), [color, color.slice(0, 7) + '00']), x, y, r);
    }

    function sparkle(c, x, y, r, color) {
        c.save();
        c.translate(x, y);
        c.scale(r * 0.72, r);
        path(c, color, 'M0 -1 Q.09 -.1 1 0 Q.09 .1 0 1 Q-.09 .1 -1 0 Q-.09 -.1 0 -1');
        c.restore();
    }

    function stars(c, w, y) {
        const rng = random(39);
        for (let i = 0; i < w / 6; i++) {
            const x = rng() * w, top = rng() * y * 0.86;
            if (i % 11 === 0) {
                glow(c, '#ffe8ae67', x, top, 19);
                sparkle(c, x, top, 6 + rng() * 10, '#fff3c3');
            } else {
                oval(c, i % 2 ? '#fffdf5c0' : '#b7dfffad', x, top, 0.6 + rng() * 1.8);
            }
        }
    }

    function moon(c, x, y, size) {
        c.save();
        c.translate(x, y);
        c.scale(size, size);
        glow(c, '#ffdd9360', 0, 0, 226);
        glow(c, '#fff4b26b', 0, 0, 107);
        path(c, vertical(c, -62, 66, '#fffef3', '#ffe59a'),
            'M27 -61 C-16 -83 -71 -49 -69 1 C-67 69 21 95 58 34 C4 55 -27 -22 27 -61Z');
        sparkle(c, 37, -11, 17, '#fff9c1');
        sparkle(c, 78, -40, 8, '#fff9c1');
        c.restore();
    }

    function ribbons(c, w, y) {
        c.save();
        c.scale(w / 1000, y / 600);
        // A luminous lower edge and a curtain of fine rays streaming up from it.
        for (let i = 0; i < 2; i++) {
            const tone = i ? '#72ffcd' : '#948dff';
            const band = x => 175 + 78 * i + Math.sin(x / 145 + 2 * i) * 75 + Math.cos(x / 74 - i) * 35;
            for (let x = -2; x < 1004; x += 2) {
                const b = band(x), h = 115 + 80 * Math.sin(x / 300) + 55 * Math.cos(x / 40);
                const ray = vertical(c, b - h, b + 17, tone + '00', tone + '39', tone + 'a1', tone + '00');
                path(c, ray, `M${x} ${b + 17} l48 ${-h - 17} h2.3 l-48 ${h + 17}Z`);
            }
            let edge = 'M0 ' + band(0);
            for (let x = 4; x <= 1000; x += 4) edge += `L${x} ${band(x)}`;
            stroke(c, tone + '6b', 3, edge);
        }
        c.restore();
    }

    function clouds(c, w, y, scale) {
        const rng = random(875);
        for (let i = 0; i < 7; i++) {
            const s = scale * (0.44 + rng() * 0.8);
            c.save();
            c.translate(w * ((i + rng()) / 7), y * (0.1 + rng() * 0.37));
            c.scale(s, s);
            path(c, vertical(c, -45, 3, '#ffffff9a', '#ffffff22'),
                'M-165 2 Q-145 -7 -103 -7 Q-89 -29 -56 -20 C-30 -63 21 -58 43 -22 Q81 -36 99 -9 Q157 -7 171 0 Q4 13 -165 2');
            c.restore();
        }
    }

    function alpine(c, w, y, size, night) {
        c.save();
        c.translate(0, y);
        c.scale(w / 1600, size);
        // Each crest has a lit face, a blue face and a broken snow line.
        const rock = night ? ['#456293', '#213b72'] : ['#929bd0', '#5175af'];
        const cap = night ? ['#c4deff', '#789cd2'] : ['#fff8ea', '#bacdf4'];
        for (const [x, h, width] of [[452, 327, 498], [1270, 365, 485], [797, 212, 459], [1590, 241, 360], [135, 414, 423], [1118, 277, 400]]) {
            c.save();
            c.translate(x, 0);
            c.scale(width / 400, h / 400);
            path(c, rock[0], 'M-409 1 L-259 -151 -190 -187 -108 -302 -76 -313 0 -400 146 -204 278 -98 420 0Z');
            path(c, rock[1], 'M0 -400 L77 -305 113 -280 204 -167 233 -151 420 1H-118L48 -154 -6 -145 58 -232 24 -218Z');
            path(c, cap[0], 'M-232 -165L-190 -187 -108 -302 -76 -313 -9 -397 Q0 -408 9 -396 L112 -266 31 -236 -21 -284 -72 -208 -54 -260 -133 -220 -107 -256Z');
            path(c, cap[1], 'M0 -401L9 -396 77 -305 113 -280 177 -200 114 -244 128 -204 61 -264 72 -233 16 -284 29 -310Z');
            path(c, cap[0], 'M-95 -176L-50 -207 -151 -70 -132 -115 -172 -96Z');
            c.restore();
        }
        c.restore();
    }

    // The distant woods follow rolling ridges in three atmospheric layers.
    function ridges(c, w, y, tones, size) {
        const rng = random(144);
        tones.forEach((tone, i) => {
            const crest = x => y - size * ((3 - i) * 43 + 29 * Math.sin(x / 173 + i * 3) + 38 * Math.cos(6.28 * x / w));
            let d = `M-2 ${y + 90}`;
            for (let x = -2; x <= w + 12; x += 10) d += `L${x} ${crest(x)}`;
            path(c, tone, d + `L${w + 16} ${y + 90}Z`);
            if (!i) return;
            c.fillStyle = tone;
            c.beginPath();
            for (let x = 0; x < w + 36; x += 7 + rng() * 14) {
                const base = crest(x) + 14, h = (20 + rng() * rng() * (i * 41)) * size + 14;
                c.moveTo(x, base - h);
                c.lineTo(x - h * 0.26, base);
                c.lineTo(x + h * 0.26, base);
            }
            c.fill();
        });
    }

    function pine(c, x, y, h, night, decorated) {
        c.save();
        c.translate(x, y - h);
        c.scale(h / 100, h / 100);
        oval(c, '#304c8d3e', 2, 99.6, 22, 2.3);
        box(c, night ? '#262746' : '#503942', -3.7, 74, 7.4, 26, 1.4);
        const needles = night ? ['#293e70', '#101d4e'] : ['#24848a', '#123d56'];
        const ice = night ? ['#d6edff', '#7ca5e2', '#526eb1'] : ['#fffefb', '#ceecff', '#8dc3e6'];
        const snow = ramp(c.createLinearGradient(-20, -30, 17, 0), ice);
        for (const [base, s] of [[91, 1], [72, 0.86], [54, 0.7], [37, 0.55], [22, 0.43]]) {
            c.save();
            c.translate(0, base);
            c.scale(s, s);
            path(c, vertical(c, -19, 6, ...needles),
                'M0 -46 Q-8 -26 -30 -1 Q-35 9 -12 4 Q-5 11 9 5 Q35 10 29 -1 Q8 -29 0 -46');
            path(c, snow,
                'M-4 -46 Q0 -57 4 -46 Q12 -21 30 -7 C39 2 26 5 17 1 Q11 5 5 1 C-4 6 -12 6 -16 1 Q-39 7 -30 -5 Q-12 -25 -4 -46');
            path(c, ice[0],
                'M-4 -46 Q0 -57 4 -46 Q-1 -42 -4 -36 Q-11 -19 -25 -8 Q-30 -6 -31 -2 Q-31 -9 -23 -13 Q-9 -29 -4 -46');
            if (decorated) {
                stroke(c, '#5e3843', 0.65, 'M-25 -12 Q-1 2 25 -12');
                for (let i = -2; i <= 2; i++) {
                    const bulb = ['#ff7279', '#ffe282', '#49edd9'][Math.abs(i)];
                    const by = -3 + i * i * -1.1;
                    glow(c, bulb + 'aa', i * 10, by, 6);
                    oval(c, bulb, i * 10, by, 1.85);
                    oval(c, '#fff7d5', i * 10 - 0.4, by - 0.4, 0.8);
                }
            }
            c.restore();
        }
        if (decorated) {
            glow(c, '#ffce6dba', 0, 0, 14);
            path(c, '#ffe998', 'M0 -7 L2 -2 7 -2 3 1 4 6 0 3 -4 6 -3 1 -7 -2 -2 -2Z');
        }
        c.restore();
    }

    function drift(c, w, y, amplitude, color) {
        const a = amplitude;
        path(c, color, `M0 ${y - a} C${w * 0.23} ${y - 1.7 * a} ${w * 0.36} ${y + 1.9 * a} ${w * 0.64} ${y} S${w * 0.88} ${y - 0.66 * a} ${w} ${y - 1.6 * a} V1120H0Z`);
    }

    function cabin(c, x, y, width, kind) {
        const ginger = kind === 'candy', dark = kind === 'night';
        const trim = ginger ? '#fff6f1' : '#542e42';
        const eaves = dark ? '#4663a0' : ginger ? '#ff697a' : '#96354c';
        const snow = dark ? '#bddcff' : '#fffaff';
        const window = vertical(c, -47, -10, '#fffcd4', '#ffdb6f', '#ff9140');
        c.save();
        c.translate(x, y);
        c.scale(width / 164, width / 164);
        oval(c, '#32438a40', 3, -1, 95, 7);
        for (let i = 0; i < 5; i++) {
            oval(c, '#fffff133', 30 + Math.sin(i * 1.2) * 7 + i * 3, -107 - i * 12, 6 + 2 * i, 8 + 2 * i);
        }
        box(c, '#934557', 23, -97, 16, 33, 2);
        box(c, snow, 20, -99, 22, 6, 3);
        path(c, dark ? '#5f3850' : ginger ? '#aa5b41' : '#ac3e4b', 'M-23 0H66V-49L30 -81H-23Z');
        path(c, dark ? '#9e4b45' : ginger ? '#d57c47' : '#db5350', 'M-67 0H11V-46L-28 -81 -67 -46Z');
        for (let i = 1; i <= 7; i++) stroke(c, '#361f3c39', 1.4, `M-67 ${-6 * i}h133`);
        path(c, eaves, 'M-29 -84H38L79 -45H12Z');
        path(c, '#341d3c77', 'M-67 -44L-28 -82 18 -43H66V-38H10L-28 -70 -67 -36Z');
        path(c, vertical(c, -82, -43, snow, dark ? '#88afe1' : '#cee2ff'),
            'M-31 -88 Q-21 -92 -5 -88 Q26 -93 41 -87 Q52 -73 64 -65 L80 -47 H12Z');
        stroke(c, trim, 8, 'M-78 -44 L-28 -85 15 -44H77');
        stroke(c, snow, 7.5, 'M-80 -48 Q-50 -70 -28 -89 Q-8 -68 14 -48H78');
        for (let i = 0; i < 5; i++) {
            const px = i * 13 + 19;
            path(c, snow, `M${px} -47 l2 ${8 + 5 * Math.cos(i * 4)} 2 -8Z`);
        }
        if (ginger) {
            for (let i = -5; i <= 5; i++) {
                oval(c, ['#f45069', '#42d2b6', '#ffc343'][(i + 6) % 3], -28 + i * 9.6, -87 + Math.abs(i) * 7.6, 3.6);
            }
            for (let i = 0; i < 5; i++) stroke(c, snow, 2.4, `M${12 + 13 * i} -44 q6 13 13 0`);
        }
        for (const px of [-51, -6, 30, 52]) {
            box(c, trim, px - 8, -36, 16, 24, 2);
            box(c, window, px - 6, -34, 12, 19, 1);
            stroke(c, '#8a4143', 1.4, `M${px} -35v21 M${px - 6} -26h12`);
            box(c, snow, px - 10, -15, 20, 4, 2);
            glow(c, '#ffac3866', px, -26, 22);
        }
        oval(c, trim, -28, -55, 10);
        oval(c, '#ffeb91', -28, -55, 8);
        stroke(c, '#9a4535', 1.8, 'M-28 -64v18 M-37 -55h18');
        glow(c, '#ffbd484f', -28, -55, 23);
        box(c, trim, -39, -35, 21, 35, 4);
        box(c, ginger ? '#a75042' : '#35726d', -36, -33, 15, 33, 3);
        box(c, '#ffdb78', -33, -30, 9, 9, 2);
        oval(c, '#ffd779', -24, -13, 1.7);
        box(c, snow, -41, -39, 25, 5, 2.5);
        for (const px of [-56, 9, 48, 66]) oval(c, snow, px, -1, 16, 4);
        if (dark) {
            glow(c, '#ffa02d52', -28, -13, 52);
            oval(c, '#ffc58466', -28, 2, 27, 3);
        }
        c.restore();
    }

    function pond(c, w, y, size) {
        const rng = random(176);
        drift(c, w, y - 68 * size, -11, vertical(c, y - 68 * size, y + 107 * size, '#6f9bdb', '#7fd8f2', '#c2edff'));
        for (let i = 0; i < 46; i++) {
            const x = rng() * w, a = y + (rng() * 145 - 55) * size;
            oval(c, i % 2 ? '#ffffff88' : '#426fba42', x, a, (7 + rng() * 61) * size, 0.6 + rng() * 2.1);
        }
        c.save();
        c.translate(w * 0.18, y);
        c.scale(size, size);
        stroke(c, '#dbf8ff', 3, 'M-260 -17 C209 -53 295 42 84 26 S54 -42 512 23');
        stroke(c, '#dbf8ff', 2, 'M-259 -13 C206 -46 295 47 83 31 S54 -38 511 27');
        c.restore();
        drift(c, w, y + 91 * size, 20 * size, vertical(c, y + 63 * size, y + 168 * size, '#f4fbff', '#b1d1ed'));
        for (const x of [0.05, 0.87, 0.92]) {
            c.save();
            c.translate(x * w, y + size * 83);
            c.scale(size, size);
            for (let i = -2; i <= 2; i++) {
                c.save();
                c.rotate(0.29 * i);
                const h = 40 + 55 * rng();
                stroke(c, '#76404a', 3.5, `M0 0v${-h}`);
                box(c, '#963e48', -5, -h - 26, 10, 29, 5);
                oval(c, '#e8f8ff', 0, -h - 24, 5, 3);
                c.restore();
            }
            oval(c, '#f6ffff', 0, 0, 53, 9);
            c.restore();
        }
    }

    function sweets(c, x, y, h, mint, pop) {
        c.save();
        c.translate(x, y);
        c.scale(h / 100, h / 100);
        c.rotate(mint ? 0.16 : -0.15);
        const color = mint ? '#13bba4' : '#ec3662';
        const stick = pop ? 'M0 0V-65' : 'M0 0V-77 C0 -105 38 -105 38 -77';
        stroke(c, '#9351a9', pop ? 6 : 17, stick);
        stroke(c, '#fff7ee', pop ? 4 : 14, stick);
        if (pop) {
            oval(c, color, 0, -71, 29);
            oval(c, '#fff5d4', 0, -71, 26);
            stroke(c, color, 6, 'M0 -71 C10 -68 13 -86 -1 -84 C-23 -82 -21 -52 1 -52 C31 -52 34 -95 0 -97');
            oval(c, '#ffffffbf', -12, -86, 6, 3);
        } else {
            for (let i = 0; i < 5; i++) path(c, color, `M-7 ${-i * 15}l14 -7v-8l-14 7Z`);
            stroke(c, color, 13, 'M0 -79l2 -5 M13 -95l4 -1 M32 -91l3 4');
            stroke(c, '#ffffff7a', 2, 'M-4 -10V-77 Q-4 -94 13 -99');
        }
        c.restore();
        oval(c, '#fff8ff', x, y, h / 5, h / 22);
    }

    // Colors run from the top of the sky down to the horizon, then from
    // the farthest ridge through to the nearest, then from snow to shadow.
    const palettes = {
        night:     ['#101c52', '#33468d', '#a985bf', '#726caa', '#484f91', '#27396e', '#ccdcff', '#7896d4'],
        forest:    ['#459fc2', '#87d6e1', '#ffedc5', '#98c5bd', '#579ca1', '#23657d', '#effbff', '#9ac9e1'],
        home:      ['#6260a0', '#e093b3', '#ffe5ac', '#c888ae', '#916b98', '#4a547e', '#fff2f4', '#b3bfeb'],
        pond:      ['#537ebe', '#b1dffa', '#f4f7ff', '#b5c7eb', '#889ed1', '#5774b3', '#eef4ff', '#a2c8ee'],
        mountains: ['#2484c8', '#8bd7f5', '#ffefce', '#d2cfe2', '#8c9fc9', '#456098', '#fff8fa', '#9cbdea'],
        aurora:    ['#12134a', '#15427a', '#38dbbc', '#3077a6', '#214377', '#102655', '#b9efff', '#527bbc'],
        candy:     ['#936adf', '#f5b0e5', '#ffe4c7', '#cf97d3', '#b770bb', '#8c549f', '#fff5fa', '#d2b7eb'],
        sunset:    ['#805cb6', '#fa8487', '#ffd06c', '#e78888', '#965383', '#593b73', '#ffddd2', '#bd90ca'],
        blank:     ['#4f8eca', '#91c4f5', '#ffe7d4', '#acb7d9', '#7498c7', '#4777a5', '#eaf6ff', '#9cbfea']
    };

    function paint(c, width, height, horizon, id) {
        const w = 1000 * width / height, y = 1000 * horizon / height;
        const s = Math.min(w / 1370, y / 550, 1.1);
        const p = palettes[id];
        const dark = id === 'night' || id === 'aurora';
        c.save();
        c.scale(height / 1000, height / 1000);
        c.lineCap = c.lineJoin = 'round';
        box(c, vertical(c, 0, y, ...p.slice(0, 3)), 0, 0, w, 1000);
        if (dark) {
            stars(c, w, y);
            if (id === 'aurora') ribbons(c, w, y);
            else moon(c, w * 0.85, y * 0.26, s);
        } else {
            clouds(c, w, y, s);
            if (id === 'sunset' || id === 'mountains') {
                const x = w * 0.24, top = y * (id === 'sunset' ? 0.53 : 0.29);
                glow(c, '#ffdc7fdc', x, top, s * 260);
                oval(c, '#fffbcd', x, top, s * (id === 'sunset' ? 92 : 49));
            }
        }
        if (id === 'mountains' || id === 'aurora' || id === 'pond') {
            alpine(c, w, y, s * (id === 'mountains' ? 1 : 0.68), dark);
            box(c, vertical(c, y - 285 * s, y, p[2] + '00', p[2] + '95'), 0, y - 285 * s, w, 285 * s);
        }
        ridges(c, w, y - (id === 'pond' ? 82 * s : 0), p.slice(3, 6), s);
        drift(c, w, y - (id === 'pond' ? 85 * s : 0), s * 25, vertical(c, y - 35 * s, y + 135 * s, p[6], p[7]));
        if (id === 'pond') pond(c, w, y, s);

        if (id === 'candy') {
            sweets(c, w * 0.95, y, 398 * s, true, true);
            cabin(c, w * 0.83, y + 62 * s, 322 * s, id);
            sweets(c, w * 0.075, y, 294 * s, true, true);
            sweets(c, w * 0.195, y + 55 * s, 335 * s, false, false);
            sweets(c, w * 0.123, y + 85 * s, 190 * s, false, true);
        } else if (id === 'home' || id === 'night') {
            const home = id === 'home';
            pine(c, w * 0.96, y, s * (home ? 477 : 349), !home);
            pine(c, w * 0.77, y - 20 * s, s * 194, !home);
            cabin(c, w * (home ? 0.82 : 0.875), y + 26 * s, s * (home ? 431 : 276), id);
            pine(c, w * 0.22, y - 13 * s, 218 * s, dark);
            pine(c, w * 0.107, y + 22 * s, 475 * s, dark, true);
            pine(c, w * 0.009, y + 74 * s, 315 * s, dark);
        } else {
            const size = id === 'forest' ? 1.23 : id === 'mountains' || id === 'pond' ? 0.47 : 0.78;
            for (const [x, offset, h] of [[0.18, -14, 245], [0.84, -20, 325], [0.063, 23, 476], [0.967, 15, 451], [0.92, 47, 221]]) {
                pine(c, w * x, y + (offset - (id === 'pond' ? 90 : 0)) * s, s * h * size, dark);
            }
        }
        if (id !== 'pond') {
            drift(c, w, y + 94 * s, s * 24, vertical(c, y + 58 * s, y + 239 * s, p[6], p[7]));
        }
        drift(c, w, y + 162 * s, -35 * s, vertical(c, y + 115 * s, 1000, p[6], p[7]));
        const rng = random(511);
        for (let i = 0; i < w / 9; i++) {
            const x = rng() * w, top = y + (1000 - y) * (0.33 + 0.67 * rng());
            if (i % 12 === 0) sparkle(c, x, top, s * (4 + rng() * 7), '#ffffffcf');
            else oval(c, i % 2 ? '#ffffff72' : '#31498e24', x, top, s * (1 + rng() * 6), s * 1.7);
        }
        c.restore();
    }

    const scenes = {};
    Object.keys(palettes).forEach(id => {
        scenes[id] = { paint: (c, w, h, hy) => paint(c, w, h, hy, id) };
    });
    return scenes;
})();
