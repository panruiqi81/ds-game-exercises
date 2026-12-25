#include <limits.h>
#include <stdlib.h>
#include "tree.h"

/* 04 昆仑镜 · 镜纹解封。可在这里添加 static 辅助函数。 */
static bool mirror_pair(const TreeNode *a, const TreeNode *b) {
    if (!a || !b) return a == b;
    return a->value == b->value &&
           mirror_pair(a->left, b->right) &&
           mirror_pair(a->right, b->left);
}

bool is_symmetric(TreeNode *root) {
    return !root || mirror_pair(root->left, root->right);
}

/* 11 冰丝前的嘱托 */
int next_goals(const Goal tree[], int root, int out[]) {
    return -2;
}

/* 26 洞口授术 */
int prerequisites(const int parent[], const int learned[], int target, int out[]) {
    return -2;
}

/* 29 两回合内能赢吗 */
int victories(const Turn tree[], int out[MOVES]) {
    return -2;
}
