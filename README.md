# 纸上 GPT-2 · GPT-2 Inkbook

用十个互动实验理解 GPT-2。从打字机选词开始，亲手拆解解码器、观察注意力、调节 Top-k 采样。

双击 book/index.html 即可打开。也可以把 book 目录的内容直接发布到静态服务器。运行时无须构建工具、后端服务或 API 密钥。

## 阅读与交互

- 桌面端拖动书页空白处，整本书会随手势改变角度，松手后自动回正。用滚轮、方向键、底部导航或目录翻页。点工具栏左端的小书可重播开书动画。
- 拖动右页下方的红纸签，可以让模型停在墨线插图和立体模型之间的任意位置。点“平面”收起，再点插图展开。放大镜可以单独查看右页。
- 手机竖屏采用单页布局，拖动模型或点按零件可直接操作，左右滑动正文翻章。
- 拖动模型可从不同角度观察，双击或点方块图标恢复视角。键盘聚焦模型后，用方向键旋转，用 Home 复位。
- 点“演示”观看本章实验。主动操作时会退出演示。点暂停键可停止动画。系统偏好减少动态效果时，默认使用静止模式。
- 第一章上拉打字纸可以随机续写，点词键可指定下一个词，向右推回车杆可重写。第三章往外拖动解码器层，点一下就能放回。第八章点词键调节 k，下拉红色手柄抽词，观察哪一支量筒变色。
- 地址末尾的 `?chapter=3` 和 `?chapter=8` 分别直达解码器与 Top-k 实验，支持第 1 到 10 章。
- 自测进度和声音偏好保存在浏览器的 localStorage 中。浏览器限制本地存储时仍能阅读和操作模型。

## 技术与数据

右页使用 Three.js 场景、透视相机和射线拾取。WebGL 2 不可用时，软件渲染器读取相同的网格和三维变换，用深度缓冲绘制到 Canvas 2D。软件渲染的阴影、材质与帧率会有差异。封面与翻页使用 CSS 3D。每张纸分成十二条带，以不同角度绕书脊弯曲。正文保留为 HTML。

分词、向量和概率经过教学简化，未加载模型权重。Top-k 示例会按保留的概率重新归一化并随机抽取，其他示例也在本地执行。

## 修改源码

- book/lessons.js 包含文案和题库，book/book.js 控制书页、演示和实验状态，book/style.css 管理排版。book/desk.js 和 book/desk.css 控制书桌视角、翻页与纸签。
- studio/engine.js 管理相机、光照、交互和动画，ink.js 根据深度缓冲绘制墨线，writer.js 构建打字机，labs.js 构建其余九章，software.js 是软件渲染器。
- 修改 studio 源码后，在该目录执行 npm ci 和 npm run build，重新生成 book/models.js。压缩包已包含构建结果。

## 来源与许可

根据 Jay Alammar 的 [The Illustrated GPT-2](https://jalammar.github.io/illustrated-gpt2/) 改编，重写中文内容，新增立体模型、互动实验及自测。改编图文沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 许可。交互形式参考 Techartist 的 [Every Joule](https://iamtechartist.com/every-joule/) 与[第一课仓库](https://github.com/iamtechartist/every-joule-lesson1)。本项目独立实现模型、交互和动画，未引入参考站的打包文件或素材。

木纹背景由生成工具为本项目创建。字体采用 Noto Serif CJK SC 子集和 Special Elite。字体及 Three.js 的许可文本见 book/assets。
