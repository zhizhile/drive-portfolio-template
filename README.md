# 小车作品集模板

访客可以开车探索 3D 场景，也可以直接打开作品地图，阅读项目漫画，进入交互演示。[打开试玩](https://drive-portfolio-template.gloriousbluebird2.chatgpt.site/)

## 换成你的内容

打开 [template.js](portfolio/sources/data/template.js)。`profile` 管个人介绍，`projects` 管作品。

| 想换的内容 | 改哪里 |
| --- | --- |
| Your Name、你的职业、首页简介 | `profile.name`、`profession`、`intro` |
| 能力、经历、学历 | `profile.skills`、`experience`、`education` |
| 联系方式和账号 | `profile.contact`、`socials`。每条填 `label` 和 `url`，留空时隐藏 |
| 项目卡片 | 项目的 `title`、`category`、`goal`、`role`、`output`、`value` |
| 封面和演示按钮 | `cover`、`liveUrl`、`liveLabel`。可以用站内路径或完整网页地址 |
| 火柴人漫画与流程图 | 项目的 `story.scenes`。调整每格人物、动作、对白、配图和步骤 |
| 视频对比 | 参照分镜手帐的 `story.videos`，换成自己的两段视频和封面 |

想新增作品，复制 `projects` 里的一项，给它一个唯一的英文 `id`。图片、视频和小演示可以放在 `portfolio/static/examples/你的文件夹/`。配置中写相对于首页的路径，例如 `./examples/my-project/cover.png`。默认的三个小工具和两段短片是供试玩的示例。

## 在电脑上运行

安装 Node.js 22.12 或更高版本后，在项目根目录执行：

```sh
npm run setup
npm run dev
```

打开 `http://127.0.0.1:4278/` 即可边改边看。要做发布版，执行 `npm run build`，把生成的 `dist/` 交给静态网站托管服务。`npm run preview` 可以在本机预览发布版。

## 用短视频介绍模板

可从 [竖屏拍摄提纲](docs/竖屏拍摄提纲.md) 直接选镜头。3D 世界来自 Bruno Simon 的开源作品，相关授权随项目保留。详见 [素材与第三方授权](portfolio/THIRD_PARTY_NOTICES.md)。
