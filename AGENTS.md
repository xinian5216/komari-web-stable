# AGENTS.md — Komari Web Stable 工作规则

本仓库维护 Komari Stable 的内嵌核心前端与管理后台（聚焦兼容性、安全性、可访问性与构建 CI 修复，不重写 UI 或更改已冻结的 Server API）。

## 按需查阅

- 基线与改动记录：`UPSTREAM.md`；仓库下载/更新来源唯一入口：`src/lib/repoSources.ts`。
- CI 与门禁要求：`.github/REQUIRED_CHECKS.md` 与 `.github/workflows/web-ci.yml`；先按页面/组件定位调用链，不盲目全仓扫描。

## 核心红线

- **API 与兼容**：HTTP / RPC2 方法名和字段由 Komari Server 决定，仅做向后兼容适配。
- **远控保持移除**：不得恢复远程命令、终端、Agent 文件管理界面或依赖；`/terminal` 必须保留在 PWA navigation denylist 中。
- **来源与多语言**：不在组件中硬编码仓库地址（统一引用 `src/lib/repoSources.ts`）；新增或修改用户可见文案时同步维护各语言包。
- **署名与不可变**：保留上游署名、MIT 声明与 Credits；不得覆盖既有 tag / Release。

## 分级验证

- **纯文档改动**：运行 `git diff --check`（修改 workflow 时补跑 `python3 .github/scripts/check-workflow-pins.py`）。
- **源码改动**：按改动范围运行相关单测（`npm run test:market-version` / `test:server-updates` / `test:remote-control-removed`）、`npm run lint`、`npm run i18n:sync:dry` 与 `npm run build`（涉及路由或 PWA 时补跑 `npm run test:sw-routes`）。
- **重型门禁**：Playwright `test:e2e`、`npm audit`、CodeQL 与 `gitleaks` 由 GitHub Actions 门禁执行，本地仅在排障或涉及真实交互回归时按需运行。

## 合并与发布

- 所有变更经 PR 合入 `stable` 并通过 `.github/REQUIRED_CHECKS.md` 门禁；提交信息使用 `fix:` / `security:` / `feat:` / `build:` / `ci:` / `docs:` / `test:` / `chore:`。
- fork 行为变化同步更新 `UPSTREAM.md`；Server 侧不会自动采用新版前端，需另行更新 `bundled-themes.lock.json` 并发布。
