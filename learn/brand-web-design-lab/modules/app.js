import {mountTopicDemo} from './topic-demos.js';
import {chapters, introduction, pathway, topics} from './course.js';
import {brands, caseFields, resources} from './library.js';
import {experiments, mountExperiment} from './experiments.js';
import {effectNames} from './motion.js';
import {blockCode, escape, read, write} from './ui.js';

const main=document.querySelector('main'), header=document.querySelector('#site-header'), footer=document.querySelector('#site-footer');
let lang=read('language','zh')==='en'?'en':'zh';
const saved=read('progress',[]);
let completed=Array.isArray(saved)?saved.filter(id=>chapters.some(ch=>ch[0]===id)):[];
let cleanup=[];
const t=(zh,en)=>lang==='zh'?zh:en;
const pair=(value)=>t(value[0],value[1]);
const order=(index)=>String(index+1).padStart(2,'0');
const route=()=>location.hash.slice(1).split('/');
const navigation=[
  ['home','首页','Home'],['learn','课程','Learn'],['lab','实验室','Lab'],
  ['references','案例资料','References'],['glossary','术语库','Glossary'],['progress','学习进度','Progress']
];
const categories=[['all','全部','All'],['design','视觉与排版','Design & type'],['ui','界面','UI'],['motion','动画','Motion'],['interaction','交互','Interaction'],['3d','矢量与三维','Vector & 3D']];
const pageTitle=(label,title,lead)=>'<header class="page-title"><p class="eyebrow">'+label+'</p><h1>'+title+'</h1>'+(lead?'<p>'+lead+'</p>':'')+'</header>';
const copyLabel=()=>t('复制代码','Copy code');

function shell(page) {
  document.documentElement.lang=t('zh-Hans','en');
  document.querySelector('#skip').textContent=t('跳到内容','Skip to content');
  header.innerHTML='<div class="shell top"><a href="#home" class="identity"><img src="mark.svg" width="34" height="34" alt=""><span>Brand Web Design Lab</span></a><button class="language" type="button" lang="'+t('en','zh-Hans')+'">'+t('EN','中文')+'</button><nav aria-label="'+t('主导航','Main navigation')+'">'+navigation.map(([id,zh,en])=>'<a href="#'+id+'" '+(id===page?'aria-current="page"':'')+'>'+t(zh,en)+'</a>').join('')+'</nav></div>';
  header.querySelector('button').onclick=()=>{
    const y=scrollY;
    lang=t('en','zh');
    write('language',lang);
    render(false);
    scrollTo(0,y);
    header.querySelector('button').focus({preventScroll:true});
  };
  footer.innerHTML='<div class="shell bottom"><span>BRAND WEB DESIGN LAB</span><a href="../#ai">'+t('返回 LoneTree 书架','Back to LoneTree Learn')+' ↗</a></div>';
}

function chapterRows() {
  return chapters.map(([id,zh,en,pZh,pEn],index)=>'<a class="chapter-row" href="#learn/'+id+'"><span class="index">'+order(index)+'</span><span><strong>'+t(zh,en)+'</strong><small>'+t(pZh,pEn)+'</small></span><span aria-hidden="true">'+(completed.includes(id)?'✓':'↗')+'</span></a>').join('');
}
function labRows(items) {
  return items.map(([id,,category,zh,en,pZh,pEn])=>{
    const label=categories.find(item=>item[0]===category);
    return '<a class="lab-row" href="#lab/'+id+'"><span class="index">'+t(label[1],label[2])+'</span><strong>'+t(zh,en)+'</strong><span>'+t(pZh,pEn)+'</span><span aria-hidden="true">↗</span></a>';
  }).join('');
}
function home() {
  main.innerHTML='<div class="shell"><section class="hero"><div class="hero-copy"><p class="eyebrow">LONETREE / '+t('交互式学习','INTERACTIVE STUDIES')+'</p><h1>'+t('品牌网页<br>设计<em>实验室</em>','Brand Web<br>Design <em>Lab</em>')+'</h1><p class="hero-sub">'+t('Brand Web Design Lab','Brand websites and creative development')+'</p><p class="hero-intro">'+pair(introduction)+'</p><div class="hero-actions"><a class="solid" href="#learn/visual">'+t('开始学习','Start learning')+' <span>↗</span></a><a class="quiet" href="#lab">'+t('打开实验室','Open the lab')+' ↗</a></div></div><figure class="hero-art"><img src="plate.svg" width="640" height="514" alt="'+t('由网格、几何裁切和细线组成的绿色构图','Green composition drawn with a grid, geometric clipping and fine rules')+'"><figcaption><span>'+t('图 01','FIG. 01')+'</span><span>'+t('形态、比例与网格','Form, proportion & grid')+'</span></figcaption></figure></section><section class="home-foundations"><h2>'+t('四个设计基础','Four design foundations')+'</h2><div>'+chapters.slice(0,4).map(([id,zh,en,pZh,pEn],i)=>'<a href="#learn/'+id+'"><span class="index">'+order(i)+'</span><strong>'+t(zh,en)+'</strong><small>'+t(pZh,pEn)+'</small></a>').join('')+'</div></section><section class="home-index"><div><p class="eyebrow">'+t('学习路径','LEARNING PATH')+'</p><h2>'+t('从构图到完整官网','From composition to a complete website')+'</h2><p>'+pair(pathway)+'</p></div><div>'+chapterRows()+'</div></section><section class="featured"><h2>'+t('精选实验','Selected experiments')+'</h2>'+labRows(experiments.filter(exp=>['layout','easing','story'].includes(exp[0])))+'</section></div>';
}

function experimentPanel(item) {
  const [id,,category,zh,en,pZh,pEn,aZh,aEn,nZh,nEn]=item;
  return '<section class="experiment-panel" data-experiment="'+id+'"><div class="exp-heading"><div><p class="eyebrow">'+t('交互实验','INTERACTIVE EXPERIMENT')+'</p><h2>'+t(zh,en)+'</h2><p>'+t(en,zh)+'</p></div><p>'+t(pZh,pEn)+'</p></div><div class="experiment-root"></div><div class="exp-notes"><div><h3>'+t('应用场景','Application')+'</h3><p>'+t(aZh,aEn)+'</p></div><div><h3>'+t('注意事项','Considerations')+'</h3><p>'+t(nZh,nEn)+'</p></div></div><details class="exp-code"><summary>'+t('查看实现代码','View implementation')+'</summary>'+blockCode('',copyLabel())+(id==='object'?'<a href="modules/webgl.js">'+t('完整 WebGL 源码','Full WebGL source')+' ↗</a>':'')+'</details></section>';
}
function attachExperiments() {
  for (const panel of /** @type {NodeListOf<HTMLElement>} */ (main.querySelectorAll('[data-experiment]'))) {
    const start=()=>{
      const root=panel.querySelector('.experiment-root');
      if (root.childElementCount) return;
      const clear=mountExperiment(root,panel.dataset.experiment,t,value=>{panel.querySelector('code').textContent=value;});
      if (clear) cleanup.push(clear);
    };
    const disclosure=/** @type {HTMLDetailsElement|null} */ (panel.closest('.experiment-disclosure'));
    if (disclosure && !disclosure.open) disclosure.addEventListener('toggle',()=>{if (disclosure.open) start();});
    else start();
  }
}
function topicMarkup(topic) {
  return '<section class="topic" id="'+topic.id+'"><h3>'+t(topic.zh,topic.en)+'</h3><p class="term-alt">'+t(topic.en,topic.zh)+'</p><p>'+pair(topic.principle)+'</p><p><strong>'+t('应用','Application')+'</strong> · '+pair(topic.application)+'</p><div class="topic-demo" data-topic-demo="'+topic.id+'" aria-label="'+t(topic.zh+'效果演示',topic.en+' demonstration')+'"></div></section>';
}
function learn(id) {
  const current=chapters.find(ch=>ch[0]===id);
  if (!current) {
    main.innerHTML='<div class="shell listing">'+pageTitle('01–08',t('课程路径','Course Path'),pair(pathway))+'<div>'+chapterRows()+'</div></div>';
    return;
  }
  const index=chapters.indexOf(current);
  const [,zh,en,pZh,pEn,eZh,eEn]=current;
  const list='<nav aria-label="'+t('课程目录','Chapter navigation')+'">'+chapters.map(([cid,cz,ce],i)=>'<a href="#learn/'+cid+'" '+(id===cid?'aria-current="page"':'')+'><span>'+order(i)+'</span>'+t(cz,ce)+'</a>').join('')+'</nav>';
  const fx=experiments.filter(item=>item[1]===id);
  const cases=id==='art'?'<section class="topic"><h3>'+t('三种虚构品牌','Three fictional brands')+'</h3>'+brands.map(b=>'<p><strong>'+b[0]+' / '+t(b[8],b[1])+'</strong><br>'+t(b[2],b[3])+'</p>').join('')+'</section>':'';
  main.innerHTML='<div class="shell lesson"><aside class="lesson-toc"><details open><summary>'+t('课程目录','Chapters')+'</summary>'+list+'</details></aside><article>'+pageTitle(order(index)+' / '+t(en,zh),t(zh,en),t(pZh,pEn))+'<nav class="in-page" aria-label="'+t('本章导航','On this page')+'"><a href="#learn/'+id+'/theory">'+t('设计原理','Principles')+'</a><a href="#learn/'+id+'/practice">'+t('交互实验','Experiments')+'</a><a href="#learn/'+id+'/assignment">'+t('练习','Assignment')+'</a></nav><div id="theory">'+topics.filter(topic=>topic.chapter===id).map(topicMarkup).join('')+cases+'</div><section class="lesson-experiments" id="practice"><h2>'+t('交互实验','Experiments')+'</h2>'+fx.map((item,i)=>i===0?experimentPanel(item):'<details class="experiment-disclosure"><summary>'+t(item[3],item[4])+'</summary>'+experimentPanel(item)+'</details>').join('')+'</section><section class="assignment" id="assignment"><p class="eyebrow">'+t('章节练习','CHAPTER ASSIGNMENT')+'</p><h2>'+t('动手做一次','Put it into practice')+'</h2><p>'+t(eZh,eEn)+'</p><button class="solid" data-complete="'+id+'" aria-pressed="'+completed.includes(id)+'">'+(completed.includes(id)?t('已完成 · 取消标记','Completed · undo'):t('标记为完成','Mark complete'))+'</button><p role="status" class="storage-status"></p></section><nav class="lesson-next" aria-label="'+t('相邻章节','Adjacent chapters')+'">'+(index>0?'<a href="#learn/'+chapters[index-1][0]+'">← '+t('上一章','Previous chapter')+'</a>':'')+(index<7?'<a href="#learn/'+chapters[index+1][0]+'">'+t('下一章','Next chapter')+' →</a>':'<a href="#progress">'+t('查看进度','View progress')+' →</a>')+'</nav></article></div>';
  if (matchMedia('(max-width: 760px)').matches) /** @type {HTMLDetailsElement} */ (main.querySelector('.lesson-toc details')).open=false;
  for (const element of main.querySelectorAll('[data-topic-demo]')) {
    const root=/** @type {HTMLElement} */ (element);
    const topic=topics.find(item=>item.id===root.dataset.topicDemo);
    const dispose=mountTopicDemo(root,topic,t);
    if (dispose) cleanup.push(dispose);
  }
  attachExperiments();
}
function lab(id) {
  const item=experiments.find(entry=>entry[0]===id);
  if (item) {
    main.innerHTML='<div class="shell listing"><a class="back-link" href="#lab">← '+t('全部实验','All experiments')+'</a>'+experimentPanel(item)+'<p class="back-link"><a href="#learn/'+item[1]+'/practice">'+t('查看对应章节','View related chapter')+' ↗</a></p></div>';
    attachExperiments(); return;
  }
  main.innerHTML='<div class="shell listing">'+pageTitle(t('动手实践','EXPERIMENT LAB'),t('交互实验室','Experiment Lab'),t('改变参数，观察系统的反应。','Change the parameters and inspect the response.'))+'<div class="filters" role="group" aria-label="'+t('实验类别','Experiment categories')+'">'+categories.map(([key,zh,en])=>'<button type="button" data-filter="'+key+'" aria-pressed="'+(key==='all')+'">'+t(zh,en)+'</button>').join('')+'</div><div class="experiment-index">'+labRows(experiments)+'</div></div>';
  main.querySelector('.filters').addEventListener('click',event=>{
    const filter=event.target instanceof Element ? event.target.closest('button') : null;
    if (!filter) return;
    for (const button of main.querySelectorAll('[data-filter]')) button.setAttribute('aria-pressed',String(button===filter));
    main.querySelector('.experiment-index').innerHTML=labRows(experiments.filter(row=>filter.dataset.filter==='all'||row[2]===filter.dataset.filter));
  });
}
function glossary() {
  const effects=effectNames.map(([id,zh,en,pZh,pEn,aZh,aEn])=>({id,en,zh,principle:[pZh,pEn],application:[aZh,aEn],chapter:'motion',experiment:id}));
  const entries=[...topics,...effects].sort((a,b)=>a.en.localeCompare(b.en));
  main.innerHTML='<div class="shell listing">'+pageTitle(t('中英术语索引','GLOSSARY'),t('专业术语库','Glossary'),t('按中英文术语、应用场景或相关技术查找。','Find terms, applications and related technologies in either language.'))+'<label class="search"><span>'+t('检索术语','Search terms')+'</span><input type="search" placeholder="'+t('例如：网格、Easing、SVG','e.g. grid, easing, SVG')+'"></label><p class="result-count" role="status"></p><div class="glossary-list"></div></div>';
  const input=main.querySelector('input');
  function update() {
    const keys=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list=entries.filter(term=>keys.every(key=>[term.en,term.zh,...term.principle,...term.application,'code' in term ? term.code : ''].join(' ').toLowerCase().includes(key)));
    main.querySelector('.result-count').textContent=t(list.length+' 个结果',list.length+' results');
    main.querySelector('.glossary-list').innerHTML=list.map(term=>'<article class="glossary-row"><div><h2>'+t(term.zh,term.en)+'</h2><p>'+t(term.en,term.zh)+'</p></div><div><p>'+pair(term.principle)+'</p><p><strong>'+t('应用','Application')+'</strong> · '+pair(term.application)+'</p><a href="'+('experiment' in term?'#lab/'+term.experiment:'#learn/'+term.chapter+'/'+term.id)+'">'+t('查看对应原理与代码','Open principle and code')+' ↗</a></div></article>').join('');
  }
  input.addEventListener('input',update);update();
}
function references() {
  const sv=read('case',{}), caseNote=sv && typeof sv==='object'?sv:{};
  main.innerHTML='<div class="shell listing">'+pageTitle(t('设计案例与参考','REFERENCE LIBRARY'),t('案例资料库','Reference Library'),t('用虚构练习案例和可追溯资源训练分析方法，记录自己的真实案例。','Use fictional exercises and traceable resources to develop analysis, then record a real case.'))+'<section class="reference-section"><h2>'+t('教学案例','Teaching cases')+'</h2><p>'+t('下列为虚构案例，用相同内容比较视觉表达。','These fictional cases compare visual expression using the same content.')+'</p>'+brands.map(b=>'<article class="reference-row"><strong>'+b[0]+'</strong><p>'+t(b[2],b[3])+'</p><a href="#lab/identity">'+t('打开实验','Open experiment')+' ↗</a></article>').join('')+'<article class="reference-row"><strong>'+t('两种完整官网架构','Two site architectures')+'</strong><p>'+t('创意工作室与生活方式运动品牌。','Creative studio and lifestyle sports brand.')+'</p><a href="#lab/story">'+t('比较分镜','Compare storyboards')+' ↗</a></article></section><section class="reference-section"><h2>'+t('外部学习资源','External resources')+'</h2>'+resources.map(([name,url,zh,en])=>'<article class="reference-row"><strong>'+name+'</strong><p>'+t(zh,en)+'</p><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+t('访问资源','Visit resource')+' ↗</a></article>').join('')+'</section><section class="reference-section"><h2>'+t('案例分析模板','Case analysis worksheet')+'</h2><form class="case-form">'+caseFields.map(([zh,en],i)=>'<label>'+t(zh,en)+(i>2?'<textarea name="f'+i+'" rows="3">'+escape(caseNote['f'+i]||'')+'</textarea>':'<input name="f'+i+'" type="'+['text','url','date'][i]+'" value="'+escape(caseNote['f'+i]||'')+'">')+'</label>').join('')+'<div><button class="solid" type="submit">'+t('保存案例笔记','Save case note')+'</button><p role="status"></p></div></form></section></div>';
  const form=main.querySelector('form');
  form.onsubmit=event=>{
    event.preventDefault();
    const ok=write('case',Object.fromEntries(new FormData(form)));
    form.querySelector('[role=status]').textContent=ok?t('笔记已保存在当前浏览器。','Note saved in this browser.'):t('浏览器无法保存笔记。','The browser could not save the note.');
  };
}
function progress() {
  main.innerHTML='<div class="shell listing">'+pageTitle(t('我的学习记录','LEARNING PROGRESS'),t('学习进度','Learning Progress'),t('完成标记会保存在当前浏览器。','Completion is stored in this browser.'))+'<div class="progress-line"><strong>'+completed.length+' / '+chapters.length+'</strong><progress max="'+chapters.length+'" value="'+completed.length+'" aria-label="'+t('已完成章节','Chapters completed')+'"></progress></div>'+chapterRows()+'</div>';
}

function focusAnchor(anchor) {
  if (!anchor) {main.focus({preventScroll:true});scrollTo(0,0);return;}
  const target=document.getElementById(anchor);
  if (target) {
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
}
let lastView='';
function render(moveFocus=true) {
  let [page,id,anchor]=route();
  if (!navigation.some(item=>item[0]===page)) page='home';
  const view=page+'/'+(id||'');
  if (moveFocus && view===lastView && anchor) {focusAnchor(anchor);return;}
  for (const dispose of cleanup) dispose();
  cleanup=[];
  lastView=view;
  shell(page);
  ({home,learn,lab,glossary,references,progress})[page](id);
  const title=main.querySelector('h1, h2')?.textContent;
  document.title=(page==='home'?'Brand Web Design Lab':title+' | Brand Web Design Lab')+' | LoneTree';
  if (moveFocus) focusAnchor(anchor);
}
main.addEventListener('click',async event=>{
  const target=event.target;
  if (!(target instanceof Element)) return;
  const mark=/** @type {HTMLButtonElement|null} */ (target.closest('[data-complete]'));
  if (mark) {
    const id=mark.dataset.complete;
    completed=completed.includes(id)?completed.filter(item=>item!==id):[...completed,id];
    const persisted=write('progress',completed);
    mark.setAttribute('aria-pressed',String(completed.includes(id)));
    mark.textContent=completed.includes(id)?t('已完成 · 取消标记','Completed · undo'):t('标记为完成','Mark complete');
    main.querySelector('.storage-status').textContent=persisted?'':t('当前浏览器无法长久保存本次进度。','This browser could not save progress for later.');
  }
  const button=target.closest('[data-copy]');
  if (button) {
    const text=button.parentElement.querySelector('code').textContent;
    try { await navigator.clipboard.writeText(text); button.textContent=t('已复制','Copied'); }
    catch {
      const selection=window.getSelection(), range=document.createRange();
      range.selectNodeContents(button.parentElement.querySelector('code'));
      selection.removeAllRanges(); selection.addRange(range);
      button.textContent=t('已选中代码','Code selected');
    }
    setTimeout(()=>button.textContent=copyLabel(),1250);
  }
});
document.querySelector('#skip').addEventListener('click',event=>{event.preventDefault();main.focus();});
addEventListener('hashchange',()=>render());
render(!!location.hash);
