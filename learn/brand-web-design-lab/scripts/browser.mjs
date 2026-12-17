const {chromium}=await import(process.env.BWLAB_PLAYWRIGHT || 'playwright');
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, resolve, sep} from 'node:path';
import assert from 'node:assert/strict';

const root=resolve(process.argv[2] || 'dist');
const contentTypes={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml'};
const server=createServer(async (request,response)=>{
  const url=new URL(request.url,'http://localhost');
  const path=resolve(join(root, decodeURIComponent(url.pathname),url.pathname.endsWith('/')?'index.html':''));
  if (!path.startsWith(root+sep)) { response.writeHead(403).end();return; }
  try {
    const body=await readFile(path);
    response.writeHead(200,{'Content-Type':contentTypes[extname(path)]||'application/octet-stream'}).end(body);
  } catch {response.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.BWLAB_CHROME,headless:true,args:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(String(error)));
  page.on('console',message=>{if(message.type()==='error'&&!message.text().includes('favicon.ico')) errors.push(message.text());});
  const base='http://127.0.0.1:'+server.address().port+'/';
  const goto=async hash=>{
    await page.goto(base+'#'+hash);
    await page.locator('main > *').first().waitFor();
  };
  const widths=[375,768,1440];
  const routes=['home','learn','learn/visual','learn/type','learn/art','learn/ui','learn/motion','learn/interaction','learn/creative','learn/narrative','lab','lab/scroll','lab/story','references','glossary','progress'];
  for (const width of widths) {
    await page.setViewportSize({width,height:900});
    for (const route of routes) {
      await goto(route);
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert.ok(overflow<=1, route+' overflow '+overflow+'px at '+width);
    }
  }
  // Each theory entry must render its own usable preview at all supported widths.
  const chapters=['visual','type','art','ui','motion','interaction','creative','narrative'];
  for (const width of widths) {
    await page.setViewportSize({width,height:900});
    let previews=0;
    for (const chapter of chapters) {
      await goto('learn/'+chapter);
      const demos=page.locator('[data-topic-demo]');
      previews+=await demos.count();
      for (const demo of await demos.all()) {
        assert.ok(await demo.locator('.stage, .story-preview').count()>0);
        assert.ok(await demo.locator('button, input, select, details, a').count()>0);
      }
      assert.equal(await page.locator('.topic .code-box').count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1);
    }
    assert.equal(previews,45);
  }
  await goto('learn/visual');
  await page.locator('#term-5 [name=layout]').selectOption('2');
  assert.equal(await page.locator('#term-5 .design-board').getAttribute('data-layout'),'2');
  await goto('learn/ui');
  await page.locator('#term-21 [data-next]').click();
  assert.equal(await page.locator('#term-21 [data-page="1"]').getAttribute('aria-pressed'),'true');
  await page.locator('#term-23 button').click();
  assert.equal(await page.locator('#term-23 button').getAttribute('aria-pressed'),'true');
  await goto('learn/motion');
  await page.locator('#term-32 [name=effect]').selectOption('frames');
  await page.locator('#term-32 [data-play]').click();
  await page.waitForFunction(()=>document.querySelector('#term-32 .sequence-sample output').value!=='0%');
  await page.locator('#term-32 [data-pause]').click();
  await goto('learn/creative');
  await page.locator('#term-42 input').fill('新的品牌标题');
  await page.locator('#term-42 button').click();
  assert.equal(await page.locator('#term-42 h4').innerText(),'新的品牌标题');
  await page.locator('#term-41 [data-step="4"]').click();
  assert.equal(await page.locator('#term-41 [data-enable]').count(),1);
  await goto('learn/narrative');
  await page.locator('#term-45 [data-step="7"]').click();
  assert.equal(await page.locator('#term-45 input[type=checkbox]').count(),5);
  await goto('home');
  await page.locator('.language').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  for (const chapter of chapters) {
    await goto('learn/'+chapter);
    assert.ok(await page.locator('[data-topic-demo]').count()>0);
  }
  await goto('learn/visual');
  assert.match(await page.locator('h1').innerText(),/Visual Design/);
  await page.locator('[data-complete]').click();
  await goto('progress');
  assert.equal(await page.locator('progress').getAttribute('value'),'1');
  await page.reload();
  assert.equal(await page.locator('progress').getAttribute('value'),'1');
  await goto('glossary');
  await page.locator('input[type=search]').fill('网格系统');
  assert.ok(await page.locator('.glossary-row').count()>0);
  await page.locator('.glossary-row a').first().click();
  await page.locator('.topic:focus').waitFor();
  await goto('lab');
  await page.locator('[data-filter=motion]').click();
  assert.equal(await page.locator('.lab-row').count(),10);
  const all=['layout','typesetter','identity','components','easing','fade','slide','scale','mask','marquee','parallax','rotate','stagger','scroll','interaction','vector','object','story'];
  for (const id of all) {
    await goto('lab/'+id);
    assert.ok(await page.locator('.stage, .story-preview').count()>0,id);
    assert.ok((await page.locator('code').textContent()).length>20,id);
  }
  await goto('lab/layout');
  await page.locator('[name=layout]').selectOption('5');
  assert.equal(await page.locator('.design-board').getAttribute('data-layout'),'5');
  await goto('lab/components');
  await page.locator('[name=state]').selectOption('disabled');
  assert.equal(await page.locator('.sample-cta').isDisabled(),true);
  await goto('lab/easing');
  await page.locator('[name=curve]').selectOption('overshoot');
  await page.locator('[data-act=play]').click();
  await page.waitForFunction(()=>parseFloat(document.querySelector('.chart output').value)>2);
  await page.locator('[data-act=pause]').click();
  await page.waitForFunction(()=>document.querySelector('.actor').getAnimations()[0].playState==='paused');
  await page.locator('[data-act=replay]').click();
  await page.waitForFunction(()=>document.querySelector('.actor').getAnimations()[0].playState==='running');
  await page.emulateMedia({reducedMotion:'reduce'});
  await goto('lab/easing');
  await page.waitForFunction(()=>document.querySelector('.chart output').value==='100%');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await goto('lab/scroll');
  await page.locator('.scroll-stage').evaluate(el=>el.scrollTop=280);
  await page.waitForFunction(()=>document.querySelector('.scroll-sticky progress').value>20);
  await goto('lab/interaction');
  await page.locator('[name=mode]').selectOption('drag');
  await page.locator('.interaction-object').press('ArrowRight');
  assert.match(await page.locator('.interaction-object').getAttribute('style'),/58%/);
  await page.locator('[name=mode]').selectOption('save');
  await page.locator('.interaction-object').click();
  assert.equal(await page.locator('.interaction-object').getAttribute('aria-pressed'),'true');
  await goto('lab/story');
  const old=await page.locator('.story-editor strong').first().innerText();
  await page.locator('.story-editor [data-step="1"]').first().click();
  assert.notEqual(await page.locator('.story-editor strong').first().innerText(),old);
  await goto('references');
  await page.locator('[name=f0]').fill('Test studio');
  await page.locator('.case-form button').click();
  await page.reload();
  assert.equal(await page.locator('[name=f0]').inputValue(),'Test studio');
  await goto('lab/object');
  await page.locator('[data-enable]').click();
  await page.waitForFunction(()=>/WebGL active|WebGL unavailable/.test(document.querySelector('.stage [role=status]').textContent));
  const graphics=await page.locator('.stage [role=status]').innerText();
  await goto('home');
  await page.locator('.language').click();
  await page.screenshot({path:process.env.BWLAB_SCREENSHOT || '/tmp/bwlab-desktop.png',fullPage:true});
  await page.setViewportSize({width:375,height:850});
  await page.screenshot({path:'/tmp/bwlab-mobile.png',fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('Browser checks passed: '+routes.length+' routes at three widths, '+all.length+' experiments, motion controls, navigation, bilingual search, storage and no console errors. '+graphics);
} finally {
  await browser?.close();
  server.close();
}
