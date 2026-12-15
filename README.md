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

### HOT 100：本机 Java 判题

GitHub Pages 仍然是静态站。需要提交代码时，在本机启动判题器（Python 3.9+、已启动的 Docker），不需要 Java、账号或第三方判题 API：

```bash
docker pull eclipse-temurin:21-jdk-jammy
python3 tools/hot100_judge.py
```

打开 <http://127.0.0.1:8765/hot100/>，选「Java 手撕」里的「ACM 笔试」，在编辑器写含 `Main.main` 的程序，点「提交判题」。每题使用题目样例和边界用例，部分题增加一组测试；通过表示通过本站用例，不代表通过力扣隐藏用例。网站和本机页面的草稿分别保存在各自浏览器地址下，可复制代码或从设置导出并导入进度。结束时按 Ctrl+C。

判题器只监听 `127.0.0.1`，不支持公网部署。Docker 每组在新的无网络、非 root 容器内编译运行，限制时间、内存、进程数和输出大小；只挂载当前提交的临时源码目录（只读）。只用于自己的练习代码，不要将本机判题器暴露给他人。
