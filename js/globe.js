/** Miniature scenes inside a snow globe. The glass, snow and lettering-free
 * medallion stay separate so the editor can preview each change immediately. */
window.SB.Globe = (() => {
    'use strict';

    const steps = [
        { id:'stand', name:'Base', crop:[0,-46,392], options:[
            {id:'cherry',name:'Cherry Wood'}, {id:'brass',name:'Brass'}, {id:'ice',name:'Ice Blue'}, {id:'berry',name:'Holly Red'}
        ]},
        { id:'sky', name:'Globe Sky', options:[
            {id:'night',name:'Midnight'}, {id:'aurora',name:'Aurora'}, {id:'rose',name:'Rose'}, {id:'lilac',name:'Lilac'}
        ]},
        { id:'mini', name:'Miniature', crop:[0,-236,455], options:[
            {id:'house',name:'House'}, {id:'snowman',name:'Snowman'}, {id:'tree',name:'Christmas Tree'}, {id:'reindeer',name:'Reindeer'}
        ]},
        { id:'flurry', name:'Snowfall', options:[
            {id:'flakes',name:'Snowflakes'}, {id:'stars',name:'Golden Stars'}, {id:'hearts',name:'Pink Hearts'}, {id:'candy',name:'Confetti'}
        ]},
        { id:'badge', name:'Medallion', crop:[0,-48,190], options:[
            {id:'star',name:'Star'}, {id:'heart',name:'Heart'}, {id:'flake',name:'Snowflake'}, {id:'gem',name:'Emerald'}
        ]}
    ];

    function gradient(c,x,y,x1,y1,colors) {
        const g = c.createLinearGradient(x,y,x1,y1);
        colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
        return g;
    }
    function drawPath(c,p,fill,stroke,width=3) {
        if (fill) { c.fillStyle=fill; c.fill(p); }
        if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p); }
    }
    function circle(c,x,y,r,...rest) {
        const p=new Path2D(); p.arc(x,y,r,0,Math.PI*2); drawPath(c,p,...rest);
    }
    const marks = {
        star:new Path2D('M0 -10 L3 -4 L10 -3 L5 2 L6 9 L0 6 L-6 9 L-5 2 L-10 -3 L-3 -4Z'),
        heart:new Path2D('M0 9 C-22 -6 -5 -14 0 -5 C5 -14 22 -6 0 9'),
        flake:new Path2D('M0 -10V10 M-9 -5L9 5 M-9 5L9 -5 M-3 -8L0 -5L3 -8 M-3 8L0 5L3 8'),
        gem:new Path2D('M-10 -3L-5 -9H5L10 -3L0 10Z')
    };
    function mark(c,id,x,y,r) {
        c.save(); c.translate(x,y); c.scale(r/10,r/10);
        if(id==='flake') drawPath(c,marks.flake,null,'white',2.1);
        else drawPath(c,marks[id],{star:'#ffdd57',heart:'#ff5583',gem:'#23dfb6'}[id],'#fffad5',.8);
        c.restore();
    }
    const glass = new Path2D();
    glass.arc(0,-274,201,0,Math.PI*2);
    const bank=new Path2D('M-215 -131 Q-167 -208 -27 -157 Q22 -143 91 -175 Q155 -207 222 -150 L222 10H-215Z');
    const stand=new Path2D('M-153 -5 Q-167 -6 -161 -24 L-130 -80 Q-151 -90 -125 -106 H125 Q151 -90 130 -80 L161 -24 Q167 -6 153 -5Z');
    const shine=new Path2D('M-176 -306 Q-166 -377 -100 -422');
    const glint=new Path2D('M168 -205 Q144 -146 88 -120');
    const skies={
        night:['#091c53','#2d4797','#7b84d6'], aurora:['#134896','#158b9e','#98e8ca'],
        rose:['#7f346b','#dc6f8d','#ffc17a'], lilac:['#5b318a','#a365dd','#efcfff']
    };
    const metals={
        cherry:['#572c37','#b95a39','#70313b'], brass:['#a05727','#ffe981','#c7782b'],
        ice:['#1c5492','#69e3fe','#226394'], berry:['#981932','#ff425a','#9a2044']
    };
    function miniature(c,id) {
        c.save(); c.translate(0,-147);
        if(id==='snowman') {
            const snow = {bottom:true,middle:true,head:true,face:true,expression:'happy',nose:'carrot',
                hat:'top',arms:'cheering',mittens:'red',scarf:'red',buttons:'coal'};
            const st=Object.fromEntries(Object.entries(snow).map(([k,style])=>[k,{style}]));
            SB.Snowman.draw(c,0,0,53,st,0,0,true);
        } else {
            const craft=SB.Crafts[id];
            c.scale(.56,.56);
            craft.draw(c,craft.sample,0);
        }
        c.restore();
    }
    function draw(c,s,t) {
        if(!s.stand) return;
        c.lineJoin='round'; c.lineCap='round';
        if(s.sky) {
            c.save(); c.clip(glass);
            c.fillStyle=gradient(c,0,-472,0,-90,skies[s.sky]);
            c.fillRect(-210,-478,420,410);
            circle(c,98,-393,27,'#fff5bc');
            for(let i=0;i<42;i++) {
                circle(c,(i*37)%390-195,-460+(i*111)%240,1+i%3,'#ffffffb8');
            }
            drawPath(c,bank,'#e7f6ff');
            if(s.mini) miniature(c,s.mini);
            for(let i=0; s.flurry && i<58; i++) {
                const x=(i*151)%397-193+Math.sin(i+t*.6)*12;
                const y=-478+((i*71+t*(19+(i%8)*4))%412);
                if(Math.abs(x)<92 && y>-368 && y<-155 && i%4) continue;
                if(s.flurry==='candy') circle(c,x,y,3+i%4,['#f94f6e','#fff073','#37f8db','#fff'][i%4]);
                else if(i%3===0 || s.flurry!=='flakes') mark(c,{stars:'star',hearts:'heart',flakes:'flake'}[s.flurry],x,y,5+i%5);
                else circle(c,x,y,2+i%4,'#fff');
            }
            const rim=c.createRadialGradient(0,-274,120,0,-274,201);
            rim.addColorStop(0,'#e4faff00'); rim.addColorStop(.7,'#89dfff22'); rim.addColorStop(1,'#e7faffbb');
            drawPath(c,glass,rim);
            c.restore();
            drawPath(c,glass,null,'#8bcbf6',9);
            drawPath(c,glass,null,'#f6fdff',4);
            drawPath(c,shine,null,'#ffffff9c',12); drawPath(c,glint,null,'#ffffffb0',5);
            circle(c,-77,-436,5,'white');
        }
        drawPath(c,stand,gradient(c,-162,0,162,0,metals[s.stand]),'#5d3b4b');
        for (const [y,w] of [[-90,132],[-74,131],[-21,155]]) {
            c.fillStyle='#ffe599'; c.fillRect(-w,y,w*2,5);
        }
        for(let i=-3;i<=3;i++) if(i) mark(c,'star',i*41,-45,8);
        if(s.badge) {
            circle(c,0,-47,40,'#ffd364','#80452e');
            circle(c,0,-47,32,gradient(c,0,-80,0,-12,['#142e66','#356f9c']),'#fff7cf');
            mark(c,s.badge,0,-47,24);
        }
    }
    return {name:'Snow Globe',steps,draw};
})();
