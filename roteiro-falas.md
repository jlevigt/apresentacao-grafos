# Roteiro de Falas — Tema 9: Grafos e Buscas em Grafo

- **Disciplina:** Pesquisa e Ordenação (2ª Etapa — IFCE)
- **Equipe:** Isequiel Henrique e João Levi
- **Tempo Alvo:** ~25 minutos (faixa permitida: 20 a 30 minutos)
- **Atalhos nos slides:** `←` / `→` ou `Espaço` para navegar | `T` mostra/oculta tempo e apresentador (`🎙️ Tempo`) | `F` tela cheia | Clique no `⏱` para iniciar/pausar o cronômetro.

---

## Parte 1 — Fundamentos, Comparações, Implementação e Operações (~12 min)
**Responsável:** Isequiel Henrique (com abertura conjunta no Slide 1)

### Slide 1 — Capa (0:30) — *Ambos*
- Apresentar o tema (**Tema 9: Grafos e Buscas em Grafo**), a disciplina e a dupla (**Isequiel Henrique** e **João Levi**).
- Explicar brevemente a divisão: fundamentos e implementação na Parte 1; buscas BFS/DFS e demonstração interativa na Parte 2.

### Slide 2 — O que é um Grafo? (2:00) — *Isequiel Henrique*
- Definir formalmente `G = (V, E)`: `V` são os vértices (entidades) e `E` são as arestas (relações).
- Usar a ilustração à direita para apontar os vértices (`A, B, C, D, E`) e as arestas que os ligam.
- Citar aplicações reais: GPS, redes sociais, dependências de pacotes e redes de computadores.

### Slide 3 — Principais Tipos de Grafos (1:45) — *Isequiel Henrique*
- **Direcionado vs. Não Direcionado:** relação de mão dupla vs. sentido único `(u, v)`.
- **Ponderado vs. Não Ponderado:** arestas sem custo vs. arestas com peso numérico (km, latência, etc.).

### Slide 4 — Vocabulário Essencial na Prática (2:00) — *Isequiel Henrique*
- Apontar os 5 mini-diagramas:
  1. **Adjacência:** `A` e `B` são vizinhos diretos.
  2. **Grau do Vértice:** número de arestas ligadas ao nó (`grau(V) = 3`).
  3. **Caminho:** sequência de vértices conectados (`A → B → C`).
  4. **Ciclo:** caminho fechado que retorna à origem (`A → B → C → A`).
  5. **Conexo vs. Desconexo:** grafo inteiro ligado vs. componentes isolados.

### Slide 5 — Árvore vs. Grafo (2:00) — *Isequiel Henrique*
- Conectar com os Temas 1 a 8 (Árvores B, B+, Trie, AVL, Rubro-Negra).
- Destacar: árvores têm raiz fixa, são acíclicas e possuem `N - 1` arestas; grafos permitem ciclos, múltiplos caminhos e componentes desconexos.
- Reforçar: *toda árvore é um caso especial de grafo conexo e acíclico*.

### Slide 6 — Como se Implementa um Grafo? (2:15) — *Isequiel Henrique*
- Comparar **Lista de Adjacência** (`O(V + E)` de espaço, ideal para grafos esparsos) vs. **Matriz de Adjacência** (`O(V²)` de espaço, consulta `O(1)` garantida para grafos densos).

### Slide 7 — Operações Básicas em Python (`class Grafo`) (2:00) — *Isequiel Henrique*
- Mostrar a implementação da classe `Grafo` com dicionário de adjacência (`self.adj`).
- Destacar `inserir_vertice`, `inserir_aresta`, `remover_aresta` e `pesquisar_*` em `O(1)` médio, e `remover_vertice` em `O(V)` por precisar limpar referências nos demais vértices.
- Passar a palavra para o **João Levi**.

---

## Parte 2 — Buscas em Grafo, Simulador Debug e Conclusão (~14 min)
**Responsável:** João Levi

### Slide 8 — O Problema da Travessia e o Perigo dos Ciclos (2:00) — *João Levi*
- Explicar por que percorrer um grafo (alcançabilidade até `target`, reconstruir caminho, detectar ciclos e servir de base para algoritmos mais avançados em grafos).
- **Enfatizar o perigo dos ciclos:** mostrar o diagrama `A → B → C → A`. Em árvores isso não existe, mas em grafos, sem controle, a busca entra em **loop infinito**.
- Explicar as 3 estruturas fundamentais em bullet points:
  - `visited` (`set`): evita revisitar vértices e impede loop infinito (consulta em `O(1)`).
  - `visit_order` (`list`): ordem cronológica em que os vértices foram visitados.
  - `parent` (`dict`): mapa *"quem descobriu quem"* (`parent[v] = u`), usado no fim para reconstruir o caminho de trás para frente.

### Slide 9 — BFS: Conceito e Exemplo Resolvido (1:45) — *João Levi*
- Exploração por camadas usando **Fila (`queue` — FIFO)** e marcação em `visited` ao enfileirar.
- Apontar o diagrama SVG à direita (`A → G`): a BFS visita 5 vértices (`A, B, C, D, G`) e garante o caminho mais curto de **2 saltos (`A → C → G`)**.

### Slide 10 — BFS: Implementação em Python (1:15) — *João Levi*
- Sem ler linha por linha! Destacar apenas os **3 pilares** no código:
  1. `queue.popleft()` (fila com `deque` em `O(1)`).
  2. `if v not in visited:` (trava contra ciclos/loop infinito).
  3. `parent[v] = u` (rastro para reconstruir o caminho).

### Slide 11 — DFS: Conceito e Exemplo Resolvido (1:45) — *João Levi*
- Exploração em profundidade com **Pilha (`stack` — LIFO) / Recursão** e *backtracking*.
- Comparar diretamente com o Slide 9 usando o **mesmo grafo** no SVG: a DFS mergulha por `A → B → D → E → G` (**4 saltos** — caminho maior que os 2 saltos da BFS!).

### Slide 12 — DFS: Implementação em Python (1:15) — *João Levi*
- Apontar os **3 pilares**: chamadas recursivas `_dfs(v)` (pilha implícita + *backtracking*), `if v not in visited:` (evita loop infinito na recursão) e `parent[v] = u`.

### Slide 13 — BFS vs. DFS: Comparativo e Uso de Memória (2:00) — *João Levi*
- Passar pela tabela (sem peso vs. ponderado).
- **Explicar o uso de memória em grafos largos:**
  - A **BFS** guarda na `queue` **toda a camada/fronteira atual** simultaneamente (se cada nó tiver muitos vizinhos, a fila cresce muito rápido).
  - A **DFS** guarda na `stack` apenas o **caminho ativo atual** da origem até o nó mais profundo, liberando memória ao fazer *backtracking*.

---

### Slide 14 — Simulador Debug Interativo: 5 Casos de Teste (5:00) — *João Levi (+ Isequiel)*

*(Modo Debug somente-leitura: mostra a linha do código em execução e as variáveis `current`, `queue`/`stack`, `visited`, `parent` e `visit_order` ao vivo!)*

#### Caso 1 — BFS vence em visitas e saltos (`A → G`)
- **BFS:** **5 visitas** (`A, B, C, D, G`) | **2 saltos** (`A → C → G`).
- **DFS:** **7 visitas** (`A, B, D, E, F, H, G`) | **6 saltos** (`A → B → D → E → F → H → G`).
- **Conclusão:** Quando o alvo está perto por outro ramo, a BFS vence nos dois critérios.

#### Caso 2 — DFS faz menos visitas, mas caminho maior (`A → G`)
- **BFS:** **7 visitas** (`A, B, C, D, H, I, G`) | **2 saltos** (`A → C → G`).
- **DFS:** **5 visitas** (`A, B, D, E, G`) | **4 saltos** (`A → B → D → E → G`).
- **Conclusão:** A DFS pode achar o alvo visitando menos nós, mas só a BFS garante o menor nº de saltos.

#### Caso 3 — DFS faz mais visitas e mesmo nº de saltos (`A → G`)
- **BFS:** **5 visitas** (`A, B, C, D, G`) | **2 saltos** (`A → C → G`).
- **DFS:** **9 visitas** (`A, B, D, E, F, H, I, C, G`) | **2 saltos** (`A → C → G`).
- **Conclusão:** Mostrar no debug a DFS presa no ramo longo sem saída e fazendo *backtracking* até `A`.

#### Caso 4 — Empate entre BFS e DFS (`A → D`)
- **BFS:** **4 visitas** (`A, B, C, D`) | **3 saltos** (`A → B → C → D`).
- **DFS:** **4 visitas** (`A, B, C, D`) | **3 saltos** (`A → B → C → D`).
- **Conclusão:** Mesmo com ciclo no grafo (`C–D–F–E–C`), ambos empatam exatamente em visitas e saltos.

#### Caso 5 — Árvore Binária de Busca: BFS vs. DFS vs. Busca Binária (`50 → 93`)
- **BFS:** **15 visitas** | **3 saltos** ($O(N)$ — percorre a árvore inteira por níveis).
- **DFS:** **15 visitas** | **3 saltos** ($O(N)$ — percorre toda a subárvore esquerda antes da direita).
- **Busca Binária (BST):** **4 visitas** (`50 → 75 → 87 → 93`) | **3 saltos** ($O(\log N)$ — descarta metade da árvore a cada comparação!).
- **Conclusão:** Conecta toda a 2ª etapa — árvores são grafos acíclicos, mas seus algoritmos específicos aproveitam a ordenação e superam buscas genéricas como BFS e DFS!

### Slide 15 — Encerramento (1:00) — *Ambos*
- Recapitular: grafos modelam redes gerais em `O(V + E)`, `visited` protege contra ciclos, e BFS/DFS servem de base para algoritmos mais avançados em grafos.
- Abrir para perguntas da turma e do professor.
