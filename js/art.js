/** The stage, choice previews, snowfall and finish celebration. */
window.SB = window.SB || {};

SB.Art = (function () {
    'use strict';

    const TAU = Math.PI * 2;
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reduceMotion.matches;

    /** Every choice, with the words shown on its button and said when it goes on. */
    const snow = {
        scene: [
            { id: 'night', name: 'Starry Night', line: 'Starry night.' },
            { id: 'forest', name: 'Forest', line: 'A snowy forest.' },
            { id: 'home', name: 'Home', line: 'In front of a home.' },
            { id: 'pond', name: 'Frozen Pond', line: 'A frozen pond.' },
            { id: 'mountains', name: 'Snowy Mountains', line: 'Snowy mountains.' },
            { id: 'aurora', name: 'Northern Lights', line: 'Under the northern lights.' },
            { id: 'candy', name: 'Candy Land', line: 'A candy village.' },
            { id: 'sunset', name: 'Sunset', line: 'A snowy sunset.' }
        ],
        expression: [
            { id: 'happy', name: 'Happy', line: 'A happy face.' },
            { id: 'surprised', name: 'Surprised', line: 'A surprised face.' },
            { id: 'silly', name: 'Silly', line: 'A silly face.' },
            { id: 'sleepy', name: 'Sleepy', line: 'A sleepy face.' },
            { id: 'cool', name: 'Cool', line: 'A cool face.' },
            { id: 'wink', name: 'Winking', line: 'A wink.' },
            { id: 'love', name: 'Heart Eyes', line: 'Heart eyes.' },
            { id: 'laugh', name: 'Laughing', line: 'A laughing face.' }
        ],
        nose: [
            { id: 'carrot', name: 'Carrot', line: 'Carrot nose.' },
            { id: 'button', name: 'Button', line: 'Button nose.' },
            { id: 'pinecone', name: 'Pinecone', line: 'Pinecone nose.' },
            { id: 'berry', name: 'Red Berry', line: 'Red berry nose.' },
            { id: 'star', name: 'Star', line: 'A star nose.' },
            { id: 'candy', name: 'Peppermint', line: 'A peppermint nose.' }
        ],
        hat: [
            { id: 'top', name: 'Top Hat', line: 'Top hat.' },
            { id: 'bobble', name: 'Bobble Hat', line: 'Bobble hat.' },
            { id: 'cowboy', name: 'Cowboy Hat', line: 'Cowboy hat.' },
            { id: 'crown', name: 'Crown', line: 'A crown.' },
            { id: 'bucket', name: 'Bucket', line: 'A bucket hat.' },
            { id: 'bear', name: 'Bear Hat', line: 'A bear hat.' },
            { id: 'wizard', name: 'Wizard Hat', line: 'A wizard hat.' },
            { id: 'phones', name: 'Earmuffs', line: 'Pink earmuffs.' },
            { id: 'elf', name: 'Elf Hat', line: 'An elf hat.' },
            { id: 'pirate', name: 'Pirate Hat', line: 'A pirate hat.' },
            { id: 'chef', name: 'Chef Hat', line: 'A chef hat.' },
            { id: 'aviator', name: 'Aviator', line: 'An aviator helmet.' }
        ],
        scarf: [
            { id: 'red', name: 'Red Stripes', line: 'A red striped scarf.' },
            { id: 'teal', name: 'Snowflakes', line: 'A teal snowflake scarf.' },
            { id: 'purple', name: 'Starlight', line: 'A purple star scarf.' },
            { id: 'sunny', name: 'Sunshine', line: 'A yellow heart scarf.' },
            { id: 'plaid', name: 'Plaid', line: 'A plaid scarf.' },
            { id: 'blue', name: 'Blue Stripes', line: 'A blue striped scarf.' },
            { id: 'candy', name: 'Candy Cane', line: 'A candy cane scarf.' },
            { id: 'bow', name: 'Bow Tie', line: 'A red bow tie.' }
        ],
        buttons: [
            { id: 'coal', name: 'Coal', line: 'Coal buttons.' },
            { id: 'stars', name: 'Stars', line: 'Star buttons.' },
            { id: 'rainbow', name: 'Rainbow', line: 'Rainbow buttons.' },
            { id: 'hearts', name: 'Hearts', line: 'Heart buttons.' },
            { id: 'flakes', name: 'Snowflakes', line: 'Snowflake buttons.' },
            { id: 'gold', name: 'Gold', line: 'Gold buttons.' }
        ],
        arms: [
            { id: 'waving', name: 'Waving', line: 'Waving arms.' },
            { id: 'cheering', name: 'Cheering', line: 'Cheering arms.' },
            { id: 'relaxed', name: 'Relaxed', line: 'Relaxed arms.' },
            { id: 'pointing', name: 'Pointing', line: 'Pointing arms.' }
        ],
        mittens: [
            { id: 'red', name: 'Red Mittens', line: 'Red mittens.' },
            { id: 'striped', name: 'Striped Mittens', line: 'Striped mittens.' },
            { id: 'spotted', name: 'Spotted Mittens', line: 'Spotted mittens.' },
            { id: 'gloves', name: 'Knitted Gloves', line: 'Knitted gloves.' },
            { id: 'stars', name: 'Stars', line: 'Star mittens.' },
            { id: 'hearts', name: 'Hearts', line: 'Pink heart mittens.' },
            { id: 'paws', name: 'Bear Paws', line: 'Bear paw mittens.' },
            { id: 'ice', name: 'Blue Ice', line: 'Blue ice mittens.' }
        ],
        buddy: [
            { id: 'rabbit', name: 'Rabbit', line: 'A rabbit buddy.' },
            { id: 'fox', name: 'Fox', line: 'A fox buddy.' },
            { id: 'penguin', name: 'Penguin', line: 'A penguin buddy.' },
            { id: 'deer', name: 'Deer', line: 'A deer buddy.' },
            { id: 'dog', name: 'Dog', line: 'A dog buddy.' },
            { id: 'cat', name: 'Cat', line: 'A cat buddy.' }
        ]
    };

    const names = {
        bottom:'Bottom Snowball', middle:'Middle Snowball', head:'Head', face:'Face',
        expression:'Face', nose:'Nose', hat:'Hat', scarf:'Scarf', buttons:'Buttons', arms:'Arms', mittens:'Mittens'
    };
    const snowman = {
        name:'Snowman',
        steps:Object.entries(names).map(([id,name])=>({id,name,options:snow[id]}))
    };
    // Share scenes, gallery and buddy behavior. Craft-specific options stay
    // scoped to their craft even if e.g. two outfits have the same step name.
    SB.Crafts = {
        snowman,
        gingerbread:SB.HolidayFriends.gingerbread,
        tree:SB.HolidayHomes.tree,
        house:SB.HolidayHomes.house,
        reindeer:SB.HolidayFriends.reindeer,
        globe:SB.Globe
    };
    for (const craft of Object.values(SB.Crafts)) {
        craft.options = {scene:snow.scene, buddy:snow.buddy};
        craft.sample = {};
        for (const step of craft.steps) {
            if (step.options) {
                craft.options[step.id] = step.options.map(o => ({line:o.name+'.',...o}));
            }
            craft.sample[step.id] = step.options ? step.options[0].id : true;
        }
    }
    Object.assign(snowman.sample,{hat:'bobble',scarf:'teal'});
    let craft = snowman, OPTIONS = snow;
    function use(id) {
        craft = SB.Crafts[id] || snowman;
        OPTIONS = craft.options;
        if (canvas && !menu) layout();
    }
    function option(step, id) { return (OPTIONS[step] || []).find(o => o.id === id) || null; }

    function starPath(c, x, y, r, rot) {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
            const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
            const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
            if (i) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.closePath();
    }

    function heartPath(c, x, y, s) {
        c.beginPath();
        c.moveTo(x, y + s * 0.35);
        c.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45);
        c.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35);
        c.closePath();
    }

    // --- the main canvas ----------------------------------------------------------------

    let canvas, ctx, W = 0, H = 0, DPR = 1;
    let insetB = 120, insetT = 70;
    let u = 40, cx = 0, groundY = 0, horizon = 0;
    let time = 0, last = 0;

    let st = {};               // the snowman being built
    let preview = null;        // { step, style } while a choice is highlighted
    let shownScene = 'blank', fromScene = 'blank', fadeT0 = -100;
    let flakes = [], confetti = [], hearts = [], animal = null, celebrateT0 = -100;
    const cache = {};
    let menu = false;

    function layout() {
        const tall = W <= H;
        if (menu) {
            // In portrait the title and controls sit above and below the character.
            const available = tall ? H * .42 : H * .82;
            u = Math.min(available / 5.2, W / (tall ? 5.1 : 10));
            cx = W * (tall ? .5 : .72);
            groundY = H * (tall ? .36 : .49) + 2.48 * u;
        } else {
            const space = H - insetB - insetT;
            u = Math.max(6, Math.min(space / 5.55, W / (craft === snowman ? 5.25 : 5.85)));
            cx = W / 2;
            groundY = insetT + space / 2 + 2.45 * u;
        }
        horizon = groundY - Math.max(.95 * u, H * .09);
        Object.keys(cache).forEach(k => delete cache[k]);
    }

    function makeFlakes() {
        const n = reduced ? 18 : Math.round(clamp(W * H / 9000, 40, 150));
        flakes = [];
        for (let i = 0; i < n; i++) {
            flakes.push({ x: Math.random() * W, y: Math.random() * H, r: rand(1.4, 3.6) * Math.max(1, Math.min(W, H) / 700), v: rand(14, 34), ph: rand(0, TAU), sw: rand(8, 22) });
        }
    }

    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        layout();
        makeFlakes();
    }

    function sceneCanvas(id) {
        let cv = cache[id];
        if (cv) return cv;
        cv = document.createElement('canvas');
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        const c = cv.getContext('2d');
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
        SB.Scenes[id].paint(c, W, H, horizon);
        // Two full-size canvases suffice even when crossfading on a 4K display.
        const keys = Object.keys(cache);
        if (keys.length >= 2) delete cache[keys.find(k => k !== fromScene)];
        cache[id] = cv;
        return cv;
    }

    function drawScene(id, alpha) {
        if (alpha <= 0) return;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sceneCanvas(id), 0, 0, W, H);
        ctx.globalAlpha = 1;
    }

    function effectiveState() {
        const s = Object.assign({}, st);
        delete s.scene;
        if (preview && preview.step !== 'scene') s[preview.step] = { style: preview.style, t0: -100 };
        return s;
    }

    function effectiveScene() {
        if (preview && preview.step === 'scene') return preview.style;
        return st.scene ? st.scene.style : 'blank';
    }

    // --- celebration and the visiting animal -----------------------------------------

    // A saved friend stays at the snowman's side. On completion it walks
    // in from offstage, so the same friend appears again in My Snowmen.
    function drawFriend(id) {
        // Keep visitors away from the snowmen on the left side of the yard.
        const side = craft === SB.Crafts.house ? 1 : -1;
        const wide = side === 1 || craft === SB.Crafts.tree;
        const space = W/(2*u);
        const size = wide ? clamp((space-1.86)/1.6,.69,1.08) : 1.05;
        const s = size * u * (id==='deer' ? 1.12 : 1);
        const offset = craft === snowman ? 1.63 : Math.min(wide ? 2.86 : 2.38, space-.75*size);
        const endX = cx + side*offset*u;
        const y = groundY + .09*u;
        const age = time - celebrateT0;
        const entrance = animal && !reduced;
        const progress = entrance ? clamp((age-.3)/1.7,0,1) : 1;
        const startX = side === 1 ? W+s : -s;
        const x = startX + (endX-startX)*progress;
        if (entrance && progress === 1) {
            hearts.push({x:x-side*s*.3, y:y-s*(id==='deer'||id==='rabbit'?1.72:1.48), t0:time});
            SB.Sound.hello();
            animal = null;
        }
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(-side,1);
        SB.Visitors[id](ctx,s,progress*Math.PI*6,progress<1,reduced?0:time);
        ctx.restore();
    }

    const CONFETTI_COLORS = ['#ffffff', '#ffe48a', '#ffc56b', '#ff9fb8', '#9fd8ff', '#bff0d4'];

    /**
     * The celebration fills the whole scene, not just the snowman: a burst
     * from the snowman out to the edges, a popper from each bottom corner,
     * snowflakes and stars drifting down across the full width, and sparkles
     * twinkling all over the sky. Sizes and speeds follow the window, so it
     * covers a phone and a wide screen alike. Reduced motion skips this effect.
     */
    function celebrate(animalId) {
        celebrateT0 = time;
        confetti = [];
        hearts = [];
        animal = null;
        if (reduced) return;
        const n = m => Math.ceil(m * .55);
        const add = function (o) {
            confetti.push(Object.assign({
                rot: rand(0, TAU), vr: rand(-4, 4), s: rand(0.12, 0.22) * u,
                kind: Math.random() < 0.65 ? 'flake' : 'star', color: pick(CONFETTI_COLORS),
                age: 0, delay: 0, k: confetti.length, g: H * 0.2, drag: 0.4, sway: u * 0.6
            }, o));
        };

        // A burst from the snowman, out toward every edge.
        const y0 = groundY - 2.6 * u;
        for (let i = 0; i < n(60); i++) {
            const a = rand(0, TAU), f = rand(0.25, 1);
            add({ x: cx, y: y0, vx: Math.cos(a) * f * W * 0.75, vy: Math.sin(a) * f * H * 0.5 - H * 0.25, life: rand(2.6, 3.6) });
        }
        // A popper from each bottom corner, up and across the scene.
        [-1, 1].forEach(function (side) {
            for (let i = 0; i < n(36); i++) {
                add({ x: side < 0 ? -10 : W + 10, y: groundY, vx: -side * rand(0.15, 0.75) * W * 0.92, vy: -rand(0.75, 1.1) * H, delay: rand(0, 0.25), life: rand(2.8, 3.8) });
            }
        });
        // Snowflakes and stars drifting down over the whole width.
        for (let i = 0; i < n(70); i++) {
            const vy = rand(0.16, 0.28) * H;
            add({ x: rand(0, W), y: -rand(10, 40), vx: 0, vy, g: 0, drag: 1, sway: u * 1.5, delay: rand(0, 2.4), life: (groundY + 40) / vy });
        }
        // Sparkles twinkling all over the sky.
        for (let i = 0; i < n(26); i++) {
            add({
                kind: 'sparkle', x: rand(0.04, 0.96) * W, y: rand(insetT, groundY - 0.5 * u), vx: 0, vy: 0, g: 0, drag: 1, sway: 0, vr: rand(-1, 1),
                s: rand(0.14, 0.26) * u, color: pick(['#ffffff', '#ffe48a', '#fff3b0']), delay: rand(0.1, 3.0), life: rand(0.7, 1.1)
            });
        }
        animal = animalId;
    }

    function updateConfetti(dt) {
        for (const p of confetti) {
            if (p.delay > 0) { p.delay -= dt; continue; }
            p.age += dt;
            const f = Math.pow(p.drag, dt);
            p.vx = p.vx * f + Math.sin(p.age * 3 + p.k) * p.sway * dt;
            p.vy = p.vy * f + p.g * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        }
        confetti = confetti.filter(p => p.age < p.life);
    }

    const EDGE = 'rgba(40, 40, 80, 0.35)';

    function drawConfetti() {
        for (const p of confetti) {
            if (p.delay > 0) continue;
            ctx.save();
            ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            if (p.kind === 'sparkle') {
                // Grows, then shrinks away: a twinkle.
                const r = p.s * Math.sin(Math.PI * clamp(p.age / p.life, 0, 1)), w = r * 0.26;
                ctx.beginPath();
                [[0, -r], [w, -w], [r, 0], [w, w], [0, r], [-w, w], [-r, 0], [-w, -w]].forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
                ctx.closePath();
                ctx.fillStyle = p.color; ctx.fill();
                ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.stroke();
            } else {
                ctx.globalAlpha = clamp((p.life - p.age) / 0.6, 0, 1);
                if (p.kind === 'star') {
                    starPath(ctx, 0, 0, p.s, 0); ctx.fillStyle = p.color; ctx.fill();
                    ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.stroke();
                } else {
                    // A thin dark edge under each flake keeps it visible over snow.
                    const lw = Math.max(1.5, p.s * 0.22);
                    ctx.lineCap = 'round';
                    [[EDGE, lw + 2], [p.color, lw]].forEach(function (pass) {
                        ctx.strokeStyle = pass[0]; ctx.lineWidth = pass[1];
                        for (let i = 0; i < 3; i++) {
                            const a = i * Math.PI / 3;
                            ctx.beginPath(); ctx.moveTo(-Math.cos(a) * p.s, -Math.sin(a) * p.s); ctx.lineTo(Math.cos(a) * p.s, Math.sin(a) * p.s); ctx.stroke();
                        }
                    });
                }
            }
            ctx.restore();
        }
    }

    function drawHearts() {
        hearts = hearts.filter(hh => time - hh.t0 < 1.8);
        for (const hh of hearts) {
            const k = (time - hh.t0) / 1.8;
            ctx.globalAlpha = 1 - k;
            heartPath(ctx, hh.x, hh.y - k*u*.8, u*.32);
            ctx.fillStyle = '#ed3160'; ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    function drawSnowfall(dt) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffffff44';
        ctx.lineWidth = 1;
        for (const f of flakes) {
            if (!reduced) {
                f.y += f.v * dt; f.ph += dt * 0.8;
                if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
            }
            const x = f.x + Math.sin(f.ph) * f.sw;
            ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, TAU); ctx.fill(); ctx.stroke();
        }
    }

    function frame(now) {
        const paused = SB.UI.current() === 'pause' || SB.UI.current() === 'settings';
        // Idle scenes do not need a full-rate redraw. Keep input synchronized
        // with the browser while saving work on high-refresh displays.
        if (now - last < (reduced || paused ? 55 : 1000/45)) {
            requestAnimationFrame(frame);
            return;
        }
        const dt = paused ? 0 : clamp((now - last) / 1000, 0, .06);
        last = now; time += dt;
        const want = effectiveScene();
        if (want !== shownScene) { fromScene = shownScene; shownScene = want; fadeT0 = time; }
        const fade = reduced ? 1 : clamp((time - fadeT0) / .32, 0, 1);
        if (fade < 1) drawScene(fromScene, 1);
        drawScene(shownScene, fade);
        drawSnowfall(dt);
        const ca = time - celebrateT0;
        const wiggle = !reduced && ca < 2.2 ? Math.sin(ca * 8) * .045 * (1 - ca / 2.2) : 0;
        const state = effectiveState();
        if (craft === snowman) {
            SB.Snowman.draw(ctx,cx,groundY,u,state,time,wiggle,reduced);
        } else {
            const styles = {};
            for (const [key,value] of Object.entries(state)) styles[key] = value.style;
            ctx.save();
            ctx.translate(cx,groundY);
            ctx.rotate(wiggle);
            ctx.scale(u/100,u/100);
            drawCraft(ctx,craft,styles,reduced?0:time);
            ctx.restore();
        }
        if (state.buddy) drawFriend(state.buddy.style);
        drawHearts();
        updateConfetti(dt);
        drawConfetti();
        requestAnimationFrame(frame);
    }

    function drawCraft(c,model,styles,t) {
        c.save();
        c.lineJoin = c.lineCap = 'round';
        if (model === snowman) {
            const parts = {};
            for(const [k,style] of Object.entries(styles)) parts[k] = {style};
            SB.Snowman.draw(c,0,0,100,parts,t,0,true);
        } else {
            if (styles[model.steps[0].id] && model!==SB.Crafts.house && model!==SB.Crafts.tree) {
                c.beginPath(); c.ellipse(0,-3,166,17,0,0,TAU);
                c.fillStyle='#34468d45'; c.fill();
            }
            model.draw(c,styles,t);
        }
        c.restore();
    }

    // Full-scene illustrations on the activity picker use actual game art.
    function cover(cv,id,scene) {
        const model = SB.Crafts[id], w = cv.width, h = cv.height;
        const c = cv.getContext('2d');
        SB.Scenes[scene].paint(c,w,h,h*.74);
        c.save();
        c.translate(w/2,h*.934); c.scale(h/560,h/560);
        drawCraft(c,model,model.sample,0);
        c.restore();
    }

    function drawThumb(cv,step,style) {
        const c = cv.getContext('2d');
        if (step === 'scene') SB.Scenes[style].paint(c,cv.width,cv.height,cv.height*.72);
        else if (craft === snowman || step==='buddy') SB.Snowman.thumb(c,cv.width,cv.height,step,style);
        else {
            // Cut out the relevant detail at a consistent scale across choices.
            const part=craft.steps.find(s=>s.id===step);
            const [x,y,w]=part.crop || [0,-245,842];
            const g=c.createLinearGradient(0,0,0,cv.height);
            g.addColorStop(0,'#a6cef6'); g.addColorStop(1,'#e4f6ff');
            c.fillStyle=g;
            c.fillRect(0,0,cv.width,cv.height);
            c.save();
            c.translate(cv.width/2,cv.height/2);
            c.scale(cv.width/w,cv.width/w); c.translate(-x,-y);
            const styles = {};
            for (const key of craft.steps) {
                if (key.id === step) break;
                styles[key.id] = st[key.id]?.style || craft.sample[key.id];
            }
            styles[step]=style;
            drawCraft(c,craft,styles,0);
            c.restore();
        }
    }

    function applyMotion() {
        reduced = SB.Settings.get('motion') === undefined ? reduceMotion.matches : !SB.Settings.get('motion');
        document.getElementById('sb').classList.toggle('still',reduced);
        if (reduced) { animal = null; hearts = []; confetti = []; }
        makeFlakes();
    }

    function init(el) {
        canvas = el;
        ctx = canvas.getContext('2d');
        resize();
        applyMotion();
        reduceMotion.addEventListener("change", applyMotion);
        window.addEventListener('resize', resize);
        last = performance.now();
        requestAnimationFrame(frame);
    }

    return {
        get OPTIONS() { return OPTIONS; },
        use,
        cover,
        option,
        init,
        applyMotion,
        moving: () => !reduced,
        hero: function () {
            use('snowman');
            const styles = { scene:'night', bottom:true, middle:true, head:true, face:true, expression:'happy',
                nose:'carrot', hat:'bobble', arms:'waving', mittens:'red', scarf:'teal', buttons:'coal', buddy:'penguin' };
            const state = {};
            for (const k of Object.keys(styles)) state[k] = { style:styles[k] };
            this.showcase(state);
            menu = true;
            layout();
        },
        /** Room the buttons take at the bottom and the banner at the top, so the snowman fits between. */
        setInsets: function (bottom, top) {
            bottom = Math.round(bottom); top = Math.round(top);
            if (bottom === insetB && top === insetT) return;
            insetB = bottom; insetT = top;
            if (canvas) layout();
        },
        place: function (step, style) { st[step] = { style: style, t0: time }; },
        clear: function () { menu = false; layout(); st = {}; preview = null; animal = null; confetti = []; hearts = []; celebrateT0 = -100; },
        setPreview: function (step, style) { preview = step ? { step, style } : null; },
        celebrate,
        /**
         * Show a finished snowman straight away (behind the main menu, and in
         * My Snowmen). With `fade`, the scene behind it crossfades from the last one.
         */
        showcase: function (state, fade) {
            if (menu) { menu = false; layout(); }
            st = {};
            Object.keys(state).forEach(k => { st[k] = { style: state[k].style, t0: -100 }; });
            preview = null; animal = null; confetti = []; hearts = []; celebrateT0 = -100;
            if (!fade) { shownScene = fromScene = effectiveScene(); fadeT0 = -100; }
        },
        /** The styles of the snowman on screen, for saving: { scene: 'forest', hat: 'crown', ... }. */
        styles: function () {
            const o = {};
            Object.keys(st).forEach(k => { if (typeof st[k].style === 'string') o[k] = st[k].style; });
            return o;
        },
        drawThumb,
        /** What is on screen right now (for testing). */
        stats: function () {
            return { pieces: Object.keys(st), preview, scene: shownScene, animal: animal, confetti: confetti.length, u: Math.round(u), groundY: Math.round(groundY) };
        }
    };
})();
