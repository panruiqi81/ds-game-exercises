#include <limits.h>
#include <stdlib.h>
#include "stack.h"

/* 栈与递归。学生在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 06 客栈十二级。用递归求解。 */
int stair_ways(int n) {
    if (n < 2) return 1;
    return stair_ways(n - 1) + stair_ways(n - 2);
}

/* 07 山路四十级。另写一个非递归版本，保留上面的解法。 */
int stair_ways_fast(int n) {
    int prev = 1, current = 1;
    for (int i = 2; i <= n; ++i) {
        int next = prev + current;
        prev = current;
        current = next;
    }
    return current;
}

/* 13 石碑前再存一页 */
int journal(Book *book, BookOp op, int id) {
    return -2;
}

/* 22 撤销预选的连招 */
int plan_move(Combo *combo, int move) {
    return -2;
}

/* 23 下次重击还有多久 */
int next_hit(const int hits[], int n, int out[]) {
    return -2;
}
