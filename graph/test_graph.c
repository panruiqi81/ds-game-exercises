#include "graph.h"
#include "../test.h"

static int test_loot_route(void) {
    Cave g={.n=6,.degree={2,2,2,1,1,0},.adj={{1,2},{0,3},{0,4},{1},{2}}};
    EXPECT(loot_route(&g,0,3,1,4)==6);
    EXPECT(loot_route(&g,0,3,-1,-1)==2);
    EXPECT(loot_route(&g,0,3,1,5)==-1);
    EXPECT(loot_route(&g,0,0,0,-1)==0);
    return 1;
}

static int test_can_detour(void) {
    Cave g={.n=4,.degree={2,2,3,1},.adj={{1,2},{0,2},{0,1,3},{2}}};
    EXPECT(can_detour(&g,0,3,2,0)==1);
    EXPECT(can_detour(&g,0,3,3,2)==0 && can_detour(&g,0,0,1,2)==1);
    return 1;
}

static int test_connect_passages(void) {
    Cave g={.degree={9,9,9,9}};
    Edge a[]={{0,1},{1,0},{1,2},{0,0}};
    EXPECT(connect_passages(&g,4,a,4)==2 && g.n==4);
    EXPECT(g.degree[0]==1 && g.degree[1]==2 && g.degree[2]==1 && g.degree[3]==0);
    EXPECT(g.adj[1][0]==0 && g.adj[1][1]==2);
    EXPECT(connect_passages(&g,4,a,0)==0 && g.degree[1]==0);
    return 1;
}

static int test_cave(void) {
    const char *edges[]={"AB","BC","CD","CJ","BE","DF","EF","EG","FH","GH","HI"};
    Cave g={.n=10};
    for(int i=0;i<11;i++){
        int u=edges[i][0]-'A',v=edges[i][1]-'A';
        g.adj[u][g.degree[u]++]=v;
        g.adj[v][g.degree[v]++]=u;
    }
    int p[JUNCTIONS]={0};
    uint64_t ways=0;
    EXPECT(guide_path(&g,0,8,p,&ways)==6 && ways==2);
    EXPECT(p[0]==0 && p[1]==1 && p[2]==4 && (p[3]==5 || p[3]==6) && p[4]==7 && p[5]==8);
    EXPECT(guide_path(&g,9,9,p,&ways)==1 && ways==1 && p[0]==9);
    g.degree[7]--; g.degree[8]=0; /* HI 是最后添加的边 */
    EXPECT(guide_path(&g,0,8,p,&ways)==0 && ways==0);
    return 1;
}

static int test_critical_edges(void) {
    Cave g={.n=6,.degree={1,3,3,2,1,2},.adj={{1},{0,2,3},{1,4,5},{1,5},{2},{2,3}}};
    Edge out[32]={{0}};
    EXPECT(critical_edges(&g,0,4,out)==2);
    EXPECT(out[0].u==0 && out[0].v==1 && out[1].u==2 && out[1].v==4);
    EXPECT(critical_edges(&g,1,5,out)==0 && critical_edges(&g,0,0,out)==0);
    return 1;
}

static const Test cases[] = {
    {32, "loot_route", "loot_route", test_loot_route},
    {18, "can_detour", "can_detour", test_can_detour},
    {19, "connect_passages", "connect_passages", test_connect_passages},
    {20, "guide_path", "cave", test_cave},
    {21, "critical_edges", "critical_edges", test_critical_edges},
};

const Suite graph_suite = {"graph", cases, sizeof cases / sizeof cases[0]};
