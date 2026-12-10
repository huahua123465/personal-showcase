import type { WorkItem } from '@/types/portfolio';

type DesignProject = Pick<WorkItem, 'id' | 'slug' | 'title' | 'summary' | 'whatItDoes' | 'implementationNotes' | 'featuredOrder'> & {
  gallery: [string, string][];
};

function designWork({ gallery, ...project }: DesignProject): WorkItem {
  const directory = `${import.meta.env.BASE_URL}images/works/${project.slug}/`;
  const screenshots = gallery.map(([title, caption], index) => {
    const file = index === 0 ? 'cover' : String(index).padStart(2, '0');
    return {
      id: `${project.slug}-${file}`, title, caption,
      imageUrl: `${directory}${file}.jpg`, sceneKey: file, aspectRatio: '3 / 4',
    };
  });
  return {
    ...project, categories: ['ui-design'], archetype: 'mobile-portrait', techStack: ['Figma'],
    coverMatGradient: '#f2efe9', coverCropPosition: 'center', coverSceneKey: 'cover',
    coverImageUrl: screenshots[0].imageUrl, screenshots, entries: [],
  };
}

export const DESIGN_WORKS = [
  designWork({
    id: 204, slug: 'ranqing', title: '染青｜蓝染手作', featuredOrder: 1,
    summary: '挑一块蓝印花布，跟着图解完成扎染，再选一个工坊体验时段。',
    whatItDoes: '《染青》从一块蓝印花布开始。在纹样簿里，可以放大看织纹，也可以对照同一纹样染成不同颜色后的效果。选好布样，再跟着图解完成扎结、入染和展开。最后从工坊预约页选择场次，拿到一张预约凭笺。',
    implementationNotes: '我确定了蓝白染坊的视觉方向，逐轮细化纹样观察、三步跟练和预约流程。定稿为 Figma 交互原型，共 30 张画板，包含操作状态。预约使用示例场次。',
    gallery: [
      ['染青', '纹样、染坊与工坊预约。'], ['看布的三种方式', '观察纹样全貌，放大织纹，再对照配色。'],
      ['跟着三步染', '扎结、入染、展开，跟着图解看一块布怎样染成。'], ['挑一个时段', '切换上午与下午的工坊体验场次。'],
    ],
  }),
  designWork({
    id: 203, slug: 'yanting', title: '檐听｜江南声音漫游', featuredOrder: 2,
    summary: '沿着江南水巷走过屋檐、石桥与茶窗，把喜欢的声音收进自己的册子。',
    whatItDoes: '《檐听》用一张水巷地图串起三个声音站点。屋檐下是雨打青瓦，石桥边是桥下摇橹，茶窗旁是茶窗煮水。点进任意一站，可以翻看采听手记，再把这一站收藏到声音册里。',
    implementationNotes: '我围绕三站不同的场景调整了聆听页，让各站有自己的构图，同时保留一致的播放和收藏位置。作品包含 16 张主要界面与交互状态稿。Figma 原型可演示换站、播放和暂停状态、收藏回看，音频尚未接入。',
    gallery: [
      ['檐听', '沿着水巷探访三个声音站点。'], ['一张活地图', '在地图上选站，再进入对应的聆听页。'],
      ['桥下摇橹', '从桥上的视角看船桨划过水面。'], ['沿途手记', '翻开瓦当、木橹和茶器的采听笔记。'],
    ],
  }),
  designWork({
    id: 202, slug: 'yunxiu', title: '云岫馆藏｜掌中赏器', featuredOrder: 3,
    summary: '像翻画册一样逛陶瓷、书画、青铜和玉器，近看器形、釉色与纹样。',
    whatItDoes: '《云岫馆藏》把藏品分进陶瓷、书画、青铜和玉器四个馆。可以从首页挑一件感兴趣的藏品，进入详情看青瓷瓶的开片和圈足，也可以展开一幅山水长卷，或把喜欢的器物收入收藏。',
    implementationNotes: '我定下暖纸和工笔插画的视觉方向，迭代了首页分类入口、精选藏品陈列和器物详情。最终交付 Figma 原型，包含 15 个功能界面和 1 张启动封面。',
    gallery: [
      ['云岫馆藏', '一册掌中的器物画集。'], ['一器一釉', '从陶瓷馆走近青瓷瓶，细看釉面开片。'],
      ['案头读画', '在书画馆展卷，从墨兰到山水。'], ['三器细看', '比较玉璧、青瓷与铜镜的细部。'],
    ],
  }),
  designWork({
    id: 201, slug: 'chahou', title: '茶候｜江南茶事', featuredOrder: null,
    summary: '从茶山辨叶到茶席排器，把一席茶事做成可以边翻边试的游册。',
    whatItDoes: '《茶候》把认茶、制茶和入席做成一本可翻阅的游册。可以在地图上点选茶山，对照龙井与祁红的干茶和汤色，再把茶器摆上席，给这次体验留一张品茗笺。',
    implementationNotes: '我确定了茶文化方向，逐轮核对功能页，将最初的 8 页扩充为 16 个独立页面。Figma 原型可以演示山场点选、茶样对照、辨汤和茶席排器。',
    gallery: [
      ['茶候', '翻开江南茶事游册。'], ['一册识两茶', '对照西湖龙井与祁门红茶的茶样。'],
      ['游册寻山', '沿山场地图寻找茶乡站点。'], ['辨汤排器', '先辨汤色，再安排席上的茶器。'],
    ],
  }),
];
