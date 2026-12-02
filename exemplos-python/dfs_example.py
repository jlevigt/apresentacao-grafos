"""
Exemplo didático de Busca em Profundidade — DFS (Depth-First Search).

Conceitos-chave:
- visited (conjunto/set): impede que a recursão entre em LOOP INFINITO quando há ciclos.
- stack / recursão (pilha LIFO): mergulha fundo em um ramo antes de fazer backtracking.
- visit_order (lista): registra a ordem cronológica em que cada vértice foi visitado.
- parent (dicionário): registra 'quem descobriu quem' para reconstruir o caminho final.
"""

from graph import Graph, reconstruct_path


def dfs(graph, start, target=None):
    # visited: conjunto vazio inicialmente; cada vértice é adicionado ao ser visitado
    visited = set()

    # parent: mapa 'filho -> pai' usado para reconstruir o caminho até target
    parent = {start: None}

    # visit_order: ordem cronológica de visitação dos vértices
    visit_order = []

    def _dfs_recursive(current):
        visited.add(current)
        visit_order.append(current)

        # Se encontramos o alvo (target), encerramos a busca retornando True
        if target is not None and current == target:
            return True

        # Percorre os vizinhos em ordem alfabética
        for neighbor in sorted(graph.neighbors(current)):
            # CHECAGEM ANTI-LOOP INFINITO: ignora vizinhos já presentes em visited
            if neighbor not in visited:
                parent[neighbor] = current  # registra quem descobriu 'neighbor'
                if _dfs_recursive(neighbor):
                    return True
        return False

    _dfs_recursive(start)
    path = reconstruct_path(parent, start, target) if target is not None else []
    return visit_order, parent, path


if __name__ == "__main__":
    # Mesmo grafo do Caso 2: compare com bfs_example.py!
    # Aqui a DFS visita MENOS vértices (5 vs 7), mas encontra um caminho com MAIS arestas (4 vs 2).
    g = Graph(directed=False)
    edges = [
        ("A", "B"), ("A", "C"),
        ("B", "D"), ("B", "H"), ("B", "I"),
        ("D", "E"), ("E", "G"),
        ("C", "G"),
    ]
    for u, v in edges:
        g.add_edge(u, v)

    visit_order, parent, path = dfs(g, start="A", target="G")

    print("=== DFS (Depth-First Search) — Caso 2 (A -> G) ===")
    print("Ordem de visitação (visit_order):", visit_order)
    print("Total de vértices visitados     :", len(visit_order))
    print("Mapa de pais (parent)           :", parent)
    print("Caminho reconstruído (path)     :", " -> ".join(path))
    print("Número de arestas no caminho    :", len(path) - 1)
