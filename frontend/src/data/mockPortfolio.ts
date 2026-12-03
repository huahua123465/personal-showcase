import type { CategoryKey, CategoryOption, SiteProfile, WorkCategoryKey, WorkItem } from '@/types/portfolio';

export const PAGE_SIZE = 12;

export const SITE_PROFILE: SiteProfile = {
  siteName: '林野的软件作品集',
  monogram: '林',
  badgeText: '可运行软件展厅',
  tagline:
    '专注打造解决真实问题的小而美工具与客户端——打开一个链接，看清软件怎么跑、效果如何，以及怎么亲自试一试。',
  mobileTagline: 'Java · Python · 小程序 · 安卓 · 鸿蒙',
  contactLinks: [
    {
      label: 'GitHub 主页',
      value: 'github.com/huahua123465',
      url: 'https://github.com/huahua123465',
    },
    {
      label: '联系邮箱',
      value: 'hello@works.example.dev',
      url: 'mailto:hello@works.example.dev',
    },
  ],
};

export const CATEGORIES: CategoryOption[] = [
  { key: 'all', label: '全部' },
  { key: 'java', label: 'Java' },
  { key: 'python', label: 'Python' },
  { key: 'miniprogram', label: '小程序' },
  { key: 'android', label: '安卓' },
  { key: 'harmonyos', label: '鸿蒙' },
];

export const CATEGORY_LABEL_MAP: Record<CategoryKey, string> = {
  all: '全部',
  java: 'Java',
  python: 'Python',
  miniprogram: '小程序',
  android: '安卓',
  harmonyos: '鸿蒙',
};

export function isValidCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && value in CATEGORY_LABEL_MAP;
}

/**
 * 第一阶段原型示例作品数据（所有图片区域均标注为「示例素材」，上线前由后台真实数据替换）
 */
export const MOCK_WORKS: WorkItem[] = [
  {
    id: 106,
    slug: 'shiguang-album',
    title: '拾光相册管家',
    summary: '本地识别相似连拍与过期截屏，释放手机存储空间并支持局域网加密同步归档。',
    categories: ['android', 'harmonyos', 'java'],
    featuredOrder: 1,
    firstPublishedAt: '2026-11-18T10:00:00+08:00',
    updatedAt: '2026-11-24T15:30:00+08:00',
    archetype: 'mobile-portrait',
    coverMatGradient: 'linear-gradient(135deg, #EAF1FF 0%, #DBE7FF 52%, #E8ECFF 100%)',
    coverCropPosition: 'center center',
    coverSceneKey: 'album-home',
    whatItDoes:
      '面向照片堆积严重的安卓与鸿蒙手机，纯离线分析连拍清晰度与过期截屏，安全清理本地冗余空间，同时配套 Java 桌面端进行局域网一键加密备份。',
    howToTry:
      '点击下方公开安装包即可在 Android 11+ 或 HarmonyOS 4+ 手机直接安装体验；不方便装包时也可以先观看 90 秒实机操作演示视频。',
    implementationNotes:
      '移动端采用感知哈希与局部方差评估清晰度，全程不上传任何原图；桌面接收端使用轻量 Netty + 分片校验实现局域网断点续传。',
    techStack: ['Kotlin', 'ArkTS', 'Java 21', 'Netty', 'SQLite'],
    devReflections:
      '最早做过全自动删除，发现用户对误删非常敏感；后来改成「只标建议、默认保留清晰原图、删除前可双图对比」，使用安心感提升很多。',
    screenshots: [
      {
        id: 'sg-1',
        title: '智能扫描与存储环形总览（手机竖屏）',
        caption: '首屏直观看清可安全释放的 14.8 GB 冗余空间，按相似连拍、过期截屏与大视频自动分组。',
        aspectRatio: '16 / 10',
        sceneKey: 'album-home',
      },
      {
        id: 'sg-2',
        title: '相似连拍清晰度对比挑选',
        caption: '自动评估对焦锐度与闭眼情况，高亮推荐保留最佳原图，避免逐张放大对比。',
        aspectRatio: '16 / 10',
        sceneKey: 'album-compare',
      },
      {
        id: 'sg-3',
        title: 'Java 服务端局域网加密同步',
        caption: '同 Wi-Fi 下扫码配对电脑或 NAS，高速传回并自动按拍摄日期校验落盘。',
        aspectRatio: '16 / 10',
        sceneKey: 'album-sync',
      },
    ],
    entries: [
      {
        id: 'sg-dl',
        type: 'download',
        label: '下载安装包',
        isPrimary: true,
        attachment: {
          filename: 'shiguang-album-v2.3.1.apk',
          version: 'v2.3.1',
          platform: 'Android 11+ / HarmonyOS 4+',
          sizeText: '18.4 MB',
          isPublic: true,
        },
      },
      {
        id: 'sg-video',
        type: 'video',
        label: '观看演示',
        url: 'https://www.bilibili.com/',
      },
      {
        id: 'sg-src',
        type: 'source',
        label: '查看源码',
        url: 'https://github.com/huahua123465/personal-showcase',
      },
    ],
  },
  {
    id: 105,
    slug: 'yingji-archive',
    title: '影迹智能归档',
    summary: '读取照片 EXIF 与视频创建时间，一键将杂乱下载目录整理为按拍摄月份归档的清晰结构。',
    categories: ['python'],
    featuredOrder: 2,
    firstPublishedAt: '2026-11-05T09:00:00+08:00',
    updatedAt: '2026-11-12T18:20:00+08:00',
    archetype: 'before-after',
    coverMatGradient: 'linear-gradient(135deg, #FFF2E5 0%, #FFE4CA 100%)',
    coverCropPosition: 'center center',
    coverSceneKey: 'archive-diff',
    whatItDoes:
      '解决手机导图、微信缓存视频与相机 RAW 文件混在同一个文件夹难以检索的问题。先生成预览方案再落盘，出现重名文件时自动校验哈希避免误覆盖。',
    howToTry:
      '在下方直接切换查看整理前后目录结构；本地试用可查看源码运行 Python 脚本，或下载打包好的单文件桌面小工具。',
    implementationNotes:
      '优先读取 EXIF DateTimeOriginal，缺失时自动回退至文件名时间戳或 MP4 创建原子信息，并把每次变更写入 JSON 回滚日志。',
    techStack: ['Python 3.11', 'Pillow', 'Click', 'SQLite'],
    beforeAfterData: {
      beforeTitle: '整理前：杂乱下载目录',
      beforePath: '/Downloads/待整理照片',
      beforeLines: [
        'IMG_8492.JPG',
        'wx_camera_1730948.mp4',
        'DSC00912(1).RAW',
        'Screenshot_2025-09-11.png',
        '未命名副本.jpeg',
        '... 共 1,284 个混杂文件',
      ],
      afterTitle: '整理后：按拍摄月份自动归档',
      afterPath: '/Archive/按月归档',
      afterLines: [
        '2026 / 2026-10 京都行 / 20261014_IMG_8492.JPG (384 张)',
        '2026 / 2026-11 日常 / 20261102_wx_camera.mp4 (488 个)',
        '2025 / 2025-09 / 20250911_Screenshot.png (412 张)',
        '✓ 耗时 2.4 秒 · 零重名覆盖 · 已生成回滚清单',
      ],
      summaryNote: '按拍摄月份自动归档',
    },
    screenshots: [
      {
        id: 'yj-1',
        title: '整理前后目录实时对比',
        caption: '左边混杂目录与右边按年/月归类的清晰目录结构对照展示。',
        aspectRatio: '16 / 10',
        sceneKey: 'archive-diff',
      },
      {
        id: 'yj-2',
        title: 'EXIF 命名模板与冲突校验',
        caption: '支持按拍摄年份、月份、相机型号自定义目标路径，自动比对 MD5 跳过重复图。',
        aspectRatio: '16 / 10',
        sceneKey: 'archive-rules',
      },
      {
        id: 'yj-3',
        title: '批量归档报告与秒级撤销',
        caption: '每次归档均留存迁移明细，如果目录规则不满意可一键还原到整理前状态。',
        aspectRatio: '16 / 10',
        sceneKey: 'archive-report',
      },
    ],
    entries: [
      {
        id: 'yj-src',
        type: 'source',
        label: '查看源码',
        isPrimary: true,
        url: 'https://github.com/huahua123465/personal-showcase',
      },
      {
        id: 'yj-dl',
        type: 'download',
        label: '下载桌面版',
        attachment: {
          filename: 'yingji-archive-v1.2.0-mac-win.zip',
          version: 'v1.2.0',
          platform: 'macOS / Windows 绿色单文件',
          sizeText: '9.6 MB',
          isPublic: true,
        },
      },
      {
        id: 'yj-video',
        type: 'video',
        label: '观看演示',
        url: 'https://www.bilibili.com/',
      },
    ],
  },
  {
    id: 104,
    slug: 'yunxi-inspector',
    title: '云析接口调试台',
    summary: '轻量级单机接口压测与链路耗时分析面板，打开浏览器即可排查请求与 SQL 瓶颈。',
    categories: ['java'],
    featuredOrder: 3,
    firstPublishedAt: '2026-10-22T14:00:00+08:00',
    updatedAt: '2026-10-29T11:10:00+08:00',
    archetype: 'desktop-ui',
    coverMatGradient: 'linear-gradient(135deg, #E6FAF2 0%, #CDF4E4 100%)',
    coverCropPosition: 'center center',
    coverSceneKey: 'api-bench',
    whatItDoes:
      '为中小型单机 Java 服务提供轻巧的接口调试、JSON 响应格式化、SQLite/MySQL 查询耗时拆解与并发压测，免去部署重型监控套件的内存开销。',
    howToTry:
      '点击「在线体验」可直接进入预置接口沙盒，发送示例请求并实时查看各阶段毫秒级耗时瀑布图。',
    implementationNotes:
      '基于 Java 虚拟线程并发发起探测请求，前端通过单文件 SSE 接收延迟直方图，整体常驻内存控制在 60 MB 以内。',
    techStack: ['Java 21', 'Spring Boot 3', 'Vue 3', 'SSE'],
    screenshots: [
      {
        id: 'yx-1',
        title: '三栏桌面调试与耗时分解面板',
        caption: '左侧接口集合、中间高亮 JSON 响应、右侧 TLS/数据库/序列化耗时柱状拆解。',
        aspectRatio: '16 / 10',
        sceneKey: 'api-bench',
      },
      {
        id: 'yx-2',
        title: '单机并发压测趋势曲线',
        caption: '实时观测 QPS 吞吐、P95/P99 延迟与数据库锁等待波动情况。',
        aspectRatio: '16 / 10',
        sceneKey: 'api-load',
      },
      {
        id: 'yx-3',
        title: '慢请求与异常快照回放',
        caption: '自动保存出错时的请求头和入参，点击即可一键重新发送复现问题。',
        aspectRatio: '16 / 10',
        sceneKey: 'api-trace',
      },
    ],
    entries: [
      {
        id: 'yx-online',
        type: 'online',
        label: '在线体验',
        isPrimary: true,
        url: 'https://github.com/huahua123465/personal-showcase',
      },
      {
        id: 'yx-video',
        type: 'video',
        label: '观看演示',
        url: 'https://www.bilibili.com/',
      },
      {
        id: 'yx-src',
        type: 'source',
        label: '查看源码',
        url: 'https://github.com/huahua123465/personal-showcase',
      },
    ],
  },
  {
    id: 103,
    slug: 'qing-ledger',
    title: '轻记账与订阅提醒',
    summary: '免登录微信轻量记账工具，直观掌握月度固定订阅扣费与日常支出比例。',
    categories: ['miniprogram'],
    featuredOrder: null,
    firstPublishedAt: '2026-10-08T16:00:00+08:00',
    updatedAt: '2026-10-15T10:00:00+08:00',
    archetype: 'miniprogram',
    coverMatGradient: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
    coverCropPosition: 'center center',
    coverSceneKey: 'mini-home',
    whatItDoes:
      '无广告无多余社区的极简个人记账本，重点解决云服务器、域名和各类软件会员自动续费忘记取消的问题。',
    howToTry:
      '按下方步骤使用微信扫码或搜索体验（示例阶段使用演示小程序码占位），打开即可用内置演示账本试记一笔。',
    techStack: ['微信小程序', 'TypeScript', '本地持久化'],
    miniProgramSteps: [
      '使用微信扫描下方「轻记账体验码」，免注册直接进入主页',
      '点击底部「+ 记一笔」，体验日常开销录入或添加一条 VPS 续费订阅',
      '在「订阅日历」中查看未来 30 天内即将扣款的软件服务汇总',
    ],
    screenshots: [
      {
        id: 'qj-1',
        title: '月度支出总览与微信扫码入口',
        caption: '首屏卡片直观展示本月累计开支、同比节省及常用类目占比。',
        aspectRatio: '16 / 10',
        sceneKey: 'mini-home',
      },
      {
        id: 'qj-2',
        title: '固定订阅续费日历',
        caption: '自动按周期列出域名、VPS 与软件会员扣费日期并提前 3 天发出提醒。',
        aspectRatio: '16 / 10',
        sceneKey: 'mini-sub',
      },
      {
        id: 'qj-3',
        title: '月度账单 CSV 表格导出',
        caption: '支持一键生成结构化表格发送到文件传输助手，方便电脑端复盘核对。',
        aspectRatio: '16 / 10',
        sceneKey: 'mini-export',
      },
    ],
    entries: [
      {
        id: 'qj-online',
        type: 'online',
        label: '在线体验',
        isPrimary: true,
        qrLabel: '微信小程序体验码（示例占位）',
      },
      {
        id: 'qj-video',
        type: 'video',
        label: '观看演示',
        url: 'https://www.bilibili.com/',
      },
    ],
  },
  {
    id: 102,
    slug: 'xinghuan-cards',
    title: '星环桌面服务卡片',
    summary: 'HarmonyOS 原生桌面万能卡片集，把今日待办、倒计时与专注番茄钟留在第一屏。',
    categories: ['harmonyos'],
    featuredOrder: null,
    firstPublishedAt: '2026-09-19T12:00:00+08:00',
    updatedAt: '2026-09-25T19:00:00+08:00',
    archetype: 'harmony-widgets',
    coverMatGradient: 'linear-gradient(135deg, #EEF0FF 0%, #DDE2FF 100%)',
    coverCropPosition: 'center center',
    coverSceneKey: 'hm-widgets',
    whatItDoes:
      '利用鸿蒙桌面万能卡片免打开 App 即可交互的特性，把番茄专注倒计时、版本发布倒数日和当日待办直接留在手机与平板桌面。',
    howToTry:
      '当前项目处于实机演示阶段（仅配置视频外链入口示例），点击「观看演示」即可查看真机桌面卡片操作与跨端流转录像。',
    techStack: ['ArkTS', 'HarmonyOS FormKit', '分布式数据对象'],
    screenshots: [
      {
        id: 'xh-1',
        title: '2×4 专注卡与 2×2 倒计时卡片组合',
        caption: '不打开应用即可直接在桌面启动 25 分钟番茄钟与查看剩余发布天数。',
        aspectRatio: '16 / 10',
        sceneKey: 'hm-widgets',
      },
      {
        id: 'xh-2',
        title: '桌面玻璃拟态风格调节',
        caption: '支持根据壁纸明暗自动切换浅色磨砂或深色卡片背景。',
        aspectRatio: '16 / 10',
        sceneKey: 'hm-theme',
      },
      {
        id: 'xh-3',
        title: '手机与平板待办进度同步',
        caption: '在手机桌面勾选完成后，平板上的万能卡片自动同步刷新状态。',
        aspectRatio: '16 / 10',
        sceneKey: 'hm-sync',
      },
    ],
    // 演示策划书「只填视频链接就只出现视频入口」规范
    entries: [
      {
        id: 'xh-video',
        type: 'video',
        label: '观看演示',
        isPrimary: true,
        url: 'https://www.bilibili.com/',
      },
    ],
  },
  {
    id: 101,
    slug: 'log-sentinel',
    title: '日志巡检哨兵',
    summary: '专为 4GB 小内存单台 VPS 打造的常驻巡检脚本，核验备份可用性与证书过期提醒。',
    categories: ['java', 'python'],
    featuredOrder: null,
    firstPublishedAt: '2026-08-30T08:30:00+08:00',
    updatedAt: '2026-09-04T21:15:00+08:00',
    archetype: 'terminal',
    coverMatGradient: 'linear-gradient(135deg, #EDF1F7 0%, #DDE5EF 100%)',
    coverCropPosition: 'center center',
    coverSceneKey: 'ops-term',
    whatItDoes:
      '以极低内存代价守住单台生产 VPS：定时核验 Nginx、Django、SQLite 备份压缩包是否真的能恢复，并监控根分区剩余空间与 HTTPS 证书有效期。',
    howToTry:
      '前往源码仓库复制单脚本与配置模板，无需安装庞大监控组件，1 分钟即可在 Linux VPS 上完成首次全面体检。',
    techStack: ['Python 3', 'Java CLI', 'SQLite Backup API', 'Systemd'],
    screenshots: [
      {
        id: 'ls-1',
        title: '3.9 GB VPS 终端体检输出',
        caption: '实测自身仅占 42 MB 内存，一行命令列出所有关键服务与磁盘健康结论。',
        aspectRatio: '16 / 10',
        sceneKey: 'ops-term',
      },
      {
        id: 'ls-2',
        title: 'SQLite 异地备份恢复校验',
        caption: '每日自动在干净临时目录解包核验，确保关键时刻备份文件真实可恢复。',
        aspectRatio: '16 / 10',
        sceneKey: 'ops-bak',
      },
      {
        id: 'ls-3',
        title: '异常告警精简摘要推送',
        caption: '所有指标正常时不发送打扰消息，仅在证书临期或磁盘告警时推送摘要。',
        aspectRatio: '16 / 10',
        sceneKey: 'ops-alert',
      },
    ],
    entries: [
      {
        id: 'ls-src',
        type: 'source',
        label: '查看源码',
        isPrimary: true,
        url: 'https://github.com/huahua123465/personal-showcase',
      },
    ],
  },
];

/** 按首次发布时间倒序、同时间按 ID 倒序排序 */
export function sortWorksByPublishDesc(works: WorkItem[]): WorkItem[] {
  return [...works].sort((a, b) => {
    const timeDiff = new Date(b.firstPublishedAt).getTime() - new Date(a.firstPublishedAt).getTime();
    if (timeDiff !== 0) return timeDiff;
    return b.id - a.id;
  });
}

export function getFeaturedWorks(works: WorkItem[]): WorkItem[] {
  return works
    .filter((w) => w.featuredOrder !== null)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
    .slice(0, 3);
}

export function filterWorksByCategory(works: WorkItem[], category: CategoryKey): WorkItem[] {
  const sorted = sortWorksByPublishDesc(works);
  if (category === 'all') return sorted;
  return sorted.filter((w) => w.categories.includes(category as WorkCategoryKey));
}

export function findWorkBySlug(slug: string): WorkItem | undefined {
  return MOCK_WORKS.find((w) => w.slug === slug);
}
