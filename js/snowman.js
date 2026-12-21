/**
 * Winter Builder • snowman illustrations. Everything uses the same local
 * coordinates in the scene and in the wardrobe, including the patterns.
 * One drawing unit is 1/100 of the scene's scale. Feet rest on y = 0.
 */
window.SB.Snowman = (() => {
    'use strict';
    const ink = '#202745', ice = '#83b4db', white = '#fffdf2';
    const gold = ['#fff09a','#ffbd32','#d97a20'];
    const tomato = ['#ff7661','#eb3544','#a01843'];
    const mint = ['#69eee0','#12aeb2','#10617d'];
    const violet = ['#bd85ff','#8343cd','#502982'];
    const navy = ['#4d5987','#2a345d','#171d39'];
    const paths = new Map();

    // Cache only constant vector outlines. Never retain a frame or context.
    function path(d) {
        if (!paths.has(d)) paths.set(d, new Path2D(d));
        return paths.get(d);
    }
    function paint(c, shape, fill, stroke, width = 3) {
        if (fill) { c.fillStyle = fill; c.fill(shape); }
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(shape); }
    }
    function shape(c, d, ...colors) { paint(c, path(d), ...colors); }
    function line(c, d, color, width) { shape(c, d, null, color, width); }
    function oval(c, x, y, rx, ry, ...colors) {
        const p = new Path2D();
        p.ellipse(x,y,rx,ry,0,0,Math.PI * 2);
        paint(c,p,...colors);
    }
    function ramp(c, a, b, colors, horizontal = false) {
        const g = horizontal ? c.createLinearGradient(a,0,b,0) : c.createLinearGradient(0,a,0,b);
        colors.forEach((col,i) => g.addColorStop(i / (colors.length-1),col));
        return g;
    }
    function move(c, x, y, rot = 0, sx = 1, sy = sx) {
        c.save(); c.translate(x,y); c.rotate(rot); c.scale(sx,sy);
    }
    function star(c,x,y,r,fill,edge) {
        move(c,x,y,0,r/10);
        shape(c,'M0 -10 L3 -4 L10 -3 L5 2 L6 9 L0 6 L-6 9 L-5 2 L-10 -3 L-3 -4Z',fill,edge,1.5);
        c.restore();
    }
    function heart(c,x,y,r,color) {
        move(c,x,y,0,r/10);
        shape(c,'M0 9 Q-14 0 -9 -6 Q-5 -11 0 -6 Q6 -11 9 -6 Q14 0 0 9',color);
        c.restore();
    }
    function flake(c,x,y,r,fill) {
        move(c,x,y,0,r/10);
        for (let i=0;i<6;i++) {
            line(c,'M0 0V-10 M-3 -8 L0 -5 L3 -8',fill,1.6);
            c.rotate(Math.PI/3);
        }
        c.restore();
    }

    function ball(c, x,y,rx,ry) {
        move(c,x,y,0,rx/100,ry/100);
        const g = c.createRadialGradient(-34,-44,12,-20,-32,141);
        ['#ffffff','#f6fcff','#e5f5ff','#badff8','#94bde9','#ceeafd']
            .forEach((color,i) => g.addColorStop([0,.43,.68,.85,.96,1][i],color));
        oval(c,0,0,100,100,g,ice,2.1);
        line(c,'M-86 -24 Q-80 -51 -53 -71','#ffffffd9',6);
        line(c,'M-44 -76 L-38 -79','#ffffffd9',5);
        line(c,'M69 62 Q54 78 36 84','#ffffff68',3);
        for (const [a,b,r] of [[-79,34,2],[-72,39,1],[-56,67,2],[61,48,2.2],[72,39,1.4],[67,38,1],[27,81,2],[-20,81,1.5],[-30,75,2.7]]) {
            oval(c,a,b,r,r,'#fff9');
        }
        c.restore();
    }
    function eye(c,x,y,closed,up) {
        move(c,x,y);
        if (closed) {
            line(c, up?'M-11 2 Q0 -13 11 2':'M-11 0 Q0 12 11 -1',ink,5);
        } else {
            oval(c,0,0,10,13,ramp(c,-10,13,['#141c37','#202442','#435985']), '#14203c',1.8);
            oval(c,-3.2,-5,3.9,4.2,'white');
            oval(c,3.2,4.4,1.7,1.9,'#a9e4ff');
        }
        c.restore();
    }
    function face(c,expr,t,hatOn) {
        const blink = (t + 1.5) % 5.2 < .13;
        for (const side of [-1,1]) {
            move(c,side*49,13,side*-.18);
            const blush = c.createRadialGradient(0,0,0,0,0,24);
            blush.addColorStop(0,'#ff8088da'); blush.addColorStop(.6,'#ff899ca3'); blush.addColorStop(1,'#ffa7b100');
            move(c,0,0,0,1,.64);
            oval(c,0,0,24,24,blush);
            c.restore();
            oval(c,-5,-2,2.6,1.7,'#fff9');
            oval(c,1,-3,1.6,1,'#fffa');
            c.restore();
        }
        if (expr==='cool') {
            line(c,'M-74 -21 Q0 -16 74 -21',ink,7);
            for (const side of [-1,1]) {
                move(c,side*36,-14);
                shape(c,'M-25 -6 Q-31 21 -6 21 L5 21 Q25 22 25 -6Z',ramp(c,-6,21,['#192849','#294581','#1ab3ca']),ink,5);
                line(c,'M-5 -2 L-14 9 M5 -2 L-2 7','#bbecff',3);
                c.restore();
            }
        } else {
            for (const s of [-1,1]) {
                move(c,32*s,-12);
                if (expr==='love') heart(c,0,0,15,'#ed3361');
                else eye(c,0,0, blink || expr==='sleepy' || expr==='laugh' || (expr==='wink' && s<0), expr!=='sleepy');
                if (!hatOn && expr!=='sleepy' && expr!=='laugh') {
                    move(c,0,expr==='surprised'?-25:-21,0,s,1);
                    line(c,'M-8 -1 Q0 -6 10 1','#384362',3.5);
                    c.restore();
                }
                c.restore();
            }
        }
        if (expr==='surprised') oval(c,0,32,10,12,ink);
        else if (expr==='sleepy') line(c,'M-13 29 Q0 40 13 29',ink,4);
        else if (expr==='cool' || expr==='wink') {
            line(c,'M-22 29 Q5 45 27 22',ink,5);
            line(c,'M22 21 L31 25',ink,3.5);
        } else if (expr==='silly') {
            shape(c,'M-16 31 Q-17 53 -4 54 Q7 53 8 35Z','#ff657a',ink,3);
            line(c,'M-6 35 L-7 44','#bc3151',2);
            line(c,'M-32 20 C-11 46 15 25 29 31',ink,5);
        } else {
            move(c,0,0,0,1,expr==='laugh'?1.16:1);
            shape(c,'M-29 22 Q-1 33 29 22 C21 54 -20 54 -29 22Z',ink,ink,3);
            shape(c,'M-16 38 Q-2 28 16 37 Q0 50 -16 38','#ff8190');
            line(c,'M-33 25 Q-32 20 -26 20 M26 20 Q32 20 33 25',ink,3);
            c.restore();
        }
    }

    function nose(c,style) {
        move(c,0,8,0,.91);
        oval(c,3,5,17,12,'#7b668f36');
        if (style==='carrot' || style==='candy') {
            const candy = style==='candy';
            const d = 'M-11 1 Q-12 -12 1 -13 Q20 -12 50 -4 Q56 -1 50 2 Q24 12 2 12 Q-10 12 -11 1Z';
            shape(c,d,ramp(c,-12,12,candy?[white,'#ffe6dc','#f5b8b8']:['#ffdc64','#ff9829','#ef5a0c']),'#cb5421',2);
            c.save(); c.clip(path(d));
            if (candy) line(c,'M9 -16 L-3 15 M27 -15 L15 15 M43 -13 L31 16','#e42949',8);
            else line(c,'M11 -13 Q14 -8 12 -4 M24 10 L26 4 M37 -8 L38 -4','#d95a1e',2);
            line(c,'M-4 -5 Q-2 -8 4 -8','#fff7b6',3);
            c.restore();
        } else if (style==='star') star(c,0,0,17,'#ffcb25','#e88116');
        else if (style==='pinecone') {
            oval(c,0,0,13,15,'#8a452d','#542b24',2);
            line(c,'M-10 -6 Q-6 1 0 -6 Q6 1 10 -6 M-12 1 Q-6 7 -4 1 Q0 8 4 1 Q8 7 12 1 M-7 8 Q0 15 7 8','#e79852',3);
        } else {
            const berry = style==='berry';
            oval(c,0,0,13,13,ramp(c,-13,13,berry?tomato:navy),berry?'#a31936':ink,2);
            oval(c,-4,-5,4,3,'#fffd');
            if (!berry) for (const x of [-4,4]) oval(c,x,2,1.8,2,'#091327');
        }
        c.restore();
    }

    function pom(c,x,y,r) {
        move(c,x,y,0,r/20);
        for (let i=0;i<11;i++) {
            c.rotate(Math.PI*2/11);
            oval(c,14,0,7,8,'#d0e7fe');
        }
        oval(c,-1,-1,18,18,'#fefdf6');
        oval(c,-6,-8,8,7,'white');
        c.restore();
    }

    // Hat origin is the upper forehead. A curved brim follows the head.
    function hat(c,style) {
        move(c,0,-49,style==='cowboy' ? .11 : -.085);
        const band='M-83 -14 Q-81 -22 -70 -22 Q0 -16 70 -22 Q81 -22 83 -14 L85 2 Q84 11 74 11 Q0 19 -74 11 Q-84 11 -85 2Z';
        const brim='M-94 -8 Q-12 0 94 -8 Q104 0 95 9 Q0 23 -95 9 Q-103 2 -94 -8Z';
        const cap='M-76 -9 C-73 -114 69 -114 76 -9Z';
        const dark = ramp(c,-96,73,navy,true);
        if (style!=='phones') oval(c,0,7,70,13,'#40547a33');
        if (style==='top') {
            shape(c,'M-59 1 L-68 -85 Q-67 -94 -58 -94 Q-6 -87 59 -94 Q67 -94 67 -85 L59 1Z',dark,ink);
            line(c,'M-52 -75L-48 -41','#8495bc',5);
            shape(c,'M-61 -35 Q0 -25 61 -35 L59 3 L-59 3Z',ramp(c,-60,64,tomato,true));
            shape(c,brim,dark,ink);
            move(c,41,-20,.06);
            for (const side of [-1,1]) {
                move(c,0,0,side*.5,side,1);
                shape(c,'M0 0 Q-2 -16 8 -17 L8 -25 L15 -21 L25 -32 L24 -16 Q30 -16 30 -14 L22 -8 L24 -3Z','#34bb80','#126961',2);
                c.restore();
            }
            oval(c,-4,-4,7,7,'#ff434e','#aa213c',2); oval(c,6,1,7,7,'#f83155','#aa213c',2);
            c.restore();
        } else if (style==='bobble' || style==='bear' || style==='elf') {
            const bear = style==='bear', elf = style==='elf';
            const wool = bear?['#fcda93','#d28748','#984f33']:elf?['#4bdf8b','#1ab485','#076b69']:tomato;
            if (bear) for (const s of [-1,1]) {
                oval(c,s*54,-60,24,25,'#b06537','#874628');
                oval(c,s*54,-60,15,16,'#ffae91');
            }
            if (elf) {
                shape(c,'M-77 0 Q-71 -95 17 -93 Q68 -94 98 -43 Q73 -51 61 -35 Q80 -20 75 0Z',ramp(c,-66,60,wool,true),'#0b6950');
                pom(c,98,-43,18);
            } else {
                shape(c,cap,ramp(c,-64,64,wool,true),wool[2],2.5);
                if (bear) {
                    oval(c,0,-40,20,13,'#ffe4af');
                    oval(c,0,-44,8,5,ink);
                    for(const s of [-1,1]) oval(c,s*30,-47,5,6,ink);
                } else {
                    pom(c,0,-88,22);
                    line(c,'M-59 -56 Q0 -47 59 -56 M-70 -31 Q0 -24 70 -31','#ffcd99',2);
                    for (let i=-2;i<=2;i++) {
                        const y=-39-i*i;
                        if (i%2===0) flake(c,i*24,y,9,white);
                        else heart(c,i*24,y,7,white);
                    }
                }
            }
            shape(c,band,ramp(c,-85,85,elf?tomato:bear?wool:['#fffdf1','#fff9ea','#c4d9eb'],true),elf?'#a31a41':bear?wool[2]:'#9ebad4',2);
            for(let i=-9;i<=9;i++) {
                move(c,i*8.4,-4-.055*i*i,i*.016);
                line(c,'M0 -9V12',elf||bear?'#6e293147':'#8aa7c14d',2.7); c.restore();
            }
        } else if (style==='crown') {
            shape(c,'M-63 1 L-76 -64 L-37 -34 L0 -90 L37 -34 L76 -64 L63 1 Q0 19 -63 1Z',ramp(c,-74,5,gold),'#bf6516');
            for(const x of [-75,0,75]) oval(c,x,x?-64:-90,8,8,'#ffdd53','#c66b12',2);
            line(c,'M-60 -9Q0 4 60 -9','#ffef9d',8);
            for(const s of [-1,1]) oval(c,s*45,-24,8,9,'#06c6d0',white,2);
            shape(c,'M0 -54L16 -33L0 -14L-16 -33Z','#f02c69',white);
            line(c,'M0 -47L-8 -35','#ffb1cc',3);
        } else if (style==='cowboy') {
            shape(c,'M-70 1 Q-62 -84 -42 -82 Q0 -61 42 -82 Q62 -84 70 1Z',ramp(c,-71,70,['#f3b765','#bf6b31','#87412d'],true),'#6b3727');
            line(c,'M-59 -23Q0 -11 59 -23','#6a3829',17);
            shape(c,'M-110 -33 Q0 12 110 -33 Q110 22 0 15 Q-110 22 -110 -33Z','#e39244','#6e3525');
            star(c,0,-16,19,'#ffe072','#8e4921');
        } else if (style==='bucket') {
            shape(c,'M-76 0 L-56 -84 Q0 -95 56 -84 L76 0Z',ramp(c,-64,64,mint,true),'#0d557a');
            line(c,'M-46 -71L-56 -26','#cbffff99',7);
            shape(c,brim,'#18a7ba','#12637b');
            line(c,'M-69 -30 C-136 4 -64 44 -34 16','#354c72',5);
            oval(c,-65,-33,9,9,'#f8fcff','#38566c');
            flake(c,7,-44,24,white);
        } else if (style==='wizard') {
            shape(c,'M-78 0 Q-31 -119 48 -113 Q28 -97 77 0Z',ramp(c,-70,63,violet,true),'#542187');
            star(c,26,-78,13,'#ffe476'); star(c,-20,-46,16,'#ffdf47'); star(c,31,-36,10,white);
            shape(c,brim,'#7e40c5','#422579');
        } else if (style==='phones') {
            line(c,'M-86 44 C-104 -101 104 -101 86 44',ink,16);
            line(c,'M-86 44 C-104 -101 104 -101 86 44','#e753aa',9);
            for(const s of [-1,1]) {
                oval(c,s*82,40,19,35,ink);
                oval(c,s*91,40,15,31,ramp(c,12,65,['#ffa5df','#db4da6','#a03789']),'#771f70');
                oval(c,s*94,40,7,17,'#ffd4ed');
            }
        } else if (style==='pirate') {
            shape(c,'M-78 4 Q-122 -56 -83 -54 Q-48 -49 -34 -79 Q0 -115 34 -79 Q48 -49 83 -54 Q122 -56 78 4Z',dark,ink);
            line(c,'M-87 -41Q-41 -39 -25 -72Q0 -96 25 -72Q41 -39 87 -41','#ffd36e',5);
            shape(c,band,ramp(c,-85,85,tomato,true),'#971c30');
            oval(c,0,-52,18,15,white); oval(c,0,-40,10,6,white);
            for (const x of [-7,7]) oval(c,x,-52,5,5,ink);
        } else if (style==='chef') {
            shape(c,'M-66 4 L-68 -33 C-124 -50 -83 -110 -40 -88 C-23 -129 29 -130 41 -88 C95 -110 117 -41 69 -33 L66 4Z',ramp(c,-73,76,['#d7eeff','white','#b3d5f3'],true),ice);
            line(c,'M-30 -62L-22 -23 M33 -62 L24 -23','#a7caec',5);
            shape(c,band,white,ice);
        } else { // aviator helmet and goggles
            shape(c,cap,ramp(c,-76,76,['#c8804a','#a85e36','#733a2a'],true),'#61372c');
            for (const s of [-1,1]) {
                oval(c,78*s,8,14,36,'#ce8547','#754731');
                oval(c,32*s,-22,35,28,'#ffd386','#582e27');
                oval(c,32*s,-22,27,21,ramp(c,-41,1,['#293768','#56deee']),ink,2);
                move(c,32*s,-22); line(c,'M-14 2L-4 -10 M-7 9L7 -8','#e0ffff',4); c.restore();
            }
        }
        c.restore();
    }

    function scarf(c,style) {
        if (style==='bow') {
            for(const s of [-1,1]) {
                move(c,0,0,0,s,1);
                shape(c,'M0 0 C46 -33 53 -43 56 -6 Q65 46 0 5Z',ramp(c,-28,23,tomato),'#9a2049');
                line(c,'M14 1L33 -5','#9a2049',3); c.restore();
            }
            oval(c,0,1,16,16,'#fa4c5b','#991f48');
            return;
        }
        const palette = {red:tomato, teal:mint, purple:violet, sunny:gold, plaid:['#6bced0','#197b89','#144465'],
            candy:['#fff6ee','#fffaf0','#e8bdbd'], blue:['#64b9ff','#3960db','#292984']}[style] || tomato;
        const tail='M-69 -3 Q-95 38 -81 95 Q-61 106 -44 96 Q-53 52 -33 1Z';
        const wrap='M-82 -14 Q-80 -27 -65 -24 Q-9 -8 64 -24 Q82 -27 85 -10 L86 3 Q87 17 70 20 Q4 39 -70 16 Q-87 12 -86 -1Z';
        for(let i=0;i<8;i++) {
            move(c,-80+i*5,93+5*Math.sin(Math.PI*i/7),-.12);
            line(c,'M0 0V14',i%2?palette[2]:palette[1],4); c.restore();
        }
        for(const piece of [tail,wrap]) {
            const vertical = piece===tail;
            const left = vertical?-86:-82, right = vertical?-40:86;
            move(c,1,5);
            shape(c,piece,'#243d6240'); c.restore();
            shape(c,piece,ramp(c,left,right,[palette[2],palette[1],palette[0],palette[1],palette[2]],true),palette[2],2);
            c.save(); c.clip(path(piece));
            if (style==='red'||style==='candy'||style==='plaid'||style==='blue') {
                const color = style==='candy'?'#ee3650': style==='plaid'?'#13435e99':white;
                for(let j=-4;j<5;j++) {
                    if(vertical) move(c,-64,30*j+22,Math.PI/2+.06);
                    else move(c,j*31,0,.24+j*.12);
                    line(c,'M0 -44V44',color,style==='red'?10:15);
                    if (style==='plaid'||style==='blue') {
                        line(c,'M0 -44V44','#ffcf5c',2);
                        line(c,'M-20 0H20','#17355188',14);
                    }
                    c.restore();
                }
            } else {
                for(let j=-2;j<=2;j++) {
                    const x=vertical?-65:j*32, y=vertical?50+j*32:7-j*j*2;
                    if (style==='teal') flake(c,x,y,12,white);
                    else if (style==='sunny') heart(c,x,y,10,'#ca4324');
                    else star(c,x,y,11,'#ffe695');
                }
            }
            if (!vertical) {
                line(c,'M-81 -17 Q-10 3 83 -19','#ffffff75',4);
                line(c,'M-84 10 Q-14 39 85 9','#43285335',9);
            }
            c.restore();
        }
    }

    function buttons(c,style) {
        const colors=[tomato,gold,mint];
        for(let i=0;i<3;i++) {
            move(c,[2,0,-2][i],i*36);
            oval(c,1,4,13,13,'#44548945');
            if(style==='stars') star(c,0,0,16,'#ffce38','#bb620e');
            else if(style==='hearts') heart(c,0,0,14,'#e92f53');
            else if(style==='flakes') {
                oval(c,0,0,14,14,'#218bd2','#116b9e',1.5); flake(c,0,0,10,white);
            } else {
                const palette=style==='rainbow'?colors[i]:style==='gold'?gold:navy;
                oval(c,0,0,12,12,ramp(c,-12,12,palette),palette[2],2);
                if(style!=='coal') for(const x of [-4,4]) oval(c,x,1,2,2,'#462537ab');
                else oval(c,-3,-5,4,2.5,'#d5f1ffb5');
            }
            c.restore();
        }
    }

    function mitten(c,style) {
        const palette = {red:tomato,striped:mint,spotted:violet,gloves:navy,stars:gold,hearts:['#ffafd7','#ed5195','#b12a6e'],
                         ice:['#80ccff','#187fda','#1f438d'],paws:['#ffcd8c','#d7884b','#934837']}[style] || tomato;
        const d = style==='gloves'
            ? 'M-20 5 L-29 -22 Q-34 -42 -17 -30V-48 Q-15 -61 -7 -52 L-7 -60 Q-2 -72 5 -60 L6 -52 Q16 -65 17 -48 L17 -43 Q28 -51 26 -35 L20 5Z'
            : 'M-19 4 C-24 -16 -44 -16 -39 -32 Q-36 -42 -23 -36 C-29 -74 23 -79 26 -42 Q29 -23 18 4Z';
        shape(c,d,ramp(c,-31,21,palette,true),palette[2],2.6);
        c.save(); c.clip(path(d));
        if(style==='striped') line(c,'M-27 -51 L35 -32 M-30 -33 L29 -15',white,8);
        if(style==='spotted') for(let y=-55;y<0;y+=16) for(let x=-24;x<=26;x+=18) oval(c,x+y%3*6,y,4,4,white);
        if(style==='red'||style==='ice') flake(c,1,-32,14,white);
        if(style==='stars') star(c,1,-32,15,'#cb4029');
        if(style==='hearts') heart(c,1,-32,14,white);
        if(style==='paws') {
            oval(c,1,-25,11,9,'#592b29');
            for(const x of [-10,1,12]) oval(c,x,-43+Math.abs(x*.4),4,5,'#592b29');
        }
        line(c,'M-16 -44 Q-13 -56 -3 -57','#ffffff80',4);
        c.restore();
        shape(c,'M-24 -9 Q0 -5 24 -9 Q30 -5 26 10 Q0 16 -26 10 Q-30 -5 -24 -9Z',ramp(c,-24,26,['#fff','#fff7dc','#cddcea'],true),'#95a5c4',2);
        for(let i=-20;i<=20;i+=7) {
            move(c,i,0);
            line(c,'M0 -3V8','#9cabc488',2); c.restore();
        }
    }

    const poses = {waving:[.25,-.85], cheering:[-.73,-.73],relaxed:[.62,.62],pointing:[.44,-.12]};
    function arm(c,side,pose,glove,t) {
        const waving = pose==='waving' && side===1;
        const angle = poses[pose][side===1?1:0];
        move(c,side*73,-211,0,side,1);
        c.rotate(angle);
        const twig = 'M-8 0 L53 6 L112 0';
        line(c,twig,'#5a2d28',14); line(c,twig,'#915135',9);
        line(c,'M10 -3 L52 3 L76 1','#daa365',3);
        line(c,'M58 5 L76 23','#6a392c',7);
        c.translate(110,0);
        c.rotate((waving ? .18*Math.sin(t*3.4):0)-.18);
        if (glove) {
            c.rotate(Math.PI/2);
            mitten(c,glove);
        } else {
            const fork='M-6 0 L27 -22 M0 0 L41 1 M13 0 L28 17';
            line(c,fork,'#633226',9); line(c,fork,'#a96738',5);
        }
        c.restore();
    }

    function draw(c,x,y,u,st,t,wiggle,reduced) {
        move(c,x,y,wiggle,u/100);
        c.lineCap='round'; c.lineJoin='round';
        const style = k => st[k] && st[k].style;
        // Pop each new piece into place around its own anchor, once.
        function part(key,py,drawPart) {
            if (!st[key]) return;
            const age = Math.min(1,Math.max(0,(t-st[key].t0)/.38));
            const pop = !reduced && age<1 ? 1+(1-age)**3*(3*age-1) : 1;
            move(c,0,py,0,Math.max(.01,pop)); drawPart(); c.restore();
        }
        if(st.bottom) {
            oval(c,0,-4,148,22,'#31579829');
            oval(c,0,-4,110,14,'#22448833');
        }
        part('bottom',-91,()=>ball(c,0,0,121,94));
        if(st.arms) {
            for(const s of [-1,1]) arm(c,s,style('arms'),style('mittens'),reduced?0:t);
        }
        part('middle',-210,()=>{
            oval(c,0,70,64,16,'#779ede69');
            ball(c,0,0,97,85);
        });
        part('buttons',-222,()=>buttons(c,style('buttons')));
        part('head',-338,()=>{
            oval(c,0,66,59,17,'#749ac958');
            ball(c,0,0,83,77);
        });
        part('face',-338,()=>face(c,style('expression') || 'happy',reduced?0:t,st.hat && style('hat')!=='phones'));
        part('nose',-338,()=>nose(c,style('nose')));
        part('hat',-338,()=>hat(c,style('hat')));
        part('scarf',-266,()=>scarf(c,style('scarf')));
        c.restore();
    }

    function thumb(c,w,h,step,style) {
        c.fillStyle=ramp(c,0,h,['#accff4','#e3f5ff']);
        c.fillRect(0,0,w,h);
        move(c,w/2,h/2,0,h/180);
        c.lineJoin='round'; c.lineCap='round';
        if(step==='arms') {
            move(c,0,107,0,.49);
            for (const side of [-1,1]) arm(c,side,style,null,0);
            ball(c,0,-210,97,85); c.restore();
        } else if(step==='mittens') {
            move(c,0,51,.35,1.85); mitten(c,style); c.restore();
        } else if(step==='buttons') {
            move(c,0,-45,0,1.13); buttons(c,style); c.restore();
        } else if(step==='scarf') {
            move(c,0,style==='bow'?0:-42,0,style==='bow'?1.8:1.1);
            scarf(c,style); c.restore();
        } else if(step==='buddy') {
            move(c,0,80); SB.Visitors[style](c,96,0,false,0); c.restore();
        } else if(step==='hat') {
            move(c,0,32,0,.69); ball(c,0,0,83,77);
            face(c,'happy',0,true); hat(c,style); c.restore();
        } else if(step==='nose') {
            move(c,style==='carrot'||style==='candy'?-53:0,-19,0,3.15);
            nose(c,style); c.restore();
        } else {
            ball(c,0,0,83,77); face(c,style,0);
        }
        c.restore();
    }
    return { draw, thumb };
})();
