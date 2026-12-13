---
title: School Informatics Competition — Problems and Solutions
description: Problems and solutions from the 2026 (ROC year 115) school informatics competition
categories:
  - Competitive Programming
tags:
  - Solutions
  - Competitions
---
## 1. Mobile Game Ads

### Problem and Format

A character starts with power $A$ and encounters $M$ monsters in order, the $i$-th with power $T_i$. The character can defeat a monster only if its **current power is strictly greater than** the monster's power, and then gains $T_i$ power; otherwise it stops immediately. Find the final power.

The first input line is $M,A$, and the second line lists the $M$ values $T_i$ in the order encountered; output one integer. $1\le M\le300$, $1\le A\le10000$, $1\le T_i\le6000$.

```text
Input
4 6
2 7 20 1

Output
15
```

The character beats the monsters with power 2 and 7, reaching power 15; it meets the monster with power 20 and stops, never challenging the last one.

### Solution

Read the monsters in order. If we've already stopped, just consume the remaining input; otherwise check `power > monster`, and add the monster's power only on success. This invariant guarantees that after processing the first $i$ monsters, `power` is exactly the character's current power.

Time $O(M)$, extra space $O(1)$.

```cpp
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int M, power;
    cin >> M >> power;
    bool stopped = false;
    for (int i = 0; i < M; ++i) {
        int monster;
        cin >> monster;
        if (!stopped) {
            if (power > monster)
                power += monster;
            else
                stopped = true;
        }
    }
    cout << power << '\n';
}
```

## 2. Standing Water and Drains

### Problem and Format

There is an $R\times C$ map of standing water, and a few cells have drains. Each rainfall gives a **zero-indexed, inclusive** rectangle from $(r_1,c_1)$ to $(r_2,c_2)$ and an amount of rain $d$. Each cell in the range is handled independently: if the drain's remaining capacity is greater than zero, the capacity decreases by one and the standing water **stays as it is**; otherwise the standing water increases by $d$. What the capacity consumes is one rainfall, not $d$ units of water.

The input first gives $R,C$ and $R$ lines of initial standing water, then $K$ entries of `r c capacity`, and finally $M$ entries of `r1 c1 r2 c2 d`. Output the maximum standing water, the minimum standing water, and the total remaining drain capacity over the whole map. Constraints: $R,C\le100$, $M\le100$, $K\le RC$; when $K=0$ there are no drain data lines.

For example:

```text
Input
2 3
2 1 3
0 4 2
2
0 1 1
1 1 2
3
0 0 1 2 2
1 1 1 1 3
0 1 0 1 1

Output
5 2 0
```

### Solution

Just use two 2D arrays to record the standing water and the remaining capacity. For each rainfall, iterate over the given rectangle: if capacity is greater than zero, subtract one; otherwise add $d$. After everything is processed, iterate over **all** cells to compute the answers; even cells that never got rained on count toward the maximum and minimum.

The key is not to zero out cells that have drains: the initial water and any previously accumulated water are never pumped away. For each cell in each rainfall, the operation corresponds exactly to the problem's two cases, so after processing in rainfall order, the two arrays are the correct final state.

Time $O(MRC+K)$, space $O(RC)$.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int R, C;
    cin >> R >> C;
    vector<vector<int>> water(R, vector<int>(C));
    vector<vector<int>> capacity(R, vector<int>(C, 0));
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            cin >> water[r][c];

    int K;
    cin >> K;
    for (int i = 0; i < K; ++i) {
        int r, c, cap;
        cin >> r >> c >> cap;
        capacity[r][c] = cap;
    }

    int M;
    cin >> M;
    for (int i = 0; i < M; ++i) {
        int r1, c1, r2, c2, d;
        cin >> r1 >> c1 >> r2 >> c2 >> d;
        for (int r = r1; r <= r2; ++r) {
            for (int c = c1; c <= c2; ++c) {
                if (capacity[r][c] > 0)
                    --capacity[r][c];
                else
                    water[r][c] += d;
            }
        }
    }

    int maximum = 0, minimum = water[0][0], remaining = 0;
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            maximum = max(maximum, water[r][c]);
            minimum = min(minimum, water[r][c]);
            remaining += capacity[r][c];
        }
    }
    cout << maximum << ' ' << minimum << ' ' << remaining << '\n';
}
```

## 3. Match-Three Game

### Problem and Format

An $R\times C$ board uses 1 to 5 for candies and 0 for empty cells, and initially has no matches. We try $Q$ swaps in order, with coordinates **starting from 1**, and the two cells are guaranteed to be adjacent. If either cell is empty, or after the swap there are no at least three consecutive candies of the same color, the swap is invalid: the board is restored and no refill candies are consumed.

After a valid swap, repeat the following: simultaneously mark and clear **all** horizontal and vertical matches; the remaining candies in each column fall down; then fill in from the refill sequence, column by column **from left to right**, and within the same column the empty cells **from bottom to top**. When the candies run out, leave 0, until there are no more matches. In the $j$-th round of a valid swap, each cleared candy scores $j$ points; the next valid swap restarts scoring from round 1.

The first input line is $R,C,Q,N$, followed by $R$ lines of board; if $N>0$, one more line with the $N$ refill candies; finally $Q$ lines of `r1 c1 r2 c2`. Output the number of valid swaps $V$, the total number cleared $S$, the total score $P$, and then the final $R$ lines of the board. $R,C\le20$, $Q\le50$, $N\le3000$.

```text
Input
4 3 2 6
1 2 1
2 1 2
3 2 3
4 4 5
3 1 3 2 3 1
1 2 2 2
3 1 3 2

Output
1 9 12
0 0 0
1 2 1
3 2 3
4 4 5
```

The first round clears 6 candies; after refilling, a row of 3 forms again and the second round clears 3 more, so the total score is $6+2\times3=12$. The second swap produces no match, so it must be swapped back.

### Solution

Write a `findMatches` that scans the **maximal same-color runs** in every row and column; if a run has length at least 3 and isn't 0, mark it in a boolean array. At the end, count the marked cells, so a crossing position is naturally counted only once.

For each swap: first check for empty cells, then swap and scan; if there's no match, swap back. If valid, clear the marked cells round by round, compact the candies in each column from the bottom up, fill the empty cells above in the prescribed order, and then scan again. Each round must fully mark first and then delete everything together, in order to correctly handle multiple matches formed at the same time. The position in the refill sequence only advances when a candy is actually filled in.

If $L$ rounds of clearing happen in total, each round's search, falling, and refilling cost $O(RC)$; time $O((Q+L)RC)$, space $O(RC+N)$. Each round clears at least 3 candies, so $L\le\lfloor(RC+N)/3\rfloor$.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int R, C, Q, N;
    cin >> R >> C >> Q >> N;
    vector<vector<int>> board(R, vector<int>(C));
    for (int r = 0; r < R; ++r)
        for (int c = 0; c < C; ++c)
            cin >> board[r][c];

    vector<int> supply(N);
    for (int &candy : supply) cin >> candy;
    int nextCandy = 0;

    vector<vector<bool>> marked(R, vector<bool>(C));
    auto findMatches = [&]() {
        for (auto &row : marked) fill(row.begin(), row.end(), false);

        for (int r = 0; r < R; ++r) {
            for (int left = 0; left < C; ) {
                int right = left + 1;
                while (right < C && board[r][right] == board[r][left])
                    ++right;
                if (board[r][left] != 0 && right - left >= 3)
                    for (int c = left; c < right; ++c) marked[r][c] = true;
                left = right;
            }
        }
        for (int c = 0; c < C; ++c) {
            for (int top = 0; top < R; ) {
                int bottom = top + 1;
                while (bottom < R && board[bottom][c] == board[top][c])
                    ++bottom;
                if (board[top][c] != 0 && bottom - top >= 3)
                    for (int r = top; r < bottom; ++r) marked[r][c] = true;
                top = bottom;
            }
        }

        int count = 0;
        for (int r = 0; r < R; ++r)
            for (int c = 0; c < C; ++c)
                count += marked[r][c];
        return count;
    };

    int valid = 0, removedTotal = 0, score = 0;
    for (int q = 0; q < Q; ++q) {
        int r1, c1, r2, c2;
        cin >> r1 >> c1 >> r2 >> c2;
        --r1; --c1; --r2; --c2;
        if (board[r1][c1] == 0 || board[r2][c2] == 0) continue;

        swap(board[r1][c1], board[r2][c2]);
        int removed = findMatches();
        if (removed == 0) {
            swap(board[r1][c1], board[r2][c2]);
            continue;
        }

        ++valid;
        int round = 1;
        while (removed > 0) {
            removedTotal += removed;
            score += round * removed;
            for (int r = 0; r < R; ++r)
                for (int c = 0; c < C; ++c)
                    if (marked[r][c]) board[r][c] = 0;

            for (int c = 0; c < C; ++c) {
                int write = R - 1;
                for (int r = R - 1; r >= 0; --r)
                    if (board[r][c] != 0) board[write--][c] = board[r][c];
                for (int r = write; r >= 0; --r) board[r][c] = 0;
                for (int r = write; r >= 0 && nextCandy < N; --r)
                    board[r][c] = supply[nextCandy++];
            }

            ++round;
            removed = findMatches();
        }
    }

    cout << valid << ' ' << removedTotal << ' ' << score << '\n';
    for (int r = 0; r < R; ++r) {
        for (int c = 0; c < C; ++c) {
            if (c) cout << ' ';
            cout << board[r][c];
        }
        cout << '\n';
    }
}
```

## 4. Permutation Order

### Problem and Format

Choose $N$ distinct numbers from $1$ to $M$ to form a sequence, and sort all sequences of length $N$ in lexicographic order. Given one of the sequences $a_1,\ldots,a_N$, find its **0-based** index, modulo $1\,000\,000\,007$.

The first input line is $N,M$, and the second line has $N$ distinct values $a_i$; output one integer. $1\le N\le M\le200000$.

```text
Input
3 5
2 5 1

Output
21
```

### Solution

Fix the prefix identical to the target sequence, one position at a time. At position $i$ (here $i$ counts from 0), let $s_i$ be the number of digits that are **unused and smaller than $a_i$**; for each smaller digit chosen, the remaining $N-i-1$ positions can be filled with any arrangement of unused digits, so this position contributes

$$
s_i\cdot P(M-i-1,N-i-1)
=s_i\cdot\frac{(M-i-1)!}{(M-N)!}.
$$

Use a Fenwick tree (binary indexed tree) to record the used digits; `a[i] - 1 - usedBelow` is $s_i$. Compute factorials up to $M$; the denominator is always $(M-N)!$, whose modular inverse is precomputed by fast exponentiation. Since $M<1\,000\,000\,007$, factorials are nonzero modulo the prime, so Fermat's little theorem can be used. Sum the contributions of all positions and take the modulus.

Using the example: for the first position, choosing 1 (smaller than 2) leaves $P(4,2)=12$ ways for the last two positions; for the second position, choosing among the unused digits 1, 3, 4 smaller than 5 gives $P(3,1)=3$ ways each. So the index is $12+3\times3=21$. Every sequence smaller than the target is counted exactly once at its **first differing position**, with no duplicates or omissions.

Time $O(M+N\log M)$, space $O(M)$.

```cpp
#include <iostream>
#include <vector>
using namespace std;

constexpr long long MOD = 1000000007;

long long powerMod(long long base, long long exponent) {
    long long result = 1;
    while (exponent > 0) {
        if (exponent & 1) result = result * base % MOD;
        base = base * base % MOD;
        exponent >>= 1;
    }
    return result;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, M;
    cin >> N >> M;
    vector<int> a(N);
    for (int &value : a) cin >> value;

    vector<long long> factorial(M + 1, 1);
    for (int i = 1; i <= M; ++i)
        factorial[i] = factorial[i - 1] * i % MOD;
    long long inverse = powerMod(factorial[M - N], MOD - 2);

    vector<int> bit(M + 1, 0);
    auto prefix = [&](int index) {
        int sum = 0;
        for (; index > 0; index -= index & -index) sum += bit[index];
        return sum;
    };
    auto markUsed = [&](int index) {
        for (; index <= M; index += index & -index) ++bit[index];
    };

    long long answer = 0;
    for (int i = 0; i < N; ++i) {
        long long smallerUnused = a[i] - 1 - prefix(a[i] - 1);
        long long ways = factorial[M - i - 1] * inverse % MOD;
        answer = (answer + smallerUnused * ways) % MOD;
        markUsed(a[i]);
    }
    cout << answer << '\n';
}
```

## 5. Maximum Score with Segmented Turn-backs

### Problem and Format

There are $N$ time slots, and the $i$-th has value $m_i$. You may choose any number of non-overlapping "turn-back" intervals, each of length at most $T$; between two adjacent intervals there must be at least $K$ slots that are not turned back. No gap is required before the first interval or after the last. Find the maximum total value of the chosen slots.

The first input line is $N,K,T$, and the second line has $N$ values $m_i$; output the maximum score. $N\le4\,000\,000$, $1\le K,T\le N$, $0\le m_i\le10^9$. The answer can be about $4\times10^{15}$, so a 64-bit integer is required.

For example, here is a small example made up from the problem statement:

```text
Input
6 1 2
5 4 0 10 9 0

Output
28
```

You can pick slots 1–2 and slots 4–5, leaving slot 3 empty in between, for a score of $5+4+10+9=28$.

### From Dynamic Programming to a Sliding Window

Let $p_i=m_1+\cdots+m_i$ and $p_0=0$; $F_i$ is the best score over the first $i$ slots, with $F_0=0$. If the last interval ends at $i$ and starts at $j+1$, then $i-T\le j\le i-1$ (and also $j\ge0$). The score of this interval is $p_i-p_j$; if a previous interval exists, it can end at $j-K$ at the latest. So, after defining $F_x=0$ ($x\le0$), we have

$$
F_i=\max\left(F_{i-1},\;p_i+\max_{\max(0,i-T)\le j\le i-1}\bigl(F_{j-K}-p_j\bigr)\right).
$$

The first term means slot $i$ is not turned back; the second term enumerates the start of the last interval, including the case of "no previous interval". Enumerating $j$ directly takes $O(NT)$, which is too slow for this input size.

Treat $v_j=F_{j-K}-p_j$ as a candidate value. To compute $F_i$ we only need the maximum $v_j$ for $j\in[i-T,i-1]$, which is exactly a **sliding window maximum**: use a monotonic queue, ordered from largest to smallest value, that stores the candidate `(j, v_j)` pairs. Each time, first remove the candidates that fall outside the left end of the window, and the front of the queue is the maximum; after computing $F_i$, add $v_i$. Before adding, remove the candidates at the back that are not greater than $v_i$, since they have smaller values and will expire earlier, so they can never be better later.

The queue initially holds $v_0=0$. When computing $v_i$, $F_{i-K}$ has already been computed; if $i-K\le0$, just use 0. Each candidate enters and leaves the queue at most once, so the time is $O(N)$. The program only stores $F_0\ldots F_N$ and the queue, accumulating the prefix sum while reading each $m_i$, with no need to store the input separately; space $O(N+T)$.

```cpp
#include <algorithm>
#include <deque>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, K, T;
    cin >> N >> K >> T;
    vector<long long> best(N + 1, 0);
    deque<pair<int, long long>> window; // (j, F[j-K] - p[j])
    window.emplace_back(0, 0);

    long long prefixSum = 0;
    for (int i = 1; i <= N; ++i) {
        long long value;
        cin >> value;
        prefixSum += value;

        while (window.front().first < i - T) window.pop_front();
        best[i] = max(best[i - 1], prefixSum + window.front().second);

        long long candidate = best[max(0, i - K)] - prefixSum;
        while (!window.empty() && window.back().second <= candidate)
            window.pop_back();
        window.emplace_back(i, candidate);
    }
    cout << best[N] << '\n';
}
```

Two boundaries deserve special attention: an interval of length $T$ corresponds to $j=i-T$, which must stay inside the window; and when exactly $K$ slots are left empty between two intervals, the latest possible end of the previous interval is $j-K$, not $j-K-1$.
