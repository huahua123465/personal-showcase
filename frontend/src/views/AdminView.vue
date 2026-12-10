<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { refreshPortfolio } from '@/data/portfolio';
import type { WorkItem, WorkScreenshot } from '@/types/portfolio';

const authState = ref<'loading' | 'setup' | 'login' | 'ready'>('loading');
const password = ref('');
const confirmPassword = ref('');
const setupKey = ref('');
const needsKey = ref(false);
const works = ref<WorkItem[]>([]);
const current = ref<WorkItem>();
const selectedCover = ref('');
const original = ref('');
const message = ref('');
const failed = ref(false);
const busy = ref(false);
const dragIndex = ref<number>();
const uploadInput = ref<HTMLInputElement>();
const batchGroup = ref('上传图片');
const snapshot = computed(() => JSON.stringify([current.value, selectedCover.value]));
const dirty = computed(() => !!current.value && original.value !== snapshot.value);

function report(text: string, error = false) { message.value = text; failed.value = error; }

async function api(path: string, body?: BodyInit) {
  const response = await fetch('/api/admin/' + path, body === undefined ? {} : {
    method: 'POST', headers: { 'X-Portfolio-Editor': '1' }, body,
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && authState.value === 'ready') authState.value = 'login';
    throw new Error(result.error || '操作失败');
  }
  return result;
}
function edit(work: WorkItem) {
  current.value = JSON.parse(JSON.stringify(work));
  selectedCover.value = work.screenshots.find(s => s.imageUrl === work.coverImageUrl)?.id || '';
  original.value = snapshot.value;
  batchGroup.value = work.categories.includes('ui-design') ? '发布图' : '模型图';
  report('');
}
function canLeave() {
  return !busy.value && (!dirty.value || window.confirm('放弃尚未保存的修改？'));
}
function select(work: WorkItem) { if (canLeave()) edit(work); }
function newWork() {
  if (!canLeave()) return;
  edit({ id: 0, slug: 'work-' + crypto.randomUUID(), title: '', summary: '', categories: ['ui-design'],
    revision: 0, published: false, featuredOrder: null, archetype: 'model-gallery', coverMatGradient: '#eff2f6',
    coverCropPosition: 'center', coverSceneKey: 'photo', whatItDoes: '', screenshots: [], entries: [] });
}
function beforeUnload(event: BeforeUnloadEvent) {
  if (dirty.value || busy.value) { event.preventDefault(); event.returnValue = ''; }
}
onBeforeRouteLeave(canLeave);
async function loadWorks() {
  works.value = await api('works');
  if (!current.value && works.value[0]) edit(works.value[0]);
}
async function checkSession() {
  const state = await api('session');
  authState.value = state.authenticated ? 'ready' : state.setup ? 'setup' : 'login';
  needsKey.value = state.needsKey;
  if (state.authenticated) await loadWorks();
}
async function signIn() {
  const setup = authState.value === 'setup';
  if (setup && password.value !== confirmPassword.value) return report('两次输入的密码不一致', true);
  busy.value = true;
  report('');
  try {
    await api(setup ? 'setup' : 'login', JSON.stringify({ password: password.value, key: setupKey.value }));
    password.value = confirmPassword.value = setupKey.value = '';
    authState.value = 'ready';
    await loadWorks();
  } catch (err) { report(String(err), true); }
  finally { busy.value = false; }
}
async function signOut() {
  if (!canLeave()) return;
  busy.value = true;
  try {
    await api('logout', '{}');
    current.value = undefined;
    works.value = [];
    authState.value = 'login';
    report('');
  } catch (err) { report(String(err), true); }
  finally { busy.value = false; }
}
onMounted(async () => {
  document.title = '作品管理';
  window.addEventListener('beforeunload', beforeUnload);
  try { await checkSession(); } catch (err) { report(String(err), true); }
});
onUnmounted(() => window.removeEventListener('beforeunload', beforeUnload));
function move(from: number, to: number) {
  const list = current.value?.screenshots;
  if (!list || from < 0 || to < 0 || to >= list.length || from >= list.length || from === to) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
}
function drop(to: number) {
  if (dragIndex.value !== undefined) move(dragIndex.value, to);
  dragIndex.value = undefined;
}
async function upload(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  const work = current.value;
  if (!files.length || !work) return;
  busy.value = true;
  let done = 0;
  try {
    for (const file of files) {
      report('正在处理 ' + (done + 1) + ' / ' + files.length + ' · ' + file.name);
      if (file.size > 20 * 1024 * 1024) throw new Error(file.name + ' 超过 20 MB');
      const shot: WorkScreenshot = await api('upload', file);
      shot.title = file.name.replace(/\.[^.]+$/, '');
      shot.group = batchGroup.value;
      work.screenshots.push(shot);
      if (!selectedCover.value) selectedCover.value = shot.id;
      done++;
    }
    report('已添加 ' + done + ' 张，保存后会出现在作品中。');
  } catch (e) { report('已添加 ' + done + ' 张。' + String(e), true); }
  finally { busy.value = false; input.value = ''; }
}
function remove(index: number) {
  const work = current.value;
  if (!work) return;
  const [removed] = work.screenshots.splice(index, 1);
  if (selectedCover.value === removed.id) selectedCover.value = work.screenshots[0]?.id || '';
}
async function save() {
  const work = current.value;
  if (!work || busy.value) return;
  busy.value = true;
  try {
    const saved: WorkItem = await api('works', JSON.stringify({ ...work, category: work.categories[0], coverId: selectedCover.value }));
    const index = works.value.findIndex(w => w.slug === saved.slug);
    if (index >= 0) works.value[index] = saved; else works.value.push(saved);
    edit(saved);
    await refreshPortfolio();
    report('作品已保存。');
  } catch (e) { report(String(e), true); }
  finally { busy.value = false; }
}
</script>

<template>
  <main class="admin max-w-[1180px] mx-auto px-4 py-6 sm:p-8">
    <header class="flex items-center justify-between mb-5">
      <h1 class="text-2xl font-bold">作品管理</h1>
      <div class="flex items-center gap-3"><button type="button" v-if="authState === 'ready'" :disabled="busy" @click="signOut">退出登录</button><a href="/" target="_blank" rel="noopener">查看首页 ↗</a></div>
    </header>
    <div v-if="authState !== 'ready'" class="bento-panel rounded-3xl p-6 sm:p-8 max-w-md mx-auto mt-12">
      <p v-if="authState === 'loading'">正在读取管理员状态…</p>
      <form v-else class="grid gap-4" @submit.prevent="signIn">
        <h2 class="text-xl font-bold">{{ authState === 'setup' ? '设置管理员密码' : '管理员登录' }}</h2>
        <p v-if="authState === 'setup'" class="text-sm text-slate-600">首次使用，请为站主账号设置至少 12 个字符的密码。</p>
        <input type="text" value="admin" autocomplete="username" readonly class="sr-only" aria-label="管理员账号" />
        <label v-if="authState === 'setup' && needsKey">服务器初始化密钥<input v-model="setupKey" type="password" required autocomplete="off" /></label>
        <label>管理员密码<input v-model="password" type="password" required maxlength="200"
          :minlength="authState === 'setup' ? 12 : 1" :autocomplete="authState === 'setup' ? 'new-password' : 'current-password'" /></label>
        <label v-if="authState === 'setup'">确认密码<input v-model="confirmPassword" required type="password" autocomplete="new-password" /></label>
        <button class="save" :disabled="busy" type="submit">{{ authState === 'setup' ? '设置密码并进入后台' : '登录' }}</button>
      </form>
      <p v-if="message" class="notice mt-3" :class="{error:failed}" role="status">{{ message }}</p>
    </div>
    <div v-else class="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] items-start">
      <aside class="bento-panel rounded-3xl p-4 space-y-2">
        <div class="flex items-center justify-between mb-3"><h2 class="font-bold">我的作品</h2>
          <button :disabled="busy" @click="newWork">＋ 新建</button></div>
        <button v-for="w in works" :key="w.slug" class="work-option" :aria-pressed="current?.slug === w.slug"
          :disabled="busy" @click="select(w)">
          <img v-if="w.coverImageUrl" :src="w.coverImageUrl" alt="" />
          <span><strong>{{ w.title }}</strong><small>{{ w.screenshots.length }} 张 · {{ w.published ? '展示中' : '草稿' }}</small></span>
        </button>
      </aside>
      <div class="min-w-0">
        <div v-if="message" class="notice" :class="{ error: failed }" role="status">{{ message }}</div>
        <form v-if="current" @submit.prevent="save">
          <div class="toolbar bento-panel">
            <div><strong>{{ current.title || '新建作品' }}</strong>
              <small>{{ dirty ? '有未保存的修改' : current.revision ? '已保存' : '新草稿' }}</small></div>
            <a v-if="works.find(w => w.slug === current?.slug)?.published" :href="'/works/' + current.slug" target="_blank" rel="noopener">查看详情 ↗</a>
            <button class="save" :disabled="busy" type="submit">保存作品</button>
          </div>
          <fieldset :disabled="busy" class="bento-panel rounded-3xl p-5 grid gap-4">
            <div class="grid gap-3 sm:grid-cols-[2fr_1fr]">
              <label>作品名称<input v-model="current.title" required maxlength="120" /></label>
              <label>分类<select v-model="current.categories[0]"><option value="ui-design">界面设计</option><option value="3d-modeling">三维建模</option></select></label>
            </div>
            <label>卡片简介<input v-model="current.summary" maxlength="1500" /></label>
            <label>作品介绍<textarea v-model="current.whatItDoes" rows="2" maxlength="6000" /></label>
            <label class="toggle"><input type="checkbox" v-model="current.published" /> 在作品站展示</label>
          </fieldset>
          <fieldset :disabled="busy" class="bento-panel rounded-3xl p-5 mt-4">
            <div class="flex flex-wrap justify-between gap-3 items-center">
              <h2 class="text-lg font-bold">作品图集 <small>{{ current.screenshots.length }} 张</small></h2>
              <div class="flex flex-wrap gap-2 items-center">
                <select v-model="batchGroup" aria-label="新上传图片的分组">
                  <option v-for="group in ['发布图','界面总览','App 单屏','模型图','上传图片']" :key="group">{{ group }}</option>
                </select>
                <input ref="uploadInput" class="hidden" type="file" multiple accept="image/png,image/jpeg,image/webp" @change="upload" />
                <button type="button" @click="uploadInput?.click()">＋ 上传图片</button>
              </div>
            </div>
            <p class="text-xs text-slate-500 mt-2 mb-4">支持多选 JPG、PNG、WebP，每张最多 20 MB。拖动图片或使用箭头调整展示顺序。</p>
            <div class="grid gap-3 grid-cols-2 md:grid-cols-3">
              <article v-for="(shot, index) in current.screenshots" :key="shot.id"
                class="shot" :class="{ cover: selectedCover === shot.id }"
                @dragover.prevent @drop.prevent="drop(index)">
                <div class="relative" draggable="true" @dragstart="dragIndex = index" @dragend="dragIndex = undefined">
                  <img :src="shot.imageUrl" :alt="shot.title" loading="lazy" draggable="false" />
                  <span class="number">{{ index + 1 }}</span>
                </div>
                <div class="p-2 space-y-2">
                  <input v-model="shot.title" aria-label="图片名称" maxlength="160" />
                  <small>{{ shot.group }}</small>
                  <div class="flex flex-wrap items-center gap-1">
                    <button type="button" :aria-pressed="selectedCover === shot.id" @click="selectedCover = shot.id">{{ selectedCover === shot.id ? '✓ 封面' : '设为封面' }}</button>
                    <button type="button" aria-label="前移一位" :disabled="index === 0" @click="move(index,index-1)">↑</button>
                    <button type="button" aria-label="后移一位" :disabled="index + 1 === current.screenshots.length" @click="move(index,index+1)">↓</button>
                    <button type="button" @click="remove(index)">移除</button>
                  </div>
                </div>
              </article>
            </div>
          </fieldset>
        </form>
      </div>
    </div>
  </main>
</template>

<style scoped>
.admin button,.admin select,.admin input:not([type=checkbox],[type=file]),.admin textarea {border:1px solid #d6dbe5;border-radius:9px;background:white;padding:.45rem .65rem;font-size:.85rem;color:#18263a}
.admin button:hover:not(:disabled){background:#edf1ff}
.admin button:disabled{opacity:.45}
.admin a{color:#394fc2;font-size:.87rem}
.admin label{display:grid;gap:.35rem;font-size:.82rem;color:#425069;font-weight:600}
.admin .toggle{display:flex;align-items:center;gap:.55rem}
.admin small{font-size:.74rem;color:#627086;font-weight:400}
.admin .work-option{display:flex;width:100%;gap:.7rem;text-align:left;align-items:center;border-color:transparent}
.admin .work-option[aria-pressed=true]{background:#edf1ff;border-color:#cdd6ff}
.work-option img{width:42px;height:46px;object-fit:cover;border-radius:6px}
.work-option small,.toolbar small{display:block}
.toolbar{position:sticky;top:.5rem;z-index:2;display:flex;align-items:center;gap:1rem;flex-wrap:wrap;padding:.75rem 1rem;margin-bottom:1rem;border-radius:16px;background:#fff}
.toolbar div{margin-right:auto}
.admin button.save{background:#354cd4;color:white;border-color:#354cd4}
.shot{border:1px solid #dce0e8;border-radius:13px;overflow:hidden}
.shot.cover{border-color:#425be4}
.shot img{width:100%;height:145px;object-fit:contain;background:#f0f2f6;cursor:grab}
.shot input{width:100%}
.number{position:absolute;top:5px;left:5px;border-radius:20px;background:white;padding:1px 8px;font-size:.75rem}
.admin .shot button{font-size:.72rem;padding:.25rem .4rem}
.notice{background:#e8f5ec;color:#245835;padding:.65rem 1rem;border-radius:12px;margin-bottom:1rem}
.notice.error{background:#fff0ee;color:#852e29}
</style>
