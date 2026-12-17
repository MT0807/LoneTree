import {bindFields, field, reduced} from './ui.js';

export const effectNames = [
  ['fade','透明度渐显','Fade In','从透明到可见建立出场。','Opacity moves from transparent to visible.','文字与轻量反馈。','Copy and subtle feedback.'],
  ['slide','位移入场','Slide Reveal','用位移建立来源和方向。','Translation establishes origin and direction.','从边缘进入的图文。','Content entering from an edge.'],
  ['scale','缩放','Scale','以尺度变化强调层级。','A scale change emphasizes hierarchy.','产品细节与反馈确认。','Product details and confirmation.'],
  ['mask','遮罩揭示','Mask Reveal','随时间扩大裁切范围。','Expand a clipping region over time.','摄影和案例标题入场。','Photography and case title reveals.'],
  ['marquee','循环滚动','Marquee','复制连续内容形成重复节奏。','Repeat consecutive content to create rhythm.','合作伙伴与专题视觉；提供暂停。','Editorial graphics and partners; offer pause.'],
  ['parallax','视差','Parallax','不同层采用不同速度，产生深度。','Layers move at different speeds to suggest depth.','展示层级与景深。','Demonstrate layers and apparent depth.'],
  ['rotate','三维变换','3D Transform','用透视与空间旋转改变朝向。','Perspective and spatial rotation change orientation.','产品卡及物件演示。','Product cards and object demonstrations.'],
  ['stagger','交错入场','Stagger','按固定间隔延迟多个元素。','Offset several entrances by a fixed interval.','列表、图标和按顺序阅读的内容。','Lists, icons and ordered content.']
];

const curves = {
  linear:[0,0,1,1], 'ease-in':[.42,0,1,1], 'ease-out':[0,0,.58,1],
  'ease-in-out':[.42,0,.58,1], overshoot:[.34,1.56,.64,1]
};

function frames(id, d, i) {
  switch (id) {
    case 'fade': return [{opacity:0},{opacity:1}];
    case 'scale': return [{transform:'scale(.35)'},{transform:'scale(1)'}];
    case 'mask': return [{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}];
    case 'marquee': return [{transform:'translateX(0)'},{transform:'translateX(-50%)'}];
    case 'parallax': return [{transform:'translateX(0)'},{transform:'translateX('+d*(i+1)/3+'px)'}];
    case 'rotate': return [{transform:'perspective(420px) rotateY(-100deg)'},{transform:'perspective(420px) rotateY(0deg)'}];
    case 'stagger': return [{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'translateY(0)'}];
    case 'easing': return [{transform:'translateX(0)'},{transform:'translateX('+d+'px)'}];
    default: return [{transform:'translateX(-'+d+'px)',opacity:0},{transform:'translateX(0)',opacity:1}];
  }
}

function easingTime(fraction,[x1,y1,x2,y2]) {
  const bezier = (p,a,b) => 3*(1-p)**2*p*a + 3*(1-p)*p*p*b + p**3;
  let min=0, max=1;
  for (let i=0;i<16;i++) {
    const p=(min+max)/2;
    if (bezier(p,x1,x2)<fraction) min=p; else max=p;
  }
  return bezier((min+max)/2,y1,y2);
}

export function mountMotion(root,id,t,code) {
  const easing=id==='easing';
  const slider=(key,zh,en,value,min,max,step)=>field(key,t(zh,en),null,value,min,max,step);
  const chart='<div class="chart"><svg viewBox="0 0 120 120" role="img" aria-label="'+t('时间与位移曲线','Time versus displacement curve')+'"><path d="M10 95H110 M10 95V10" fill="none" stroke="currentColor" opacity=".35"/><path class="curve" fill="none" stroke="currentColor" stroke-width="2"/><circle r="4" class="curve-point" fill="currentColor"/></svg><output>0%</output></div>';
  const object=id==='marquee' ? '<div class="actor marquee"><span>'+ t('形态／场域／研究／','FORM / FIELD / STUDIES / ') +'</span><span aria-hidden="true">'+ t('形态／场域／研究／','FORM / FIELD / STUDIES / ') +'</span></div>'
    : Array.from({length:['parallax','stagger'].includes(id)?3:1},(_,i)=>'<div class="actor"><span>0'+(i+1)+'</span></div>').join('');
  root.innerHTML='<div class="stage motion-stage '+(easing?'has-curve':'')+'"><div class="motion-actors">'+object+'</div>'+(easing?chart:'')+'</div><form class="controls">'+
    field('curve',t('缓动','Easing'),Object.keys(curves).map((name,i)=>[name,t(['线性','缓入','缓出','缓入缓出','越界回弹'][i],name)]))+
    slider('duration','时长（毫秒）','Duration (ms)',850,150,2800,50)+slider('delay','延时（毫秒）','Delay (ms)',0,0,1200,50)+
    (['easing','slide','parallax'].includes(id)?slider('distance','位移（像素）','Distance (px)',100,10,180,5):'')+
    '<div class="control-actions"><button type="button" data-act="play">'+t('播放','Play')+'</button><button type="button" data-act="pause">'+t('暂停','Pause')+'</button><button type="button" data-act="replay">'+t('重播','Replay')+'</button><button type="reset">'+t('重置','Reset')+'</button></div></form>';
  const actors=[...root.querySelectorAll('.actor')];
  const curve=root.querySelector('.curve'), point=root.querySelector('.curve-point'), progress=root.querySelector('.chart output');
  const form=root.querySelector('form');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let animations=[], settings, raf=0;

  function updateChart(fraction) {
    if (!easing) return;
    const position=easingTime(fraction,curves[settings.curve]);
    point.setAttribute('cx',String(10+100*fraction));
    point.setAttribute('cy',String(95-65*position));
    progress.value=Math.round(fraction*100)+'%';
  }
  function tick() {
    const animation=animations[0];
    if (!root.isConnected || !animation) return;
    const time=Number(animation.currentTime ?? 0);
    updateChart(Math.max(0,Math.min(1,(time-Number(settings.delay))/Number(settings.duration))));
    if (animation.playState==='running' && easing) raf=requestAnimationFrame(tick);
  }
  /** @returns {[Keyframe[], KeyframeAnimationOptions][]} */
  function specification() {
    const curve=settings.curve==='overshoot'?'cubic-bezier('+curves.overshoot.join(', ')+')':settings.curve;
    const max=Math.max(0,root.querySelector('.motion-actors').clientWidth-82);
    const d=Math.min(Number(settings.distance || 100),max);
    return actors.map((_,i)=> [frames(id,d,i),{duration:Number(settings.duration),delay:Number(settings.delay)+(id==='stagger'?i*120:0),easing:curve,iterations:id==='marquee'?Infinity:1,fill:'both'}]);
  }
  function prepare(run) {
    cancelAnimationFrame(raf);
    for (const old of animations) old.cancel();
    const specs=specification();
    code('const targets = document.querySelectorAll(".actor");\nconst specs = '+JSON.stringify(specs,(_,value)=>value===Infinity?'Infinity':value,2).replace(/"Infinity"/g,'Infinity')+';\nconst animations = specs.map(([frames, options], i) => targets[i].animate(frames, options));\n// Pause: animations.forEach(animation => animation.pause());\n// Replay: animations.forEach(animation => { animation.currentTime = 0; animation.play(); });');
    animations=actors.map((actor,i)=>{
      const [keyframes,timing]=specs[i];
      const animation=actor.animate(keyframes,timing);
      if (!run || reduced()) {
        animation.pause();
        animation.currentTime=reduced()?Number(timing.duration)+timing.delay:0;
      }
      return animation;
    });
    if (easing) {
      curve.setAttribute('d',Array.from({length:51},(_,i)=> (i?'L':'M')+(10+i*2)+' '+(95-65*easingTime(i/50,curves[settings.curve]))).join(' '));
      tick();
    }
  }
  bindFields(form,data=>{
    const wasPlaying=animations[0]?.playState==='running';
    settings=data;
    prepare(wasPlaying);
  });
  form.addEventListener('reset',()=>queueMicrotask(()=>prepare(false)));
  form.addEventListener('click',event=>{
    const action=event.target.closest('[data-act]')?.dataset.act;
    if (action==='pause') animations.forEach(animation=>animation.pause());
    if (action==='replay' || (action==='play' && animations[0]?.playState==='finished')) prepare(true);
    else if (action==='play' && !reduced()) {
      animations.forEach(animation=>animation.play());
      cancelAnimationFrame(raf);
      tick();
    }
  });
  const resetForPreference = () => prepare(false);
  preference.addEventListener('change',resetForPreference);
  return () => {
    preference.removeEventListener('change',resetForPreference);
    cancelAnimationFrame(raf);
    animations.forEach(animation=>animation.cancel());
  };
}

export function mountScroll(root,t,code) {
  root.innerHTML='<div tabindex="0" class="stage scroll-stage" aria-label="'+t('独立滚动实验，使用方向键或滚轮','Independent scroll stage, use arrows or the wheel')+'"><div class="scroll-spacer">'+t('向下滚动，观察阈值与进度','Scroll down to inspect threshold and progress')+'</div><div class="scroll-track"><div class="scroll-sticky"><span class="scroll-orb"></span><strong>'+t('粘性场景','Sticky scene')+'</strong><output>0%</output><progress max="100" value="0"></progress><p class="scroll-reveal">'+t('已越过触发阈值','Trigger threshold crossed')+'</p></div></div><div tabindex="0" class="horizontal" aria-label="'+t('独立横向系列','Independent horizontal series')+'"><div>'+t('01 / 体块','01 / MASS')+'</div><div>'+t('02 / 线条','02 / LINE')+'</div><div>'+t('03 / 光线','03 / LIGHT')+'</div></div></div><button class="reset-stage" type="button">'+t('重置滚动','Reset scroll')+'</button>';
  const stage=root.querySelector('.scroll-stage');
  const gallery=root.querySelector('.horizontal');
  const section=root.querySelector('.scroll-track');
  function update() {
    const start=section.offsetTop;
    const p=Math.min(1,Math.max(0,(stage.scrollTop-start+stage.clientHeight*.35)/Math.max(1,section.offsetHeight-stage.clientHeight*.5)));
    const percent=Math.round(p*100);
    section.style.setProperty('--parallax',reduced()?'0px':p*90+'px');
    section.classList.toggle('is-revealed',p>=.25);
    section.querySelector('output').value=percent+'%';
    section.querySelector('progress').value=percent;
  }
  stage.addEventListener('scroll',update,{passive:true});
  gallery.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    gallery.scrollLeft += event.key==='ArrowLeft' ? -110 : 110;
  });
  root.querySelector('button').addEventListener('click',()=>{stage.scrollTop=0;gallery.scrollLeft=0;update();});
  update();
  code('const start = section.offsetTop;\nconst progress = Math.min(1, Math.max(0, (stage.scrollTop - start + stage.clientHeight * .35) /\n  Math.max(1, section.offsetHeight - stage.clientHeight * .5)));\nsection.classList.toggle("is-revealed", progress >= .25);\nsection.style.setProperty("--parallax", reducedMotion ? "0px" : progress * 90 + "px");\n/* .scroll-sticky { position: sticky; top: 0; } .horizontal { overflow-x:auto; } */');
}
