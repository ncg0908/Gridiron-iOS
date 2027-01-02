/* node tests/shake-check.js [seed] [seconds]
   Draws plays at 60 pictures a second and looks for two things nobody should ever see:
   a player who shakes (his head, hips or shoulders go back and forth from one picture to the next), and a runner who lies on the grass and then runs on.
   Needs Playwright and Chromium. */
const path=require('path'),{chromium}=require('playwright');const [,,seed='1',sec='60']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:402,height:874}});p.on('pageerror',e=>console.log('PE',e.message));
await p.addInitScript(s=>{let a=+s;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};const o=performance.now.bind(performance);window.__now=o;window.__T=null;performance.now=()=>window.__T??o();},seed);
await p.goto('file://'+path.join(__dirname,'..','index.html'));await p.waitForTimeout(300);
const r=await p.evaluate(ms=>{generateLeague();G.user=5;hireUserGM(5);careerMigrate();UI.menu=false;const E=[],END=__now()+ms,g=G.sched.flat()[0];let n=0,men=0;G.user=g.h;simGame(g,true);g.played=true;openLive(g.id);render();const L=UI.live;L.playing=false;renderLive(true);window.requestAnimationFrame=()=>1;window.setTimeout=()=>0;window.renderLive=()=>{};
 const PARTS=['head','hip','shoulder'],STEP=.006,LONG=4;
 for(let i=0;i<g.plays.length&&__now()<END;i++){if(!/^(run|pass|td|sack)$/.test(g.plays[i].type))continue;FVS.limit(1);__T=2e6+n*60000;const S=fvScript(g,i,0);if(!S||!S.play)continue;n++;FV.cam.ok=0;L.playing=true;L.speed=1;L.idx=i;const H=new Map();let flat=0;
  FVP.onsim=({s,sec,out})=>{const W=S.play,c=S.of.get(W.car);for(const z of out){const J=z.J;if(!J.hip)continue;const lift=(z.lift||0)/s;if(z.a===c&&z.has&&!W.dvc&&sec<Math.min(W.Tc,W.Tgl??99)-.4&&J.head[2]+lift<.9)flat++;if(!H.has(z.a.key))H.set(z.a.key,[]);H.get(z.a.key).push(PARTS.map(k=>J[k][2]+lift));}};
  fvStart(S,S.rdur,false,0,0,true);const T0=__T;for(let k=0;k<S.secs*60;k++){__T=T0+k*1000/60;fvDraw(__T);}FVP.onsim=null;men+=H.size;if(flat)E.push('play '+i+': the runner is on the grass for '+flat+' pictures and runs on');
  for(const [key,h] of H)PARTS.forEach((part,j)=>{let run=0,was=0;for(let m=1;m<h.length-1;m++){const d=(h[m+1][j]-2*h[m][j]+h[m-1][j])/4;run=d*was<0&&Math.min(Math.abs(d),Math.abs(was))>STEP?run+1:0;was=d;if(run===LONG)E.push('play '+i+': '+key+' shakes, '+part+' at '+(m/60).toFixed(2));}});}
 __T=null;return {n,men,E};},+sec*1000);
console.log(r.n,'plays',r.men,'men, problems',r.E.length);for(const e of r.E.slice(0,12))console.log('  '+e);await b.close();process.exitCode=r.E.length||!r.n?1:0;})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exitCode=1;});
