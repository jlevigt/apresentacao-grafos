(() => {
  const canvas = document.getElementById("pg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const presetSel = document.getElementById("pg-preset");
  const caseBadge = document.getElementById("pg-case-badge");
  const btnBfs = document.getElementById("pg-run-bfs");
  const btnDfs = document.getElementById("pg-run-dfs");
  const btnBst = document.getElementById("pg-run-bst");
  const btnPrev = document.getElementById("pg-step-prev");
  const btnPlay = document.getElementById("pg-play-pause");
  const btnNext = document.getElementById("pg-step-next");
  const btnReset = document.getElementById("pg-reset-sim");
  const hintEl = document.getElementById("pg-hint");

  const codeTitle = document.getElementById("pg-code-title");
  const debugCodeEl = document.getElementById("pg-debug-code");
  const currentVal = document.getElementById("pg-current-val");
  const structLabel = document.getElementById("pg-struct-label");
  const structVal = document.getElementById("pg-struct-val");
  const visitedVal = document.getElementById("pg-visited-val");
  const parentVal = document.getElementById("pg-parent-val");
  const orderVal = document.getElementById("pg-order-val");
  const pathVal = document.getElementById("pg-path-val");
  const stepDesc = document.getElementById("pg-step-desc");

  const VIRTUAL_W = 700;
  const VIRTUAL_H = 400;

  const CODE_TEMPLATES = {
    bfs: [
      "visited = {start}; parent = {start: None}; queue = deque([start])",
      "while queue:",
      "    current = queue.popleft(); visit_order.append(current)",
      "    if current == target: break  # alvo encontrado!",
      "    for neighbor in neighbors(current):",
      "        if neighbor not in visited:",
      "            visited.add(neighbor); parent[neighbor] = current",
      "            queue.append(neighbor)",
    ],
    dfs: [
      "visited = set(); parent = {start: None}",
      "def _dfs(current):",
      "    visited.add(current); visit_order.append(current)",
      "    if current == target: return True  # alvo encontrado!",
      "    for neighbor in neighbors(current):",
      "        if neighbor not in visited:",
      "            parent[neighbor] = current",
      "            if _dfs(neighbor): return True",
    ],
    bst: [
      "current = root  # inicia na raiz da BST",
      "while current is not None:",
      "    visit_order.append(current)",
      "    if target == current: break  # alvo encontrado!",
      "    elif target < current:",
      "        current = current.left   # descarta metade direita",
      "    else:",
      "        current = current.right  # descarta metade esquerda",
    ],
  };

  const CASES = {
    "bfs-melhor-tudo": {
      start: "A",
      target: "G",
      isBst: false,
      hint: "Caso 1 (A → G): BFS acha em menos visitas (5 vs 7) e menos saltos (2 vs 6).",
      nodes: [
        { id: "A", x: 75, y: 215 },
        { id: "B", x: 170, y: 115 },
        { id: "D", x: 270, y: 75 },
        { id: "E", x: 375, y: 75 },
        { id: "F", x: 480, y: 75 },
        { id: "H", x: 585, y: 120 },
        { id: "C", x: 290, y: 315 },
        { id: "G", x: 585, y: 295 },
      ],
      edges: [
        { u: "A", v: "B" },
        { u: "A", v: "C" },
        { u: "B", v: "D" },
        { u: "D", v: "E" },
        { u: "E", v: "F" },
        { u: "F", v: "H" },
        { u: "H", v: "G" },
        { u: "C", v: "G" },
      ],
    },
    "dfs-menos-visitas": {
      start: "A",
      target: "G",
      isBst: false,
      hint: "Caso 2 (A → G): DFS visita menos nós (5 vs 7), mas faz mais saltos (4 vs 2).",
      nodes: [
        { id: "A", x: 85, y: 210 },
        { id: "B", x: 215, y: 125 },
        { id: "C", x: 215, y: 325 },
        { id: "D", x: 365, y: 65 },
        { id: "H", x: 345, y: 155 },
        { id: "I", x: 345, y: 230 },
        { id: "E", x: 505, y: 65 },
        { id: "G", x: 585, y: 265 },
      ],
      edges: [
        { u: "A", v: "B" },
        { u: "A", v: "C" },
        { u: "B", v: "D" },
        { u: "B", v: "H" },
        { u: "B", v: "I" },
        { u: "D", v: "E" },
        { u: "E", v: "G" },
        { u: "C", v: "G" },
      ],
    },
    "dfs-mais-visitas-mesmo-salto": {
      start: "A",
      target: "G",
      isBst: false,
      hint: "Caso 3 (A → G): DFS visita mais nós (9 vs 5) por causa do backtracking, com mesmo nº de saltos (2).",
      nodes: [
        { id: "A", x: 80, y: 215 },
        { id: "B", x: 195, y: 120 },
        { id: "C", x: 195, y: 320 },
        { id: "D", x: 305, y: 75 },
        { id: "E", x: 405, y: 75 },
        { id: "F", x: 505, y: 75 },
        { id: "H", x: 595, y: 150 },
        { id: "I", x: 595, y: 245 },
        { id: "G", x: 420, y: 320 },
      ],
      edges: [
        { u: "A", v: "B" },
        { u: "A", v: "C" },
        { u: "B", v: "D" },
        { u: "D", v: "E" },
        { u: "E", v: "F" },
        { u: "F", v: "H" },
        { u: "H", v: "I" },
        { u: "C", v: "G" },
      ],
    },
    empate: {
      start: "A",
      target: "D",
      isBst: false,
      hint: "Caso 4 (A → D): Empate exato — BFS e DFS visitam 4 nós e acham o mesmo caminho (3 saltos).",
      nodes: [
        { id: "A", x: 90, y: 200 },
        { id: "B", x: 220, y: 200 },
        { id: "C", x: 350, y: 200 },
        { id: "D", x: 490, y: 110 },
        { id: "E", x: 490, y: 290 },
        { id: "F", x: 610, y: 200 },
      ],
      edges: [
        { u: "A", v: "B" },
        { u: "B", v: "C" },
        { u: "C", v: "D" },
        { u: "C", v: "E" },
        { u: "D", v: "F" },
        { u: "E", v: "F" },
      ],
    },
    "bst-arvore": {
      start: "50",
      target: "93",
      isBst: true,
      hint: "Caso 5 (BST 50 → 93): Busca Binária visita 4 nós O(log N) vs. 15 nós na BFS e DFS O(N)!",
      nodes: [
        { id: "50", x: 350, y: 52 },
        { id: "25", x: 190, y: 140 },
        { id: "75", x: 510, y: 140 },
        { id: "12", x: 110, y: 235 },
        { id: "37", x: 270, y: 235 },
        { id: "62", x: 430, y: 235 },
        { id: "87", x: 590, y: 235 },
        { id: "6", x: 65, y: 335 },
        { id: "18", x: 155, y: 335 },
        { id: "31", x: 225, y: 335 },
        { id: "43", x: 315, y: 335 },
        { id: "56", x: 385, y: 335 },
        { id: "68", x: 475, y: 335 },
        { id: "81", x: 545, y: 335 },
        { id: "93", x: 635, y: 335 },
      ],
      edges: [
        { u: "50", v: "25" }, { u: "50", v: "75" },
        { u: "25", v: "12" }, { u: "25", v: "37" },
        { u: "75", v: "62" }, { u: "75", v: "87" },
        { u: "12", v: "6" },  { u: "12", v: "18" },
        { u: "37", v: "31" }, { u: "37", v: "43" },
        { u: "62", v: "56" }, { u: "62", v: "68" },
        { u: "87", v: "81" }, { u: "87", v: "93" },
      ],
      bstChildren: {
        "50": { left: "25", right: "75" },
        "25": { left: "12", right: "37" },
        "75": { left: "62", right: "87" },
        "12": { left: "6", right: "18" },
        "37": { left: "31", right: "43" },
        "62": { left: "56", right: "68" },
        "87": { left: "81", right: "93" },
      },
    },
  };

  let activeCaseKey = "bfs-melhor-tudo";
  let activeCase = CASES[activeCaseKey];
  let simSteps = [];
  let simIndex = -1;
  let simAlgo = null;
  let playTimer = null;

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function sortIds(list) {
    if (activeCase.isBst) {
      return list.sort((a, b) => Number(a) - Number(b));
    }
    return list.sort((a, b) => a.localeCompare(b));
  }

  function getNeighbors(id) {
    const list = [];
    activeCase.edges.forEach((e) => {
      if (e.u === id) list.push(e.v);
      else if (e.v === id) list.push(e.u);
    });
    return sortIds([...new Set(list)]);
  }

  function reconstructPath(parent, start, target) {
    if (!target || !(target in parent)) return [];
    const path = [];
    let cur = target;
    while (cur !== null && cur !== undefined) {
      path.push(cur);
      cur = parent[cur];
    }
    path.reverse();
    return path[0] === start ? path : [];
  }

  function buildBfsSteps(start, target) {
    const steps = [];
    const visited = new Set([start]);
    const parent = { [start]: null };
    const queue = [start];
    const visitOrder = [];
    const treeEdges = [];

    steps.push({
      line: 0,
      current: null,
      frontier: [...queue],
      visited: new Set(visited),
      parent: { ...parent },
      treeEdges: [],
      order: [],
      path: [],
      desc: `Inicializa visited={'${start}'}, parent={'${start}': None} e queue=['${start}'].`,
    });

    while (queue.length > 0) {
      const u = queue.shift();
      visitOrder.push(u);

      steps.push({
        line: 2,
        current: u,
        frontier: [...queue],
        visited: new Set(visited),
        parent: { ...parent },
        treeEdges: [...treeEdges],
        order: [...visitOrder],
        path: [],
        desc: `queue.popleft() → current = '${u}'. Adiciona '${u}' em visit_order.`,
      });

      if (u === target) {
        const path = reconstructPath(parent, start, target);
        steps.push({
          line: 3,
          current: u,
          frontier: [...queue],
          visited: new Set(visited),
          parent: { ...parent },
          treeEdges: [...treeEdges],
          order: [...visitOrder],
          path,
          desc: `Alvo '${target}' encontrado após ${visitOrder.length} visitas! Caminho: ${path.length - 1} saltos.`,
        });
        return steps;
      }

      for (const v of getNeighbors(u)) {
        if (!visited.has(v)) {
          visited.add(v);
          parent[v] = u;
          queue.push(v);
          treeEdges.push([u, v]);

          steps.push({
            line: 6,
            current: u,
            frontier: [...queue],
            visited: new Set(visited),
            parent: { ...parent },
            treeEdges: [...treeEdges],
            order: [...visitOrder],
            path: [],
            desc: `'${v}' não está em visited → marca visited, parent['${v}']='${u}' e enfileira.`,
          });
        }
      }
    }
    return steps;
  }

  function buildDfsSteps(start, target) {
    const steps = [];
    const visited = new Set();
    const parent = { [start]: null };
    const stack = [start];
    const visitOrder = [];
    const treeEdges = [];
    let found = false;

    steps.push({
      line: 0,
      current: null,
      frontier: [...stack],
      visited: new Set(),
      parent: { ...parent },
      treeEdges: [],
      order: [],
      path: [],
      desc: `Inicializa visited=set(), parent={'${start}': None} e chama _dfs('${start}').`,
    });

    function dfsRec(u) {
      if (found) return;
      visited.add(u);
      visitOrder.push(u);

      steps.push({
        line: 2,
        current: u,
        frontier: [...stack],
        visited: new Set(visited),
        parent: { ...parent },
        treeEdges: [...treeEdges],
        order: [...visitOrder],
        path: [],
        desc: `Entra em _dfs('${u}'): marca em visited e registra em visit_order.`,
      });

      if (u === target) {
        found = true;
        const path = reconstructPath(parent, start, target);
        steps.push({
          line: 3,
          current: u,
          frontier: [...stack],
          visited: new Set(visited),
          parent: { ...parent },
          treeEdges: [...treeEdges],
          order: [...visitOrder],
          path,
          desc: `Alvo '${target}' encontrado após ${visitOrder.length} visitas! Caminho: ${path.length - 1} saltos.`,
        });
        return;
      }

      for (const v of getNeighbors(u)) {
        if (found) return;
        if (!visited.has(v)) {
          parent[v] = u;
          treeEdges.push([u, v]);
          stack.push(v);

          steps.push({
            line: 7,
            current: u,
            frontier: [...stack],
            visited: new Set(visited),
            parent: { ...parent },
            treeEdges: [...treeEdges],
            order: [...visitOrder],
            path: [],
            desc: `'${v}' não está em visited → parent['${v}']='${u}' e mergulha em _dfs('${v}').`,
          });

          dfsRec(v);
          if (!found) {
            stack.pop();
            steps.push({
              line: 4,
              current: u,
              frontier: [...stack],
              visited: new Set(visited),
              parent: { ...parent },
              treeEdges: [...treeEdges],
              order: [...visitOrder],
              path: [],
              desc: `Backtracking: ramo de '${v}' esgotado, retorna para '${u}'.`,
            });
          }
        }
      }
    }

    dfsRec(start);
    return steps;
  }

  function buildBstSteps(start, target) {
    const steps = [];
    const visited = new Set();
    const parent = { [start]: null };
    const visitOrder = [];
    const treeEdges = [];
    const targetNum = Number(target);
    let current = start;

    steps.push({
      line: 0,
      current: null,
      frontier: [`raiz = ${start}`],
      visited: new Set(),
      parent: { ...parent },
      treeEdges: [],
      order: [],
      path: [],
      desc: `Inicia Busca Binária (BST) na raiz ${start} procurando ${target}.`,
    });

    while (current) {
      visited.add(current);
      visitOrder.push(current);
      const curNum = Number(current);

      steps.push({
        line: 2,
        current,
        frontier: [`comparar ${targetNum} vs ${curNum}`],
        visited: new Set(visited),
        parent: { ...parent },
        treeEdges: [...treeEdges],
        order: [...visitOrder],
        path: [],
        desc: `Visita ${current} e compara target (${targetNum}) com current (${curNum}).`,
      });

      if (targetNum === curNum) {
        const path = reconstructPath(parent, start, target);
        steps.push({
          line: 3,
          current,
          frontier: [`${targetNum} == ${curNum}`],
          visited: new Set(visited),
          parent: { ...parent },
          treeEdges: [...treeEdges],
          order: [...visitOrder],
          path,
          desc: `Alvo ${target} encontrado em apenas ${visitOrder.length} visitas! O(log N) (${path.length - 1} saltos).`,
        });
        return steps;
      }

      const children = activeCase.bstChildren?.[current] || {};
      if (targetNum < curNum) {
        const nextNode = children.left;
        if (nextNode) {
          parent[nextNode] = current;
          treeEdges.push([current, nextNode]);
        }
        steps.push({
          line: 5,
          current,
          frontier: [`${targetNum} < ${curNum} → esquerda (${nextNode || "None"})`],
          visited: new Set(visited),
          parent: { ...parent },
          treeEdges: [...treeEdges],
          order: [...visitOrder],
          path: [],
          desc: `${targetNum} < ${curNum}: descarta toda a subárvore direita e vai para ${nextNode}.`,
        });
        current = nextNode || null;
      } else {
        const nextNode = children.right;
        if (nextNode) {
          parent[nextNode] = current;
          treeEdges.push([current, nextNode]);
        }
        steps.push({
          line: 7,
          current,
          frontier: [`${targetNum} > ${curNum} → direita (${nextNode || "None"})`],
          visited: new Set(visited),
          parent: { ...parent },
          treeEdges: [...treeEdges],
          order: [...visitOrder],
          path: [],
          desc: `${targetNum} > ${curNum}: descarta toda a subárvore esquerda e vai para ${nextNode}.`,
        });
        current = nextNode || null;
      }
    }
    return steps;
  }

  function renderCodeBox(algo, activeLine) {
    if (!algo || !CODE_TEMPLATES[algo]) {
      codeTitle.textContent = "Debug — Código em Execução";
      debugCodeEl.innerHTML = '<div class="debug-line">Selecione BFS, DFS ou BST acima para iniciar o debug.</div>';
      return;
    }
    const labels = { bfs: "Debug — BFS (Fila)", dfs: "Debug — DFS (Pilha/Recursão)", bst: "Debug — Busca Binária (BST)" };
    codeTitle.textContent = labels[algo];
    debugCodeEl.innerHTML = CODE_TEMPLATES[algo]
      .map((txt, idx) => `<div class="debug-line${idx === activeLine ? " active-line" : ""}">${txt.replace(/</g, "&lt;")}</div>`)
      .join("");
  }

  function clearSimulation() {
    stopAutoPlay();
    simSteps = [];
    simIndex = -1;
    simAlgo = null;
    renderCodeBox(null, -1);
    currentVal.innerHTML = "—";
    structLabel.innerHTML = "<code>queue</code> / <code>stack</code>:";
    structVal.innerHTML = "—";
    visitedVal.innerHTML = "—";
    parentVal.innerHTML = "—";
    orderVal.innerHTML = "—";
    pathVal.textContent = "—";
    stepDesc.textContent = activeCase.hint;
    draw();
  }

  function renderSimState() {
    if (simIndex < 0 || simIndex >= simSteps.length) return;
    const st = simSteps[simIndex];
    renderCodeBox(simAlgo, st.line);

    currentVal.innerHTML = st.current
      ? `<span class="chip current">${st.current}</span>`
      : '<span class="chip">None</span>';

    if (simAlgo === "bfs") structLabel.innerHTML = "<code>queue</code> (FIFO):";
    else if (simAlgo === "dfs") structLabel.innerHTML = "<code>stack</code> (LIFO):";
    else structLabel.innerHTML = "Decisão BST:";

    structVal.innerHTML = st.frontier.length
      ? st.frontier.map((id) => `<span class="chip">${id}</span>`).join("")
      : '<span class="chip">vazia</span>';

    const visArr = [...st.visited];
    visitedVal.innerHTML = visArr.length
      ? visArr.map((id) => `<span class="chip visited-chip">${id}</span>`).join("")
      : '<span class="chip">{}</span>';

    const parentEntries = Object.entries(st.parent);
    parentVal.innerHTML = parentEntries.length
      ? parentEntries.map(([child, par]) => `<span class="chip">${child}←${par ?? "∅"}</span>`).join("")
      : "—";

    orderVal.innerHTML = st.order.length
      ? st.order
          .map((id) => `<span class="chip${id === st.current ? " current" : ""}">${id}</span>`)
          .join("")
      : "—";

    if (st.path.length) {
      pathVal.textContent = `${st.path.join(" → ")} (${st.path.length - 1} saltos | ${st.order.length} visitas)`;
    } else {
      pathVal.textContent = st.order.length ? `${st.order.length} vértices visitados` : "—";
    }

    stepDesc.textContent = `[Etapa ${simIndex + 1}/${simSteps.length}] ${st.desc}`;
    draw();
  }

  function startSimulation(algo) {
    if (algo === "bst" && !activeCase.isBst) return;
    stopAutoPlay();
    simAlgo = algo;
    const { start, target } = activeCase;
    if (algo === "bfs") simSteps = buildBfsSteps(start, target);
    else if (algo === "dfs") simSteps = buildDfsSteps(start, target);
    else simSteps = buildBstSteps(start, target);

    simIndex = 0;
    renderSimState();
    startAutoPlay();
  }

  function startAutoPlay() {
    stopAutoPlay();
    if (!simSteps.length) return;
    btnPlay.textContent = "⏸ Pausar";
    playTimer = setInterval(() => {
      if (simIndex < simSteps.length - 1) {
        simIndex++;
        renderSimState();
      } else {
        stopAutoPlay();
      }
    }, 850);
  }

  function stopAutoPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    btnPlay.textContent = "⏯ Auto";
  }

  function loadCase(key) {
    activeCaseKey = key;
    activeCase = CASES[key];
    caseBadge.textContent = `${activeCase.start} → ${activeCase.target}`;
    hintEl.textContent = activeCase.hint;
    btnBst.disabled = !activeCase.isBst;
    clearSimulation();
  }

  function draw() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width || canvas.width;
    const h = rect.height || canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Proportional fit from virtual 700x400 space into actual canvas size
    const scale = Math.min(w / VIRTUAL_W, h / VIRTUAL_H);
    const offsetX = (w - VIRTUAL_W * scale) / 2;
    const offsetY = (h - VIRTUAL_H * scale) / 2;
    const toX = (vx) => offsetX + vx * scale;
    const toY = (vy) => offsetY + vy * scale;
    const nodeRadius = Math.max(13, Math.min(20, (activeCase.isBst ? 16 : 20) * scale));

    const nodeMap = new Map(activeCase.nodes.map((n) => [n.id, { id: n.id, x: toX(n.x), y: toY(n.y) }]));
    const st = simIndex >= 0 ? simSteps[simIndex] : null;
    const { start, target } = activeCase;

    const pathPairs = new Set();
    if (st && st.path.length > 1) {
      for (let i = 0; i < st.path.length - 1; i++) {
        pathPairs.add(`${st.path[i]}->${st.path[i + 1]}`);
      }
    }

    // Draw edges
    activeCase.edges.forEach((e) => {
      const a = nodeMap.get(e.u);
      const b = nodeMap.get(e.v);
      if (!a || !b) return;

      const inPath = pathPairs.has(`${e.u}->${e.v}`) || pathPairs.has(`${e.v}->${e.u}`);
      const inTree =
        st &&
        st.treeEdges.some(([tu, tv]) => (tu === e.u && tv === e.v) || (tu === e.v && tv === e.u));

      let color = "#CBD5E1";
      let width = 2.5;
      if (inPath) {
        color = "#EA580C";
        width = 4.5;
      } else if (inTree) {
        color = "#1D4ED8";
        width = 3.5;
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    // Draw nodes
    nodeMap.forEach((n) => {
      let fill = "#111726";
      let stroke = "#475569";
      let lineW = 2.2;

      if (st) {
        if (n.id === st.current) {
          fill = "#EA580C";
          stroke = "#111726";
          lineW = 3.5;
        } else if (st.path.includes(n.id)) {
          fill = "#EA580C";
          stroke = "#1E40AF";
          lineW = 3.2;
        } else if (st.visited.has(n.id)) {
          fill = "#1D4ED8";
          stroke = "#1E40AF";
        }
      } else {
        if (n.id === start) {
          fill = "#1D4ED8";
          stroke = "#1E40AF";
        } else if (n.id === target) {
          fill = "#EA580C";
          stroke = "#111726";
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = lineW;
      ctx.strokeStyle = stroke;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `bold ${Math.max(11, Math.round(nodeRadius * 0.72))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.id, n.x, n.y);
    });
  }

  presetSel.addEventListener("change", () => loadCase(presetSel.value));
  btnBfs.addEventListener("click", () => startSimulation("bfs"));
  btnDfs.addEventListener("click", () => startSimulation("dfs"));
  btnBst.addEventListener("click", () => startSimulation("bst"));
  btnReset.addEventListener("click", clearSimulation);

  btnPrev.addEventListener("click", () => {
    stopAutoPlay();
    if (simIndex > 0) {
      simIndex--;
      renderSimState();
    }
  });

  btnNext.addEventListener("click", () => {
    stopAutoPlay();
    if (simIndex < simSteps.length - 1) {
      simIndex++;
      renderSimState();
    }
  });

  btnPlay.addEventListener("click", () => {
    if (!simSteps.length) return;
    if (playTimer) stopAutoPlay();
    else startAutoPlay();
  });

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("slidechange", (e) => {
    if (e.detail.index === 13) {
      requestAnimationFrame(resizeCanvas);
    }
  });

  loadCase(presetSel.value);
  resizeCanvas();
})();
