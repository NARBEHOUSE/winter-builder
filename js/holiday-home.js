/** Winter Builder • build a house or trim a tree. Coordinates are relative
 * to the center of the base. Thumbnails use the same painted pieces. */
window.SB.HolidayHomes = (() => {
    'use strict';

    const ink = '#242848', snow = '#fffdf4';
    const gold = ['#fff49b', '#ffc338', '#e67b1e'];
    const red = ['#ff7961', '#e52f49', '#a11540'];
    const green = ['#4ad69b', '#068669', '#134859'];
    const blue = ['#75ecff', '#2f99ea', '#294589'];
    const pink = ['#ffb8cc', '#f4509b', '#9b265b'];
    const violet = ['#d5a3ff', '#934ddb', '#543078'];
    const frosty = ['#ffffff', '#daefff', '#92bde6'];

    function step(id, name, options, crop) {
        return { id, name, crop, options: Object.entries(options).map(([id, name]) => ({ id, name })) };
    }

    const houses = [
        step('walls', 'House', { cabin:'Log Cabin', mint:'Townhouse', cookie:'Gingerbread', fort:'Castle' }, [0,-234,774]),
        step('roof', 'Roof', { berry:'Red Tiles', ice:'Icicles', honey:'Golden Roof', pine:'Snowy Roof' }, [0,-321,425]),
        step('windows', 'Windows', { round:'Round', arched:'Arches', shutters:'Shutters', fancy:'Stained Glass' }, [-104,-112,202]),
        step('door', 'Door', { red:'Red Door', blue:'Blue Door', green:'Double Door', purple:'Fairy Door' }, [0,-80,249]),
        step('wreath', 'Door Decoration', { holly:'Wreath', ribbon:'Velvet Bow', bells:'Bells', candy:'Peppermint' }, [0,-93,148]),
        step('hanging', 'Ornaments', { glass:'Glass Balls', hearts:'Hearts', stars:'Gold Stars', flakes:'Snowflakes' }, [0,-176,216]),
        step('rooflights', 'House Lights', { rainbow:'Rainbow', amber:'Golden', frost:'Ice Blue', festive:'Red & Green' }, [-94,-291,310]),
        step('yard', 'Yard Snowmen', { classic:'Classic', chef:'Chef', royal:'Royal', pair:'Snow Twins' }, [-106,-76,277])
    ];
    const trees = [
        step('fir', 'Tree', { fir:'Evergreen', blue:'Blue Spruce', snow:'Snowy Pine', rose:'Pink Fir' }, [0,-211,690]),
        step('base', 'Tree Stand', { basket:'Basket', tub:'Red Tin', drum:'Drum', pot:'Star Pot' }, [0,-43,182]),
        step('garland', 'Garland', { ribbon:'Gold Ribbon', twist:'Candy Stripe', beads:'Pearls', plum:'Violet Silk' }, [0,-210,264]),
        step('treelights', 'Tree Lights', { rainbow:'Rainbow', amber:'Golden', frost:'Ice Blue', festive:'Red & Green' }, [0,-212,230]),
        step('ornaments', 'Ornaments', { glass:'Glass Balls', stars:'Gold Stars', hearts:'Hearts', candy:'Candy Canes' }, [0,-163,212]),
        step('topper', 'Tree Topper', { star:'Star', angel:'Angel', bow:'Red Bow', flake:'Snowflake' }, [0,-443,185]),
        step('gifts', 'Presents', { classic:'Christmas', ocean:'Ocean', berry:'Berry', rainbow:'Rainbow' }, [-108,-51,226])
    ];

    function move(c, x, y, size=1, rotation=0) {
        c.save(); c.translate(x,y); c.scale(size,size); c.rotate(rotation);
    }
    function gradient(c, y, end, colors, horizontal=false) {
        const g = horizontal ? c.createLinearGradient(y,0,end,0) : c.createLinearGradient(0,y,0,end);
        colors.forEach((v,i) => g.addColorStop(i/(colors.length-1),v));
        return g;
    }
    function paint(c, p, fill, border, width=2.6) {
        if (fill) { c.fillStyle = fill; c.fill(p); }
        if (border) { c.strokeStyle = border; c.lineWidth = width; c.stroke(p); }
    }
    function shape(c, d, ...style) { paint(c,new Path2D(d),...style); }
    function line(c, d, color, width) { shape(c,d,null,color,width); }
    function oval(c, x, y, rx, ry, ...style) {
        const p = new Path2D(); p.ellipse(x,y,rx,ry,0,0,Math.PI*2); paint(c,p,...style);
    }
    function box(c, x, y, w, h, r, ...style) {
        const p = new Path2D(); p.roundRect(x,y,w,h,r); paint(c,p,...style);
    }
    function glow(c, x, y, r, color) {
        const g = c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,color+'9a'); g.addColorStop(1,color+'00');
        oval(c,x,y,r,r,g);
    }
    function star(c, x, y, r) {
        move(c,x,y,r/16);
        shape(c,'M0 -16 L5 -6 16 -5 8 3 10 14 0 9 -10 14 -8 3 -16 -5 -5 -6Z',gradient(c,-16,14,gold),'#954628',1.6);
        shape(c,'M0 -15 L0 0 -5 -6 M0 0 L15 -5 8 3 M0 0 L9 13 0 9 M0 0 L-9 13 -8 3 M0 0 L-15 -5 -5 -6','#fff6b4a8');
        c.restore();
    }
    function flake(c, x, y, r) {
        move(c,x,y,r/16);
        for (const [color, width] of [['#2679a5',5],[snow,2.8]]) {
            for (let i=0; i<6; i++) {
                line(c,'M0 0V-15 M-4 -12L0 -8 4 -12',color,width);
                c.rotate(Math.PI/3);
            }
        }
        oval(c,0,0,3,3,'#7fe5ff');
        c.restore();
    }
    function bow(c, x, y, r, palette=red) {
        move(c,x,y,r/30);
        for (let i=0; i<2; i++) {
            shape(c,'M0 0 Q-8 20 -23 21 L-17 14 -26 12 Q-10 9 -7 -4Z',palette[1],palette[2],2.1);
            shape(c,'M0 0 Q-33 -29 -30 -6 Q-32 20 0 4Z',gradient(c,-16,10,palette),palette[2],2.2);
            shape(c,'M-5 2Q-26 -8 -26 5Q-18 7 -5 2',palette[2]);
            line(c,'M-25 -11 Q-21 -14 -14 -9','#ffffff96',2.3);
            c.scale(-1,1);
        }
        box(c,-7,-6,14,14,5,gradient(c,-6,8,palette),palette[2],2);
        c.restore();
    }
    function ornament(c, x, y, type, index, size=1) {
        move(c,x,y,size);
        box(c,-4,-18,8,7,1,gradient(c,-4,4,gold,true),'#995137',1.2);
        if (type==='stars') star(c,0,0,16);
        if (type==='flakes') flake(c,0,0,15);
        if (type==='hearts') {
            shape(c,'M0 -9 C-16 -27 -26 -3 0 14 C26 -3 16 -27 0 -9Z',gradient(c,-13,13,pink),'#9c1e46',1.8);
            line(c,'M-11 -6Q-10 -11 -6 -10',snow,2.8);
        }
        if (type==='glass') {
            const color = [red,blue,gold,pink,violet][index%5];
            oval(c,0,0,14,14,gradient(c,-14,12,color),ink,1.6);
            line(c,'M-13 -1 Q-3 4 13 -1','#ffdda2',3);
            line(c,'M-9 -5 Q-8 -9 -4 -9','#fff8dc',3);
            oval(c,6,8,2,1.5,'#ffffff9a');
        }
        if (type==='candy') {
            c.rotate(.38);
            const cane = 'M-5 14V-7C-5 -18 8 -18 8 -7';
            line(c,cane,'#932049',11);
            line(c,cane,snow,8.7);
            line(c,'M-8 9l6 -3 M-8 0l6 -3 M-8 -9l6 -1 M1 -17v5 M5 -8l5 -3','#fa3553',3.7);
        }
        c.restore();
    }
    function bulb(c, x, y, style, i, t) {
        const colors = {
            rainbow:['#ff434d','#46ed9c','#ffcc34','#4deaff','#f367dc'],
            amber:['#ffba32','#fff671'], frost:['#52baff','#53fdff','#eafcff'], festive:['#f3314f','#58ed6e']
        }[style];
        const tone = colors[i%colors.length];
        glow(c,x,y,18+3*Math.sin(t*2.2+i),tone);
        oval(c,x,y,5.3,6.1,tone,'#fff7c696',1.2);
        oval(c,x-1,y-1.7,2.4,2.5,'#fffceb');
    }

    // Houses share a front porch and window anchors. Each roofline is a
    // list of eaves so tiles, icicles and lights follow the actual house.
    const styles = {
        cabin: { walls:['#ffbf67','#c86b37','#803b37'], eaves:[[[-188,-214],[0,-389],[188,-214]]] },
        mint: { walls:['#84f5de','#28a4a4','#155978'], eaves:[[[-188,-218],[-124,-364],[73,-364],[188,-218]]] },
        cookie: { walls:['#ffdf88','#cf7138','#9b4141'], eaves:[[[-186,-214],[-107,-254],[-43,-322],[0,-399],[43,-322],[107,-254],[186,-214]]] },
        fort: { walls:['#e0dbff','#a590df','#5944a9'], eaves:[[[-78,-245],[0,-331],[78,-245]],[[-184,-300],[-124,-407],[-64,-300]],[[64,-300],[124,-407],[184,-300]]] }
    };
    function houseBody(c, id) {
        const spec = styles[id], wall = gradient(c,-317,-14,spec.walls);
        oval(c,0,-16,211,15,'#214e9936');
        oval(c,0,-16,177,10,'#243f795b');
        if (id==='cabin' || id==='mint') {
            box(c,88,-380,45,129,4,'#ac424b',ink,4);
            for (let k=0;k<5;k++) line(c,`M89 ${-363+k*18}h42`,'#782f43',2);
            box(c,81,-390,59,21,6,'#96464a',ink,3.5);
            box(c,78,-394,65,13,6,snow,'#9fc2e6',1.7);
        }
        const tops = {
            cabin:'M-169 -220L0 -380 169 -220',
            mint:'M-169 -225L-117 -361H70L169 -225',
            cookie:'M-169 -219Q-55 -276 0 -392Q55 -276 169 -219',
            fort:'M-169 -296H-80V-235L0 -324 80 -235V-296H169'
        };
        const outline = new Path2D(tops[id]+'V-19H-169Z');
        paint(c,outline,wall,ink,5);
        c.save();
        c.clip(outline);
        for (let k=0; k<15; k++) {
            const y = -30 - k*25;
            if (id==='cookie') {
                for (let x=-152; x<167; x+=31) oval(c,x+((k%2)*9),y,2.2,2.8,'#8d333342');
            } else {
                line(c,`M-169 ${y}h338`,'#3017364f',id==='cabin'?5:2);
                line(c,`M-169 ${y-21}h338`,'#fffcc84d',3.2);
                if (id==='fort') {
                    for (let x=-152; x<169; x+=48) line(c,`M${x+(k%2)*24} ${y}v-25`,'#3d327340',2);
                }
            }
        }
        c.restore();
        for (const side of [-1,1]) {
            move(c,0,0);
            c.scale(side,1);
            if (id==='cabin') {
                for (let k=0;k<8;k++) {
                    oval(c,161,-43-k*25,13,12,'#f9ad57','#8e4333',2.4);
                    oval(c,161,-43-k*25,6,5,null,'#cc7036',2);
                }
            } else if (id==='fort') {
                box(c,81,-296,87,270,1,'#ede6ff27','#58478b',3);
                box(c,75,-237,98,16,4,'#d6cdff','#665693',3);
                box(c,115,-284,18,35,9,'#ffcd57','#523c79',3);
            } else {
                box(c,150,-222,18,201,6,id==='cookie'?'#f3545c':'#ccfcf6',ink,2.8);
                if (id==='cookie') {
                    for (let n=0; n<7; n++) line(c,`M154 ${-38-n*26}l10 -8`,snow,9);
                }
            }
            c.restore();
        }
        box(c,-176,-36,352,21,5,'#7a4850',ink,3.4);
        box(c,-176,-37,352,10,5,snow);
        if (id!=='mint') porthole(c,0,id==='fort'?-258:-277,id==='fort'?21:27);
        for (const x of [-127,116,149]) oval(c,x,-17,31,7,'#f5faff');
    }
    function porthole(c,x,y,r) {
        move(c,x,y,r/28);
        oval(c,0,0,30,30,snow,ink,3.2);
        oval(c,0,0,24,24,gradient(c,-23,24,['#fffac1','#ffae2a']),'#a64c33',3);
        line(c,'M0 -23V23M-23 0H23','#9c4a36',4);
        glow(c,0,0,51,'#ffc349');
        c.restore();
    }
    function eaveDetails(c, points, styles, t) {
        const {roof,rooflights, walls} = styles;
        const color = { berry:red, pine:green, ice:blue, honey:gold }[roof];
        const edge = new Path2D();
        points.forEach(([x,y],i) => i ? edge.lineTo(x,y) : edge.moveTo(x,y));
        if (roof) {
            paint(c,edge,null,ink,33);
            paint(c,edge,null,color[2],27);
            paint(c,edge,null,color[1],18);
            paint(c,edge,null,color[0],9);
            c.save();
            c.translate(0,-14);
            paint(c,edge,null,'#82add2',roof==='pine'?19:10);
            c.translate(0,-3);
            paint(c,edge,null,snow,roof==='pine'?18:9);
            c.restore();
        }
        if (rooflights) {
            c.save(); c.translate(0,13); paint(c,edge,null,'#253657',3.6); c.restore();
        }
        let n=0;
        for (let j=1;j<points.length;j++) {
            const [ax,ay]=points[j-1], [bx,by]=points[j];
            const count = Math.ceil(Math.hypot(bx-ax,by-ay)/23);
            for (let i=0;i<count;i++,n++) {
                const f = (i+.5)/count, x = ax+(bx-ax)*f, y = ay+(by-ay)*f;
                if (roof==='ice') {
                    move(c,x,y);
                    shape(c,`M-7 8L0 ${30+12*Math.sin(n*4)} 7 8Z`,gradient(c,8,27,['#88cffc',snow]),'#4b8ebe',1.8);
                    c.restore();
                } else if (roof==='pine') oval(c,x,y-14,12,13,snow);
                else if (roof && walls==='cookie') {
                    oval(c,x,y-5,8,8,[red,blue,green,gold][n%4][1],snow,2.1);
                } else if (roof) {
                    move(c,x,y,1,Math.atan2(by-ay,bx-ax));
                    line(c,'M-1 -4v12',color[2],3.3); c.restore();
                }
                if (rooflights) bulb(c,x,y+15,rooflights,n,t);
            }
        }
    }
    function houseRoof(c,s,t) {
        const color = { berry:red, pine:green, ice:blue, honey:gold }[s.roof];
        if (s.walls==='mint' || s.walls==='fort') {
            for (const e of styles[s.walls].eaves) {
                if (s.walls==='fort' && e[0][0]===-78) continue;
                const d = 'M'+e.map(p=>p.join(' ')).join('L')+'Z';
                const p = new Path2D(d);
                paint(c,p,gradient(c,e[1][1],e[0][1],color||['#b0f3fd','#178e9e']),ink,4);
                c.save(); c.clip(p);
                for (let i=0; i<7; i++) {
                    line(c,`M-170 ${e[1][1]+i*21}h350`,'#341e4245',3);
                    line(c,`M-170 ${e[1][1]+i*21+3}h350`,'#ffffff6b',3);
                }
                c.restore();
            }
            if (s.walls==='fort') {
                for (const side of [-124,124]) {
                    box(c,side-55,-307,110,12,5,snow,ink,2.8);
                    line(c,`M${side} -415v-47`,ink,4);
                    shape(c,`M${side} -462 q15 -11 40 0l-9 8 9 7q-22 -7 -40 0Z`,'#ef395c',ink,2.1);
                    oval(c,side,-464,5,5,'#ffcd31','#81433f',2);
                }
            } else {
                for (const x of [-73,37]) {
                    move(c,x,-272);
                    shape(c,'M-38 30V-11L0 -49 38 -11V30Z','#59cbbb',ink,3);
                    line(c,'M-44 -8L0 -51 44 -8',ink,14);
                    line(c,'M-44 -10L0 -53 44 -10',snow,9);
                    porthole(c,0,0,22); c.restore();
                }
            }
        }
        if (s.walls==='cookie') {
            for (const side of [-1,1]) {
                c.save();
                c.scale(side,1);
                const icing = 'M0 -343 Q3 -315 29 -300 Q25 -277 61 -269 Q62 -245 95 -239 Q96 -221 138 -214';
                line(c,icing,'#9e5534',10);
                line(c,icing,snow,7);
                for (const [x,y] of [[30,-299],[60,-268],[95,-238],[138,-214]]) {
                    oval(c,x,y,5,5,'#ffe258',snow,2);
                }
                c.restore();
            }
        }
        for (const e of styles[s.walls].eaves) eaveDetails(c,e,s,t);
    }

    function windowPane(c,x,style) {
        move(c,x,-112);
        const glass = {
            round:'M0 -36 A36 36 0 1 1 -.01 -36Z',
            arched:'M-28 39V-13 A28 28 0 0 1 28 -13V39Z',
            shutters:'M-25 -34H25V34H-25Z',
            fancy:'M-32 16V-19L0 -42 32 -19V16L0 39Z'
        }[style];
        if (style==='shutters') {
            for (const x of [-46,31]) {
                box(c,x,-36,15,73,4,'#2c957c',ink,2.4);
                for (let k=0;k<5;k++) line(c,`M${x+3} ${k*12-24}h9`,'#134e59',2);
            }
        }
        glow(c,0,0,79,'#ffb334');
        shape(c,glass,null,ink,15);
        shape(c,glass,gradient(c,-39,35,['#fffaca','#ffd15e','#ff843c']),snow,9);
        if (style==='fancy') {
            shape(c,'M0 -41L15 -11 0 12 -15 -11Z','#ff718b','#7c4158',3);
            shape(c,'M-30 15L0 12 30 15 0 39Z','#61eeed','#705777',3);
            line(c,'M-15 -11L-30 -18M15 -11L30 -18','#884258',3);
        } else {
            line(c,style==='arched'?'M-27 -13H27M0 -40V37M-26 12H26':'M-26 0H26M0 -32V32','#a45042',4);
            if (style==='round') line(c,'M-34 0H34M0 -35V35','#a45042',4);
        }
        glow(c,0,0,48,'#ffd251');
        line(c,'M-17 -9l7 -9','#fff9ca',3.5);
        box(c,-43,41,86,11,4,'#90434a',ink,2.4);
        box(c,-45,39,90,8,4,snow);
        c.restore();
    }
    function frontDoor(c,style) {
        const palette = {red,blue,green,purple:violet}[style];
        const d = {
            red:'M-38 -21V-118Q-38 -131 -25 -131H25Q38 -131 38 -118V-21Z',
            green:'M-42 -20V-110Q0 -145 42 -110V-20Z',
            blue:'M-38 -20V-94A38 38 0 0 1 38 -94V-20Z',
            purple:'M-38 -20Q-56 -102 0 -140Q56 -102 38 -20Z'
        }[style];
        shape(c,d,null,ink,18);
        shape(c,d,gradient(c,-130,-20,palette),snow,11);
        shape(c,d,null,palette[2],2.3);
        if (style==='green') line(c,'M0 -125V-23',ink,4);
        for(const side of [-1,1]) {
            box(c,side===1?6:-30,-56,24,28,3,null,palette[2],3);
            if (side<0 || style==='green') oval(c,side*(style==='green'?10:27),-65,5,5,gradient(c,-70,-60,gold),'#753d39',2);
        }
        box(c,-57,-22,114,12,4,'#b36b57',ink,2.4);
        box(c,-62,-17,124,10,4,snow,'#875551',2.5);
    }
    function decoration(c,id) {
        move(c,0,-93);
        if(id==='holly') {
            oval(c,0,0,22,22,null,'#18384c',16);
            for (let i=0; i<16; i++) {
                oval(c,0,-21,6,8,i%2?'#178551':'#4cc367');
                if (i%3===0) oval(c,-2,-22,3,3,'#ff3a4c','#a21e31',1.2);
                c.rotate(Math.PI/8);
            }
            bow(c,0,-20,17);
        } else if(id==='ribbon') {
            bow(c,0,0,37,frosty);
            bow(c,0,0,32);
        } else if(id==='bells') {
            for (const sign of [-1,1]) {
                move(c,sign*11,2,1,-sign*.46);
                oval(c,0,17,6,6,'#fba720','#a84431',2);
                shape(c,'M-16 14Q-10 9 -10 0Q-10 -13 0 -13Q10 -13 10 0Q11 10 16 14Z',gradient(c,-12,16,gold),'#944224',2);
                line(c,'M-12 9H12','#cd7427',2); c.restore();
            }
            bow(c,0,-14,18);
        } else {
            oval(c,0,0,26,26,snow,'#9e2342',2.2);
            for(let i=0;i<8;i++) {
                shape(c,'M0 0Q18 -5 25 0L23 9Q17 -1 0 0','#e42243');
                c.rotate(Math.PI/4);
            }
            line(c,'M-19 -8Q-16 -15 -10 -17','#ffffffce',4);
        }
        c.restore();
    }
    function yardSnowmen(c,style,t) {
        const looks = {
            classic:['happy','top','red','red','coal'],
            chef:['laugh','chef','blue','striped','hearts'],
            royal:['love','crown','purple','stars','gold'],
            pair:['wink','bobble','teal','ice','flakes']
        };
        function add(x,u,look) {
            const [expression,hat,scarf,mittens,buttons] = looks[look];
            const parts = {bottom:true,middle:true,head:true,face:true,expression,nose:'carrot',hat,arms:'waving',mittens,scarf,buttons};
            const state = Object.fromEntries(Object.entries(parts).map(([k,style])=>[k,{style}]));
            SB.Snowman.draw(c,x,-6,u,state,t,0,true);
        }
        if (style==='pair') { add(-161,20,'pair'); add(-76,18,'classic'); }
        else add(-144,29,style);
    }
    function house(c,s,t=0) {
        if (!s.walls) return;
        c.save(); c.lineJoin=c.lineCap='round';
        houseBody(c,s.walls);
        houseRoof(c,s,t);
        if (s.windows) for (const x of [-104,104]) windowPane(c,x,s.windows);
        if (s.door) frontDoor(c,s.door);
        if (s.wreath) decoration(c,s.wreath);
        if (s.hanging) {
            c.save(); c.translate(0,-6);
            const cord = 'M-164 -195Q-81 -171 0 -195Q81 -171 164 -195';
            line(c,cord,'#1e4f48',10); line(c,cord,'#2ca371',6);
            for (let i=-4;i<=4;i++) {
                const y = -170+12*(1-(Math.abs(i)/2-1)**2);
                line(c,`M${i*37} ${y-25}v10`,'#ffde88',2);
                ornament(c,i*37,y,s.hanging,i+4,.97);
            }
            c.restore();
        }
        if (s.yard) yardSnowmen(c,s.yard,t);
        c.restore();
    }

    // The four rows share branch anchors with the draped decorations.
    const branches = [[-315,68],[-241,104],[-167,143],[-93,183]];
    function evergreen(c,id) {
        const palette = {
            fir:['#63e594','#06a77d','#036c60','#103753'],
            blue:['#87f4ef','#1ab1cc','#1477a9','#28387e'],
            rose:['#ffd4e2','#fc84ba','#d5539e','#71346e'],
            snow:['#c0ffe8','#53bcab','#187e80','#163e63']
        }[id];
        oval(c,0,-13,179,12,'#2351a538');
        oval(c,0,-12,101,9,'#1d497c4f');
        box(c,-22,-142,44,131,6,gradient(c,-22,22,['#885036','#d1844b','#79402e'],true),ink,3.2);
        line(c,'M-11 -66V-18 M7 -52V-23','#643e41',3.5);
        for (let i=branches.length-1;i>=0;i--) {
            const [y,w]=branches[i];
            move(c,0,y);
            c.scale(w/100,i===0?1:1.3);
            const bough = 'M-4 -95 Q0 -107 4 -95 Q27 -41 96 -4 C110 4 91 17 69 11 Q57 27 30 16 Q2 37 -27 16 Q-48 26 -66 12 C-93 19 -109 4 -96 -4 Q-29 -44 -4 -95Z';
            shape(c,bough,gradient(c,-88,22,palette),palette[3],3.5);
            shape(c,'M-4 -95 Q0 -107 4 -95 Q35 -36 95 -4 Q63 -9 27 -51 Q44 -16 71 -3 Q45 -2 12 -42 Q17 -14 36 2 Q12 0 0 -27 Q-8 -4 -38 2 Q-14 -16 -11 -41 Q-37 -7 -70 -3 Q-38 -22 -31 -47 Q-59 -14 -93 -3 Q-31 -42 -4 -95',palette[0]+'65');
            shape(c,'M-97 0Q-76 11 -62 -2 Q-46 13 -28 6 Q-2 23 27 5 Q40 11 63 0 Q77 11 98 0Q93 15 66 9 Q58 24 30 13 Q0 33 -27 13 Q-48 24 -65 10 Q-89 17 -97 0',palette[3]+'aa');
            if(id==='snow') {
                shape(c,'M-96 -5 Q-64 -22 -49 -40 Q-59 -20 -73 -14 Q-47 -19 -28 -28 Q-27 -20 -42 -12 Q-14 -15 0 -28 Q14 -15 42 -12 Q27 -20 28 -28 Q47 -19 73 -14 Q59 -20 49 -40 Q64 -22 96 -5 Q109 7 70 4 Q48 17 32 9 Q0 25 -27 9 Q-41 18 -66 5 Q-107 12 -96 -5',gradient(c,-18,14,frosty),'#a0cce4',1.8);
            }
            for(const side of [-1,1]) {
                c.save(); c.scale(side,1);
                line(c,'M5 -61 Q15 -43 27 -35 M39 -34L50 -25 M16 -23L23 -16','#f5fff454',2.6);
                c.restore();
            }
            c.restore();
        }
    }
    function treeStand(c,id) {
        move(c,0,-6);
        oval(c,0,-2,60,5,'#20274554');
        const color = {basket:['#ffe5a2','#df8843','#924739'],tub:red,drum:blue,pot:violet}[id];
        const stand = id==='drum'?'M-48 -64H48V-2H-48Z':'M-55 -67H55L44 -3Q0 3 -44 -3Z';
        shape(c,stand,gradient(c,-48,53,[color[2],color[0],color[1],color[2]],true),ink,3.7);
        if (id==='basket') {
            for (let i=0;i<4;i++) line(c,`M${-50+i*2} ${-55+i*14}q45 7 ${100-i*4} 0`,'#885137',4);
            for (let i=-2;i<3;i++) line(c,`M${i*21} -59l${-i*4} 50`,'#eed7a3',4.5);
        } else if (id==='tub') {
            flake(c,0,-31,20);
            line(c,'M-40 -46L-36 -19 M-33 -45L-32 -36','#fff9bc9c',4);
        } else if (id==='pot') star(c,0,-32,21);
        else {
            line(c,'M-47 -57L-23 -8 0 -57 23 -8 47 -57',snow,4.5);
            box(c,-51,-11,102,10,3,gradient(c,-11,-1,gold),ink,2.6);
        }
        box(c,-58,-72,116,16,5,gradient(c,-72,-56,id==='drum'?gold:color),ink,3.2);
        c.restore();
    }
    function trim(c,s,t) {
        let n=0;
        branches.forEach(([bottom,w],i)=>{
            const half = w*.76-10, y=bottom-48;
            const sweep = `M${-half} ${y} Q0 ${y+38} ${half} ${y}`;
            if(s.garland==='beads') {
                line(c,sweep,'#42568b',4);
                const count=Math.round(half/5);
                for(let j=0;j<=count;j++) {
                    const p=j*2/count-1;
                    oval(c,half*p,y+19*(1-p*p),5.3,5.3,snow,'#84b3d9',1.6);
                }
            } else if(s.garland) {
                const palette = {ribbon:gold,twist:red,plum:violet}[s.garland];
                line(c,sweep,palette[2],14);
                line(c,sweep,gradient(c,y,y+22,palette),11);
                if (s.garland==='twist') {
                    c.save(); c.setLineDash([10,11]); line(c,sweep,snow,8); c.restore();
                } else {
                    c.save(); c.translate(0,-2); line(c,sweep,'#fff6d2ba',2); c.restore();
                }
            }
            if (s.treelights) {
                c.save(); c.translate(0,9); line(c,sweep,'#0d444c',2.3); c.restore();
                const lamps=4+2*i;
                for(let j=0;j<lamps;j++) {
                    const p=j*2/(lamps-1)-1;
                    bulb(c,half*p,y+12+19*(1-p*p),s.treelights,n++,t);
                }
            }
            if (s.ornaments) {
                const balls = i+2, spacing = (w*.72-10)*2/(balls-1);
                for(let j=0;j<balls;j++) {
                    const x=spacing*(j-(balls-1)/2), y=bottom+7-15*(x/w)**2;
                    line(c,`M${x} ${y-24}v12`,'#ffea9d',1.9);
                    ornament(c,x,y,s.ornaments,i*2+j,1);
                }
            }
        });
    }
    function topper(c,style,t) {
        move(c,0,-444);
        glow(c,0,0,45+Math.sin(t)*2,'#ffe278');
        box(c,-5,7,10,27,3,gradient(c,-6,6,gold,true),'#aa6323',1.7);
        if(style==='star') star(c,0,0,42);
        if(style==='bow') bow(c,0,0,53);
        if(style==='flake') flake(c,0,0,35);
        if(style==='angel') {
            for(const side of [-1,1]) {
                c.save(); c.scale(side,1);
                shape(c,'M0 8 C33 -34 57 -11 38 0 Q42 19 17 18Z',gradient(c,-16,17,frosty),'#456b9a',2.2);
                c.restore();
            }
            shape(c,'M-6 -1L-24 32Q0 41 24 32L6 -1Z',gradient(c,-4,38,gold),'#97543a',2.4);
            oval(c,0,-12,21,19,'#ac5634',ink,2.3);
            oval(c,0,-10,16,15,'#ffc68d','#8d5340',2);
            for(const x of [-6,6]) oval(c,x,-11,2.4,2.9,ink);
            line(c,'M-4 -5Q0 -1 4 -5','#8b4339',2);
            oval(c,0,-33,18,6,null,'#ffca2c',5);
            oval(c,0,-33,18,6,null,'#fff8a7',2);
            star(c,0,18,10);
        }
        c.restore();
    }
    function gifts(c,style) {
        const colors = {classic:[red,green,gold,red], ocean:[blue,green,blue,green], berry:[violet,pink,pink,violet], rainbow:[gold,pink,blue,green]}[style];
        for (const [x,y,w,h,i] of [[-135,-11,74,64,0],[118,-14,82,67,1],[-78,-5,65,43,2],[69,-4,55,43,3]]) {
            const color=colors[i], ribbon = color===gold ? red : style==='ocean' ? frosty : gold;
            move(c,x,y);
            oval(c,0,0,w*.62,4,'#253b6555');
            box(c,-w/2,-h,w,h,4,gradient(c,-h,0,color),ink,2.6);
            for (const side of [-1,1]) {
                if(i%2) star(c,side*w*.28,-h*.42,w*.08);
                else flake(c,side*w*.29,-h*.4,w*.115);
            }
            box(c,-w/2-3,-h,w+6,12,3,color[1],ink,2.5);
            box(c,-6,-h,12,h,1,gradient(c,-6,6,ribbon,true));
            bow(c,0,-h,w*.37,ribbon);
            c.restore();
        }
    }
    function tree(c,s,t=0) {
        if(!s.fir) return;
        c.save(); c.lineJoin=c.lineCap='round';
        evergreen(c,s.fir);
        if(s.base) treeStand(c,s.base);
        trim(c,s,t);
        if(s.topper) topper(c,s.topper,t);
        if(s.gifts) gifts(c,s.gifts);
        c.restore();
    }

    return { house: {name:'House', steps:houses, draw:house}, tree: {name:'Christmas Tree', steps:trees, draw:tree} };
})();
