# Roteiro de Falas — Tema 9: Grafos e Buscas em Grafo

- **Disciplina:** Pesquisa e Ordenação (2ª Etapa — IFCE)
- **Equipe:** Isequiel Henrique e João Levi
- **Tempo Alvo:** ~25 minutos (faixa permitida: 20 a 30 minutos)
- **Atalhos nos slides:** `←` / `→` ou `Espaço` para navegar | `N` abre/fecha notas | `F` tela cheia | Clique no `⏱` para iniciar/pausar o cronômetro.
- *Nota:* Os elementos de ensaio (`.dev-only`: badge de quem fala, cronômetro e botão `Falas (N)`) serão removidos na versão final antes da apresentação.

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

## Parte 2 — Buscas em Grafo, Prática Interativa e Conclusão (~13 min)
**Responsável:** João Levi

### Slide 8 — O Problema da Travessia e Busca (1:30) — *João Levi*
- Explicar por que percorrer um grafo (alcançabilidade, caminho, ciclos) e o perigo dos **ciclos** (loop infinito sem conjunto `visitados`).
- Destacar a complexidade geral de BFS e DFS: `O(V + E)`.

### Slide 9 — Busca em Largura — BFS (2:15) — *João Levi*
- Exploração por camadas/níveis usando **Fila (FIFO / `deque`)**.
- Destacar que garante o **caminho com menor número de arestas** em grafos não ponderados.

### Slide 10 — Busca em Profundidade — DFS (2:15) — *João Levi*
- Exploração em profundidade com **Pilha (LIFO) / Recursão** e *backtracking*.
- Destacar o trade-off: útil para ciclos e ordenação topológica, mas não garante menor número de arestas.

### Slide 11 — BFS vs. DFS: Quando Usar Cada Uma? (1:30) — *João Levi*
- Resumo comparativo antes de abrir o Playground.

---

### Slide 12 — Playground Interativo: Casos de Teste Recomendados (4:30) — *João Levi (+ Isequiel)*

| Caso de Teste | Como configurar no Playground | Resultado Esperado e O que Explicar |
| :--- | :--- | :--- |
| **1. Edição Dinâmica (Operações)** | **Preset:** `Grafo da Aula (A–G)`. Usar **➕ Nó** (`H`), **🔗 Aresta** (`E–H`) e **🗑️ Remover** uma aresta ou vértice. | Mostra criação/remoção ao vivo e limpeza automática de arestas ao remover um vértice. |
| **2. BFS garante menor caminho** | **Preset:** `Caso: DFS menos passos (+ arestas)`, Origem `A`, Alvo `G`, clicar **▶ BFS**. | **BFS:** visita **7 nós** (`A, B, C, D, H, I, G`), mas encontra o caminho ótimo `A → C → G` (**2 arestas**). |
| **3. DFS acha em menos passos, mas com mais arestas** | No mesmo preset (`Caso: DFS menos passos`), clicar **↺ Limpar** e depois **▶ DFS**. | **DFS:** visita apenas **5 nós** (`A, B, D, E, G` — menos passos!), porém o caminho `A → B → D → E → G` tem **4 arestas**. |
| **4. BFS vence ramo profundo sem saída** | **Preset:** `Caso: BFS vence ramo profundo`, Origem `A`, Alvo `G`. Rodar **BFS** e depois **DFS**. | **BFS:** acha `G` em **5 passos** (`A, B, C, D, G`). **DFS:** mergulha em `B→D→E→F→H→I`, faz *backtracking* e só acha `G` no **9º passo**. |
| **5. Grafo Direcionado e Desconexo** | Marcar **Direcionado**, testar busca de `G` até `A` (sentido inverso). | Mostra que a busca respeita a direção das arestas, não entra em loop e informa que `A` não é alcançável a partir de `G`. |

### Slide 13 — Encerramento (1:00) — *Ambos*
- Citar evoluções naturais (Dijkstra/A* para grafos ponderados, Ordenação Topológica).
- Abrir para perguntas da turma e do professor.
