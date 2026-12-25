#include "graph.h"

/* 图。学生在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 32 选做 · 山腰两箱怎么拿 */
int loot_route(const Cave *g, int start, int goal, int a, int b) {
    return -2;
}

/* 18 林径有座桥断了 */
int can_detour(const Cave *g, int start, int goal, int u, int v) {
    return -2;
}

/* 19 把洞窟画成路网 */
int connect_passages(Cave *g, int n, const Edge edges[], int m) {
    return -2;
}

/* 20 几条近路通祭场 */
int guide_path(const Cave *g, int from, int to, int path[JUNCTIONS], uint64_t *ways) {
    return -2;
}

/* 21 哪段通道不能塌 */
int critical_edges(const Cave *g, int start, int goal, Edge out[]) {
    return -2;
}
