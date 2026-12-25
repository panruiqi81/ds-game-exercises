#ifndef TRILOGY_SEARCH_H
#define TRILOGY_SEARCH_H
#include <stdint.h>

/* 查找与集合。下标从 0 开始，输入合法，输出区容量充足，输入输出不重叠。
   未另行注明时，序列长度和树结点数最多 256。具体要求见各题。 */
enum { CLUE_CAP=17 };
typedef struct { int key[CLUE_CAP], size; } Clues;

/* 14 行记时间轴。当前历史中按非递减顺序排列的相对秒数，允许重秒。
   在有序顺序表中二分查找，返回不晚于 t 的最后一个下标，找不到返回 -1。O(log n)，n 可为 0。 */
int at_time(const int seconds[], int n, int t);

/* 16 药铺核对签册。2..256 人，签号 1..n，恰有一号出现两次、一号缺失。建立 first[1..n]，
   存每号首次出现的下标或 -1，first[0] 不使用。返回重号，将缺号写入 missing。O(n)。 */
int audit_lots(const int lots[], int n, int first[], int *missing);

/* 17 小朔带路。id 为非负整数。表长 17，空槽为 -1，从 id%17 开始线性探测，末尾回到 0，没有删除操作。
   已存在返回原槽位。新线索写入、size 加一并返回槽位。满表遇到新线索返回 -1，满表也要能查旧线索。 */
int note_clue(Clues *book, int id);

#endif
