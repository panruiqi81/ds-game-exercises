# 综合应用 2 · 数据结构练习

数据结构程序设计课 · C11

实现[课程项目](https://gitee.com/cjpwanglei11/the-scar-of-the-sky-for-data-structure)中第 01～08 题的 10 个函数。仓库仅提供练习实现、独立测试和合并脚本。游戏资源和课程模板由原项目提供。

## 独立测试

安装 Python 3.9+ 和 GCC，在仓库根目录执行以下命令。

```sh
python practice.py
```

脚本在临时目录中编译，成功时显示 `01-08 OK`。测试使用最小类型定义，检查空菜单、重复建环、物品合并与溢出、删除节点、树形和值的对称性、队列回绕、楼梯边界和洗牌结果及随机数调用次数。

## 在 Windows 课程项目中验证

先从老师的链接下载完整项目，解压到与本仓库并列的 course-template 目录，确保该目录直接包含 run.py。在本仓库根目录执行以下命令。

```powershell
python practice.py --merge ..\course-template ..\course-ready
cd ..\course-ready
.\环境自检.bat
.\测试练习.bat
.\运行游戏.bat
```

请用全新的学生模板。脚本把模板复制到尚不存在的目录，再替换下表中的函数，保留其余题目。它按课程模板的顶格右花括号定位函数，模板结构变化时请检查合并结果。不要直接用 solutions 下的文件覆盖老师的整份源文件。进入游戏后可按 K 查看未通过的练习。其他题目不在本次实现范围内。

| 题号 | 源文件 | 实现 | 时间复杂度 |
| --- | --- | --- | --- |
| 01 | [linked_list.c](solutions/linked_list.c) | 按指定顺序建立双向循环链表，左右移动当前指针 | 建表 O(n)，移动 O(1) |
| 02～03 | [linked_list.c](solutions/linked_list.c) | 单链表合并物品、尾插、扣减及释放空节点 | O(n) |
| 04 | [tree.c](solutions/tree.c) | 交叉比较左右子树的结构和节点值 | O(n) |
| 05 | [queue.c](solutions/queue.c) | 用 size 区分循环队列的空和满 | O(1) |
| 06 | [stack.c](solutions/stack.c) | 按最后一步走一级或两级递归计数 | O(2ⁿ) 上界 |
| 07 | [stack.c](solutions/stack.c) | 循环保存前两项，额外空间 O(1) | O(n) |
| 08 | [sort.c](solutions/sort.c) | 从右向左原地执行 Fisher–Yates 洗牌 | O(n) |

## 课程模板验证记录

在 Linux 和 GCC 下合并 Windows 学生版模板后，运行 `python3 run.py --test`，01～08 题全部通过，退出码为 0。

使用 `python3 run.py --no-browser` 启动本地服务，验证了首页、开场视频分段读取和全部 8 个练习接口。封面从第 0 项左移到第 3 项，背包可合并及消耗物品，镜像判断与队列回绕正常，两道楼梯题分别返回 233 和 165580141，洗牌返回 5 次交换记录。

以上验证未覆盖 Windows 批处理、内置编译器及浏览器画面和交互。
