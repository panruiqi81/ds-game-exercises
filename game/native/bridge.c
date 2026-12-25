/* 每次游戏操作在独立进程执行。只序列化结点内容，指针不能跨进程传递。 */
#include "linked_list.h"
#include "tree.h"
#include "queue.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* 默认构建完整程序，课堂服务可以只链接本题所在模块。 */
#if !defined(GAME_linked_list) && !defined(GAME_tree) && !defined(GAME_queue) && !defined(GAME_stack) && !defined(GAME_sort)
#define GAME_linked_list
#define GAME_tree
#define GAME_queue
#define GAME_stack
#define GAME_sort
#endif

#ifdef GAME_stack
#include "../../stack/stack.h"
#ifdef STAIR_TRACE
/* 游戏复用通过测试的目标文件。实际对话无须采集调用记录。 */
void __cyg_profile_func_enter(void *f, void *p) { (void)f; (void)p; }
void __cyg_profile_func_exit(void *f, void *p) { (void)f; (void)p; }
#endif
#endif

#ifdef GAME_linked_list
static int cover(int selected, int delta) {
    const int order[]={0,1,2,3};
    ChapterMenu menu={0};
    if (init_cover(&menu,order,4)!=0 || menu.current!=&menu.nodes[0]) return 1;
    menu.current=&menu.nodes[selected];
    int id=move_cover(&menu,delta<0?LEFT:RIGHT);
    if (id<0 || id>=4 || menu.current!=&menu.nodes[id]) return 1;
    printf("{\"selected\":%d,\"links\":[",id);
    for (int i=0;i<4;i++) {
        Chapter *p=&menu.nodes[i];
        if (p->id!=i || p->prev!=&menu.nodes[(i+3)%4] || p->next!=&menu.nodes[(i+1)%4]) return 1;
        printf("%s[%d,%d]",i?",":"",p->prev->id,p->next->id);
    }
    puts("]}");
    return 0;
}

static int write_rows(const BagNode *head) {
    putchar('[');
    int count=0;
    for(const BagNode *p=head->next;p;p=p->next) {
        if (++count>5) return 0;
        printf("%s[%d,%d]",count==1?"":",",p->itemId,p->quantity);
    }
    putchar(']');
    return 1;
}

static int update_bag(int consume, int item, int n, char **pack) {
    BagNode head={0}, *tail=&head, *found[5]={0};
    for(int i=0;i<n;i++) {
        int id=atoi(pack[i]);
        if(id<0 || id>=5) return 1;
        if(!found[id]) {
            BagNode *p=calloc(1,sizeof *p);
            if(!p) return 1;
            p->itemId=id;
            tail->next=found[id]=p;
            tail=p;
        }
        found[id]->quantity++;
    }
    printf("{\"before\":");
    if(!write_rows(&head)) return 1;
    int ok=consume ? bag_consume(&head,item,1) : bag_add(&head,item,1);
    if(ok!=1) return 1;
    printf(",\"after\":");
    if(!write_rows(&head)) return 1;
    puts("}");
    while(head.next) {
        BagNode *p=head.next;
        head.next=p->next;
        free(p);
    }
    return 0;
}

#endif

#ifdef GAME_tree
static int mirror(char **marks) {
    TreeNode nodes[15] = {0};
    for(int i=0;i<15;i++) nodes[i].value=atoi(marks[i]);
    for(int i=1;i<15;i++){
        if(nodes[i].value<0) continue;
        TreeNode *parent=&nodes[(i-1)/2];
        if(i%2) parent->left=&nodes[i];
        else parent->right=&nodes[i];
    }
    bool match=is_symmetric(&nodes[0]);
    printf("{\"symmetric\":%s,\"marks\":[",match?"true":"false");
    for(int i=0;i<15;i++){
        if(i && nodes[i].value>=0){
            TreeNode *p=&nodes[(i-1)/2];
            if((i%2?p->left:p->right)!=&nodes[i])return 1;
        }
        printf("%s%d",i?",":"",nodes[i].value);
    }
    puts("]}");
    return 0;
}

#endif

#ifdef GAME_queue
/* 只传有效槽。学生函数负责移动指针，输出含实际出队的坐标及剩余足迹。 */
static int footprint(int argc, char **v) {
    if (argc<5 || (argc-5)%2) return 1;
    int front=atoi(v[2]), n=atoi(v[3]), keep=atoi(v[4]), total=(argc-5)/2;
    if (front<0 || front>=CAPACITY || n<0 || total<n || total>CAPACITY || keep<0) return 1;
    TrailQueue q={.front=front,.size=n,.rear=(front+n)%CAPACITY};
    for (int i=0;i<total;i++) {
        Position p={atoi(v[5+2*i]),atoi(v[6+2*i])};
        if (i<n) q.data[(front+i)%CAPACITY]=p;
        else if (enqueue(&q,p)!=1 || q.size!=i+1 || q.front!=front ||
                 q.rear!=(front+i+1)%CAPACITY) return 1;
    }
    printf("{\"taken\":[");
    for(int i=0; i<total-keep; i++) {
        Position p={-1,-1};
        if (dequeue(&q,&p)!=1 || q.front!=(front+i+1)%CAPACITY ||
            q.size!=total-i-1 || q.rear!=(front+total)%CAPACITY) return 1;
        printf("%s[%d,%d]",i?",":"",p.x,p.y);
    }
    printf("],\"front\":%d,\"rear\":%d,\"points\":[",q.front,q.rear);
    for (int i=0;i<q.size;i++) {
        Position p=q.data[(q.front+i)%CAPACITY];
        printf("%s[%d,%d]",i?",":"",p.x,p.y);
    }
    puts("]}");
    return 0;
}

#endif

#ifdef GAME_sort
#include "../../sort/sort.h"
enum { LOTS=6 };

/* 每局在独立进程中运行。只初始化随机种子，所有下标和交换由学生决定。 */
static int draw_lots(unsigned seed) {
    int sticks[LOTS];
    for (int i=0; i<LOTS; ++i) sticks[i]=i;
    srand(seed);
    shuffle(sticks, LOTS);
    putchar('[');
    for (int i=0; i<LOTS; ++i) printf("%s%d", i?",":"", sticks[i]);
    puts("]");
    return 0;
}
#endif

int main(int argc,char **argv) {
    if(argc==2 && !strcmp(argv[1],"--probe")) return 0;
#ifdef GAME_sort
    if(argc==3 && !strcmp(argv[1],"shuffle")) return draw_lots((unsigned)strtoul(argv[2],NULL,10));
#endif
#ifdef GAME_stack
    if(argc==2 && (!strcmp(argv[1],"stairs") || !strcmp(argv[1],"stairs_fast"))) {
        int ways = !strcmp(argv[1],"stairs") ? stair_ways(12) : stair_ways_fast(40);
        printf("{\"ways\":%d}\n",ways);
        return 0;
    }
#endif
#ifdef GAME_queue
    if(argc>=5 && !strcmp(argv[1],"trail")) return footprint(argc,argv);
#endif
#ifdef GAME_tree
    if(argc==17 && !strcmp(argv[1],"mirror")) return mirror(argv+2);
#endif
#ifdef GAME_linked_list
    if(argc==4 && !strcmp(argv[1],"cover")) {
        int sel=atoi(argv[2]);
        if(sel>=0 && sel<4) return cover(sel,atoi(argv[3]));
    }
    if(argc>=3 && (!strcmp(argv[1],"chest") || !strcmp(argv[1],"consume")))
        return update_bag(!strcmp(argv[1],"consume"),atoi(argv[2]),argc-3,argv+3);
#endif
    return 2;
}
