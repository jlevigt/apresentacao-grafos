"""
Exemplo didático de Busca em Largura — BFS (Breadth-First Search).

Conceitos-chave:
- visited (conjunto/set): guarda vértices já descobertos para EVITAR LOOP INFINITO em ciclos.
- queue (fila FIFO - deque): garante que exploramos o grafo por camadas (nível 0, 1, 2...).
- visit_order (lista): registra a ordem cronológica em que cada vértice foi visitado.
- parent (dicionário): registra 'quem descobriu quem' para reconstruir o caminho final.
"""

from collections import deque
from graph import Graph, reconstruct_path


def bfs(graph, start, target=None):
    # visited: marca 'start' como visitado logo no início (evita voltar para 'start' em ciclos)
    visited = {start}

    # parent: 'start' é a origem, portanto não tem pai (None)
    parent = {start: None}

    # queue: fila FIFO (First-In, First-Out) — quem entra primeiro sai primeiro
    queue = deque([start])

    # visit_order: ordem em que os vértices são retirados da fila e processados
    visit_order = []

    while queue:
        # Retira o vértice mais antigo da fila
        current = queue.popleft()
        visit_order.append(current)

        # Se chegamos ao alvo (target), podemos encerrar a busca
        if target is not None and current == target:
            break

        # Percorre os vizinhos (neighbors) em ordem alfabética para resultado previsível
        for neighbor in sorted(graph.neighbors(current)):
            # CHECAGEM ANTI-LOOP INFINITO: só entra na fila se ainda não estiver em visited
            if neighbor not in visited:
                visited.add(neighbor)
                parent[neighbor] = current  # registra que 'neighbor' foi descoberto por 'current'
                queue.append(neighbor)

    path = reconstruct_path(parent, start, target) if target is not None else []
    return visit_order, parent, path


if __name__ == "__main__":
    # Caso 2 do Playground: grafo com ciclo onde BFS garante menor número de arestas
    g = Graph(directed=False)
    edges = [
        ("A", "B"), ("A", "C"),
        ("B", "D"), ("B", "H"), ("B", "I"),
        ("D", "E"), ("E", "G"),
        ("C", "G"),
    ]
    for u, v in edges:
        g.add_edge(u, v)

    visit_order, parent, path = bfs(g, start="A", target="G")

    print("=== BFS (Breadth-First Search) — Caso 2 (A -> G) ===")
    print("Ordem de visitação (visit_order):", visit_order)
    print("Total de vértices visitados     :", len(visit_order))
    print("Mapa de pais (parent)           :", parent)
    print("Caminho reconstruído (path)     :", " -> ".join(path))
    print("Número de arestas no caminho    :", len(path) - 1)
