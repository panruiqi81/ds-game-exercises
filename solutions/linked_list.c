#include "linked_list.h"
#include <stdlib.h>
#include <limits.h>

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

int move_cover(ChapterMenu *menu, RingOp direction) {
    if (!menu->current) return -1;
    menu->current = direction == LEFT ? menu->current->prev : menu->current->next;
    return menu->current->id;
}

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
