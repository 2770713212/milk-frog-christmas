# 奶蛙圣诞树

[打开圣诞树](https://2770713212.github.io/milk-frog-christmas/)

用 Three.js 做的交互式圣诞贺卡。旋转奶蛙找照片，点亮烟花，再用右上角的相机保存此时的画面。

## 换装和寻宝

- 点击「换装」可以整套穿戴圣诞夜、糖果屋、冰雪国、小森林或星河梦，也可以分开挑选头饰、树裙、挂件、灯串和手持物。随机按钮可自由混搭，重置只恢复初始装扮。
- 直接点树上的小挂件可在 13 种造型间轮换。再选一套挂件或套装会覆盖单件搭配，照片保持原样。
- 右上角的礼物图标提供五条线索。找到五个彩蛋会解锁极光冠，之后可以在头饰列表里重新戴上。换装和寻宝进度保存在本机浏览器的 localStorage 中。
- 请用右上角相机记录自己喜欢的搭配，网址不会携带照片或装扮进度。

## 怎么玩

- 拖动旋转，滚轮或双指缩放。双击恢复初始视角。键盘聚焦场景后也可以使用方向键和 Home。
- 点击奶蛙让它跳起来。右上角的音符可以播放音乐盒版《铃儿响叮当》。
- 点击「挂上照片」选择图片，也可以将图片拖到网页上。支持 JPEG、PNG、WebP、AVIF 和 GIF 静态首帧，最多 12 张。点击相框或相册缩略图可以预览、定位或取下照片。
- 图片在本地缩小到长边不超过 1440 像素，转成 JPEG，保存在当前浏览器的 IndexedDB。网页不会上传照片。换浏览器、清理网站数据或结束无痕会话后，照片可能不可用。
- 网址只打开场景。分享自己的装饰效果，请发送相机导出的 PNG 贺卡。

## 本地开发

需要支持 WebGL 2 的浏览器和 Node.js 22.12+。在项目根目录执行 `npm ci`，然后执行 `npm run dev`。运行 `npm run build` 会更新 `docs/`，GitHub Pages 从 main 分支的该目录发布。

| 文件 | 用途 |
| --- | --- |
| src/model.js、src/feet.js | 奶蛙、脚掌、树裙、灯串与挂点 |
| src/shapes.js、src/trinkets.js | 共享几何体与装饰品模型 |
| src/wardrobe.js、src/wardrobe.css | 衣橱界面、模型缩略图与搭配存储 |
| src/village.js、src/secrets.js | 雪地小景、互动动画和寻宝进度 |
| src/main.js | 摄像机、鼠标和触控、动画及贺卡导出 |
| src/photos.js | 本地相册、挂件、图片缩放与存储 |
| src/winter.js | 雪景、贺词、流星与烟花 |
| src/music.js | Web Audio 合成音乐 |
| index.html、src/style.css | 页面和响应式布局 |

## 设计参考

[Balsam Hill 的圣诞树搭配](https://www.balsamhill.com/inspiration/themed-christmas-tree-decorations)提供了经典红金、森林和冰雪配色灵感。[阿尔萨斯圣诞集市](https://pro.visit.alsace/en/christmas/)的姜饼与寻宝活动启发了糖果屋和雪夜寻宝。网站中的装饰品均用 Three.js 建模。

## 素材

奶蛙造型结合圣诞树手绘图和黄色奶蛙三视图重新建模，非官方同人作品，原形象权利归其权利人所有。雪景用内置图像生成工具制作。字体 [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes) 采用 SIL OFL 1.1，见 [OFL.txt](public/OFL.txt)。Three.js 的 MIT 许可见 [three-LICENSE.txt](public/three-LICENSE.txt)。
