// 从这里换名字、简介和项目。每个项目用唯一的英文 id 连接展板、导览和漫画。
// 示例图片和独立演示放在 portfolio/static/examples。路径从作品集首页算起。
// contact 与 socials 可填 { label: '显示名称', url: '完整链接' }；留空就隐藏。
export const profile = {
  name: 'Your Name',
  profession: '你的职业',
  intro: '这里收藏了你的项目，也记录了你把想法做出来的过程。',
  overview: '在这里介绍你自己。可以从最近做的一件事写起，说说你喜欢解决什么问题，以及你希望和谁一起工作。',
  skills: [
    { title: '你的技能一', detail: '举一个例子，说明你如何发现问题、理解使用者的需要。', projectId: 'packing' },
    { title: '你的技能二', detail: '挑一项具体的设计或制作决定，链接到能看到它的作品。', projectId: 'storyboard' },
    { title: '你的技能三', detail: '写下你怎样试用、比较和改进自己的作品。', projectId: 'palette' }
  ],
  experience: [
    { title: '你的团队 · 你的角色', period: '起止时间', detail: '写下你在这段经历中负责的事情。可以是一项工作、一次合作，也可以是一场独立创作。' }
  ],
  education: [
    { title: '你的学校或学习项目', period: '学习时间', detail: '写下你的专业、课程，或是影响了你创作方向的一段学习经历。' }
  ],
  contact: [],
  socials: []
}

// cover 用在展板与目录，scene.media 用在漫画中。新增作品时复制一个完整条目即可。
// 漫画支持人物对白 bubble、动作 pose、操作步骤 steps、流程图 diagram 和界面截图 media。
// videos 是可选的同步对比素材。移除 liveUrl 可以只保留静态案例。
export const projects = [
  {
    id: 'packing',
    title: '你的项目 01 · 行李清单',
    shortTitle: '行李清单',
    category: '交互设计示例',
    color: '#41856E',
    goal: '周末出发前，看看还有哪样东西没装进包里。',
    role: '示例分工：梳理出发场景，设计清单的勾选与筛选。',
    output: '行李清单与打包进度',
    value: '收好一件勾一件，临走前只看剩下的物品。',
    cover: './examples/packing/cover.png',
    liveUrl: './examples/packing/index.html',
    liveLabel: '试试行李清单',
    liveNote: '勾选一件行李，再点“待打包”，看看还缺什么。',
    story: {
      lead: '拉上行李箱前，怎么知道充电线到底装了没有？这张清单把“要带什么”和“已经带了什么”放在一起。',
      scenes: [
        { id: 'question', actor: '准备出发的人', pose: 'think', bubble: '衣服都装了，充电线呢？', title: '从关上行李箱的那一刻说起', caption: '纸条记下了要带的东西，箱子里究竟有什么，还得再翻一遍。', chart: { title: '这份示例清单里有什么', unit: '件', items: [{label:'随身',value:3},{label:'电子',value:1},{label:'衣物',value:1},{label:'洗漱',value:1}] }, diagram: { label: '出发前的三个动作', steps: [{title:'列清单',detail:'列出想带的物品'},{title:'收一件',detail:'装进箱子就打勾'},{title:'查遗漏',detail:'只看待打包项'}] } },
        { id: 'interface', actor: '清单设计者', pose: 'inspect', bubble: '勾一下，清单和计数一起变。', title: '让进度来自每一次勾选', caption: '顶部的进度随清单更新。点“待打包”可以临时藏起已收好的物品。', media: { src:'./examples/packing/cover.png', alt:'行李清单演示。顶部是打包进度，下方按件列出物品与打包状态。', label:'行李清单 · 演示界面' }, decision:'临出门时最关心还缺什么，所以把待打包筛选放在列表上方。' },
        { id:'try', actor:'准备出发的人', pose:'confirm', bubble:'水杯也装好了，可以走啦。', title:'亲手完成最后一件事', steps:['打开行李清单','切到待打包','装好一件，勾选一件'], caption:'清空待打包列表后，页面会给出收拾完成的提示。' }
      ],
      details:[{title:'换成你的项目',body:'用你观察到的一个具体场景替换第一格。第二格放上能说明你的判断的界面，最后一格留一个访客可以亲手试的动作。'}]
    }
  },
  {
    id:'storyboard',
    title:'你的项目 02 · 分镜手帐',
    shortTitle:'分镜手帐',
    category:'创作流程示例',
    color:'#B85C3C',
    goal:'把散落的镜头笔记，排成一段看得懂的动作。',
    role:'示例分工：设计分镜卡片、镜头顺序与前后对比。',
    output:'短片分镜、排序演示与对照片段',
    value:'拍摄前就能逐镜检查动作是否衔接。',
    cover:'./examples/storyboard/cover.png',
    liveUrl:'./examples/storyboard/index.html',
    liveLabel:'试排三个镜头',
    liveNote:'选中一个镜头，用“前移”或“后移”改变它的位置。',
    story:{
      lead:'一杯水怎么拍？取杯、倒水、端杯，三个镜头各自清楚，排成什么顺序却会改变观众看到的故事。',
      scenes:[
        {id:'plan', actor:'分镜作者', pose:'write', bubble:'我记了三个镜头，先拍哪一个？',title:'把便签拆成一张张镜头卡',caption:'每张卡片只放一个动作。镜头保留自己的景别和时长，方便之后调换位置。',diagram:{label:'一张分镜卡里放什么',steps:[{title:'动作',detail:'取杯子、倒水或端杯'},{title:'景别',detail:'决定观众能看到多少'},{title:'时长',detail:'给动作留出时间'}]}},
        {id:'order',actor:'分镜作者',pose:'compare',bubble:'把取杯子移到最前面试试。',title:'移动卡片，调整叙事顺序',caption:'在演示里选中一张卡片，再用按钮改变它的位置。镜头号会跟着新的顺序更新。',media:{src:'./examples/storyboard/cover.png',alt:'分镜手帐演示，三张可调换位置的镜头卡分别描绘了取杯、倒水和端杯。',label:'分镜手帐 · 三镜头试排'},decision:'让编号跟位置走，让画面跟卡片走，换顺序时就不用手写一遍镜头号。'},
        {id:'review',actor:'看样片的人',pose:'deliver',bubble:'这下看懂杯里的水从哪儿来了。',title:'把整理前后的结果放在一起',caption:'下面的两段示范动画使用相同的镜头主题，可以同步播放，也可以拖动进度逐段查看。',steps:['看原始笔记','看整理后的分镜','核对动作顺序']}
      ],
      videoAfter:'review',
      videos:[{id:'shot-order',title:'从散落的笔记到分镜表',tag:'模板示例',before:{src:'./examples/comparison/before.mp4',poster:'./examples/comparison/before.jpg',label:'散落的镜头笔记'},after:{src:'./examples/comparison/after.mp4',poster:'./examples/comparison/after.jpg',label:'按拍摄顺序排列的分镜'},keep:'取杯、倒水、端杯的镜头主题。',change:'把零散记录整理成能按顺序阅读的分镜。'}],
      details:[{title:'替换对比片段',body:'换上能说明同一处改动的两段视频，可以是制作前后、两个版本或两种方案。写清楚保留了什么、调整了哪里。'}]
    }
  },
  {
    id:'palette',
    title:'你的项目 03 · 配色试验台',
    shortTitle:'配色试验台',
    category:'视觉设计示例',
    color:'#6672B5',
    goal:'把同一组颜色放进一张海报，找出适合的气氛。',
    role:'示例分工：组织色彩角色，制作可切换的海报预览。',
    output:'三组配色与海报预览',
    value:'在实际版式里比较颜色，再抄走想用的色值。',
    cover:'./examples/palette/cover.png',
    liveUrl:'./examples/palette/index.html',
    liveLabel:'试试海报配色',
    liveNote:'切换一组配色，再交换底色与强调色，看看哪一种更合适。',
    story:{
      lead:'只看并排的色块，很难想象它们印在海报上的样子。这块试验台让三种颜色在同一张海报上各就各位。',
      scenes:[
        {id:'roles',actor:'海报设计者',pose:'think',bubble:'这抹橙色，做底还是做点缀？',title:'先给每个颜色一个用途',caption:'底色占的面积最大，文字色决定信息是否清楚，强调色负责把目光引向画面。',diagram:{label:'海报里的三种色彩角色',steps:[{title:'底色',detail:'决定画面的大面积色调'},{title:'文字色',detail:'承载标题与正文'},{title:'强调色',detail:'突出画面中的图形'}]}},
        {id:'preview',actor:'海报设计者',pose:'compare',bubble:'同一张海报，换组颜色看看。',title:'固定版式，只改变配色',media:{src:'./examples/palette/cover.png',alt:'试验台左侧显示落日、海湾与花园三种方案，右侧显示周末散步海报。',label:'配色试验台 · 海报预览'},decision:'每组颜色都用同一套图形和文字，比较时更容易看出色彩带来的差别。'},
        {id:'swap',actor:'海报设计者',pose:'confirm',bubble:'还是让暖色留在太阳上吧。',title:'交换两种颜色的角色',caption:'点“交换底色与强调色”可以比较色块占比带来的变化。角色旁边的色值也会同步更新。',steps:['选一组配色','交换颜色角色','记下需要的色值']}
      ],
      details:[{title:'用这一格讲设计选择',body:'可以放两款封面、两种排版或两个交互方案。说清楚比较时固定了哪些条件，访客就能理解你做决定的依据。'}]
    }
  }
]
