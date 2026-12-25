// 独立测试所需的最小类型定义。正式集成时使用课程头文件。
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <limits.h>
typedef struct Chapter { int id; struct Chapter *prev, *next; } Chapter;
typedef struct { Chapter nodes[4], *current; } ChapterMenu;
typedef enum { LEFT, RIGHT } RingOp;
typedef struct BagNode { int itemId, quantity; struct BagNode *next; } BagNode;
typedef struct TreeNode { int value; struct TreeNode *left, *right; } TreeNode;
enum { CAPACITY = 64 };
typedef struct { int x,y; } Position;
typedef struct { Position data[CAPACITY]; int front,rear,size; } TrailQueue;
#include "exercises.inc"

int main(void) {
    ChapterMenu menu;
    int order[] = {3,1,0,2};
    for (int n=4; n>=0; --n) {
        assert(init_cover(&menu,order,n)==(n?3:-1));
        if (!n) assert(!menu.current && move_cover(&menu,LEFT)==-1);
        for (int i=0; i<n; ++i) {
            assert(menu.current==&menu.nodes[order[i]]);
            assert(move_cover(&menu,RIGHT)==order[(i+1)%n]);
        }
        if (n) assert(move_cover(&menu,LEFT)==order[n-1]);
    }
    BagNode h={0};
    assert(!bag_add(NULL,0,1) && !bag_add(&h,-1,1) && !bag_add(&h,0,0));
    assert(bag_add(&h,0,1) && bag_add(&h,2,3));
    BagNode *first=h.next, *last=first->next;
    assert(bag_add(&h,0,2) && first==h.next && first->quantity==3);
    assert(!bag_add(&h,0,INT_MAX) && !bag_consume(&h,0,4));
    assert(!bag_consume(&h,5,1) && !bag_consume(&h,0,-1));
    assert(bag_consume(&h,0,1) && first->quantity==2);
    assert(bag_consume(&h,0,2) && h.next==last);
    assert(bag_consume(&h,2,3) && !h.next);
    TreeNode a={0}, b={0}, root={1,&a,&b}, l={0}, r={0};
    assert(is_symmetric(NULL) && is_symmetric(&root));
    a.left=&l;
    assert(!is_symmetric(&root));
    b.right=&r;
    assert(is_symmetric(&root));
    r.value=1;
    assert(!is_symmetric(&root));
    TrailQueue q={0};
    Position p={7,9};
    assert(!dequeue(&q,&p) && p.x==7 && p.y==9);
    for(int i=0;i<64;i++) assert(enqueue(&q,(Position){i,-i}));
    assert(!enqueue(&q,p));
    for(int i=0;i<300;i++) {
        assert(dequeue(&q,&p) && p.x==i && p.y==-i);
        assert(enqueue(&q,(Position){i+64,-i-64}));
    }
    for(int i=0;i<=15;i++) assert(stair_ways(i)==stair_ways_fast(i));
    assert(stair_ways(12)==233 && stair_ways_fast(40)==165580141);
    for(int n=0;n<=256;n++) {
        int x[256], expected[256], draws[256];
        srand(42);
        for(int i=0;i<n;i++) x[i]=i%13;
        for(int i=n-1;i>0;i--) draws[i]=rand()%(i+1);
        int next=rand();
        for(int i=0;i<n;i++) {
            int pos=i;
            for(int k=n-1;k>0;k--)
                if(pos==k) pos=draws[k]; else if(pos==draws[k]) pos=k;
            expected[pos]=i%13;
        }
        srand(42);
        shuffle(x,n);
        assert(rand()==next);
        for(int i=0;i<n;i++) assert(x[i]==expected[i]);
    }
    puts("01-08 OK");
}
