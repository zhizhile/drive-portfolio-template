# 开车逛我的作品集

把作品集的链接发给朋友，邀请他们来你的小镇兜一圈。路边的大字是你的名字，开车撞上去，字母会散落一地。展区里摆着你的作品，赶时间的人点首页的「直接看项目」就能挑一件看。

**[上车试玩 ↗](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/)**　·　**[用这份模板做一个自己的 ↗](https://github.com/zhizhile/drive-portfolio-template/generate)**　·　[下载 ZIP](https://github.com/zhizhile/drive-portfolio-template/archive/refs/heads/main.zip)

[![网页实录，小红车撞开路边的立体字母，随后在跟车导览中打开项目地图](docs/media/drive-tour.webp)](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/)

点动图就能上车。「跟车导览」会带你依次看个人介绍、能力和项目地图。想自己找路，点右上角的「自由驾驶」。

## 到了展区，看什么？

试试打开 **分镜手帐**。原来的三条笔记写着「取杯、倒水、端杯」。两段短片并排播放，你能看到这三步怎样从零散的笔记变成拍摄顺序。再打开手帐，亲手调一次镜头顺序，看看编号怎么跟着变。[看火柴人讲解和前后对比 ↗](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/#project-storyboard) · [打开手帐试一试 ↗](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/examples/storyboard/index.html)

[![分镜手帐的一格漫画，火柴人问该先拍哪个镜头，右侧用动作、景别和时长拆开一张镜头卡](docs/media/storyboard-comic.png)](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/#project-storyboard)

模板里还有两件可以动手玩的作品。换成你自己的项目时，可以挑最能讲清楚它的展示方式。

| 打开一个作品 | 进去试什么 | 换成你的作品时 |
| --- | --- | --- |
| [行李清单 ↗](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/examples/packing/index.html) | 勾掉一件行李，再点「待打包」，看看还差什么 | 用一张真实界面配几格火柴人漫画，讲清楚一个功能 |
| [配色试验台 ↗](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/examples/palette/index.html) | 在同一张海报上交换底色和强调色 | 把两个设计摆在一起，让访客自己比较你的取舍 |

[![同一份作品集在电脑和手机上的实际首页](docs/media/desktop-mobile.png)](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/)

## 把路边的 Your Name 换成你

先点 **[使用模板](https://github.com/zhizhile/drive-portfolio-template/generate)**，在自己的 GitHub 账号下建一个仓库。个人介绍和项目都收在 [template.js](portfolio/sources/data/template.js)。第一次可以只改 `profile` 里的三行，给这座小镇换个主人。

```js
name: '小林',
profession: '独立插画师',
intro: '这是我画的三条街。点进每幅画，可以看到从铅笔稿到上色的过程。',
```

接下来挑一个示例项目改。先填 **想解决什么、你负责什么、做出了什么、对使用者有什么用**。再放一张封面，配上演示链接，你就有了第一件可以带人参观的作品。

<details>
<summary><b>我想换漫画、视频或联系方式，具体改哪里？</b></summary>

| 想换的内容 | 在 `template.js` 里找 |
| --- | --- |
| 能力、经历、教育背景 | `profile.skills`、`profile.experience`、`profile.education` |
| 联系方式、公开账号 | `profile.contact`、`profile.socials`，每项填 `label` 和 `url`，留空会自动隐藏 |
| 项目卡片 | `projects` 里每项的 `title`、`shortTitle`、`goal`、`role`、`output`、`value` |
| 封面、演示按钮 | `cover`、`liveUrl`、`liveLabel` |
| 火柴人的动作、对白、流程图和产品截图 | `story.scenes` |
| 两段视频同步对比 | 参照分镜手帐的 `story.videos` 填入两段视频及封面 |

新增作品时，复制一个完整的项目，给它一个唯一的英文 `id`。图片、视频、小演示可以放在 `portfolio/static/examples/你的文件夹/`。配置里的素材路径从首页起算，例如 `./examples/my-project/cover.png`。

</details>

**想让编程助手帮你改？** 复制下面这段，再把括号里的内容换成你的。

> 请把 https://github.com/zhizhile/drive-portfolio-template 复制到一个新目录，运行起来。首页名字用「你的名字」，职业是「你的职业」。先把第一件作品换成「你的项目」，封面用「图片路径」，演示按钮指向「作品链接」。保留小车导览和火柴人漫画。没有提供的经历和成果先留空。改好后给我本地预览地址。

## 在自己的电脑上运行

需要 Node.js 22.12 或更高版本。把仓库下载到电脑，在项目根目录运行下面两条命令。

```sh
npm run setup
npm run dev
```

浏览器打开 [本地预览](http://127.0.0.1:4278/)。准备发给别人时，运行 `npm run build`，将生成的 `dist/` 上传到静态网站托管服务。`npm run preview` 可以在本机检查发布版。

想把自己的版本拍成短视频？这里有一份可以照着拍的[竖屏镜头提纲](docs/竖屏拍摄提纲.md)。

3D 场景基于 Bruno Simon 的开源作品 [folio-2025](https://github.com/brunosimon/folio-2025)。使用或分发模板时请保留原作者署名与对应的授权文件。[素材与第三方授权](portfolio/THIRD_PARTY_NOTICES.md)
