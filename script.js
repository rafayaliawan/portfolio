"use strict";
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------
   ORIGINAL SOUND EFFECTS: all generated inside the browser.
   No external audio, no soundtrack, no downloaded media.
   The user's click unlocks audio; mute is available.
------------------------------------------------------- */
let audioContext=null,soundEnabled=true;
function sound(kind){
 if(!soundEnabled)return;
 try{
  const AudioCtor=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtor)return;
  audioContext=audioContext||new AudioCtor();
  const ctx=audioContext,t=ctx.currentTime;
  if(ctx.state==="suspended")ctx.resume().catch(()=>{});
  const duration=kind==="clap"?.135:kind==="camera"?.075:.045;
  const length=Math.round(ctx.sampleRate*duration);
  const buffer=ctx.createBuffer(1,length,ctx.sampleRate);
  const data=buffer.getChannelData(0);
  for(let i=0;i<length;i++){
   const x=i/ctx.sampleRate;
   const fast=Math.exp(-x/(kind==="clap"?.016:.009));
   const tail=kind==="clap"?.19*Math.exp(-x/.045):0;
   data[i]=(Math.random()*2-1)*(fast+tail);
  }
  const source=ctx.createBufferSource();source.buffer=buffer;
  const filter=ctx.createBiquadFilter();filter.type="bandpass";
  filter.frequency.value=kind==="clap"?1700:kind==="camera"?3100:2100;
  filter.Q.value=kind==="clap"?.72:1.3;
  const gain=ctx.createGain();gain.gain.setValueAtTime(kind==="clap"?.42:.16,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  source.connect(filter).connect(gain).connect(ctx.destination);source.start(t);
  /* The short wooden lower impact makes the clap less like a digital beep. */
  if(kind==="clap"){
   const osc=ctx.createOscillator(),low=ctx.createGain();
   osc.type="triangle";osc.frequency.setValueAtTime(210,t);osc.frequency.exponentialRampToValueAtTime(100,t+.055);
   low.gain.setValueAtTime(.075,t);low.gain.exponentialRampToValueAtTime(.0001,t+.07);
   osc.connect(low).connect(ctx.destination);osc.start(t);osc.stop(t+.075);
  }
 }catch(_){/* Sound is progressive enhancement: the interaction still works. */}
}
$("#sound-toggle").addEventListener("click",()=>{
 soundEnabled=!soundEnabled;
 $("#sound-toggle").textContent=soundEnabled?"Sound on":"Sound off";
 $("#sound-toggle").setAttribute("aria-pressed",String(soundEnabled));
});

/* ------------------------------------------------------
   LIGHTS. CAMERA. ACTION.
------------------------------------------------------- */
const opening=$("#opening"),portfolio=$("#portfolio");
const light=$("#light-switch"),camera=$("#intro-camera"),clapper=$("#intro-clapper");
const introTitle=$("#opening-title"),introSubtitle=$("#opening-subtitle"),openingCount=$("#opening-count");
const indicators=[$("#step-light"),$("#step-cam"),$("#step-act")];
let step=0,introBusy=false,introTimer=null;
function setStep(n){
 step=n;opening.dataset.step=String(n);
 const states=[
  ["Turn the light on.","Every great scene starts somewhere.",light],
  ["LIGHTS.","Good. Now click the camera.",camera],
  ["CAMERA.","One last thing. Clap the clapperboard.",clapper],
  ["ACTION!","That's our cue.",clapper]
 ];
 introTitle.textContent=states[n][0];introSubtitle.textContent=states[n][1];
 openingCount.textContent=n===3?"STAGE 03 / 03":"STAGE 0"+(n+1)+" / 03";
 [light,camera,clapper].forEach(prop=>{prop.hidden=prop!==states[n][2];prop.disabled=n===3});
 indicators.forEach((el,i)=>{
  el.classList.toggle("current",i===Math.min(n,2));
  el.classList.toggle("done",i<n);
 });
 if(n<3)states[n][2].focus({preventScroll:true});
}
function enterPortfolio({animate=true,focus=true}={}){
 clearTimeout(introTimer);
 opening.hidden=true;opening.classList.remove("closing","flashing");
 portfolio.hidden=false;portfolio.classList.toggle("entering",animate&&!reduced);
 introBusy=false;
 if(!location.hash)window.scrollTo({top:0,behavior:"auto"});
 else{
  const id=location.hash.slice(1);
  const target=document.getElementById(id);
  if(target)target.scrollIntoView({block:"start",behavior:"auto"});
 }
 if(focus&&!location.hash)$("#main").setAttribute("tabindex","-1");
 if(focus&&!location.hash)$("#main").focus({preventScroll:true});
}
light.addEventListener("click",()=>{
 if(introBusy||step!==0)return;
 sound("switch");
 setStep(1);
});
camera.addEventListener("click",()=>{
 if(introBusy||step!==1)return;
 sound("camera");
 setStep(2);
 if(!reduced){opening.classList.remove("flashing");void opening.getBoundingClientRect();opening.classList.add("flashing")}
});
clapper.addEventListener("click",()=>{
 if(introBusy||step!==2)return;
 introBusy=true;sound("clap");setStep(3);
 if(reduced){enterPortfolio({animate:false});return}
 introTimer=setTimeout(()=>{
  opening.classList.add("closing");
  introTimer=setTimeout(()=>enterPortfolio(),420);
 },380);
});
$("#skip-intro").addEventListener("click",()=>enterPortfolio({animate:false}));
$("#replay-opening").addEventListener("click",()=>{
 clearTimeout(introTimer);introBusy=false;
 portfolio.hidden=true;portfolio.classList.remove("entering");
 opening.hidden=false;opening.classList.remove("flashing","closing");
 if(location.hash)history.replaceState(null,"",location.pathname+location.search);
 window.scrollTo({top:0,behavior:"auto"});
 setStep(0);
});

/* ------------------------------------------------------
   ANIMATED ROLE SELECTOR.
   Each role has a complete visual scene and corresponding
   information. Character illustrations are not footage.
------------------------------------------------------- */
const roles=[
 {id:"camera",label:"BEHIND THE CAMERA",kicker:"PRODUCTION / DIRECTION",title:"Cool behind the camera.",description:"A creative idea is only useful if you can bring it to life. I worked in the production team of Mazaq Raat from 2023 to late 2025 and develop my own work as a writer and director. Behind the lens, the approach is controlled, focused and attentive to how a scene comes together.",points:["Television production experience","Direction and creative production","Creative planning and content creation"],alt:"Rafay's crooked-glasses character calmly operating a tripod-mounted camera"},
 {id:"actor",label:"IN FRONT OF IT",kicker:"ACTING / COMEDY / PERFORMANCE",title:"And then the camera turns.",description:"On-screen work is where I get to play. I appear as an actor in my own creative projects, have been a guest on Hasna Mana Hai, and perform Shah Rukh Khan parodies. Comedy and performance let me experiment with expression, timing and character.",points:["Acting in original creative projects","Television guest appearance","Comedy writing and parody performance"],alt:"The character walks into the spotlight, reveals a red costume and mischievously dances"},
 {id:"mic",label:"GIVE HIM THE MIC",kicker:"VOICE-OVER / RAP / DELIVERY",title:"Okay. My turn.",description:"Whether it is voice-over artistry, rap or on-screen dialogue, delivery matters. I am interested in how rhythm, timing, tone and personality bring words to life. These are part of my creative practice, alongside comedy and performance.",points:["Voice-over artistry","Rap and spoken delivery","Comedy and expressive performance"],alt:"The original character playfully takes a microphone from another stick figure"},
 {id:"writer",label:"WORDS & IDEAS",kicker:"WRITING / CONTENT / CREATIVE LEADERSHIP",title:"Before the action, a line.",description:"Writing is part of everything I make, from scripts and comedy to content creation. As Director of Khatoons Hub, a women's empowerment organization, I create content and organize events that bring ideas to a wider audience.",points:["Screenwriting and content writing","Comedy writing and original ideas","Content creation and event coordination"],alt:"Rafay writes on a paper as a lightbulb-shaped idea appears"}
];
const roleTabs=$$('[data-role]'),stage=$("#stage-board");
let roleIndex=0,take=1,initialScenePlayed=false;
function playScene(increment=false){
 if(increment)take++;
 $("#stage-count").textContent="SCENE "+String(roleIndex+1).padStart(2,"0")+" / TAKE "+String(take).padStart(2,"0");
 stage.classList.remove("playing");void stage.getBoundingClientRect();
 if(!reduced)stage.classList.add("playing");
}
function selectRole(i,focus=false){
 roleIndex=(i+roles.length)%roles.length;take=1;
 const r=roles[roleIndex];
 roleTabs.forEach((b,k)=>{
  b.setAttribute("aria-selected",String(k===roleIndex));
  b.tabIndex=k===roleIndex?0:-1;
 });
 $("#role-detail").setAttribute("aria-labelledby",roleTabs[roleIndex].id);
 stage.dataset.scene=r.id;
 $("#stage-name").textContent=r.label;
 $("#role-stage").setAttribute("aria-label",r.alt);
 $("#role-kicker").textContent=r.kicker;$("#role-title").textContent=r.title;$("#role-description").textContent=r.description;
 $("#role-points").replaceChildren(...r.points.map(p=>{const li=document.createElement("li");li.textContent=p;return li;}));
 initialScenePlayed=true;playScene();
 if(focus)roleTabs[roleIndex].focus();
}
roleTabs.forEach((button,i)=>{
 button.addEventListener("click",()=>selectRole(i));
 button.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){
   e.preventDefault();
   selectRole(e.key==="Home"?0:e.key==="End"?roles.length-1:roleIndex+(e.key==="ArrowRight"?1:-1),true);
  }
 });
});
$("#replay-scene").addEventListener("click",()=>playScene(true));
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)&&!initialScenePlayed){initialScenePlayed=true;playScene();observer.disconnect();}
 },{threshold:.4});
 observer.observe(stage);
}else initialScenePlayed=true;

/* ------------------------------------------------------
   SELECTED PROJECTS — No fabricated trailers or film stills.
------------------------------------------------------- */
const projects={
 munde:{kicker:"ORIGINAL SHORT FILM",title:"Munde Busy",description:"An original short-film project created by Rafay Ali. It sits within his broader creative practice in filmmaking, performance and storytelling. The illustrated title card on this website is a graphic treatment, not a frame from the film."},
 parody:{kicker:"COMEDY / ON-SCREEN PERFORMANCE",title:"Shah Rukh Khan parodies",description:"Rafay's parody work explores comic performance and mimicry. It is an opportunity to play with expressions, delivery and comedic timing while drawing on his interest in film. The animated character in this portfolio is original and is not an impersonation or actual footage."},
 screen:{kicker:"TELEVISION APPEARANCE",title:"Hasna Mana Hai",description:"Rafay appeared on screen as a guest on the television entertainment programme Hasna Mana Hai. His work spans the two sides of broadcasting: his production-team experience at Mazaq Raat and his own on-screen performance."},
 rap:{kicker:"CREATIVE PRACTICE",title:"Rap, voice-over & content",description:"Rhythm, voice and the way a line is delivered are key interests in Rafay's creative work. He works as a voice-over artist, creates content and explores rap and comedy writing. His creative practice includes both writing and performance."}
};
const filterButtons=$$("[data-filter]"),filmCards=$$(".film-card");
filterButtons.forEach(b=>b.addEventListener("click",()=>{
 const category=b.dataset.filter;
 filterButtons.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
 filmCards.forEach(card=>card.hidden=category!=="all"&&category!==card.dataset.category);
}));
const dialog=$("#project-dialog");
let lastTrigger=null;
$$("[data-project]").forEach(b=>b.addEventListener("click",()=>{
 const p=projects[b.dataset.project];if(!p)return;
 lastTrigger=b;
 $("#project-kicker").textContent=p.kicker;$("#project-title").textContent=p.title;$("#project-description").textContent=p.description;
 dialog.showModal();document.body.style.overflow="hidden";$("#dialog-close").focus();
}));
$("#dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener("close",()=>{document.body.style.overflow="";if(lastTrigger)lastTrigger.focus({preventScroll:true})});

/* Credits expand naturally using native details. Print expands all temporarily. */
let printStates=[];
window.addEventListener("beforeprint",()=>{
 printStates=$$(".credit-list details").map(d=>d.open);
 $$(".credit-list details").forEach(d=>d.open=true);
});
window.addEventListener("afterprint",()=>$$(".credit-list details").forEach((d,i)=>d.open=printStates[i]||false));
$("#print-cv").addEventListener("click",()=>window.print());

/* Deep links skip the opening, so reviewers can go straight to a section. */
if(location.hash&&document.getElementById(location.hash.slice(1)))enterPortfolio({animate:false,focus:false});
else setStep(0);
