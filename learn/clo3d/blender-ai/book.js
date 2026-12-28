(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (x,min=0,max=1) => Math.max(min,Math.min(max,x));
const number = i => String(i).padStart(2,'0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sections = $$('main>section'), toc = $('#toc'), progress = $('#progress');
const links = (url,name,cls='mono') => '<a href="'+url+'" class="'+cls+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>';
function select(group, el){
  $$(group+' button').forEach(b => b.setAttribute('aria-pressed',b===el));
}
function onSelect(group,fn){
  $$(group+' button').forEach(b=> b.onclick=()=>{select(group,b);fn(b)});
}
function fill(input){
  input.style.setProperty('--fill',(input.value-input.min)/(input.max-input.min)*100+'%');
}
function setSlider(id,value,display){
  const s=$('#'+id);
  if(value!==null) s.value=value;
  s.nextElementSibling.textContent=display(+s.value);
  fill(s);
}
// The book stays on the native scroll axis, including while the reader moves backwards.
$('#toc nav').innerHTML=sections.map((s,i)=>'<a href="#'+s.id+'"><span class="mono">'+number(i)+'</span>'+s.dataset.name+'</a>').join('');
const chapters=$$('#toc nav a'), story=$$('.narrative article');
$('#contents').onclick=()=>toc.showModal();
$('#close').onclick=()=>toc.close();
toc.addEventListener('click',e=>{if(e.target.closest('a') || e.clientX<toc.getBoundingClientRect().left)toc.close()});
let current=-1, queued=false;
const frames=['01　/　2D PATTERNS','02　/　SEWN PIECES','03　/　IN FRAME'];
function illustrate(){
  const y=innerHeight*(innerWidth<=760 ? .66:.5);
  const centers=story.map(a=>a.getBoundingClientRect().top+a.offsetHeight*.5);
  let s=clamp((y-centers[0])/(centers[1]-centers[0]))+clamp((y-centers[1])/(centers[2]-centers[1]));
  if(reduced.matches)s=Math.round(s);
  const spread=1-clamp(s*1.24), studio=clamp((s-1.1)/.83);
  for(const [name,x,dy,r,ox,oy] of [['sleft',-22,-67,11,110,190],['sright',22,-67,-11,490,190],['pleft',-26,38,0,221,240],['pright',26,38,0,379,240],['neck',0,-66,0,300,85]]){
    $('#'+name).setAttribute('transform','translate('+x*spread+' '+dy*spread+') rotate('+r*spread+' '+ox+' '+oy+')');
  }
  $('#placket').style.opacity=1-spread;
  $('#paper').style.opacity=1-studio;
  $('.studio').style.opacity=studio;
  $('.cropmarks').style.opacity=studio;
  const name=frames[Math.round(s)];
  if($('#frameName').textContent!==name) $('#frameName').textContent=name;
}
function page(){
  queued=false;
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const pct=clamp(scrollY/max);
  progress.value=Math.round(pct*1000);fill(progress);
  $('#percent').textContent=Math.round(pct*100)+'%';
  progress.setAttribute('aria-valuetext',$('#percent').textContent);
  let id=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.29)id=i});
  if(current!==id){
    current=id;
    chapters.forEach((a,i)=>i===id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    $('#where').textContent=number(id)+'　'+sections[id].dataset.name;
    $('#prev').disabled=!id;$('#next').disabled=id===sections.length-1;
  }
  if(scrollY<innerHeight*1.25){
    const k=reduced.matches?0:clamp(scrollY/innerHeight);
    $('.product').style.setProperty('--rise',(-42*k)+'px');
    $('.product').style.setProperty('--angle',(6*k)+'deg');
  }
  const r=$('.story').getBoundingClientRect();
  if(r.top<innerHeight&&r.bottom>0)illustrate();
  const f=$('.end svg'), t=f.getBoundingClientRect().top;
  if(t<innerHeight)f.style.transform='rotate('+(reduced.matches?0:(t-innerHeight*.6)*.18)+'deg)';
}
function refresh(){if(!queued){queued=true;requestAnimationFrame(page)}}
addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);addEventListener('load',refresh);
$('#prev').onclick=()=>sections[Math.max(current-1,0)].scrollIntoView();
$('#next').onclick=()=>sections[Math.min(current+1,sections.length-1)].scrollIntoView();
progress.oninput=()=>scrollTo({top:progress.value/1000*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'});
$('#sources').ontoggle=refresh;

// Draw an original five-petal print, and map the same texels onto a folded front panel.
function flower(c,x,y,r){
  c.save();c.translate(x,y);c.fillStyle='#0035b5';
  for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,-.49*r,.34*r,.51*r,0,0,Math.PI*2);c.fill();c.rotate(Math.PI*.4)}
  c.beginPath();c.arc(0,0,.18*r,0,Math.PI*2);c.fillStyle='#ff5b14';c.fill();c.restore();
}
const square=document.createElement('canvas');square.width=square.height=450;
const ink=square.getContext('2d'),flat=$('#flat').getContext('2d'),fold=$('#fold').getContext('2d');
const panel=new Path2D('M104 74 Q152 65 168 5 L327 34 Q296 135 346 163 L346 425 Q242 451 104 438Z');
let printMode='one', uvDirty=false;
function drawUV(){
  uvDirty=false;
  const [x,y,r]=[+$('#u').value*4.5,(100-$('#v').value)*4.5,+$('#scale').value*2.25];
  for(const id of ['u','v','scale'])setSlider(id,null,n=>id==='scale'?n+'%':(n/100).toFixed(2));
  $('#coord').textContent='U '+(x/450).toFixed(2)+'　V '+(1-y/450).toFixed(2);
  ink.fillStyle='#f3f7ff';ink.fillRect(0,0,450,450);
  ink.fillStyle='#abc7e5';
  for(let i=0;i<450;i+=5)ink.fillRect(i,0,1.6,450);
  if(printMode==='many'){
    const step=r*1.35;
    for(let j=y%step-step;j<450+step;j+=step)
      for(let i=x%step-step;i<450+step;i+=step)flower(ink,i,j,r*.52);
  }else if(printMode==='check'){
    const step=r*.6;
    for(let j=-1;j<450/step+1;j++)for(let i=-1;i<450/step+1;i++){
      ink.fillStyle=(i+j)%2?'#91acd2':'#f2f4ff';
      ink.fillRect(x%step+i*step,y%step+j*step,step+.5,step+.5);
    }
  }else flower(ink,x,y,r);
  flat.clearRect(0,0,550,550);flat.save();flat.translate(50,50);
  flat.fillStyle='#e7e9e7';flat.fillRect(0,0,450,450);
  flat.save();flat.clip(panel);flat.drawImage(square,0,0);flat.restore();
  flat.strokeStyle='#092a6078';flat.lineWidth=1;
  for(let t=0;t<=450;t+=45){flat.beginPath();flat.moveTo(t,0);flat.lineTo(t,450);flat.moveTo(0,t);flat.lineTo(450,t);flat.stroke()}
  flat.lineWidth=2;flat.strokeStyle='#18335c';flat.stroke(panel);
  flat.font='500 18px monospace';flat.fillStyle='#18335c';flat.fillText('V',-28,228);flat.fillText('U',221,477);flat.fillText('0',-20,470);flat.fillText('1',-22,10);flat.fillText('1',443,475);
  flat.save();flat.setLineDash([5,5]);flat.beginPath();flat.moveTo(x,450);flat.lineTo(x,y);flat.lineTo(0,y);flat.strokeStyle='#eb5412';flat.stroke();flat.restore();
  flat.beginPath();flat.arc(x,y,12,0,2*Math.PI);flat.strokeStyle='white';flat.lineWidth=3;flat.stroke();flat.restore();
  fold.clearRect(0,0,550,550);fold.save();fold.translate(49,41);
  // The warp changes the projected width, height and light of a strip, never its UV sample.
  const curve=t=>Math.sin(2.2*t+.7)*8+Math.sin(t*.9)*6;
  const source=document.createElement('canvas');source.width=source.height=450;
  const src=source.getContext('2d');src.clip(panel);src.drawImage(square,0,0);
  src.strokeStyle='#485f8f';src.lineWidth=2;src.stroke(panel);
  src.save();src.setLineDash([3,4]);src.strokeStyle='#697b9b';src.lineWidth=1;
  src.beginPath();src.moveTo(118,48);src.lineTo(118,439);src.moveTo(104,426);src.quadraticCurveTo(232,443,347,412);src.stroke();src.restore();
  src.globalCompositeOperation='source-atop';
  for(let i=101;i<=348;i++){
    const t=(i-104)/242;
    const intensity=Math.sin(t*16+2)*.12+Math.sin(t*35+1)*.048+Math.cos(t*6)*.05-.065;
    src.fillStyle=intensity>0?'rgba(255,255,255,'+intensity+')':'rgba(7,30,76,'+(-intensity)+')';
    src.fillRect(i,0,1,450);
  }
  for(let k=0;k<305;k++){
    const t=k/304, uv=104+(t+.010*Math.sin(t*13))*(241/(1+.010*Math.sin(13)));
    fold.drawImage(source,uv,0,1,450,78+k,curve(t*7),1,450);
  }
  fold.restore();
  const outside=!ink.isPointInPath(panel,x,y);
  const crop=[0,1,2,3,4].some(i=>!ink.isPointInPath(panel,x+r*Math.sin(i*1.25664),y-r*Math.cos(i*1.25664)));
  $('#uvnote').textContent=printMode==='many'?'重复单元铺满前片。改变大小，看看花距如何变化。':printMode==='check'?'比较方格在褶皱两侧的投影。展开时还要在正视图检查比例。':outside?'花心已移出 UV 岛，裁片只能读到边界内的部分。':crop?'花瓣跨出了裁片边界。往中间移一点，或缩小印花。':'拖动左图或下方滑杆，看蓝花沿着褶皱移动。';
}
function uvUpdate(){if(!uvDirty){uvDirty=true;requestAnimationFrame(drawUV)}}
onSelect('#printBtns',b=>{printMode=b.dataset.mode;uvUpdate()});
for(const id of ['u','v','scale'])$('#'+id).oninput=uvUpdate;
$('#uvreset').onclick=()=>{$('#u').value=50;$('#v').value=62;$('#scale').value=32;$('#printBtns button').click()};
function drag(e){
  const rect=$('#flat').getBoundingClientRect();
  $('#u').value=((e.clientX-rect.left)*550/rect.width-50)/4.5;
  $('#v').value=100-((e.clientY-rect.top)*550/rect.height-50)/4.5;uvUpdate();
}
$('#flat').onpointerdown=e=>{if(e.button!==0)return;$('#flat').setPointerCapture(e.pointerId);drag(e)};
$('#flat').onpointermove=e=>{if($('#flat').hasPointerCapture(e.pointerId))drag(e)};
$('#pngBtn').onclick=()=>{
  const out=document.createElement('canvas');out.width=out.height=1600;flower(out.getContext('2d'),800,835,777);
  const a=document.createElement('a');a.download='LoneTree-BlueFlower.png';a.href=out.toDataURL('image/png');a.click();
};
drawUV();

const maps={
  fabric:['SHADED','移动光源','保持图案不动，把光从左边拉到右边。亮部会沿着褶皱移动。把法线强度降到 0，观察细织纹消失后还剩下什么。'],
  color:['BASE COLOR','颜色图','它记录颜色和花的位置。这里没有灯光画出来的阴影。把衬衫换一处拍，褶皱下的暗部就能跟着光走。'],
  rough:['ROUGHNESS','粗糙度图','越亮的位置越粗糙，反光更分散。越暗的位置越光滑，反光更集中。想让胶印花比棉布更亮，可以把花瓣区域画暗。'],
  normal:['TANGENT SPACE NORMAL','法线贴图','每个像素都告诉着色器，表面朝向应该偏转多少。织纹能接住一丝高光，但它没有在网格上长出一根真实的纱线。'],
  wire:['MESH','几何网格','线框沿着真实的起伏走。大褶皱来自顶点的位置，印花则由贴图决定。继续调法线强度，观察大褶皱是否消失。']
};
let view='fabric', pendingMap=false;
function showMap(){
  pendingMap=false;
  const [cap,title,desc]=maps[view];
  if($('#viewname').textContent!==cap||!$('#maptext').children.length){
    $('#viewname').textContent=cap;$('#maptext').innerHTML='<h3>'+title+'</h3><p>'+desc+'</p>';
  }
  const params={view};
  for(const id of ['light','strength','roughness']){
    setSlider(id,null,v=>id==='light'?(v===0?'正面':(v<0?'左 ':'右 ')+Math.abs(v)):(v/100).toFixed(2));
    params[id]=+$('#'+id).value/100;
  }
  window.drawSwatch($('#fabric'),params);
}
function updateMap(){if(!pendingMap){pendingMap=true;requestAnimationFrame(showMap)}}
onSelect('#mapBtns',b=>{view=b.dataset.map;updateMap()});
for(const id of ['light','strength','roughness'])$('#'+id).oninput=()=>{if(view!=='fabric')$('#mapBtns button').click();updateMap()};
$('#mapreset').onclick=()=>{$('#light').value=-56;$('#strength').value=95;$('#roughness').value=54;$('#mapBtns button').click()};
$('#flip').onclick=e=>{
  const flipped=$('#faceDiagram').classList.toggle('flipped');
  e.currentTarget.setAttribute('aria-pressed',flipped);
  $('#direction').textContent=flipped?'法线朝下':'法线朝上';
};
if(innerWidth<650){$('#fabric').width=540;$('#fabric').height=405}
updateMap();
// Format finder and a local checklist. No classroom data is transmitted.
$('#fileBtns').innerHTML=catalog.formats.map((f,i)=>'<button data-n="'+i+'" aria-pressed="false">'+f.label+' <small>'+f.name.split(' / ')[0]+'</small></button>').join('');
onSelect('#fileBtns',b=>{
  const f=catalog.formats[+b.dataset.n];
  $('#fileCard').innerHTML='<span class="mono">'+f.from+'　→　'+f.to+'</span><h3>'+f.name+'</h3><p>'+f.use+'</p><p>'+f.care+'</p>'+links(f.src,'查看官方说明','textlink');
  refresh();
});
$('#fileBtns [data-n="6"]').click();
$('#steps').innerHTML=catalog.steps.map((s,i)=>'<label><input type="checkbox"><span><b>'+number(i+1)+'　'+s.title+'</b><span>'+s.text+'</span></span></label>').join('');
const boxes=$$('#steps input');
function count(){
  const checked=boxes.filter(b=>b.checked).length;
  $('#stepCount').textContent=checked+' / '+boxes.length+'　'+(checked===boxes.length?'检查完成，记得保存工程':'已完成');
  try{localStorage.setItem('lt-clo04-steps',JSON.stringify(boxes.map(b=>b.checked)))}catch{}
}
try{const saved=JSON.parse(localStorage.getItem('lt-clo04-steps')||'[]');boxes.forEach((b,i)=>b.checked=saved[i]===true)}catch{}
boxes.forEach(b=>b.onchange=count);
$('#stepclear').onclick=()=>{boxes.forEach(b=>b.checked=false);count()};count();

// These are read-only examples. Never collect a credential or send an API request.
const fieldNotes={
  url:['请求发到哪里？','Base URL 是服务的基础地址，具体功能还有自己的路径。图生 3D 用 POST /generation/image-to-model。软件只要基础地址时，填示例中的基础地址就够了。先核对服务商、地区和接口是否兼容。'],
  model:['这次用哪个模型？','从服务商的模型列表里找准确的 ID。这里选了 Tripo H3.5，对应的版本名是 v3.5-20261108。同一个平台可以有多个模型，换模型前先确认它能接收你的输入。'],
  key:['API Key 是什么？','它是服务商发给你的私密调用凭证。服务商用它识别调用方、检查权限，用量可能记到对应的项目或账户。在开发者控制台打开「API Keys」，选择「创建密钥」。课堂用示例即可，别把密钥写进提示词。'],
  input:['模型要看什么？','这次提供的是一张背景干净的纽扣图。画面里的文件名只是示意，实际可以先上传图片，程序再把返回的文件标识交给模型。文生图模型通常还需要文字提示。']
};
function describeField(name){
  const [title,body]=fieldNotes[name];
  $('#fieldHelp').innerHTML='<h4>'+title+'</h4><p>'+body+'</p>';
  refresh();
}
onSelect('#apiFields',button=>describeField(button.dataset.item));
describeField('key');
const receipt=$('#localReceipt'),tryApi=$('#tryApi');
tryApi.setAttribute('aria-controls','localReceipt');
tryApi.setAttribute('aria-expanded','false');
tryApi.onclick=()=>{
  receipt.hidden=!receipt.hidden;
  tryApi.setAttribute('aria-expanded',String(!receipt.hidden));
  tryApi.textContent=receipt.hidden?'模拟调用一次 →':'收起模拟结果 ↑';
  refresh();
};
const routes={
 web:[
 ['准备参考图','拍摄花形纽扣的正面和侧面，用纯色背景。两张图要展示同一件东西，避免一个角度有孔，另一个角度没有。'],
 ['上传图片','打开建模网站，选择图生 3D。有多个视角时，确认当前模型支持多视图，并按平台的视角要求放图。'],
 ['生成预览','确认任务预计消耗的点数再提交。预览时旋转到背面，检查扣眼有无堵住、花瓣厚度是否合理。'],
 ['下载模型','导出 GLB，在 Blender 的文件菜单导入 glTF 2.0。按真实直径校准纽扣，再把它放到门襟上。']],
 api:[
 ['选服务','你在做一款设计工具，想加一个图生 3D 按钮。先找提供这种模型的服务商，读接口文档，核对基础地址与功能路径。'],
 ['选模型','从支持图生 3D 的模型列表里选择一个版本，填入对应的模型 ID。准备一张清晰的纽扣参考图。'],
 ['验证权限','服务端从安全存储里读取 API Key。Tripo 要求把它放在请求头中，和模型名称、参考图分开传递。'],
 ['取回模型','服务接收请求后先返回任务编号。程序凭编号查询进度，完成后再取回模型文件。']],
 mcp:[
 ['接入工具','在支持 MCP 的助手里添加 Tripo Studio 的官方连接，按提示登录并授权。连接地址和模型 API 的基础地址用于不同的设置。'],
 ['查看能力','先问助手「你能用 Tripo 做什么？」它可以查询已连接的工具和输入要求。能读取一张图，不一定意味着它能把图片传给另一款软件。'],
 ['调用软件','描述纽扣的材质、形状和两个穿线孔。先核对工具、生成数量和积分消耗，确认后由助手调用建模工具。'],
 ['验收结果','拿到 GLB 后，在 Blender 里检查背面与穿线孔。若还想让助手直接排扣，需要再连接可以操作该场景的工具。']]
};
let route='web', stage=0;
function renderRoute(){
  const items=routes[route];
  $('#routeViz').innerHTML=items.map(([t],i)=>'<button data-k="'+i+'" '+(i===stage?'aria-current="step"':'')+'><b>'+number(i+1)+'</b>'+t+'</button>').join('<i aria-hidden="true">→</i>');
  $$('#routeViz button').forEach((b,i)=>b.onclick=()=>{stage=i;renderRoute();$('#routeViz [aria-current]').focus({preventScroll:true})});
  $('#routeText').innerHTML='<p>'+items[stage][1]+'</p>';
  $('#advance').textContent=stage===3?'重看 ↺':'下一步 →';
}
onSelect('#routeBtns',b=>{route=b.dataset.route;stage=0;renderRoute()});
$('#advance').onclick=()=>{stage=(stage+1)%4;renderRoute()};
renderRoute();
const types=[['3D','做一个配件'],['图片','设计一张图'],['视频','让衣服动起来']];
$('#directory').innerHTML=types.map(([kind,title])=>'<div class="modelGroup"><h3>'+kind+'<span>'+title+'</span></h3><div>'+
 catalog.tools.filter(t=>t.kind===kind).map(t=>'<article class="model"><div class="modelLinks"><h4>'+t.model+'</h4>'+links(t.url,t.platform,'textlink')+'</div><p>'+t.example+'</p><p class="review"><b>检查</b>　'+t.check+'</p>'+links(t.source,'模型说明')+'</article>').join('')+'</div></div>').join('');
$('#refList').innerHTML=catalog.refs.map(r=>links(r.url,r.title,'doclink')).join('');
function bindCopy(button,source){
  const original=button.textContent;
  let timer;
  button.onclick=async()=>{
    clearTimeout(timer);
    try{await navigator.clipboard.writeText(source.textContent);button.textContent='已复制 ✓'}
    catch{
      const selection=window.getSelection(),range=document.createRange();
      range.selectNodeContents(source);selection.removeAllRanges();selection.addRange(range);
      let ok=false;try{ok=document.execCommand('copy')}catch{}
      button.textContent=ok?'已复制 ✓':'已选中，请复制';
    }
    timer=setTimeout(()=>button.textContent=original,2400);
  };
}
bindCopy($('#copy'),$('#promptText'));
$$('.copyTask').forEach(button=>bindCopy(button,button.closest('article').querySelector('p')));
const questions=[
 ['蓝花只画在前胸，背后却也出现了一朵。你会先看哪里？',['相机焦距','前后片的 UV 岛','面料克重'],1,'前后片如果读取同一块图案，就会一起出现蓝花。把 UV 岛分开，重新烘焙颜色图，再检查正反面。'],
 ['把法线强度从 1 改到 0，什么最可能消失？',['织纹的细小明暗','衣摆的大褶皱','蓝花本身的颜色'],0,'法线贴图改变着色使用的方向。大褶皱已经是几何的一部分，蓝花的颜色则来自颜色图。'],
 ['同学要在 Blender 中重新布光，还要保留 CLO 模拟好的每一帧裙摆。交哪份？',['单帧 OBJ','纸样 DXF','Alembic 缓存和贴图'],2,'ABC 可以把随时间变化的表面交给下一位同学。交接前核对帧率、起始帧和比例。'],
 ['换电脑后布料变成亮粉色。第一步做什么？',['检查贴图路径','重画纸样','提高灯光亮度'],0,'先找回缺失文件，再把可打包的贴图存进工程。材质找不到图片时，重新布光也帮不上忙。'],
 ['投屏演示模型设置时，哪一项必须遮住？',['公开的基础地址','公开的模型名','自己的 API Key'],2,'密钥是调用凭证。别人拿到后可能使用你的额度。投屏时用占位符，泄露后及时停用并检查用量。'],
 ['你想让助手直接用 TapNow 把衬衫照做成视频。第一步该检查什么？',['助手有没有连接并获准使用 TapNow 视频工具','把 TapNow 的网页地址填进模型名','把密钥写进视频提示词'],0,'MCP 像一个标准插口。先确认软件已连接、授权有效、视频工具可用，再让助手估算消耗。'],
 ['AI 能回答建模问题，为什么还不能把扣子放进你当前的 Blender 场景？',['只要换一种提示词就可以','还需连接并授权能操作该场景的工具','把图片转成 PDF 就行'],1,'模型需要实际可用的工具和操作许可。MCP 可以约定工具怎样被发现与调用，连接本身并不自动授予所有权限。']
];
let q=0, score=0;
function showQuiz(){
  const data=questions[q],box=$('#question');
  $('#qindex').textContent='QUESTION　'+number(Math.min(q+1,questions.length))+' / '+number(questions.length);
  if(!data){box.innerHTML='<h3>答对了 '+score+' / '+questions.length+' 题。</h3><p>现在，打开布样，试着只靠光线让同一朵花显出不同的质感。</p>';return}
  box.innerHTML='<h3>'+data[0]+'</h3><div class="answers">'+data[1].map((a,i)=>'<button class="answer">'+String.fromCharCode(i+65)+'　'+a+'</button>').join('')+'</div><div id="feedback"></div>';
  const options=$$('.answer');
  options.forEach((b,i)=>b.onclick=()=>{
    const ok=i===data[2];if(ok)score++;
    b.classList.add('picked');
    options.forEach((btn,j)=>{btn.onclick=null;btn.setAttribute('aria-disabled','true');if(j===data[2])btn.textContent+=' ✓'});
    $('#feedback').innerHTML='<p><b>'+(ok?'答对了。':'应选 '+String.fromCharCode(65+data[2])+'。')+'</b>'+data[3]+'</p><button class="roundNext" id="more">'+(q===questions.length-1?'看结果':'下一题')+' →</button>';
    $('#more').onclick=()=>{q++;showQuiz();if($('#question').getBoundingClientRect().top<75)$('#review .quiz').scrollIntoView({block:'center'})};refresh();
  });refresh();
}
$('#qreset').onclick=()=>{q=score=0;showQuiz()};
showQuiz();
// Keep the large view local, so it also works with the downloadable book.
const zoom=$('#photoZoom'),zoomNav=$('.zoomNav');
let slides=[], slide=0;
function showPhoto(i){
  slide=(i+slides.length)%slides.length;
  const img=slides[slide], large=zoom.querySelector('img');
  large.src=img.src;
  large.alt=img.alt;
  $('#photoCaption').textContent=img.alt;
  zoomNav.hidden=slides.length===1;
  zoomNav.querySelector('span').textContent=number(slide+1)+' / '+number(slides.length);
}
$$('.enlarge').forEach(b=>b.onclick=()=>{
  slides=Array.from(b.closest('.plate').querySelectorAll('.enlarge img'));
  showPhoto(slides.indexOf(b.querySelector('img')));
  zoom.showModal();
});
zoom.querySelector('.zoomTop button').onclick=()=>zoom.close();
zoom.onclick=e=>{if(e.target===zoom || e.target.tagName==='IMG')zoom.close()};
zoom.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    showPhoto(slide+(e.key==='ArrowLeft'?-1:1));
  }
};
zoomNav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>showPhoto(slide+(i?1:-1)));
zoom.onclose=()=>{zoom.querySelector('img').removeAttribute('src');slides=[]};
const diagnoses=[
  '<b>A　白布。</b>这张图里，颜色贴图没有接到 Base Color。先确认正在用材质预览或渲染视图，再沿着节点连线找一遍。',
  '<b>B　亮粉色，找对了。</b>这里的节点还在，但图片文件没有跟着工程一起搬家。用 File → External Data → Find Missing Files 指向贴图文件夹，再渲染一次。',
  '<b>C　蓝花还在。</b>这次颜色贴图读取成功了。仔细看花瓣的位置和竖条纹的方向，再和原图比一比，检查 UV 有没有错位。'
];
onSelect('#fabricChoices',b=>{
  $('#diagnosis').innerHTML=diagnoses[$$('#fabricChoices button').indexOf(b)];
  refresh();
});
const split=$('#splitSlider');
function compareButton(){
  split.parentElement.style.setProperty('--divide',split.value+'%');
  split.setAttribute('aria-valuetext','网格 '+split.value+'%，成品 '+(100-split.value)+'%');
}
split.oninput=compareButton;
compareButton();
$('.clueRow details').ontoggle=refresh;
if('IntersectionObserver' in window && !reduced.matches){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('in',entry.isIntersecting)}, {rootMargin:'0px 0px -3% 0px'});
  $$('.intro,.columns article,.how,.model,.prompt,.lab,.chapterline').forEach(el=>{el.classList.add('reveal');observer.observe(el)});
}
page();
})();
