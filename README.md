# 个人开发作品展示站（Personal Showcase）

基于 [个人开发作品展示站策划书.md](./个人开发作品展示站策划书.md) 构建的个人软件作品展示站，采用单仓库多目录结构：

- `frontend/`：第 1 阶段前台应用（Vue 3 + TypeScript + Vite + Tailwind CSS，温润陶瓷 Bento 网格风格）
- `backend/`：第 2 阶段待接入（Python Django + SQLite + Django Admin + 文件下载鉴权）
- `deploy/`：VPS 同步构建脚本与 Nginx 配置示例

## 当前进度（阶段 1：可点击的 Vue 前台原型）

已实现范围：
- 首页：站主简介、精选作品（1～3 件自适应，无精选自动隐藏）、分类筛选（`全部 / Java / Python / 小程序 / 安卓 / 鸿蒙`）、全部作品（按首次发布时间与 ID 倒序，每页 12 件，不足一页隐藏分页）
- URL 状态与位置恢复：分类与页码写入查询参数（如 `/?category=java`），进入详情后返回保留筛选并恢复原滚动位置
- 作品详情页（`/works/:slug`）：固定可分享路径，展示用途、分类、主图与优先体验入口，结构化呈现「它能做什么 / 实际效果怎样 / 我怎么试」，支持工具运行前后对比、小程序步骤与码、安装包版本与适用系统信息
- 截图大图灯箱：保留原图比例预览，支持触屏滑动、键盘 `←` / `→` 切换与 `Esc` 关闭
- 示例素材标注：当前使用 6 件内置示例作品（明确标注为示例素材，正式上线前替换为真实作品与截图）

---

## 本地或 VPS 构建预览

> 环境要求：Node.js `>= 18.18`（推荐 v20 / v22 LTS）

```bash
cd frontend
npm install
npm run dev       # 本地开发预览
npm run typecheck # TypeScript 类型检查
npm run build     # 生成静态产物 frontend/dist
```

### VPS 拉取与低内存构建示例

项目已提供 [deploy/sync_and_build.sh](./deploy/sync_and_build.sh)，构建时通过 `NODE_OPTIONS="--max-old-space-size=1024"` 限制内存峰值，生成静态目录 `frontend/dist` 后即退出，不常驻 Node 进程：

```bash
bash deploy/sync_and_build.sh
```

Nginx 静态托管示例见 [deploy/nginx.preview.conf.example](./deploy/nginx.preview.conf.example)（注意配置 `try_files $uri $uri/ /index.html;` 以支持 `/works/:slug` 刷新）。
