# 个人作品展示站

Vue 3、TypeScript 和 Vite 构建的个人作品集。目前收录四套界面设计和三个三维建模案例。首页精选依次为《染青》《檐听》《云岫馆藏》，《茶候》收录在作品列表。

## 在另一台电脑运行

准备 Git、Node.js 22 和 npm，并使用有仓库读取权限的 GitHub 账号。首次下载后，从前端目录启动本机预览。

```sh
git clone https://github.com/huahua123465/personal-showcase.git
cd personal-showcase/frontend
npm ci
npm run dev -- --host 127.0.0.1 --port 5180
```

打开 [首页](http://127.0.0.1:5180/) 或 [三维建模分类](http://127.0.0.1:5180/?category=3d-modeling)。终端会显示实际监听地址。

## 同步已有副本

在已克隆仓库的根目录执行以下命令。

```sh
git switch main
git pull --ff-only origin main
cd frontend
npm ci
npm run dev -- --host 127.0.0.1 --port 5180
```

## 同步到静态站点服务器

在服务器上的仓库根目录运行已有的同步构建脚本。它会拉取更新、安装依赖并生成静态站点。

```sh
bash deploy/sync_and_build.sh
```

将 Nginx 的站点根目录指向该副本的 `frontend/dist`。首次配置时按实际域名和路径调整 [Nginx 配置示例](deploy/nginx.preview.conf.example)，保留回退到 `index.html` 的规则，使作品详情链接可以直接打开或刷新。已有站点使用该静态目录时，脚本构建完成后即可刷新查看。

## 作品内容

本地开发服务启动后，打开[作品管理](http://127.0.0.1:5180/admin)。选择作品，可批量上传 JPG、PNG 或 WebP、选封面、拖动图片排序，并修改名称和简介。点击「保存作品」后刷新详情页即可核对。新建作品默认为草稿，勾选「在本地作品站展示」并保存后会出现在列表中。

作品文字、封面选择和图片顺序保存在 `portfolio-data/catalog.json`。初始图集位于 `frontend/public/images/works/`，手动上传的图片保存在 `portfolio-data/uploads/`。备份时请一起保存。保存到本机不会触发远程同步。静态构建会输出展示中的作品清单及其引用的上传图，本地管理入口只在开发服务中启用。
