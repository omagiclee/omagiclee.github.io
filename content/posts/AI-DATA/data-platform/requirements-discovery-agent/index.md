+++
date = '2026-12-02T17:30:00+08:00'
lastmod = '2026-12-03T00:36:43+08:00'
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

**已有产品能做到需求完善中的关键步骤。** Jira Rovo 能在工单里查背景、提问和建议改写。Productboard Spark 能把产品证据带入规格草案，并让负责人审阅修改。对数据平台，更合适的做法是在**提交之后、正式评审之前**增加一个完善环节，让 Agent 整理事实和建议，用户确认范围，负责人决定是否做、何时做。

截至 2026 年 12 月 3 日，我没有找到公开案例验证这套流程在数据平台上端到端可用。下文区分已有实践和本文的架构建议。

<!--more-->

## 已有实践解决了哪一段？

{{< codex-table label="公开实践与可借鉴的能力" compact="true" >}}
| 环节 | 可以借鉴的做法 |
| --- | --- |
| 补背景与澄清 | **Jira Rovo** 在现有工单里查背景、问问题，再由用户采纳改写。**BMAD** 在意图已经明确时允许跳过澄清。 [Rovo 发布说明](https://confluence.atlassian.com/cloud/blog/2026/09/atlassian-cloud-changes-sep-21-to-sep-28-2026#AtlassianCloudchangesSep21toSep28,2026-PlanworkitemswithRovoFD-217562) · [BMAD 澄清指南](https://docs.bmad-method.org/clarify/clarify-the-idea/) |
| 判断是否值得做 | **Spec Kit** 同时找正反证据、比较备选方案。**ServiceNow** 的企业流程也要求记录不做的风险，由负责人推进评审。 [Spec Kit Idea Assessment](https://github.github.io/spec-kit/guides/assessment.html) · [ServiceNow 需求管理流程](https://www.servicenow.com/docs/r/it-business-management/strategic-planning/demand-default-playbook-stages.html) |
| 完善与复核文档 | **Spark** 将客户证据、草案和待确认问题放在一起。**Kiro** 将矛盾、歧义和遗漏逐项交给用户处理。 [Spark 规格工作流](https://support.productboard.com/hc/en-us/articles/52673247017619-Spark-Turn-ideas-into-specs) · [Kiro 需求分析](https://kiro.dev/docs/specs/analyze-requirements/) |
{{< /codex-table >}}

这些资料说明了功能和流程，不等于验证了使用效果。Thoughtworks 对 OpenSpec 的团队经验有参考价值，但它观察的是已有代码库中的开发改动，不是业务用户如何把需求说清楚。因此，OpenSpec 更适合作为交接后的参考，不是需求入口的主方案。 [Thoughtworks Technology Radar](https://www.thoughtworks.com/en-us/radar/tools/openspec)

## 推荐架构：用同一份需求记录连接证据、图和正文

**沿用现有需求入口和正式评审流程，在两者之间增加一个完善环节。** 图中是面向数据平台的设计建议，不是某个框架的原样实现。

{{< mermaid >}}
---
config:
  flowchart:
    nodeSpacing: 10
    rankSpacing: 24
    padding: 5
    diagramPadding: 4
---
flowchart TD
  accTitle: 数据平台需求完善 Agent 的架构
  accDescr: 需求入口和项目资料提供输入。Agent 更新带来源和版本的需求记录，从同一记录生成图文草稿。用户纠正时回到 Agent，确认后才交给正式评审。
  Intake["需求入口<br/>原文、项目"]:::client
  Context["项目证据<br/>工单、目录"]:::storage
  Agent["需求完善 Agent<br/>补背景、追问、研判"]:::service
  Record["需求记录<br/>来源、状态、版本"]:::storage
  Draft["图文草稿<br/>用户核对并确认"]:::client
  Review["现有正式评审<br/>决定投入和排期"]:::engine
  Intake --> Agent
  Context -->|只读| Agent
  Agent --> Record --> Draft
  Draft -. 用户纠正 .-> Agent
  Draft -->|交接确认版| Review
{{< /mermaid >}}

- **项目证据只读。** 项目资料回答现有口径、已有能力和下游依赖。用户回答目标和业务时机。查不到不等于不存在，冲突的来源保留到复核。
- **流程图和正文共用同一份记录。** 每条关键内容至少区分有来源的事实、Agent 建议和待确认项。用户改正范围时，先更新记录，再更新图和正文。新版本不能沿用旧确认。
- **保留正式评审。** 草案可以在证据不齐时展示，但阻塞判断的问题仍未解决时，只能标为待补充。确认当前版本是交接动作，不自动通过评审或承诺排期。

Rovo 和 Spark 提供了用背景完善草案、由人确认的先例。本文进一步建议把指标口径、下游依赖和用户确认归入同一份版本记录，避免图、正文和评审各自依据不同版本。 [Rovo 发布说明](https://confluence.atlassian.com/cloud/blog/2026/09/atlassian-cloud-changes-sep-21-to-sep-28-2026#AtlassianCloudchangesSep21toSep28,2026-PlanworkitemswithRovoFD-217562) · [Spark 的证据与版本记录](https://support.productboard.com/hc/en-us/articles/52673247017619-Spark-Turn-ideas-into-specs)

## 从一句话到一份可评审的文档

### 先查项目，再问会改变方案的问题

只问答案会改变范围、方案或时机的问题。定位不了项目时，先请用户提供项目名或页面链接。意图和范围已经清楚时，直接整理，不让用户再走一轮访谈。受控研究表明，模型生成的追问在清晰度、相关性和信息量上不逊于实验中的人工提问，但这不是生产环境中的访谈成功率。 [BMAD 澄清指南](https://docs.bmad-method.org/clarify/clarify-the-idea/) · [需求访谈追问实验](https://arxiv.org/abs/2507.02858)

### 只画需要核对的分岔

当多个角色、步骤或数据去向容易产生歧义时，区分现状与拟议变化，让用户确认具体节点，例如异常记录是排除还是转人工处理。Rovo 说明流程图可由上下文生成，IIBA 说明现状和目标流程图可用于需求沟通。两者都不能替代用户确认图里的事实。 [Confluence 白板官方说明](https://support.atlassian.com/confluence-cloud/docs/smart-create-for-whiteboards/) · [IIBA 需求协作实践](https://www.iiba.org/professional-development/knowledge-centre/articles/engaging-stakeholders-in-elicitation-and-collaboration/)

### 研判三个问题，不给一个总分

{{< codex-table label="需求研判的三个问题" compact="true" >}}
| 要判断什么 | Agent 应找什么依据 |
| --- | --- |
| **合理性** · 这个方案能解决问题吗？ | 当前流程在哪里失效，拟议方案会改变什么，是否触及数据口径、权限或下游依赖。 |
| **必要性** · 有必要新增能力吗？ | 不做会影响谁、多久发生一次，已有功能或其他低成本方案能否解决。 |
| **紧急性** · 为什么必须现在处理？ | 具体截止事件、延期的实际后果，以及能否先用临时办法满足这次任务。 |
{{< /codex-table >}}

一个需求可以合理但不必新建，也可以很急但只需要临时处理。三个判断各写依据和未知，不合成总分。针对两个需求集的预印本发现，受测模型尤其容易漏掉必要性与正确性问题，不能把文档是否工整当作判断是否可靠。 [需求质量评估预印本](https://arxiv.org/abs/2609.03230)

### 交接的是确认过的需求，不是聊天摘要

文档要让接手人知道谁遇到了什么问题、最小改动在哪里、怎样验收，以及还有什么会阻塞决定。关键事实附用户确认、工单、项目文档或数据字典等来源。Agent 的建议单独标明，不用确定语气掩盖尚未验证的假设。若两条要求冲突，把冲突和受影响的验收条件一并交给用户确认。这是 Spark 的证据与修订记录、Kiro 的逐项复核可以借鉴的地方。 [Spark 规格工作流](https://support.productboard.com/hc/en-us/articles/52673247017619-Spark-Turn-ideas-into-specs) · [Kiro 需求分析](https://kiro.dev/docs/specs/analyze-requirements/)

## 改指标，还是改报表？

假设用户提出「下周把订单量改成只算已支付订单」。查阅项目数据字典并确认用途后，Agent 发现用户真正要的是经营会上的数据，其他下游报表仍依赖原口径。**改的是经营会报表，不是共享指标。**

{{< mermaid >}}
---
config:
  htmlLabels: false
  themeVariables:
    fontSize: 15px
  flowchart:
    nodeSpacing: 12
    rankSpacing: 24
    padding: 4
    diagramPadding: 2
---
flowchart TD
  accTitle: 同一份订单数据对应不同统计口径
  accDescr: 共享指标按创建时间统计全部订单并保持不变。经营会报表按支付时间统计已付款订单，需先核实现有筛选能否满足。
  Orders["同一份订单数据"]:::storage
  Orders --> Created["创建时间<br/>全部订单"]:::service
  Orders --> Paid["支付时间<br/>已付款"]:::service
  Created --> Shared["共享报表<br/>口径不变"]:::storage
  Paid --> Meeting["经营会<br/>查筛选"]:::client
{{< /mermaid >}}

会议日期决定何时需要数据，现有筛选能力决定是否要开发。交接时，用同一批订单核对两条路径，确认经营会报表不计入未付款订单，其他报表口径保持不变。这个例子是设计推演，不是实测。

一份需求文档是否得到完善，不妨问一句，**接手人能否看出为什么选择这个范围，以及什么新证据会改变这个判断？** 如果只能看出字段已经填齐，评审时仍要从头问起，Agent 做的就只是改写。
