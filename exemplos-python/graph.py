"""
Estrutura básica de Grafo (Graph) usando Lista de Adjacência (adjacency list).
Os nomes das variáveis e funções estão em inglês (padrão de mercado/literatura)
e os comentários em português explicam o papel de cada termo.
"""


class Graph:
    def __init__(self, directed=False):
        # directed: True = grafo direcionado (mão única); False = não direcionado (mão dupla)
        self.directed = directed
        # adj (adjacency list): dicionário no formato {vertex: {neighbor: weight}}
        self.adj = {}

    def add_vertex(self, vertex):
        """Adiciona um vértice (vertex) se ele ainda não existir."""
        if vertex not in self.adj:
            self.adj[vertex] = {}

    def add_edge(self, u, v, weight=1):
        """Adiciona uma aresta (edge) entre u e v com peso opcional (weight)."""
        self.add_vertex(u)
        self.add_vertex(v)
        self.adj[u][v] = weight
        if not self.directed:
            self.adj[v][u] = weight

    def remove_edge(self, u, v):
        """Remove a aresta (edge) entre u e v."""
        if u in self.adj and v in self.adj[u]:
            del self.adj[u][v]
        if not self.directed and v in self.adj and u in self.adj[v]:
            del self.adj[v][u]

    def remove_vertex(self, vertex):
        """Remove o vértice e todas as arestas ligadas a ele."""
        if vertex not in self.adj:
            return
        del self.adj[vertex]
        for u in self.adj:
            self.adj[u].pop(vertex, None)

    def neighbors(self, vertex):
        """Retorna os vizinhos (neighbors) conectados a 'vertex'."""
        return list(self.adj.get(vertex, {}).keys())


def reconstruct_path(parent, start, target):
    """
    Reconstrói o caminho final de 'start' até 'target' usando o mapa 'parent'.

    Como funciona o 'parent'?
    - parent[v] = u significa: "eu descobri o vértice v vindo de u".
    - Ex.: se parent = {'A': None, 'C': 'A', 'G': 'C'}:
      1. Começamos em current = 'G' -> path = ['G']
      2. Voltamos para parent['G'] = 'C' -> path = ['G', 'C']
      3. Voltamos para parent['C'] = 'A' -> path = ['G', 'C', 'A']
      4. parent['A'] é None -> paramos e invertemos: ['A', 'C', 'G']!
    """
    if target is None or target not in parent:
        return []

    path = []
    current = target
    while current is not None:
        path.append(current)
        current = parent[current]

    path.reverse()
    return path if path and path[0] == start else []
