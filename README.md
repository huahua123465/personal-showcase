# 个人作品展示站

首页精选依次为《染青》《檐听》《云岫馆藏》。《茶候》收录在作品列表，三维建模有独立分类。

## 在本机运行

使用 Node.js 22.13 或更高版本。从仓库根目录运行以下命令。

```sh
cd frontend
npm ci
npm run build
npm start
```

打开[首页](http://127.0.0.1:5180/)或[作品后台](http://127.0.0.1:5180/admin)。本机首次打开后台时，由站主设置管理员密码。以后使用该密码登录。开发前端时，也可单独使用 `npm run dev -- --host 127.0.0.1 --port 5180 --strictPort`，使用相同的后台和数据目录。

后台支持批量上传图片、选择封面、调整顺序、编辑文字和保存草稿。勾选「在作品站展示」并保存后，访客刷新即可看到。会话有效期为八小时，服务重启后需重新登录。

## 内容存储与备份

macOS 默认目录为 `~/Library/Application Support/personal-showcase/`，Linux 使用 `$XDG_DATA_HOME/personal-showcase/` 或 `~/.local/share/personal-showcase/`。可通过 `PORTFOLIO_DATA_DIR` 指定独立的绝对路径。SQLite 保存管理员密码的加盐摘要、作品文字、封面、顺序和发布状态。`images/` 存放初始图集，`uploads/` 存放后台上传的图。

新目录首次启动时从仓库的 `portfolio-data/catalog.json` 及其对应图片导入七件作品。如果指定目录内已有旧版 `catalog.json` 和 `uploads/`，服务会优先迁移其中的编辑。以后启动和重新构建都直接读取现有数据库。

备份时先停止作品服务，再复制整个数据目录，包括数据库及其辅助文件、图片和上传目录。恢复时在停服期间还原整个目录，并让服务账户拥有读写权限。将本地效果完整迁移到 VPS 也采用这一方式，已有管理员密码会一起迁移。保存后的作品内容无需提交到 GitHub。

## 将来首次部署到 VPS

以下示例适用于已有域名和 HTTPS 证书的 Linux VPS，仓库路径为 `/srv/personal-showcase`。

1. 在仓库的 `frontend` 目录运行 `npm ci --include=dev` 和 `npm run build`。
2. 按实际域名和 Node 路径调整 [systemd 服务示例](deploy/personal-showcase.service.example)，安装为 `/etc/systemd/system/personal-showcase.service`。服务仅监听回环地址，systemd 提供持久目录 `/var/lib/personal-showcase`。运行 `sudo systemctl daemon-reload` 和 `sudo systemctl enable --now personal-showcase`。
3. 按域名和证书路径调整 [Nginx 示例](deploy/nginx.preview.conf.example)，启用该站点，运行 `sudo nginx -t` 并重新加载 Nginx。域名须与服务的 `PORTFOLIO_ORIGIN` 一致。页面、图片和接口均通过同一域名访问。
4. 空白 VPS 首次初始化时，在服务器终端运行 `sudo cat /var/lib/personal-showcase/setup-key`。在 HTTPS 网站的 `/admin` 输入初始化密钥并设置管理员密码。成功后服务会删除该密钥。如果恢复了已经创建管理员的备份，直接使用原密码登录。

## 更新代码

安装上述服务后，从服务器仓库根目录运行 `bash deploy/sync_and_build.sh`。脚本拉取代码、构建前端并重启服务。运行时内容始终位于独立的数据目录。日常维护作品只需登录网站后台。
