const catalog = {
  "formats": [
    {
      "name": "ZPRJ",
      "from": "CLO",
      "to": "CLO",
      "use": "下周还要改领口？保存整个项目，连同人台、服装和已有动画一起留住。",
      "care": "留一份修改前的原件。交给 Blender 做效果图时，另导出网格。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000470688-CLO-File-Formats",
      "label": "继续改版"
    },
    {
      "name": "ZPAC",
      "from": "CLO",
      "to": "CLO",
      "use": "只交一件衣服给同学试穿。保留纸样、缝线、面料和模拟后的形状。",
      "care": "换了人台，要重新检查尺码、摆放和穿插。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000470688-CLO-File-Formats",
      "label": "单件服装"
    },
    {
      "name": "ZFAB",
      "from": "CLO",
      "to": "CLO",
      "use": "将调好的牛仔布用到下一件衣服上。它记录贴图、颜色和面料的物理属性。",
      "care": "一张布纹照片只记录外观。要复用垂坠效果，还要带上面料参数。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000470688-CLO-File-Formats",
      "label": "面料复用"
    },
    {
      "name": "BLEND",
      "from": "Blender",
      "to": "Blender",
      "use": "继续调灯光、镜头和材质时，打开这份场景工程。",
      "care": "换电脑前用「文件 → 外部数据 → 打包资源」并保存。另带上动画缓存等外部文件。",
      "src": "https://docs.blender.org/manual/zh-hans/4.3/interface/window_system/topbar.html",
      "label": "保存场景"
    },
    {
      "name": "DXF",
      "from": "CLO",
      "to": "服装 CAD",
      "use": "把二维纸样交给版师。先约定 AAMA 或 ASTM，再核对单位、刀眼、缝份和放码。",
      "care": "导出后请版师回读一次，复核缝份和长度。不同软件与版本对扩展信息的处理会有差异。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000493067-2D-Pattern-DXF-Import-Export",
      "label": "服装制版"
    },
    {
      "name": "PDF",
      "from": "CLO",
      "to": "纸样打印",
      "use": "用「文件 → 导出 → Adobe (PDF)」输出平面纸样，方便核版或等比打印。",
      "care": "导出设为 1∶1，打印选实际大小。先量一条已知 10 cm 的线，再打印全套。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115004273427-2D-Pattern-AI-PDF-Import-Export",
      "label": "打印纸样"
    },
    {
      "name": "OBJ",
      "from": "CLO",
      "to": "Blender",
      "use": "拍一张静态造型图。OBJ 记录形状和 UV，MTL 说明材质该用哪些图片。",
      "care": "把 OBJ、MTL 和贴图放在一起。单个 OBJ 只记录一个姿态，不含骨骼。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000494107-3D-File-OBJ-Import-Export",
      "label": "静态造型"
    },
    {
      "name": "FBX",
      "from": "Blender",
      "to": "CLO",
      "use": "把带骨骼的模特走路动作送入 CLO。导入为 Avatar，勾选 Animation。",
      "care": "先试几帧确认比例和动作。带骨骼的人台和逐帧变化的布面需要分开检查。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000526908-3D-File-FBX-Import-Export",
      "label": "骨骼动作"
    },
    {
      "name": "ABC",
      "from": "CLO",
      "to": "Blender",
      "use": "用 Alembic 记录走秀时每一帧的衣摆形状，方便换场景、换灯光。",
      "care": "两边对齐帧率与起始帧，另带材质贴图。要改走动时的垂坠，回 CLO 重做模拟。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000499067-Alembic-Import-Export",
      "label": "布料动画"
    },
    {
      "name": "GLB / glTF",
      "from": "CLO 或 Blender",
      "to": "网页查看器",
      "use": "在作品集里让观众旋转看衣服。选 GLB，通常可把网格和贴图打成一个文件。",
      "care": "分离式 glTF 还要带上 .bin 和图片。用目标查看器测试透明薄纱与反光。",
      "src": "https://docs.blender.org/manual/en/5.2/addons/scene_gltf2.html",
      "label": "网页展示"
    },
    {
      "name": "STL",
      "from": "Blender",
      "to": "3D 打印",
      "use": "将自己建的纽扣或金属搭扣送入切片软件，试打一件实物。",
      "care": "先查破洞、厚度和尺寸。需要凸起的字就建出几何形状，法线贴图不会印成立体。",
      "src": "https://docs.blender.org/manual/zh-hans/latest/files/import_export/stl.html",
      "label": "立体打印"
    },
    {
      "name": "PNG",
      "from": "CLO",
      "to": "Blender",
      "use": "从 UV 编辑器烘焙图片，把颜色、粗糙度或法线分别存成贴图。",
      "care": "烘焙会把表面信息写成像素。UV Snapshot 只导出布局线稿，不能代替烘焙。",
      "src": "https://support.clo3d.com/hc/en-us/articles/360053418574-UV-Editor",
      "label": "导出贴图"
    }
  ],
  "steps": [
    {
      "title": "留一份能改版的原件",
      "text": "在 CLO 模拟到衣服静止，另存 .zprj。记一处能复测的尺寸，例如一颗直径 2 cm 的纽扣。稍后用它检查比例。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000470688-CLO-File-Formats"
    },
    {
      "title": "先看印花落在哪一片",
      "text": "在 UV Editor 把前后片排进 0–1 方格，留出间距。若只有前胸有图，前后片的 UV 就别重叠。用 Bake Textures 导出颜色图，打开确认印花位置。",
      "src": "https://support.clo3d.com/hc/en-us/articles/360053418574-UV-Editor"
    },
    {
      "title": "把模型和图片一起带走",
      "text": "在「文件 → 导出 → OBJ」选版片，按需选 Graphics。Single Object 管物体数，Weld 让缝边共用顶点。选 Thin 可稍后加厚。核对合并后的 UV 与贴图一致，选 Save with Texture Files (ZIP)。",
      "src": "https://support.clo3d.com/hc/en-us/articles/115000494107-3D-File-OBJ-Import-Export"
    },
    {
      "title": "检查衣服站得直不直",
      "text": "解压后，在 Blender 选「文件 → 导入 → Wavefront (.obj)」。Blender 的上方是 Z。若文件以 Y 向上、−Z 向前，导入时就填这两项。若 2 cm 的纽扣变成 2 m，重导时把缩放乘 0.01。 本课下载的布样另有轴向说明，按包内指引导入。",
      "src": "https://docs.blender.org/manual/zh-hans/5.2/files/import_export/obj.html"
    },
    {
      "title": "找回丢失的图案",
      "text": "切到材质预览。亮粉色通常表示图片找不到，用「文件 → 外部数据 → 查找缺失文件」指向贴图目录。纯白先查 MTL 和基础色连线。图案跑到背后再查 UV。",
      "src": "https://docs.blender.org/manual/zh-hans/4.3/interface/window_system/topbar.html"
    }
  ],
  "refs": [
    {
      "title": "CLO · 项目、服装与面料",
      "url": "https://support.clo3d.com/hc/en-us/articles/115000470688-CLO-File-Formats"
    },
    {
      "title": "CLO · DXF 纸样与缝份",
      "url": "https://support.clo3d.com/hc/en-us/articles/115000493067-2D-Pattern-DXF-Import-Export"
    },
    {
      "title": "CLO · PDF 纸样输出",
      "url": "https://support.clo3d.com/hc/en-us/articles/115004273427-2D-Pattern-AI-PDF-Import-Export"
    },
    {
      "title": "CLO · 局部印花属性",
      "url": "https://support.clo3d.com/hc/en-us/articles/360049969394-Graphic-Properties"
    },
    {
      "title": "CLO · UV 排版与烘焙",
      "url": "https://support.clo3d.com/hc/en-us/articles/360053418574-UV-Editor"
    },
    {
      "title": "CLO · OBJ 导出选项",
      "url": "https://support.clo3d.com/hc/en-us/articles/115000494107-3D-File-OBJ-Import-Export"
    },
    {
      "title": "CLO · FBX 人台与动画",
      "url": "https://support.clo3d.com/hc/en-us/articles/115000526908-3D-File-FBX-Import-Export"
    },
    {
      "title": "CLO · Alembic 动画缓存",
      "url": "https://support.clo3d.com/hc/en-us/articles/115000499067-Alembic-Import-Export"
    },
    {
      "title": "CLO · glTF 与 GLB",
      "url": "https://support.clo3d.com/hc/en-us/articles/360051525034-glTF-2-0-GLTF-GLB-File"
    },
    {
      "title": "Blender · 打包与查找缺失文件",
      "url": "https://docs.blender.org/manual/zh-hans/4.3/interface/window_system/topbar.html"
    },
    {
      "title": "Blender · OBJ 比例和轴向",
      "url": "https://docs.blender.org/manual/zh-hans/5.2/files/import_export/obj.html"
    },
    {
      "title": "Blender · Alembic 缓存",
      "url": "https://docs.blender.org/manual/zh-hans/latest/files/import_export/alembic.html"
    },
    {
      "title": "Blender · glTF 文件结构",
      "url": "https://docs.blender.org/manual/en/5.2/addons/scene_gltf2.html"
    },
    {
      "title": "Blender · STL 与打印尺寸",
      "url": "https://docs.blender.org/manual/zh-hans/latest/files/import_export/stl.html"
    },
    {
      "title": "Blender · 3D 打印网格检查",
      "url": "https://docs.blender.org/manual/en/3.6/addons/mesh/3d_print_toolbox.html"
    },
    {
      "title": "AWS · 什么是 API？",
      "url": "https://aws.amazon.com/cn/what-is/api/"
    },
    {
      "title": "Blender · 用 Python 读取和修改场景",
      "url": "https://docs.blender.org/api/current/info_quickstart.html"
    },
    {
      "title": "Meshy · 用 API 提交图生 3D 任务",
      "url": "https://docs.meshy.ai/en/api/image-to-3d"
    },
    {
      "title": "Tripo 中国站 · 模型、输入与接口地址",
      "url": "https://developers.tripo3d.com/zh/docs/generation-image-to-model/standard"
    },
    {
      "title": "Tripo 中国站 · 创建 API Key 与身份认证",
      "url": "https://developers.tripo3d.com/zh/docs/authentication"
    },
    {
      "title": "Tripo 中国站 · 从提交到取回结果",
      "url": "https://developers.tripo3d.com/zh/docs/quick-start"
    },
    {
      "title": "OpenAI · API Key 的安全使用",
      "url": "https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety"
    },
    {
      "title": "Tripo Studio · 通过账号授权连接 MCP",
      "url": "https://www.tripo3d.ai/help/mcp/getting-started-with-tripo-studio-mcp"
    },
    {
      "title": "Lovart · ChatGPT 插件和 MCP 服务",
      "url": "https://chatgpt.com/plugins/plugin_asdk_app_6ad1caa9f70c8191a877e4e776047d41?open_in_app="
    },
    {
      "title": "TapNow · 连接其他 AI 助手",
      "url": "https://docs.tapnow.ai/zh/docs/mcp/add-a-custom-connector"
    },
    {
      "title": "TapNow · 可用工具与 Tapies",
      "url": "https://docs.tapnow.ai/zh/docs/mcp/use-tapnow-in-other-agents"
    },
    {
      "title": "MCP · 模型上下文协议入门",
      "url": "https://modelcontextprotocol.io/docs/getting-started/intro"
    },
    {
      "title": "MCP · 客户端、服务端与工具调用",
      "url": "https://modelcontextprotocol.io/docs/learn/architecture"
    },
    {
      "title": "Tripo · 用 MCP 生成、编辑和导出模型",
      "url": "https://www.tripo3d.ai/help/mcp/how-to-use-tripo-studio-mcp"
    },
    {
      "title": "CLO · 在二维裁片上放印花",
      "url": "https://support.clo3d.com/hc/en-us/articles/115012226567-Graphic-2D-Pattern"
    },
    {
      "title": "Blender · 标记 UV 切缝",
      "url": "https://docs.blender.org/manual/en/latest/modeling/meshes/uv/unwrapping/seams.html"
    },
    {
      "title": "Blender · 编辑 UV 与整理 UV 岛",
      "url": "https://docs.blender.org/manual/en/latest/modeling/meshes/uv/editing.html"
    },
    {
      "title": "Blender · 面朝向与法线",
      "url": "https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/normals.html"
    },
    {
      "title": "Blender · 法线贴图节点",
      "url": "https://docs.blender.org/manual/en/5.2/render/shader_nodes/displacement/normal_map.html"
    },
    {
      "title": "Blender · Principled BSDF 材质",
      "url": "https://docs.blender.org/manual/en/latest/render/shader_nodes/shader/principled.html"
    }
  ],
  "tools": [
    {
      "kind": "3D",
      "model": "Tripo H3.1",
      "platform": "Tripo Studio",
      "url": "https://studio.tripo3d.ai/",
      "example": "拍下同一枚搭扣的正面和侧面，保持大小与光线一致。用多视图生成立体搭扣。",
      "check": "转到背面，确认穿带孔真的贯通，扣针和边框没有粘在一起。",
      "source": "https://www.tripo3d.ai/product-doc/studio/model-generation/multi-view-to-3d"
    },
    {
      "kind": "3D",
      "model": "Meshy 7.5",
      "platform": "Meshy",
      "url": "https://www.meshy.ai/workspace",
      "example": "把一枚浮雕纽扣放在纯色背景上拍清楚。用 Image to 3D 生成后，先关掉贴图。",
      "check": "从侧面看浮雕有没有起伏，再到 Blender 里按实物直径校准大小。",
      "source": "https://docs.meshy.ai/en/webapp/image-to-3d"
    },
    {
      "kind": "3D",
      "model": "HY-3D 3.1",
      "platform": "腾讯混元 3D",
      "url": "https://3d.hunyuan.tencent.com/",
      "example": "画一张拉链头草图，标清外轮廓和镂空。生成模型后放到衣襟旁试比例。",
      "check": "草图看不到的厚度要自己核对。拉环与滑块之间要留出转动的空间。",
      "source": "https://cloud.tencent.com/announce/detail/2403"
    },
    {
      "kind": "图片",
      "model": "Midjourney V9",
      "platform": "Midjourney",
      "url": "https://www.midjourney.com/",
      "example": "在 Create 输入「靛蓝底、米白色小花、平面丝网印刷 --tile」，生成一块可重复排列的印花。",
      "check": "把同一张图排成三行三列，找接缝、断开的花茎和过于明显的重复线。",
      "source": "https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version"
    },
    {
      "kind": "图片",
      "model": "Nano Banana 3",
      "platform": "Google Gemini",
      "url": "https://gemini.google.com/app",
      "example": "上传白衬衫的渲染图，要求「只把纽扣换成有细微虹彩的贝母，保留衣服和光线」。",
      "check": "把修改前后的图叠起来，数一遍纽扣，检查领尖和门襟有没有移动。",
      "source": "https://blog.google/innovation-and-ai/products/gemini-app/nano-banana-3-gemini-app/"
    },
    {
      "kind": "图片",
      "model": "Seedream 5.5",
      "platform": "即梦 AI",
      "url": "https://jimeng.jianying.com/ai-tool/generate/?type=image",
      "example": "生成一朵透明背景的刺绣花，导出后在 CLO 里作为单独的胸前印花试位置。",
      "check": "分别垫上黑底和白底，放大花瓣边缘。确认背景真的透明，细线没有白边。",
      "source": "https://seed.bytedance.com/zh/blog/more-realistic-images-more-stable-editing-across-100-rounds-introducing-seedream-5-5?view_from=homepage_tab"
    },
    {
      "kind": "视频",
      "model": "Seedance 2.0",
      "platform": "即梦 AI",
      "url": "https://jimeng.jianying.com/ai-tool/generate/?type=video",
      "example": "用服装渲染图指定衣服，用自己拍的转身视频指定动作。要求镜头固定，模特转身一次。",
      "check": "在正面、侧面和背面各停一次，检查袖长与印花位置有没有突然改变。",
      "source": "https://seed.bytedance.com/zh/blog/official-launch-of-seedance-2-0"
    },
    {
      "kind": "视频",
      "model": "Kling 4.0",
      "platform": "可灵 AI",
      "url": "https://klingai.com/app/",
      "example": "用 Blender 导出的白模运镜视频作参考，让镜头沿衣领移向肩线，最后停在袖口。",
      "check": "对照白模视频核对镜头路线，观察接缝在移动时有没有断开或增生。",
      "source": "https://ir.kuaishou.com/zh-hans/news-releases/news-release-details/kelingaixinyidaimoxingklin1g-40zhengshishangxian/"
    },
    {
      "kind": "视频",
      "model": "Gemini Omni 1.1 Flash",
      "platform": "Google Gemini",
      "url": "https://gemini.google.com/app",
      "example": "上传静帧，要求「固定机位，一阵微风只吹动衬衫下摆，风停后布料慢慢落下」。",
      "check": "看下摆落下时是否变长。要判断真实面料的垂感，还得回到 CLO 或实物样衣。",
      "source": "https://gemini.google/overview/video-generation/"
    }
  ]
};
