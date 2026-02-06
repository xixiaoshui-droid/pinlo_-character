docs/chat-summary-2026-02-06.md

---

## 1) Decisions / Agreements（已确定的决定）

- **存储形式**：使用 **jsonb 列 `profile_summary_json`** 存用户确认后的整段结构化摘要（便于扩展 tags、style_dna 等）。
- **默认模型**：从环境变量 **`process.env.OPENROUTER_MODEL`** 读取；未配置时服务端报错或返回明确错误。
- **Proposed 不可编辑**：Proposed 结果不允许用户在前端手动编辑，Confirm 时保存原始 LLM 输出。
- **不保存原文**：先不做“保存原文”开关，MVP 不存 profileInput；仅保存用户确认后的 summary/结构化字段。
- **API 数量**：1 个 HTTP API（`POST /api/roles/[id]/summarize`）+ 1 个 Server Action（`saveConfirmedSummary`）用于 Confirm 写入。

---

## 2) MVP Scope（最小 MVP 范围）

- 在 **Role Card 页面**（`/roles/[id]`）增加 **profileInput** 输入区。
- 将 profileInput 发送到 **OpenRouter** 的 LLM 做总结，生成结构化摘要（proposed）。
- 页面上展示 **proposed（未保存）**：可复制、Confirm、Dismiss；不可编辑。
- 用户点 **Confirm** 后，将整段 proposed JSON 保存到 Supabase **roles** 表的 **profile_summary_json**（jsonb）。
- 页面同时展示 **已保存** 内容（从 DB 读回）；文案需明确 “Not a companion chatbot / reply copilot” 与 “Only the summary you confirm is saved.”。

---

## 3) Constraints & Security（约束与安全）

- **OpenRouter 仅在服务端调用**（Route Handler 或 Server Action），不得在前端调用。
- **环境变量**：`OPENROUTER_API_KEY`（必选）；`OPENROUTER_MODEL`（可选，默认模型）。
- **不得把 key 暴露到前端**，不得使用 `NEXT_PUBLIC_` 前缀。
- **默认不保存 profileInput 原文** 到数据库；仅保存用户确认后的 summary/结构化字段（可见、可编辑、可删除）。
- 失败/异常时 **不把 profileInput 写入数据库或日志**（除非计划中明确给出安全日志策略，例如只记录 request id）。[TODO：是否采用 request id 日志]

---

## 4) Planned Implementation（计划实现）

- **页面改动**：`/roles/[id]` 增加 Profile Summary 区块（文案、profileInput textarea、Generate 按钮、加载/错误态、Proposed 卡片、已保存区块）；新增客户端组件 `ProfileSummarySection.tsx`。
- **API**：共 1 个 HTTP API — `POST /api/roles/[id]/summarize`（request: `{ profileInput }`，response: `{ proposed }`）；鉴权：cookie/session + 校验 role 归属（user_id）。
- **Server Action**：`saveConfirmedSummary(formData)`，从 formData 读 `id`、`payload`（JSON），写入 `roles.profile_summary_json`，RLS + 服务端二次校验 `user_id`。
- **DB 变更**：`roles` 表新增列 `profile_summary_json jsonb default null`；RLS 不改。
- **OpenRouter 封装**：`lib/openrouter.ts`（仅服务端引用），URL、headers（Authorization: Bearer key）、prompt 要求严格 JSON，解析前 strip markdown 代码块。

*注：上述实现已在本次对话中完成；此节保留为“计划实现”的书面记录。*

---

## 5) Open Questions / TODO（待确认问题）

1. **安全日志**：失败时是否允许只记录 **request id**（不记录 profileInput）？若允许，需在 API/OpenRouter 封装处落地。
2. **OPENROUTER_MODEL 未配置**：当前为服务端抛错并返回 502；是否需要在文档或 UI 中提示用户配置 `.env.local`？[TODO]
3. **LLM 返回字段不全**：若模型未返回 `profile_summary` 或格式不符，目前 API 返回 502；是否需要在 UI 给出更友好的错误文案？[TODO]
4. **已保存内容的“可编辑/可删除”**：计划中写“可见、可编辑、可删除”，当前 MVP 已保存区块为只读展示；**编辑/删除已保存的 profile_summary_json** 是否纳入后续迭代？[TODO]
5. **多语言文案**：当前 UI 为英文（“Not a companion chatbot…”、“Only the summary you confirm is saved.”）；是否需要中英双语或仅中文？[TODO]
