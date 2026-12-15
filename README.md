# Nova小新 · 技术手记

基于 Hexo 的个人博客，使用仓库内的 `nova` 主题，发布到 GitHub Pages。

## 本地使用

```bash
npm ci
npm run server
```

预览地址：`http://localhost:4000`。

```bash
npx hexo new post "文章标题"  # 新建文章
npm run check:theme          # 构建并检查页面、资源、链接和目录锚点
npm run clean               # 清理生成文件和缓存
```

## 文件位置

- `source/`：文章、关于页、分类和标签页。
- `themes/nova/`：当前使用的页面模板、样式、搜索和主题切换代码。
- `themes/nova/source/images/nova-avatar.jpg`：导航头像与网站图标。
- `_config.yml`：博客名称、作者、网址、主题及搜索配置。
- `scaffolds/`：Hexo 新建文章、页面和草稿的模板。
- `test/check-theme.cjs`：生成页面的检查脚本，GitHub Actions 构建时也会运行。

推送到 `main` 或 `master` 后，`.github/workflows/deploy.yml` 自动构建并发布。`node_modules/`、`public/` 和 `db.json` 是已被 Git 忽略的本地产物。

构建会先清理旧输出再重新生成，避免删除或改名后的页面、样式继续留在 `public/`。

### HOT 100：网页 Java 判题

打开 HOT 100，选择「Java 手撕 → ACM 笔试」，写含 `Main.main` 的 Java 程序并点击「提交判题」。浏览器里的独立 Worker 下载并运行 Java 编译器和 JVM，不上传源码，不需要安装 Java 或启动后端。首次提交需要下载 Java 运行环境，可能较慢。每题检查样例和边界用例，部分题有补充用例；这不是力扣的隐藏测试。

运行器为固定版本的 [java-web](https://github.com/Project516/java-web)，构建时复制到 `public/hot100/judge-runtime/`。在线和开发预览都用构建后的目录，例如 `npm ci && npm run build && python3 -m http.server 8000 --directory public` 后打开 `http://localhost:8000/hot100/`。
