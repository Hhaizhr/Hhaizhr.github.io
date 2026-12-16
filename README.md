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

在「Java 手撕」里可以直接判题。「独立手写」接受核心方法、完整的 `Solution` 类或设计题指定的类，自动补齐输入输出。「ACM 笔试」接受含 `Main.main` 的完整程序。

- 点击「提交判题」或在编辑器内按 `⌘ / Ctrl + Enter`。只检查本站样例、边界和补充用例，无法替代力扣的隐藏测试。
- 点击「自测」可编辑标准输入并单独运行。在失败结果中点击「用这组自测」可以直接修改对应的输入。自测仅显示程序输出。
- 浏览器在独立 Worker 中编译和执行 Java，源码留在本机。开始写代码后会预加载常用运行时资源，压缩包约 6.6 MiB。省流量或慢速 2G 模式下等到提交再加载。不支持流式解压时会回退到按需读取 JDK 文件。
- 相同源码可复用已编译的类。切题、停止运行或空闲 3 分钟会释放 Worker。修改源码后再次提交会重新编译。单组运行限时 7 秒，输出上限 24 KiB。

运行器为固定版本的 [java-web](https://github.com/Project516/java-web)，构建时复制到 `public/hot100/judge-runtime/`。在线和开发预览都用构建后的目录，例如 `npm ci && npm run build && python3 -m http.server 8000 --directory public` 后打开 `http://localhost:8000/hot100/`。
