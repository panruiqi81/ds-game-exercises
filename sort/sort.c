#include <limits.h>
#include <stdlib.h>
#include "sort.h"
#include <stdlib.h>

/* 排序与稳定分组。学生在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 08 听天由命。请自行实现 Fisher–Yates 洗牌。 */
void shuffle(int arr[], int n) {
    while (n > 1) {
        int j = rand() % n;
        --n;
        int tmp = arr[j];
        arr[j] = arr[n];
        arr[n] = tmp;
    }
}

/* 10 用药后收拾空格 */
int compact_slots(QuickBar *bar) {
    return -2;
}

/* 15 药铺里谁挡住谁 */
int draw_order(const int y[], int n, int order[]) {
    return -2;
}

/* 30 挑出最稳的胜法 */
int rank_plans(Plan a[], int n, Plan scratch[]) {
    return -2;
}
