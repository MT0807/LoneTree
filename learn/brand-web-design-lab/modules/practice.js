import {bindFields, field, reduced} from './ui.js';

export function mountInteraction(root,t,code) {
  const entries=[
    ['hover',t('悬停反馈','Hover effect')],
    ['magnet',t('磁吸按钮','Magnetic button')],
    ['spot',t('光标聚光','Cursor spotlight')],
    ['drag',t('拖动物件','Draggable object')],
    ['compare',t('图像对比','Image comparison')],
    ['accordion',t('折叠信息','Accordion')],
    ['save',t('保存反馈','Microinteraction')]
  ];
  root.innerHTML='<form class="controls">'+field('mode',t('交互模式','Interaction mode'),entries)+'<button type="reset">'+t('重置','Reset')+'</button></form><div class="stage interaction-stage"></div><p class="stage-note" role="status">'+t('选择一个实验开始。','Choose an experiment.')+'</p>';
  const stage=root.querySelector('.stage'), note=root.querySelector('[role=status]');
  const say=(zh,en)=>{note.textContent=t(zh,en);};
  const implementations = {
    hover: 'button:hover, button:focus-visible, button[aria-pressed="true"] { background: var(--green); color: white; }',
    magnet: 'const bounds = stage.getBoundingClientRect();\nconst x = 14 * (2 * (event.clientX - bounds.left) / bounds.width - 1);\nconst y = 14 * (2 * (event.clientY - bounds.top) / bounds.height - 1);\nbutton.style.transform = `translate(${x}px, ${y}px)`;',
    spot: 'const bounds = stage.getBoundingClientRect();\nstage.style.setProperty("--spot-x", ((event.clientX - bounds.left) / bounds.width * 100) + "%");\n/* background:radial-gradient(circle at var(--spot-x) var(--spot-y), #cfdcbe, #242822 65%); */',
    drag: 'button.setPointerCapture(event.pointerId);\nx = Math.max(4, Math.min(96, (event.clientX - bounds.left) / bounds.width * 100));\nbutton.style.left = x + "%";\n// Keyboard arrows apply fixed steps to the same coordinates.',
    compare: 'slider.addEventListener("input", () => {\n comparison.style.setProperty("--compare", slider.value + "%");\n});\n/* .after { clip-path: inset(0 calc(100% - var(--compare)) 0 0); } */',
    accordion: '<details><summary>Materials</summary><p>Recycled material and a low-gloss finish.</p></details>',
    save: 'button.addEventListener("click", () => {\n const saved = button.getAttribute("aria-pressed") !== "true";\n button.setAttribute("aria-pressed", String(saved));\n status.textContent = saved ? "Saved." : "Removed.";\n});'
  };
  let clean=()=>{};
  function render(mode) {
    clean();
    stage.className='stage interaction-stage mode-'+mode;
    stage.removeAttribute('style');
    code(implementations[mode]);
    if (mode==='compare') {
      stage.innerHTML='<div class="comparison"><div>'+t('01 / 原始','01 / RAW')+'</div><div class="after">'+t('02 / 调色','02 / GRADE')+'</div></div><label>'+t('调整分界线','Adjust divider')+' <input type="range" min="0" max="100" value="50"></label>';
      const slider=stage.querySelector('input');
      slider.oninput=()=>{stage.style.setProperty('--compare',slider.value+'%');say('分界线：'+slider.value+'%','Divider: '+slider.value+'%');};
      slider.oninput();
      return;
    }
    if (mode==='accordion') {
      stage.innerHTML='<details><summary>'+t('查看材质','Materials')+'</summary><p>'+t('再生材质，低光泽表面。','Recycled material with a low-gloss finish.')+'</p></details>';
      stage.querySelector('details').ontoggle=event=>event.target.open?say('材质已展开。','Materials expanded.'):say('材质已收起。','Materials collapsed.');
      say('按 Enter 或点击展开。','Press Enter or click to expand.');
      return;
    }
    stage.innerHTML='<button type="button" class="interaction-object" '+(['save','hover','spot','magnet'].includes(mode)?'aria-pressed="false"':'')+'>'+entries.find(entry=>entry[0]===mode)[1]+'</button>';
    const button=stage.querySelector('button');
    let x=50,y=50, active=false;
    const bounds=(event)=>{
      const box=stage.getBoundingClientRect();
      return [(event.clientX-box.left)/box.width*100,(event.clientY-box.top)/box.height*100];
    };
    function position() {
      x=Math.max(5,Math.min(95,x)); y=Math.max(12,Math.min(88,y));
      if (mode==='drag') { button.style.left=x+'%'; button.style.top=y+'%'; }
      if (mode==='spot') { stage.style.setProperty('--spot-x',x+'%'); stage.style.setProperty('--spot-y',y+'%'); }
      if (mode==='magnet' && !reduced()) button.style.transform='translate('+(.28*(x-50))+'px,'+(.28*(y-50))+'px)';
    }
    function move(event) {
      if (mode==='drag' && !active) return;
      [x,y]=bounds(event);
      position();
    }
    function finish() {
      if (!active) return;
      active=false;
      say('已放置。','Object placed.');
    }
    button.onclick=()=>{
      if (mode==='drag') return;
      const pressed=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(pressed));
      if (mode==='magnet' || mode==='spot') { x=pressed?70:50; y=50; position(); }
      if (mode==='save') say(pressed?'已保存。':'已取消保存。',pressed?'Saved.':'Removed.');
      else say(pressed?'反馈已开启。':'反馈已关闭。',pressed?'Feedback on.':'Feedback off.');
    };
    button.onkeydown=event=>{
      if (!['drag','spot','magnet'].includes(mode)) return;
      const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[event.key];
      if (!delta) return;
      event.preventDefault();
      x+=delta[0];y+=delta[1];position();say('位置已更新。','Position updated.');
    };
    if (mode==='drag') {
      button.onpointerdown=event=>{active=true;button.setPointerCapture(event.pointerId);};
      button.onpointerup=finish;
      button.onpointercancel=finish;
    }
    if (['drag','spot','magnet'].includes(mode)) {
      stage.addEventListener('pointermove',move);
      clean=()=>stage.removeEventListener('pointermove',move);
    }
    say(mode==='drag'?'拖动或按方向键。':'移动指针、点击，或用 Tab 聚焦。',mode==='drag'?'Drag or use the arrow keys.':'Move the pointer, click, or press Tab to focus.');
  }
  let current;
  const form=root.querySelector('form');
  bindFields(form,data=>{ if (current!==data.mode) render(data.mode); current=data.mode; });
  form.addEventListener('reset',()=>queueMicrotask(()=>{ if (current==='hover') render(current); }));
  return ()=>clean();
}

export function mountCreative(root,id,t,code) {
  if (id==='object') return mountObject(root,t,code);
  root.innerHTML='<div class="stage vector-stage"><svg viewBox="0 0 300 125" role="img" aria-label="'+t('路径描边','Path stroke')+'"><path d="M15 105 Q85 105 82 64 T150 23 T218 61 T285 105" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></div><form class="controls">'+field('stroke',t('描边进度','Stroke progress'),null,65,0,100)+'<button type="button" data-start>'+t('播放／重播','Play / replay')+'</button><button type="button" data-pause>'+t('暂停／继续','Pause / resume')+'</button><button type="reset">'+t('重置','Reset')+'</button></form>';
  const path=root.querySelector('path'), length=path.getTotalLength();
  let animation;
  path.style.strokeDasharray=String(length);
  bindFields(root.querySelector('form'),data=>{
    animation?.cancel();
    path.style.strokeDashoffset=String(length*(1-Number(data.stroke)/100));
    code('const length = path.getTotalLength();\npath.style.strokeDasharray = String(length);\npath.style.strokeDashoffset = String(length * (1 - '+data.stroke+' / 100));\npath.animate([{strokeDashoffset:length},{strokeDashoffset:0}], {duration:1100,easing:"ease-out",fill:"forwards"});');
  });
  root.querySelector('[data-start]').onclick=()=>{
    animation?.cancel();
    if (reduced()) { path.style.strokeDashoffset='0'; return; }
    animation=path.animate([{strokeDashoffset:length},{strokeDashoffset:0}],{duration:1100,easing:'ease-out',fill:'forwards'});
  };
  root.querySelector('[data-pause]').onclick=()=>{
    if (animation?.playState==='running') animation.pause();
    else if (animation?.playState==='paused') animation.play();
  };
  return ()=>animation?.cancel();
}

function mountObject(root,t,code) {
  root.innerHTML='<div class="stage object-stage"><div class="static-cube" aria-hidden="true"><i></i><b></b><em></em></div><canvas hidden width="480" height="300" role="img" aria-label="'+t('可调旋转与光照的三维立方体','3D cube with adjustable rotation and lighting')+'"></canvas><p role="status">'+t('启用后载入 WebGL。','Enable to load WebGL.')+'</p></div><form class="controls"><button type="button" data-enable>'+t('启用 3D','Enable 3D')+'</button>'+
    field('yaw',t('旋转 Y','Rotate Y'),null,35,-180,180)+field('pitch',t('旋转 X','Rotate X'),null,22,-90,90)+
    field('light',t('光照','Light'),null,70,10,100)+field('material',t('材质','Material'),[['stone',t('石材','Stone')],['ink',t('墨绿','Ink green')],['clay',t('陶土','Clay')]])+'<button type="reset">'+t('重置','Reset')+'</button></form>';
  let renderer, configuration, disposed=false;
  const status=root.querySelector('[role=status]');
  const canvas=root.querySelector('canvas');
  const button=root.querySelector('[data-enable]');
  bindFields(root.querySelector('form'),data=>{
    configuration=data;
    renderer?.draw(data);
    code('draw({yaw:'+data.yaw+', pitch:'+data.pitch+', light:'+data.light+', material:'+JSON.stringify(data.material)+'});\n// The actual GLSL and draw function are in modules/webgl.js.\ngl.uniform2f(rotation, yaw * Math.PI / 180, pitch * Math.PI / 180);\ngl.uniform1f(light, intensity / 100);\ngl.drawArrays(gl.TRIANGLES, 0, 36);');
  });
  button.onclick=async()=>{
    button.disabled=true;
    try {
      const {createRenderer}=await import('./webgl.js');
      if (disposed) return;
      renderer=createRenderer(canvas);
      renderer.draw(configuration);
      canvas.hidden=false;
      root.querySelector('.static-cube').hidden=true;
      status.textContent=t('WebGL 已启用。','WebGL active.');
    } catch {
      status.textContent=t('WebGL 不可用，显示静态示意图。','WebGL unavailable; showing static illustration.');
    }
  };
  return ()=>{disposed=true;renderer?.dispose();};
}

const storySections = [
  ['Hero','首屏','第一印象与主要行动','First impression and action'],
  ['Manifesto','品牌宣言','用一句话明确品牌理念','Establish the brand idea in one line'],
  ['Story','品牌故事','呈现方法、工艺和影像','Show method, craft and imagery'],
  ['Collection / Works','系列／作品','提供产品或作品的浏览入口','Offer a browsing path for products or work'],
  ['CTA','行动号召','联系、购买或深入探索','Contact, purchase or explore further']
];
export function mountStory(root,t,code) {
  root.innerHTML='<form class="controls">'+field('project',t('项目','Project'),[['studio',t('创意工作室','Creative studio')],['sport',t('生活方式运动品牌','Lifestyle sports brand')]])+'<button type="reset">'+t('重置','Reset')+'</button></form><div class="story-lists"><ol class="story-editor" aria-label="'+t('章节顺序','Section order')+'"></ol><div class="story-preview" aria-label="'+t('首页预览','Homepage preview')+'"></div></div><p class="stage-note" role="status"></p>';
  const editor=root.querySelector('ol'), preview=root.querySelector('.story-preview'), status=root.querySelector('[role=status]');
  let order=[], project, from=-1;
  function render(focus) {
    editor.innerHTML=order.map((id,i)=>'<li draggable="true" data-index="'+i+'"><strong>'+t(storySections[id][1],storySections[id][0])+'</strong><span><button type="button" data-step="-1" aria-label="'+t('上移','Move up')+'" '+(i===0?'disabled':'')+'>↑</button><button type="button" data-step="1" aria-label="'+t('下移','Move down')+'" '+(i===order.length-1?'disabled':'')+'>↓</button></span></li>').join('');
    preview.innerHTML='<header>'+ (project==='sport'?t('阔步运动','STRIDE / SPORT'):t('索引工作室','INDEX / STUDIO'))+'</header>'+order.map((id,i)=>'<section><small>0'+(i+1)+'</small><strong>'+t(storySections[id][1],storySections[id][0])+'</strong><p>'+t(storySections[id][2],storySections[id][3])+'</p></section>').join('');
    status.textContent=project==='sport'?t('移动端优先，核对商品浏览与购买路径。','Prioritize mobile browsing and the purchase path.'):t('核对创作方法、服务、案例与联系。','Check method, services, projects and inquiry.');
    code('const sections = '+JSON.stringify(order.map(id=>storySections[id][0]))+';\nconst [section] = sections.splice(from, 1);\nsections.splice(to, 0, section);\nrender(sections);');
    if (focus!==undefined) editor.querySelectorAll('li')[focus]?.querySelector('button:not([disabled])')?.focus();
  }
  function move(a,b,focus) {
    if (a<0 || b<0 || a>=order.length || b>=order.length) return;
    const [item]=order.splice(a,1);
    order.splice(b,0,item);
    render(focus?b:undefined);
    status.textContent=t('章节顺序已更新。','Section order updated.');
  }
  const form=root.querySelector('form');
  function reset() {order=project==='sport'?[0,3,2,1,4]:[0,1,2,3,4];render();}
  bindFields(form,data=>{if (project!==data.project) {project=data.project;reset();}});
  form.addEventListener('reset',()=>queueMicrotask(reset));
  editor.onclick=event=>{
    const button=event.target.closest('[data-step]');
    if (!button) return;
    const index=Number(button.closest('li').dataset.index);
    move(index,index+Number(button.dataset.step),true);
  };
  editor.ondragstart=event=>{
    const row=event.target.closest('li');
    if (!row) return;
    from=Number(row.dataset.index);
    event.dataTransfer.setData('text/plain',String(from));
  };
  editor.ondragover=event=>{if (event.target.closest('li')) event.preventDefault();};
  editor.ondrop=event=>{
    const row=event.target.closest('li');
    if (!row) return;
    event.preventDefault();
    move(from,Number(row.dataset.index),false);
    from=-1;
  };
}
