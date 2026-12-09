{
const stat=document.getElementById("gstat");
const DEFS='<defs>'
+'<linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#46627d"/><stop offset=".45" stop-color="#1c2938"/><stop offset="1" stop-color="#0a0f17"/></linearGradient>'
+'<linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#f2caa4"/><stop offset="1" stop-color="#a06c48"/></linearGradient>'
+'<linearGradient id="sv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2caa4"/><stop offset="1" stop-color="#a06c48"/></linearGradient>'
+'<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc96"/><stop offset=".5" stop-color="#c9963a"/><stop offset="1" stop-color="#6e4a14"/></linearGradient>'
+'<linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b4"/><stop offset=".5" stop-color="#d4a548"/><stop offset=".52" stop-color="#a87a2a"/><stop offset="1" stop-color="#6e4a14"/></linearGradient>'
+'<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#34a3ad"/><stop offset=".5" stop-color="#1f6f78"/><stop offset="1" stop-color="#0c3a41"/></linearGradient>'
+'<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3360"/><stop offset=".5" stop-color="#221430"/><stop offset="1" stop-color="#0a0510"/></linearGradient>'
+'<linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#0d4a86" stop-opacity=".2"/><stop offset=".55" stop-color="#1f8fd0"/><stop offset=".85" stop-color="#5fd4ec"/><stop offset="1" stop-color="#f2fdff"/></linearGradient>'
+'<linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#b5673a"/><stop offset="1" stop-color="#5a2c14"/></linearGradient>'
+'</defs>';
const O='stroke="#0b0808" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const svg=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+DEFS+'<g '+O+'>'+body+'</g></svg>';
const TEX={
h_torso:svg(120,160,
 ''
+'<path d="M56 38 L68 38 L70 54 L54 54 Z" fill="#a06c48"/>'
+'<path d="M42 52 Q62 44 84 52 L86 80 L80 106 L46 106 L40 80 Z" fill="url(#a)"/>'
+'<path d="M48 70 Q62 78 80 68 M62 56 V102 M52 86 Q62 90 76 84" fill="none" stroke-width="1.4" opacity=".7"/>'
+'<path d="M52 51 Q62 60 74 51" fill="none" stroke="#c9963a" stroke-width="3.5"/><path d="M46 96 q4 -5 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#c9963a" stroke-width="2"/>'
+[46,53,60,67,74].map((x,i)=>'<path d="M'+x+' 108 h6.6 v'+(i%2?22:19)+' h-6.6 Z" fill="'+(i%2?"#4a3122":"#62412b")+'"/><circle cx="'+(x+3.3)+'" cy="'+(i%2?126:123)+'" r="1.3" fill="#e8c060" stroke="none"/>').join("")
+'<path d="M45 101 H81 L80 110 H46 Z" fill="#3b2619"/><rect x="58" y="100" width="9" height="11" fill="url(#b)"/>'
+'<path d="M72 46 Q90 42 96 58 L88 66 Q82 54 72 54 Z" fill="url(#b)"/><path d="M76 55 Q88 56 92 68 L85 75 Q82 63 76 63 Z" fill="#a87a2a"/><path d="M76 49 Q86 47 92 56" fill="none" stroke="#fbe9b4" stroke-width="1.5"/>'
+'<path d="M52 24 Q52 8 65 8 Q78 8 79 24 Q80 30 78 33 L81 37 L78 39 Q76 45 68 45 Q56 45 53 34 Z" fill="url(#s)"/>'
+'<path d="M67 24 q5 -3 9 0" fill="none" stroke-width="2.2"/><circle cx="72.5" cy="28" r="1.6" fill="#0b0808" stroke="none"/><path d="M70 39 q3 1.5 6 -1" fill="none" stroke-width="1.3"/>'
+'<path d="M50 30 Q43 6 64 3 Q84 1 83 21 L77 15 L75 22 L69 13 L65 22 L59 17 L57 31 L52 35 Z" fill="#17161b"/><path d="M55 11 Q64 5 75 8" fill="none" stroke="#56627a" stroke-width="2"/>'),
h_thigh:svg(40,50,
 '<path d="M12 1 L28 1 L27 46 L14 46 Z" fill="#23262d"/><path d="M22 2 L28 1 L27 46 L22 46 Z" fill="#14161b" stroke="none"/>'),
h_shin:svg(40,60,
 '<g transform="translate(0,-42)"><path d="M14 44 L27 44 L26 86 L15 86 Z" fill="url(#b)"/><path d="M17 48 L18 82" stroke="#fbe9b4" stroke-width="1.5"/><ellipse cx="20.5" cy="45" rx="7.5" ry="4.5" fill="#a87a2a"/>'
+'<path d="M13 84 L27 84 L36 93 Q38 99 32 99 L13 99 Z" fill="#3b2619"/></g>'),
h_uarm:svg(48,24,
 '<path d="M4 5 Q10 1 22 4.5 L42 6 L42 18 L22 19.5 Q10 23 4 19 Z" fill="url(#sv)"/>'),
h_farm:svg(52,24,
 '<path d="M3 6 L38 7 L38 17 L3 18 Z" fill="url(#sv)"/><path d="M10 5.4 L31 6.4 L31 17.6 L10 18.6 Z" fill="url(#b)"/><path d="M16 6 V18 M24 6.4 V18" stroke-width="1.2" opacity=".6"/>'
+'<rect x="33" y="3.5" width="13" height="17" rx="5" fill="#dba77e"/><path d="M37 5 V19 M41 5 V19" stroke-width="1" opacity=".5"/>'),
h_sword:svg(140,50,
 '<rect x="6" y="8" width="6" height="34" rx="2" fill="url(#b)"/>'
+'<path d="M12 18 L111 20 L130 25 L111 30 L12 32 Z" fill="url(#bl)"/><path d="M17 25 H109" stroke="#6e4a14" stroke-width="1.4"/><path d="M13 19 L111 21 L127 25" fill="none" stroke="#a6f5f3" stroke-width="1.6"/>'),
h_cape:svg(70,110,
 '<path d="M10 4 L60 4 Q70 60 58 106 L44 96 L32 108 L20 96 L8 106 Q0 60 10 4 Z" fill="url(#c)"/><path d="M22 10 Q18 60 22 96 M36 10 Q36 60 34 104 M50 10 Q54 60 48 98" fill="none" stroke-width="1.3" opacity=".45"/>'),
hound:svg(150,100,
 ''
+'<path d="M30 50 Q50 36 86 40 Q104 30 116 34 L132 26 L129 42 Q143 48 145 58 Q134 67 120 62 Q112 72 100 72 Q70 78 52 75 Q40 75 38 70 Q28 66 26 56 Q14 50 8 34 Q24 42 30 50 Z" fill="url(#h)"/>'
+'<path d="M66 40 L72 24 L80 39 M82 39 L90 22 L97 35 M100 34 L110 20 L112 34" fill="#221430"/>'
+'<path d="M44 52 Q70 44 96 48" fill="none" stroke="#6a4f86" stroke-width="2" opacity=".8"/>'
+'<circle cx="127" cy="46" r="8" fill="#ff5a3a" opacity=".35" stroke="none"/><circle cx="127" cy="46" r="3.6" fill="#ffb199" stroke="#ff3a1a" stroke-width="1.5"/>'
+'<path d="M128 60 l3 5 l3 -5 l3 5" fill="none" stroke="#e9e1d0" stroke-width="1.6"/>'),
h_hleg:svg(16,32,'<path d="M3 1 L13 1 L11.5 30 L3.5 30 Z" fill="url(#h)"/>'),
h_hlegb:svg(16,32,'<path d="M3 1 L13 1 L11.5 30 L3.5 30 Z" fill="#0a0510"/>'),
wave:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150" viewBox="0 0 120 150">'+DEFS
+'<path d="M2 34 Q64 54 66 75 Q64 98 2 116 Q38 94 38 75 Q38 56 2 34 Z" fill="#2a9fd0" opacity=".4"/>'
+'<path d="M30 6 Q116 42 116 75 Q116 108 30 144 Q74 108 74 75 Q74 42 30 6 Z" fill="url(#w)"/>'
+'<path d="M52 36 Q88 56 90 75 Q88 94 52 114" fill="none" stroke="#c9f4fb" stroke-width="2.5" opacity=".75" stroke-linecap="round"/>'
+'<path d="M36 10 Q113 44 113 75 Q113 106 36 140" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
+'<path d="M70 30 q10 2 14 10 M96 58 q8 6 8 17 M84 112 q8 -4 12 -12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
+'<circle cx="112" cy="50" r="3" fill="#fff"/><circle cx="118" cy="88" r="2.4" fill="#fff"/><circle cx="104" cy="118" r="3" fill="#fff"/></svg>',
vase:svg(40,60,
 '<path d="M14 4 H26 L24 12 Q36 22 34 38 Q32 52 24 56 H16 Q8 52 6 38 Q4 22 16 12 Z" fill="url(#t)"/><path d="M7 30 H33 M6.5 36 H33.5" stroke="#1a0f0a" stroke-width="2.5"/><path d="M14 12 Q6 14 9 24 M26 12 Q34 14 31 24" fill="none"/><path d="M12 20 Q10 34 14 48" fill="none" stroke="#e8a070" stroke-width="1.5" opacity=".7"/>')
};
const ik=(tx,ty,l1,l2,bend)=>{const d=Math.min(l1+l2-.01,Math.max(Math.abs(l1-l2)+.01,Math.hypot(tx,ty)||.01)),a=Math.atan2(ty,tx),k=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d)),a1=a+bend*k,jx=Math.cos(a1)*l1,jy=Math.sin(a1)*l1;return {a1,jx,jy,a2:Math.atan2(Math.sin(a)*d-jy,Math.cos(a)*d-jx),hx:Math.cos(a)*d,hy:Math.sin(a)*d}};
const inp={x:0,y:0,atk:false,hvy:false,dash:false,mag:false};
[["b-atk","atk"],["b-hvy","hvy"],["b-dash","dash"],["b-mag","mag"]].forEach(([id,k])=>{const b=document.getElementById(id);if(b)b.addEventListener("pointerdown",e=>{e.preventDefault();inp[k]=true})});
let game=null;
const PR=118,W=960,H=540,R=880,K=.98,OX=R*K+90,OY=150,S=.46,HIP=-97*S;const L1=44*S,L2=54*S,A1=30*S,A2=32*S;
const iso=(x,y)=>({x:OX+(x-y)*K,y:OY+(x+y)*K/2});
const toW=(sx,sy)=>{const x=sx/2+sy,y=sy-sx/2,l=Math.hypot(x,y)||1;return {x:x/l,y:y/l}};
function makeScene(){
 return class Sala extends Phaser.Scene{
  create(){
   this.ready=false;
   const tx=this.textures;
   if(!tx.exists("glow")){const c=tx.createCanvas("glow",128,128),x=c.getContext(),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.5,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128);c.refresh();
    const v=tx.createCanvas("vig",W,H),y=v.getContext(),q=y.createRadialGradient(W/2,H/2+20,180,W/2,H/2,620);q.addColorStop(0,"rgba(2,10,14,0)");q.addColorStop(1,"rgba(2,10,14,.88)");y.fillStyle=q;y.fillRect(0,0,W,H);v.refresh();
    const s=this.make.graphics({add:false});s.fillStyle(0xffffff,1);s.fillRoundedRect(0,0,40,3,1.5);s.generateTexture("streak",40,3);s.clear();s.fillCircle(4,4,4);s.generateTexture("dot",8,8);s.destroy()}
   this.room();
   const need=Object.keys(TEX).filter(k=>!tx.exists(k));let n=need.length;
   if(!n)this.start();
   need.forEach(k=>{tx.once("addtexture-"+k,()=>{if(--n===0)this.start()});tx.addBase64(k,"data:image/svg+xml;base64,"+btoa(TEX[k]))});
  }
  room(){
   const g=this.add.graphics(),A=iso(0,0),B=iso(R,0),C=iso(0,R),D=iso(R,R),WH=104,up=(p,h)=>({x:p.x,y:p.y-h});
   let sd=424242;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
   g.fillStyle(0x134049,1);g.fillPoints([A,B,up(B,WH),up(A,WH)],true);g.fillStyle(0x0d2e35,1);g.fillPoints([A,C,up(C,WH),up(A,WH)],true);
   for(const [P,Q] of [[A,B],[A,C]]){for(let i=1;i<4;i++){g.lineStyle(1.5,0x061a1f,.9);g.lineBetween(P.x,P.y-WH*i/4,Q.x,Q.y-WH*i/4)}
    for(let i=1;i<20;i++){const t=i/20,x=P.x+(Q.x-P.x)*t,y=P.y+(Q.y-P.y)*t,o=i%2?0:WH/4;g.lineStyle(1.5,0x061a1f,.7);g.lineBetween(x,y-o,x,y-o-WH/4);g.lineBetween(x,y-o-WH/2,x,y-o-WH*3/4)}
    g.lineStyle(4,0xc9963a,.9);g.lineBetween(P.x,P.y-WH+10,Q.x,Q.y-WH+10);g.lineStyle(1.5,0xc9963a,.6);g.lineBetween(P.x,P.y-WH+17,Q.x,Q.y-WH+17);g.lineStyle(6,0x2d6670,1);g.lineBetween(P.x,P.y-WH,Q.x,Q.y-WH)}
   const d1=iso(R/2-44,0),d2=iso(R/2+44,0);this.doorPts=[d1,d2,up(d2,80),up(d1,80)];
   g.fillStyle(0x03080a,1);g.fillPoints(this.doorPts,true);g.lineStyle(4,0xc9963a,1);g.strokePoints(this.doorPts,true);
   const T=R/16,cols=[0x1b464e,0x1f4f58,0x184048,0x225560,0x1d4a52];
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){const p=[iso(i*T,j*T),iso((i+1)*T,j*T),iso((i+1)*T,(j+1)*T),iso(i*T,(j+1)*T)];g.fillStyle(cols[Math.floor(rnd()*5)],1);g.fillPoints(p,true);g.lineStyle(1.5,0x0a2126,1);g.strokePoints(p,true);
    g.lineStyle(1,0x3a7f8a,.35);g.lineBetween(p[0].x,p[0].y+2,p[1].x-3,p[1].y+1);
    if(rnd()<.35){let a=iso((i+rnd())*T,(j+rnd())*T);g.lineStyle(1.2,0x081c21,.95);for(let k=0;k<3;k++){const b={x:a.x+(rnd()-.5)*26,y:a.y+(rnd()-.5)*12};g.lineBetween(a.x,a.y,b.x,b.y);a=b}}}
   const c=iso(R/2,R/2),e=(r,w,col,al)=>{g.lineStyle(w,col,al);g.strokeEllipse(c.x,c.y,r*K*2.828,r*K*1.414)};
   e(210,14,0x0c2a30,1);e(210,5,0x58d8e8,.5);e(150,3,0xc9963a,.55);e(84,10,0x0c2a30,1);e(84,4,0x58d8e8,.45);e(330,3,0xc9963a,.3);
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2,p=iso(R/2+Math.cos(a)*156,R/2+Math.sin(a)*156),q=iso(R/2+Math.cos(a)*204,R/2+Math.sin(a)*204);g.lineStyle(2,0xc9963a,.5);g.lineBetween(p.x,p.y,q.x,q.y)}
   g.lineStyle(2,0xc9963a,.45);g.strokePoints([iso(16,16),iso(R-16,16),iso(R-16,R-16),iso(16,R-16)],true);
   const SH=36,dn=p=>({x:p.x,y:p.y+SH});
   g.fillStyle(0x0c2a30,1);g.fillPoints([C,D,dn(D),dn(C)],true);g.fillStyle(0x071b20,1);g.fillPoints([D,B,dn(B),dn(D)],true);
   g.lineStyle(2.5,0x3a7f8a,.9);g.lineBetween(C.x,C.y,D.x,D.y);g.lineBetween(D.x,D.y,B.x,B.y);
   this.pil=[[190,190],[440,170],[690,190],[170,440],[710,440],[190,690],[440,710],[690,690]];
   this.pil.forEach(([x,y])=>{const p=iso(x,y),q=this.add.graphics().setDepth(100+p.y);
    q.fillStyle(0x000000,.38);q.fillEllipse(p.x+14,p.y+6,92,32);
    q.fillStyle(0x6f8d92,1);q.fillEllipse(p.x,p.y,62,28);q.lineStyle(2,0x0b0808,1);q.strokeEllipse(p.x,p.y,62,28);
    [0xc4d9db,0xb0c9cc,0x98b4b8,0x7c9a9f,0x5f7d83,0x47636a].forEach((col,i)=>{q.fillStyle(col,1);q.fillRect(p.x-21+i*7,p.y-108,7.5,104)});
    q.fillStyle(0x7c9a9f,1);q.fillEllipse(p.x,p.y-4,42,16);q.lineStyle(1,0x35525a,.8);for(let i=1;i<6;i++)q.lineBetween(p.x-21+i*7,p.y-106,p.x-21+i*7,p.y-4);
    q.lineStyle(2,0x0b0808,1);q.lineBetween(p.x-21,p.y-108,p.x-21,p.y-4);q.lineBetween(p.x+21,p.y-108,p.x+21,p.y-4);
    q.fillStyle(0x86a3a8,1);q.fillRect(p.x-28,p.y-122,56,14);q.strokeRect(p.x-28,p.y-122,56,14);q.fillStyle(0xd3e4e6,1);q.fillEllipse(p.x,p.y-122,62,24);q.strokeEllipse(p.x,p.y-122,62,24)});
   [[R-40,30],[30,R-40],[R*.28,28],[28,R*.28],[R*.72,28],[28,R*.72]].forEach(([x,y])=>{const p=iso(x,y),q=this.add.graphics().setDepth(100+p.y);
    q.fillStyle(0x3b2619,1);q.fillRect(p.x-4,p.y-34,8,34);q.fillStyle(0xc9963a,1);q.fillEllipse(p.x,p.y-36,34,14);q.lineStyle(2,0x0b0808,1);q.strokeEllipse(p.x,p.y-36,34,14);
    const f=this.add.ellipse(p.x,p.y-50,16,30,0xff9a3a).setDepth(101+p.y),f2=this.add.ellipse(p.x,p.y-46,8,18,0xffe9a0).setDepth(102+p.y);
    this.tweens.add({targets:[f,f2],scaleY:1.25,scaleX:.85,duration:260,yoyo:true,repeat:-1,ease:"Sine.inOut"});
    const gl=this.add.image(p.x,p.y-30,"glow").setTint(0xff9a3a).setBlendMode("ADD").setAlpha(.5).setDisplaySize(300,220).setDepth(6);
    this.tweens.add({targets:gl,alpha:.36,duration:330,yoyo:true,repeat:-1})});
  }
  start(){
   Object.assign(this,{hp:100,mana:50,noMana:0,dashes:2,inv:0,cd:0,mcd:0,dashT:0,over:false,face:1,phase:0,combo:0,comboT:0,buf:0,bufH:false,cH:false,sw:null,joy:null,pools:[],trailT:0,lean:0});
   this.p={x:R/2,y:R/2+50};this.dirW=toW(1,0);this.dirS={x:1,y:0};
   this.vases=[[30,150],[R-30,320],[320,R-30],[560,28],[R-60,R-50],[300,300],[604,560],[120,440]].map(([x,y],i)=>{const q=iso(x,y);return {w:{x,y},q,alive:true,sh:this.add.ellipse(q.x+4,q.y+2,26,10,0x000000,.4).setDepth(99+q.y),s:this.add.image(q.x,q.y,"vase").setOrigin(.5,.95).setScale(i%2?.55:.7).setDepth(100+q.y)}});
   this.picks=[];this.drac=0;this.bronze=0;
   const rs={fontFamily:"Alegreya Sans, sans-serif",fontSize:"20px",fontStyle:"bold",color:"#f3e3cc",stroke:"#0b0808",strokeThickness:4};
   this.tD=this.add.text(W-136,24,"0",rs).setOrigin(0,.5).setDepth(9001).setScrollFactor(0);this.tB=this.add.text(W-54,24,"0",rs).setOrigin(0,.5).setDepth(9001).setScrollFactor(0);
   this.add.image(W/2,H/2,"vig").setDepth(8000).setScrollFactor(0);
   this.add.particles(0,0,"dot",{x:{min:60,max:W-60},y:{min:140,max:H-20},lifespan:5000,speedY:{min:-10,max:-3},speedX:{min:-4,max:4},scale:{start:.5,end:0},alpha:{start:.5,end:0},frequency:240,tint:0x9fe8f0,blendMode:"ADD"}).setDepth(7000).setScrollFactor(0);
   this.shadow=this.add.ellipse(0,0,46,18,0x000000,.5);
   {const s0=iso(this.p.x,this.p.y);this.shadow.setPosition(s0.x,s0.y);this.cameras.main.setBounds(0,0,OX*2,OY+R*K+110).startFollow(this.shadow,true,.12,.12).centerOn(s0.x,s0.y)}
   this.light=this.add.image(0,0,"glow").setTint(0x58d8e8).setBlendMode("ADD").setAlpha(.2).setDisplaySize(320,160).setDepth(5);
   const mk=(k,ox,oy,x,y)=>this.add.image(x,y,k).setOrigin(ox,oy).setScale(S);
   this.cape=mk("h_cape",.5,.04,-6,HIP-27);
   this.bU=mk("h_uarm",8/48,.5,-5,HIP-25).setTint(0x8a8a8a);this.bF=mk("h_farm",6/52,.5,0,0).setTint(0x8a8a8a);
   this.thB=mk("h_thigh",.5,.02,-4,HIP).setTint(0x8a8a8a);this.shB=mk("h_shin",20.5/40,.05,0,0).setTint(0x8a8a8a);this.thF=mk("h_thigh",.5,.02,4,HIP);this.shF=mk("h_shin",20.5/40,.05,0,0);
   this.torso=mk("h_torso",.5,.675,0,HIP);
   this.body=this.add.container(0,0,[this.cape,this.bU,this.bF,this.thB,this.shB,this.thF,this.shF,this.torso]);
   this.aU=this.add.image(0,0,"h_uarm").setOrigin(8/48,.5).setScale(S);this.aF=this.add.image(0,0,"h_farm").setOrigin(6/52,.5).setScale(S);this.arm=this.add.image(0,0,"h_sword").setOrigin(0,.5).setScale(S);this.armP=[this.aU,this.aF,this.arm];
   this.fx=this.add.graphics();this.poolG=this.add.graphics().setDepth(4.5);this.tele=this.add.graphics().setDepth(4);
   const TIER={1:{max:30,dmg:5,sc:.8,sp:1.15},2:{max:50,dmg:10,sc:1,sp:1},3:{max:100,dmg:25,sc:1.4,sp:.8}};
   this.en=[[70,70,1],[R-90,90,2],[90,R-90,1],[R-90,R-90,3],[R/2,90,2],[90,R/2,1],[R-100,R/2,2]].map(([x,y,tier],i)=>Object.assign({w:{x,y},i,tier,sh:this.add.ellipse(0,0,56,18,0x000000,.45),s:this.mkHound(),hp:TIER[tier].max,t:1+Math.random()*2,st:"chase",v:{x:0,y:0},wet:0},TIER[tier]));
   this.bars=this.add.graphics().setDepth(8400);
   this.tHP=this.add.text(134,24,"",{fontFamily:"Alegreya Sans, sans-serif",fontSize:"16px",fontStyle:"bold",color:"#ffffff",stroke:"#0b0808",strokeThickness:3}).setOrigin(.5).setDepth(9001).setScrollFactor(0);
   this.keys=this.input.keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT,SPACE,J,K,L,R");
   this.ui=this.add.graphics().setDepth(9000).setScrollFactor(0);this.doorG=this.add.graphics().setDepth(7);
   const ts={fontFamily:"Cinzel, serif",color:"#f3e3cc",stroke:"#0b0808",strokeThickness:6,align:"center"};
   this.msg=this.add.text(W/2,H/2-10,"",Object.assign({fontSize:"38px"},ts)).setOrigin(.5).setDepth(9001).setScrollFactor(0);
   this.sub=this.add.text(W/2,H/2+44,"",Object.assign({fontSize:"20px"},ts)).setOrigin(.5).setDepth(9001).setScrollFactor(0);
   this.input.on("pointerdown",p=>{if(p.wasTouch)this.joy={id:p.id,x:p.x,y:p.y};else inp.atk=true});
   this.input.on("pointermove",p=>{if(this.joy&&p.id===this.joy.id){const dx=p.x-this.joy.x,dy=p.y-this.joy.y,d=Math.hypot(dx,dy),m=Math.min(d,60)/60;inp.x=d?dx/d*m:0;inp.y=d?dy/d*m:0}});
   this.input.on("pointerup",p=>{if(this.joy&&p.id===this.joy.id){this.joy=null;inp.x=0;inp.y=0}});
   inp.atk=inp.hvy=inp.dash=inp.mag=false;
   this.ready=true;stat.textContent="Explore a sala e derrote os sete cães de sombra: as espadas ao lado da vida de cada um mostram a força dele. Um círculo vermelho aparece no chão antes do bote: use o dash para escapar.";
  }
  mkHound(){const L=(k,x,y)=>this.add.image(x,y,k).setOrigin(.5,.06),legs=[L("h_hlegb",35,-27),L("h_hlegb",-12,-24),L("h_hleg",18,-25),L("h_hleg",-30,-24)],b=this.add.image(0,0,"hound").setOrigin(.5,.93),c=this.add.container(0,0,[legs[0],legs[1],b,legs[2],legs[3]]),kids=[b].concat(legs);
   c.legs=legs;c.setTint=t=>{kids.forEach(k=>k.setTint(t));return c};c.setTintFill=t=>{kids.forEach(k=>k.setTintFill(t));return c};c.clearTint=()=>{kids.forEach(k=>k.clearTint());return c};return c}
  drop(x,y,vx,vy,r,col){const c=this.add.circle(x,y,r,col||0xcff3fb,.95).setDepth(6500);this.tweens.add({targets:c,x:x+vx,y:y+vy,alpha:0,scale:.3,duration:380,ease:"Quad.out",onComplete:()=>c.destroy()})}
  float(x,y,txt,col){const m=this.add.text(x,y,txt,{fontFamily:"Alegreya Sans, sans-serif",fontSize:"18px",fontStyle:"bold",color:col,stroke:"#0b0808",strokeThickness:4}).setOrigin(.5).setDepth(8500);this.tweens.add({targets:m,y:y-36,alpha:0,duration:900,onComplete:()=>m.destroy()})}
  breakVase(v){
   v.alive=false;v.s.destroy();v.sh.destroy();const q=v.q;
   for(let i=0;i<9;i++)this.drop(q.x,q.y-14,(Math.random()-.5)*90,10-Math.random()*40,3+Math.random()*3,i%3?0xb5673a:0x5a2c14);
   const du=this.add.ellipse(q.x,q.y-6,30,14,0xd9c2a8,.5).setDepth(100+q.y);this.tweens.add({targets:du,scale:2.4,alpha:0,duration:420,onComplete:()=>du.destroy()});
   const add=type=>{const a=Math.random()*6.283,r=14+Math.random()*24,w={x:Phaser.Math.Clamp(v.w.x+Math.cos(a)*r,14,R-14),y:Phaser.Math.Clamp(v.w.y+Math.sin(a)*r,14,R-14)};let s;
    if(type==="vida")s=this.add.container(0,0,[this.add.circle(0,0,8,0xe0484a).setStrokeStyle(2,0x0b0808),this.add.circle(-2.5,-2.5,2.5,0xffc9c9)]);
    else if(type==="bronze")s=this.add.rectangle(0,0,13,13,0xc9963a).setStrokeStyle(2,0x0b0808).setAngle(45);
    else s=this.add.container(0,0,[this.add.circle(0,0,6.5,0xe8c060).setStrokeStyle(2,0x0b0808),this.add.circle(0,0,3,0xf6dc96)]);
    this.picks.push({w,type,s,t:Math.random()*6,born:.3})};
   const roll=Math.random();
   if(roll<.07)add("bronze");else if(roll<.17)add("vida");else if(roll<.45){add("drac");if(Math.random()<.4)add("drac")}
  }
  splash(x,y){for(let i=0;i<12;i++){const a=i/12*6.283;this.drop(x,y-14,Math.cos(a)*46,Math.sin(a)*22-10,2+Math.random()*3)}
   const r=this.add.ellipse(x,y,70,30).setStrokeStyle(3,0xe9fbfb).setDepth(5);this.tweens.add({targets:r,scale:1.9,alpha:0,duration:420,onComplete:()=>r.destroy()})}
  hit(e,dwx,dwy,dmg=10){
   e.hp-=dmg;e.w.x+=dwx*26/e.sc;e.w.y+=dwy*26/e.sc;e.flash=.09;
   {const z=iso(e.w.x,e.w.y);this.float(z.x+(Math.random()-.5)*20,z.y-70*e.sc,"-"+dmg,"#ffe9a8")}
   if(e.hp<=0){const q=iso(e.w.x,e.w.y);e.sh.destroy();
    if(this.mana<50){this.mana=Math.min(50,this.mana+25);const m=this.add.text(q.x,q.y-50,"+25 mana",{fontFamily:"Alegreya Sans, sans-serif",fontSize:"18px",fontStyle:"bold",color:"#8fe6f5",stroke:"#0b0808",strokeThickness:4}).setOrigin(.5).setDepth(8500);this.tweens.add({targets:m,y:m.y-36,alpha:0,duration:900,onComplete:()=>m.destroy()})}this.tweens.add({targets:e.s,alpha:0,scaleY:.15,duration:300,onComplete:()=>e.s.destroy()});
    for(let i=0;i<6;i++){const c=this.add.circle(q.x+(Math.random()-.5)*40,q.y-20,8+Math.random()*10,0x221430,.7).setDepth(6000);this.tweens.add({targets:c,y:c.y-50,alpha:0,scale:1.8,duration:600,onComplete:()=>c.destroy()})}
    for(let i=0;i<3;i++)this.drop(q.x,q.y-16,(Math.random()-.5)*90,-30-Math.random()*30,5,0xe8c060)}
  }
  update(now,dtms){
   if(!this.ready)return;
   const dt=Math.min(dtms,50)/1000,k=this.keys,JD=Phaser.Input.Keyboard.JustDown,p=this.p;
   if(this.over){if(JD(k.R)||inp.atk){inp.atk=false;this.ready=false;this.scene.restart()}return}
   let mx=(k.D.isDown||k.RIGHT.isDown?1:0)-(k.A.isDown||k.LEFT.isDown?1:0)+inp.x,my=(k.S.isDown||k.DOWN.isDown?1:0)-(k.W.isDown||k.UP.isDown?1:0)+inp.y;
   const ml=Math.min(1,Math.hypot(mx,my)),moving=ml>.1;
   if(moving){const l=Math.hypot(mx,my);this.dirS={x:mx/l,y:my/l};this.dirW=toW(mx,my);if(!this.sw&&Math.abs(mx)>.15)this.face=mx>0?1:-1}
   this.dashT=Math.max(0,this.dashT-dt);
   let sp=iso(p.x,p.y);
   if((JD(k.SPACE)||inp.dash)&&this.dashes>0&&this.dashT<=0){this.dashes--;this.dashT=.2;this.inv=Math.max(this.inv,.32);this.time.delayedCall(1600,()=>{this.dashes=Math.min(2,this.dashes+1)});
    for(let i=0;i<6;i++){const c=this.add.ellipse(sp.x+(Math.random()-.5)*30,sp.y+(Math.random()-.5)*10,18,9,0xcfe8ea,.55).setDepth(8);this.tweens.add({targets:c,scale:2.6,alpha:0,x:c.x-this.dirS.x*30,y:c.y-this.dirS.y*14-8,duration:420,onComplete:()=>c.destroy()})}}
   inp.dash=false;
   const dashing=this.dashT>0,v=dashing?560:150*(moving?ml:0)*(this.sw&&this.sw.hv?.35:1);
   if(dashing||moving){p.x+=this.dirW.x*v*dt;p.y+=this.dirW.y*v*dt}
   p.x=Phaser.Math.Clamp(p.x,14,R-14);p.y=Phaser.Math.Clamp(p.y,14,R-14);
   for(const [px,py] of this.pil){const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<34&&d>0){p.x=px+dx/d*34;p.y=py+dy/d*34}}
   sp=iso(p.x,p.y);const dep=100+sp.y,chest={x:sp.x,y:sp.y+HIP-18};
   this.picks=this.picks.filter(c=>{c.t+=dt;c.born-=dt;const dx=p.x-c.w.x,dy=p.y-c.w.y,d=Math.hypot(dx,dy)||1,can=c.born<=0&&(c.type!=="vida"||this.hp<100);
    if(can&&d<80){c.w.x+=dx/d*300*dt;c.w.y+=dy/d*300*dt}
    const q=iso(c.w.x,c.w.y);c.s.setPosition(q.x,q.y-10-Math.abs(Math.sin(c.t*3))*5).setDepth(100+q.y);
    if(can&&d<18){if(c.type==="vida"){this.hp=Math.min(100,this.hp+15);this.float(sp.x,sp.y-96,"+15 vida","#ff9a9a")}else if(c.type==="bronze"){this.bronze++;this.float(sp.x,sp.y-96,"+1 bronze","#e8b060")}else{this.drac+=5;this.float(sp.x+(Math.random()-.5)*30,sp.y-96,"+5","#f6dc96")}c.s.destroy();return false}
    return true});
   if(dashing)for(const v of this.vases)if(v.alive&&Math.hypot(v.w.x-p.x,v.w.y-p.y)<24)this.breakVase(v);
   if(dashing){
    for(let i=0;i<3;i++){const s=this.add.image(sp.x+(Math.random()-.5)*26,sp.y-8-Math.random()*54,"streak").setRotation(Math.atan2(this.dirS.y,this.dirS.x)).setAlpha(.75).setDepth(dep-2).setScale(.6+Math.random()*.9,1);this.tweens.add({targets:s,x:s.x-this.dirS.x*70,y:s.y-this.dirS.y*36,alpha:0,duration:240,onComplete:()=>s.destroy()})}
    const gh=this.add.image(sp.x,sp.y+HIP,"h_torso").setOrigin(.5,.675).setScale(S*this.face,S).setTint(0x7fe8f0).setAlpha(.4).setDepth(dep-3).setAngle(this.face*18);this.tweens.add({targets:gh,alpha:0,duration:230,onComplete:()=>gh.destroy()})}
   let fF,fB,hipD=0,bH,capeA=0;const bk=moving&&this.dirS.x*this.face<-.1?-1:1;
   if(dashing){fF=[17,8];fB=[-18,3];hipD=6;bH=[-15,12];capeA=62;this.body.angle=this.face*14}
   else if(moving){this.phase+=dt*11*Math.max(.5,ml);const st=15*(.5+.5*Math.abs(this.dirS.x))*bk,foot=ph=>{const c=((ph/6.2832)%1+1)%1;if(c<.5)return [st*(1-4*c),0];const u=(c-.5)*2,s=u*u*(3-2*u);return [st*(-1+2*s),Math.sin(Math.PI*u)*13+Math.sin(Math.PI*Math.min(1,u*2))*3]};
    fF=foot(this.phase);fB=foot(this.phase+Math.PI);hipD=3+Math.cos(this.phase*2)*1.8;bH=[1+fF[0]*.9,23-Math.abs(fF[0])*.4];capeA=14+Math.sin(this.phase*2)*5;this.body.angle=0}
   else{fF=[5,0];fB=[-5,0];hipD=.7+Math.sin(now/500)*.6;bH=[2,26];capeA=3+Math.sin(now/600)*3;this.body.angle=0}
   if(this.sw&&!dashing){const w=this.sw,f=Math.min(1,w.t/w.dur);
    if(w.thrust){const g=f<.35?0:Math.min(1,(f-.35)/.3);fF=[3+14*g,0];fB=[-7-6*g,0];hipD=3+3.5*g;bH=[-12,14]}
    else if(w.spin){fF=[4,Math.sin(Math.PI*f)*5];fB=[-5,0];hipD=2.5;bH=[-14,6]}
    else{const e=f*f*(3-2*f);fF=[6+7*e,0];fB=[-8-3*e,0];hipD=(w.hv?4.5:3)+1.5*Math.sin(Math.PI*f);bH=[-6-8*e,20-8*e]}}
   {const lt=this.sw?3:dashing?6:moving?(bk<0?-5:12):0;this.lean+=(lt-this.lean)*Math.min(1,dt*10)}
   const tl=(this.lean+(moving&&!dashing&&!this.sw?Math.sin(this.phase*2)*1.5:0))*Math.PI/180,tc=Math.cos(tl),ts=Math.sin(tl),RT=(x,y)=>[x*tc-y*ts,x*ts+y*tc];
   this.body.scaleY=1;this.torso.setRotation(tl);
   {const c=RT(-6,-27);this.cape.setPosition(c[0],HIP+c[1]).setAngle(capeA+tl*57.3)}
   {const GH=-HIP-hipD,leg=(th,sn,hx,t)=>{const r=ik(t[0],GH-t[1],L1,L2,-1);th.setPosition(hx,HIP).setRotation(r.a1-Math.PI/2);sn.setPosition(hx+r.jx,HIP+r.jy).setRotation(r.a2-Math.PI/2)};
    leg(this.thF,this.shF,4,fF);leg(this.thB,this.shB,-4,fB);
    const s=RT(-5,-25),r=ik(bH[0],bH[1],A1,A2,1);this.bU.setPosition(s[0],HIP+s[1]).setRotation(r.a1);this.bF.setPosition(s[0]+r.jx,HIP+s[1]+r.jy).setRotation(r.a2)}
   const bob=hipD,shO=RT(8,-24);
   this.body.setPosition(sp.x,sp.y+bob).setDepth(dep);this.body.scaleX=this.face;
   this.shadow.setPosition(sp.x,sp.y).setDepth(dep-5).setScale(dashing?1.3:1,1);this.light.setPosition(sp.x,sp.y-6);
   const alive=this.en.filter(e=>e.hp>0);
   let ax=this.dirS.x,ay=this.dirS.y,best=150,aw=this.dirW;
   for(const e of alive){const d=Math.hypot(e.w.x-p.x,e.w.y-p.y);if(d<best){best=d;const q=iso(e.w.x,e.w.y),dx=q.x-chest.x,dy=q.y-22-chest.y,l=Math.hypot(dx,dy)||1;ax=dx/l;ay=dy/l;aw={x:(e.w.x-p.x)/d,y:(e.w.y-p.y)/d}}}
   if(best===150){let bv=70;for(const v of this.vases){if(!v.alive)continue;const d=Math.hypot(v.w.x-p.x,v.w.y-p.y);if(d<bv&&d>0){bv=d;const dx=v.q.x-chest.x,dy=v.q.y-16-chest.y,l=Math.hypot(dx,dy)||1;ax=dx/l;ay=dy/l;aw={x:(v.w.x-p.x)/d,y:(v.w.y-p.y)/d}}}}
   const ang=Math.atan2(ay,ax);
   this.cd-=dt;
   this.comboT-=dt;if(this.comboT<=0)this.combo=0;
   {const wl=JD(k.J)||inp.atk,wh=JD(k.K)||inp.hvy;if(wh){this.buf=.3;this.bufH=true}else if(wl){this.buf=.25;this.bufH=false}else this.buf-=dt}
   if(this.buf>0&&this.cd<=0&&!dashing){this.buf=0;const hv=this.bufH;if(hv!==this.cH)this.combo=0;this.cH=hv;const st=this.combo;this.combo=(st+1)%3;this.comboT=st===2?0:hv?1.3:.7;
    if(Math.abs(ax)>.2)this.face=ax>0?1:-1;
    const pl=Math.atan2(Math.sin(ang)*2,Math.cos(ang));if(st<2){const sg=st?-1:1,span=hv?2.2:1.75;this.cd=hv?.7:.33;this.sw={hv,st,ang,aw,a0:pl-sg*span,a1:pl+sg*span,t:0,dur:hv?.56:.28,hold:hv?.18:.12,sg,hitAt:hv?.62:.58,dmg:hv?20:10,rg:hv?134:118,hw:hv?1.6:1.3,kb:hv?1.5:1,R:hv?106:92,tl:hv?2.1:1.7};p.x+=aw.x*6;p.y+=aw.y*6}
    else if(hv){this.cd=1;this.sw={hv,st,spin:true,ang,aw,a0:pl-.6,a1:pl-.6+Math.PI*2,t:0,dur:.62,hold:.2,sg:1,hitAt:.45,dmg:40,rg:142,hw:4,kb:2.2,R:110,tl:3.2}}
    else{this.cd=.55;this.sw={hv,st,thrust:true,ang,aw,t:0,dur:.26,hold:.14,sg:1,hitAt:.5,dmg:20,rg:170,hw:.45,kb:1.7}}}
   inp.atk=inp.hvy=false;
   const sh={x:sp.x+this.face*shO[0],y:sp.y+HIP+shO[1]+bob};let rot=this.face>0?1.2:Math.PI-1.2,as=1,ext=null,armA=0;
   this.fx.clear();
   if(this.sw){const w=this.sw;w.t+=dt;const f=Math.min(1,w.t/w.dur),al=f<1?1:Math.max(0,1-(w.t-w.dur)/w.hold);
    if(!w.thrust){const aP=w.spin?0:w.hv?.34:.3,v=Math.max(0,(f-aP)/(1-aP)),u=aP?Math.min(1,f/aP):1,e=w.spin?f*f*(3-2*f):w.hv?v*v*(3-2*v):1-Math.pow(1-v,2),uu=u*u*(3-2*u);
     const thA=w.spin?w.a0+(w.a1-w.a0)*e:w.a0-w.sg*.3*uu+(w.a1-w.a0+w.sg*.3)*e,lag=w.spin?0:w.sg*(-1*uu*(1-v)*(1-v)+.55*v*v),th=thA+lag;
     const cy0=sh.y+10,P=(t,r)=>({x:sh.x+Math.cos(t)*r,y:cy0+Math.sin(t)*r*.5}),pj=t=>Math.hypot(Math.cos(t),Math.sin(t)*.5);
     rot=Math.atan2(Math.sin(th)*.5,Math.cos(th));as=Math.max(.55,pj(th));sh.y=cy0;
     if(!w.spin){sh.x+=Math.cos(thA)*5;armA=Math.atan2(Math.sin(thA)*.5,Math.cos(thA));ext=(f<aP?.92-.42*uu:.5+.5*Math.sin(Math.PI*Math.pow(v,.75))*(v<.5?1:.75)+.12*(v>.5?(v-.5)*2:0))*Math.max(.6,pj(thA))}
     const s0=w.spin?w.a0:w.a0-w.sg*1.3,tail=th-w.sg*Math.min(w.tl,Math.abs(th-s0)),n=w.spin?20:10,r1=w.R*1.08,fc=w.hv?0xffc46a:0xfff1c0,fa=(w.hv?.75:.6)*(w.spin?1:Math.min(1,v*4)),edge=[];
     if(f>=aP){for(let i=0;i<n;i++){const a=tail+(th-tail)*i/n,b=tail+(th-tail)*(i+1)/n;this.fx.fillStyle(fc,(i+1)/n*fa*al);this.fx.fillPoints([P(a,r1),P(b,r1),P(b,34),P(a,34)],true);if(!i)edge.push(P(a,r1));edge.push(P(b,r1))}
      this.fx.lineStyle(w.hv?5:3,w.hv?0xfff1c0:0xa6f5f3,al*Math.min(1,v*4+(w.spin?1:0)));this.fx.strokePoints(edge,false)}
     if(w.spin){const c=Math.cos(e*Math.PI*2);this.body.scaleX=this.face*(Math.abs(c)<.18?(c<0?-.18:.18):c);this.body.angle=0;this.body.y-=Math.sin(Math.PI*f)*7;this.cape.angle=48*Math.sin(Math.PI*f);armA=rot;ext=.94*as}
     else{const ba=w.sg*(w.hv?-13*uu+27*e:-9*uu+19*e);this.body.angle=this.face*ba;sh.x+=this.face*60*Math.sin(ba*Math.PI/180)}}
    else{const cx=Math.cos(w.ang),cy=Math.sin(w.ang),g=Math.max(0,(f-.35)/.65),ln=f<.35?-9:16;
     rot=w.ang;armA=rot;ext=f<.35?.85-.45*f/.35:.4+.6*(1-Math.pow(1-g,3));sh.x+=this.face*72*Math.sin(ln*Math.PI/180);
     if(f>=.35&&f<1){p.x+=w.aw.x*170*dt;p.y+=w.aw.y*170*dt}
     if(f>=.35){const L=20+70*Math.min(1,g*1.6),bx=sh.x+cx*88,by=sh.y+cy*88,tx=bx+cx*L,ty=by+cy*L;
      this.fx.fillStyle(0xfff1c0,.5*al);this.fx.fillTriangle(bx-cy*9,by+cx*9,bx+cy*9,by-cx*9,tx,ty);for(const o of [-13,13]){this.fx.lineStyle(2,0xfff1c0,.5*al);this.fx.lineBetween(sh.x+cx*(30-g*20)-cy*o,sh.y+cy*(30-g*20)+cx*o,sh.x+cx*84-cy*o*.6,sh.y+cy*84+cx*o*.6)}
      this.fx.lineStyle(3,0xa6f5f3,al);this.fx.lineBetween(bx,by,tx,ty);
      this.fx.lineStyle(2,0xffffff,.8*al);this.fx.strokeCircle(tx,ty,6+g*10)}
     this.body.angle=this.face*ln}
    if(!w.hitDone&&f>=w.hitAt){w.hitDone=true;const rg=w.rg,hw=w.hw,kb=w.kb;let any=false;
     for(const en of alive){const q=iso(en.w.x,en.w.y),dx=q.x-chest.x,dy=(q.y-22-chest.y)*1.5,d=Math.hypot(dx,dy);if(d<rg&&Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy,dx)-w.ang))<hw){any=true;if(w.spin){const dd=Math.hypot(en.w.x-p.x,en.w.y-p.y)||1;this.hit(en,(en.w.x-p.x)/dd*kb,(en.w.y-p.y)/dd*kb,w.dmg)}else this.hit(en,w.aw.x*kb,w.aw.y*kb,w.dmg)}}if(any&&w.hv)this.cameras.main.shake(90,w.spin?.006:.0035);
     for(const v of this.vases){if(!v.alive)continue;const dx=v.q.x-chest.x,dy=(v.q.y-16-chest.y)*1.5,d=Math.hypot(dx,dy);if(d<rg-6&&Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy,dx)-w.ang))<hw+.1)this.breakVase(v)}}
    if(w.t>w.dur+w.hold)this.sw=null}
   let hx,hy;
   if(ext!==null){hx=Math.cos(armA)*(A1+A2)*ext;hy=Math.sin(armA)*(A1+A2)*ext}
   else if(dashing){rot=this.face>0?2.5:Math.PI-2.5;hx=-this.face*11;hy=15}
   else if(moving){rot+=Math.sin(this.phase)*.2*this.face;hx=this.face*(5+fB[0]*.85);hy=21-Math.abs(fB[0])*.35}
   else{hx=this.face*7;hy=22+Math.sin(now/500)*.5}
   {const r=ik(hx,hy,A1,A2,this.face),ad=dep+(Math.sin(rot)>-.25?1:-1),fl=Math.cos(rot)<0;
    this.aU.setPosition(sh.x,sh.y).setRotation(r.a1).setFlipY(Math.cos(r.a1)<0).setDepth(ad);
    this.aF.setPosition(sh.x+r.jx,sh.y+r.jy).setRotation(r.a2).setFlipY(Math.cos(r.a2)<0).setDepth(ad+.1);
    this.arm.setPosition(sh.x+r.hx,sh.y+r.hy).setScale(S*as,S).setRotation(rot).setFlipY(fl).setDepth(ad+.05)}
   this.fx.setDepth(dep+2);
   this.mcd-=dt;
   const wantMag=JD(k.L)||inp.mag;this.noMana=Math.max(0,this.noMana-dt);
   if(wantMag&&this.mana<25)this.noMana=.45;
   if(wantMag&&this.mcd<=0&&this.mana>=25){this.mana-=25;this.mcd=1.1;this.pools.push({w:{x:p.x,y:p.y},life:4,age:0,bt:0});this.splash(sp.x,sp.y);
    for(const v of this.vases)if(v.alive&&Math.hypot(v.w.x-p.x,v.w.y-p.y)<PR)this.breakVase(v)}
   inp.mag=false;
   this.poolG.clear();
   this.pools=this.pools.filter(b=>{b.life-=dt;b.age+=dt;b.bt-=dt;if(b.life<=0)return false;
    const gr=Math.min(1,b.age/.3),ge=1-Math.pow(1-gr,3),fd=Math.min(1,b.life/.6),q=iso(b.w.x,b.w.y),rx=PR*ge*K*1.414,ry=rx/2,G=this.poolG;b.r=PR*ge;
    G.fillStyle(0x0d4a86,.42*fd);G.fillEllipse(q.x,q.y,rx*2,ry*2);G.fillStyle(0x1f8fd0,.3*fd);G.fillEllipse(q.x,q.y,rx*1.7,ry*1.7);G.fillStyle(0x5fd4ec,.16*fd);G.fillEllipse(q.x-rx*.12,q.y-ry*.15,rx*1.05,ry*1.05);
    for(let i=0;i<4;i++){const rr=(now/1500+i/4)%1;G.lineStyle(2.5,0xcff3fb,(1-rr)*.65*fd);G.strokeEllipse(q.x,q.y,rx*2*rr,ry*2*rr)}
    G.lineStyle(3,0xa6f5f3,.8*fd);G.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.283,wv=1+Math.sin(a*7+now/260)*.025+Math.sin(a*3-now/400)*.02,x=q.x+Math.cos(a)*rx*wv,y=q.y+Math.sin(a)*ry*wv;if(i)G.lineTo(x,y);else G.moveTo(x,y)}G.strokePath();
    if(b.bt<=0){b.bt=.09;const a=Math.random()*6.283,rr=Math.sqrt(Math.random());this.drop(q.x+Math.cos(a)*rx*rr,q.y+Math.sin(a)*ry*rr,(Math.random()-.5)*8,-14-Math.random()*12,1.5+Math.random()*2)}
    return true});
   this.tele.clear();this.bars.clear();
   const sword=(x,y,col)=>{const b=this.bars;b.lineStyle(5,0x0b0808,1);b.lineBetween(x-4,y+5,x+5,y-6);b.lineBetween(x-5,y,x+1,y+6);b.lineStyle(2.5,col,1);b.lineBetween(x-4,y+5,x+5,y-6);b.lineStyle(2,col,1);b.lineBetween(x-5,y,x+1,y+6)};
   for(const e of alive){
    if(e.hp<=0)continue;
    if(e.wet>0)e.wet-=dt;e.stuck=false;for(const b of this.pools)if(Math.hypot(e.w.x-b.w.x,e.w.y-b.w.y)<b.r){e.stuck=true;break}
    if(e.stuck&&e.st!=="lunge"){e.wet=.6;if(e.st==="tele"){e.st="chase";e.t=.6}e.pt=(e.pt||0)-dt;if(e.pt<=0){e.pt=.5;this.hit(e,0,0,3);if(e.hp<=0)continue}}else if(!e.stuck)e.pt=.25;
    const dx=p.x-e.w.x,dy=p.y-e.w.y,d=Math.hypot(dx,dy)||1;e.t-=dt;let sx=.5,sy=.5,bobE=0,tilt=0,shS=1,offx=0;
    if(e.st==="chase"){const vv=(e.wet>0?34:62)*e.sp;if(e.stuck){offx=Math.sin(now/28+e.i)*2;sy=.5-.03*Math.abs(Math.sin(now/90+e.i));e.t=Math.max(e.t,.35)}else if(d>26*e.sc){e.w.x+=dx/d*vv*dt;e.w.y+=dy/d*vv*dt}bobE=-Math.abs(Math.sin(now/95+e.i*2))*4;if(d<130&&e.t<=0){e.st="tele";e.t=.55}}
    else if(e.st==="tele"){const f=1-e.t/.55;sx=.5+.1*f;sy=.5-.13*f;tilt=9*f;offx=Math.sin(now/20)*1.8*f;
     if(e.t<=0){const L=Math.min(d+30,210);e.st="lunge";e.T=.44;e.t=e.T;e.hitDone=false;e.from={x:e.w.x,y:e.w.y};e.to={x:Phaser.Math.Clamp(e.w.x+dx/d*L,12,R-12),y:Phaser.Math.Clamp(e.w.y+dy/d*L,12,R-12)};e.lf=iso(e.to.x,e.to.y).x<iso(e.from.x,e.from.y).x}}
    else if(e.st==="lunge"){const f=1-Math.max(0,e.t)/e.T,a=Math.sin(Math.PI*f);e.w.x=e.from.x+(e.to.x-e.from.x)*f;e.w.y=e.from.y+(e.to.y-e.from.y)*f;bobE=-a*56*e.sc;tilt=-26+54*f;sx=.62;sy=.45;shS=1-.45*a;
     const dd=Math.hypot(p.x-e.w.x,p.y-e.w.y);
     if(!e.hitDone&&f>.3&&dd<26*e.sc&&this.inv<=0){e.hitDone=true;this.hp=Math.max(0,this.hp-e.dmg);this.float(sp.x,sp.y-100,"-"+e.dmg,"#ff7a6a");this.inv=.8;this.cameras.main.shake(140,.004+e.dmg*.0004);this.torso.setTintFill(0xff8a7a);this.time.delayedCall(110,()=>this.torso.clearTint());
      const l=Math.hypot(e.to.x-e.from.x,e.to.y-e.from.y)||1;p.x+=(e.to.x-e.from.x)/l*16;p.y+=(e.to.y-e.from.y)/l*16;
      const fl=this.add.ellipse(sp.x,sp.y-40,20,20,0xffffff,.9).setDepth(8200);this.tweens.add({targets:fl,scale:3.2,alpha:0,duration:180,onComplete:()=>fl.destroy()});
      for(let i=0;i<8;i++){const an=i/8*6.283;this.drop(sp.x,sp.y-40,Math.cos(an)*44,Math.sin(an)*30,3,0xff5a4a)}}
     if(e.t<=0){e.st="land";e.t=.28;const z=iso(e.w.x,e.w.y);for(let i=0;i<5;i++){const c=this.add.ellipse(z.x+(Math.random()-.5)*40*e.sc,z.y+(Math.random()-.5)*12,18,9,0xcfe8ea,.5).setDepth(8);this.tweens.add({targets:c,scale:2.4,alpha:0,y:c.y-8,duration:400,onComplete:()=>c.destroy()})}}}
    else{const f=Math.max(0,e.t)/.28;sx=.5+.12*f;sy=.5-.16*f;if(e.t<=0){e.st="chase";e.t=1.2+Math.random()}}
    e.w.x=Phaser.Math.Clamp(e.w.x,12,R-12);e.w.y=Phaser.Math.Clamp(e.w.y,12,R-12);
    const q=iso(e.w.x,e.w.y),left=e.st==="lunge"||e.st==="land"?e.lf:sp.x<q.x;
    sx*=e.sc;sy*=e.sc;
    {let la=[0,0,0,0];
     if(e.st==="chase"&&e.stuck){const s=Math.sin(now/45+e.i)*9;la=[s,-s,-s,s]}
     else if(e.st==="chase"&&d>26*e.sc){e.ph=(e.ph||e.i)+dt*12*e.sp*(e.wet>0?.6:1);const s=Math.sin(e.ph)*30;la=[s,-s,-s,s];bobE=-Math.abs(Math.cos(e.ph))*3}
     else if(e.st==="tele"){const f=1-e.t/.55;la=[-24*f,28*f,-24*f,28*f]}
     else if(e.st==="lunge"){const f=1-Math.max(0,e.t)/e.T,fr=f<.7?-62:-62+90*(f-.7)/.3,bk=f<.5?58:58-70*(f-.5)/.5;la=[fr,bk,fr,bk]}
     else if(e.st==="land")la=[14,-14,14,-14];
     e.s.legs.forEach((l,i)=>l.setAngle(la[i]))}
    e.s.setPosition(q.x+offx,q.y+bobE).setScale(left?-sx:sx,sy).setAngle(left?-tilt:tilt).setDepth(100+q.y+(e.st==="lunge"?30:0));e.sh.setPosition(q.x,q.y).setDepth(95+q.y).setScale(e.sc*shS);
    if(e.flash>0){e.flash-=dt;e.s.setTintFill(0xffffff)}else if(e.st==="tele")e.s.setTint(0xff9a7a);else if(e.wet>0)e.s.setTint(0x7fc8ff);else if(e.tier===3)e.s.setTint(0xffa590);else e.s.clearTint();
    {const bw=46*e.sc,by=q.y-62*e.sc+bobE,bx=q.x-bw/2+(e.tier*7),b=this.bars;b.fillStyle(0x0b0808,.9);b.fillRoundedRect(bx-2,by-2,bw+4,10,3);b.fillStyle(0x4a1a1a,1);b.fillRect(bx,by,bw,6);b.fillStyle(0xe0484a,1);b.fillRect(bx,by,bw*Math.max(0,e.hp)/e.max,6);
     const col=[0,0xd9d9d9,0xf0c24a,0xff5a3a][e.tier];for(let i=0;i<e.tier;i++)sword(bx-10-i*13,by+3,col)}
    if(e.st==="tele"){const f=1-e.t/.55;this.tele.lineStyle(3,0xff4a3a,.9);this.tele.strokeEllipse(q.x,q.y,50+f*60,20+f*24);this.tele.fillStyle(0xff4a3a,.18);this.tele.fillEllipse(q.x,q.y,50+f*60,20+f*24)}
   }
   this.inv-=dt;const al=this.inv>0&&!dashing?(Math.floor(now/70)%2?.45:1):1;this.body.setAlpha(al);this.armP.forEach(a=>a.setAlpha(al));
   const u=this.ui;u.clear();u.fillStyle(0x0b0808,.75);u.fillRoundedRect(20,12,228,24,6);u.fillStyle(0xc0392b,1);u.fillRoundedRect(24,16,Math.max(0,220*this.hp/100),16,4);
   for(let i=0;i<2;i++){u.fillStyle(i<this.dashes?0xf3e3cc:0x3a3028,1);u.fillCircle(270+i*26,24,9);u.lineStyle(2,0x0b0808,1);u.strokeCircle(270+i*26,24,9)}
   const nm=this.noMana>0&&Math.floor(now/80)%2;u.fillStyle(nm?0x7a1c1c:0x0b0808,.8);u.fillRoundedRect(20,40,128,18,5);u.fillStyle(0x2f9fe0,1);if(this.mana>0)u.fillRoundedRect(24,43,120*this.mana/50,12,3);u.lineStyle(2,0x0b0808,1);u.lineBetween(84,41,84,57);
   u.fillStyle(0x0b0808,.7);u.fillRoundedRect(W-172,10,158,28,8);u.fillStyle(0xe8c060,1);u.fillCircle(W-152,24,8);u.lineStyle(2,0x0b0808,1);u.strokeCircle(W-152,24,8);
   u.fillStyle(0xc9963a,1);u.fillPoints([{x:W-70,y:15},{x:W-61,y:24},{x:W-70,y:33},{x:W-79,y:24}],true);u.strokePoints([{x:W-70,y:15},{x:W-61,y:24},{x:W-70,y:33},{x:W-79,y:24}],true);
   this.tHP.setText(Math.ceil(this.hp)+" / 100");
   this.tD.setText(String(this.drac));this.tB.setText(String(this.bronze));
   if(this.joy){u.lineStyle(3,0xf3e3cc,.5);u.strokeCircle(this.joy.x,this.joy.y,60);u.fillStyle(0xf3e3cc,.5);u.fillCircle(this.joy.x+inp.x*60,this.joy.y+inp.y*60,22)}
   if(this.hp<=0){this.over=true;this.body.setAngle(this.face*-84).setAlpha(.75);this.armP.forEach(a=>a.setVisible(false));this.fx.clear();this.msg.setText("Você caiu");this.sub.setText("De volta ao acampamento. Aperte R ou toque em Atacar.")}
   else if(!alive.length){this.over=true;this.doorG.fillStyle(0x58d8e8,.55);this.doorG.fillPoints(this.doorPts,true);this.msg.setText("Sala limpa!");this.sub.setText("A porta abriu. Aperte R ou toque em Atacar para repetir.")}
  }
 };
}
function boot(){
 const on=document.getElementById("arte").classList.contains("on");
 if(game){if(on)game.loop.wake();else game.loop.sleep();return}
 if(!on)return;
 if(!window.Phaser){stat.textContent="Não foi possível carregar o Phaser neste ambiente. A sala de teste precisa dele.";return}
 game=new Phaser.Game({type:Phaser.AUTO,parent:"game",width:W,height:H,backgroundColor:"#040d10",banner:false,audio:{noAudio:true},input:{activePointers:3},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:makeScene()});
 window.__sala=game;
}
addEventListener("hashchange",()=>setTimeout(boot,0));
boot();
}
