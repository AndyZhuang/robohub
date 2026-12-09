# RoboHub — 部署 Runbook

## 当前状态 (2026-12-09)

| 项 | 值 |
|---|---|
| 服务器 | `site-multi` / 207.148.66.81 (Ubuntu 26.04, 1 vCPU, 950MB RAM, nginx) |
| 部署方式 | **静态导出 + nginx 直发** (无 Node 进程, ~5MB 内存占用) |
| 临时域名 | `http://207-148-66-81.sslip.io/` (sslip.io = IP 的免费泛解析 DNS) |
| 裸 IP 访问 | `http://207.148.66.81/en/` (同样可用) |
| 根目录 | `/var/www/robohub` |
| nginx 配置 | `/etc/nginx/sites-available/robohub` → `sites-enabled/robohub` |
| 页面数 | 488 HTML / 40MB on disk / 7.4MB gzipped |
| 语言 | en / zh / ja / ko (各带 hreflang + OG locale) |

**为什么用静态而不是 SSR**: 这台机器只有 950MB RAM 且已跑 6 个站。Node SSR 进程要吃 ~200MB, 会把机器拖垮。
静态导出对 SEO/GEO **零损失** — 爬虫拿到的是完整 HTML + JSON-LD, 比 SSR 还快。

---

## 日常部署 (改完代码后)

```powershell
# 1. 本地: 用生产域名 build (SITE_URL 决定 canonical/sitemap/OG)
cd D:\export\robohub
$env:NEXT_PUBLIC_SITE_URL = 'http://207-148-66-81.sslip.io'   # 换成正式域名后改这里
npm run build:export          # = next build(export) + seo:all + static:fix

# 2. 打包 (纯 JS tar writer, Windows 可靠)
node scripts\pack-out.cjs     # → robohub-out.tar.gz (7.4MB)

# 3. 传 GitHub Release (服务器直连 GitHub, 避开 scp 断流)
git add -A && git commit -m "..." && git push origin master
git tag -f v0.3.0 && git push origin v0.3.0 --force
gh release upload v0.3.0 robohub-out.tar.gz --repo AndyZhuang/robohub --clobber

# 4. 服务器拉取 + 部署
ssh site-multi "cd /tmp && curl -fsSL -o rh.tgz https://github.com/AndyZhuang/robohub/releases/download/v0.3.0/robohub-out.tar.gz && gzip -t rh.tgz && mkdir -p /var/www/robohub && tar -xzf rh.tgz -C /var/www/robohub && systemctl reload nginx && echo OK"

# 5. 验证
node tests\verify-vps.cjs
```

> ⚠️ `scp` 直接传 5MB+ 到这台机器会断流 (connection reset)。**必须走 GitHub Release 中转**。

---

## 买正式域名后怎么切

1. 域名加 A 记录 → `207.148.66.81`
2. 本地 rebuild:
   ```powershell
   $env:NEXT_PUBLIC_SITE_URL = 'https://robohub.ai'
   npm run build:export
   ```
3. 服务器 nginx 加 `server_name robohub.ai www.robohub.ai;` + 申请证书:
   ```bash
   certbot --nginx -d robohub.ai -d www.robohub.ai
   ```
4. 重跑部署流程 (步骤 2-5)
5. **旧 sslip.io 域名要保留一个 301 到新域名**, 避免已收录的 URL 失效:
   ```nginx
   server {
       listen 80;
       server_name 207-148-66-81.sslip.io;
       return 301 https://robohub.ai$request_uri;
   }
   ```
6. 把 sitemap / canonical / OG / llms.txt 里的旧域名换掉 (rebuild 自动处理)

---

## 关键文件

| 文件 | 作用 |
|---|---|
| `scripts/build-export.mjs` | export build + SEO 资产 + 路由镜像 一条龙 |
| `scripts/generate-seo.mjs` | 生成 sitemap.xml / llms.txt / llms-full.txt / feed.xml |
| `scripts/fix-static-routes.mjs` | 删 RSC payload + 镜像 `<route>/index.html` + 清嵌套 |
| `scripts/pack-out.cjs` | 纯 JS tar.gz 打包 |
| `scripts/prepare-cloudflare.mjs` | Cloudflare Pages 部署参数打印 |
| `scripts/prepare-vps.mjs` | Docker + Caddy 部署文件生成 (SSR 路线用) |
| `deploy/nginx-robohub.conf` | 当前在用的 nginx 配置 |
| `tests/verify-vps.cjs` | 线上 22 路径 + SEO/GEO 断言 |

---

## 排障

**页面 404**: nginx `try_files` 顺序是 `$uri $uri/ $uri.html $uri/index.html`。
`<route>.html` 和 `<route>/index.html` 两份都在, 所以两种 URL 都能命中。

**canonical 指向旧域名**: rebuild 时 `NEXT_PUBLIC_SITE_URL` 没设对。
`src/lib/seo.ts` 和 `scripts/generate-seo.mjs` 都读这个 env。

**scp 断流**: 用 GitHub Release 中转 (见上)。

**内存吃紧**: `free -m` 看 available。RoboHub 是纯静态, 不占内存。
如果以后上 SSR, 先加 swap 或换机器。

---

## 备选路线 (还没用)

| 方案 | 何时用 | 成本 |
|---|---|---|
| Cloudflare Pages | 想零成本 + 全球 CDN + 无限带宽 | $0 |
| Hetzner CX23 | 想跑真后端 (RFQ / 用户系统 / 实时搜索) | €5.99/mo |
| 同机 SSR (Docker + Caddy) | 想在这台机器上加 API | $0 增量, 但吃 ~250MB 内存 |

配置文件都已备好: `scripts/prepare-cloudflare.mjs` / `scripts/prepare-vps.mjs` / `deploy/`
