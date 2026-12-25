#ifndef TRILOGY_GRAPH_H
#define TRILOGY_GRAPH_H
#include <stdint.h>

/* 图。下标从 0 开始，输入合法，输出区容量充足，输入输出不重叠。
   未另行注明时，序列长度和树结点数最多 256。具体要求见各题。 */
enum { JUNCTIONS=32 };
typedef struct { int u,v; } Edge;
/* 无权无向简单图。顶点为 0..n-1，adj[u] 的前 degree[u] 项是 u 的邻居。 */
typedef struct { int n, degree[JUNCTIONS], adj[JUNCTIONS][JUNCTIONS]; } Cave;

/* 32 选做 · 山腰两箱怎么拿。求从 start 经所有未开箱到 goal 的最少边数。无向图。a、b 是箱子所在顶点，-1 表示已开。允许重复经过顶点，抵达即拾取。无解返回 -1。O(V+E)。 */
int loot_route(const Cave *g, int start, int goal, int a, int b);

/* 18 林径有座桥断了。跳过 u-v 两个方向，能到返回 1，否则 0。O(V+E)。 */
int can_detour(const Cave *g, int start, int goal, int u, int v);

/* 19 把洞窟画成路网。1..32 个顶点，0..256 条记录，端点合法，忽略自环。按首次出现顺序重建双向邻接表，返回不同无向边数。 */
int connect_passages(Cave *g, int n, const Edge edges[], int m);

/* 20 洞窟。无向简单图，顶点 0..n-1。每段通道代价均为 1。 */
/* 使用队列逐层搜索。返回最短路线的顶点数，含两端。不可达返回 0。*ways 为不同最短路线数，
   不可达为 0，原地为 1。允许任一最短路线。O(V+E)。 */
int guide_path(const Cave *g, int from, int to, int path[JUNCTIONS], uint64_t *ways);

/* 21 哪段通道不能塌。找出单独移除会使 start 无法到达 goal 的无向边。输出各边 u<v，按 u 再 v 升序。原本不通或起终点相同返回 0，否则返回必经边数。允许逐边试封。 */
int critical_edges(const Cave *g, int start, int goal, Edge out[]);

#endif
