#include "tree.h"

static bool mirror_pair(const TreeNode *a, const TreeNode *b) {
    if (!a || !b) return a == b;
    return a->value == b->value &&
           mirror_pair(a->left, b->right) &&
           mirror_pair(a->right, b->left);
}

bool is_symmetric(TreeNode *root) {
    return !root || mirror_pair(root->left, root->right);
}
