"""
Caso 5 — Árvore Binária de Busca (BST): BFS vs. DFS vs. Busca Binária.

Objetivo didático:
- Toda árvore é um grafo conexo e acíclico, então podemos rodar BFS e DFS nela.
- Porém, como a BST possui uma regra de ordenação (esquerda < raiz < direita),
  a Busca Binária descarta metade da árvore a cada comparação: O(log N),
  enquanto BFS e DFS não aproveitam essa ordenação e percorrem O(N) nós!
"""

from collections import deque
from graph import Graph, reconstruct_path


def bfs_numeric(graph, start, target):
    visited = {start}
    parent = {start: None}
    queue = deque([start])
    visit_order = []

    while queue:
        current = queue.popleft()
        visit_order.append(current)
        if current == target:
            break
        for neighbor in sorted(graph.neighbors(current)):
            if neighbor not in visited:
                visited.add(neighbor)
                parent[neighbor] = current
                queue.append(neighbor)

    return visit_order, reconstruct_path(parent, start, target)


def dfs_numeric(graph, start, target):
    visited = set()
    parent = {start: None}
    visit_order = []

    def _dfs(current):
        visited.add(current)
        visit_order.append(current)
        if current == target:
            return True
        for neighbor in sorted(graph.neighbors(current)):
            if neighbor not in visited:
                parent[neighbor] = current
                if _dfs(neighbor):
                    return True
        return False

    _dfs(start)
    return visit_order, reconstruct_path(parent, start, target)


def bst_search(bst_children, root, target):
    """Busca Binária específica de Árvore Binária de Busca — O(log N)."""
    current = root
    visit_order = []
    path = []

    while current is not None:
        visit_order.append(current)
        path.append(current)
        if target == current:
            return visit_order, path
        left, right = bst_children.get(current, (None, None))
        if target < current:
            current = left   # descarta toda a subárvore direita
        else:
            current = right  # descarta toda a subárvore esquerda

    return visit_order, []


if __name__ == "__main__":
    bst_children = {
        50: (25, 75),
        25: (12, 37),
        75: (62, 87),
        12: (6, 18),
        37: (31, 43),
        62: (56, 68),
        87: (81, 93),
    }

    tree_graph = Graph(directed=False)
    for node, (left, right) in bst_children.items():
        if left is not None:
            tree_graph.add_edge(node, left)
        if right is not None:
            tree_graph.add_edge(node, right)

    start, target = 50, 93

    bfs_order, bfs_path = bfs_numeric(tree_graph, start, target)
    dfs_order, dfs_path = dfs_numeric(tree_graph, start, target)
    bst_order, bst_path = bst_search(bst_children, start, target)

    print(f"=== Caso 5: Árvore Binária de Busca (15 nós) — {start} -> {target} ===")
    print(f"BFS           : {len(bfs_order):2d} visitas | {len(bfs_path) - 1} saltos | ordem={bfs_order}")
    print(f"DFS           : {len(dfs_order):2d} visitas | {len(dfs_path) - 1} saltos | ordem={dfs_order}")
    print(f"Busca Binária : {len(bst_order):2d} visitas | {len(bst_path) - 1} saltos | ordem={bst_order}")
