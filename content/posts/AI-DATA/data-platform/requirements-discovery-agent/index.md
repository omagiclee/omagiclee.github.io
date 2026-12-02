+++
date = '2026-12-02T17:30:00+08:00'
lastmod = '2026-12-03T00:14:00+08:00'
draft = false
isCJKLanguage = true
contentLanguage = 'zh-CN'
title = '需求完善 Agent 怎么做？从现成实践到数据平台方案'
description = '核对 Productboard Spark、Jira Rovo、BMAD、Spec Kit 和 Kiro 的公开实践，说明数据平台怎样用 Agent 补背景、澄清需求、研判价值与时机，并交付有据可查的需求文档。'
summary = '已有产品能基于项目背景追问并完善需求文档。对数据平台，更合适的方案是让 Agent 补证据、用图对齐理解、分开研判合理性、必要性和紧急性，把取舍留给人。'
categories = ['数据平台', 'AgentAI']
tags = ['需求分析', 'Agentic Workflow', '数据平台']
featured = true
+++

**已有产品能做需求完善的核心工作。** Atlassian 在 Jira 中把澄清放进了现有工作项。Rovo 读取相关背景，提出问题，再由用户决定是否采纳改写后的描述。Productboard Spark 更接近完整的产品流程。它可以把粗略想法写成规格草案，附上客户证据和现有产品约束，让产品负责人逐项审阅修改、决定取舍。 [Jira Rovo 发布说明](https://confluence.atlassian.com/cloud/blog/2026/09/atlassian-cloud-changes-sep-21-to-sep-28-2026#AtlassianCloudchangesSep21toSep28,2026-PlanworkitemswithRovoFD-217562) · [Productboard Spark 规格工作流](https://support.productboard.com/hc/en-us/articles/52673247017619-Spark-Turn-ideas-into-specs)

对数据平台，我建议把它放在**用户提交需求之后、正式评审之前**。Agent 补查项目背景，追问会改变方案的信息，必要时用流程图核对理解，再把合理性、必要性和紧急性的依据写进需求文档。用户确认意图和范围，负责人决定是否投入、何时做。

截至 2026 年 12 月 3 日，公开资料支持上述各环节有可借鉴的做法。我没有找到一个公开案例，在数据平台场景中验证了从一句话提需到图文确认、价值研判和交接的完整流程。下文据此区分现有做法和本文建议。

<!--more-->

## 已有实践解决了哪一段？

社区工具更适合借鉴具体规则。**BMAD 说明什么情况下可以不问，Spec Kit 说明讨论是否值得做之前要找什么证据。** BMAD 允许在意图已明确且取得共识时跳过澄清。Spec Kit 的 Idea Assessment 要求同时找支持和反对的证据，并比较备选方案与不做的代价。到草案复核阶段，Kiro 会逐项指出互相矛盾的需求、含糊的约束和遗漏的边界，让用户选择修正或保留。这些是三个不同的环节，不必选一个框架覆盖全部。 [BMAD 澄清指南](https://docs.bmad-method.org/clarify/clarify-the-idea/) · [Spec Kit Idea Assessment](https://github.github.io/spec-kit/guides/assessment.html) · [Kiro 需求分析](https://kiro.dev/docs/specs/analyze-requirements/)

工业界也有相邻实践，但证据不能跨阶段使用。ServiceNow 的需求管理流程要求记录业务理由、假设和不做的风险，再由有职责的人推进评审。它提供的是企业需求治理的参考，不是 AI 能自主裁决的证据。Thoughtworks 团队报告使用 OpenSpec 后，已有代码库中的 Agent 改动更可预测、意外修改更少。这支持在需求已经明确后用规格约束开发，不回答前面的访谈和价值研判怎么做。 [ServiceNow 需求管理流程](https://www.servicenow.com/docs/r/it-business-management/strategic-planning/demand-default-playbook-stages.html) · [Thoughtworks Technology Radar](https://www.thoughtworks.com/en-us/radar/tools/openspec)

## 从一句话到一份可评审的文档

### 先查项目，再问会改变方案的问题

已知项目时，先读获准访问的项目说明、历史需求和已有功能。不能确认是哪一个项目时，只请用户提供能定位的线索，例如项目名或页面链接。**资料解决“现在有什么”，用户补充“为什么需要改”。** 旧文档只能说明曾有相关能力，不代表现在仍可用。若资料缺失或互相冲突，就注明待核实，不把猜测写成现状。

追问集中在会改变后续决定的信息，例如目标用户、受影响的结果和不处理的后果。其余细节可留到草案中标为待确认。一个句子也可能足够明确，没必要让所有需求都经历一场访谈。受控研究表明，模型生成的追问在实验中的清晰度、相关性和信息量不逊于实验中的人工提问，但这不是生产环境中的访谈成功率。 [BMAD 澄清指南](https://docs.bmad-method.org/clarify/clarify-the-idea/) · [需求访谈追问实验](https://arxiv.org/abs/2507.02858)

### 在图上确认分歧，不在文末补图

如果需求涉及多个角色、处理步骤或数据去向，让 Agent 先画出它理解的**当前流程**，再画有改动的部分。请用户确认一个具体分岔，例如异常记录是排除还是转人工处理，而不是笼统地问“这张图对不对”。用文字就能确认的单一变化，不需要画图。

Rovo 已能在 Confluence 白板里根据上下文生成简单流程图。IIBA 的业务分析实践也把现状和目标流程图用于需求沟通。这两项分别说明图可生成、流程建模有方法先例，并不保证生成的图正确。因此这里的设计是**先确认流程节点，再把确认结果同步进需求正文**。 [Confluence 白板官方说明](https://support.atlassian.com/confluence-cloud/docs/smart-create-for-whiteboards/) · [IIBA 需求协作实践](https://www.iiba.org/professional-development/knowledge-centre/articles/engaging-stakeholders-in-elicitation-and-collaboration/)

### 研判三个问题，不给一个总分

{{< codex-table label="需求研判的三个问题" compact="true" >}}
| 要判断什么 | Agent 应找什么依据 |
| --- | --- |
| **合理性** · 这个方案能解决问题吗？ | 当前流程在哪里失效，拟议方案会改变什么，是否触及数据口径、权限或下游依赖。 |
| **必要性** · 有必要新增能力吗？ | 不做会影响谁、多久发生一次，已有功能或其他低成本方案能否解决。 |
| **紧急性** · 为什么必须现在处理？ | 具体截止事件、延期的实际后果，以及能否先用临时办法满足这次任务。 |
{{< /codex-table >}}

把三者分开是本文的设计建议。一个需求可以合理但不必新建，也可以很急但只需要临时处理。Spec Kit 比较正反证据和备选方案，ServiceNow 记录不做的风险，这些方法都比给一句原始需求打分更适合追溯判断。对于没有证据的问题，Agent 可以指出还需要谁确认，但不代替负责人作决定。一项针对两个需求集的基准预印本也指出，模型尤其容易漏掉必要性和正确性问题。这个结果不应外推为所有模型的准确率，但足以提醒我们保留人工判断。 [Spec Kit Idea Assessment](https://github.github.io/spec-kit/guides/assessment.html) · [ServiceNow 需求管理流程](https://www.servicenow.com/docs/r/it-business-management/strategic-planning/demand-default-playbook-stages.html) · [需求质量评估预印本](https://arxiv.org/abs/2609.03230)

### 交接的是确认过的需求，不是聊天摘要

文档要让接手人知道谁遇到了什么问题、最小改动在哪里、怎样验收，以及还有什么会阻塞决定。关键事实附用户确认、工单、项目文档或数据字典等来源。Agent 的建议单独标明，不用确定语气掩盖尚未验证的假设。若两条要求冲突，把冲突和受影响的验收条件一并交给用户确认。这是 Spark 的证据与修订记录、Kiro 的逐项复核可以借鉴的地方。 [Spark 规格工作流](https://support.productboard.com/hc/en-us/articles/52673247017619-Spark-Turn-ideas-into-specs) · [Kiro 需求分析](https://kiro.dev/docs/specs/analyze-requirements/)

## 改指标，还是改报表？

假设业务用户提出「下周把订单量改成只算已支付订单」。Agent 查到项目数据字典中的共享指标按创建时间统计全部订单，而财务流程按支付时间统计已付款订单。它把当前理解画成两条路径给用户确认。用户随后澄清，只有下周经营会需要看已支付订单，不要求变更其他报表的口径。

这时，**调整经营会报表比替换共享指标更符合目标**。有没有必要开发，取决于报表现有筛选能否满足。紧急的是会议前拿到数据，不一定是下周上线。交接文档应记录不改共享指标、会议日期和筛选能力待核实，并约定用同一批订单核对结果，确认经营会报表按支付时间统计且不计入未付款订单，其他报表口径保持不变。这个例子是设计推演，不是实测。

一份需求文档是否得到完善，不妨问一句，**接手人能否看出为什么选择这个范围，以及什么新证据会改变这个判断？** 如果只能看出字段已经填齐，评审时仍要从头问起，Agent 做的就只是改写。
