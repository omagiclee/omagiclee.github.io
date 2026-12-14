+++
date = '2026-12-15T00:52:00+08:00'
draft = false
isCJKLanguage = true
contentLanguage = 'zh-CN'
title = 'Google Stitch 入门｜从一句需求到可点击的界面原型'
description = '看懂 Google Stitch 的设计画布、原型预览和代码导出。用咖啡店取餐页练习三轮提示词，再把设计交给 Figma 或 Codex。'
summary = '咖啡还在做，手机上却亮着一个巨大的取餐号。用这个小问题试试 Google Stitch，看看怎样比较两版界面、串起操作流程，再把设计交给开发。'
categories = ['Vibe Coding']
tags = ['Google Stitch', '前端设计', 'Figma', 'Codex']
+++

在咖啡店下完单，手机上跳出一个巨大的 **A17**，下面有行小字「制作中」。你会走到取餐台，还是继续坐着等？

等咖啡的人想知道「好了没」，到了柜台又得让店员一眼看清号码。两个场景需要的是同一组信息，排在第一位的却不同。要是还拿不准页面该怎么排，我会先用 [Google Stitch](https://stitch.google.com/) 把两种方案摆在一起。

Stitch 是 Google Labs 做的 AI 界面设计工具。给它一段描述、一张草图或一幅截图，它能生成网页和手机应用的界面，把几张页面连成可点击的原型，还能把设计交给 Figma 或导出前端代码。**它最值得用的时机，是需求已经说得清楚，界面还有好几种做法的时候。**

<!--more-->

## 先看一眼 Stitch 的画布

从官网的模板区打开 [Buro Wallet](https://stitch.google.com/projects/16242038197062096808)，就能看到一段很具体的修改记录。作者让 Stitch 把订单提交页的颜色改得和资产列表页一致。它沿用了列表页的玫红色，改了顶部图标、优惠标记和底部的 Done 按钮。

<a href="buro-export.webp"><img src="buro-export.webp" width="1240" height="700" style="display:block;max-width:100%;height:auto;margin:1.5rem auto .5rem" alt="Stitch 的 Buro 公开模板，左边是修改配色的对话，中间是订单提交页，右边是导出格式面板"></a>

*Stitch 官网公开模板截图，点击可放大。左边能读到修改要求，中间可以核对改动，右边是选中页面后打开的 Export 面板。*

这里有个值得学的细节。作者只说了要改哪一页、参考哪一页，连色值都没写。画布上已经有一份双方都看得见的参照物，对话就可以短很多。要沿着模板继续改，可以从右上角的 **Remix** 开始。

Google 把这种工作方式叫作 [Vibe Design](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/)。同一块画布可以放草图、图片、代码和多版设计，方便你保留原稿再试另一个方向。用[实时模式](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-updates/)时，还能一边看页面生成，一边用语音调整要求。

## 第一次用，从取餐页开始

打开 [Stitch 首页](https://stitch.google.com/)，在 **Describe your design** 里描述需求。左下角的回形针可以上传参考图，右下角的麦克风可以进入 Live Mode。拿现有产品练习时，先把截图里的姓名、订单号和内部数据换成示例值。

<img src="stitch-input.webp" width="900" height="346" style="display:block;max-width:100%;height:auto;margin:1.5rem auto" alt="Stitch 首页的设计输入框，包含附件、Stitch Agent、语音和生成按钮">

下面是为取餐页写的三轮提示词，用英文下指令，指定界面显示简体中文。前面的截图来自 Stitch 官网，这组练习没有用登录账号跑过，实际生成的布局可能不同。

### 第一轮，让两版设计只差一件事

> Design two mobile order screens for a coffee shop. Use Simplified Chinese. Show the same order on both screens (燕麦拿铁, pickup number A17, status 制作中, ETA 约 6 分钟). Include a 查看订单 link on both screens.
>
> In A, make the pickup number the first thing people notice. In B, make the current status the first thing people notice. Use the same typeface, colors and content in both versions.

把两版缩到手机大小，各看一秒钟，遮住屏幕，问旁边的人「现在该去柜台了吗？」如果对方只记住了 A17，没注意到还要等 6 分钟，就知道该调整哪部分了。两版用同一套配色和文案，比较起来也更容易说清原因。

### 第二轮，保留选中的版本，补上取餐状态

> Keep B as the waiting screen. Duplicate it for pickup. On the new screen, change 制作中 to 可以取餐了. Remove the ETA. Make A17 readable across the counter. Keep the drink name and the rest of the layout in place.

这里特意保留了等待页。两张图并排看，很容易检查咖啡做好以后，过时的预计时间有没有消失，号码是不是足够醒目。Google 的 [Stitch 提示词指南](https://discuss.ai.google.dev/t/stitch-prompt-guide/83844) 也建议，修改时指明具体页面或组件，每次集中改一两处。

### 第三轮，把页面连起来

> Make a clickable prototype starting on the waiting screen. For this demo only, tap the status to simulate the order becoming ready. On the ready screen, tap 查看订单 to open order details. Back should return to the ready screen.

在画布上打开原型预览，从头点一遍，尤其留意最后一步。**从订单详情返回，咖啡会不会又变回「制作中」？** 每张静态图都可能画得很漂亮，连起来才看得出这个问题。

演示时点一下状态就能让咖啡「做好」，方便讲解。上线时要去掉这个入口，由门店系统更新订单。还可以趁机多问一句，顾客看订单详情时咖啡刚好做好，返回时应该看到哪一版？

## 做完原型，带走什么？

选中画布上的页面，再打开 **Export**。如果面板提示 *No screens selected*，先回到画布选中要交付的那几张。公开模板的查看权限、选中的对象都会影响你实际能用的选项。

{{< codex-table label="按下一步工作选择 Stitch 交付物" >}}
| 下一步 | 带走什么 | 到手后先检查 |
| --- | --- | --- |
| 设计师继续精修 | Figma 可编辑图层 | 改成长店名，看看文字和布局能否跟着调整 |
| 开发者接入已有项目 | 页面截图和静态 HTML、CSS | 核对窄屏表现，找出能复用的现有组件 |
| 让下一组页面沿用风格 | `DESIGN.md` | 核对颜色、字号和用法是否写清楚 |
{{< /codex-table >}}

截图能告诉开发者 A17 有多大，却很难解释**什么时候应该这么大**。这就是 [DESIGN.md](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/) 有用的地方。Stitch 可以导入和导出这份文件。[Google 公开的格式草案](https://github.com/google-labs-code/design.md)允许把颜色、字体等结构化数值和解释设计意图的文字写在一起。取餐页可以补上这样一条规则。

> 等待时，状态文字最大，号码次之。可以取餐后，号码最大，状态仍用文字明确写出。即使看不出颜色变化，也能判断是否该去柜台。

如果接下来用 Codex 改已有项目，我会把两张定稿、导出的 HTML 和这份规则放在一起，再给它一条实现要求。

> 先找到现有的订单详情组件和订单状态接口。用一个取餐组件呈现等待和可取餐两种状态，复用项目已有的字体和按钮。移除演示用的点击切换。补一个测试，验证从详情页返回后仍显示服务端最新状态。

偶尔交接几张图，文件就够用了。需要让编程助手反复读取设计时，还可以了解 Google 提供的 [Stitch MCP 和 SDK](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/)。MCP 是让助手直接调用外部工具的一种协议，初次试用 Stitch 可以跳过这一步。

## 免费额度和使用条件

截至 2026 年 12 月 15 日，[Stitch 首页底部的 FAQ](https://stitch.google.com/) 写明，设计工具目前免费，按天限制点数，每天 **北京时间早上 8 点**重置。剩余点数在设置里查看。官网列出的使用条件是年满 18 岁、所在地区支持 Gemini，提供英文版。

国内读者还需要留意，[Gemini 网页版的地区清单](https://support.google.com/gemini/answer/13575153?hl=en)把中国大陆标为仅限 Workspace。这份清单没有承诺相应账号也能用 Stitch，能否创建项目还要看 Stitch 登录后的提示。

搜索时还可能看到 [Stitch Loop](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-loop/)。这是 Google 在 2026 年 11 月单独公布的实验，面向已经上线的产品，连接代码库和线上指标，提出改动并提交拉取请求供人审核。做上面的取餐原型，用普通的 Stitch 设计画布就够了。

如果手上已经有一张页面，第一次试 Stitch 时可以省掉从头设计的步骤。上传一张脱敏截图，告诉它「保留这一版，再做一版，让顾客一眼知道现在该不该去柜台」。等两版摆到一起，再决定哪一版值得写进代码。
