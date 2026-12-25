#include "stack.h"

int stair_ways(int n) {
    if (n < 2) return 1;
    return stair_ways(n - 1) + stair_ways(n - 2);
}

int stair_ways_fast(int n) {
    int prev = 1, current = 1;
    for (int i = 2; i <= n; ++i) {
        int next = prev + current;
        prev = current;
        current = next;
    }
    return current;
}
