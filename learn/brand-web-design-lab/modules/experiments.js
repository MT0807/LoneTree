import {brands} from './library.js';
import {bindFields, field, reduced, escape} from './ui.js';
import {mountMotion, mountScroll, effectNames} from './motion.js';
import {mountInteraction, mountCreative, mountStory} from './practice.js';

export const experiments = [
  ['layout','visual','design','布局对照','Layout Atlas','同一内容的网格、对齐和构图决定阅读节奏。','Grids, alignment and composition change how identical content is read.','在作品集、品牌首屏与产品阵列之间比较。','Compare portfolio, brand hero and catalog compositions.','窄屏时检查阅读顺序与影像裁切。','Check reading order and image crops on narrow screens.'],
  ['typesetter','type','design','排字台','Type Specimen','用比例、行长和节奏建立层级。','Use scale, measure and rhythm to build hierarchy.','对照标题、正文和中英混排。','Compare headline, body and bilingual text.','切换移动视图后重新检查断行。','Recheck line breaks in mobile view.'],
  ['identity','art','design','视觉识别切换','Identity Switch','维持内容结构，替换视觉令牌以观察品牌感知。','Keep content structure and change visual tokens to observe brand perception.','比较 MAISON、FORM、good earth 三个虚构品牌。','Compare three fictional brands: MAISON, FORM and good earth.','检查配色对比度与图文层级。','Check color contrast and hierarchy.'],
  ['components','ui','ui','组件与状态','Component States','导航与组件需要明确状态，并适应可用空间。','Navigation and components need explicit states and must fit their available space.','用同一 CTA 比较品牌样式、输入反馈与导航模式。','Compare brand styles, input feedback and navigation modes using the same CTA.','模拟焦点之外，也可按 Tab 检查实际焦点。','Use Tab to inspect actual keyboard focus in addition to the simulated state.'],
  ['easing','motion','motion','缓动比较','Easing Studio','比较线性、缓入、缓出、缓入缓出与越界回弹。','Compare linear, ease-in, ease-out, ease-in-out and overshoot.','观察入场和反馈的速度与终点。','Observe entrance and feedback velocity and arrival.','减少动态模式下直接显示结束状态。','Reduced-motion mode shows the end state directly.'],
  ...effectNames.map(([id,zh,en,pzh,pen,azh,aen]) => [id,'motion','motion',zh,en,pzh,pen,azh,aen,'减少动态模式保留可读的最终状态。','Reduced-motion mode preserves the readable end state.']),
  ['scroll','motion','motion','滚动场景','Scroll Stage','操纵原生滚动进度，观察触发、擦洗、粘性和视差。','Use native scroll progress to observe trigger, scrub, sticky and parallax behavior.','观察固定场景和独立横向系列。','Observe pinned scenes and a separate horizontal series.','窄屏改为自然顺序；减少动态时冻结视差。','Narrow screens use natural order; reduced motion freezes parallax.'],
  ['interaction','interaction','interaction','触发与反馈','Interaction Studies','触发改变状态，反馈告诉用户结果。','A trigger changes state and feedback communicates the result.','悬停、磁吸、聚光、拖拽、图像对比、手风琴和收藏。','Hover, magnetism, spotlight, drag, comparison, accordion and bookmarking.','点击、触控和键盘路径均可使用。','Click, touch and keyboard paths are supported.'],
  ['vector','creative','3d','SVG 路径描边','SVG Stroke','用路径总长构造可逐步揭示的描边。','Use path length to create a progressively drawn stroke.','品牌线条、图标与流程图。','Identity marks, icons and diagrams.','调试从描边路径和视口尺寸开始。','Start by inspecting the path and viewport.'],
  ['object','creative','3d','三维物体与光照','Object & Light','旋转观察几何体，用光照与材质改变表面表现。','Rotate geometry and inspect how lighting and material change the surface.','先验证产品表面的方向性，再增加模型细节。','Test surface direction before adding model detail.','WebGL 按需启用，失败时保留静态图。','WebGL loads on demand, with a static illustration if unavailable.'],
  ['story','narrative','design','叙事分镜排序','Storyboard Editor','每一屏连接一个设计目的与一个用户行动。','Each screen connects a design intent to a user action.','比较工作室与生活方式运动品牌首页。','Compare a studio and lifestyle sports homepage.','同时验证菜单与购买行动仍然可达。','Check that navigation and purchase actions remain reachable.'],
];

const layouts = ['Full-bleed','Split Screen','Editorial','Modular Grid','Asymmetric','Typographic'];
const layoutZh = ['全幅影像','分屏','杂志式','模块式','非对称','字体主导'];
const layoutRules = [
  '.copy,.object { grid-column:1 / -1; grid-row:1; } .copy { z-index:1; align-self:end; }',
  '.copy { grid-column:1; } .object { grid-column:2; }',
  '.copy { grid-column:1; align-self:start; } .object { grid-column:1 / -1; margin-inline-start:15%; }',
  '.copy,.object { min-height:160px; } .copy { border:1px solid currentColor; }',
  '.copy { align-self:end; } .object { align-self:start; transform:translateY(-8%); }',
  '.copy { grid-column:1 / -1; font-size:clamp(2rem, 9cqw, 6rem); } .object { grid-column:2; min-height:3rem; }'
];
const pairs = (items) => items.map(value => [value,value]);

function design(root, id, t, code) {
  const isType = id === 'typesetter', isLayout = id === 'layout', isUI = id === 'components';
  const options = (name, zh, en, list) => field(name,t(zh,en),list);
  const slider = (name,zh,en,base,min,max,step) => field(name,t(zh,en),null,base,min,max,step);
  const font = options('family','字体','Typeface', [['Georgia',t('衬线','Serif')],['Arial',t('无衬线','Sans serif')],['monospace',t('等宽','Monospace')]]);
  const ratio = slider('ratio','影像占比','Image share',54,30,72);
  const viewport = options('viewport','预览宽度','Preview width', [['100%',t('桌面','Desktop')],['375px',t('移动','Mobile')]]);
  const fields = isLayout
    ? options('layout','布局','Layout',layouts.map((name,i)=>[i,t(layoutZh[i],name)])) + options('columns','列数','Columns',pairs([12,8,4])) + slider('margin','边距','Margin',22,0,54) + slider('gap','栏间距','Gutter',12,2,36) + ratio + options('guides','网格','Grid guides', [['on',t('显示','Show')],['off',t('隐藏','Hide')]])
    : isType
      ? font + slider('size','字号','Size',42,18,86) + options('weight','字重','Weight',pairs([400,700,900])) + slider('tracking','字距','Tracking',0,-.08,.2,.01) + slider('leading','行高','Leading',1.25,.9,2,.05) + slider('measure','行长','Measure',38,15,70) + options('align','对齐','Align',[['start',t('左对齐','Start')],['center',t('居中','Center')],['end',t('右对齐','End')]]) + viewport
      : options('brand','视觉系统','Identity', brands.map((b,i)=>[i,b[0]])) + (isUI
        ? options('nav','导航','Navigation',[['top',t('顶部','Top')],['fullscreen',t('全屏','Fullscreen')],['fixed',t('固定／粘性','Fixed / sticky')],['mobile',t('移动菜单','Mobile menu')]]) + options('state','按钮状态','Button state', [['default',t('默认','Default')],['hover',t('悬停','Hover')],['focus',t('焦点','Focus')],['active',t('按下','Active')],['disabled',t('禁用','Disabled')]]) + viewport
        : options('family','字体','Typeface', [['auto',t('品牌默认','Brand default')],['Georgia',t('衬线','Serif')],['Arial',t('无衬线','Sans serif')],['monospace',t('等宽','Monospace')]]) + '<label class="field">'+t('自定义主色','Custom accent')+'<input name="accent" type="color" value="#70513b"></label><label class="check"><input name="custom" type="checkbox">'+t('应用自定义色','Apply custom color')+'</label>' + slider('radius','圆角增量','Radius offset',0,-20,36) + ratio);
  root.innerHTML = '<div class="stage design-stage"><div class="design-board"></div></div><form class="controls">'+fields+'<button type="reset">'+t('重置','Reset')+'</button></form><p class="stage-note" aria-live="polite"></p>';
  const board = root.querySelector('.design-board');
  const note = root.querySelector('.stage-note');
  const form = root.querySelector('form');
  const art = '<div class="object" aria-hidden="true"><i></i><b></b><em></em></div>';
  const wordmark = t('物件与空间','Objects & Spaces');
  if (isType) board.innerHTML = '<div class="typeset"><small>'+t('字体样张 01','FORM / TYP-01')+'</small><h3>'+wordmark+'</h3><p>'+t('形式跟随材料，也回应光线。观察文字之间的距离与阅读的节奏。','Form follows material and responds to light. Observe the distance between letters and the rhythm of reading.')+'</p><p lang="'+t('en','zh-Hans')+'">'+t('Forms follow light.','形式回应光线。')+'</p><div class="type-scale">'+[1,2,3,4,5,6].map((level)=>'<span style="font-size:'+ (2.3-level*.25) +'em">H'+level+'</span>').join('')+'<span>'+t('正文','Body')+'</span><small>'+t('注释','Caption')+'</small></div></div>';
  else if (isUI) {
    board.innerHTML = '<div class="ui-sample"><header><strong class="brand-name"></strong><details><summary>'+t('菜单','Menu')+'</summary><nav><a href="#learn/ui">'+t('作品','Work')+'</a><a href="#learn/narrative">'+t('联系','Contact')+'</a></nav></details></header><div class="ui-body"><h3>'+wordmark+'</h3><button class="sample-cta">'+t('查看产品','View product')+'</button><output aria-live="polite"></output><div class="ui-lines" aria-hidden="true"></div></div></div>';
    board.querySelector('.sample-cta').addEventListener('click',()=> { board.querySelector('output').textContent=t('产品已选中。','Product selected.'); });
  } else board.innerHTML = '<div class="specimen"><div class="copy"><small class="brand-name">'+t('物件研究','FIELD STUDIES')+'</small><h3>'+wordmark+'</h3><p>'+t('以材料、形式与日常为线索。','Studies in material, form and everyday life.')+'</p></div>'+art+'</div>';
  bindFields(form, data => {
    if (isLayout) {
      board.dataset.layout = data.layout;
      board.dataset.guides = data.guides;
      board.style.cssText = '--columns:'+data.columns+';--margin:'+data.margin+'px;--gap:'+data.gap+'px;--ratio:'+data.ratio+'%;';
      const notes = [
        ['摄影主导；核对浅色图上的文字对比。','For photography; check overlay contrast.'],
        ['图文并置；窄屏改为堆叠。','For paired image and text; stack on compact screens.'],
        ['用跨列建节奏；保留阅读顺序。','Use varied spans; keep reading order.'],
        ['适合作品系列；避免所有单元抢同一层级。','For collections; preserve hierarchy between modules.'],
        ['用留白配平不等权重。','Balance unequal weights with negative space.'],
        ['适合宣言；校验长标题断行。','For manifestos; test long headline wraps.']
      ];
      note.textContent=t(...notes[Number(data.layout)]);
      code('.board { --columns:'+data.columns+'; --margin:'+data.margin+'px; --gap:'+data.gap+'px; --ratio:'+data.ratio+'%; }\n.specimen { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,var(--ratio)); gap:var(--gap); padding:var(--margin); }\n'+layoutRules[Number(data.layout)]);
    } else if (isType) {
      board.style.maxWidth = data.viewport;
      const rules = 'font-family:'+data.family+'; font-size:'+data.size+'px; font-weight:'+data.weight+'; letter-spacing:'+data.tracking+'em; line-height:'+data.leading+'; max-inline-size:'+data.measure+'ch; text-align:'+data.align+';';
      const sample = board.querySelector('.typeset');
      sample.style.cssText=rules;
      code('.typeset { '+rules+' }\n.typeset p { font-size: .38em; }\n/* Responsive alternative */\nh1 { font-size: clamp(2rem, 6vw, 5rem); }');
    } else {
      const brand=brands[Number(data.brand)];
      const radius=Number(brand[7]) + Number(data.radius || 0);
      const accent=data.custom ? data.accent : brand[5];
      const rules='--board-paper:'+brand[3]+'; --board-ink:'+brand[4]+'; --accent:'+accent+'; --board-font:'+((data.family && data.family !== 'auto') ? data.family : brand[6])+'; --round:'+Math.max(0,radius)+'px; --ratio:'+(data.ratio || '54')+'%;';
      board.style.cssText=rules+'max-width:'+(data.viewport || '100%');
      board.querySelector('.brand-name').textContent=brand[0];
      note.textContent=brand[t(2,3)];
      if (isUI) {
        const details=board.querySelector('details');
        board.dataset.nav=data.nav;
        if (details.dataset.mode!==data.nav) {
          details.open=data.nav==='top' || data.nav==='fixed';
          details.dataset.mode=data.nav;
        }
        const button=board.querySelector('.sample-cta');
        button.dataset.state=data.state;
        button.disabled=data.state==='disabled';
      }
      const behavior = !isUI ? '.object { background:var(--accent); border-radius:var(--round); }'
        : {hover:'.sample-cta:hover, .sample-cta[data-state="hover"] { filter:brightness(.8); }',focus:'.sample-cta:focus-visible, .sample-cta[data-state="focus"] { outline:2px solid currentColor; outline-offset:4px; }',active:'.sample-cta:active, .sample-cta[data-state="active"] { transform:translateY(2px); }',disabled:'.sample-cta:disabled { opacity:.5; }',default:'.sample-cta { background:var(--accent); border:1px solid currentColor; border-radius:var(--round); }'}[data.state];
      code('.identity { '+rules+' }\n'+behavior+(isUI ? '\n'+{top:'header { display:flex; justify-content:space-between; }',fullscreen:'details[open] nav { position:absolute; inset:0; display:grid; place-content:center; }',fixed:'header { position:sticky; top:0; }',mobile:'@container (max-width:420px) { header nav { display:grid; } }'}[data.nav] : ''));
    }
  });
}

export function mountExperiment(root, id, t, code) {
  if (['layout','typesetter','identity','components'].includes(id)) return design(root,id,t,code);
  if (id==='scroll') return mountScroll(root,t,code);
  if (id==='interaction') return mountInteraction(root,t,code);
  if (id==='vector' || id==='object') return mountCreative(root,id,t,code);
  if (id==='story') return mountStory(root,t,code);
  return mountMotion(root,id,t,code);
}
