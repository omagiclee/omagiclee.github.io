+++
date = '2026-12-28T23:46:00+08:00'
draft = true
isCJKLanguage = true
contentLanguage = 'zh-CN'
title = '人脸肤色怎么标？从单张图片到图片序列与视频'
description = '调研 Google MUSE、Meta FACET、Sony FHIBE 等工业实践和学术研究，比较 MST、ITA、CIELAB 与 CST，梳理主体人物选择、同人多图标注、跨曝光测量和自动分类的证据。'
summary = '一个人从室外走进暖光房间，肤色标签该不该变？从一段逆光视频出发，看看人眼分档、图像测色和仪器实测各自回答什么问题，以及十级肤色分类中 43% 和 87% 为什么能同时成立。'
categories = ['数据飞轮', '影像画质']
tags = ['肤色识别', '自动标注', '视频理解', '色彩科学', '人像摄影']
featured = false
math = true
+++

一个人背对窗户走进房间。前几帧，窗外的天空很亮，脸隐在阴影里。相机把曝光提起来，脸上的细节逐渐可见。走到桌灯旁，脸颊又染上了一层暖色。

为了回答「这个人是什么肤色」，标注员可能会回放几次，挑看得最清楚的一帧给出答案。要是想知道「这台相机把脸拍成了什么颜色」，刚才跳过的几帧恰好最值得看。

**一段视频里，人物可以只有一个参考肤色，画面里的肤色却可以是一条随时间变化的曲线。** 做照片检索和人像画质评测时，如果把两者都记为「肤色」，很容易选错样本。

<!--more-->

## 1　肤色标签在描述什么

假设要从素材库里找出一批「浅肤色人物在逆光下被拍得过暗」的视频。如果先按成片里脸的明暗给人物分组，欠曝最严重的样本恰好可能被分到深肤色组。后面再分析浅肤色组的曝光表现，最想排查的失败案例已经丢了。

文献里常见的几种「肤色」有不同的参照物。

{{< codex-table label="不同肤色标签的对象与依据" >}}
| 要回答的问题 | 标签附着在哪里 | 代表性依据 |
| --- | --- | --- |
| 综合多张照片，这个人看起来属于哪一档？ | 人物或一次采集中的人物 | 标注员对照参考样例形成的感知分档 |
| 这一张照片、这一帧里，脸看起来有多亮、多偏黄？ | 图中的指定人脸及皮肤区域 | 在已知色彩空间里提取的明度、色相等 |
| 在规定条件下，这个人的皮肤测出来是什么颜色？ | 受试者、测量部位和测量时间 | 色度计或分光仪的读数及测量条件 |
| 如果换成统一的照明，面部颜色可能是什么样？ | 模型估计的面部反射属性 | 结合场景与人脸，通过成像模型反推 |
{{< /codex-table >}}

还有一种常见来源是被摄者自报。一个人对自己日常肤色的描述、陌生人看照片给出的等级、色度计测到的读数，三者都可能有用。比较研究结果时，先看作者选了哪一种作为参考。

[Howard 等人的研究](https://arxiv.org/pdf/2106.11240#page=6)给出了一个可以量化的例子。所有人都在同一地点、约 600 勒克斯的办公室照明下拍摄，但设备和时间有变化。研究者先对每个人的照片计算面部明度的极差，即最大值减去最小值，再在两个受试者组内求平均，结果分别为 **38 和 39 个 L\* 单位**。极差衡量一个人的样本中最亮和最暗的两张相距多远，随手挑两张通常没有这么大的差别。

在这组照片上，图像估计的面部明度与接触式色度计读数之间的 Pearson 相关系数只有 0.45。即使房间里的灯没变，照片也会把同一个人拍出很不一样的明暗。

## 2　工业界怎样给人物打标签

### Google MUSE 在电视剧里统计谁出现在屏幕上

[Google Research 的 MUSE 团队](https://blog.google/innovation-and-ai/products/using-ai-to-study-12-years-of-representation-in-tv/)与 Geena Davis Institute 等机构合作，分析了横跨 12 年的热门电视剧。项目处理约 440 小时视频，涉及约 1,200 万条人脸轨迹。

[研究报告的方法附录](https://geenadavisinstitute.org/wp-content/uploads/2024/01/GDI-What-Families-Are-Watching-TV-2022-Report.pdf#page=17)写得很具体。系统每秒取 10 帧定位人脸，利用人脸框和关键点裁出缩略图，再用分类器预测十级 Monk Skin Tone（MST）。报告把十级合并为浅、中、深三组，统计各组在画面中出现的比例。

这里有个容易忽略的分母。假设一段 10 秒视频里，甲一直出镜，乙只在后 5 秒与甲同框。按每秒 10 帧采样且没有漏检，甲出现 100 次，乙出现 50 次。按报告的统计方法，甲占 **100 / 150，约 66.7%**。按甲在整段视频中可见的时间计算，结果却是 **100%**。

两个结果都能复算。前者衡量某个人或某组人在所有人脸观测中所占的比例，后者衡量一个人物在多长时间内可见。若乙恰好站在阴影里，系统漏掉了乙的一半人脸，甲的统计占比还会升至 80%，尽管甲的镜头一帧都没变。

### Pinterest 从皮肤主色走向图像分类

[Pinterest 工程团队](https://medium.com/pinterest-engineering/powering-inclusive-search-recommendations-with-our-new-visual-skin-tone-model-1d3ba6eeffc7)公开了搜索和推荐中两代肤色模型的演进过程。第一代已用于数十亿张美妆和时尚图片。

第一代先校正曝光，检测人脸和关键点，排除眼唇、头发及边缘干扰，从剩余皮肤中提取主色。主色转到 CIELAB 后计算 ITA，再用标注数据调整分档阈值。美甲图里经常只有手，因此人脸检测失败时，系统还会尝试在整图中寻找皮肤。

业务扩展到侧脸、胡须、口罩和复杂光照后，团队为数万张图制定标注规则，试过直接训练 ResNet，也试过在多任务模型上增加分类头。最终方案复用了已有的 2,048 维二值化图像特征，用一个多层感知机预测肤色范围。

这里有一处很实际的取舍。只有手的美甲图，仍然可以是一次有效的搜索结果。换到「给指定人物的脸打标签」这个任务，前景伸进来的手却可能属于另一个人。两项任务对成功打标的定义已经不同。

### 相机团队怎样使用肤色分组

[Google Pixel Real Tone](https://blog.google/products-and-platforms/devices/pixel/image-equity-real-tone-pixel-6-photos/)把不同肤色人物的表现纳入人脸检测、自动曝光和自动白平衡等环节的改进。[测试团队](https://blog.google/products-and-platforms/devices/pixel/how-we-tested-the-pixels-new-inclusive-camera-features/)还邀请摄影师专门寻找容易拍坏深肤色人物的场景。公开材料介绍了调校与测试过程，未给出一套可独立调用的肤色打标接口。

[DXOMARK 的人像研究](https://www.dxomark.com/dxomark-methodology-skin-tone/)则将 83 名被摄者、30 名摄影师和 10 名画质专家纳入研究，拍了 405 个场景。研究按 Fitzpatrick 分组，再比较受访者喜欢或拒绝哪些照片。这里的肤色是分析偏好的分组条件，最终要解释的是用户如何评价渲染结果。

## 3　深浅、色相和实测颜色怎么对应

把「肤色」写成一个数字前，最好能回答两个问题。这个数字有单位吗？同样相差 1，在量表两端是否有相同的含义？

{{< codex-table label="六种常见肤色表示方法对照" >}}
| 表示方式 | 输出 | 数字的含义 | 容易混淆的地方 |
| --- | --- | --- | --- |
| [Fitzpatrick（FST）](https://pages.nist.gov/ifpc/2020/presentations/36_Fitzpatrick_IFPC2020_Final.pdf) | I–VI 型 | 原始分型关注日晒后晒伤和晒黑的反应 | 从照片猜出的六档外观，不能确定日晒反应 |
| [Monk Skin Tone（MST）](https://skintone.google/) | 1–10 级 | 由浅到深的感知色阶 | 相邻等级的感知色差没有等距保证 |
| [Individual Typology Angle（ITA）](https://pubmed.ncbi.nlm.nih.gov/24098899/) | 角度，可分六档 | 由明度和黄蓝分量共同决定 | 分档会随曝光和白平衡改变 |
| [CIELAB](https://www.cie.co.at/publications/measurement-human-skin-colour-0) | L\*、a\*、b\* | 明度、红绿轴和黄蓝轴 | 需要说明参考白点以及颜色从哪里来 |
| [Sony 的二维表示](https://ai.sony/archive/beyond-skin-tone-a-multidimensional-measure-of-apparent-skin-color) | L\*、h\* | 画面里皮肤的明度和色相角 | 只看这两个值会丢失彩度信息 |
| [Colorimetric Skin Tone（CST）](https://doi.org/10.1145/3730409) | 1–10 级 | 根据人群皮肤色度测量构建的参考色阶 | CST 5 和 MST 5 没有天然的对应关系 |
{{< /codex-table >}}

### 同样亮的两张脸，可以有不同的颜色

Sony 在 [ICCV 2023 的论文](https://openaccess.thecvf.com/content/ICCV2023/papers/Thong_Beyond_Skin_Tone_A_Multidimensional_Measure_of_Apparent_Skin_Color_ICCV_2023_paper.pdf)中把表观肤色拆成两个维度。一个是明度 $L^*$，另一个是色相角 $h^*$。在 CIELAB 里，可以把 $a^*$、$b^*$ 看作平面上的两个坐标。向量方向指示色相，长度给出彩度。

$$
h^*=\operatorname{atan2}(b^*,a^*)\frac{180^\circ}{\pi}
$$

将角度归一到 0° 至 360°。在下图展示的第一象限，角度越小越偏红，越大越偏黄。接近中性灰时，向量很短，少量噪声就能让角度大幅变化。

<figure style="max-width: 35rem; margin: 1.5rem auto">
<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="tone-grid-title tone-grid-desc" viewBox="0 0 560 368" width="100%" style="display:block;height:auto">
<title id="tone-grid-title">明度与色相角的二维示意</title>
<desc id="tone-grid-desc">三行色块的明度从上到下为 75、55、35。每行的色相角从左到右为 25、40、55、70 度，从偏红逐渐偏黄。所有色块的彩度均为 24。</desc>
<rect width="560" height="368" rx="16" fill="#f6f5f1"/>
<g fill="#26353b" font-family="system-ui, sans-serif" font-size="20">
<text x="24" y="38" font-weight="600">明度 L*</text>
<text x="113" y="38" font-weight="600">偏红</text>
<path d="M175 30 H469 M462 24 L470 30 L462 36" fill="none" stroke="#737b7d" stroke-width="2"/>
<text x="531" y="38" text-anchor="end" font-weight="600">偏黄</text>
<g text-anchor="middle" font-variant-numeric="tabular-nums">
<text x="54" y="99">75</text>
<rect x="110" y="56" width="99" height="74" rx="7" fill="#e6aaa7"/>
<rect x="217" y="56" width="99" height="74" rx="7" fill="#e3ac9d"/>
<rect x="324" y="56" width="99" height="74" rx="7" fill="#deaf95"/>
<rect x="431" y="56" width="99" height="74" rx="7" fill="#d6b290"/>
<text x="54" y="183">55</text>
<rect x="110" y="140" width="99" height="74" rx="7" fill="#ad7573"/>
<rect x="217" y="140" width="99" height="74" rx="7" fill="#ab776a"/>
<rect x="324" y="140" width="99" height="74" rx="7" fill="#a67a62"/>
<rect x="431" y="140" width="99" height="74" rx="7" fill="#9f7e5d"/>
<text x="54" y="267">35</text>
<rect x="110" y="224" width="99" height="74" rx="7" fill="#774443"/>
<rect x="217" y="224" width="99" height="74" rx="7" fill="#75463b"/>
<rect x="324" y="224" width="99" height="74" rx="7" fill="#704934"/>
<rect x="431" y="224" width="99" height="74" rx="7" fill="#694d2f"/>
<text x="55" y="338">色相 h*</text>
<text x="159" y="338">25°</text>
<text x="266" y="338">40°</text>
<text x="373" y="338">55°</text>
<text x="480" y="338">70°</text>
</g>
</g>
</svg>
<figcaption style="font-size:0.9em;line-height:1.65;margin:0.65rem 0">图 1　固定彩度 C* = 24，横向只改色相，纵向只改明度。色块由 D65 白点下的 CIELAB 数值换算为 sRGB，仅用于说明维度，不代表任何人物或肤色标准。</figcaption>
</figure>

看中间这一行，四个色块都是 $L^*=55$。如果一台相机把人脸从第二列拍成了第四列，仅检查明度很可能看不到变化。反过来，同一列从上到下逐渐变暗，也不能据此断言被摄者换了肤色。色块的 RGB 换算可参考 [W3C 颜色转换示例](https://www.w3.org/TR/css-color-4/#color-conversion-code)，本图在计算 Lab 时直接使用 D65 参考白点。

### ITA 为什么容易跨档

[Del Bino 与 Bernerd 的论文](https://onlinelibrary.wiley.com/doi/full/10.1111/bjd.12529)给出了常用的 ITA 计算方式和六档分界。

$$
\mathrm{ITA}=\arctan\left(\frac{L^*-50}{b^*}\right)\frac{180^\circ}{\pi}
$$

[这套分档](https://pmc.ncbi.nlm.nih.gov/articles/PMC11452249/)按角度从大到小，以 55°、41°、28°、10°、−30° 为分界，依次对应极浅、浅、中间、晒褐、棕、深六档。这个算式不使用 $a^*$，所以单独改变红绿方向的分量不会改变 ITA。

做一个纯数值实验。固定 $b^*=20$，把 $L^*$ 从 65 调到 55，ITA 就从约 36.9° 降到 14.0°，跨过了 28° 的分界。哪怕没有拍摄新的被摄者，仅处理画面的明暗也可能改变分组。彩色灯光下还要留意 $b^*$ 的符号。分母为零时原式无定义，分母由正变负会让非零比值变号，直接套用这些阈值就有风险。

### CST 的十级来自哪里

[Cook 等人](https://arxiv.org/abs/2410.21005)用校准过的色度计读数比较人们对自己和他人照片的判断，并提出 CST。查阅[原始色表](https://github.com/TheMdTF/mdtf-public/blob/master/datasets/skintone/data/colorimetric_scale.csv)，能看到每一级都有对应的 Lab 数值和展示用的十六进制色值。色表给出了参照，至于某个人的等级来自仪器、人工比色还是模型预测，还要回到具体数据集去查。

[CIE 256:2025](https://www.cie.co.at/publications/measurement-human-skin-colour-0)系统讨论了测量仪器、照明几何、人体部位和测量不确定性，并配套发布了[人体肤色数据库](https://cie.co.at/publications/measuring-skin-colour/dataset1-humanskincolourdatabase)。国内的[《四种肤色测量方式的对比研究》](https://szys.cbpt.cnki.net/portal/journal/portal/client/paper/947904c47bb711684527dc50c881f417)也在 119 名武汉常住居民身上对比过分光光度计、远射光谱辐射计、专业相机和手机。

## 4　十个数据集里，标签究竟跟着谁走

有的数据集给画面里的每个目标人物画框，有的把一个人的所有照片放在一起，只给一个等级。两者都能写成「有肤色标签」，能回答的问题却相差很远。

{{< codex-table label="人脸肤色研究中的十个图片和视频数据集" >}}
| 数据集 | 规模 | 标签或参考依据 | 能观察到的差异 |
| --- | --- | --- | --- |
| [Google MST-E](https://research.google/blog/consensus-and-subjectivity-of-skin-tone-annotation-for-ml-fairness/) | 19 人，1,515 张图、31 段视频 | 人物级 MST 参考和代表照 | 同人同日的光照、表情和姿态 |
| [Meta Casual Conversations](https://ai.meta.com/blog/shedding-light-on-fairness-in-ai-with-a-new-data-set/) | 3,011 人，45,186 段视频 | 人工按 FST 标注表观肤色 | 同人多视频与环境亮度 |
| [Meta CCv2](https://ai.meta.com/datasets/casual-conversations-v2-dataset/) | 5,567 人，26,467 段视频 | MST 与 FST，含标注置信度 | 七个国家、多种录制环境 |
| [Meta FACET](https://ai.meta.com/datasets/facet/) | 约 3.2 万张图、5 万个人物实例 | 指定人物的 MST 多人投票 | 多人同框、遮挡、人物受光 |
| [Sony FHIBE](https://fairnessbenchmark.ai.sony/data-card/fhibe-datasheet) | 2,056 人，10,901 张图 | 自报自然肤色与拍摄时的表观肤色 | 同人多图、设备、环境和双人构图 |
| [Skin Tone in the Wild（STW）](https://arxiv.org/html/2603.02475v2) | 3,564 人，42,313 张图 | 同一人物多图共享一个 MST 等级 | 不同人物划分下的分类泛化 |
| [DAST](https://github.com/dasec/DAST-SkinTone-database) | 80 人，960 张图 | 色度计与 CST，覆盖第 1–9 级 | 两台相机、五档曝光 |
| [MMPD](https://github.com/thuhci/MMPD_rPPG_Dataset) | 33 人，约 11 小时视频 | 肤色字段取值 3–6 | 手机拍摄、四种光照和不同运动 |
| [VitalVideos Worldwide](https://www.vitalvideos.org/) | 项目页列出约 6,500 人 | FST | 工业相机与手机同步拍摄 |
| [BUPT-Globalface](https://arxiv.org/pdf/2205.06548#page=4) | 约 3.8 万人、200 万张图 | 基于 ITA 的四档、八档分组 | 大规模人脸数据中的肤色分布 |
{{< /codex-table >}}

读这张表时，人物数与照片数要分开看。同一个人拍 100 张照片，能提供 100 次不同的画面观测，仍然只增加一个独立人物。MMPD 和 VitalVideos 原本服务于视频生理信号研究，肤色是附带属性。仅凭它们的录制规模，无法推断肤色分类的精度。

### 同一张图，标注员怎样表达犹豫

在 [FACET 标注流程的第三阶段](https://arxiv.org/abs/2309.00035)，标注员先看到指定的人物框，再为这个人选择至少两个相邻的 MST 值。每个人物由三位标注员判断，数据保留每个等级被选择的次数。无法看清时可以标为无法判断。

举个例子，两人选了 4 和 5，另一人选了 3 和 4。结果是 3 级一票、4 级三票、5 级两票。票数之和为六，因为每人都可选多个值。若只取票数最高的 4 级，后来的人就不知道所有标注员都在相邻等级间留了余地。

### 同一个人，分开看和放在一起看

[Google MST-E](https://papers.nips.cc/paper_files/paper/2023/file/60d25b3210c92f5ba2002a8e1f1adf1c-Paper-Datasets_and_Benchmarks.pdf)给 19 名被摄者分别在一天内采集多张照片。Ellis Monk 为每人指定一个参考档位，再选择最能代表这个人的一张照片。实验时，研究者把同一人的照片打散，混入更大的图片集合。标注员同时看局部缩略图和标出目标的全图，还要说明主要参考了脸、躯干还是手臂等区域。

每张图在五个地区各获得五份标注。跨地区、跨照片按人物汇总后，**19 人中有 18 人**的人工共识与专家参考相差不超过一级。这个结果来自多人汇总，而且允许参考其他可见皮肤，不能把 94.7% 当作单张人脸自动分类的准确率。

[STW 的做法](https://arxiv.org/html/2603.02475v2#S3.SS2)则把同一个人的多张图放在界面一侧，另一侧展示各种光照和遮挡下的参考样例。主标注员为全部 3,564 人定级，另外两人对其中 1,000 人独立复标，每个等级抽 100 人。两两比较，完全同档的平均比例为 **38.8%**，允许相差一级后为 **88%**。标注员对人物肤色整体偏浅还是偏深比较容易形成共识，具体选 4 级还是 5 级则容易产生分歧。

两项研究分别回答了「不同照片上的独立判断能否汇成共识」和「同时看多张照片后，标注员能否给出相同等级」。样本与统计方式都不同，不能用两个百分比判断哪种标注界面更好。

### 同一段视频，哪些属性会随时间变化

[Meta CCv2 论文](https://arxiv.org/pdf/2303.04838#page=3)把每位参与者的表观肤色按两套量表记录，录制条件跟着视频走，动作和身体可见范围按秒标注。一个参与者平均贡献了接近五段视频。把人物档位复制给每一帧，仍然无法知道他从哪一秒开始走进阴影。

[Sony FHIBE 数据说明](https://fairnessbenchmark.ai.sony/data-card/fhibe-datasheet)更直接地把自然肤色与拍摄时的表观肤色分开。两项都由被摄者报告，质检人员可以复核并修正表观属性。数据里的主、次人物是采集时指定的角色。若想研究观众会把谁看作画面主体，还要单独验证这两种定义是否吻合。

### 同一张脸，曝光改变了多少

[DAST 的采集实验](https://www.christoph-busch.de/files/Busch-DAST-IWBF-2026.pdf#page=5)为每个人拍 12 张图，使用 Canon EOS 50D 和 Sony ILCE-7M2，曝光约覆盖 −2、−1、0、+1、+2 EV。研究团队在 D65 条件下使用色度计，测量前额、左右颧部和双手共五个位置。

论文图 5 对比了正常、欠曝和过曝条件下的分类结果。作者测试的自动方法在正常曝光时更接近实测分组，在欠曝和过曝时偏离更明显。测量记录提供了独立参照，因而可以判断变化来自成片，还是人物原本就存在差异。这类对照也说明了[画质评测中参考来源]({{< relref "/posts/data-flywheel/image-quality-auto-gt/index.md" >}})的重要性。

## 5　算法能从一张人脸推断到哪一步

### 路线一　从皮肤像素提取主色

最直接的做法是检测人脸，分割皮肤，去除眼唇、眉毛和遮挡，再求均值、众数或聚类主色。颜色可以直接保留，也可以转成 ITA 或与一组色卡比较。

如果目标是复现人对人物的整体判断，问题会出在最后一步。[Google 论文附录 G](https://papers.nips.cc/paper_files/paper/2023/file/60d25b3210c92f5ba2002a8e1f1adf1c-Paper-Datasets_and_Benchmarks.pdf#page=26)比较了自动分割和手工框选纯皮肤两种方式。即使由人排除了背景，再对皮肤像素的平均 RGB 寻找距离最近的 MST 色块，结果仍然难以复现参考标签。换一个更好的分割器只能解决其中一部分问题。

### 路线二　分别估计明度和色相

[Sony 的方法附录](https://openaccess.thecvf.com/content/ICCV2023/supplemental/Thong_Beyond_Skin_Tone_ICCV_2023_supplemental.pdf)给出了从一张脸提取代表色的细节。先在皮肤掩膜内逐像素计算明度和色相角，再将像素聚成五组。每组用直方图众数代表该组的分数，保留明度最高的三组，最后按像素数量加权。

这样做可以减少胡须和阴影的干扰。放到人像画质评测中，若关心的问题恰好是半边脸陷入阴影，舍弃较暗的两组就可能让问题变得不明显。对同一张脸，估计代表色和检查暗部损失需要保留的信息不同。

### 路线三　用标注样本学习人物等级

2026 年的 [STW 预印本第二版](https://arxiv.org/html/2603.02475v2)在同一项基准测试中比较了传统颜色特征和多个视觉网络。作者提出的 SkinToneNet 微调 ViT-S/16，输入单张图像，输出十个 MST 类别之一。同人多图用于制作参考标签，模型测试时仍然对单图做预测。下表采用按人物划分训练与测试数据的结果。

{{< codex-table label="STW 预印本第二版表 1 中 SkinToneNet 的十档分类结果" compact="true" >}}
| 测试集 | 同档 | 误差 ≤ 1 级 |
| --- | ---: | ---: |
| STW | 43% | 87% |
| Google MST-E | 40% | 86% |
| Meta CCv2 | 26% | 71% |
| Meta FACET | 27% | 70% |
{{< /codex-table >}}

以参考等级 5 为例，预测 4、5、6 都算右列命中，只有 5 算左列命中。**在 STW 上，约 44% 的样本恰好差一级。** 摘要中的约 90% 还引入了类别权重。上述数字来自论文表 1 的 SkinToneNet 行，不能据此推算一整段视频里选对主角、跟住主角并判对肤色的联合成功率。

表 2 还比较了两种划分方法。随机按图片切分时，同一个人的照片可以同时出现在训练集和测试集。按人物划分时，一个人的所有图片只出现在其中一侧。输入完整图像时，作者先分别计算每一类的召回率，再取平均。这个指标叫平衡准确率，随机按图划分得到 90.5%，按人物划分则为 44.9%。把同一段视频的相邻帧随机拆开，很容易让模型在测试时再次见到熟悉的脸和背景。

同样看表 2，按人物划分后，输入完整图像的加权邻档命中率为 90.1%，只输入分割后的皮肤为 75.6%。场景里可能存在解释光照的线索，也可能存在与数据来源偶然相关的背景。换设备、换地点的外部测试有助于区分两者。

### 路线四　把光照与面部反射分开估计

一张脸在照片里偏暗，可能因为皮肤本身反射的光少，也可能因为照到脸上的光少。只给一张成片，通常有多种解释都能产生相似的像素。

[TRUST](https://trust.is.tue.mpg.de/)同时看人脸和完整场景，结合场景中的全局照明信息，推断面部反照率（albedo）。[SREDS](https://arxiv.org/abs/2104.02926)从另一个角度切入，利用二色反射模型，把皮肤区域分解为漫反射和镜面反射成分。

回到开头的场景，窗户的位置、桌灯的颜色和脸上的高光都可能帮助解释画面。这类方法输出的是受模型假设约束的估计。要知道估计离实测值有多远，仍需独立的测量参照。

## 6　从一张照片到一段多人视频

一张照片里最大的人脸可能来自路过镜头的行人。两人轮流讲话，当前说话的人也未必是摄影师一直在跟拍的人。把肤色预测给错了人，即使每一张脸的颜色都判断正确，最终的素材标签也会错。

主体选择本身有一条独立的研究线。[VIP](https://research.google/pubs/vip-finding-important-people-in-images/)研究合影中的人物重要性，[Key Actors](https://research.google/pubs/detecting-events-and-key-actors-in-multi-person-videos/)关注谁参与了关键事件，[H2V](https://arxiv.org/abs/2101.04051)为了把横屏视频裁成竖屏，结合位置、外观和视觉显著性选择要保留的主体，再跟踪其运动。三者分别对应画面关注点、事件参与者和构图保留对象。

下面用一张图标出这些工作与肤色研究之间的关系。不同分支对应不同的研究问题。

{{< mermaid >}}
---
config:
  htmlLabels: false
  flowchart:
    padding: 10
    minNodeWidth: 80
    nodeSpacing: 20
---
flowchart TD
  A["单图 · 图片序列 · 视频"]:::client --> B["选定主体，关联同一人物"]:::service
  B --> C["定位脸上可见的皮肤"]:::engine
  C --> D["逐帧测色"]:::runtime
  C --> E["多图比对"]:::runtime
  D --> F["明度与色相"]:::storage
  E --> G["人物参考档"]:::storage
{{< /mermaid >}}

图 2　单张图片可以直接测量画面里的颜色。图片序列和视频还需要知道哪些画面属于同一人物，才能讨论跨帧的一致性。图中归纳了不同工作的关系，所引论文分别验证了其中的环节。

### 连拍、视频轨迹与跨镜头人物

- **单张图片。** FACET 给出了逐个框选人物的方法。两个人脸一个在阳光下、一个在阴影里，单个全图标签无法说明它描述的是谁。
- **连拍或图片序列。** 如果已经知道是一组同人照片，可以像 STW 那样放在一起看。若序列只是按时间排序，拍摄者可能已经转向旁边的人，前一张的主体不能直接沿用。
- **连续镜头。** 同一张脸从画面左边走到右边，可以在一条人物轨迹上比较颜色。出现遮挡时，首先要核对轨迹有没有换人。没有可见皮肤的帧，仍可记录人物在场，颜色观测则可以缺失。
- **剪辑视频。** 正反打镜头会切换人物，同一个人也可能隔几分钟重新出现。镜头内的轨迹编号只能证明一段连续关联。跨镜头是否为同一人，需要额外依据。

### 多帧投票究竟在统计什么

假设同一人物有 10 张接近中性光的清晰照片，模型都判为 4 级。另有 90 张来自同一段逆光连拍，模型都判为 6 级。按帧投票，6 级占 90%。把那段连拍只保留一张，4 级就占了约 91%。**没有增加任何新的光照条件，改变采样密度就能翻转多数票。**

如果问题是「观众有多少时间看到较暗的脸」，长镜头确实应该占更大比重，采样不均匀时还要按实际时长计算。如果问题是「综合不同场景，这个人更接近哪个参考档位」，连拍的 90 帧有多大独立信息量就值得商榷。这个算例也没有告诉我们 4 级和 6 级哪一个更接近人物的参考值。

## 7　有哪些开源工具和商业接口

下面按输入和输出来看公开实现。代码、预训练权重和训练图片往往由不同许可覆盖。表中的用途与限制依据项目方截至 2026 年 12 月 28 日的公开说明，未在同一批素材上复测这些模型或调用商业接口。

{{< codex-table label="肤色分析工具、模型与商业接口的输入输出" >}}
| 项目 | 输入与输出 | 使用前需要了解的条件 |
| --- | --- | --- |
| [Sony skin-tone-extraction](https://github.com/SonyResearch/skin-tone-extraction) | 图片与皮肤掩膜，批量输出明度、色相、ITA、RGB 等 | 代码为 MIT，调用方提供掩膜，可比较均值、众数及多种聚类方法 |
| [Sony apparent_skincolor](https://github.com/SonyResearch/apparent_skincolor) | 基于皮肤区域分析明度和色相 | ICCV 2023 配套研究代码，公开了数据分析实验 |
| [SkinToneClassifier / STONE](https://github.com/ChenglongMa/SkinToneClassifier) | 图片中每张脸的主色及色卡类别 | GPL-3.0，默认色卡为 PERLA，不能把编号直接当作 MST |
| [SkinToneNet / STW](https://github.com/vitorpmh/STW) | 从单张图像预测 MST 十级之一 | 作者说明分享的模型与论文模型不同，效果也有差异。各来源数据分别授权 |
| [Shinshilla](https://huggingface.co/LITVA2006/shinshilla-monk-skin-tone) | 照片中每张脸的 MST 等级、连续分值和十档概率 | 社区模型，约 13 MB，权重为 CC BY-NC-SA 4.0。性能数据由作者提供 |
| [TRUST](https://trust.is.tue.mpg.de/) | 人脸和场景，估计面部反照率 | 研究用途，输出还需按目标任务解释 |
| [旷视 Face++ 皮肤分析](https://www.faceplusplus.com.cn/document/guide_docs/skin_analyze_professional) | 面部位置、五档肤色及另一套六档色调分类 | 厂商自定义标签，第二套还包含异常色值 |
| [Perfect Corp](https://docs.perfectcorp.com/reference/ai_skin_tone_analysis/section/overview/integration-guide) | 正面人像，返回十六进制肤色值 | 文档要求脸宽超过图像宽度的 60%，远景视频与这种输入有明显差异 |
{{< /codex-table >}}

这里最容易误读的是「公开数据」。[MST-E](https://research.google/blog/consensus-and-subjectivity-of-skin-tone-annotation-for-ml-fairness/)允许研究和培训人工标注员，明确禁止拿图片训练机器学习模型。[FACET](https://ai.meta.com/datasets/facet/)限非商业研究评测。[CCv2](https://ai.meta.com/datasets/casual-conversations-v2-dataset/)对可用于训练的标签另有限制。[FHIBE](https://fairnessbenchmark.ai.sony/data-card/fhibe-datasheet)主要用于评测，只对特定偏差检测或缓解方法开放训练例外。[DAST](https://github.com/dasec/DAST-SkinTone-database)的完整数据可申请学术或商业使用。

## 8　怎样读懂一次肤色评测

假设新版本相机在进屋时更快提亮了人脸。人物分档模型对前后两版都给出 4 级，说明这个例子里的分档稳定。若画面测量显示新版的脸部明度更早回升，也完全说得通。判断两个结果有没有价值，取决于拿什么作对照。

{{< codex-table label="人物肤色与画质评测问题的对照关系" >}}
| 想知道什么 | 可以对照什么 | 单看什么容易误判 |
| --- | --- | --- |
| 主体有没有选错 | 人工指定的目标框、轨迹和切镜位置 | 仅看已裁好的人脸分类准确率 |
| 分档能否泛化到新人物 | 按人物隔离的测试集，精确命中、邻档命中及各档召回 | 同人相邻帧随机切分后的总准确率 |
| 同人跨光照能否稳定 | 同人不同场景相对独立参考的偏差与波动 | 只看波动，恒定输出也能很稳定 |
| 拍摄时肤色怎样变化 | 同一人物同一部位的明度、色相时间曲线，结合曝光和白平衡记录 | 整段视频一个平均色 |
| 困难样本有没有消失 | 按条件统计漏检、遮挡、无法判断和有效覆盖率 | 仅在成功出标签的样本上算准确率 |
{{< /codex-table >}}

再看一个与画质有关的细节。对于同一段内容，[SDR 和 HDR 的观看链路]({{< relref "/posts/basics/sdr-hdr-on-mac/index.md" >}})可能不同。比较不同相机或不同版本时，需说明取样来自传感器数据、Log 编码、渲染后的 SDR，还是经过显示映射的 HDR。直接把不同编码下的像素值放到同一张图里，读者很难分清颜色差异发生在拍摄、处理还是显示环节。

这次查到的公开研究，分别提供了人物标注、视频统计、颜色测量和主体选择的证据。我还没找到一套公开基准，能在同一批自然视频上同时验证多人主体选择、跨镜头关联、不同相机处理和最终肤色标签。某个单图模型的成绩，离这个问题还有几步。

回到开头那段进屋的视频。为了给人物找一张代表照，标注员可能会选曝光稳定、没有明显色偏的那一帧。为了弄清楚相机花了多久才把脸拍亮，画质工程师需要从最暗的那一帧看起。**同一帧可以不适合给人物定级，却恰好是评测相机最有用的证据。**
