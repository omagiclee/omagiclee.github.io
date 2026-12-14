+++
date = '2026-12-15T01:17:00+08:00'
draft = false
isCJKLanguage = true
contentLanguage = 'zh-CN'
title = 'Google Stitch 是什么？从设计画布到前端代码'
description = '用 Google Stitch 公开项目 Auralis 认识 AI 界面设计、实时修改和交互原型。对照桌面与手机预览，了解 Figma、HTML 和 DESIGN.md 分别能带走什么。'
summary = '同一个首页，电脑上醒目的大标题，到了手机上却少了几个字母。打开 Google Stitch 的公开画布，看看 AI 如何参与界面设计，以及把页面交给开发前该检查什么。'
categories = ['Vibe Coding']
tags = ['Google Stitch', 'UI 设计', 'Figma', '前端开发']
aliases = ['/posts/vibe-coding/google-stitch/']
+++

[Google Stitch](https://stitch.google.com/) 是 Google Labs 推出的一款 AI 界面设计工具。你可以用一句话描述想做的网页或手机应用，也可以给它一张手绘草图。它会把想法画成可编辑的界面。你能在同一块画布上比较几个版本，把页面连成可点击的原型，最后带走设计稿或前端代码。

如果已经会用 AI 写代码，为什么还要多开一个工具？我在 Stitch 官网看了一个语音产品的首页。电脑上，主标题分成三行，右边还有大片留白。点一下设备图标切到手机预览，标题里最长的单词就被切掉了。

**在同一份设计里，从看整页到查一个单词，只差一次点击。** 这也是我觉得 Stitch 最值得试的地方。

<!--more-->

## 打开 Stitch，第一步做什么

进入 [Stitch 首页](https://stitch.google.com/)，最显眼的是 **Describe your design** 输入框。第一次用，可以先说清楚谁会打开这个页面、他想做什么，以及第一屏必须出现什么。

<a href="home.webp"><img src="home.webp" width="1180" height="775" style="display:block;max-width:100%;height:auto;margin:1.5rem auto .5rem" alt="Stitch 首页的输入框，右下角展开了 Stitch Agent、Speed 和 Balanced 三个选项"></a>

*Stitch 首页。左下角的回形针用来上传参考材料，右下角可以选生成模式或开启语音。本文截图均来自 Stitch 官网，点击可放大。*

比如，想给一款语音合成产品做官网，可以把下面这段作为起点。

> Design a responsive homepage for Auralis, a text-to-speech tool for podcast creators. Let visitors hear a 10-second sample before signing up. Show the sample text, a voice selector and a play button above the fold. Use a calm, editorial style.

这里最有用的要求是「注册前就能试听十秒」。有了这句话，拿到初稿后就有了判断依据。假如第一屏只放了品牌口号和注册按钮，试听要往下滚两屏才能找到，就值得让它再画一版。

手头已经有页面，可以上传脱敏后的截图，点明哪些地方要保留。想边看边改，可以打开麦克风进入 **Live Mode**。Google 在[实时设计演示](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-updates/)里展示了生成过程中的调整，例如页面还在绘制时，就能让它换个排法。

## 一块画布上，为什么会有这么多张首页

从首页的 **Get started with templates** 打开 [Auralis 公开项目](https://stitch.google.com/projects/3907361547178343444)。如果画布只显示一个局部，点击右下角的缩放百分比，选 **Zoom to Fit**，就能看到下面这一排设计。

<a href="versions.webp"><img src="versions.webp" width="1180" height="775" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto .5rem" alt="Auralis 项目缩放至全景，左侧对话正在调整文字对齐，右侧并排摆放多版长网页"></a>

*左边是项目的对话记录，右边是画布。留意各版首屏里出现的波形、彩色光晕和产品界面。*

这个项目的作者在第一条需求里写了字体、颜色、栅格和页面间距。到了截图里的这一轮，只提了一个很小的要求，把文字和容器左边缘对齐。已有页面就在画布上，双方都知道这次要改的是哪一份设计。

Google 把这种边看边改的方式叫作 [Vibe Design](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/)。画布能同时放文字、图片、代码和生成的页面。对我来说，保留多个版本最大的好处是能回头比较。比如一版先展示品牌，另一版先让访客试听，把它们并排放好，哪一版让人更快听见声音就很直观。

## 同一张设计，换到手机上看看

在这个项目里找到标着 **Prototype** 的卡片，双击打开。左侧列出原型包含的页面，右侧工具栏最上方的设备图标可以切换预览。先看桌面版。

<a href="prototype.webp"><img src="prototype.webp" width="1180" height="775" loading="lazy" style="display:block;max-width:100%;height:auto;margin:1.5rem auto .5rem" alt="桌面原型中，Making digital、experiences、sound human 各占一行，两个按钮位于标题下方"></a>

*桌面预览。标题下方是注册和联系销售，播放按钮刚好露在预览窗口底部。*

<figure style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1.5rem;margin:1.75rem 0">
  <a href="phone.webp" style="flex:0 1 220px"><img src="phone.webp" width="278" height="631" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid #8885;border-radius:16px" alt="手机预览中标题分成五行，第三行 experiences 的末尾超出屏幕右侧"></a>
  <figcaption style="flex:1 1 235px;text-align:left;line-height:1.8;color:inherit"><strong>切到 390 像素宽的手机预览</strong><br><br>标题从三行变成五行。第三行的 <em>experiences</em> 依然太长，末尾被右边缘截掉。注册和联系销售都还在，播放按钮已经看不到了。<br><br>这张图截自同一个公开原型。它记录了这份设计在当时预览里的表现。</figcaption>
</figure>

这里有两个不同的问题。单词被截断，属于排版问题。试听入口跑到首屏外，是否要改则取决于产品目标。假如目标就是让访客先听一段声音，我会点 **Remix**，在自己的副本里分两次改。

**先修标题，保留桌面版。**

> Keep the desktop layout and headline copy. On mobile, adjust the heading size and line breaks so every word fits at 360px and 390px. Keep both side margins. Do not clip or truncate the text.

**再试另一种首页。**

> Create a second version. Move the audio sample and play button above the sign-up button. Keep the headline and color palette. Show what the player looks like while playing and when playback fails.

以上提示词是为这篇文章写的练习。截图来自公开模板，我没有登录账号执行这几轮生成。自己试时，可以按 [Stitch 提示词指南](https://discuss.ai.google.dev/t/stitch-prompt-guide/83844)的建议，每次指定要修改的页面和元素，再回到相同宽度复查。

如果需要多页原型，还可以给按钮设置点击区域，连到下一张页面，再点 **Play** 走一遍流程。比如点击「换声音」，选一个新声音，返回播放器，看选择是否保留。这里能验证用户能否找到入口、看懂反馈。真正生成音频、等待接口返回、播放失败后重试，仍要在应用里实现和测试。

## 设计定下来，怎么交给开发

在 Auralis 的画布上选中一张网页，打开右上角的 **Export**。这次我在公开项目里看到了 `.zip`、复制代码和 MCP 等选项。官网 FAQ 还介绍了 Figma 导出，公开模板里我打开的这个面板没有单列 Figma。实际操作时，先看自己项目里有哪些选项。

{{< codex-table label="Stitch 设计稿的几种交付方式" >}}
| 接下来要做什么 | 适合带走什么 | 以 Auralis 为例 |
| --- | --- | --- |
| 在 Figma 继续排版 | 可编辑文字、图层和自动布局 | 换成长标题，检查按钮会不会被挤走 |
| 把页面接进现有网站 | HTML、CSS 和预览截图 | 复用项目里的播放器，检查窄屏换行 |
| 让下一页沿用同一套设计 | `DESIGN.md` | 写清标题字号、边距和主按钮的用途 |
| 让编程助手直接读取设计 | Stitch MCP 连接 | 让助手读取选定页面，再对照现有组件实现 |
{{< /codex-table >}}

偶尔交付一两张页面，下载文件就够了。需要反复在设计和代码之间来回改时，可以用 [Stitch MCP](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/)。MCP 是让 AI 助手调用外部工具的协议。接通后，编程助手可以直接读取 Stitch 里的设计，省去每次改完都要重新导出、上传的麻烦。

还有一份容易被忽略的文件叫 [DESIGN.md](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)。Stitch 可以导入、导出这份用文字记录设计规则的文件。比如把这一页的标题字号抄给下一页，长单词照样可能溢出。更有用的是在字号旁边补一句「窄屏优先保留完整标题和两侧留白，允许字号缩小」。以后做定价页、帮助页，这条规则还能用。

如果只想让同事先看一眼，Google 也提供了[通过 AI Studio 生成分享链接](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-updates/)的路径。分享前把示例数据和素材过一遍，尤其留意上传的截图里有没有客户信息。

## 免费吗？Stitch Loop 又是什么？

截至 2026 年 12 月 15 日，[Stitch 首页的常见问题](https://stitch.google.com/)写明，设计工具目前免费，每日点数有限，剩余额度在设置中查看，每天北京时间早上 8 点重置。官网提供英文版，使用者须年满 18 岁，且所在国家或地区支持 Gemini。能否创建项目，以自己的账号登录结果为准。

[Stitch Loop](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-loop/) 是 Google Labs 在 2026 年 11 月公布的另一项实验。它面向已经上线的产品，可以结合代码库和线上指标提出改进建议，选定方案后再提交代码供团队审查。

这两种工具回答的问题很不一样。想知道「手机上还能不能看见试听按钮」，打开 Stitch 预览就有答案。想知道「把试听按钮移上来，访客真的更愿意试听了吗」，就得等页面上线，看看有多少人实际按下了播放键。
