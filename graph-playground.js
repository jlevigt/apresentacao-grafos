(() => {
  const canvas = document.getElementById("pg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const modeBtns = Array.from(document.querySelectorAll("[data-mode]"));
  const directedChk = document.getElementById("pg-directed");
  const weightedChk = document.getElementById("pg-weighted");
  const presetSel = document.getElementById("pg-preset");
  const startSel = document.getElementById("pg-start");
  const targetSel = document.getElementById("pg-target");
  const btnBfs = document.getElementById("pg-run-bfs");
  const btnDfs = document.getElementById("pg-run-dfs");
  const btnPrev = document.getElementById("pg-step-prev");
  const btnPlay = document.getElementById("pg-play-pause");
  const btnNext = document.getElementById("pg-step-next");
  const btnReset = document.getElementById("pg-reset-sim");
  const hintEl = document.getElementById("pg-hint");

  const structLabel = document.getElementById("pg-struct-label");
  const structVal = document.getElementById("pg-struct-val");
  const orderVal = document.getElementById("pg-order-val");
  const pathVal = document.getElementById("pg-path-val");
  const stepDesc = document.getElementById("pg-step-desc");

  const NODE_RADIUS = 20;

  let nodes = [];
  let edges = [];
  let mode = "move";
  let directed = false;
  let weighted = false;
  let edgeSource = null;
  let draggingNode = null;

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

  function nextLabel() {
    const used = new Set(nodes.map((n) => n.id));
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i);
      if (!used.has(ch)) return ch;
    }
    let idx = 1;
    while (used.has(`V${idx}`)) idx++;
    return `V${idx}`;
  }

  function loadPreset(name) {
    stopAutoPlay();
    clearSimulation();
    edgeSource = null;

    if (name === "aula") {
      nodes = [
        { id: "A", x: 110, y: 205 },
        { id: "B", x: 245, y: 105 },
        { id: "C", x: 245, y: 305 },
        { id: "D", x: 405, y: 80 },
        { id: "E", x: 405, y: 205 },
        { id: "F", x: 405, y: 330 },
        { id: "G", x: 575, y: 205 },
      ];
      edges = [
        { u: "A", v: "B", w: 2 },
        { u: "A", v: "C", w: 4 },
        { u: "B", v: "D", w: 1 },
        { u: "B", v: "E", w: 3 },
        { u: "C", v: "F", w: 5 },
        { u: "E", v: "F", w: 2 },
        { u: "D", v: "G", w: 4 },
        { u: "F", v: "G", w: 1 },
      ];
    } else if (name === "dfs-menos-passos") {
      // DFS (A->G): visita 5 nós [A,B,D,E,G], caminho de 4 arestas.
      // BFS (A->G): visita 7 nós [A,B,C,D,H,I,G], caminho de 2 arestas (A->C->G).
      nodes = [
        { id: "A", x: 95, y: 210 },
        { id: "B", x: 225, y: 125 },
        { id: "C", x: 225, y: 325 },
        { id: "D", x: 375, y: 65 },
        { id: "H", x: 350, y: 155 },
        { id: "I", x: 350, y: 230 },
        { id: "E", x: 515, y: 65 },
        { id: "G", x: 585, y: 265 },
      ];
      edges = [
        { u: "A", v: "B", w: 1 },
        { u: "A", v: "C", w: 1 },
        { u: "B", v: "D", w: 1 },
        { u: "B", v: "H", w: 1 },
        { u: "B", v: "I", w: 1 },
        { u: "D", v: "E", w: 1 },
        { u: "E", v: "G", w: 1 },
        { u: "C", v: "G", w: 1 },
      ];
    } else if (name === "bfs-melhor") {
      // BFS (A->G): visita 5 nós [A,B,C,D,G], caminho A->C->G.
      // DFS (A->G): visita 9 nós (mergulha em B->D->E->F->H->I antes de voltar para C->G).
      nodes = [
        { id: "A", x: 90, y: 215 },
        { id: "B", x: 210, y: 120 },
        { id: "C", x: 210, y: 320 },
        { id: "D", x: 320, y: 80 },
        { id: "E", x: 420, y: 80 },
        { id: "F", x: 520, y: 80 },
        { id: "H", x: 605, y: 155 },
        { id: "I", x: 605, y: 245 },
        { id: "G", x: 430, y: 320 },
      ];
      edges = [
        { u: "A", v: "B", w: 1 },
        { u: "A", v: "C", w: 1 },
        { u: "B", v: "D", w: 1 },
        { u: "D", v: "E", w: 1 },
        { u: "E", v: "F", w: 1 },
        { u: "F", v: "H", w: 1 },
        { u: "H", v: "I", w: 1 },
        { u: "C", v: "G", w: 1 },
      ];
    } else if (name === "arvore") {
      nodes = [
        { id: "A", x: 350, y: 65 },
        { id: "B", x: 200, y: 175 },
        { id: "C", x: 500, y: 175 },
        { id: "D", x: 120, y: 305 },
        { id: "E", x: 280, y: 305 },
        { id: "F", x: 420, y: 305 },
        { id: "G", x: 580, y: 305 },
      ];
      edges = [
        { u: "A", v: "B", w: 1 },
        { u: "A", v: "C", w: 1 },
        { u: "B", v: "D", w: 1 },
        { u: "B", v: "E", w: 1 },
        { u: "C", v: "F", w: 1 },
        { u: "C", v: "G", w: 1 },
      ];
    } else {
      nodes = [];
      edges = [];
    }
    syncSelectors();
    draw();
  }

  function syncSelectors() {
    const prevStart = startSel.value;
    const prevTarget = targetSel.value;
    const sorted = [...nodes].sort((a, b) => a.id.localeCompare(b.id));

    startSel.innerHTML = "";
    targetSel.innerHTML = '<option value="">(Nenhum — explorar tudo)</option>';

    sorted.forEach((n) => {
      const opt1 = document.createElement("option");
      opt1.value = n.id;
      opt1.textContent = n.id;
      startSel.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = n.id;
      opt2.textContent = n.id;
      targetSel.appendChild(opt2);
    });

    if (sorted.some((n) => n.id === prevStart)) startSel.value = prevStart;
    if (sorted.some((n) => n.id === prevTarget)) targetSel.value = prevTarget;
    else if (sorted.some((n) => n.id === "G")) targetSel.value = "G";
  }

  function getNeighbors(id) {
    const list = [];
    edges.forEach((e) => {
      if (e.u === id) list.push(e.v);
      else if (!directed && e.v === id) list.push(e.u);
    });
    return [...new Set(list)].sort((a, b) => a.localeCompare(b));
  }

  function reconstructPath(pais, start, target) {
    if (!target || !(target in pais)) return [];
    const path = [];
    let cur = target;
    while (cur !== null && cur !== undefined) {
      path.push(cur);
      cur = pais[cur];
    }
    path.reverse();
    return path[0] === start ? path : [];
  }

  function buildBfsSteps(start, target) {
    const steps = [];
    const visited = new Set([start]);
    const pais = { [start]: null };
    const queue = [start];
    const order = [];
    const treeEdges = [];

    steps.push({
      current: null,
      frontier: [...queue],
      visited: new Set(visited),
      treeEdges: [],
      order: [],
      path: [],
      desc: `Início da BFS em '${start}'. Enfileira '${start}'.`,
    });

    while (queue.length > 0) {
      const u = queue.shift();
      order.push(u);

      steps.push({
        current: u,
        frontier: [...queue],
        visited: new Set(visited),
        treeEdges: [...treeEdges],
        order: [...order],
        path: [],
        desc: `Desenfileira '${u}' e explora seus vizinhos.`,
      });

      if (target && u === target) {
        const path = reconstructPath(pais, start, target);
        steps.push({
          current: u,
          frontier: [...queue],
          visited: new Set(visited),
          treeEdges: [...treeEdges],
          order: [...order],
          path,
          desc: `Alvo '${target}' encontrado em ${order.length} passos! (${path.length - 1} arestas)`,
        });
        return steps;
      }

      for (const v of getNeighbors(u)) {
        if (!visited.has(v)) {
          visited.add(v);
          pais[v] = u;
          queue.push(v);
          treeEdges.push([u, v]);

          steps.push({
            current: u,
            frontier: [...queue],
            visited: new Set(visited),
            treeEdges: [...treeEdges],
            order: [...order],
            path: [],
            desc: `Descobre '${v}' a partir de '${u}' e coloca na fila.`,
          });
        }
      }
    }

    steps.push({
      current: null,
      frontier: [],
      visited: new Set(visited),
      treeEdges: [...treeEdges],
      order: [...order],
      path: [],
      desc: target
        ? `BFS finalizada (${order.length} passos). '${target}' não alcançável.`
        : `BFS finalizada! ${order.length} vértices visitados.`,
    });
    return steps;
  }

  function buildDfsSteps(start, target) {
    const steps = [];
    const visited = new Set();
    const pais = { [start]: null };
    const stack = [start];
    const order = [];
    const treeEdges = [];
    let found = false;

    steps.push({
      current: null,
      frontier: [...stack],
      visited: new Set(),
      treeEdges: [],
      order: [],
      path: [],
      desc: `Início da DFS em '${start}'. Empilha '${start}'.`,
    });

    function dfsRec(u) {
      if (found) return;
      visited.add(u);
      order.push(u);

      steps.push({
        current: u,
        frontier: [...stack],
        visited: new Set(visited),
        treeEdges: [...treeEdges],
        order: [...order],
        path: [],
        desc: `Visita '${u}' em profundidade.`,
      });

      if (target && u === target) {
        found = true;
        const path = reconstructPath(pais, start, target);
        steps.push({
          current: u,
          frontier: [...stack],
          visited: new Set(visited),
          treeEdges: [...treeEdges],
          order: [...order],
          path,
          desc: `Alvo '${target}' encontrado em ${order.length} passos! (${path.length - 1} arestas)`,
        });
        return;
      }

      for (const v of getNeighbors(u)) {
        if (found) return;
        if (!visited.has(v)) {
          pais[v] = u;
          treeEdges.push([u, v]);
          stack.push(v);
          dfsRec(v);
          stack.pop();
        }
      }
    }

    dfsRec(start);

    if (!found) {
      steps.push({
        current: null,
        frontier: [],
        visited: new Set(visited),
        treeEdges: [...treeEdges],
        order: [...order],
        path: [],
        desc: target
          ? `DFS finalizada (${order.length} passos). '${target}' não alcançável.`
          : `DFS finalizada! ${order.length} vértices visitados.`,
      });
    }
    return steps;
  }

  function clearSimulation() {
    stopAutoPlay();
    simSteps = [];
    simIndex = -1;
    simAlgo = null;
    structLabel.textContent = "Fila / Pilha:";
    structVal.innerHTML = "—";
    orderVal.innerHTML = "—";
    pathVal.textContent = "—";
    stepDesc.textContent = "Escolha origem/alvo e clique em BFS ou DFS para simular.";
    draw();
  }

  function renderSimState() {
    if (simIndex < 0 || simIndex >= simSteps.length) return;
    const st = simSteps[simIndex];
    structLabel.textContent = simAlgo === "bfs" ? "Fila (FIFO):" : "Pilha (LIFO):";

    structVal.innerHTML = st.frontier.length
      ? st.frontier.map((id) => `<span class="chip">${id}</span>`).join("")
      : '<span class="chip">vazia</span>';

    orderVal.innerHTML = st.order.length
      ? st.order
          .map((id) => `<span class="chip${id === st.current ? " current" : ""}">${id}</span>`)
          .join("")
      : "—";

    if (st.path.length) {
      pathVal.textContent = `${st.path.join(" → ")} (${st.path.length - 1} arestas | ${st.order.length} passos)`;
    } else {
      pathVal.textContent = st.order.length ? `${st.order.length} nós visitados` : "—";
    }

    stepDesc.textContent = `[Passo ${simIndex + 1}/${simSteps.length}] ${st.desc}`;
    draw();
  }

  function startSimulation(algo) {
    const start = startSel.value;
    if (!start) {
      stepDesc.textContent = "Adicione pelo menos um vértice ao grafo antes de buscar.";
      return;
    }
    const target = targetSel.value || null;
    stopAutoPlay();
    simAlgo = algo;
    simSteps = algo === "bfs" ? buildBfsSteps(start, target) : buildDfsSteps(start, target);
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
    }, 800);
  }

  function stopAutoPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    btnPlay.textContent = "⏯ Auto";
  }

  function edgeMatchesPair(e, a, b) {
    if (directed) return e.u === a && e.v === b;
    return (e.u === a && e.v === b) || (e.u === b && e.v === a);
  }

  function drawArrowHead(x1, y1, x2, y2, color) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const tipX = x2 - Math.cos(angle) * (NODE_RADIUS + 4);
    const tipY = y2 - Math.sin(angle) * (NODE_RADIUS + 4);
    const size = 9;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - size * Math.cos(angle - Math.PI / 6), tipY - size * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tipX - size * Math.cos(angle + Math.PI / 6), tipY - size * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width || canvas.width;
    const h = rect.height || canvas.height;
    ctx.clearRect(0, 0, w, h);

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const st = simIndex >= 0 ? simSteps[simIndex] : null;
    const startId = startSel.value;
    const targetId = targetSel.value;

    const pathPairs = new Set();
    if (st && st.path.length > 1) {
      for (let i = 0; i < st.path.length - 1; i++) {
        pathPairs.add(`${st.path[i]}->${st.path[i + 1]}`);
      }
    }

    // Draw edges (PDF palette: gray default, blue discovery tree, orange final path)
    edges.forEach((e) => {
      const a = nodeMap.get(e.u);
      const b = nodeMap.get(e.v);
      if (!a || !b) return;

      const inPath =
        pathPairs.has(`${e.u}->${e.v}`) || (!directed && pathPairs.has(`${e.v}->${e.u}`));
      const inTree =
        st &&
        st.treeEdges.some(([tu, tv]) =>
          directed ? tu === e.u && tv === e.v : (tu === e.u && tv === e.v) || (tu === e.v && tv === e.u)
        );

      let color = "#94A3B8";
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

      if (directed) {
        drawArrowHead(a.x, a.y, b.x, b.y, color);
      }

      if (weighted) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(mx - 12, my - 10, 24, 20);
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1;
        ctx.strokeRect(mx - 12, my - 10, 24, 20);
        ctx.fillStyle = "#111726";
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(e.w), mx, my);
      }
    });

    // Draw nodes
    nodes.forEach((n) => {
      let fill = "#111726";
      let stroke = "#475569";
      let lineW = 2.5;

      if (st) {
        if (n.id === st.current) {
          fill = "#EA580C";
          stroke = "#111726";
          lineW = 3.5;
        } else if (st.path.includes(n.id)) {
          fill = "#EA580C";
          stroke = "#1E40AF";
          lineW = 3.5;
        } else if (st.visited.has(n.id)) {
          fill = "#1D4ED8";
          stroke = "#1E40AF";
        }
      } else {
        if (n.id === startId) {
          fill = "#1D4ED8";
          stroke = "#1E40AF";
        }
        if (targetId && n.id === targetId) {
          fill = "#EA580C";
          stroke = "#111726";
        }
      }

      if (edgeSource && edgeSource.id === n.id) {
        stroke = "#EA580C";
        lineW = 4;
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, NODE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = lineW;
      ctx.strokeStyle = stroke;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 14px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.id, n.x, n.y);
    });
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function findNodeAt(x, y) {
    return nodes.find((n) => Math.hypot(n.x - x, n.y - y) <= NODE_RADIUS + 4);
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  function findEdgeAt(x, y) {
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    return edges.find((e) => {
      const a = nodeMap.get(e.u);
      const b = nodeMap.get(e.v);
      return a && b && distToSegment(x, y, a.x, a.y, b.x, b.y) <= 8;
    });
  }

  canvas.addEventListener("mousedown", (e) => {
    const { x, y } = getCanvasPos(e);
    const hitNode = findNodeAt(x, y);

    if (mode === "move") {
      if (hitNode) draggingNode = hitNode;
      return;
    }

    if (mode === "add-node") {
      if (!hitNode) {
        clearSimulation();
        nodes.push({ id: nextLabel(), x, y });
        syncSelectors();
        draw();
      }
      return;
    }

    if (mode === "add-edge") {
      if (!hitNode) {
        edgeSource = null;
        draw();
        return;
      }
      if (!edgeSource) {
        edgeSource = hitNode;
        draw();
      } else if (edgeSource.id !== hitNode.id) {
        const exists = edges.some((ed) => edgeMatchesPair(ed, edgeSource.id, hitNode.id));
        if (!exists) {
          let w = 1;
          if (weighted) {
            const input = window.prompt(`Peso da aresta ${edgeSource.id} → ${hitNode.id}:`, "1");
            const parsed = Number(input);
            if (!Number.isNaN(parsed) && parsed > 0) w = parsed;
          }
          clearSimulation();
          edges.push({ u: edgeSource.id, v: hitNode.id, w });
        }
        edgeSource = null;
        draw();
      }
      return;
    }

    if (mode === "delete") {
      if (hitNode) {
        clearSimulation();
        nodes = nodes.filter((n) => n.id !== hitNode.id);
        edges = edges.filter((ed) => ed.u !== hitNode.id && ed.v !== hitNode.id);
        syncSelectors();
        draw();
      } else {
        const hitEdge = findEdgeAt(x, y);
        if (hitEdge) {
          clearSimulation();
          edges = edges.filter((ed) => ed !== hitEdge);
          draw();
        }
      }
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    if (!draggingNode || mode !== "move") return;
    const { x, y } = getCanvasPos(e);
    const rect = canvas.getBoundingClientRect();
    draggingNode.x = Math.max(NODE_RADIUS, Math.min(rect.width - NODE_RADIUS, x));
    draggingNode.y = Math.max(NODE_RADIUS, Math.min(rect.height - NODE_RADIUS, y));
    draw();
  });

  window.addEventListener("mouseup", () => {
    draggingNode = null;
  });

  const hints = {
    move: "Modo Mover: arraste qualquer vértice para reorganizar o grafo.",
    "add-node": "Modo Adicionar Nó: clique em qualquer espaço vazio para criar um vértice.",
    "add-edge": "Modo Adicionar Aresta: clique no vértice de origem e depois no de destino.",
    delete: "Modo Remover: clique em um vértice ou aresta para removê-lo.",
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.mode;
      edgeSource = null;
      hintEl.textContent = hints[mode] || "";
      draw();
    });
  });

  directedChk.addEventListener("change", () => {
    directed = directedChk.checked;
    clearSimulation();
    draw();
  });

  weightedChk.addEventListener("change", () => {
    weighted = weightedChk.checked;
    draw();
  });

  presetSel.addEventListener("change", () => loadPreset(presetSel.value));
  startSel.addEventListener("change", clearSimulation);
  targetSel.addEventListener("change", clearSimulation);

  btnBfs.addEventListener("click", () => startSimulation("bfs"));
  btnDfs.addEventListener("click", () => startSimulation("dfs"));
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
    if (e.detail.index === 11) {
      requestAnimationFrame(resizeCanvas);
    }
  });

  loadPreset("aula");
  resizeCanvas();
})();
