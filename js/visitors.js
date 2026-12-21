/* Winter Builder's visitors. All artwork is in local coordinates,
 * with 100 units to the visitor's scale and the snow surface at y = 0. */
window.SB = window.SB || {};

SB.Visitors = (function () {
    'use strict';

    const ink = '#30233c', cream = '#ffefd2', white = '#fffdfa';
    const paths = new Map();

    // Only static outlines go in the cache. Moving parts pivot at their joints.
    function shape(c, outline, color, edge, width = 2.6) {
        if (!paths.has(outline)) paths.set(outline, new Path2D(outline));
        const path = paths.get(outline);
        if (color) { c.fillStyle = color; c.fill(path); }
        if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(path); }
    }

    function oval(c, x, y, rx, ry, color, edge, rotation = 0) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
        if (edge) { c.strokeStyle = edge; c.lineWidth = 2.5; c.stroke(); }
    }

    function shade(c, y, height, light, shadow) {
        const g = c.createLinearGradient(0, y, 0, y + height);
        g.addColorStop(0, light);
        g.addColorStop(1, shadow);
        return g;
    }

    function eye(c, x, y, time, size = 1) {
        c.save();
        c.translate(x, y);
        c.scale(size, size);
        if (time % 4.25 > 4.08) {
            shape(c, 'M-6 1 Q0 6 6 0', null, ink, 3);
        } else {
            oval(c, 0, 0, 6, 7.5, ink);
            oval(c, -1.5, -3.1, 2.35, 2.35, white);
            oval(c, 2, 3, 1.2, 1.2, '#a5dffa');
        }
        c.restore();
    }

    function smile(c, x, y, nose) {
        c.save();
        c.translate(x, y);
        shape(c, 'M0 0 V4 Q-4 10 -9 5 M0 4 Q5 10 9 5', null, ink, 2);
        shape(c, 'M-5 -1 C-7 -6 7 -6 5 -1 Q0 6 -5 -1Z', nose, ink, 1.5);
        c.restore();
    }

    // Paws on opposite diagonals advance together. Keep each planted foot
    // level even as the shoulders rise between strides.
    function legs(c, motion, rear, front, fur, paw, edge, hooves = false) {
        for (const near of [false, true]) {
            for (const x of [rear, front]) {
                const side = near ? -1 : 1;
                const swing = side * (x === rear ? -1 : 1);
                const step = (hooves ? 14 : 10) * motion.swing * swing;
                const lift = Math.max(0, motion.lift * swing) * 10;
                const foot = x + 8 * side + step;
                const y = -6 + motion.rise - lift;
                const thickness = hooves ? 8 : 12;
                c.beginPath();
                c.moveTo(x + 6 * side, hooves ? -55 : -36);
                c.lineTo(foot, y - 2);
                c.strokeStyle = edge; c.lineWidth = thickness + 4; c.stroke();
                c.strokeStyle = near ? fur : edge; c.lineWidth = thickness; c.stroke();
                oval(c, foot + 2, y, hooves ? 7 : 9, 6, near ? paw : edge, edge);
            }
        }
    }

    function deer(c, motion, t) {
        const brown = '#713846', gold = '#d38043';
        legs(c, motion, -29, 17, gold, ink, brown, true);
        oval(c, -48, -73, 8, 15, cream, brown, -0.8 + 0.18 * Math.sin(t * 5));
        shape(c, 'M-49 -57 C-51 -88 -13 -73 0 -78 Q10 -80 12 -105 L38 -100 Q39 -44 14 -41 C-15 -32 -46 -32 -49 -57Z',
            shade(c, -85, 51, '#ffbb61', '#ba5d39'), brown);
        shape(c, 'M-34 -42 Q10 -39 17 -78 L32 -78 Q27 -39 5 -40 Q-17 -34 -34 -42', cream);
        for (const [x, y] of [[-38, -63], [-26, -68], [-14, -63], [-30, -56], [-16, -53], [-4, -61]]) {
            oval(c, x, y, 3.1, 2.8, cream);
        }
        c.save();
        c.translate(20, -105);
        c.rotate(0.04 * Math.sin(2.8 * t) - 0.08);
        // Velvet antlers and leaf-shaped ears.
        for (const side of [-1, 1]) {
            c.save();
            c.scale(side, 1);
            for (const [width, color] of [[8, brown], [3.5, '#f4bf78']]) {
                shape(c, 'M12 -21 Q25 -32 21 -52 M21 -38 Q31 -38 32 -46 M19 -34 Q12 -38 12 -43', null, color, width);
            }
            shape(c, 'M19 -19 Q29 -37 48 -30 Q46 -8 25 -10Z', gold, brown);
            shape(c, 'M25 -17 Q31 -27 42 -26 Q35 -15 25 -17', '#ffa48a');
            c.restore();
        }
        oval(c, 0, 0, 32, 31, shade(c, -31, 62, '#ffbd6f', '#c36739'), brown);
        oval(c, 9, 13, 21, 14, cream);
        oval(c, -16, 9, 7, 4, '#fc8370');
        shape(c, 'M-7 -27 L1 -21 L6 -27 L2 -11Z', cream);
        eye(c, -8, -4, t, 1.06); eye(c, 21, -4, t, 0.87);
        oval(c, 12, 9, 7, 5.4, ink);
        oval(c, 10, 7.2, 2, 1.2, '#9b8193');
        shape(c, 'M12 14 Q10 21 4 17', null, ink, 2);
        c.restore();
    }

    function rabbit(c, motion, t) {
        const edge = '#64547b';
        const fur = shade(c, -65, 64, white, '#cdc7e8');
        oval(c, -44, -38, 14, 14, white, edge);
        oval(c, -5, -36, 35, 32, fur, edge);
        oval(c, 12, -28, 15, 19, white);
        oval(c, -20, -24, 20, 18, fur, edge);
        oval(c, -13 - 10 * motion.hop, -8, 21, 8, white, edge, -0.17 * motion.hop);
        oval(c, 23 + 6 * motion.hop, -16, 9, 17, white, edge, -0.35 - 0.5 * motion.hop);
        c.save();
        c.translate(14, -77);
        c.rotate(-0.07 + 0.035 * Math.cos(t * 2));
        for (const side of [-1, 1]) {
            c.save();
            c.translate(12 * side, -21);
            c.rotate(side * 0.20 - 0.25 * motion.hop + 0.07 * Math.sin(t * 3 + side));
            oval(c, 0, -24, 12, 34, white, edge);
            oval(c, 0, -24, 6.6, 26, shade(c, -50, 48, '#f797ae', '#ffd8db'));
            c.restore();
        }
        shape(c, 'M-31 -5 C-30 -45 30 -44 31 -6 C44 20 19 30 0 30 C-21 30 -46 17 -31 -5Z',
            shade(c, -29, 59, white, '#e7e5fa'), edge);
        oval(c, -18, 9, 8, 5, '#f9a1af'); oval(c, 28, 8, 5, 4, '#f9a1af');
        eye(c, -10, -2, t, 1.1); eye(c, 19, -2, t);
        smile(c, 7, 9, '#f38ca9');
        c.restore();
    }

    function dog(c, motion, t) {
        const brown = '#643643', ears = '#994931';
        c.save();
        c.translate(-36, -44);
        c.rotate(0.35 * Math.sin(t * 11));
        shape(c, 'M0 6 Q-30 -9 -17 -33 Q-11 -40 -8 -29 Q-7 -12 7 -7Z', '#f7ac4d', brown);
        c.restore();
        legs(c, motion, -28, 14, '#d27c39', cream, brown);
        oval(c, -9, -42, 38, 24, shade(c, -66, 48, '#ffcf68', '#c35c36'), brown);
        oval(c, -25, -50, 11, 8, ears);
        oval(c, 15, -35, 13, 15, cream);
        oval(c, 16, -53, 22, 8, '#da3246', brown);
        oval(c, 25, -44, 5, 6, '#ffdd61', brown);
        c.save();
        c.translate(20, -83);
        c.rotate(0.05 * Math.sin(t * 3) - 0.05);
        oval(c, 30, -4, 13, 23, ears, brown, -0.25);
        oval(c, 3, 0, 36, 34, shade(c, -34, 68, '#ffd784', '#ef933e'), brown);
        shape(c, 'M0 -32 Q10 -28 11 -12 Q13 -1 22 6 L5 12 Q11 5 5 -7 Q5 -24 -6 -32Z', cream);
        oval(c, -10, -3, 13, 16, '#b45a35', null, 0.2);
        eye(c, -8, -4, t); eye(c, 23, -5, t, 0.9);
        oval(c, 12, 14, 23, 14, cream);
        shape(c, 'M6 18 Q12 29 24 17 C25 37 5 37 6 18Z', '#f37889', ink, 2);
        shape(c, 'M12 11 Q12 22 1 17 M12 11 Q17 23 25 16', null, ink, 2.2);
        oval(c, 13, 9, 9, 6.4, ink);
        oval(c, 11, 7, 3.4, 1.8, '#88718d');
        c.translate(-23, -22);
        c.rotate(0.12 * Math.sin(t * 5) + 0.14 * motion.swing);
        shape(c, 'M3 -5 C-12 -15 -31 16 -24 34 C-18 46 -3 39 -4 22 Q-3 5 3 -5Z',
            shade(c, -5, 46, '#bd673b', '#783044'), brown);
        c.restore();
    }

    function cat(c, motion, t) {
        const edge = '#793545', stripe = '#bb4b2b';
        c.save();
        c.translate(-33, -43);
        c.rotate(0.14 * Math.sin(t * 3));
        const tail = 'M0 4 C-29 -4 -27 -41 -14 -46 Q-6 -50 -4 -44';
        shape(c, tail, null, edge, 18);
        shape(c, tail, null, '#f68f35', 13);
        shape(c, 'M-14 -46 Q-6 -50 -4 -44', null, cream, 13);
        shape(c, 'M-27 -19 L-15 -21 M-27 -30 L-15 -28', null, stripe, 5);
        c.restore();
        legs(c, motion, -24, 15, '#e5762b', cream, edge);
        oval(c, -6, -41, 36, 25, shade(c, -66, 50, '#ffbc55', '#ea692c'), edge);
        shape(c, 'M-33 -55 Q-23 -55 -14 -41 Q-20 -60 -27 -60 M-21 -62 Q-11 -59 -6 -45 L-12 -64Z', stripe);
        oval(c, 14, -37, 12, 16, cream);
        c.save();
        c.translate(16, -80);
        c.rotate(-0.08 + 0.05 * Math.sin(t * 2));
        shape(c, 'M-34 -11 Q-40 -58 -28 -47 L-11 -32 Q2 -36 15 -31 L32 -47 Q42 -54 35 -9 C55 42 -54 46 -34 -11Z',
            shade(c, -40, 70, '#ffca68', '#ed752d'), edge);
        shape(c, 'M-29 -16 L-31 -40 L-15 -28Z M31 -16 L32 -39 L20 -27Z', '#ee7c79');
        shape(c, 'M-11 -31 L-5 -15 L-4 -32 M-2 -32 L4 -13 L6 -32 M8 -32 L12 -20 L15 -31', stripe);
        shape(c, 'M-34 0 L-21 5 L-35 6 M-32 11 L-19 10 L-29 16', stripe);
        oval(c, 8, 14, 19, 12, cream);
        eye(c, -9, -2, t, 1.07); eye(c, 22, -2, t, 0.95);
        smile(c, 9, 9, '#f48886');
        shape(c, 'M-12 10 L-39 7 M-12 14 L-37 19 M25 10 L49 5 M25 14 L47 17', null, edge, 1.9);
        c.restore();
    }

    function fox(c, motion, t) {
        const edge = '#713343';
        c.save();
        c.translate(-30, -39);
        c.rotate(0.08 * Math.sin(t * 3) + 0.03 * motion.swing);
        shape(c, 'M1 14 C-49 7 -38 -45 -24 -62 C-21 -35 10 -36 5 -4Z',
            shade(c, -46, 58, '#ffb14a', '#d53b28'), edge);
        shape(c, 'M-34 -25 Q-34 -44 -25 -58 Q-23 -46 -10 -34 L-19 -35 L-19 -23 L-26 -32Z', cream);
        c.restore();
        legs(c, motion, -22, 15, '#6a343b', ink, ink);
        oval(c, -5, -43, 34, 25, shade(c, -68, 50, '#ff9236', '#d34323'), edge);
        shape(c, 'M-12 -57 L-2 -37 L0 -42 L10 -24 Q25 -30 27 -44 L24 -58Z', cream);
        c.save();
        c.translate(17, -84);
        c.rotate(-0.085 + 0.04 * Math.sin(t * 2));
        for (const side of [-1, 1]) {
            c.save();
            c.scale(side, 1);
            shape(c, 'M10 -22 L29 -51 Q37 -60 33 -8Z', '#ed572c', edge);
            shape(c, 'M16 -20 L29 -43 L28 -13Z', '#703649');
            c.restore();
        }
        shape(c, 'M-42 7 C-28 -1 -36 -33 1 -33 C34 -33 30 -6 41 6 Q32 27 10 36 Q-20 29 -42 7Z',
            shade(c, -33, 69, '#ffac3c', '#ed4925'), edge);
        shape(c, 'M-39 7 Q-20 -1 11 15 Q30 -1 39 6 Q31 24 10 34 Q-21 25 -39 7Z', cream);
        eye(c, -8, -2, t, 1.04); eye(c, 24, -3, t, 0.95);
        smile(c, 11, 15, ink);
        c.restore();
    }

    function penguin(c, motion, t) {
        const gold = '#ffac31', edge = '#242141';
        for (const side of [-1, 1]) {
            const lift = 8 * Math.max(0, side * motion.lift);
            oval(c, side * (16 + motion.swing * 11), -6 + motion.rise - lift, 17, 6, gold, edge, -lift * 0.036);
        }
        c.save();
        c.rotate(0.09 * motion.swing);
        oval(c, 32, -55, 11, 29, '#293359', edge, -0.65 + motion.swing * 0.3);
        oval(c, 0, -49, 38, 45, shade(c, -94, 90, '#53658a', '#26244d'), edge);
        oval(c, 7, -43, 28, 34, shade(c, -77, 65, white, '#cce5fb'));
        oval(c, -32, -50, 11, 28, '#354770', edge, 0.48 - motion.swing * 0.36);
        oval(c, 3, -96, 38, 35, shade(c, -130, 68, '#53658a', '#242345'), edge);
        shape(c, 'M-25 -86 C-25 -111 -3 -121 9 -103 C23 -122 37 -108 36 -88 C35 -58 -25 -55 -25 -86Z', white);
        eye(c, -5, -92, t); eye(c, 24, -92, t, 0.92);
        oval(c, -14, -81, 6, 4, '#ffadab'); oval(c, 30, -82, 5, 3.5, '#ffadab');
        shape(c, 'M1 -84 Q10 -93 22 -85 Q11 -72 1 -84Z', gold, '#a95136', 2);
        c.translate(-6, -68);
        c.rotate(-0.12);
        shape(c, 'M-5 0 L13 4 L6 40 Q-3 43 -13 36Z', '#da2e48', edge);
        shape(c, 'M-10 24 L8 29 L7 34 L-11 29Z', cream);
        shape(c, 'M-24 -11 Q4 -2 38 -6 Q44 0 38 8 Q3 13 -26 4 Q-31 -5 -24 -11Z',
            shade(c, -10, 20, '#ff735c', '#d41a48'), edge);
        shape(c, 'M-15 -7 L-13 6 M22 -3 L21 8', null, cream, 5);
        c.restore();
    }

    function visitor(draw) {
        return function (c, s, phase, moving, time) {
            const swing = moving ? Math.sin(phase) : 0;
            const lift = moving ? Math.cos(phase) : 0;
            const hop = draw === rabbit ? Math.abs(swing) : 0;
            const rise = draw === rabbit ? 29 * hop : 3 * Math.abs(lift);
            c.save();
            c.scale(s / 100, s / 100);
            c.lineCap = c.lineJoin = 'round';
            oval(c, 0, 0, 56 - 12 * hop, 9, 'rgba(67,89,155,.16)');
            oval(c, 0, -1, 40 - 10 * hop, 5, 'rgba(43,52,119,.16)');
            c.translate(0, -rise);
            draw(c, { swing, lift, hop, rise }, time);
            c.restore();
        };
    }

    return {
        deer: visitor(deer), rabbit: visitor(rabbit), dog: visitor(dog),
        cat: visitor(cat), fox: visitor(fox), penguin: visitor(penguin)
    };
})();
