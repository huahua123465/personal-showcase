<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    sceneKey: string;
    imageUrl?: string;
    alt?: string;
    cropPosition?: string;
    size?: 'card' | 'thumb' | 'modal';
    priority?: boolean;
    preserveRatio?: boolean;
    archiveDiffMode?: 'before' | 'after';
  }>(),
  {
    cropPosition: 'center center',
    size: 'card',
    priority: false,
    preserveRatio: false,
    archiveDiffMode: 'after',
  },
);

const isThumb = computed(() => props.size === 'thumb');
const isModal = computed(() => props.size === 'modal');

const sceneType = computed(() => {
  if (props.sceneKey.startsWith('album-')) return 'album';
  if (props.sceneKey.startsWith('archive-')) return 'archive';
  if (props.sceneKey.startsWith('api-')) return 'api';
  if (props.sceneKey.startsWith('mini-')) return 'mini';
  if (props.sceneKey.startsWith('hm-')) return 'harmony';
  return 'terminal';
});

const albumMeta = computed(() => {
  if (props.sceneKey === 'album-compare') {
    return {
      headerTitle: '连拍智能优选',
      pillText: '96分 清晰推荐',
      leftStatVal: '42 组',
      leftStatLbl: '连拍待筛选',
    };
  }
  if (props.sceneKey === 'album-sync') {
    return {
      headerTitle: '局域网加密同步',
      pillText: '48 MB/s 直传',
      leftStatVal: 'Java 服务端',
      leftStatLbl: '已配对主机',
    };
  }
  return {
    headerTitle: '拾光相册',
    pillText: '可释放 14.8 GB',
    leftStatVal: '14.8 GB',
    leftStatLbl: '可清理空间',
  };
});

const archiveShowAfter = computed(() => {
  if (props.sceneKey === 'archive-rules' || props.sceneKey === 'archive-report') return true;
  return props.archiveDiffMode === 'after';
});

const archiveHeaderTitle = computed(() => {
  if (props.sceneKey === 'archive-rules') return 'EXIF 归档模板';
  if (props.sceneKey === 'archive-report') return '归档结果 · 零冲突';
  return archiveShowAfter.value ? '整理后：按拍摄月归档' : '整理前：杂乱下载目录';
});

const apiBadge = computed(() => {
  if (props.sceneKey === 'api-load') return '1,420 QPS';
  if (props.sceneKey === 'api-trace') return 'Replay #48';
  return '200 OK · 18ms';
});

const miniMeta = computed(() => {
  if (props.sceneKey === 'mini-sub') {
    return { title: '下月固定续费', val: '¥ 468.00' };
  }
  if (props.sceneKey === 'mini-export') {
    return { title: '11 月报表导出', val: '142 条账单' };
  }
  return { title: '11 月累计支出', val: '¥ 2,840.50' };
});

const harmonyFocusVal = computed(() => {
  if (props.sceneKey === 'hm-theme') return '玻璃拟态';
  if (props.sceneKey === 'hm-sync') return '已同步';
  return '24:18';
});

const terminalCmd = computed(() => {
  if (props.sceneKey === 'ops-bak') return '$ sentinel verify-backup';
  if (props.sceneKey === 'ops-alert') return '$ sentinel test-webhook';
  return '$ sentinel check --all';
});
</script>

<template>
  <!-- 阶段 2 接入真实上传图片后直接展示真实截图 -->
  <img
    v-if="imageUrl"
    :src="isModal ? imageUrl : imageUrl + '?preview=1'"
    :alt="alt || '作品运行截图'"
    :loading="priority ? 'eager' : 'lazy'"
    decoding="async"
    class="w-full h-full block"
    :class="preserveRatio ? 'object-contain' : 'object-cover'"
    :style="{ objectPosition: cropPosition }"
  />

  <!-- 阶段 1 原型内置多层微界面演示素材（明确标为示例素材） -->
  <div v-else class="w-full h-full relative flex items-center justify-center p-3 select-none overflow-hidden">
    <span
      class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/80 backdrop-blur-sm text-xs font-medium text-slate-600 shadow-sm z-10"
    >
      示例素材
    </span>

    <!-- 1. 拾光相册管家（手机竖屏展示） -->
    <template v-if="sceneType === 'album'">
      <div v-if="!isThumb" class="hidden sm:flex flex-col gap-2 mr-3.5 w-28 shrink-0">
        <div class="rounded-2xl bg-white/85 backdrop-blur-md p-2.5 shadow-sm border border-white">
          <div class="text-xs text-slate-500">{{ albumMeta.leftStatLbl }}</div>
          <div class="text-sm font-bold text-slate-900 mt-0.5">{{ albumMeta.leftStatVal }}</div>
        </div>
        <div class="rounded-2xl bg-white/85 backdrop-blur-md p-2.5 shadow-sm border border-white space-y-1.5">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span class="text-xs font-medium text-slate-700">本地离线</span>
          </div>
          <div class="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div class="h-full w-3/4 rounded-full" style="background: var(--site-accent)"></div>
          </div>
        </div>
      </div>

      <div
        class="h-[92%] rounded-[24px] bg-slate-900 p-1.5 shadow-2xl flex flex-col shrink-0"
        :class="isModal ? 'w-48' : isThumb ? 'w-24' : 'w-36 sm:w-40'"
      >
        <div class="flex-1 rounded-[19px] bg-white overflow-hidden flex flex-col justify-between p-2.5">
          <div class="space-y-2">
            <div class="w-10 h-1.5 rounded-full bg-slate-200 mx-auto"></div>
            <div class="flex items-center justify-between gap-1">
              <span class="text-xs font-bold text-slate-900 truncate">{{ albumMeta.headerTitle }}</span>
              <span v-if="!isThumb" class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            </div>
            <div
              class="rounded-xl p-2 space-y-1.5"
              style="background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)"
            >
              <div class="text-xs font-bold truncate" style="color: var(--site-accent)">
                {{ albumMeta.pillText }}
              </div>
              <div class="grid grid-cols-3 gap-1">
                <div
                  class="aspect-square rounded-md"
                  style="background: linear-gradient(135deg, #fde68a, #fca5a5)"
                ></div>
                <div
                  class="aspect-square rounded-md"
                  style="background: linear-gradient(135deg, #93c5fd, #c4b5fd)"
                ></div>
                <div
                  class="aspect-square rounded-md"
                  style="background: linear-gradient(135deg, #6ee7b7, #3b82f6)"
                ></div>
              </div>
            </div>
            <div v-if="!isThumb" class="space-y-1">
              <div class="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 border border-slate-100">
                <span class="text-xs text-slate-700 font-medium">相似连拍</span>
                <span class="text-xs text-slate-400">1.9 GB</span>
              </div>
              <div class="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 border border-slate-100">
                <span class="text-xs text-slate-700 font-medium">过期截屏</span>
                <span class="text-xs text-slate-400">420 MB</span>
              </div>
            </div>
          </div>
          <div
            v-if="!isThumb"
            class="w-full py-1.5 rounded-lg text-center text-xs font-semibold text-white"
            style="background: var(--site-accent)"
          >
            一键整理
          </div>
        </div>
      </div>

      <div v-if="!isThumb" class="hidden sm:flex flex-col gap-2 ml-3.5 w-28 shrink-0">
        <div class="rounded-2xl bg-white/85 backdrop-blur-md p-2.5 shadow-sm border border-white space-y-1.5">
          <div class="text-xs text-slate-500">支持端</div>
          <div class="flex gap-1">
            <span class="px-1.5 py-0.5 rounded bg-indigo-50 text-xs font-semibold text-indigo-700">安卓</span>
            <span class="px-1.5 py-0.5 rounded bg-indigo-50 text-xs font-semibold text-indigo-700">鸿蒙</span>
          </div>
        </div>
        <div class="rounded-2xl bg-white/85 backdrop-blur-md p-2.5 shadow-sm border border-white">
          <div class="text-xs font-medium text-emerald-700">✓ 自动留高清原图</div>
        </div>
      </div>
    </template>

    <!-- 2. 影迹智能归档（目录前后对比） -->
    <template v-else-if="sceneType === 'archive'">
      <div
        class="w-full max-w-md h-[88%] rounded-2xl bg-white/95 backdrop-blur-md shadow-lg border border-white flex flex-col justify-between"
        :class="isThumb ? 'p-2' : 'p-3'"
      >
        <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
          <div class="flex items-center gap-1.5 min-w-0">
            <span
              class="w-2.5 h-2.5 rounded-full shrink-0"
              :class="archiveShowAfter ? 'bg-emerald-500' : 'bg-rose-400'"
            ></span>
            <span class="text-xs font-bold text-slate-800 truncate">{{ archiveHeaderTitle }}</span>
          </div>
          <span
            v-if="!isThumb && sceneKey === 'archive-diff'"
            class="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
            :class="archiveShowAfter ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'"
          >
            {{ archiveShowAfter ? '已归档' : '未整理' }}
          </span>
        </div>

        <div v-if="archiveShowAfter" class="space-y-1.5 font-mono text-xs flex-1 flex flex-col justify-center">
          <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-emerald-50/70 text-emerald-900">
            <span class="truncate font-semibold">2026 / 2026-10 京都行/</span>
            <span v-if="!isThumb" class="text-emerald-600 shrink-0">384 张</span>
          </div>
          <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-50/70 text-amber-900">
            <span class="truncate font-semibold">2026 / 2026-11 日常/</span>
            <span v-if="!isThumb" class="text-amber-700 shrink-0">488 张</span>
          </div>
          <div
            v-if="!isThumb"
            class="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-50 text-slate-600"
          >
            <span class="truncate">2025 / 2025-09/</span>
            <span class="text-slate-400 shrink-0">412 张</span>
          </div>
        </div>
        <div v-else class="space-y-1.5 font-mono text-xs flex-1 flex flex-col justify-center">
          <div class="px-2.5 py-1.5 rounded-lg bg-rose-50/70 text-rose-800 truncate">
            IMG_8492.JPG · wx_cam_173.mp4
          </div>
          <div class="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 truncate">
            DSC00912(1).RAW · 副本.jpeg
          </div>
          <div v-if="!isThumb" class="px-2.5 py-1 rounded-lg bg-slate-50 text-slate-400 truncate">
            ... 1,284 个无序混杂文件
          </div>
        </div>
      </div>
    </template>

    <!-- 3. 云析接口调试台（横向桌面界面） -->
    <template v-else-if="sceneType === 'api'">
      <div class="w-full h-[90%] rounded-2xl bg-white/95 shadow-lg border border-white overflow-hidden flex flex-col">
        <div class="px-3 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1 shrink-0">
            <span class="w-2 h-2 rounded-full bg-rose-400"></span>
            <span class="w-2 h-2 rounded-full bg-amber-400"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <div class="flex-1 mx-2 px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-xs text-slate-600 truncate">
            <span class="text-emerald-600 font-bold">GET</span> /api/works
          </div>
          <span
            v-if="!isThumb"
            class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold shrink-0"
          >
            {{ apiBadge }}
          </span>
        </div>
        <div class="flex-1 p-3 grid gap-2.5 items-center" :class="isThumb ? 'grid-cols-1' : 'grid-cols-12'">
          <div
            class="rounded-xl bg-slate-900 text-slate-100 p-2.5 font-mono text-xs space-y-0.5 h-full flex flex-col justify-center"
            :class="isThumb ? '' : 'col-span-7'"
          >
            <div class="text-emerald-400">"status": "ok",</div>
            <div class="text-sky-300">"p95_ms": 18.4,</div>
            <div v-if="!isThumb" class="text-slate-300">"items": 6</div>
          </div>
          <div v-if="!isThumb" class="col-span-5 h-full rounded-xl bg-emerald-50/70 p-2.5 flex flex-col justify-between">
            <span class="text-xs font-semibold text-emerald-900">耗时分布</span>
            <div class="flex items-end gap-1.5 h-12">
              <div class="flex-1 rounded-t bg-emerald-300 h-5"></div>
              <div class="flex-1 rounded-t bg-emerald-400 h-8"></div>
              <div class="flex-1 rounded-t bg-emerald-500 h-11"></div>
              <div class="flex-1 rounded-t bg-emerald-600 h-6"></div>
              <div class="flex-1 rounded-t bg-emerald-400 h-4"></div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- 4. 轻记账与订阅提醒（微信小程序） -->
    <template v-else-if="sceneType === 'mini'">
      <div
        class="h-[90%] rounded-2xl bg-white shadow-lg border border-white p-2.5 flex flex-col justify-between"
        :class="isThumb ? 'w-32' : 'w-44'"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-900">轻记账</span>
          <span class="px-1.5 py-0.5 rounded-full bg-slate-100 text-xs text-slate-500">•••</span>
        </div>
        <div
          class="rounded-xl p-2.5 text-white space-y-0.5"
          style="background: linear-gradient(135deg, #10b981 0%, #059669 100%)"
        >
          <div class="text-xs text-emerald-100 truncate">{{ miniMeta.title }}</div>
          <div class="text-base font-bold truncate">{{ miniMeta.val }}</div>
        </div>
        <div v-if="!isThumb" class="space-y-1">
          <div class="flex justify-between text-xs px-1.5 py-1 rounded bg-slate-50">
            <span class="text-slate-600">餐饮日常</span>
            <span class="font-semibold text-slate-900">¥1,320</span>
          </div>
          <div class="flex justify-between text-xs px-1.5 py-1 rounded bg-slate-50">
            <span class="text-slate-600">服务器续费</span>
            <span class="font-semibold text-slate-900">¥468</span>
          </div>
        </div>
      </div>
      <div
        v-if="!isThumb"
        class="hidden sm:flex w-28 h-[72%] ml-3 rounded-2xl bg-white/90 backdrop-blur-md shadow-sm border border-white p-2.5 flex-col items-center justify-center gap-2 text-center"
      >
        <div class="w-12 h-12 rounded-full border-2 border-dashed border-emerald-500 bg-emerald-50 flex items-center justify-center">
          <div class="w-5 h-5 rounded-md bg-emerald-600"></div>
        </div>
        <span class="text-xs font-semibold text-slate-700">微信扫码即用</span>
      </div>
    </template>

    <!-- 5. 星环桌面服务卡片（鸿蒙万能卡片） -->
    <template v-else-if="sceneType === 'harmony'">
      <div class="w-full max-w-sm grid grid-cols-12 gap-2">
        <div
          class="col-span-7 rounded-2xl bg-white/95 shadow-md border border-white flex flex-col justify-between"
          :class="isThumb ? 'p-2' : 'p-3'"
        >
          <span class="text-xs font-semibold truncate" style="color: var(--site-accent)">HarmonyOS</span>
          <div
            class="font-bold font-mono text-slate-900 my-0.5 truncate"
            :class="isThumb ? 'text-sm' : 'text-xl'"
          >
            {{ harmonyFocusVal }}
          </div>
          <span v-if="!isThumb" class="text-xs text-slate-500 truncate">个人站原型打磨中</span>
        </div>
        <div
          class="col-span-5 rounded-2xl bg-slate-900 text-white shadow-md flex flex-col justify-between"
          :class="isThumb ? 'p-2' : 'p-3'"
        >
          <span class="text-xs text-slate-400 truncate">倒计时</span>
          <div class="font-bold my-0.5 whitespace-nowrap" :class="isThumb ? 'text-sm' : 'text-xl'">3 天</div>
          <span v-if="!isThumb" class="text-xs text-indigo-300">VPS 部署</span>
        </div>
        <div
          v-if="!isThumb"
          class="col-span-12 rounded-2xl bg-white/90 backdrop-blur-md shadow-sm border border-white px-3 py-2 flex items-center justify-between"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background: var(--site-accent)"></span>
            <span class="text-xs font-medium text-slate-800 truncate">跨端流转：待办已同步</span>
          </div>
          <span class="text-xs text-slate-400 shrink-0">2/3</span>
        </div>
      </div>
    </template>

    <!-- 6. 日志巡检哨兵（服务端终端输出） -->
    <template v-else>
      <div
        class="w-full h-[90%] rounded-2xl bg-[#0F172A] text-slate-100 shadow-xl border border-slate-700/60 p-3 flex flex-col justify-between font-mono text-xs"
      >
        <div class="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-rose-400"></span>
            <span class="w-2 h-2 rounded-full bg-amber-400"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <span class="text-slate-400 text-xs">3.9GB VPS</span>
        </div>
        <div class="space-y-1 py-1">
          <div class="text-sky-400 truncate">{{ terminalCmd }}</div>
          <div class="text-emerald-400 truncate">[OK] nginx-proxy 18 MB</div>
          <template v-if="!isThumb">
            <div class="text-emerald-400 truncate">[OK] sqlite-backup verified</div>
            <div class="text-amber-300 truncate">[OK] free-disk 68.2 GB</div>
          </template>
        </div>
        <div v-if="!isThumb" class="text-slate-400 border-t border-slate-800 pt-1.5 truncate">
          Overhead: 42 MB · 4/4 healthy
        </div>
      </div>
    </template>
  </div>
</template>
