import {mountExperiment} from './experiments.js';
import {field, bindFields, escape, reduced} from './ui.js';

// Every theory record has a rendered demonstration at its normal reading location.
const experimentFor = {
  1:'layout', 5:'layout', 6:'layout', 7:'layout', 8:'layout', 9:'layout', 10:'layout',
  11:'typesetter',12:'typesetter',13:'typesetter',14:'typesetter',15:'typesetter',16:'typesetter',
  17:'identity',20:'identity',22:'components',24:'components',25:'components',27:'components',
  28:'fade',29:'easing',30:'scroll',31:'scroll',
  34:'interaction',35:'interaction',36:'interaction',38:'scroll',39:'vector',40:'object',
  43:'story',44:'story'
};
const layoutFor={5:0,6:1,7:2,8:3,9:4,10:5};

export function mountTopicDemo(root, topic, t) {
  const number=Number(topic.id.replace('term-',''));
  const experiment=experimentFor[number];
  if (experiment) {
    const dispose=mountExperiment(root,experiment,t,()=>{});
    if (number in layoutFor) {
      const input=root.querySelector('select[name=layout]');
      input.value=String(layoutFor[number]);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    if (number===35 || number===36) {
      const input=root.querySelector('select[name=mode]');
      input.value=number===35?'compare':'accordion';
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    if (number===38) root.insertAdjacentHTML('afterbegin','<p class="demo-hint">'+t('在下方滚动舞台中体验触发、擦洗和粘性编排。这里使用原生滚动实现相同的交互机制；GSAP、ScrollTrigger、Lenis 是进一步编排时的工具选择。','Explore trigger, scrub and sticky behavior below. This stage uses native scrolling to demonstrate the mechanism; GSAP, ScrollTrigger and Lenis are tooling options for further sequencing.')+'</p>');
    return dispose;
  }
  return mountSpecific(root,number,t);
}

function mountSpecific(root,number,t) {
  const slider=(name,zh,en,value,min,max,step=1)=>field(name,t(zh,en),null,value,min,max,step);
  const choice=(name,zh,en,items)=>field(name,t(zh,en),items);
  const reset='<button type="reset">'+t('重置','Reset')+'</button>';
  const stage=(html,controls='')=>{
    root.innerHTML='<div class="stage theory-stage">'+html+'</div>'+(controls?'<form class="controls">'+controls+reset+'</form>':'');
    return root.querySelector('.theory-stage');
  };
  if (number===2) {
    const box=stage('<div class="composition-sample"><small>'+t('材料研究','MATERIAL STUDY')+'</small><h4>'+t('形式回应光线','Form follows light')+'</h4><div class="sample-block"></div></div>',
      slider('space','留白（像素）','Whitespace (px)',28,4,70)+slider('balance','视觉重心（%）','Visual balance (%)',65,20,80));
    bindFields(root.querySelector('form'),data=>{
      const sample=box.querySelector('.composition-sample');
      sample.style.padding=data.space+'px';
      sample.style.gridTemplateColumns=data.balance+'fr '+(100-Number(data.balance))+'fr';
    });
  } else if (number===3) {
    const box=stage('<div class="gestalt-sample">'+Array.from({length:12},(_,i)=>'<i style="background:'+(i<6?'#3e614b':'#b06036')+'"></i>').join('')+'</div>',
      slider('gap','元素间距','Item gap',8,2,30)+slider('group','组间距离','Group separation',36,0,90)+choice('similar','相似性','Similarity',[['on',t('颜色分组','Color grouping')],['off',t('统一颜色','Uniform color')]]));
    bindFields(root.querySelector('form'),data=>{
      const sample=box.querySelector('.gestalt-sample');
      sample.style.gap=data.gap+'px';
      sample.querySelectorAll('i').forEach((dot,i)=>{
        dot.style.marginLeft=i===6?data.group+'px':'0';
        dot.style.background=data.similar==='off'||i<6?'#3e614b':'#b06036';
      });
    });
  } else if (number===4) {
    const box=stage('<div class="hierarchy-sample"><small>'+t('专题 / 01','FEATURE / 01')+'</small><h4>'+t('看见日常的形状','See the shape of everyday life')+'</h4><p>'+t('标题、正文和主要行动在同一画面内争取注意力。','Heading, body and primary action share attention.')+'</p><button>'+t('探索系列','Explore collection')+'</button></div>',
      slider('size','标题字号','Heading size',36,18,68)+choice('weight','字重','Weight',[[400,t('常规','Regular')],[700,t('粗体','Bold')]])+choice('contrast','行动对比','Action contrast',[['strong',t('高对比','High contrast')],['soft',t('低对比','Low contrast')]]));
    bindFields(root.querySelector('form'),data=>{
      box.querySelector('h4').style.cssText='font-size:'+data.size+'px;font-weight:'+data.weight;
      box.querySelector('button').style.cssText=data.contrast==='strong'?'background:#365541;color:white':'background:transparent;color:#365541';
    });
    box.querySelector('button').onclick=()=>{box.querySelector('p').textContent=t('你选择了探索系列。','You chose to explore the collection.');};
  } else if (number===18) {
    const box=stage('<div class="palette-sample"><div class="palette-swatches"></div><p role="status">'+t('表单已保存','Form saved')+'</p><button>'+t('主要行动','Primary action')+'</button></div>',
      '<label class="field">'+t('主色','Primary color')+'<input name="color" type="color" value="#365541"></label>'+choice('status','语义状态','Semantic state',[['success',t('成功','Success')],['error',t('错误','Error')]]));
    bindFields(root.querySelector('form'),data=>{
      const swatches=box.querySelector('.palette-swatches');
      swatches.innerHTML=[data.color,'#b8c7ac','#f5f3ed','#242822'].map(color=>'<span style="background:'+color+'"></span>').join('');
      box.querySelector('button').style.background=data.color;
      const output=box.querySelector('p');
      output.style.cssText=data.status==='error'?'background:#f5ddd5;color:#772d1d':'background:#d9e7d2;color:#254c2d';
      output.textContent=data.status==='error'?t('请检查邮箱格式。','Check the email format.'):t('表单已保存。','Form saved.');
    });
  } else if (number===19) {
    const box=stage('<figure class="image-crop"><img src="plate.svg" alt="'+t('教学几何构图','Teaching geometric composition')+'"><figcaption>'+t('改变容器比例和裁切位置','Change aspect ratio and crop position')+'</figcaption></figure>',
      slider('ratio','画面比例','Aspect ratio',1.6,.7,2.5,.1)+slider('position','横向裁切位置','Horizontal crop',50,0,100));
    bindFields(root.querySelector('form'),data=>{
      const image=box.querySelector('img');
      image.style.aspectRatio=data.ratio;
      image.style.objectPosition=data.position+'% center';
    });
  } else if (number===21 || number===26) {
    const box=stage('<div class="journey-demo"><nav aria-label="'+t('示例网站导航','Example site navigation')+'"></nav><div class="journey-screen" aria-live="polite"></div></div>');
    const pages=[
      [t('首页','Home'),t('从材料开始','It starts with material'),t('探索系列','Explore collection')],
      [t('系列','Collection'),t('日常物件 / 01','Everyday object / 01'),t('查看详情','View details')],
      [t('产品详情','Product detail'),t('再生材料，低光泽表面。','Recycled materials, a low-gloss surface.'),t('联系咨询','Contact us')],
      [t('联系','Contact'),t('告诉我们你的需求','Tell us what you need'),t('提交咨询','Send inquiry')]
    ];
    const nav=box.querySelector('nav'), screen=box.querySelector('.journey-screen');
    let current=0;
    function render(){
      nav.innerHTML=pages.map((p,i)=>'<button type="button" data-page="'+i+'" aria-pressed="'+(current===i)+'">'+p[0]+'</button>').join('');
      screen.innerHTML='<small>'+t('页面层级','Page level')+' '+(current+1)+'</small><h4>'+pages[current][1]+'</h4>'+(current===3?'<label>'+t('需求','Request')+'<input name="request" required></label>':'<div class="sample-block"></div>')+'<button type="button" data-next>'+pages[current][2]+'</button><output role="status"></output>';
    }
    box.onclick=event=>{
      const target=event.target instanceof Element?event.target.closest('button'):null;
      if (!target) return;
      if (target.hasAttribute('data-page')) current=Number(target.getAttribute('data-page'));
      else if (current<3) current++;
      else {
        const input=screen.querySelector('input');
        if (!input.reportValidity()) return;
        screen.querySelector('output').textContent=t('演示咨询已提交。','Demo inquiry submitted.');
        return;
      }
      render();
    };
    render();
    return;
  } else if (number===23 || number===37) {
    const box=stage('<div class="component-sample"><button type="button" aria-pressed="false">'+t('收藏物件','Save object')+'</button><output role="status"></output><details><summary>'+t('查看作品','View work')+'</summary><p>'+t('这是一组材料与空间研究。','A study of material and space.')+'</p></details></div>');
    const button=box.querySelector('button'), output=box.querySelector('output');
    button.onclick=()=>{
      const active=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(active));
      button.classList.toggle('solid',active);
      output.textContent=active?t('已收藏','Saved'):t('已取消收藏','Removed');
    };
  } else if (number===32 || number===33) {
    const box=stage('<div class="sequence-sample"><div class="sequence-shape"></div><h4>'+t('形式在变化','Forms in motion')+'</h4><output>0%</output></div>',
      choice('effect','效果','Effect',number===32?[['type',t('动态字体','Kinetic type')],['transition',t('页面转场','Page transition')],['frames',t('连续帧','Image sequence')]]:[['morph',t('形态变化','Morph')],['clip',t('裁切揭示','Clip reveal')]])+
      slider('duration','时长（毫秒）','Duration (ms)',1200,300,3000,100)+slider('progress','手动进度','Manual progress',0,0,100)+
      '<button type="button" data-play>'+t('播放／重播','Play / replay')+'</button><button type="button" data-pause>'+t('暂停／继续','Pause / resume')+'</button>');
    const form=root.querySelector('form'), shape=box.querySelector('.sequence-shape'), title=box.querySelector('h4');
    let settings, animation=0, start=0, elapsed=0, running=false;
    function paint(value) {
      const p=value/100;
      box.querySelector('output').value=Math.round(value)+'%';
      shape.style.cssText='';
      title.style.cssText='';
      if(settings.effect==='type') title.style.cssText='letter-spacing:'+p*.22+'em;transform:translateY('+(-p*18)+'px)';
      if(settings.effect==='transition') shape.style.cssText='transform:translateX('+(p*100-50)+'%);background:'+(p<.5?'#365541':'#ac653d');
      if(settings.effect==='frames') {
        const frame=Math.min(11,Math.floor(p*12));
        shape.style.cssText='transform:rotate('+(frame*30)+'deg);border-radius:'+(frame*4)+'%';
        title.textContent=t('第 '+(frame+1)+' 帧，共 12 帧','Frame '+(frame+1)+' of 12');
      } else title.textContent=t('形式在变化','Forms in motion');
      if(settings.effect==='morph') shape.style.borderRadius=p*50+'%';
      if(settings.effect==='clip') shape.style.clipPath='inset(0 '+(100-value)+'% 0 0)';
    }
    function stop(){cancelAnimationFrame(animation);running=false;}
    function tick(now){
      if(!root.isConnected) return;
      elapsed=now-start;
      const p=Math.min(100,elapsed/Number(settings.duration)*100);
      paint(p);
      if(p<100) animation=requestAnimationFrame(tick);else running=false;
    }
    bindFields(form,data=>{stop();settings=data;elapsed=Number(data.progress)/100*Number(data.duration);paint(Number(data.progress));});
    root.querySelector('[data-play]').onclick=()=>{
      stop();
      if(reduced()){paint(100);return;}
      elapsed=0;start=performance.now();running=true;animation=requestAnimationFrame(tick);
    };
    root.querySelector('[data-pause]').onclick=()=>{
      if(running) stop();
      else if(!reduced()){start=performance.now()-elapsed;running=true;animation=requestAnimationFrame(tick);}
    };
    return stop;
  } else if (number===41) {
    const box=stage('<ol class="asset-pipeline"></ol><p class="demo-hint">'+t('这是资产交接流程的交互模拟。模型、UV 和材质分别核对后，才进入三维查看。','This is an interactive asset handoff simulation. Inspect model, UV and material before opening the 3D viewer.')+'</p><div class="asset-preview"></div>');
    const steps=[t('模型','Model'),t('UV 展开','UV unwrap'),t('材质检查','Material check'),t('导出 GLB','Export GLB'),t('载入查看器','Load viewer')];
    let index=0, dispose;
    const list=box.querySelector('ol'), preview=box.querySelector('.asset-preview');
    function render(){
      dispose?.();dispose=undefined;
      list.innerHTML=steps.map((name,i)=>'<li><button type="button" data-step="'+i+'" aria-pressed="'+(i===index)+'">'+(i+1)+' / '+name+'</button></li>').join('');
      if(index===4) dispose=mountExperiment(preview,'object',t,()=>{});
      else preview.innerHTML='<div class="asset-diagram step-'+index+'"><div class="sample-block"></div></div><p>'+[
        t('简化网格，检查尺度与法线。','Simplify geometry, check scale and normals.'),
        t('把表面展开到二维，检查接缝和纹理拉伸。','Unwrap surfaces into 2D and inspect seams and stretching.'),
        t('核对色彩、粗糙度与贴图；复杂 Blender 节点需要烘焙或重建。','Check color, roughness and textures; bake or rebuild complex Blender nodes.'),
        t('导出 GLB，并检查体积与贴图。','Export GLB and inspect file size and textures.')
      ][index]+'</p>';
    }
    list.onclick=event=>{
      const button=event.target instanceof Element?event.target.closest('button'):null;
      if(button){index=Number(button.dataset.step);render();}
    };
    render();
    return ()=>dispose?.();
  } else if (number===42) {
    const box=stage('<div class="cms-sample"><label>'+t('编辑标题','Edit headline')+'<input value="'+t('物件与空间','Objects & spaces')+'"></label><button type="button">'+t('发布到预览','Publish to preview')+'</button><article><small>MAISON</small><h4></h4></article><output role="status"></output></div>');
    const input=box.querySelector('input'), title=box.querySelector('h4');
    title.textContent=input.value;
    box.querySelector('button').onclick=()=>{
      title.textContent=input.value;
      box.querySelector('output').textContent=t('预览内容已更新。','Preview content updated.');
    };
    box.insertAdjacentHTML('beforeend','<p class="demo-hint">'+t('本地内容编辑流程演示：编辑、发布、查看。','Local content workflow demonstration: edit, publish, inspect.')+'</p>');
  } else if (number===45) {
    const steps=[['简报','Brief'],['网站地图','Sitemap'],['情绪板','Moodboard'],['线框','Wireframe'],['设计系统','Design system'],['原型','Prototype'],['开发','Development'],['质检','QA']];
    const box=stage('<div class="workflow-demo"><div class="workflow-tabs"></div><div class="workflow-sheet"></div></div>');
    const tabs=box.querySelector('.workflow-tabs'), sheet=box.querySelector('.workflow-sheet');
    let current=0;
    function render(){
      tabs.innerHTML=steps.map((p,i)=>'<button type="button" data-step="'+i+'" aria-pressed="'+(i===current)+'">'+t(...p)+'</button>').join('');
      const content=[
        '<label>'+t('项目目标','Project goal')+'<input placeholder="'+t('希望用户完成什么？','What should the visitor do?')+'"></label>',
        '<ul><li>'+t('首页 → 系列 → 产品详情 → 联系','Home → Collection → Product → Contact')+'</li></ul>',
        '<div class="palette-swatches"><span style="background:#365541"></span><span style="background:#b8c7ac"></span><span style="background:#af6843"></span></div>',
        '<div class="wireframe"><div></div><div></div><div></div></div>',
        '<label>'+t('主色','Primary color')+'<input type="color" value="#365541"></label>',
        '<a href="#lab/story">'+t('打开可重排的官网原型','Open the reorderable website prototype')+' ↗</a>',
        '<button type="button" data-build>'+t('构建页面','Build page')+'</button><output role="status"></output>',
        ['键盘操作','移动端排版','链接可用','对比度','减少动态'].map((zh,i)=>'<label class="check"><input type="checkbox">'+t(zh,['Keyboard','Mobile layout','Links','Contrast','Reduced motion'][i])+'</label>').join('')
      ];
      sheet.innerHTML='<h4>'+t(...steps[current])+'</h4>'+content[current];
      const build=sheet.querySelector('[data-build]');
      if(build) build.onclick=()=>{sheet.querySelector('output').textContent=t('演示页面已生成，可进入质检。','Demo page generated. Continue to QA.');sheet.insertAdjacentHTML('beforeend','<div class="sample-block"></div>');build.disabled=true;};
      const color=sheet.querySelector('input[type=color]');
      if(color) color.oninput=()=>{sheet.style.borderColor=color.value;sheet.style.color=color.value;};
    }
    tabs.onclick=event=>{
      const button=event.target instanceof Element?event.target.closest('button'):null;
      if(button){current=Number(button.dataset.step);render();}
    };
    render();
  } else throw new Error('Missing topic demonstration: '+number);
}
