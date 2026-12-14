# 奶蛙圣诞树

[打开圣诞树](https://2770713212.github.io/milk-frog-christmas/)

用 Three.js 做的交互式圣诞贺卡。旋转奶蛙找照片，点亮烟花，再用右上角的相机保存此时的画面。

## 换装和寻宝

- 点击「换装」可以整套穿戴圣诞夜、糖果屋、冰雪国、小森林或星河梦，也可以分开挑选头饰、树裙、挂件、灯串和手持物。随机按钮可自由混搭，重置只恢复初始装扮。
- 直接点树上的小挂件可在 13 种造型间轮换。再选一套挂件或套装会覆盖单件搭配，照片保持原样。
- 右上角的礼物图标提供五条线索。找到五个彩蛋会解锁极光冠，之后可以在头饰列表里重新戴上。换装和寻宝进度保存在本机浏览器的 localStorage 中。
- 请用右上角相机记录自己喜欢的搭配，网址不会携带照片或装扮进度。

## 怎么玩

- 左右拖动旋转，触屏可用双指缩放。双击空白处恢复初始视角。键盘聚焦场景后可用左右键转动、上下键缩放，按 Home 复位。
- 点头会歪头眨眼，点左手或右手会挥手，点肚皮会跳起来，快速点两次肚皮可以转圈。移动鼠标时，奶蛙会朝光标看。
- 点击右上角的音符播放《铃儿响叮当》。这段约 87 秒的器乐编曲包含前奏、两遍主歌与副歌、转调间奏和尾奏。再次点击可以暂停、续播。
- 打开「挂上照片」，批量选择或拖入图片，也能混选六张奶蛙趣味照。点缩略图的 × 移出待选，确认数量后点底部按钮一起挂上。支持 JPEG、PNG、WebP、AVIF 和 GIF 静态首帧，最多 12 张。点击相框或相册缩略图可以预览、定位或取下照片。
- 图片在本地缩小到长边不超过 1440 像素，转成 JPEG，保存在当前浏览器的 IndexedDB。网页不会上传照片。换浏览器、清理网站数据或结束无痕会话后，照片可能不可用。
- 网址只打开场景。分享自己的装饰效果，请发送相机导出的 PNG 贺卡。

## 本地开发

需要支持 WebGL 2 的浏览器和 Node.js 22.12+。在项目根目录执行 `npm ci`，然后执行 `npm run dev`。运行 `npm run build` 会更新 `docs/`，GitHub Pages 从 main 分支的该目录发布。

| 文件 | 用途 |
| --- | --- |
| src/model.js、src/feet.js | 脚掌、树裙、灯串与挂点 |
| src/character.js | 头部曲面、视线、眨眼和挥手动画 |
| src/shapes.js、src/trinkets.js | 共享几何体与装饰品模型 |
| src/wardrobe.js、src/wardrobe.css | 衣橱界面、模型缩略图与搭配存储 |
| src/village.js、src/secrets.js | 雪地小景、互动动画和寻宝进度 |
| src/main.js | 摄像机、鼠标和触控、动画及贺卡导出 |
| src/photos.js、src/album.css | 本地相册、批量预览、挂件与图片存储 |
| src/winter.js | 雪景、贺词、流星与烟花 |
| src/music.js、public/jingle-bells.mp3 | 音乐按需加载、暂停和循环 |
| tools/render_music.py | 生成立体声配乐的乐谱与合成程序。重新制作时，在项目根目录用装有 NumPy 的 Python 运行该脚本，需要 FFmpeg。播放和网页构建无需 Python。 |
| index.html、src/style.css | 页面和响应式布局 |

## 设计参考

[Balsam Hill 的圣诞树搭配](https://www.balsamhill.com/inspiration/themed-christmas-tree-decorations)提供了经典红金、森林和冰雪配色灵感。[阿尔萨斯圣诞集市](https://pro.visit.alsace/en/christmas/)的姜饼与寻宝活动启发了糖果屋和雪夜寻宝。网站中的装饰品均用 Three.js 建模。

## 素材

奶蛙造型结合圣诞树手绘图和黄色奶蛙三视图重新建模，非官方同人作品，原形象权利归其权利人所有。雪景与六张冬日趣味照用内置图像生成工具制作。配乐以《Jingle Bells》为旋律，用程序合成。字体 [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes) 采用 SIL OFL 1.1，见 [OFL.txt](public/OFL.txt)。Three.js 的 MIT 许可见 [three-LICENSE.txt](public/three-LICENSE.txt)。
