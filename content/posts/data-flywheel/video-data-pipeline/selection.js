(() => {
  const demo = document.querySelector(".vp-demo");
  if (!demo) return;

  const controls = demo.querySelector(".vp-controls");
  const rerank = controls.querySelector('[value="rank"]');
  const routes = [...controls.querySelectorAll("input")].filter(input => input !== rerank);
  const names = Object.fromEntries(routes.map(input => [input.value, input.parentElement.textContent.trim()]));
  const list = demo.querySelector(".vp-candidates");
  const clips = [...list.querySelectorAll("li[data-via]")].map(row => ({
    row,
    id: row.querySelector("b").textContent,
    via: row.dataset.via.split(" "),
    score: row.dataset.score,
    verdict: row.querySelector("strong").textContent
  }));

  // Only clips that passed the event and split checks have a query-specific score.
  function updateSelection() {
    const enabled = new Set(routes.filter(input => input.checked).map(input => input.value));
    const queue = [], excluded = [], missed = [];
    let hits = 0;
    for (const clip of clips) {
      const { row, via, score, verdict } = clip;
      const matches = via.filter(route => enabled.has(route));
      const found = matches.length > 0;
      hits += matches.length;
      if (!found) missed.push(clip);
      else if (score === undefined) excluded.push(clip);
      else queue.push({ ...clip, count: matches.length });

      row.classList.toggle("vp-off", !found);
      row.querySelector("small").textContent = found ? matches.map(route => names[route]).join("、") : "—";
      row.querySelector("strong").textContent = found ? verdict : "未命中";
      row.querySelector("i").textContent = !found || score === undefined
        ? "—" : rerank.checked ? score : matches.length + " 路";
    }

    // Review decisions are independent of both ranking modes.
    queue.sort((a, b) => {
      const delta = rerank.checked ? Number(b.score) - Number(a.score) : b.count - a.count;
      return delta || a.id.localeCompare(b.id);
    });
    const selected = queue.filter(clip => clip.row.hasAttribute("data-use")).map(clip => clip.id).sort();
    list.replaceChildren(...[...queue, ...excluded, ...missed].map(clip => clip.row));
    demo.querySelector(".vp-count").textContent =
      `${hits} 次命中 → ${queue.length + excluded.length} 个片段 → ${queue.length} 个待审事件`;
    demo.querySelector(".vp-priority").textContent = queue.length
      ? "优先复核　" + queue.slice(0, 3).map(clip => clip.id).join(" → ") : "请选择至少一个召回入口。";
    demo.querySelector(".vp-key").textContent =
      "排序依据为" + (rerank.checked ? "重排分数" : "命中路数") + "，右侧为复核或分流结果。";
    demo.querySelector(".vp-result").textContent =
      `全部复核后入选 ${selected.length} 条　` + selected.join("、");
  }

  controls.hidden = false;
  controls.addEventListener("change", updateSelection);
  updateSelection();
})();
