# Brand Web Design Lab

面向品牌网站设计和 Vibe Coding 的双语课程。LoneTree Learn 的第 01 排 AI 书架通过 `06 / Brand Web Design Lab` 进入，课程入口为 `learn/brand-web-design-lab/`。

## 开发与验证

线上使用原生 HTML、CSS、JavaScript，运行时无第三方依赖。Node.js 22 或以上可执行静态构建。构建复制浏览器入口与资源，并检查模块语法、数据字段、章节与实验关联。

```sh
node scripts/build.mjs
python3 -m http.server 8080 --directory dist
```

在浏览器打开 `http://localhost:8080/`。端到端测试使用 Playwright 1.62.1，可安装其 Chromium 或通过 `BWLAB_CHROME` 指定本机 Chrome。可通过 `BWLAB_PLAYWRIGHT` 使用已有的 Playwright 入口。

```sh
npm install
npx playwright install chromium
npm run typecheck
npm test
```

## 维护

- `modules/course.js` 保存双语章节、理论、术语、应用场景与代码示例。
- `modules/library.js` 保存外部学习资源、虚构品牌示例和案例分析模板。
- `modules/experiments.js` 注册实验并实现视觉、字体、品牌与组件实验。动效、交互、三维和分镜实验分布在 `motion.js`、`practice.js` 与 `webgl.js`。
- `modules/app.js` 管理入口、章节锚点、索引和语言。进度、语言与案例笔记保存在当前浏览器。
- 实验图形与封面图为本项目绘制。真实案例可通过分析模板录入。WebGL 在用户启用后才载入，硬件或浏览器不支持时显示静态示意图。
