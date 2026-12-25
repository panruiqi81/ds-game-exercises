#include "search.h"
#include "../test.h"

static int test_time(void) {
    const int s[]={5,12,12,12,33};
    EXPECT(at_time(s,5,12)==3);
    EXPECT(at_time(s,5,32)==3);
    EXPECT(at_time(s,5,4)==-1 && at_time(s,0,8)==-1);
    EXPECT(at_time(s,5,99)==4);
    return 1;
}

static int test_audit_lots(void) {
    int a[]={1,2,2,4}, b[]={4,1,4,2}, miss=0, first[5]={0};
    EXPECT(audit_lots(a,4,first,&miss)==2 && miss==3);
    EXPECT(first[1]==0 && first[2]==1 && first[3]==-1 && first[4]==3);
    EXPECT(audit_lots(b,4,first,&miss)==4 && miss==3);
    EXPECT(first[4]==0 && first[1]==1 && first[2]==3 && first[3]==-1);
    return 1;
}

static int test_note_clue(void) {
    Clues b={0};
    for(int i=0;i<CLUE_CAP;i++) b.key[i]=-1;
    EXPECT(note_clue(&b,16)==16 && note_clue(&b,33)==0 && note_clue(&b,50)==1);
    EXPECT(note_clue(&b,33)==0 && b.size==3 && b.key[0]==33);
    for(int i=2;i<16;i++) EXPECT(note_clue(&b,i)==i);
    EXPECT(b.size==17 && note_clue(&b,67)==-1);
    EXPECT(note_clue(&b,50)==1 && b.size==17);
    return 1;
}

static const Test cases[] = {
    {14, "at_time", "time", test_time},
    {16, "audit_lots", "audit_lots", test_audit_lots},
    {17, "note_clue", "note_clue", test_note_clue},
};

const Suite search_suite = {"search", cases, sizeof cases / sizeof cases[0]};
