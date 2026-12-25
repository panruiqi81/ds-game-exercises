#include "sort.h"
#include <stdlib.h>

void shuffle(int arr[], int n) {
    while (n > 1) {
        int j = rand() % n;
        --n;
        int tmp = arr[j];
        arr[j] = arr[n];
        arr[n] = tmp;
    }
}
