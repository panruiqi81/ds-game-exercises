#include <limits.h>
#include <stdlib.h>
#include "linked_list.h"
#include <stdlib.h>
#include <limits.h>

/* 链表。学生在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 01 封面选章，建立双向循环链表 */
int init_cover(ChapterMenu *menu, const int order[], int n) {
    menu->current = NULL;
    if (!n) return -1;
    for (int i = 0; i < n; ++i) {
        Chapter *node = &menu->nodes[order[i]];
        node->id = order[i];
        node->prev = &menu->nodes[order[(i+n-1)%n]];
        node->next = &menu->nodes[order[(i+1)%n]];
    }
    menu->current = &menu->nodes[order[0]];
    return menu->current->id;
}

/* 01 封面选章，响应左右方向键 */
int move_cover(ChapterMenu *menu, RingOp direction) {
    if (!menu->current) return -1;
    menu->current = direction == LEFT ? menu->current->prev : menu->current->next;
    return menu->current->id;
}

/* 02 初得宝物。带头结点的单链表，先查找，再决定合并还是尾插。 */
int bag_add(BagNode *head, int itemId, int quantity) {
    if (!head || itemId < 0 || quantity <= 0) return 0;
    BagNode *tail = head;
    while (tail->next) {
        tail = tail->next;
        if (tail->itemId == itemId) {
            if (tail->quantity > INT_MAX - quantity) return 0;
            tail->quantity += quantity;
            return 1;
        }
    }
    BagNode *node = malloc(sizeof *node);
    if (!node) return 0;
    *node = (BagNode){itemId, quantity, NULL};
    tail->next = node;
    return 1;
}

/* 03 行囊用药。消耗指定数量，用完时删除并释放结点。 */
int bag_consume(BagNode *head, int itemId, int quantity) {
    if (!head || itemId < 0 || quantity <= 0) return 0;
    BagNode *prev = head;
    while (prev->next && prev->next->itemId != itemId) prev = prev->next;
    BagNode *node = prev->next;
    if (!node || node->quantity < quantity) return 0;
    node->quantity -= quantity;
    if (!node->quantity) {
        prev->next = node->next;
        free(node);
    }
    return 1;
}

/* 09 日蚀时的声与画 */
int merge_cues(Cue pool[], int action, int sound) {
    return -2;
}

/* 12 五行符鬼轮选 */
int choose(Ring *r, RingOp op) {
    return -2;
}

/* 31 桥头辞乡，回望来路 */
int common_page(const Page pool[], int a, int b) {
    return -2;
}
