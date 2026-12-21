/* Original cookie and reindeer illustrations, in stage units with feet at y = 0. */
window.SB = window.SB || {};

SB.HolidayFriends = (() => {
    'use strict';

    const ink = '#262139', cocoa = '#67303a', milk = '#fffaf0';
    const red = ['#ff8572', '#ec344b', '#a81545'];
    const blue = ['#72e5ff', '#3089e0', '#353d91'];
    const teal = ['#6afdcf', '#0fc49e', '#12677c'];
    const gold = ['#fff99d', '#ffc526', '#da6b14'];
    const lilac = ['#f4bbff', '#af59ea', '#632d9b'];
    const pink = ['#ffa6b9', '#f45288', '#af265c'];
    const vanilla = ['#fff', '#fff8e7', '#f5c999'];
    const cache = new Map();

    function step(id, name, crop, choices) {
        const options = Object.entries(choices).map(([id, name]) => ({ id, name }));
        return { id, name, crop, options };
    }

    function move(c, x, y, angle = 0, sx = 1, sy = sx) {
        c.save(); c.translate(x, y); c.rotate(angle); c.scale(sx, sy);
    }

    // All outlines are fixed. Animate by moving a piece around its pivot.
    function path(d) {
        if (!cache.has(d)) cache.set(d, new Path2D(d));
        return cache.get(d);
    }

    function shape(c, d, fill, edge, width = 3.5) {
        const p = path(d);
        if (fill) { c.fillStyle = fill; c.fill(p); }
        if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(p); }
    }

    function line(c, d, color, width) { shape(c, d, null, color, width); }

    function oval(c, x, y, rx, ry, color, edge, width = 3) {
        c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
        c.fillStyle = color; c.fill();
        if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
    }

    function shade(c, a, b, colors, across = false) {
        const g = across ? c.createLinearGradient(a, 0, b, 0) : c.createLinearGradient(0, a, 0, b);
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
    }

    function gloss(c, x, y, r, colors) {
        const g = c.createRadialGradient(x - r * .33, y - r * .42, 0, x, y, r);
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
    }

    function gumdrop(c, x, y, r, colors) {
        oval(c, x, y + 2, r, r, '#6424317a');
        oval(c, x, y, r, r, gloss(c, x, y, r, colors), colors[2], 2);
        oval(c, x - .34 * r, y - .4 * r, r * .28, r * .19, '#fff9eeec');
    }

    function star(c, x, y, size, colors = gold) {
        move(c, x, y, -.08, size / 20);
        shape(c, 'M0 -21 L6 -8 L20 -6 L10 4 L13 18 L0 12 L-13 18 L-10 4 L-20 -6 L-6 -8Z',
            shade(c, -18, 19, colors), colors[2], 3);
        line(c, 'M-13 -4 L-4 -6 L-1 -13', '#fff7b9', 2.6);
        c.restore();
    }

    function heart(c, x, y, size) {
        move(c, x, y, 0, size / 20);
        shape(c, 'M0 19 C-35 -5 -15 -26 0 -12 C15 -26 35 -5 0 19Z', shade(c, -17, 19, red), red[2], 3);
        line(c, 'M-14 -6 Q-13 -12 -8 -12', '#ffede0', 4);
        c.restore();
    }

    function peppermint(c, x, y, r, colors) {
        move(c, x, y, 0, r / 20);
        oval(c, 0, 0, 20, 20, shade(c, -20, 20, vanilla), cocoa, 2.6);
        const swirl = shade(c, -20, 20, colors);
        for (let i = 0; i < 6; i++) {
            shape(c, 'M0 0 Q2 -10 -9 -17 Q-3 -20 2 -19 Q10 -10 0 0Z', swirl);
            c.rotate(Math.PI / 3);
        }
        line(c, 'M-14 -5 Q-11 -13 -3 -14', '#ffffffc4', 3.2);
        c.restore();
    }

    function bell(c, x, y, size) {
        move(c, x, y, 0, size / 20);
        oval(c, 0, -18, 6, 6, gold[2], cocoa);
        gumdrop(c, 0, 0, 20, gold);
        line(c, 'M-17 6 Q0 10 17 6 M0 8 V19', cocoa, 3.4);
        for (const side of [-1, 1]) oval(c, side * 11, 7, 3.6, 3.6, cocoa);
        c.restore();
    }

    function bow(c, colors, patterned) {
        for (const side of [-1, 1]) {
            move(c, 0, 0, 0, side, 1);
            const wing = 'M2 -7 Q51 -45 54 -18 Q62 29 47 28 Q28 27 2 8Z';
            shape(c, wing, shade(c, -27, 26, colors), colors[2], 4);
            if (patterned) {
                c.clip(path(wing));
                line(c, 'M24 -31 L32 30 M41 -33 L49 31', '#fff3d8', 6);
            }
            line(c, 'M9 0 Q21 -5 31 -3 M9 2 L24 9', '#4e163c60', 4);
            line(c, 'M29 -16 Q42 -24 47 -20', '#fff9', 3.5);
            c.restore();
        }
        gumdrop(c, 0, 0, 15, colors);
    }

    function scarf(c, colors, size) {
        move(c, 0, 0, 0, size);
        for (let i = 0; i < 5; i++) {
            move(c, -69 + i * 6, 70);
            line(c, 'M0 0 L-2 11', colors[2], 4);
            c.restore();
        }
        const tail = 'M-36 0 Q-66 24 -73 66 Q-58 78 -39 71 L-20 9Z';
        shape(c, tail, shade(c, 8, 74, colors), ink, 3);
        c.save(); c.clip(path(tail));
        line(c, 'M-70 26 L-12 40 M-77 48 L-18 64', milk, 10);
        c.restore();
        const band = 'M-74 -20 Q0 -8 74 -20 Q88 -3 76 15 Q1 33 -77 15 Q-89 -3 -74 -20Z';
        shape(c, band, shade(c, -20, 24, colors), ink, 3);
        c.save(); c.clip(path(band));
        line(c, 'M-71 -20 L-62 27 M-33 -20 L-25 27 M8 -20 L15 28 M47 -20 L56 28', '#fff7db', 13);
        line(c, 'M-78 10 Q-8 29 79 12', '#4b264947', 9);
        line(c, 'M-68 -13 Q-2 -3 65 -13', '#fff9', 4);
        c.restore();
        c.restore();
    }

    function eyes(c, style, spacing, t) {
        const blink = (t + .65) % 4.6 < .13;
        for (const side of [-1, 1]) {
            move(c, spacing * side, 0, .035 * side);
            if (style === 'love') heart(c, 0, 0, 17);
            else if (style === 'laugh' || (style === 'wink' && side > 0) || blink) {
                line(c, 'M-14 2 Q0 -16 14 2', ink, 7);
                if (style === 'wink') line(c, 'M5 -4 L15 -11', ink, 4);
            } else {
                oval(c, 0, 0, 14, 18, shade(c, -17, 17, ['#11142c', ink, '#56466e']), '#1c1526');
                if (style === 'sparkle') star(c, 0, 0, 11);
                else {
                    oval(c, -4.4, -6.2, 5.2, 6.1, '#fff');
                    oval(c, 5, 5.4, 2.7, 2.7, '#aee9ff');
                }
            }
            c.restore();
        }
    }

    const gingerSteps = [
        step('cookie', 'Cookie', [0, -216, 715], { ginger: 'Gingerbread', cocoa: 'Chocolate', butter: 'Butter Cookie', velvet: 'Red Velvet' }),
        step('icing', 'Icing', [0, -330, 354], { sugar: 'Vanilla', mint: 'Mint', berry: 'Strawberry', lemon: 'Lemon' }),
        step('smile', 'Smile', [0, -319, 255], { grin: 'Big Grin', wink: 'Wink', love: 'Heart Eyes', laugh: 'Giggles' }),
        step('sweets', 'Candy Buttons', [0, -148, 203], { drops: 'Gumdrops', mints: 'Peppermints', stars: 'Stars', hearts: 'Hearts' }),
        step('neckwear', 'Neckwear', [0, -206, 214], { ribbon: 'Red Bow', stripe: 'Striped Bow', scarf: 'Blue Scarf', bell: 'Jingle Bell' }),
        step('topper', 'Headwear', [0, -419, 272], { chef: 'Chef Hat', cap: 'Santa Hat', crown: 'Crown', bow: 'Candy Bow' }),
        step('treat', 'Treat', [-153, -263, 295], { pop: 'Lollipop', cane: 'Candy Cane', cup: 'Hot Cocoa', wand: 'Star Wand' })
    ];

    const dough = {
        ginger: ['#ffcf80', '#de8438', '#b05222', '#77331e'],
        cocoa: ['#ce9261', '#905032', '#632d23', '#3b1920'],
        butter: ['#fff6ba', '#ffda7e', '#ed943d', '#ab541e'],
        velvet: ['#ff9477', '#e24b46', '#ab2539', '#6f1d2b']
    };

    const outline = 'M-57 -240 C-152 -300 -100 -424 0 -424 C100 -424 152 -300 57 -240 ' +
        'L128 -267 C184 -290 214 -210 159 -185 L86 -156 Q78 -153 84 -143 L125 -77 ' +
        'C163 -13 71 23 40 -34 L9 -91 Q0 -106 -9 -91 L-40 -34 C-71 23 -163 -13 -125 -77 ' +
        'L-84 -143 Q-78 -153 -86 -156 L-159 -185 C-214 -210 -184 -290 -128 -267Z';

    // Two reusable layers keep the baked texture steady, even at thumbnail size.
    let crumbs;
    function crumbLayer(color, index) {
        const dots = new Path2D();
        for (let i = index; i < 225; i += 2) {
            const x = (i * 97) % 360 - 180, y = -(i * i * 3 + i * 13) % 417;
            const r = 1 + i % 3;
            dots.moveTo(x + r, y);
            dots.ellipse(x, y, r, r * .78, 0, 0, 2 * Math.PI);
        }
        return { dots, color };
    }

    function cookie(c, style) {
        const colors = dough[style];
        move(c, 0, 9);
        shape(c, outline, colors[2], colors[3], 5);
        c.restore();
        shape(c, outline, shade(c, -424, -5, [colors[0], colors[1], colors[1], colors[2]]), colors[3], 4);
        c.save();
        c.clip(path(outline));
        line(c, outline, '#7d230928', 16);
        line(c, 'M-89 -353 Q-78 -393 -36 -408 M-27 -411 L-13 -413 M-173 -238 Q-165 -261 -138 -258 M84 -240 L129 -257', '#fff3c382', 5);
        if (!crumbs) crumbs = ['#610b0d26', '#fff3c734'].map(crumbLayer);
        for (const layer of crumbs) { c.fillStyle = layer.color; c.fill(layer.dots); }
        c.restore();
    }

    function icing(c, style, hat) {
        const colors = { sugar: vanilla, mint: teal, berry: pink, lemon: gold }[style];
        function pipe(d) {
            move(c, 0, 3);
            line(c, d, '#591c1969', 12);
            c.restore();
            line(c, d, colors[1], 11);
            move(c, -1, -2);
            line(c, d, colors[0], 4);
            c.restore();
        }
        if (!hat || hat === 'bow') pipe('M-60 -369 C-27 -358 -33 -403 0 -381 C33 -359 34 -398 60 -371');
        for (const side of [-1, 1]) {
            move(c, 0, 0, 0, side, 1);
            pipe('M78 -350 Q90 -316 74 -299 M58 -269 Q40 -256 25 -254');
            pipe('M97 -242 Q121 -242 112 -220 Q104 -198 129 -196');
            pipe('M47 -81 Q72 -71 69 -94 Q66 -115 90 -101');
            pipe('M133 -250 C173 -267 187 -211 151 -201');
            pipe('M53 -53 C77 -13 129 -39 105 -73');
            gumdrop(c, 77, -283, 5.5, colors);
            gumdrop(c, 36, -411, 5.5, colors);
            c.restore();
        }
    }

    function cookieSmile(c, style, t) {
        move(c, 0, -330);
        for (const side of [-1, 1]) {
            oval(c, side * 54, 22, 15, 9, '#ff766d');
            oval(c, side * 52 - 5, 20, 4, 2.5, '#ffd4b1');
        }
        eyes(c, style, 36, t);
        if (style === 'laugh' || style === 'wink') {
            shape(c, 'M-33 27 Q0 36 33 25 C21 72 -25 72 -33 27Z', ink, ink);
            shape(c, 'M-18 45 Q0 29 18 45 Q1 63 -18 45Z', '#ff8696');
            if (style === 'wink') line(c, 'M-15 29 Q1 30 17 28', milk, 6);
        } else {
            line(c, 'M-33 30 Q0 65 33 30', cocoa, 10);
            line(c, 'M-33 28 Q0 63 33 28', milk, 7);
        }
        c.restore();
    }

    function topper(c, style) {
        move(c, 0, -386, style === 'bow' ? .28 : -.08);
        if (style === 'chef') {
            shape(c, 'M-58 2 L-63 -28 C-106 -40 -78 -95 -43 -79 C-31 -109 28 -111 43 -77 ' +
                'C87 -92 106 -31 62 -28 L58 2Z', shade(c, -93, 0, ['#fff', '#fafaff', '#bbceec']), '#6973a1', 4);
            line(c, 'M-44 -51 Q-38 -38 -34 -19 M0 -58 L0 -18 M40 -49 L34 -18', '#cadaf4', 6);
            shape(c, 'M-63 -22 Q-2 -30 63 -22 L59 5 Q0 15 -59 5Z', shade(c, -26, 9, ['#fff', '#dbeafd']), '#6973a1', 4);
            heart(c, 0, -8, 11);
        } else if (style === 'cap') {
            shape(c, 'M-77 -5 C-33 -125 90 -112 92 -37 Q84 -44 54 -47 L74 1Z', shade(c, -95, 7, red), cocoa, 4);
            line(c, 'M-53 -38 Q-39 -59 -15 -66', '#ffb19b', 6);
            line(c, 'M54 -46 Q40 -55 36 -55', red[2], 4);
            oval(c, 91, -28, 22, 22, gloss(c, 91, -28, 22, vanilla), '#ad7372');
            shape(c, 'M-80 -4 Q-86 -16 -72 -22 Q0 -45 73 -18 Q89 -9 75 10 Q3 -8 -70 12 Q-80 12 -80 -4Z',
                shade(c, -32, 14, vanilla), '#ad7372');
        } else if (style === 'crown') {
            shape(c, 'M-63 6 L-80 -62 L-37 -37 L0 -83 L37 -37 L80 -62 L63 6Z', shade(c, -79, 4, gold), cocoa);
            line(c, 'M-62 -9 Q0 -15 62 -9', milk, 6);
            for (const x of [-78, 0, 78]) gumdrop(c, x, x ? -61 : -82, 10, gold);
            for (const x of [-50, 0, 50]) gumdrop(c, x, x ? -25 : -38, x ? 9 : 15, x ? teal : red);
        } else {
            move(c, -44, -14, -.65, 1.26);
            bow(c, pink, true);
            peppermint(c, 0, 0, 20, red);
            c.restore();
        }
        c.restore();
    }

    function treat(c, style, t) {
        move(c, -149, -215, (style === 'cane' ? -.28 : -.11) + .028 * Math.sin(t * 2.7));
        if (style === 'cup') {
            c.rotate(.11);
            oval(c, -34, -27, 18, 17, milk, ink, 4);
            oval(c, -35, -27, 10, 10, '#ad4b33', ink, 3);
            shape(c, 'M-36 -55 H36 L32 -4 Q31 13 0 13 Q-31 13 -32 -4Z', shade(c, -36, 36, teal, true), ink);
            oval(c, 0, -55, 36, 11, '#743525', milk, 5);
            for (const x of [-20, 0, 19]) {
                move(c, x, x ? -61 : -66, x * .02);
                shape(c, 'M-9 -7 Q0 -12 9 -7 V7 Q0 11 -9 7Z', shade(c, -10, 10, vanilla), '#ac766c', 1.8);
                c.restore();
            }
            heart(c, 0, -17, 18);
            move(c, 0, -3 * Math.sin(2 * t));
            line(c, 'M-12 -81 C-26 -96 -4 -98 -14 -111 M9 -79 C0 -96 23 -103 10 -123', '#ffffffcb', 5);
            c.restore();
        } else if (style === 'cane') {
            const hook = 'M0 19 V-91 C0 -122 53 -122 53 -90';
            line(c, hook, cocoa, 26); line(c, hook, milk, 20);
            c.save(); c.lineCap = 'butt';
            c.setLineDash([13, 12]); line(c, hook, '#ed3047', 20);
            c.restore();
            line(c, 'M-5 -75 V-11', '#fff9', 4);
            move(c, 0, -49, 0, .56); bow(c, teal); c.restore();
        } else {
            line(c, 'M0 -86 V22', cocoa, 16);
            line(c, 'M0 -86 V22', milk, 10);
            if (style === 'pop') peppermint(c, 0, -87, 40, red);
            else {
                star(c, 0, -88, 42);
                gumdrop(c, 0, -88, 12, lilac);
                move(c, 0, -38, 0, .48); bow(c, lilac); c.restore();
            }
        }
        c.restore();
    }

    function gingerbread(c, styles, t) {
        if (!styles.cookie) return;
        move(c, 0, -6, 0, 1, .982);
        c.lineJoin = c.lineCap = 'round';
        cookie(c, styles.cookie);
        if (styles.icing) icing(c, styles.icing, styles.topper);
        if (styles.smile) cookieSmile(c, styles.smile, t);
        if (styles.sweets) {
            for (let i = 0; i < 3; i++) {
                const y = -176 + i * 32;
                if (styles.sweets === 'drops') gumdrop(c, 0, y, 12, [red, teal, lilac][i]);
                if (styles.sweets === 'mints') peppermint(c, 0, y, 13, i === 1 ? teal : red);
                if (styles.sweets === 'hearts') heart(c, 0, y, 14);
                if (styles.sweets === 'stars') star(c, 0, y, 14);
            }
        }
        if (styles.neckwear) {
            move(c, 0, -217);
            if (styles.neckwear === 'scarf') scarf(c, blue, .91);
            else if (styles.neckwear === 'bell') {
                line(c, 'M-55 -8 Q0 13 55 -8', teal[2], 21);
                line(c, 'M-55 -10 Q0 11 55 -10', teal[1], 13);
                bell(c, 0, 6, 21);
            } else bow(c, styles.neckwear === 'ribbon' ? red : teal, styles.neckwear === 'stripe');
            c.restore();
        }
        if (styles.topper) topper(c, styles.topper);
        if (styles.treat) treat(c, styles.treat, t);
        c.restore();
    }

    const reindeerSteps = [
        step('coat', 'Coat', [0, -195, 655], { chestnut: 'Chestnut', honey: 'Honey', silver: 'Silver', truffle: 'Dark Cocoa' }),
        step('antlers', 'Antlers', [0, -387, 388], { oak: 'Woodland', moose: 'Moose', candy: 'Candy Canes', ice: 'Crystal Ice' }),
        step('eyes', 'Eyes', [0, -263, 248], { bright: 'Bright Eyes', wink: 'Wink', laugh: 'Joyful', sparkle: 'Star Eyes' }),
        step('snout', 'Nose', [0, -231, 190], { red: 'Glowing Red', coal: 'Coal Black', heart: 'Heart', frost: 'Frosty Blue' }),
        step('boots', 'Boots', [0, -51, 268], { snow: 'Snow Boots', candy: 'Candy Socks', elf: 'Elf Shoes', skate: 'Ice Skates' }),
        step('collar', 'Collar', [0, -141, 230], { bells: 'Sleigh Bells', scarf: 'Striped Scarf', bow: 'Velvet Bow', holly: 'Holly Wreath' }),
        step('ornaments', 'Decorations', [96, -401, 260], { lights: 'Fairy Lights', baubles: 'Baubles', stars: 'Stars', snow: 'Snowflakes' })
    ];

    const pelts = {
        chestnut: ['#ffc77c', '#d07439', '#934329', '#632e28'],
        honey: ['#fff2ad', '#f8ba59', '#d47b30', '#8d4b23'],
        silver: ['#ffffff', '#c9dfef', '#87a4cf', '#415379'],
        truffle: ['#d79164', '#945132', '#5e2a2d', '#461e26']
    };

    function body(c, coat, boots, t) {
        const edge = coat[3];
        move(c, -67, -95, .10 * Math.sin(t * 3));
        shape(c, 'M8 14 Q-41 13 -55 -41 C-17 -42 8 -25 8 14Z', shade(c, -44, 12, vanilla), edge);
        shape(c, 'M0 10 Q-29 -5 -44 -34 Q-14 -29 0 10', coat[1]);
        c.restore();
        for (const side of [-1, 1]) {
            move(c, side * 61, -65);
            oval(c, 0, 0, 39, 48, gloss(c, 0, 0, 48, coat), edge, 4);
            for (const [x, y] of [[5, -21], [18, -8], [7, 0]]) oval(c, side * x, y, 4.5, 4, milk);
            c.restore();
        }
        oval(c, 0, -123, 78, 91, gloss(c, 0, -123, 98, coat), edge, 4);
        shape(c, 'M-46 -169 Q0 -199 46 -169 L40 -127 L34 -131 Q38 -69 0 -42 Q-38 -69 -34 -131 L-40 -127Z',
            shade(c, -168, -49, vanilla));
        for (const side of [-1, 1]) {
            move(c, 41 * side, 0, 0, side, 1);
            shape(c, 'M-19 -109 Q-32 -68 -24 -18 H27 Q30 -72 19 -110 Q-2 -125 -19 -109Z',
                shade(c, -25, 29, [coat[2], coat[1], coat[0], coat[1]], true), edge, 3.5);
            if (!boots) {
                shape(c, 'M-25 -33 Q-1 -27 26 -35 Q45 -16 30 -4 Q2 1 -26 -5 Q-37 -17 -25 -33Z',
                    shade(c, -33, 0, ['#71454c', '#382538', '#231a2d']), ink);
                line(c, 'M8 -4 L10 -16', '#160f25', 4);
            } else boot(c, boots);
            c.restore();
        }
    }

    function boot(c, style) {
        if (style === 'skate') {
            line(c, 'M-17 -22 V-5 M23 -19 V-6 M-33 -5 H35 Q53 -5 53 -19', '#474462', 9);
            line(c, 'M-31 -5 H35 Q53 -5 53 -19', '#cee9fa', 4);
            shape(c, 'M-28 -58 Q0 -47 27 -58 L29 -42 Q57 -39 44 -17 H-28Z', shade(c, -62, -16, vanilla), ink);
            line(c, 'M-20 -22 H40 M7 -49 L24 -49 M10 -39 L26 -39', '#4265a1', 5);
        } else if (style === 'elf') {
            shape(c, 'M-27 -61 H28 Q24 -22 59 -38 Q64 -2 16 -2 H-28Z', shade(c, -58, -2, teal), ink);
            shape(c, 'M-32 -66 Q2 -54 32 -66 L29 -42 L16 -52 L2 -37 L-14 -51 L-31 -42Z', shade(c, -66, -38, red), ink);
            bell(c, 58, -39, 10);
        } else if (style === 'candy') {
            const sock = 'M-28 -73 H29 L28 -34 Q55 -18 32 -4 Q6 0 -28 -5Z';
            shape(c, sock, milk, ink, 4);
            c.save(); c.clip(path(sock));
            line(c, 'M-36 -48 L36 -65 M-36 -23 L36 -40 M-36 2 L45 -15', red[1], 13);
            c.restore();
            line(c, 'M-27 -73 L28 -73', teal[2], 14);
        } else {
            shape(c, 'M-29 -61 H27 L29 -32 Q52 -28 46 -8 L-29 -6Z', shade(c, -60, -6, red), ink);
            line(c, 'M-27 -7 H43', ink, 10);
            line(c, 'M-25 -7 H40', '#5c4962', 4);
            shape(c, 'M-32 -73 Q-2 -66 33 -73 Q39 -62 32 -52 Q0 -46 -32 -52 Q-38 -62 -32 -73Z', shade(c, -73, -48, vanilla), cocoa);
            star(c, 1, -31, 12);
        }
    }

    function antler(c, style) {
        if (style === 'oak') {
            const branch = 'M49 -336 Q110 -396 109 -468 M88 -389 Q149 -383 159 -435 M103 -427 Q72 -436 65 -458';
            line(c, branch, cocoa, 31);
            line(c, branch, '#c07a47', 23);
            line(c, 'M71 -369 Q103 -415 104 -467 M117 -395 Q147 -406 154 -433 M93 -436 L67 -462', '#f1b66d', 6);
        } else if (style === 'moose') {
            shape(c, 'M37 -347 Q69 -377 61 -424 C63 -462 83 -436 88 -418 Q102 -486 120 -473 Q132 -464 119 -423 ' +
                'C156 -485 185 -447 143 -399 Q178 -426 183 -404 C187 -380 120 -349 88 -359 L61 -318Z',
            shade(c, -464, -351, ['#ffd495', '#df964a', '#8d4b37']), cocoa, 4);
            line(c, 'M114 -462 L102 -419 M152 -441 Q142 -414 123 -397 M70 -420 L76 -399', '#ffe2ab', 7);
        } else if (style === 'candy') {
            const hook = 'M45 -332 L87 -446 C100 -488 170 -472 160 -420';
            line(c, hook, cocoa, 36); line(c, hook, milk, 29);
            c.save();
            c.lineCap = 'butt';
            c.setLineDash([17, 16]); line(c, hook, red[1], 29);
            c.restore();
            line(c, 'M54 -384 L81 -454 Q95 -487 139 -468', '#ffffff84', 6);
        } else {
            shape(c, 'M39 -339 L75 -390 L61 -448 L90 -416 L120 -480 L111 -412 L168 -447 L130 -392 L181 -392 L95 -369 L64 -326Z',
                shade(c, -472, -337, ['#faffff', '#a8faff', '#5eb3fc', '#796dcb']), '#255686', 4);
            shape(c, 'M56 -342 L100 -392 L120 -460 L111 -412 L156 -437 L118 -398 L157 -389 L91 -382Z', '#ffffffaa');
            line(c, 'M56 -337 L94 -389 L118 -468 M95 -389 L69 -428 M97 -387 L162 -441 M101 -385 L162 -391', '#508cc3', 3);
        }
    }

    function ornaments(c, style, t, side) {
        if (style === 'lights') {
            line(c, 'M63 -436 Q110 -327 160 -428', ink, 5);
            for (const [i, [x, y]] of [[74, -414], [93, -395], [115, -389], [136, -398], [154, -417]].entries()) {
                const colors = [red, teal, gold, pink, blue][i];
                move(c, x, y, .10 * Math.sin(2 * t + side * i));
                const halo = c.createRadialGradient(0, 12, 3, 0, 12, 25);
                halo.addColorStop(0, colors[0]); halo.addColorStop(1, colors[0] + '00');
                oval(c, 0, 12, 25, 25, halo);
                line(c, 'M0 -3 V9', ink, 8);
                oval(c, 0, 14, 8, 11, gloss(c, 0, 14, 11, colors), colors[2], 2);
                oval(c, -2, 11, 2.4, 3, milk);
                c.restore();
            }
            return;
        }
        line(c, 'M73 -424 Q117 -363 157 -425', '#b96a29', 5);
        line(c, 'M73 -425 Q117 -365 157 -426', '#ffdf79', 2);
        for (const [i, [x, y]] of [[83, -413], [119, -396], [154, -422]].entries()) {
            move(c, x, y, .07 * Math.sin(2.3 * t + i));
            const h = i === 1 ? 36 : 26;
            line(c, 'M0 0 V24', cocoa, 4);
            line(c, 'M0 0 V24', gold[0], 2);
            if (style === 'stars') star(c, 0, h, i === 1 ? 20 : 16);
            if (style === 'baubles') {
                const colors = [teal, red, lilac][i];
                line(c, 'M-4 14 H4', gold[0], 8);
                gumdrop(c, 0, h, i === 1 ? 18 : 15, colors);
                move(c, 0, h); line(c, 'M-11 2 Q0 11 11 2', gold[0], 3); c.restore();
            }
            if (style === 'snow') {
                move(c, 0, h, t * .22, i === 1 ? 1.1 : .89);
                for (const [color, width] of [['#3577b5', 8], ['#ecffff', 4]]) {
                    for (let j = 0; j < 6; j++) {
                        line(c, 'M0 0 V-18 M-6 -15 L0 -9 L6 -15', color, width);
                        c.rotate(Math.PI / 3);
                    }
                }
                c.restore();
            }
            c.restore();
        }
    }

    function reindeerHead(c, coat, styles, t) {
        const edge = coat[3];
        for (const side of [-1, 1]) {
            move(c, 0, 0, 0, side, 1);
            if (styles.antlers) antler(c, styles.antlers);
            if (styles.ornaments) ornaments(c, styles.ornaments, t, side);
            move(c, 88, -303, .04 * Math.sin(2 * t + side));
            shape(c, 'M-6 -20 Q24 -63 95 -35 C94 10 44 42 -5 12Z',
                shade(c, -45, 26, coat), edge, 5);
            shape(c, 'M3 -11 Q34 -39 77 -27 Q53 10 14 8Z', shade(c, -33, 6, ['#db6564', '#ffa991', '#ffcca4']));
            line(c, 'M24 -5 L53 -17', '#e67e70', 4);
            c.restore();
            c.restore();
        }
        move(c, 0, -265);
        shape(c, 'M-110 11 C-110 -68 -71 -94 -26 -98 L-43 -113 Q-22 -116 0 -104 L-3 -118 Q21 -110 27 -98 ' +
            'C87 -91 108 -48 109 11 C122 110 -125 110 -110 11Z', gloss(c, 0, -12, 121, coat), edge, 5);
        for (const side of [-1, 1]) {
            move(c, 0, 0, 0, side, 1);
            shape(c, 'M6 -39 C54 -86 114 -21 91 28 Q76 65 24 56 Q34 7 6 -39Z', '#ffe1b18a');
            for (const [x, y, r] of [[13, -75, 4.2], [30, -64, 5.5], [49, -70, 3.8]]) oval(c, x, y, r, r * .8, milk);
            if (styles.eyes) {
                line(c, 'M31 -36 Q48 -48 58 -37', edge, 5);
                oval(c, 71, 17, 16, 9, '#ff8880bf');
                oval(c, 64, 15, 3.2, 2.5, '#ffe1c7');
            }
            c.restore();
        }
        if (styles.eyes) {
            move(c, 0, -8);
            eyes(c, styles.eyes, 45, t);
            c.restore();
        }
        oval(c, 0, 34, 56, 36, shade(c, -2, 69, vanilla));
        if (styles.eyes) {
            line(c, 'M0 32 V45 Q-15 61 -27 46 M0 45 Q15 61 27 46', ink, 4.5);
        }
        if (styles.snout) {
            if (styles.snout === 'heart') heart(c, 0, 20, 25);
            else {
                const color = { red, coal: ['#6f6e85', '#302944', '#171226'], frost: blue }[styles.snout];
                if (styles.snout === 'red') {
                    const r = 58 + Math.sin(t * 2.8) * 4;
                    const glow = c.createRadialGradient(0, 19, 15, 0, 19, r);
                    glow.addColorStop(0, '#ff705886'); glow.addColorStop(1, '#ff815500');
                    oval(c, 0, 19, r, r, glow);
                }
                move(c, 0, 18, 0, 1, .78);
                gumdrop(c, 0, 0, 28, color);
                c.restore();
            }
        }
        c.restore();
    }

    function collar(c, style, t) {
        move(c, 0, -158);
        if (style === 'scarf') scarf(c, blue, 1.03);
        if (style === 'bow') {
            line(c, 'M-65 0 Q0 13 65 0', red[2], 17);
            move(c, 0, 17, 0, 1.21); bow(c, red); c.restore();
            star(c, 0, 17, 13);
        }
        if (style === 'bells') {
            const band = 'M-69 -3 Q0 22 69 -3';
            line(c, band, cocoa, 26); line(c, band, red[1], 20);
            line(c, band, red[0], 4);
            for (const x of [-53, 0, 53]) {
                move(c, x, x ? 0 : 8, .07 * Math.sin(t * 3 + x));
                bell(c, 0, 21, x ? 16 : 23);
                c.restore();
            }
        }
        if (style === 'holly') {
            line(c, 'M-68 0 Q0 51 68 0', '#1a665b', 23);
            for (const side of [-1, 1]) {
                for (let i = 0; i < 4; i++) {
                    move(c, side * i * 16, 25 - i * i * 2, side * (i % 2 ? -.8 : .08), side, 1);
                    shape(c, 'M0 0 Q8 -3 9 -17 Q23 -9 39 -16 Q32 -5 41 2 Q20 8 19 15 Q13 3 0 0Z',
                        shade(c, -12, 13, ['#b7f96e', '#43bb65', '#0a7e56']), '#075143', 2.6);
                    line(c, 'M5 -1 L29 -7', '#d7f589', 2.6);
                    c.restore();
                }
                gumdrop(c, side * 47, 10, 9, red);
            }
            gumdrop(c, -11, 22, 12, red);
            gumdrop(c, 11, 22, 12, red);
            gumdrop(c, 0, 36, 11, red);
        }
        c.restore();
    }

    function reindeer(c, styles, t) {
        if (!styles.coat) return;
        c.save();
        c.lineJoin = c.lineCap = 'round';
        const coat = pelts[styles.coat];
        body(c, coat, styles.boots, t);
        if (styles.collar) collar(c, styles.collar, t);
        reindeerHead(c, coat, styles, t);
        c.restore();
    }

    return {
        gingerbread: { name: 'Gingerbread Man', steps: gingerSteps, draw: gingerbread },
        reindeer: { name: 'Reindeer', steps: reindeerSteps, draw: reindeer }
    };
})();
