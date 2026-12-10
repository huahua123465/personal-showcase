import type { WorkItem } from '@/types/portfolio';

interface ModelProject {
  id: number;
  slug: string;
  title: string;
  summary: string;
  whatItDoes: string;
  implementationNotes: string;
  aspectRatio: string;
  views: [string, string][];
}

function modelWork({ views, aspectRatio, ...project }: ModelProject): WorkItem {
  const screenshots = views.map(([title, caption], index) => {
    const file = index === 0 ? 'cover' : String(index).padStart(2, '0');
    return {
      id: `${project.slug}-${file}`, title, caption, aspectRatio, sceneKey: file,
      imageUrl: `${import.meta.env.BASE_URL}images/works/${project.slug}/${file}.webp`,
    };
  });
  return {
    ...project, categories: ['3d-modeling'], archetype: 'model-gallery', featuredOrder: null,
    coverMatGradient: '#eceae5', coverCropPosition: 'center', coverSceneKey: 'cover',
    coverImageUrl: screenshots[0].imageUrl, screenshots, techStack: ['SketchUp'], entries: [],
  };
}

export const MODEL_WORKS = [
  modelWork({
    id: 193, slug: 'glass-table', title: '放射纹玻璃桌｜材质建模',
    summary: '两种玻璃材质沿椭圆桌面向外展开，近看每块白色捶打纹都比灰面高出半毫米。',
    whatItDoes: '沿 DWG 的放射线建立桌面分块，保留椭圆外圈和细边线。整体视图看纹样分布，斜近景看玻璃侧壁如何在转角衔接。',
    implementationNotes: '按反馈调整灰色哑光面和白色捶打纹的位置，将 73 块白面做成 0.5 毫米的实体凸起，再用低机位检查交界处。',
    aspectRatio: '16 / 10',
    views: [
      ['整桌斜俯视', '从上方看完整的放射状分块。'], ['桌边斜近景', '同时观察桌边厚度和两种材质。'],
      ['低角度台阶', '交界处的窄亮边显出半毫米高差。'], ['分块转角', '凸起的侧壁沿着白色玻璃转折。'],
    ],
  }),
  modelWork({
    id: 192, slug: 'community-station', title: '共享驿站｜窗带与屋顶改造',
    summary: '三处窗带加上木格栅，屋顶布置廊架、长凳与种植池。',
    whatItDoes: '在原有建筑模型上调整窗边和屋顶。暖棕色竖格栅围在茶灰玻璃外侧，上下两层在立面上对齐。',
    implementationNotes: '根据圈注确定三处窗带的改造范围。长翼上设置条形采光顶，在主屋面安排廊架和休息区，并给前凸体量加入低矮绿化。',
    aspectRatio: '2200 / 1180',
    views: [
      ['整体鸟瞰', '改造后的立面与屋顶。'], ['三处窗带', '观察格栅、内退玻璃与米白收边。'],
      ['屋顶俯视', '沿长翼查看采光顶、廊架和种植池的布局。'],
    ],
  }),
  modelWork({
    id: 191, slug: 'stone-tea-garden', title: '石庭茶语｜枯山水庭院',
    summary: '从鸟瞰移到茶席视角，看景石、苔岛与环形砂纹如何组成庭院主景。',
    whatItDoes: '这组图来自庭院调整后的模型。砂面留出空白，三组景石错落分布，从茶席上可以看到它们不同的前后关系。',
    implementationNotes: '在既有庭院模型上将景石移入砂庭，调整苔岛和砂纹，并据此制作彩色总平面、模型截图、渲染图和庭院漫游。',
    aspectRatio: '16 / 9',
    views: [
      ['鸟瞰全庭', '从上方看砂庭与茶席的位置。'], ['枯山水主景', '沿砂纹观察三组景石的疏密。'],
      ['苔岛置石', '从近处看景石和苔面边缘。'], ['从茶席望庭', '在人的视高下看庭院主景。'],
    ],
  }),
];
