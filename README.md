# AI 订阅追踪（ai-offer-tracker）

公开 AI 订阅价格、额度与优惠追踪静态站。

- **线上地址**：https://reney-0202.github.io/ai-offer-tracker/
- **历史**：原发布在 ChatGPT Sites（`ai-offer-tracker.team-7951.chatgpt.site`），原工作区站点自 2026-12-19 后未再更新。2026-12-27 由 Hermes 按用户要求原样镜像迁移至本仓库并更新数据，改由 GitHub Pages 独立托管发布。
- **迁移适配**：为适配 GitHub Pages 项目子路径，仅将 3 个 HTML 内的根路径站内链接（如 `/style.css`、`/`）改为相对路径（`./style.css`、`./`），并做上述数据更新，其余页面结构与前端逻辑保持原样。

## 数据结构与更新方式

- `index.html`、`openkodo.html`、`opendesign.html`：页面入口。
- `catalog.js`（`window.CATALOG`）：套餐目录与产品实体；全局 `VERIFIED` 为套餐目录核验日。
- `offers.js` / `promotions.js`：基础优惠层。
- `published-offers.js`（`window.PUBLISHED_OFFERS`）：发布优惠覆盖层。前端 `tracker-core.js` 的 `merge()` 按稳定 `id` 合并，取 `checked` 较新者（相同时覆盖层优先）。
- `review-log.js`（`window.REVIEW_LOG`）：复查记录，按日期倒序展示。

更新数据时请遵守：

1. **不改已有优惠 `id`**：访问者的「我的标记」存在浏览器 `localStorage` 的 `ai-offers-marks-v1` 中，只按 `id` 关联；旧活动结束保留记录（`fixed: "已结束"` 或填写带时区的 `ends`），标记不会被删。
2. **核验后才改 `checked`**：只有当天真正打开官方来源核实过的条目才更新 `checked`；403/动态空壳未能核实的条目保留原日期或标 `待核实`。
3. **写入前校验**：用 `tracker-core.js` 中的 `updateValidation({schema:1, offers}, CATALOG)` 校验新数据；并用 `node --check *.js` 检查语法。
4. **脱敏与边界**：只发布公开活动，不写入私人邮件专属权益、邀请码、账号余额、个人邮箱或任何 API Key / Token。网页本身不自动抓取，领取标记仅保存在访问者本地浏览器。
5. **提交发布**：推送到 `main` 分支后由 GitHub Pages（根目录，已配置 `.nojekyll`）自动发布。
