+++
date = '2026-12-28T19:35:00+08:00'
draft = false
title = 'Decision Model 是什么？从 Jev 到 Gemini Decision'
description = '从 11 秒雪天视频看六种分类方案的推理路径，回顾 Jev 的研发起点及决策模型向视频定位的演进，解析主干网络、评分头、概率校准和多题推理，对比国内外主流产品和开源模型，介绍影像标签选型与业界应用。'
summary = '以 11 秒的雪天视频为例，比较六种分类路线，拆解 Decision Model 的评分过程，并给出影像标注的模型选型建议。'
categories = ['LLMs', '数据飞轮']
tags = ['Decision Model', 'LLMs', 'VLMs', '数据标注', 'IQA']
isCJKLanguage = true
contentLanguage = 'zh-CN'
math = false
+++

## 一、什么是 Decision Model？

**决策模型（Decision Model）** 是一类面向结构化预测的判别式模型。给定输入和问题，模型估计各候选答案的条件概率，据此完成单选、是非判断或有序评分。

候选答案由调用方在推理时指定。同一个模型可以针对同一份输入回答多个问题，每个问题都有自己的候选项或评分标准。

<!--more-->

<link rel="stylesheet" href="decision.css">

### 1.1 Decision Model 应用示例 {#decision-model-应用示例}

以 Google 于 2026 年 12 月 15 日发布的 [Gemini Decision 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/) 为例，从素材库中筛选下雪时有人在室外步行的视频。

<figure class="dm-clip" id="snow-example">
  <video id="snow-walk" controls muted playsinline preload="metadata" poster="snow-cover.jpg" width="1280" height="720" aria-label="魁北克市雪天街景，11 秒无声实拍" aria-describedby="snow-at-1 snow-at-6 snow-at-10">
    <source src="snow-walk.mp4" type="video/mp4">
    <a href="snow-walk.mp4">打开 11 秒的 MP4 视频</a>
  </video>
  <div class="dm-transport" hidden>
    <div class="dm-frames" role="group" aria-label="跳到关键帧">
      <figure>
        <button type="button" data-time="1" title="点击暂停在第 1 秒。几位行人背对镜头往前走。" aria-controls="snow-walk" aria-label="暂停在第 1 秒，近处有行人">
          <img src="moment-1.jpg" alt="" width="384" height="216">
          <span>00:01</span>
        </button>
        <figcaption id="snow-at-1">行人向前走</figcaption>
      </figure>
      <figure>
        <button type="button" data-time="6" title="点击暂停在第 6 秒。白色皮卡亮着尾灯，旁边停着一排车。" aria-controls="snow-walk" aria-label="暂停在第 6 秒，镜头转向停车区">
          <img src="moment-6.jpg" alt="" width="384" height="216">
          <span>00:06</span>
        </button>
        <figcaption id="snow-at-6">停车区（封面）</figcaption>
      </figure>
      <figure>
        <button type="button" data-time="10" title="点击暂停在第 10 秒。行人重新入镜，深色外套衬得雪花格外清楚。" aria-controls="snow-walk" aria-label="暂停在第 10 秒，行人重新入镜">
          <img src="moment-10.jpg" alt="" width="384" height="216">
          <span>00:10</span>
        </button>
        <figcaption id="snow-at-10">行人再次入镜</figcaption>
      </figure>
    </div>
  </div>
  <figcaption>加拿大魁北克市，雪中的行人。截取<a href="https://commons.wikimedia.org/wiki/File:People_walking_during_a_snowstorm_in_Quebec_City.webm">原片</a>开头 11 秒，静音并转为 720p。Wilfredor · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a> · <a href="snow-walk.mp4">单独播放 MP4</a></figcaption>
</figure>
<script src="review.js" defer></script>

[Gemini Decisions API](https://aistudio.google.com/docs/decisions-api#question-types) 支持三种题型。下面用同一段视频各举一例。

<figure class="dm-figure dm-answers">
  <figcaption>三种问题类型与模拟输出</figcaption>
  <div class="dm-qa">
    <div><small>单选 · choice</small><strong>画面中主要的降水类型是什么？</strong></div>
    <div class="dm-lines">
      <div><span>降雪</span><i style="--p:96%"></i><b>96%</b></div>
      <div><span>降雨</span><i style="--p:2%"></i><b>2%</b></div>
      <div><span>无降水</span><i style="--p:1%"></i><b>1%</b></div>
      <div><span>其他</span><i style="--p:1%"></i><b>1%</b></div>
    </div>
  </div>
  <div class="dm-qa">
    <div><small>是非判断 · noul</small><strong>画面中是否有人在室外步行？</strong></div>
    <div class="dm-lines">
      <div><span>是</span><i style="--p:92%"></i><b>92%</b></div>
      <div><span>否</span><i style="--p:8%"></i><b>8%</b></div>
    </div>
  </div>
  <div class="dm-qa">
    <div><small>有序评分 · score</small><strong>远处的景物有多清楚？</strong></div>
    <div class="dm-ratings">
      <span style="--p:12%">12%<i></i>0 分</span>
      <span style="--p:62%">62%<i></i>1 分</span>
      <span style="--p:21%">21%<i></i>2 分</span>
      <span style="--p:4%">4%<i></i>3 分</span>
      <span style="--p:1%">1%<i></i>4 分</span>
    </div>
  </div>
  <div class="dm-note">远景清晰度从 0 到 4 分档。0 分表示几乎看不见远景，2 分能辨认主要轮廓，4 分能看清细节。</div>
</figure>

单选题（`choice`）中，降雪的概率为 96%。是非题（`noul`）中，有人在室外步行的概率为 92%。对于连续镜头，这两个值可以用来筛选候选片段。长视频需要分段判断，片头的雪和片尾的行人可能相隔半小时。

有序评分（`score`）还可以描述远景清晰度。示例中最可能的是 1 分，概率为 62%。五档分值按概率加权，平均为 1.20 分。展开响应还能看到 `confidence` 为 0.82，它反映[各档概率在均分附近有多集中](#score-confidence)。

<details class="dm-api">
<summary>输入 JSON · 一段视频，三道题</summary>

`input` 是共享的视频输入，`questions` 按问题 ID 定义题型和判断标准。下方省略视频的 Base64 编码。<a href="gemini-request.json" download>下载完整请求（含视频，约 5.8 MB）</a>

```json
{
  "model": "gemini-decision-2",
  "input": [
    {"type": "video", "mime_type": "video/mp4", "data": "…"}
  ],
  "questions": {
    "weather": {
      "type": "choice",
      "instructions": "画面中主要的降水类型是什么？",
      "criteria": {
        "snow": "正在下雪",
        "rain": "正在下雨",
        "none": "未见降水，包括只有地面积雪的情况",
        "other": "其他降水或无法判断"
      }
    },
    "pedestrian": {"type": "noul", "instructions": "画面中是否有人在室外步行？"},
    "visibility": {
      "type": "score",
      "instructions": "远处的景物有多清楚？",
      "criteria": [
        "几乎看不见远景",
        "仅能看见模糊的轮廓",
        "能辨认主要轮廓",
        "能辨认部分细节",
        "细节清晰可见"
      ]
    }
  }
}
```

</details>

<details class="dm-api">
<summary>模拟输出 JSON · 三项判断结果</summary>

`answers` 与 `questions` 的问题 ID 一一对应。`usage` 记录 Token 用量。<a href="gemini-response.json" download>下载模拟响应</a>

```json
{
  "answers": {
    "weather": {
      "type": "choice",
      "choice": "snow",
      "probabilities": {"snow": 0.96, "rain": 0.02, "none": 0.01, "other": 0.01},
      "confidence": 0.96
    },
    "pedestrian": {"type": "noul", "noul": 0.92, "confidence": 0.92},
    "visibility": {
      "type": "score",
      "score": 1.2,
      "legend": {
        "0": "几乎看不见远景",
        "1": "仅能看见模糊的轮廓",
        "2": "能辨认主要轮廓",
        "3": "能辨认部分细节",
        "4": "细节清晰可见"
      },
      "probabilities": {"0": 0.12, "1": 0.62, "2": 0.21, "3": 0.04, "4": 0.01},
      "confidence": 0.82
    }
  },
  "usage": {
    "total_input_tokens": 3024,
    "input_tokens_by_modality": [
      {"modality": "text", "tokens": 208},
      {"modality": "image", "tokens": 2816}
    ],
    "total_output_tokens": 0,
    "total_tokens": 3024
  }
}
```

</details>

### 1.2 主流分类技术路线对比 {#主流分类技术路线对比}

要判断这段视频里有没有人撑伞，六种方案分别怎么做？

VLM 指视觉语言模型（Vision-Language Model）。括号内标注典型匹配方式。以 ALBEF 为例，同一个模型既能比较图文向量，也能联合编码图文后打分。

<div class="dm-paths" role="group" aria-label="六种分类流程及新增撑伞判断的处理方式">
  <figure class="dm-path">
    <figcaption>Fixed-Class Classifier</figcaption>
    <div class="dm-flow dm-fixed"><img src="route-fixed.svg" alt="视频片段经过视觉编码器、固定分类头和 softmax，得到各个预设类别的概率。" loading="lazy"></div>
    <p>已有动作分类器只区分「步行、跑步、骑行」。行人可以边走边撑伞，因此要补充撑伞和未撑伞的样本，单独训练一个二分类头。</p>
  </figure>
  <figure class="dm-path">
    <figcaption>Retrieval-based Classification</figcaption>
    <div class="dm-flow dm-retrieval"><img src="route-retrieval.svg" alt="视频编码为向量，在已标注样本库里检索最近邻，由近邻标签投票分类。" loading="lazy"></div>
    <p>给样本库中的视频补上撑伞标签。用 <a href="https://scikit-learn.org/stable/modules/neighbors.html#nearest-neighbors-classification">k-NN</a> 找出与待测视频最相似的 5 个片段。如果其中 4 个标为「有人撑伞」，按多数票就判为「有」。</p>
  </figure>
  <figure class="dm-path">
    <figcaption><span>Contrastive VLM</span> <span>(Bi-Encoder Matching)</span></figcaption>
    <div class="dm-flow"><img src="route-contrastive.svg" alt="CLIP 的双路编码。视频帧和候选描述分别编码，再根据两个向量的余弦相似度排列候选项。" loading="lazy"></div>
    <p>用 <a href="https://proceedings.mlr.press/v139/radford21a.html">CLIP</a>（图像）逐帧比较画面和「有人撑伞」「无人撑伞」两种描述的相似度，再汇总各帧结果。<a href="https://arxiv.org/abs/2208.02816">X-CLIP</a>（视频）还会融合多帧信息，并根据视频内容调整文本表示。</p>
  </figure>
  <figure class="dm-path">
    <figcaption><span>Fusion-based VLM</span> <span>(Cross-Encoder Matching)</span></figcaption>
    <div class="dm-flow"><img src="route-fusion.svg" alt="画面分别与两条候选描述配对。模型在编码过程中融合视觉与文字信息，再给每一对打分。" loading="lazy"></div>
    <p>把画面分别与「有人撑伞」「无人撑伞」配对，选择匹配得分更高的描述。<a href="https://arxiv.org/abs/2107.07651">ALBEF</a>（图像）和 <a href="https://openaccess.thecvf.com/content/CVPR2022/papers/Li_Align_and_Prompt_Video-and-Language_Pre-Training_With_Entity_Prompts_CVPR_2022_paper.pdf#page=5">ALPRO</a>（视频）的匹配分支会在打分前融合视觉和文本信息。</p>
  </figure>
  <figure class="dm-path">
    <figcaption>Generative VLM</figcaption>
    <div class="dm-flow"><img src="route-generative.svg" alt="视频和题目分别处理后进入多模态主干，模型通过自回归解码生成答案文本。" loading="lazy"></div>
    <p>把视频和提示词「视频里有人撑伞吗？请只回答有或没有」交给 <a href="https://arxiv.org/abs/2409.12191">Qwen2-VL</a>。模型生成答案文本，程序从中提取标签。</p>
  </figure>
  <figure class="dm-path">
    <figcaption>Decision Model</figcaption>
    <div class="dm-flow"><img src="route-decision.svg" alt="以专用评分头为例，视频、问题与选项共同进入主干，直接对选项打分并归一化为概率。" loading="lazy"></div>
    <p>在 Gemini Decision 2 的问题列表里加一道是非题「视频里有人撑伞吗？」，程序直接读取回答「是」的概率。图中以专用评分头为例。</p>
  </figure>
</div>

#### 换一个任务，需要重新计算什么？

给一百万段存量视频补上「撑伞」标签，成本很大程度上取决于能否复用已有特征。

<div class="dm-matrix" role="region" aria-label="六种分类技术路线对比，可横向滚动查看" tabindex="0">
<table>
  <thead>
    <tr><th scope="col">对比维度<span aria-hidden="true"> ↔</span></th><th scope="col">Fixed-Class</th><th scope="col">Retrieval</th><th scope="col" title="Contrastive VLM (Bi-Encoder Matching)">Contrastive<br>VLM</th><th scope="col" title="Fusion-based VLM (Cross-Encoder Matching)">Fusion-based<br>VLM</th><th scope="col">Generative<br>VLM</th><th scope="col">Decision<br>Model</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">代表实现</th><td><a href="https://arxiv.org/abs/1512.03385">ResNet</a> 或 <a href="https://arxiv.org/abs/2010.11929">ViT</a><br>加分类头</td><td>k-NN</td><td>CLIP<br>X-CLIP</td><td>ALBEF<br>ALPRO</td><td>Qwen-VL<br>Qwen2-VL</td><td>Jev<br>Gemini Decision</td></tr>
    <tr><th scope="row">分类依据</th><td>固定类别权重</td><td>近邻标签</td><td>图文相似度</td><td>图文匹配度</td><td>生成的答案</td><td>候选项得分</td></tr>
    <tr><th scope="row">类别定义</th><td>训练时</td><td>样本库中</td><td>候选描述中</td><td>候选描述中</td><td>提示词中</td><td>题目和选项中</td></tr>
    <tr><th scope="row">新增类别</th><td>通常要训练</td><td>补标注样本</td><td>增加类别描述</td><td>新增配对</td><td>修改提示词</td><td>修改问题定义</td></tr>
    <tr><th scope="row">零样本分类</th><td>通常不支持</td><td>投票需要样本</td><td>可直接比较</td><td>可逐项匹配</td><td>可直接提问</td><td>可直接提问</td></tr>
    <tr><th scope="row">可复用的特征</th><td>冻结主干输出</td><td>库内样本向量</td><td>图文各自向量</td><td>融合前的特征</td><td>部分视觉特征</td><td>视架构而定</td></tr>
    <tr><th scope="row">图文交互</th><td>无文本输入</td><td>无文本输入</td><td>比较向量时</td><td>编码时融合</td><td>在主干内融合</td><td>可在主干融合</td></tr>
    <tr><th scope="row">逐步解码</th><td>无</td><td>无</td><td>无</td><td>无</td><td>生成时需要</td><td>打分时无需</td></tr>
    <tr><th scope="row">典型输出</th><td>类别概率</td><td>投票结果</td><td>余弦相似度</td><td>匹配得分</td><td>文本或 JSON</td><td>概率或评分</td></tr>
    <tr><th scope="row">一次多问</th><td>预设多个头</td><td>可复用近邻</td><td>批量比较描述</td><td>批量配对打分</td><td>生成多项答案</td><td>按题返回结果</td></tr>
    <tr><th scope="row">适用场景</th><td>固定类别分类</td><td>有标注样本库</td><td>大规模召回</td><td>精排与核验</td><td>开放式分析</td><td>筛选与路由</td></tr>
  </tbody>
</table>
</div>

#### Bi-Encoder 与 Cross-Encoder 如何分工？ {#bi-encoder-与-cross-encoder}

把搜索词从「有人撑伞」换成「有人收伞」，双塔编码器（Bi-Encoder）可以直接复用画面向量。联合编码器（Cross-Encoder）需要将候选画面与新描述一起处理。

{{< codex-table label="Bi-Encoder 与 Cross-Encoder 的区别" compact="true" >}}
| 维度 | Bi-Encoder | Cross-Encoder |
| --- | --- | --- |
| 特征编码 | 图像和文字分别生成向量 | 每对图文生成一个联合表示 |
| 跨模态交互 | 比较向量时 | 编码过程中 |
| 特征预计算 | 图像和文字向量都能提前算好 | 只能预先计算融合前的特征 |
| 换一条描述 | 只需编码新描述，再比较向量 | 每张候选图都要与新描述重新配对打分 |
| 大规模检索 | 可直接查询向量索引 | 对全库逐对打分，成本较高 |
| 典型应用 | 粗筛候选片段 | 精排、核验细节 |
{{< /codex-table >}}

**[先召回，再精排](https://arxiv.org/pdf/2201.12086#page=6)。** 双塔先从 100 万段视频中找出与「有人撑伞」最相似的 100 段，其中可能混入「行人站在遮阳伞旁」的画面。联合编码器只需对这 100 段重新打分，把更符合描述的片段排在前面。

#### 同样是 0.9，能用同一个阈值吗？

不能直接套用。相同的数值可能代表相似度、票数占比或预测概率。

{{< codex-table label="六种分类方案中 0.9 的含义" compact="true" >}}
| 技术路线 | 0.9 的一种可能含义 |
| --- | --- |
| Fixed-Class | 分类头预测「有人撑伞」的概率为 90% |
| Retrieval | 10 个近邻中，9 个标为「有人撑伞」 |
| Contrastive VLM | 画面与「有人撑伞」的向量余弦相似度为 0.9 |
| Fusion-based VLM | 画面与「有人撑伞」的匹配得分为 0.9 |
| Generative VLM | 模型在[生成的回答](#section-3-1)中写出「我有 90% 的把握」 |
| Decision Model | 对「有人撑伞吗？」回答「是」的概率为 90% |
{{< /codex-table >}}

例如，联合编码器若分别给两对输入打分，「有人撑伞」和「无人撑伞」的分数之和未必等于 1。即使拿到的是概率，也要先用自己的标注数据检查校准情况，再定阈值。

## 二、Decision Model 的发展历史

### 2.1 TypeSafe 为什么要做 Jev？ {#section-2-1}

Diogo Almeida 在 [Latent Space 访谈](https://latent.space/p/jev/)中回忆，他预计未来大部分 AI 请求都将由程序发起。**如果调用模型的是程序，它最需要模型返回什么？**

例如，客服系统每收到一封邮件，都要识别异常类型，判断用户是否要求退款。每增加一项判断就训练一个分类器，标注和维护成本很高。让通用语言模型逐字生成整份结果，又会增加每次调用的耗时。

Almeida 的早期实验没有达到上线要求。他后来组建了 TypeSafe。团队在[发布文章](https://typesafe.ai/blog/introducing-system-one-models-and-jev)中提到，一次对比演示促使他们选定了技术路线。给定一份材料和多道选择题，传统做法是逐字生成答案。他们尝试让模型**并行计算每道题各选项的概率**，省去生成答案文本的步骤。

经过两年的非公开研发，TypeSafe 于 **2026 年 9 月 15 日** 开放 Jev 的早期访问，称它为 **System One Model**。开发者在请求里定义题目和候选答案，Jev 按问题 ID 返回结果和概率。

<aside class="dm-origin" aria-label="人物与命名">
  <p><strong>Diogo Almeida</strong> 是 TypeSafe AI 的<a href="https://sequoiacap.com/article/typesafe-the-jevolution">联合创始人</a>，曾在 OpenAI 参与 <a href="https://arxiv.org/abs/2203.02155">InstructGPT</a> 的研究。Jev 是这家公司首款公开发布的模型。</p>
  <p><strong>TypeSafe</strong> 取意于编程中的<a href="https://latent.space/p/jev/">「类型安全」</a>。调用方事先约定答案的类型，程序拿到的就是对应的选项、概率或评分。</p>
  <p><strong>Jev</strong> 得名于经济学家<a href="https://typesafe.ai/blog/introducing-system-one-models-and-jev">威廉·斯坦利·杰文斯（William Stanley Jevons）</a>。团队借用了「杰文斯悖论」的思路。单次判断越便宜，能用上 AI 的场景就越多，总调用量反而可能上升。</p>
  <p id="system-one-model" style="scroll-margin-top:5rem"><strong>System One Model</strong> 中的 <a href="https://typesafe.ai/blog/dont-call-it-a-decision-model">System One</a> 指卡尼曼《思考，快与慢》中的「系统一」。读到「请退回多扣的那笔」就能看出退款意图，属于系统一的快思考。核对交易、查明重复扣款原因，则需要系统二的慢思考。Jev 负责前一种判断。</p>
</aside>

<figure class="dm-figure dm-jev">
  <figcaption>同一类异常，两种用户诉求</figcaption>
  <table>
    <thead>
      <tr><th scope="col">用户邮件</th><th scope="col">异常类型<small>单选题</small></th><th scope="col">明确要求退款？<small>是非题</small></th></tr>
    </thead>
    <tbody>
      <tr><td>同一笔订单扣了两次钱，<strong>能帮我查一下原因吗？</strong></td><td>重复扣款</td><td>否</td></tr>
      <tr><td>同一笔订单扣了两次钱，<strong>请退回多扣的那笔。</strong></td><td>重复扣款</td><td>是</td></tr>
    </tbody>
  </table>
  <div class="dm-note">每封邮件只需一次请求。示例省略了各选项的概率。</div>
</figure>

TypeSafe 还为 Jev 设计了 [RLCD](#section-3-3)，将概率校准纳入训练目标。

### 2.2 从 Jev 到多模态决策模型 {#section-2-2}

随着其他团队推出兼容实现，社区逐渐用 **Decision Model** 统称这类给候选答案打分的模型。2026 年 9 月到 12 月，模型从文本分类扩展到视频事件定位，评测也开始关注概率能否反映真实的正确率。

{{< codex-table label="Decision Model 在 2026 年的技术演进与评测标准" compact="true" >}}
| 2026 年 | 发布方 | 事件 | 核心创新与影响 |
| --- | --- | --- | --- |
| 09-24 | Jared Palmer | **让决策模型在本地运行**<br>[Kev-4B](https://huggingface.co/jaredpalmer/kev-4b) | 冻结 Qwen3.5-4B 的主干权重，训练轻量适配器和指针评分头。评分头逐一比较问题与选项，直接给出匹配分数。开发者可以沿用 Jev 的调用代码，用一张显存为 24 GB 的显卡在本地运行 Kev。 |
| 10-01 | Cloudflare | **把图像纳入判断**<br>[Clef 与 Clef-Flash](https://blog.cloudflare.com/clef-decision-models/) | 在兼容 Jev 接口的基础上加入视觉编码器。处理重复扣款申诉时，模型可以同时读取邮件和支付截图，分别判断「用户在说什么」和「截图能否佐证」。多道题共享材料，各自输出选项概率。 |
| 10-12 | Geuter 等<br>（哈佛大学） | **用现有模型直接评分**<br>[Releasing the Inner Jev](https://arxiv.org/abs/2610.17205v1) | 判断用户是否要求退款，约定 A 代表「否」，B 代表「是」。语言模型先给词表中的每个 Token 打分，再决定输出哪一个。研究者在这两步之间取出 A、B 的分数，[计算选项概率](#lm-head)。在 OpenDecisions 的 2,352 道题上，未经额外微调的 Gemma 4 31B 能力得分为 79.6，Jev 为 80.1。 |
| 10-13 | Artificial Analysis | **发布首版决策模型评测**<br>[Decision Index v1.0](https://artificialanalysis.ai/articles/artificial-analysis-decision-index) | 知识与幻觉、推理、工具调用、安全分类四项各占 25%。工具调用题考查模型能否在直接回答、调用工具、追问和无法回答之间做出选择。首版还比较了各模型的延迟与成本，概率校准单独报告，不计入总分。 |
| 10-22 | OpenAI | **决策接口正式发布**<br>[Decisions API](https://openai.com/index/decisions-api/) | 同一个 GPT-6 Luna 既能生成文本，也能通过决策接口直接返回选项概率或评分。正式版把每次请求的问题上限从 200 道提高到 400 道，并支持缓存重复使用的上下文，减少多次提交相同材料的开销。 |
| 11-08 | Artificial Analysis | **把概率校准纳入评分**<br>[Decision Index v2](https://artificialanalysis.ai/articles/decision-index-v2) | 新的 Decision Score 将答案正误和概率校准共同计入总分，[过度自信的错误会拉低得分](#decision-score)。新增的 AA-Symmetry 还会调换选项顺序，检查模型会不会仅因排列变化就改变判断。 |
| 11-10 | Hugging Face | **统一开源模型的调用方式**<br>[Transformers](https://huggingface.co/blog/decision) | Transformers 增加了专门处理决策任务的入口。开发者可以给一条工单同时设置异常分类、退款意图判断和紧急程度评分。比较支持这些题型的模型时，可以复用同一批工单、问题和评分标准。 |
| 11-11 | Google | **原生支持视频和音频**<br>[Gemini Decision 1](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/) | 同一份视频、音频、图片或文档可供最多 1,000 道独立问题使用。对开头的雪天视频，开发者可以直接上传整段视频，一次拿到降水类型、行人出现概率和远景清晰度评分。 |
| 12-15 | Google | **改进有序评分的置信度**<br>[Gemini Decision 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/) | 有序评分的置信度开始考虑各档概率在均分附近的集中程度。即使两个视频的[平均清晰度评分相同](#score-confidence)，模型也能区分哪一次判断更有把握。 |
| 12-23 | [商汤科技](https://www.sensetime.com/cn/news/sensenova-decision-4b-open-source-20261224-1518) | **定位事件时间和目标位置**<br>[SenseNova Decision 4B](https://huggingface.co/sensenova/SenseNova-Decision-4B) | 在分类与评分之外，模型还可以预测视频事件的起止时间，以及图像中的目标框。查找雪中行人时，先定位「行人重新入镜」的片段，再从关键帧中框出行人，便于复核主体是否清晰。 |
{{< /codex-table >}}

## 三、Decision Model 的技术原理

### 3.1 模型架构与推理流程 {#section-3-1}

回到第一章的雪天视频。回答「画面中是否有人在室外步行？」时，生成式 VLM 和 Decision Model 都在计算条件概率。**关键区别是给定哪些信息、预测什么结果。**

假设生成式 VLM 已经写出「是，我有」，数字 `92` 在这里恰好是一个 Token。下表中，竖线左边是要预测的事件，右边是已知条件。

{{< codex-table label="Generative VLM 与 Decision Model 的条件概率" compact="true" >}}
| 对比项 | Generative VLM | Decision Model |
| --- | --- | --- |
| 预测目标 | 接下来会写出 `92` 吗？ | 有人在室外步行吗？ |
| 条件概率 | P(下一个 Token = `92` ∣ 视频、问题、前文「是，我有」) | P(答案 =「是」∣ 视频、问题、候选项「否」「是」) = 0.92 |
| 输出示例 | 「是，我有 92% 的把握。」 | `"noul": 0.92` |
{{< /codex-table >}}

**生成文本时，92 是被预测的内容。** 仅凭[生成的回答](https://arxiv.org/abs/2305.14975)，无法知道模型当时给 `92` 这个 Token 分配了多大的概率。

**判断是否有人步行时，0.92 是条件概率的值。** 第一章的模拟响应里，模型给「是」分配了 92%，给「否」分配了 8%。

<figure class="dm-figure dm-arch">
  <figcaption>从视频到选项概率 · 单选题推理流程</figcaption>
  <div class="dm-inlets">
    <div class="dm-branch">
      <div class="dm-source">
        <b>Input</b>
        <div class="dm-film">
          <img src="moment-1.jpg" alt="第 1 秒，行人背对镜头向前走" loading="lazy">
          <img src="moment-6.jpg" alt="第 6 秒，画面中以车辆为主" loading="lazy">
          <img src="moment-10.jpg" alt="第 10 秒，行人再次入镜" loading="lazy">
        </div>
        <small>第 1、6、10 秒</small>
      </div>
      <div class="dm-stage"><b>Visual Encoder</b><small>提取画面特征</small></div>
    </div>
    <div class="dm-branch">
      <div class="dm-source">
        <b>Questions</b>
        <span>画面中是否有人在室外步行？</span>
        <small>A　否　　 B　是</small>
      </div>
      <div class="dm-stage"><b>Token Embedding</b><small>分词后转成文本向量</small></div>
    </div>
  </div>
  <div class="dm-join" aria-hidden="true"></div>
  <div class="dm-readout">
    <div class="dm-backbone"><b>Backbone</b><span>结合画面、问题和候选项，计算各位置的特征</span></div>
    <div class="dm-hidden"><b>Hidden States</b><span>主干最后一层输出的一组隐藏向量 H</span><small>每个输入位置对应一个向量</small></div>
    <div class="dm-head"><b>Scoring</b><span>评分模块读取 H，给本题的候选项打分</span><small>A（否）= 0　　B（是）= 2.44</small></div>
    <div class="dm-softmax"><b>Softmax</b><span>在本题的选项内将分数归一化</span></div>
    <div class="dm-probs"><b>Probabilities</b><span>A（否）≈ 8%　　B（是）≈ 92%</span></div>
  </div>
  <div class="dm-note">以多模态 Transformer 回答单选题为例。分数为演算示例，不代表 Gemini 的内部实现。</div>
</figure>

**主干网络（Backbone）负责特征提取与上下文建模。** 视频帧和文本经过编码后形成一串输入。主干网络结合上下文，为序列中的每个位置输出一个隐藏向量。把这些向量按位置排成一张表，就得到隐藏状态矩阵 H。

**评分模块把隐藏向量转换成选项分数。** 假设输入有 128 个位置，每个向量有 1,024 个数，H 就有 128 行、1,024 列。评分模块从 H 中读取与行人题有关的向量，算出两个原始分数（logits），分别对应「否」和「是」。

**Softmax 将原始分数转换为概率。** 对每项分数取指数，再计算各项占总和的比例。

<figure class="dm-figure dm-math">
  <figcaption>P(是) = 11.47 ÷ 12.47 ≈ 92%</figcaption>
  <div class="dm-row dm-label"><span>本题选项</span><span>原始分数</span><span>取指数</span><span>概率</span></div>
  <div class="dm-row"><strong>A　否</strong><span>0</span><span>1.00</span><b>8%</b></div>
  <div class="dm-row"><strong>B　是</strong><span>2.44</span><span>11.47</span><b>92%</b></div>
</figure>

### 3.2 评分模块如何连接主干网络？ {#section-3-2}

**评分模块从 H 中读取哪些向量？怎样用它们给选项打分？** 为了比较不同模型，先把视频内容写成一句话。

> 雪花飘落，两名行人走过露天停车场。<br>
> 有人在室外步行吗？　A　否　　B　是

程序在拼接输入时记录题目和选项的位置。每个位置对应 H 的一行，评分模块据此取出所需的向量。下图高亮显示每种评分方式直接读取的位置。

<figure class="dm-figure dm-heads">
  <figcaption>评分模块从 H 的哪些位置取值？</figcaption>
  <fieldset class="dm-picker" aria-label="选择评分方式">
    <label><input type="radio" name="dm-head-mode" value="lm" aria-controls="flow-lm" checked><span>LM Head</span></label>
    <label><input type="radio" name="dm-head-mode" value="linear" aria-controls="flow-linear"><span>Linear Head</span></label>
    <label><input type="radio" name="dm-head-mode" value="pointer" aria-controls="flow-pointer"><span>Pointer Head</span></label>
    <label><input type="radio" name="dm-head-mode" value="label" aria-controls="flow-label"><span>Label Matching</span></label>
    <label><input type="radio" name="dm-head-mode" value="joint" aria-controls="flow-joint"><span>Transformer Head</span></label>
  </fieldset>
  <div class="dm-track" id="flow-lm">
    <b>Nemotron · LM Head</b>
    <div class="dm-slot-title">主干输出 H <small>高亮表示直接读取的位置</small></div>
    <div class="dm-slots"><span>材料</span><span>问题</span><span>A 否</span><span>B 是</span><strong>作答位</strong></div>
    <div class="dm-chain"><div>取作答位置<br>的向量</div><div>计算词表<br>中各项得分</div><div>取出 A、B<br>两项分数</div></div>
    <p>取 H 的一行，先为整个词表打分，再选出 A 和 B。</p>
  </div>
  <div class="dm-track" id="flow-linear">
    <b>Decider · Linear Head</b>
    <div class="dm-slot-title">主干输出 H <small>高亮表示直接读取的位置</small></div>
    <div class="dm-slots"><span>材料</span><span>问题</span><span>A 否</span><span>B 是</span><strong>题末标记</strong></div>
    <div class="dm-chain"><div>取题末标记<br>的向量</div><div>小型线性层</div><div>A、B 的<br>编号分数</div></div>
    <p>也取 H 的一行，但输出层只为预设的答案编号打分。</p>
  </div>
  <div class="dm-track" id="flow-pointer">
    <b>Kev · Pointer Head</b>
    <div class="dm-slot-title">主干输出 H <small>高亮表示直接读取的位置</small></div>
    <div class="dm-slots"><span>材料</span><span>问题</span><strong>A 末尾</strong><strong>B 末尾</strong><strong>题末</strong></div>
    <div class="dm-chain"><div>取题末向量<br>和选项向量</div><div>分别投影<br>逐项匹配</div><div>A、B 的<br>匹配分数</div></div>
    <p>这道二选一题共取三行，同一个问题向量分别和两个选项向量比较。</p>
  </div>
  <div class="dm-track" id="flow-label">
    <b>GLiClass · Label Matching</b>
    <div class="dm-slot-title">主干输出 H <small>高亮表示直接读取的位置</small></div>
    <div class="dm-slots"><strong>标签 A</strong><strong>标签 B</strong><strong>材料</strong></div>
    <div class="dm-chain"><div>按区间<br>汇总向量</div><div>逐一匹配<br>材料和标签</div><div>各标签的<br>匹配分数</div></div>
    <p>先汇总出材料向量和每个标签的向量，再计算它们的匹配程度。</p>
  </div>
  <div class="dm-track" id="flow-joint">
    <b>Clef · Transformer Head</b>
    <div class="dm-slot-title">主干输出 H <small>高亮表示直接读取的位置</small></div>
    <div class="dm-slots"><strong>材料</strong><strong>天气题</strong><strong>选项</strong><strong>行人题</strong><strong>选项</strong></div>
    <div class="dm-chain"><div>读取整张 H</div><div>提取证据<br>联合打分</div><div>每题一组<br>选项分数</div></div>
    <p>用完整序列为多道题提供证据，每道题的选项单独归一化。</p>
  </div>
  <div class="dm-note">图中按内容分组，每格可对应一个或多个位置。不同模型使用各自的输入模板。</div>
</figure>

#### 3.2.1 读取一个位置，给答案编号打分 {#lm-head}

**只读题末的一行，模型怎么知道有人在室外步行？** 主干在计算题末向量时，已经通过注意力机制读取了前文。这个向量可以同时包含「走过」所描述的动作和「露天停车场」所描述的场景。评分头读取这一行，就能利用这两条线索。

**LM Head · 保留词表输出层。** [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/blob/main/modeling_nemotron_decision.py#L664) 从 H 中取出每道题指定作答位置的一行。原有的语言模型输出层将这个向量映射为整个词表的分数。程序再按 A、B 的 Token ID 取出两项分数，在两项之间做 Softmax。

假设 A、B 各占一个 Token。若对整个词表做 Softmax，A 占 4%，B 占 46%，其他 Token 合计占 50%。把答案限定在 A、B 之间，[重新归一化](https://arxiv.org/html/2610.17205v1)就能得到「是」的概率。

<div class="dm-option-math">P(是) = 46% ÷ (4% + 46%) = <strong>92%</strong></div>

<span id="linear-head"></span>**Linear Head · 只给答案编号打分。** [Perplexity Decider v1.3](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider) 在每道题的选项后放置一个特殊标记，线性评分头只读这个位置的向量。团队从词表输出层中取出 A、B、C 等编号对应的权重，用它们初始化一个更小的线性层，再继续训练。

**这两种输出层都可以用线性变换实现，区别在于给多少个目标打分。** 假设每行有 1,024 个数，词表有 10 万个 Token。上面的 LM Head 要算出 10 万个分数。如果专用线性头只支持 A 和 B，它只需要两组长度为 1,024 的权重，就能算出两个分数。

<details class="dm-dotmath">
  <summary>算一遍线性评分头，看看 0 和 2.44 从哪里来</summary>
  <p>为了方便手算，把题末向量缩小到两个数 [1, 2]，忽略偏置。每个编号有一组权重。将对应的数字相乘再相加，就得到该编号的分数。</p>
  <div>A（否）权重 [−2, 1]　→　1 × (−2) + 2 × 1 = <b>0</b></div>
  <div>B（是）权重 [0.44, 1]　→　1 × 0.44 + 2 × 1 = <b>2.44</b></div>
  <p>这些数字是演算示例。两个分数接着进入 <a href="#section-3-1">3.1 节的 Softmax</a>，得到约 8% 和 92%。</p>
</details>

#### 3.2.2 读取多个位置，逐一匹配候选项 {#decision-head}

**Pointer Head · 比较问题和每个选项。** [Kev-4B](https://huggingface.co/jaredpalmer/kev-4b) 从 H 中取出本题结束位置的向量，以及每个选项结束位置的向量。对于这道二选一的题，评分头一共读取三行。

<div class="dm-figure dm-match">
  <div class="dm-match-row"><span>本题向量</span><span>「否」向量</span><b>A 的分数</b></div>
  <div class="dm-match-row"><span>本题向量</span><span>「是」向量</span><b>B 的分数</b></div>
  <div class="dm-note">两次比较使用同一个问题向量和同一套评分参数。</div>
</div>

[Kev 的实现](https://github.com/jaredpalmer/kev/blob/main/kev/model.py#L186-L202) 先分别对问题向量和选项向量做线性变换，再计算缩放点积。增加「无法判断」这个选项时，主干会为它生成新的表示，评分头再用同样的方法多算一个匹配分数。

<span id="lightweight-encoder"></span>**Label Matching · 比较材料和标签。** [GLiClass](https://arxiv.org/html/2508.07662v1) 的单编码器版本可以用两个完整的标签来表达选项 A 和 B，分别是「没有人在室外步行」和「有人在室外步行」。评分模块把属于同一段文字的多行向量汇总成一个向量，这一步叫作池化（Pooling）。例如，可以把材料对应的各行取平均，再把得到的材料向量分别与两个标签向量做点积，得到两项分数。

#### 3.2.3 读取整个序列，联合处理多道题 {#joint-head}

**Transformer Head · 让各题从材料中提取证据。** [Cloudflare Clef](https://huggingface.co/Cloudflare/clef) 把主干最后一层的整张 H 交给一个小型 Transformer。假设同时问「在下雪吗？」和「有人在室外步行吗？」，它会用到三类信息。

1. **题目和选项。** 根据每段文字的起止位置，对相应的隐藏向量取平均，得到每道题和每个选项的表示。
2. **材料中的证据。** 评分头根据题目和选项，通过注意力从整张 H 中读取相关信息。天气题可以关注「雪花飘落」，行人题可以关注「走过露天停车场」。
3. **题目之间的联系。** 评分头联合处理各题的信息，再给每个选项打分。[每道题分别计算概率](https://huggingface.co/Cloudflare/clef/blob/main/joint_schema_model.py#L326)。两道是非题会得到两组概率，每组各自加起来等于 1。

#### 3.2.4 评分方式如何选择？ {#implementation-choice}

[公开的 Decision Model](https://arxiv.org/abs/2611.39674) 常复用预训练主干。选择评分方式时，可以先看推理环境允许读取什么、是否有条件训练新模块。

{{< codex-table label="评分模块与主干的连接方式及选型" >}}
| 评分方式 | 从主干读取什么 | 如何得到分数 | 适用条件 |
| --- | --- | --- | --- |
| LM Head | 每题一个作答位置 | 提取答案编号的分数 | 能读取词表分数，想先验证任务 |
| Linear Head | 每题一个标记位置 | 线性层为各编号打分 | 可以训练评分头，希望减少词表计算 |
| Pointer Head | 题末与各选项末尾 | 逐项比较问题与选项 | 选项随题目变化，需要逐项匹配 |
| Label Matching | 材料与各标签的区间 | 池化后计算匹配度 | 以短文本和自然语言标签做批量分类 |
| Transformer Head | 完整序列 | 提取证据，联合打分 | 多题共用材料，需结合多处证据 |
{{< /codex-table >}}

**换主干时，原来的评分头能直接复用吗？** 如果新主干输出的向量长度从 1,024 变成 2,048，原来的线性层就接不上。即使维度相同，两个模型学到的特征也可能不同。实际迁移时要核对输入模板和取向量的位置，用标注数据验证效果，必要时重新训练评分头。

### 3.3 决策模型如何学习给选项打分？ {#section-3-3}

模型判断画面中的行人在步行，给出 80% 的概率。人工标注也是「步行」。训练时，这个 80% 应该调高还是调低？**即使选对了答案，不同的训练目标也可能给出相反的调整方向。**

#### 3.3.1 用标注答案做监督微调 {#supervised-finetuning}

[Perplexity](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider) 把数百个公开数据集里的情感分析、意图识别、事实核查等任务改写成选择题。模型看到材料、问题和候选项。训练程序另外保存正确答案，用来衡量模型预测得有多准。

如果正确答案总在 A 位，模型只记位置也能拿高分。训练 [Kev-4B](https://huggingface.co/jaredpalmer/kev-4b#training-procedure) 时，研究者随机打乱选项，还会为部分单选题构造一对样本，分别保留和移除正确选项。下面用中文示意。

> 材料　雪花飘落，两名行人走过露天停车场。<br>
> 问题　行人在做什么？

{{< codex-table label="训练样本示意，同一段材料下改变选项顺序和内容" compact="true" >}}
| 训练样本 | A | B | C | 正确选项 |
| --- | :---: | :---: | :---: | :---: |
| 原题 | 步行 | 跑步 | 以上都不是 | **A** |
| 交换位置 | 跑步 | 步行 | 以上都不是 | **B** |
| 替换选项 | 跑步 | 骑车 | 以上都不是 | **C** |
{{< /codex-table >}}

前两题都应选「步行」，交换选项后，正确编号从 A 变成了 B。第三题里没有「步行」，模型应该改选 C。

**训练程序怎样调整参数？** 以第一行为例，训练程序根据三个选项的预测概率和正确答案 A 计算[交叉熵损失](https://github.com/jaredpalmer/kev/blob/main/kev/train.py#L34-L44)。给正确选项 A 的概率越低，损失越大。程序通过反向传播计算各个参数对损失的影响，优化器据此调整可训练参数。

**主干也要一起训练吗？** [Kev-4B](https://huggingface.co/jaredpalmer/kev-4b#model-details) 固定主干的原始权重，只训练[指针评分头](#decision-head)和插入主干的[低秩适配器（LoRA）](https://arxiv.org/abs/2106.09685)。[Decider v1.3](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider) 先对 27B 模型做全量微调，同时更新主干和评分头，再用 LoRA 分别适配特定领域和视觉任务。

#### 3.3.2 知识蒸馏与软标签 {#decision-distillation}

Perplexity 先训练 27B 的 Decider，再用它作教师，训练 4B 的学生模型 [Decider Flash v1.3](https://huggingface.co/perplexity-ai/pplx-decider-flash-v1.3)。只标出正确选项的是**硬标签**，教师给出的整组概率是**软标签**。

沿用「步行、跑步、以上都不是」这三个选项，把输入换成一张动作模糊的街拍照片。假设标注员和教师模型都选「步行」，下表用模拟值比较两种训练目标。

{{< codex-table label="同一次预测在硬标签和软标签下的调整方向" compact="true" >}}
| 概率分布 | 步行 | 跑步 | 以上都不是 |
| --- | :---: | :---: | :---: |
| 学生当前预测 | **80%** | 15% | 5% |
| 硬标签目标 | **100%** | 0% | 0% |
| 软标签目标 | **60%** | 35% | 5% |
{{< /codex-table >}}

- **硬标签监督。** 把「步行」从 80% 调到 90%，这道题的交叉熵损失就会下降。
- **软标签蒸馏。** [Decider Flash 的训练](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider)用 KL 散度衡量学生与教师的概率分布差异。这里学生把「步行」的概率调低、把「跑步」的概率调高，反而更接近教师。教师为「跑步」保留了 35% 的概率，单看正确答案就丢掉了这条信息。

#### 3.3.3 概率校准与强化学习 {#decision-rlcd}

[TypeSafe](https://typesafe.ai/blog/introducing-system-one-models-and-jev) 把 Jev 的训练目标之一称为 RLCD（Reinforcement Learning for Calibrated Decisions），希望预测概率能反映判断的可靠程度。其[创始人访谈](https://latent.space/p/jev/)说明了训练目标，未披露具体的奖励公式。

[Cloudflare 公布的 Clef 训练方案](https://blog.cloudflare.com/clef-decision-models/)展示了两种不同的反馈。

- **用损失衡量概率误差。** Clef 在交叉熵之外加入 Brier 损失，用预测概率与实际结果之间的平方误差来惩罚过度自信的错误。假如画面里没有行人，给「有人」99% 的概率比给 55% 受到的惩罚更大。
- **按任务规则给予奖励。** Clef 还用强化学习鼓励模型做出更符合评分规则的判断。假设远景清晰度的标注为 2 分，模型预测 1 分，虽然没选中正确档位，仍可获得相邻档的部分奖励。同一份材料的多道题全部答对，也会获得额外奖励。

### 3.4 置信度与概率校准 {#section-3-4}

**置信度**描述模型对这一次判断有多大把握。**概率校准**关心的是，在模型给出相近概率的一批样本中，预测概率与实际发生频率是否吻合。

#### 3.4.1 预测不确定性 {#score-confidence}

**清晰度均分都是 2 分，为什么置信度不同？** 沿用第一章的 0～4 分量表，0 分表示几乎看不见远景，4 分表示细节清晰。下面两段视频的模拟评分分布不同。

<figure class="dm-figure dm-explain dm-spread-example">
  <figcaption>两段视频的清晰度评分分布</figcaption>
  <table>
    <thead><tr><th scope="col">清晰度等级</th><th scope="col">视频 A</th><th scope="col">视频 B</th></tr></thead>
    <tbody>
      <tr><th scope="row">0 分</th><td><span style="--p:0%">0%</span></td><td><span style="--p:50%">50%</span></td></tr>
      <tr><th scope="row">1 分</th><td><span style="--p:25%">25%</span></td><td><span style="--p:0%">0%</span></td></tr>
      <tr><th scope="row">2 分</th><td><span style="--p:50%">50%</span></td><td><span style="--p:0%">0%</span></td></tr>
      <tr><th scope="row">3 分</th><td><span style="--p:25%">25%</span></td><td><span style="--p:0%">0%</span></td></tr>
      <tr><th scope="row">4 分</th><td><span style="--p:0%">0%</span></td><td><span style="--p:50%">50%</span></td></tr>
    </tbody>
    <tfoot>
      <tr><th scope="row">加权平均分</th><td>2 分</td><td>2 分</td></tr>
      <tr><th scope="row">最高单档概率</th><td>50%</td><td>50%</td></tr>
    </tfoot>
  </table>
</figure>

**视频 A 最可能得 2 分，视频 B 得 2 分的概率却是 0%。** 对视频 B，模型把一半概率分给「几乎看不见远景」，另一半分给「细节清晰」。这两个极端判断的平均值恰好是 2 分。

按 [Google 的置信度定义](https://aistudio.google.com/docs/decisions-api#confidence)，Gemini Decision 1 取最高单档概率，两段视频的置信度都是 50%。Gemini Decision 2 还会看各档概率在均分附近有多集中，因此视频 A 的置信度更高。

#### 3.4.2 概率校准 {#probability-calibration}

**模型预测有 90% 的概率在下雪，实际有多少片段在下雪？** 把预测概率相近的片段分成一组，比较组内平均预测概率和人工确认的降雪比例。两者越接近，这一组的概率校准得越好。

{{< codex-table label="分桶验证降雪概率的校准情况，数据为模拟值" compact="true" >}}
| 时段 | 样本数 | 平均预测 | 实际降雪 | 判断 |
| --- | ---: | ---: | ---: | --- |
| 白天 | 800 | 90% | 760 条，95% | 低估 5 个百分点 |
| 夜晚 | 200 | 90% | 140 条，70% | 高估 20 个百分点 |
| 合计 | 1,000 | 90% | 900 条，90% | 整体吻合 |
{{< /codex-table >}}

这组模拟数据里，白天少估了 40 条，夜晚多估了 40 条，合计时恰好抵消。**整体的 90% 看起来很准，但夜间每 10 条里有 3 条没在下雪。** 实际评估还要在其他概率区间重复检查。

#### 3.4.3 校准评估与 Decision Score {#decision-score}

**同样答对 6 道题，为什么得分不同？** Decision Index v2 的 Decision Score 同时考虑答案正误和模型给所选答案的概率。答对时越有把握，得分越高。答错时越有把握，得分越低。

给两个模型看同样的 10 段视频，逐段判断是否有人步行。它们都答对 6 道、答错 4 道。假设模型 A 每次给自己所选的答案 60% 的概率，模型 B 每次都给 90%。

<figure class="dm-figure dm-explain dm-score-example">
  <figcaption>两种置信度下的单题得分与平均分</figcaption>
  <table>
    <thead><tr><th scope="col">Decision Score</th><th scope="col">模型 A</th><th scope="col">模型 B</th></tr></thead>
    <tbody>
      <tr><th scope="row">每题置信度</th><td>60%</td><td>90%</td></tr>
      <tr><th scope="row">每答对一题</th><td>92 分</td><td>99.5 分</td></tr>
      <tr><th scope="row">每答错一题</th><td>32 分</td><td>9.5 分</td></tr>
    </tbody>
    <tfoot><tr><th scope="row">10 题平均分</th><td>68 分</td><td>63.5 分</td></tr></tfoot>
  </table>
  <details>
    <summary>查看这两组分数的计算过程</summary>
    <p>按 <a href="https://artificialanalysis.ai/articles/decision-index-v2">Artificial Analysis 的公式</a>，用 p 表示模型给所选答案的概率。答对时得 100 − 50 × (1 − p)² 分，答错时得 50 × (1 − p²) 分。</p>
    <div>模型 A　(6 × 92 + 4 × 32) ÷ 10 = <b>68</b></div>
    <div>模型 B　(6 × 99.5 + 4 × 9.5) ÷ 10 = <b>63.5</b></div>
  </details>
</figure>

在答对的 6 道题上，模型 B 比 A 多得 45 分。在答错的 4 道题上，模型 B 却少得 90 分。**模型 B 每次都有 90% 的把握，实际只答对了 60%。这份过度自信让它平均每题少得 4.5 分。**

比较模型的综合表现可以看 Decision Score。要找出模型在哪些场景过于自信，还要像上一节那样分组检查。

#### 3.4.4 概率校准方法 {#temperature-scaling}

如果模型普遍过于自信，可以用[温度缩放（Temperature Scaling）](https://proceedings.mlr.press/v70/guo17a.html)调整概率。在独立的校准集上拟合一个正数 T，把各选项的原始分数都除以 T，再做 Softmax。T 大于 1 时，概率分布更平缓。T 小于 1 时，概率分布更集中。

以 [3.1 节的行人判断](#section-3-1)为例，假设 T = 2，「否」和「是」的原始分数从 0 和 2.44 变成 0 和 1.22。「是」的概率从 92% 降至约 77%，仍然排在第一位。**温度缩放改变概率的集中程度，保留选项的排序。**

[降雪示例](#probability-calibration)中，白天和夜晚的偏差方向相反。用同一个 T 同时调整两组预测，很难兼顾两者。校准后还要在独立测试集上分组验证，再根据漏检和误报的代价设置人工复核门槛。

### 3.5 多题推理如何节省计算？ {#section-3-5}

[第一章的模拟响应](#decision-model-应用示例)里，天气、行人、远景清晰度三道题都有答案，为什么 `total_output_tokens` 却是 0？

#### 3.5.1 非自回归评分为什么能并行？ {#parallel-scoring}

**能否并行，取决于计算第二个答案时，是否需要把第一个答案当作输入。**

用 X 表示视频、三道题和各自的选项。假设让生成式 VLM 依次写出降水类型、是否有人步行、最可能的清晰度等级。把回答简化为「雪」「是」「1」三个 Token，忽略分隔符。

[自回归生成](https://arxiv.org/html/1706.03762v7#S3)时，模型读完 X 就能同时给词表里的「雪」和「是」打分。此时 P(是 ∣ X) 表示**回答以「是」开头的概率**。行人题排在第二位，模型得先选出「雪」，再把它作为输入，才能算出下一步写「是」的概率 P(是 ∣ X, 雪)。

**非自回归评分可以提前为每道题指定一个作答位置。** 以 [Decider 的线性评分头](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider)为例，程序在输入中给每道题的选项后加一个标记。主干处理完输入，[隐藏状态矩阵 H](#section-3-2) 里就有了三个标记对应的向量。按题目顺序取出这三行，就可以一起打分。

{{< codex-table label="三道题的自回归生成条件与非自回归评分位置" compact="true" >}}
| 题目 | 自回归生成 | 非自回归评分 |
| --- | --- | --- |
| 天气 | P(雪 ∣ X) | 第 1 行 → 4 个分数 |
| 行人 | P(是 ∣ X, 雪) | 第 2 行 → 2 个分数 |
| 清晰度 | P(1 ∣ X, 雪, 是) | 第 3 行 → 5 个分数 |
{{< /codex-table >}}

评分头用一次矩阵乘法就能算出这三行对应的分数，再按题目保留有效选项。**行人题的分数只需用到第二行向量和评分头的权重，无需等天气题选出「雪」。**

[Gemini Decision 2](https://docs.cloud.google.com/gemini/platform/models/gemini/decision) 在一次预填充（Prefill，即处理输入的阶段）中完成多题评分。服务端把算出的结果组装成 JSON，模型没有逐个生成这段文本，所以 `total_output_tokens` 为 0。

[Gemini 还会隔离各道题的输入](https://aistudio.google.com/docs/decisions-api#multiple-questions)。行人题可以读取视频，却看不到天气题的题干或答案。因此筛选雪中行人时，要把两个条件写进同一道题，直接问「下雪时是否有人在室外步行？」

#### 3.5.2 同一句话为什么有时要编码两次？ {#shared-encoding}

两道题可以同时打分，主干仍可能把同一份材料读两遍。**为什么原文完全一样，算出来的向量却可能不同？**

> [原文](#section-3-2)　雪花飘落，两名行人走过露天停车场。<br>
> 天气题　在下雪吗？<br>
> 行人题　有人在室外步行吗？

以「走过」为例。主干更新这个词的向量时，会通过[注意力机制](https://arxiv.org/html/1706.03762v7#S3.SS2)汇总其他位置的信息。注意力掩码（Attention Mask）规定哪些位置可以参与计算，模型再给这些位置分配权重。

[NVIDIA Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16#attention-layouts) 支持两种编码方式。两者的区别在于，题目中的词能否参与「走过」这个位置的计算。

<figure class="dm-figure dm-encoding">
  <figcaption>同一段文字，两道独立问题</figcaption>
  <div class="dm-mode">
    <b>逐题编码 · Unpacked</b><small>材料编码 2 次</small>
    <div class="dm-map">
      <span>原文副本</span><i>↔</i><span>天气题</span><i>→</i><b>降雪概率</b>
      <span>原文副本</span><i>↔</i><span>行人题</span><i>→</i><b>步行概率</b>
    </div>
  </div>
  <div class="dm-mode">
    <b>共享编码 · Packed</b><small>材料编码 1 次</small>
    <div class="dm-map">
      <span class="dm-once">共享材料</span><i>→</i><span>天气题</span><i>→</i><b>降雪概率</b>
      <i>→</i><span>行人题</span><i>→</i><b>步行概率</b>
    </div>
  </div>
  <div class="dm-note">箭头表示信息流向。逐题编码时，题目也会影响材料向量。</div>
</figure>

**逐题编码。** 第一份输入里，「走过」可以读取天气题中的「下雪」。第二份输入里，它可以读取行人题中的「步行」。参与加权汇总的内容不同，同一个词就可能得到不同的向量。直接复用第一份向量，会把天气题对材料的影响带进行人题。

**共享编码。** 掩码阻止材料中的位置读取题目。「走过」在每一层都只能从原文获取信息，两道题可以复用同一份计算结果。反过来，题目仍能读取材料。天气题可以给「雪花飘落」更高的权重，行人题可以给「走过」更高的权重。

这也解释了共享编码的代价。**输入和模型权重都没变，材料向量却可能变了，最终的选项概率也可能跟着变。**

<details class="dm-dotmath">
  <summary>如果让材料同时读取两道题，还能共享吗？</summary>
  <p>可以。<a href="https://huggingface.co/perplexity-ai/pplx-decider-v1.3#several-questions-in-one-request">Decider v1.3 的 <code>isolated</code> 模式</a>就让材料读取本次请求的所有题目，再由各题共享这份表示。代价是增删天气题可能改变材料向量，进而影响行人题的答案。</p>
  <p>Perplexity 在自己的样本上比较了这种模式和默认的逐题编码模式 <code>separate</code>，有 1.5%～2.2% 的题目首选答案发生变化。这个比例只衡量答案是否改变，无法说明哪种模式更准确。</p>
</details>

#### 3.5.3 共享编码能提速多少？ {#decision-throughput}

[NVIDIA Dynamo 的单卡实测](https://docs.nvidia.com/dynamo/dev/recipes/nemotron-3-5-decision#reference-measurements)中，每次请求包含一份 4,096 个 Token 的合成文本和 8 道四选一题。测试保持 64 个并发请求，关闭前缀缓存。下表对比每秒完成的题数，最后一列为共享编码与逐题编码的吞吐量之比。

{{< codex-table label="Nemotron 3.5 Decision 8B 单卡吞吐量对比，单位为题每秒" compact="true" >}}
| GPU 与精度 | 逐题编码 | 共享编码 | 倍数 |
| --- | ---: | ---: | ---: |
| GB300 · NVFP4 | 40.26 | 239.30 | 5.94 倍 |
| RTX PRO 6000 · NVFP4 | 10.13 | 61.34 | 6.06 倍 |
| H100 · BF16 | 8.83 | 56.68 | 6.42 倍 |
{{< /codex-table >}}

以 GB300 为例，吞吐量达到原来的 **5.94 倍**。整次请求的中位延迟从 12.64 秒降至 2.05 秒。这组测试只衡量特定负载下的推理性能，未比较两种模式的准确率。

[Pondhouse Data 的另一项测试](https://www.pondhouse-data.com/blog/nvidia-nemotron-3-5-decision-tutorial)给同一张工单提了三道题。模型判断「需要紧急处理」的概率，逐题编码时为 98.76%，共享编码时为 94.97%。假设自动升级的门槛为 97%，**模型两次都倾向于「是」，只有逐题编码的结果会触发升级。** 因此，切换推理模式时还要用业务样本复核原有阈值。

## 四、模型评测与应用

### 4.1 评测基准 {#section-4-1}

<span id="decision-benchmarks"></span>**AA Decision Index** 衡量通用决策能力，**Vision Public** 是 [Decision Index Vision](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard) 中 11 项公开图像测试的加权总分。两者都采用百分制，分数不能直接比较。

{{< codex-table label="AA Decision Index 与 Vision Public 的评测范围、计分方式和适用任务" compact="true" >}}
| 维度 | [AA Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index) | [Vision Public](https://github.com/apolinario/decision-index/blob/main/docs/vision.md) |
| --- | --- | --- |
| 评测内容 | 文档处理、知识、推理、工具调用和决策一致性 | 静态图片中的物体与空间关系、图文匹配、图表阅读、文档抽取和界面理解 |
| 计分方式 | 5 项用 [Decision Score](#decision-score) 衡量答案正误与概率校准，另 1 项衡量决策一致性 | 先扣除随机猜测对各项准确率的影响，再加权汇总。概率校准不计分 |
| 适合初筛 | 工单分流、文档抽取、Agent 工具选择 | 图片分类、图文匹配、截图理解 |
{{< /codex-table >}}

<details class="dm-api" id="aa-benchmark-mix">
<summary>AA Decision Index v2.1 的 6 项测试及权重</summary>

{{< codex-table label="AA Decision Index v2.1 的六项测试、任务和权重" compact="true" >}}
| 评测集 | 模型需要完成的任务 | 权重 |
| --- | --- | :---: |
| AA-Paperclip | 阅读简历、票据和论文，完成判断与信息抽取。每份文档的 15 题全部答对才算正确 | 30% |
| EvalSafe-O*NET-AA | 根据工作文档完成业务判断 | 15% |
| AA-Omniscience-Decision | 回答知识问题，在不确定时选择「不知道」 | 15% |
| HLE-MultiChoice | 解答高难度文本推理选择题 | 15% |
| AA-Symmetry | 调换选项顺序或改写问法后，保持答案和对应概率稳定 | 15% |
| When2Call | 判断何时应调用外部工具 | 10% |
{{< /codex-table >}}

AA-Symmetry 单独计算一致性得分。比如把「是」和「否」的顺序调换后，如果模型改了答案，这道题的一致性得分就是 0。

</details>

<details class="dm-api" id="vision-benchmark-mix">
<summary>Vision Public 的 11 项测试与影像标注示例</summary>

<span id="vision-public-guide"></span>[视觉公开集](https://github.com/apolinario/decision-index/blob/main/docs/vision.md)包含 12,210 道选择题，每题提供 1～4 张静态图片。[模型对比表](#section-4-2)单列 CV-Bench、BLINK、RealWorldQA 和 Winoground 四项成绩。下表用[开头的雪天街景](#snow-example)说明这四项分别考查什么。

{{< codex-table label="Vision Public 各评测集的题量与视觉任务" compact="true" >}}
| 评测集 | 题量 | 主要任务 |
| --- | ---: | --- |
| CV-Bench | 2,038 | 判断数量、相对位置和距离。画面中有几名行人？他们在皮卡的哪一侧？ |
| BLINK | 961 | 辨别视觉细节、相对深度和跨视角对应关系。哪辆车更靠近镜头？换个角度，能否认出同一辆皮卡？ |
| RealWorldQA | 589 | 识别真实场景中的物体及其空间关系。皮卡位于行车道上，还是路边的停车区？ |
| CharXiv | 532 | 阅读科研图表并推理 |
| InfographicVQA | 244 | 从信息图中提取事实 |
| Mind2Web | 973 | 从网页截图中选出要操作的界面元素 |
| Winoground | 800 | 区分词语相同、关系不同的描述。「人在车前」和「车在人前」，哪句更符合画面？ |
| KIE（CORD、FUNSD） | 2,465 | 识别票据和表单中的字段及其取值 |
| Hateful Memes | 1,213 | 结合图片和文字判断是否包含仇恨内容 |
| R-Bench-M | 665 | 结合视觉线索完成推理 |
| MMMU-Pro Vision | 1,730 | 阅读图片中的题干和选项，解答多学科问题 |
{{< /codex-table >}}

假设某项测试全部是二选一题，随机猜测的预期准确率为 50%。如果模型答对 90%，扣除随机猜测的影响后，该项得分为 (90% − 50%) ÷ (100% − 50%) × 100 = 80 分。

前九项的相对权重均为 1，最后两项分别为 0.5 和 0.25。[视觉榜单](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard)的完整成绩（Full）由 Vision Public 和私有测试成绩各占 50%。

**成绩来源**　下文标有 ¹ 的视觉成绩取自[商汤发布说明](https://www.sensetime.com/cn/news/sensenova-decision-4b-open-source-20261224-1518)和[腾讯 WeMM-Decision v0.2 的公开评测提交](https://github.com/apolinario/decision-index/pull/596)。其余视觉成绩取自[视觉榜单](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard)及其[分项数据](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test)。「—」表示未查到同一口径的成绩。

</details>

### 4.2 模型对比 {#section-4-2}

<span id="decision-products"></span>截至 2026 年 12 月 28 日，下表收录 39 款模型及版本。22 款有 [AA 得分](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index)，14 款有 Vision Public 总分。其中有 3 款同时具备两套成绩，排在表格最前面。

Drex Max v2.5 和 Koa Decisions 的 AA 得分均为 81 分。做[影像打标](#section-4-4)时，还要对照具体任务看分项成绩。例如，Perplexity Decider v1.3 的 AA 和视觉总分都高于 Flash 版，但在 CV-Bench 上，4B 的 Flash 版得分为 77.25，略高于 27B 版的 76.77。

<div id="dm-catalog">

{{< codex-table label="39 款决策模型及版本的 AA、Vision Public 和四项视觉评测得分，以及发布日期、参数量、输入模态、许可和主要特点" compact="true" >}}
| 模型与发布方<br><span>发布日期</span> | [AA](#section-4-1) | [Vision<br>Public](#vision-public-guide) | CV-<br>Bench | BLINK | RealWorld<br>QA | Winoground | 规模 · 输入模态 · 权重与许可　　核心特点 |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| [Decider v1.3](https://huggingface.co/perplexity-ai/pplx-decider-v1.3)<br><small>Perplexity</small><br><small>[11-12](https://community.perplexity.ai/t/were-rolling-out-pplx-decider-v1-3-and-pplx-decider-flash-v1-3-the-latest-version-of-our-open-weight-decision-models/6606)</small> | [70](https://artificialanalysis.ai/decision-models/pplx-decider-v1-3) | [76.74](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=8) | 76.77 | 81.47 | 72.53 | 87.00 | <span class="dm-spec">27B · 图文 · Apache 2.0</span>　可返回答案在原文中的位置 |
| [Decider Flash v1.3](https://huggingface.co/perplexity-ai/pplx-decider-flash-v1.3)<br><small>Perplexity</small><br><small>[11-12](https://community.perplexity.ai/t/were-rolling-out-pplx-decider-v1-3-and-pplx-decider-flash-v1-3-the-latest-version-of-our-open-weight-decision-models/6606)</small> | [64](https://artificialanalysis.ai/decision-models/pplx-decider-flash-v1-3) | [71.50](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=8) | 77.25 | 74.55 | 63.65 | 82.75 | <span class="dm-spec">4B · 图文 · Apache 2.0</span>　与 27B 版共用题型，支持原文定位 |
| [Clef-Omni](https://huggingface.co/Cloudflare/clef-omni)<br><small>Cloudflare</small><br><small>[10-09](https://blog.cloudflare.com/clef-faster-cheaper-multimodal/)</small> | [58](https://artificialanalysis.ai/decision-models/clef-omni) | [63.68](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=1) | 73.37 | 48.45 | 61.99 | 75.00 | <span class="dm-spec">30B · 图文、音视频 · Apache 2.0</span>　同时读取视频帧与音轨，激活约 3B 参数 |
| [Drex Max v2.5](https://www.nace.ai/blog/introducing-drex-max)<br><small>Nace.AI</small><br><small>12 月</small> | [81](https://artificialanalysis.ai/decision-models/drex-max-v2-5) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　262K 上下文，可结合长文档和界面截图判断 |
| [Koa Decisions (Preview)](https://www.salesforce.com/news/stories/koa-decisions-salesforce-decision-models/)<br><small>Salesforce</small><br><small>11-06</small> | [81](https://artificialanalysis.ai/decision-models/koa-decisions) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文、音频 · 权重未公开</span>　结合通话录音和截图分派客户请求 |
| [GLiDE v1.3](https://fastino.ai/blog/glide-decision-model-family)<br><small>Fastino</small><br><small>12 月</small> | [79](https://artificialanalysis.ai/decision-models/glide-v1-3) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重待确认</span>　用于分类、路由和评分，公开权重与该版本的对应关系待确认 |
| [Gemini Decision 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/)<br><small>Google</small><br><small>12-15</small> | [79](https://artificialanalysis.ai/decision-models/gemini-decision-2) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文、音视频、PDF · 权重未公开</span>　同一段音视频可供多道题共享 |
| [SubQ Snap 1.3](https://artificialanalysis.ai/decision-models/subq-snap-1-3)<br><small>Subquadratic</small><br><small>12 月</small> | [77](https://artificialanalysis.ai/decision-models/subq-snap-1-3) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　393K 上下文，适合跨长文档核对信息 |
| [d1.3-ultra](https://artificialanalysis.ai/decision-models/d1-3-ultra)<br><small>Liquid AI</small><br><small>11 月</small> | [76](https://artificialanalysis.ai/decision-models/d1-3-ultra) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　AA 每百万任务约 133 美元 |
| [Bison 31B](https://huggingface.co/baselabs/bison-1)<br><small>Base Labs</small><br><small>[11-20](https://huggingface.co/baselabs/bison-1/commits/main)</small> | [76](https://artificialanalysis.ai/decision-models/bison-31b) | — | — | — | — | — | <span class="dm-spec">31B · 图文 · MIT + Apache 2.0</span>　多道题共用一次图文上下文计算 |
| [d1.3](https://artificialanalysis.ai/decision-models/d1-3)<br><small>Liquid AI</small><br><small>12 月</small> | [75](https://artificialanalysis.ai/decision-models/d1-3) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　AA 每百万任务约 63 美元，约为 Ultra 版的一半 |
| [Solon 1.0](https://www.sciforium.ai/models/solon-1-0)<br><small>Sciforium</small><br><small>12 月</small> | [74](https://artificialanalysis.ai/decision-models/solon-1-0) | — | — | — | — | — | <span class="dm-spec">31B · 文本 · [需申请](https://huggingface.co/sciforium/Solon-1.0)</span>　256K 上下文，支持长文本多题判断 |
| [Jev 1.16](https://typesafe.ai/blog/jev-1-16)<br><small>TypeSafe</small><br><small>12-16</small> | [73](https://artificialanalysis.ai/decision-models/jev-1-16) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　长期支持 24 个月，停用前提前 12 个月通知 |
| [Microsoft-Decision-1.1](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/introducing-microsoft-decision-1-1-build-faster-more-efficient-ai-applications-w/4573877)<br><small>Microsoft</small><br><small>11-18</small> | [68](https://artificialanalysis.ai/decision-models/microsoft-decision-1-1) | — | — | — | — | — | <span class="dm-spec">26B · 文本 · 权重未公开</span>　基于 Gemma 4，激活 4B 参数，改进概率校准 |
| [Elephant 9B](https://huggingface.co/baselabs/elephant-1)<br><small>Base Labs</small><br><small>[10-19](https://huggingface.co/baselabs/elephant-1/commits/main)</small> | [66](https://artificialanalysis.ai/decision-models/elephant-9b) | — | — | — | — | — | <span class="dm-spec">9B · 图文 · MIT + Apache 2.0</span>　多道题共用上下文，AA 单任务耗时 79 ms |
| [Nemotron 3.5 Decision](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16)<br><small>NVIDIA</small><br><small>12-15</small> | [66](https://artificialanalysis.ai/decision-models/nemotron-3-5-decision) | — | — | — | — | — | <span class="dm-spec">8B · 文本 · OpenMDW 1.1</span>　128K 上下文，提供 BF16 和 NVFP4 权重 |
| [Gemini Decision 1](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api/)<br><small>Google</small><br><small>11-11</small> | [66](https://artificialanalysis.ai/decision-models/gemini-decision-1) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文、音视频、PDF · 权重未公开</span>　首代音视频决策模型，AA 单任务耗时 211 ms |
| [Mercury Decide](https://artificialanalysis.ai/decision-models/mercury-decide)<br><small>Inception</small><br><small>9 月</small> | [62](https://artificialanalysis.ai/decision-models/mercury-decide) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　66K 上下文，AA 每百万任务约 70 美元 |
| [Celeris-1.1 Decision](https://artificialanalysis.ai/decision-models/celeris-1-1-decision)<br><small>Celeris</small><br><small>10 月</small> | [62](https://artificialanalysis.ai/decision-models/celeris-1-1-decision) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　AA 单任务耗时 61 ms，每百万任务约 14 美元 |
| [Drex 2.0](https://artificialanalysis.ai/decision-models/drex-v2-0)<br><small>Nace.AI</small><br><small>10 月</small> | [62](https://artificialanalysis.ai/decision-models/drex-v2-0) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 文本 · 权重未公开</span>　131K 上下文，适合长文本分类 |
| [Clef](https://huggingface.co/Cloudflare/clef)<br><small>Cloudflare</small><br><small>[10-01](https://blog.cloudflare.com/clef-decision-models/)</small> | [60](https://artificialanalysis.ai/decision-models/clef) | — | — | — | — | — | <span class="dm-spec">27B · 图文、视频帧 · Apache 2.0</span>　接收视频帧数组，多帧共同参与判断 |
| [GPT-6 Luna (Decisions)](https://openai.com/index/decisions-api/)<br><small>OpenAI</small><br><small>10-22</small> | [60](https://artificialanalysis.ai/decision-models/gpt-6-luna-decisions) | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文、结构化数据 · 权重未公开</span>　按输入 Token 计费，可用于工具选择 |
| [WeMM-Decision-35B-A3B](https://huggingface.co/tencent/WeMM-Decision-35B-A3B)<br><small>腾讯 · v0.2</small><br><small>[12 月](https://github.com/apolinario/decision-index/pull/596)</small> | — | [85.86](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-35B-A3B/vision/vision-scores.json)¹ | 88.34 | 86.15 | 90.01 | 88.50 | <span class="dm-spec">35B · 图文 · Apache 2.0，需申请</span>　Qwen3.6 混合专家模型，每个 Token 激活 3B 参数，建议显存至少 80 GB |
| [JDI Decision 1.6](https://huggingface.co/JoyIndustrial/JDI-Decision-V1.6)<br><small>JoyIndustrial</small><br><small>[12-15](https://huggingface.co/JoyIndustrial/JDI-Decision-V1.6/commits/main)</small> | — | [85.10](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=11) | 86.24 | 84.86 | 81.69 | 91.50 | <span class="dm-spec">27B · 图文 · [Apache 2.0](https://huggingface.co/JoyIndustrial/JDI-Decision-V1.6/blob/main/LICENSE)</span>　视觉评测使用 PaddleOCR 辅助识别图片中的文字 |
| [WeMM-Decision-27B](https://huggingface.co/tencent/WeMM-Decision-27B)<br><small>腾讯 · v0.2</small><br><small>[12 月](https://github.com/apolinario/decision-index/pull/596)</small> | — | [83.71](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-27B/vision/vision-scores.json)¹ | 88.34 | 86.95 | 82.24 | 90.25 | <span class="dm-spec">27B · 图文 · Apache 2.0，需申请</span>　Qwen3.5-27B，重复计算部分网络层，建议显存至少 60 GB |
| [WeMM-Decision-9B](https://huggingface.co/tencent/WeMM-Decision-9B)<br><small>腾讯 · v0.2</small><br><small>[12 月](https://github.com/apolinario/decision-index/pull/596)</small> | — | [83.53](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-9B/vision/vision-scores.json)¹ | 86.97 | 84.86 | 85.02 | 86.25 | <span class="dm-spec">9B · 图文 · Apache 2.0，需申请</span>　Qwen3.5-9B，建议显存至少 24 GB |
| [WeMM-Decision](https://huggingface.co/Rover00/WeMM-Decision)<br><small>Rover00 · 早期版</small><br><small>[11-18](https://github.com/apolinario/decision-index/pull/474)</small> | — | [83.52](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=9) | 84.30 | 80.99 | 79.75 | 90.50 | <span class="dm-spec">27B · 图文 · Apache 2.0</span>　基于 Qwen3.8-27B，按题独立打分 |
| [WeMM-Decision-4B](https://huggingface.co/tencent/WeMM-Decision-4B)<br><small>腾讯 · v0.2</small><br><small>[12 月](https://github.com/apolinario/decision-index/pull/596)</small> | — | [82.05](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-4B/vision/vision-scores.json)¹ | 86.16 | 83.89 | 81.13 | 86.75 | <span class="dm-spec">4B · 图文 · Apache 2.0，需申请</span>　Qwen3.5-4B，建议显存至少 16 GB |
| [Piccolo 27B VL（1124）](https://huggingface.co/agentscope-ai/Piccolo-27B-VL-1124)<br><small>AgentScope</small><br><small>[11-25](https://huggingface.co/agentscope-ai/Piccolo-27B-VL-1124/commits/main)</small> | — | [81.17](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=10) | 83.00 | 81.47 | 73.64 | 90.50 | <span class="dm-spec">27B · 图文 · Apache 2.0</span>　适合文档图像问答，评测时使用 PaddleOCR |
| [SenseNova Decision 4B](https://huggingface.co/sensenova/SenseNova-Decision-4B)<br><small>商汤</small><br><small>[12-23](https://huggingface.co/sensenova/SenseNova-Decision-4B)</small> | — | [79.02](https://www.sensetime.com/cn/news/sensenova-decision-4b-open-source-20261224-1518)¹ | — | — | — | — | <span class="dm-spec">4B · 图文、视频 · Apache 2.0</span>　可返回图像目标框和视频事件的起止时间 |
| [Valen Decision 1.5 4B](https://huggingface.co/Valen-Team/Valen-Decision-1.5-4B)<br><small>Valen Team</small><br><small>[11-09](https://github.com/Valen-Team/Valen/blob/main/README.md)</small> | — | [77.81](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=7) | 75.07 | 71.81 | 63.10 | 79.00 | <span class="dm-spec">4B · 图文、视频 · Apache 2.0</span>　一次推理可返回分类概率和目标框 |
| [SingVL S1 4B (v2)](https://huggingface.co/inclusionAI/SingVL_S1_4B)<br><small>inclusionAI</small><br><small>[11 月](https://huggingface.co/inclusionAI/SingVL_S1_4B/commits/main/README.md)</small> | — | [77.33](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=10) | 81.79 | 62.95 | 76.97 | 88.00 | <span class="dm-spec">4B · 图文 · 许可未注明</span>　支持一次输入最多四张图片，适合跨图比较 |
| [GLiDE 27B v1.2](https://huggingface.co/fastino/GLiDE-27B/tree/glide-v1.2)<br><small>Fastino</small><br><small>[11-05](https://fastino.ai/blog/glide-decision-model-family)</small> | — | [75.37](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=5) | 76.53 | 59.57 | 71.98 | 87.25 | <span class="dm-spec">27B · 图文 · Fastino Community</span>　视觉成绩对应 27B 的 v1.2 权重，未沿用 v1.3 的 AA 得分 |
| [LingDT-Decision-Fast-1.0](https://huggingface.co/antdigital-ai/LingDT-Decision-Fast-1.0)<br><small>蚂蚁数科</small><br><small>[12-08](https://x.com/AntLingAGI/status/2130124438154977742)</small> | — | — | — | — | — | — | <span class="dm-spec">7.9B · 文本 · 许可未注明</span>　激活 1.3B 参数，可从原文中抽取字段 |
| [decision-model](https://help.aliyun.com/zh/model-studio/decision-model-stable)<br><small>阿里云百炼</small><br><small>[11-25](https://help.aliyun.com/zh/model-studio/newly-released-models)</small> | — | — | — | — | — | — | <span class="dm-spec">参数未确认 · 图文 · 权重未公开</span>　结合业务状态完成分类、是非判断和评分 |
| [LingDT-Decision-1.0](https://maas.antdigital.com/dt-maas-docs/about/lingdt-decision-release?embed=1&lang=zh&theme=light)<br><small>蚂蚁数科</small><br><small>10-22</small> | — | — | — | — | — | — | <span class="dm-spec">4B · 文本 · 权重未公开</span>　支持多选、信息抽取和题目间的依赖关系 |
| [Microsoft-Decision-1](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/introducing-microsoft-decision-1-in-microsoft-foundry-for-decision-and-classific/4562742)<br><small>Microsoft</small><br><small>10-09</small> | — | — | — | — | — | — | <span class="dm-spec">9B · 文本 · 权重未公开</span>　首个预览版，基于 Qwen3.5-9B，支持意图分类和模型路由 |
| [JEV-27B](https://huggingface.co/autotrust/AutoTrust-Decider-Pro-27B)<br><small>AutoTrust AI Lab</small><br><small>[09-27](https://huggingface.co/blog/autotrust/autotrustjev-27b-fast-calibrated-decisions-and-ful)</small> | — | — | — | — | — | — | <span class="dm-spec">27B · 文本 · Apache 2.0</span>　同一套权重支持快速分类和生成式推理，见 [DataBuddy 案例](#section-4-3) |
| [GLiNER2.5-Decide](https://huggingface.co/fastino/GLiNER2.5-Decide)<br><small>Fastino</small><br><small>[09-24](https://fastino.ai/blog/gliner-2-5-decide-open-weight-decision-model)</small> | — | — | — | — | — | — | <span class="dm-spec">0.34B · 文本 · Apache 2.0</span>　可在 CPU 上运行，适合英文多标签分类 |
{{< /codex-table >}}

</div>

发布时间均为 2026 年。参数量按总参数计，耗时和费用按 AA 的标准任务计算。「—」表示未查到该版本的对应成绩。¹ 为[发布方公布的视觉成绩](#vision-public-guide)。

**WeMM-Decision 的两个 27B 版本**使用了不同基座。[Rover00 发布的早期版](https://huggingface.co/Rover00/WeMM-Decision)基于 Qwen3.8-27B，[腾讯 v0.2](https://github.com/apolinario/decision-index/pull/596) 改用 Qwen3.5-27B。Fastino 的 GLiDE 也要区分版本，表中的 AA 成绩对应 v1.3，视觉成绩对应 [27B v1.2](https://huggingface.co/fastino/GLiDE-27B/tree/glide-v1.2)。

### 4.3 真实业务案例 {#section-4-3}

{{< codex-table label="业界应用、采用的决策模型和解决的问题" compact="true" >}}
| 产品或团队 | 使用的模型 | 解决的问题 |
| --- | --- | --- |
| [YouTube](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/) | Gemini Decision 2 | 评估内容质量，为推荐系统提供排序信号。 |
| [Semantiks](https://www.semantiks.com/blog/openai-decisions-api) | GPT-6 Luna | 识别用户上传的图片属于哪种业务场景，决定给客服助手加载哪些处理指令。 |
| [Google Shopping](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/) | Gemini Decision 2 | 综合商家可靠性、运费和总价，优先展示对买家更有利的报价。 |
| [OpenRouter Jev Router](https://openrouter.ai/docs/guides/routing/routers/jev-router) | TypeSafe Jev | 评估请求难度和升级模型的收益，供路由器选择模型与推理强度。 |
| [腾讯云 DataBuddy](https://cloud.tencent.com/developer/article/2800933) | AutoTrust JEV-27B | 判断当前问题是否需要检索长期记忆，减少无效查询。 |
| [Sierra](https://openai.com/index/decisions-api/) | GPT-6 Luna | 根据实时客服对话，在业务流程中选择下一步动作。 |
| [Perplexity](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider) | Decider | 抓取网页时识别错误页、验证码页和低质量内容，过滤不适合进入搜索索引的页面。 |
| [Perplexity 安全团队](https://www.perplexity.ai/en-GB/hub/blog/perplexity-decider) | Decider | 离线抽查 Agent 操作日志，找出安全规则的误报和漏报。 |
{{< /codex-table >}}

### 4.4 影像打标思考 {#section-4-4}

回到[开头的雪天视频](#snow-example)。第 6 秒的画面足以判断拍摄环境是室外、场所是停车场。要确认「下雪时有人在室外步行」，还需要连续画面，才能看出行人正在移动，雪也正在下。

#### 开源多模态模型对比 {#open-multimodal-models}

从[模型总表](#section-4-2)中选出 15 款可处理图像或视频的开源模型，按输入方式排列。前三款可直接读取视频文件，Clef 接收预先抽取的视频帧。其余模型适合照片和关键帧标注。

{{< codex-table label="开源多模态模型的发布方、发布时间、参数量、输入模态及视觉评测成绩" >}}
| 模型与发布方 | 发布时间 | 参数量 | 输入模态 | [Vision<br>Public](#vision-public-guide) | CV-<br>Bench | BLINK | RealWorld<br>QA |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| [SenseNova Decision 4B](https://huggingface.co/sensenova/SenseNova-Decision-4B/blob/main/README_CN.md)<br><small>商汤</small> | [2026-12-23](https://huggingface.co/sensenova/SenseNova-Decision-4B) | 4B | 文本、图像<br>视频 | [79.02](https://www.sensetime.com/cn/news/sensenova-decision-4b-open-source-20261224-1518)¹ | — | — | — |
| [Valen Decision 1.5 4B](https://huggingface.co/Valen-Team/Valen-Decision-1.5-4B)<br><small>Valen Team</small> | [2026-11-09](https://github.com/Valen-Team/Valen/blob/main/README.md) | 4B | 文本、图像<br>[视频](https://valen-team.github.io/cookbook/local-inference/) | [77.81](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=7) | 75.07 | 71.81 | 63.10 |
| [Clef-Omni](https://huggingface.co/Cloudflare/clef-omni)<br><small>Cloudflare</small> | [2026-10-09](https://blog.cloudflare.com/clef-faster-cheaper-multimodal/) | 30B | 文本、图像<br>视频、音频 | [63.68](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=1) | 73.37 | 48.45 | 61.99 |
| [Clef](https://huggingface.co/Cloudflare/clef)<br><small>Cloudflare</small> | [2026-10-01](https://blog.cloudflare.com/clef-decision-models/) | 27B | 文本、图像<br>视频帧 | — | — | — | — |
| [Decider Flash v1.3](https://huggingface.co/perplexity-ai/pplx-decider-flash-v1.3)<br><small>Perplexity</small> | [2026-11-12](https://community.perplexity.ai/t/were-rolling-out-pplx-decider-v1-3-and-pplx-decider-flash-v1-3-the-latest-version-of-our-open-weight-decision-models/6606) | 4B | 文本、图像 | [71.50](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=8) | 77.25 | 74.55 | 63.65 |
| [WeMM-Decision-4B](https://huggingface.co/tencent/WeMM-Decision-4B)<br><small>腾讯 · v0.2</small> | [2026-12](https://github.com/apolinario/decision-index/pull/596) | 4B | 文本、图像 | [82.05](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-4B/vision/vision-scores.json)¹ | 86.16 | 83.89 | 81.13 |
| [Elephant 9B](https://huggingface.co/baselabs/elephant-1)<br><small>Base Labs</small> | [2026-10-19](https://huggingface.co/baselabs/elephant-1/commits/main) | 9B | 文本、图像 | — | — | — | — |
| [WeMM-Decision-9B](https://huggingface.co/tencent/WeMM-Decision-9B)<br><small>腾讯 · v0.2</small> | [2026-12](https://github.com/apolinario/decision-index/pull/596) | 9B | 文本、图像 | [83.53](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-9B/vision/vision-scores.json)¹ | 86.97 | 84.86 | 85.02 |
| [Decider v1.3](https://huggingface.co/perplexity-ai/pplx-decider-v1.3)<br><small>Perplexity</small> | [2026-11-12](https://community.perplexity.ai/t/were-rolling-out-pplx-decider-v1-3-and-pplx-decider-flash-v1-3-the-latest-version-of-our-open-weight-decision-models/6606) | 27B | 文本、图像 | [76.74](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=8) | 76.77 | 81.47 | 72.53 |
| [JDI Decision 1.6](https://huggingface.co/JoyIndustrial/JDI-Decision-V1.6)<br><small>JoyIndustrial</small> | [2026-12-15](https://huggingface.co/JoyIndustrial/JDI-Decision-V1.6/commits/main) | 27B | 文本、图像 | [85.10](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=11) | 86.24 | 84.86 | 81.69 |
| [Piccolo 27B VL（1124）](https://huggingface.co/agentscope-ai/Piccolo-27B-VL-1124)<br><small>AgentScope</small> | [2026-11-25](https://huggingface.co/agentscope-ai/Piccolo-27B-VL-1124/commits/main) | 27B | 文本、图像 | [81.17](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=10) | 83.00 | 81.47 | 73.64 |
| [WeMM-Decision](https://huggingface.co/Rover00/WeMM-Decision)<br><small>Rover00 · 早期版</small> | [2026-11-18](https://github.com/apolinario/decision-index/pull/474) | 27B | 文本、图像 | [83.52](https://huggingface.co/datasets/multimodalart/decision-index-vision-leaderboard/viewer/benchmarks/test?p=9) | 84.30 | 80.99 | 79.75 |
| [WeMM-Decision-27B](https://huggingface.co/tencent/WeMM-Decision-27B)<br><small>腾讯 · v0.2</small> | [2026-12](https://github.com/apolinario/decision-index/pull/596) | 27B | 文本、图像 | [83.71](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-27B/vision/vision-scores.json)¹ | 88.34 | 86.95 | 82.24 |
| [Bison 31B](https://huggingface.co/baselabs/bison-1)<br><small>Base Labs</small> | [2026-11-20](https://huggingface.co/baselabs/bison-1/commits/main) | 31B | 文本、图像 | — | — | — | — |
| [WeMM-Decision-35B-A3B](https://huggingface.co/tencent/WeMM-Decision-35B-A3B)<br><small>腾讯 · v0.2</small> | [2026-12](https://github.com/apolinario/decision-index/pull/596) | 35B | 文本、图像 | [85.86](https://huggingface.co/datasets/Rover00/WeMM-Decision-DecisionIndex-Results/blob/7175eb47596d6bcb4d07097508ae5af9f0f5281b/WeMM-Decision-35B-A3B/vision/vision-scores.json)¹ | 88.34 | 86.15 | 90.01 |
{{< /codex-table >}}

¹ 表示[模型发布方公布的评测结果](#vision-public-guide)。腾讯 WeMM-Decision v0.2 的四个版本均需申请权重访问权限。

**Valen 与 Clef-Omni 的视觉总分相差 14.13 分，但 RealWorldQA 只差 1.11 分。** 筛选停车场照片时，真实场景问答更接近目标任务，最终仍要在素材库里核对停车场标签的误报和漏检。

#### 影像标签该看哪些指标？ {#visual-label-evaluation}

{{< codex-table label="影像标注需求、相关公开评测与业务验证指标" compact="true" >}}
| 标注需求 | 可参考的公开测试 | 在素材库中如何验证 |
| --- | --- | --- |
| 室内外、天气、场所 | RealWorldQA | 逐类比较 F1，单独检查把「地面积雪」误判为「正在下雪」的比例 |
| 人物数量、相对位置 | CV-Bench、BLINK | 核对人数，并检查是否把背景路人选成拍摄主体 |
| 图文匹配 | Winoground | 用相近描述检验模型能否区分「人在车前」与「车在人前」 |
| 表观年龄段、肤色 | 无对应专项成绩 | 对照人工标注，在相近的作答覆盖率下比较准确率 |
| 视频动作与时段 | 两套评测都没有视频时序测试 | 比较相同复核量下的查准率，另测片段起止时间的偏差 |
{{< /codex-table >}}

#### 模型选型建议 {#image-model-selection}

**同时做照片标注和长视频筛选，我会优先验证 [SenseNova Decision 4B](https://huggingface.co/sensenova/SenseNova-Decision-4B/blob/main/README_CN.md)。** 它能返回视频事件的起止时间，也能在单张关键帧上框出目标人物。以雪天视频为例，先找到行人出现的片段，再提取关键帧检查人物是否清晰。短片分类可用同为 4B 的 [Valen Decision 1.5](https://huggingface.co/Valen-Team/Valen-Decision-1.5-4B) 做对照，比较相同复核量下能找到多少合格片段。

- **只标照片和关键帧**，先对比腾讯 WeMM-Decision-4B 和 Decider Flash v1.3。前者自报的 RealWorldQA 得分为 81.13，后者可直接下载权重。用同一批照片对比天气、场所和主体标签的 F1 及每千张处理成本。
- **已有视频抽帧流程**，可以加入 [Clef](https://huggingface.co/Cloudflare/clef)。短时动作可能落在两帧之间，测试时要保留原视频核对漏检。
- **判断依赖环境声**，优先试 [Clef-Omni](https://huggingface.co/Cloudflare/clef-omni)。例如，给同一批雨天视频分别保留和去掉音轨，比较雨声能否减少漏判。

以上是基于公开能力和评测结果的候选方案，尚未用同一批业务影像做实测。

## 五、发展趋势与展望

<span id="section-5-1"></span>**生成与决策会进一步融合。** 更多通用模型将支持直接输出选项概率。专用模型仍适合对成本和延迟敏感的大规模分类任务。

<span id="section-5-2"></span>**决策模型将参与分配推理预算。** 系统可以根据预期收益，判断哪些请求值得调用更强的模型，哪些视频值得多看几帧。

<span id="section-5-3"></span>**未来，决策模型的竞争将更加关注准确率、推理延迟和单位成本。**

*资料核对至 2026 年 12 月 28 日。视频分类和概率校准示例中的数值为模拟值。*
