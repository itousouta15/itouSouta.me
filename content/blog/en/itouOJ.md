---
title: itouOJ Solutions
categories:
  - Tech Sharing
tags:
  - itouOJ
  - Solutions
description: Approaches, complexity, and code for itouOJ problems a001 to a085
---

This post collects solutions for problems a001–a085 of [itouOJ](https://oj.itousouta.me/problems); the problem statements and test-data limits are as given in the linked original problems. The examples mainly use `int`, `long long`, `string`, arrays, and plain `for` loops; containers such as queues and stacks are used only when a problem needs them.

## a001. Hello, Informatics!

[Original problem](https://oj.itousouta.me/problems/a001) | Fill in the name and age according to the format. Time and extra space are both O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string name; int age;
    cin >> name >> age;
    cout << "Hello, my name is " << name << ". I am " << age << " years old!\n";
}
```

## a002. Cheer for Jason

[Original problem](https://oj.itousouta.me/problems/a002) | There is no input. Note that the full-width exclamation mark `！` is used, with a single half-width space between the three phrases. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    cout << "Leeseo！ Leeseo！ Leeseo！\n";
}
```

## a003. Class Roll-Call Card

[Original problem](https://oj.itousouta.me/problems/a003) | The parentheses must be the full-width `（` and `）`. Time O(|name|), space O(|name|).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string name; int seat; char group;
    cin >> name >> seat >> group;
    cout << seat << " 號 " << name << "（" << group << " 組）\n";
}
```

## a004. Celsius to Fahrenheit

[Original problem](https://oj.itousouta.me/problems/a004) | Compute `C * 9 / 5 + 32` with floating-point numbers to avoid integer division. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    double c; cin >> c;
    cout << c * 9.0 / 5 + 32 << '\n';
}
```

## a005. Odd or Even

[Original problem](https://oj.itousouta.me/problems/a005) | The range goes up to 10¹⁸, so use `long long`. Negative numbers can also be checked directly with `% 2 == 0`. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long n; cin >> n;
    cout << (n % 2 == 0 ? "Even" : "Odd") << '\n';
}
```

## a006. Maximum of Three Numbers

[Original problem](https://oj.itousouta.me/problems/a006) | Just take the maximum of the three numbers directly; this works for negatives too. Time and space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int a, b, c; cin >> a >> b >> c;
    int answer = a;
    if (b > answer) answer = b;
    if (c > answer) answer = c;
    cout << answer << '\n';
}
```

## a007. Which Cup of Juice Is the Better Deal?

[Original problem](https://oj.itousouta.me/problems/a007) | Read the volume and price of the two cups, convert the volumes into integers in units of 1/100 liter, then compare the unit prices by cross-multiplying to avoid floating-point error. Time and space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    double a, b; long long pa, pb;
    cin >> a >> pa >> b >> pb;
    long long ca = (long long)(a * 100 + 0.5);
    long long cb = (long long)(b * 100 + 0.5);
    long long x = pa * cb, y = pb * ca;
    cout << (x < y ? "A" : x > y ? "B" : "Same") << '\n';
}
```

## a008. Simple Calculator

[Original problem](https://oj.itousouta.me/problems/a008) | Check for division by zero first; C++ integer division truncates toward zero. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long a, b; char op;
    cin >> a >> op >> b;
    if (op == '+') cout << a + b;
    else if (op == '-') cout << a - b;
    else if (op == '*') cout << a * b;
    else if (b == 0) cout << "Error";
    else cout << a / b;
    cout << '\n';
}
```

## a009. BMI Categories

[Original problem](https://oj.itousouta.me/problems/a009) | Convert centimeters to meters and compute the BMI, then classify by thresholds from low to high. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    double weight, height; cin >> weight >> height;
    double h = height / 100, bmi = weight / (h * h);
    if (bmi < 18.5) cout << "過輕";
    else if (bmi < 24) cout << "正常";
    else if (bmi < 27) cout << "過重";
    else cout << "肥胖";
    cout << '\n';
}
```

## a010. Sum and Product

[Original problem](https://oj.itousouta.me/problems/a010) | Compute the sum and the product of 1 to n at the same time; use 64-bit for the product. Time O(n), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    long long sum = 0, product = 1;
    for (int i = 1; i <= n; ++i) { sum += i; product *= i; }
    cout << sum << '\n' << product << '\n';
}
```

## a011. Primality Test

[Original problem](https://oj.itousouta.me/problems/a011) | Trial division only needs to go up to the square root; the condition `d <= n / d` avoids multiplication overflow. Time O(√n), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    bool prime = n >= 2;
    for (int d = 2; d <= n / d; ++d)
        if (n % d == 0) { prime = false; break; }
    cout << (prime ? "Prime" : "Not Prime") << '\n';
}
```

## a012. Reverse the Digits

[Original problem](https://oj.itousouta.me/problems/a012) | Repeatedly take the last digit and append it to the answer; leading zeros after the reversal vanish naturally. Time O(number of digits), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long n, reversed = 0; cin >> n;
    while (n) { reversed = reversed * 10 + n % 10; n /= 10; }
    cout << reversed << '\n';
}
```

## a013. Multiplication Table

[Original problem](https://oj.itousouta.me/problems/a013) | Always print the multiples 1 through 9; mind the spaces on both sides of `x` and `=`. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 1; i <= 9; ++i)
        cout << n << " x " << i << " = " << n * i << '\n';
}
```

## a014. Right Triangle

[Original problem](https://oj.itousouta.me/problems/a014) | Row i prints i stars. Time O(n²), extra space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 1; i <= n; ++i) {
        for (int j = 0; j < i; ++j) cout << '*';
        cout << '\n';
    }
}
```

## a015. Diamond Pattern (Advanced)

[Original problem](https://oj.itousouta.me/problems/a015) | Use the middle row as the axis of symmetry: the farther a row is from the middle, the more leading spaces and the fewer stars. Time O(n²), extra space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    for (int i = 0; i < n; ++i) {
        int spaces = i <= n / 2 ? n / 2 - i : i - n / 2;
        for (int j = 0; j < spaces; ++j) cout << ' ';
        for (int j = 0; j < n - 2 * spaces; ++j) cout << '*';
        cout << '\n';
    }
}
```

## a016. Maximum, Minimum, and Average

[Original problem](https://oj.itousouta.me/problems/a016) | Update the maximum, minimum, and sum element by element; always print the average with two decimal places. Time O(n), space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    long long sum = 0; int lo = INT_MAX, hi = INT_MIN;
    for (int i = 0, x; i < n; ++i) {
        cin >> x;
        sum += x;
        if (x < lo) lo = x;
        if (x > hi) hi = x;
    }
    cout << hi << '\n' << lo << '\n'
         << fixed << setprecision(2) << double(sum) / n << '\n';
}
```

## a017. Matrix Sum

[Original problem](https://oj.itousouta.me/problems/a017) | Add while reading; there's no need to store the matrix. Time O(nm), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, m; cin >> n >> m;
    long long sum = 0, x;
    for (int i = 0; i < n * m; ++i) { cin >> x; sum += x; }
    cout << sum << '\n';
}
```

## a018. Magic Square Check

[Original problem](https://oj.itousouta.me/problems/a018) | The problem only requires that the **sums** of every row, every column, and the two diagonals be equal; it doesn't require the numbers to be distinct. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int a[3][3];
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < 3; ++j) cin >> a[i][j];
    int target = a[0][0] + a[0][1] + a[0][2];
    bool ok = true;
    for (int i = 0; i < 3; ++i) {
        if (a[i][0] + a[i][1] + a[i][2] != target) ok = false;
        if (a[0][i] + a[1][i] + a[2][i] != target) ok = false;
    }
    if (a[0][0] + a[1][1] + a[2][2] != target) ok = false;
    if (a[0][2] + a[1][1] + a[2][0] != target) ok = false;
    cout << (ok ? "Magic" : "Not Magic") << '\n';
}
```

## a019. Substring Search

[Original problem](https://oj.itousouta.me/problems/a019) | Try every possible starting position of t in s, then compare character by character. With lengths n and m, time O(nm), space O(n+m).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s, t; cin >> s >> t;
    bool found = false;
    for (int i = 0; i + (int)t.size() <= (int)s.size(); ++i) {
        bool same = true;
        for (int j = 0; j < (int)t.size(); ++j)
            if (s[i + j] != t[j]) same = false;
        if (same) found = true;
    }
    cout << (found ? "Yes" : "No") << '\n';
}
```

## a020. Palindrome Check

[Original problem](https://oj.itousouta.me/problems/a020) | Compare from both ends toward the middle; if any pair differs, it's not a palindrome. Time O(n), extra space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    bool same = true;
    for (int i = 0; i < (int)s.size() / 2; ++i)
        if (s[i] != s[s.size() - 1 - i]) same = false;
    cout << (same ? "Yes" : "No") << '\n';
}
```

## a021. A + B Problem

[Original problem](https://oj.itousouta.me/problems/a021) | Each of the two numbers can be up to 10⁹, so the sum may exceed a 32-bit signed integer. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long a, b; cin >> a >> b;
    cout << a + b << '\n';
}
```

## a022. String Reversal

[Original problem](https://oj.itousouta.me/problems/a022) | Output from the last character backward; letter case and digits are kept as they are. Time O(n), extra space O(1).

```cpp
#include <iostream>
#include <string>
using namespace std;
int main() {
    string s; cin >> s;
    for (int i = (int)s.size() - 1; i >= 0; --i) cout << s[i];
    cout << '\n';
}
```

## a023. Grade Statistics

[Original problem](https://oj.itousouta.me/problems/a023) | Check the thresholds from high to low: a score of 60 falls into D, and only scores below 60 fall into F. Time O(n), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, count[5] = {}; cin >> n;
    for (int i = 0, score; i < n; ++i) {
        cin >> score;
        if (score >= 90) ++count[0];
        else if (score >= 80) ++count[1];
        else if (score >= 70) ++count[2];
        else if (score >= 60) ++count[3];
        else ++count[4];
    }
    const char grade[] = "ABCDF";
    for (int i = 0; i < 5; ++i) cout << grade[i] << ": " << count[i] << '\n';
}
```

## a024. Bracket Matching

[Original problem](https://oj.itousouta.me/problems/a024) | A stack holds the left brackets that haven't been matched yet; a right bracket must be of the same type as the top of the stack. Time O(n), space O(n).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s, st; cin >> s;
    bool ok = true;
    for (int i = 0; i < (int)s.size(); ++i) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') st += c;
        else {
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.empty() || st.back() != want) { ok = false; break; }
            st.pop_back();
        }
    }
    cout << (ok && st.empty() ? "Yes" : "No") << '\n';
}
```

## a025. Fibonacci Sequence

[Original problem](https://oj.itousouta.me/problems/a025) | Maintain two adjacent terms and take the result modulo 10⁹+7 on each step; this also works for n=0. Time O(n), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n; cin >> n;
    long long a = 0, b = 1;
    for (int i = 0; i < n; ++i) {
        long long next = (a + b) % 1000000007;
        a = b; b = next;
    }
    cout << a << '\n';
}
```

## a026. Peak Detection

[Original problem](https://oj.itousouta.me/problems/a026) | The first and last elements only need to be compared with the neighbors that exist; this also holds when there is only one element. Time O(n), space O(n).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    int a[1000];
    for (int i = 0; i < n; ++i) cin >> a[i];
    int count = 0;
    for (int i = 0; i < n; ++i)
        count += (i == 0 || a[i] > a[i - 1]) &&
                 (i + 1 == n || a[i] > a[i + 1]);
    cout << count << '\n';
}
```

## a027. Word Ladder

[Original problem](https://oj.itousouta.me/problems/a027) | BFS from the start word, changing one letter at a time; the length of the first word is 1. If the dictionary doesn't contain the target, it can't be reached. With N dictionary words of length L, time O(26NL), space O(NL).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string start, goal, word; int n;
    cin >> start >> goal >> n;
    unordered_set<string> words;
    while (n--) { cin >> word; words.insert(word); }
    if (!words.count(goal)) { cout << 0 << '\n'; return 0; }
    queue<pair<string, int>> q;
    q.push({start, 1}); words.erase(start);
    while (!q.empty()) {
        string s = q.front().first;
        int steps = q.front().second;
        q.pop();
        if (s == goal) { cout << steps << '\n'; return 0; }
        for (int i = 0; i < (int)s.size(); ++i) {
            char old = s[i];
            for (char c = 'a'; c <= 'z'; ++c) {
                s[i] = c;
                if (words.erase(s)) q.push({s, steps + 1});
            }
            s[i] = old;
        }
    }
    cout << 0 << '\n';
}
```

## a028. Greatest Common Divisor

[Original problem](https://oj.itousouta.me/problems/a028) | Use the Euclidean algorithm; the two numbers can be up to 10¹⁸. Time O(log min(A,B)), space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    long long a, b; cin >> a >> b;
    cout << gcd(a, b) << '\n';
}
```

## a029. 0/1 Knapsack

[Original problem](https://oj.itousouta.me/problems/a029) | `dp[c]` is the maximum value obtainable with capacity at most c; update the capacities in **reverse** order so the same item isn't taken more than once. The total value uses 64-bit. Time O(NW), space O(W).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, W; cin >> n >> W;
    long long dp[10001] = {};
    while (n--) {
        int w; long long v; cin >> w >> v;
        for (int c = W; c >= w; --c)
            dp[c] = max(dp[c], dp[c - w] + v);
    }
    cout << dp[W] << '\n';
}
```

## a030. Shortest Path

[Original problem](https://oj.itousouta.me/problems/a030) | For an undirected graph with non-negative weights, use Dijkstra; the same vertex may be pushed onto the heap several times, so skip stale distances when they are popped. Distances must use `long long`, and unreachable vertices output -1. Time O((N+M) log(N+M)), space O(N+M).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, m; cin >> n >> m;
    vector<vector<pair<int, long long>>> adj(n + 1);
    while (m--) {
        int u, v; long long w; cin >> u >> v >> w;
        adj[u].push_back({v, w}); adj[v].push_back({u, w});
    }
    const long long INF = 1LL << 62;
    vector<long long> dist(n + 1, INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>,
                   greater<pair<long long, int>>> pq;
    dist[1] = 0; pq.push({0, 1});
    while (!pq.empty()) {
        long long d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d != dist[u]) continue;
        for (int i = 0; i < (int)adj[u].size(); ++i) {
            int v = adj[u][i].first;
            long long w = adj[u][i].second;
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    cout << (dist[n] == INF ? -1 : dist[n]) << '\n';
}
```

## a031. Longest Increasing Subsequence

[Original problem](https://oj.itousouta.me/problems/a031) | `tails[len-1]` stores the smallest last element among strictly increasing subsequences of length len. Use binary search to find the first position greater than or equal to the current value; duplicate values don't increase the length. Time O(n log n), space O(n).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    int tails[100000], length = 0;
    for (int i = 0; i < n; ++i) {
        int x; cin >> x;
        int left = 0, right = length;
        while (left < right) {
            int mid = (left + right) / 2;
            if (tails[mid] < x) left = mid + 1;
            else right = mid;
        }
        tails[left] = x;
        if (left == length) ++length;
    }
    cout << length << '\n';
}
```

## a032. Most Frequent Character

[Original problem](https://oj.itousouta.me/problems/a032) | After counting, scan from `a` to `z` and update only when the count is **strictly larger**, which naturally picks the lexicographically smallest one in case of a tie. Time O(n+26), space O(26).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    int count[26] = {}, best = 0;
    for (int i = 0; i < (int)s.size(); ++i) ++count[s[i] - 'a'];
    for (int i = 1; i < 26; ++i)
        if (count[i] > count[best]) best = i;
    cout << char('a' + best) << ' ' << count[best] << '\n';
}
```

## a033. Uses Beyond the Yearbook?

[Original problem](https://oj.itousouta.me/problems/a033) | Read in every record; `owner` plays no part in the decision. Count whenever `purpose != 1`. Time O(n), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, owner, purpose, count = 0; cin >> n;
    while (n--) { cin >> owner >> purpose; count += purpose != 1; }
    cout << count << '\n';
}
```

## a034. What Does the Principal Mean?

[Original problem](https://oj.itousouta.me/problems/a034) | For each graduating class, count the 26 letters and pick the highest count (on a tie, the smaller letter); keep only classes whose highest count is at least 2, sort them by class, and print. Time O(total length + N²), space O(N).

```cpp
#include <bits/stdc++.h>
using namespace std;
struct Record { int year; char letter; int times; };
int main() {
    int n; cin >> n;
    Record result[1000];
    int used = 0;
    for (int j = 0; j < n; ++j) {
        int year; string slogan; cin >> year >> slogan;
        int count[26] = {}, best = 0;
        for (int i = 0; i < (int)slogan.size(); ++i)
            ++count[slogan[i] - 'A'];
        for (int i = 1; i < 26; ++i)
            if (count[i] > count[best]) best = i;
        if (count[best] >= 2) {
            result[used].year = year;
            result[used].letter = char('A' + best);
            result[used].times = count[best];
            ++used;
        }
    }
    for (int i = 0; i < used; ++i)
        for (int j = i + 1; j < used; ++j)
            if (result[j].year < result[i].year) swap(result[i], result[j]);
    cout << used << '\n';
    for (int i = 0; i < used; ++i)
        cout << result[i].year << ' ' << result[i].letter << ' '
             << result[i].times << '\n';
}
```

## a035. Household Registration Office Arithmetic

[Original problem](https://oj.itousouta.me/problems/a035) | The input order is **operator, N, M**, and the product may exceed 32 bits. The problem guarantees that division is exact and the divisor is nonzero. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    char op; long long n, m; cin >> op >> n >> m;
    if (op == '+') cout << n + m;
    else if (op == '-') cout << n - m;
    else if (op == '*') cout << n * m;
    else cout << n / m;
    cout << '\n';
}
```

## a036. I Love Chinese Class!

[Original problem](https://oj.itousouta.me/problems/a036) | Output `Safe!` only if the score is greater than **or equal to** the standard; otherwise print the full-width exclamation sentence. Time O(Q), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int q, limit, score; cin >> q >> limit;
    while (q--) {
        cin >> score;
        cout << (score >= limit ? "Safe!" : "我愛國文！") << '\n';
    }
}
```

## a037. Ticket-Grabbing Bot

[Original problem](https://oj.itousouta.me/problems/a037) | First build an N×M zero matrix; coordinates start from **0**, and a repeated record is still set to 1. Time O(NM+Q), space O(NM).

```cpp
#include <bits/stdc++.h>
using namespace std;
int seats[1000][1000];
int main() {
    int q, n, m; cin >> q >> n >> m;
    while (q--) { int u, v; cin >> u >> v; seats[u][v] = 1; }
    for (int i = 0; i < n; ++i) {
        for (int c = 0; c < m; ++c)
            cout << (c ? " " : "") << seats[i][c];
        cout << '\n';
    }
}
```

## a038. Who Is to Blame?

[Original problem](https://oj.itousouta.me/problems/a038) | Jersey numbers are only 1–20, so count with an array directly; scan from small to large and accept only a larger count. Time O(N+20), space O(20).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, count[21] = {}, best = 1; cin >> n;
    while (n--) { int x; cin >> x; ++count[x]; }
    for (int i = 2; i <= 20; ++i)
        if (count[i] > count[best]) best = i;
    cout << best << '\n';
}
```

## a039. Energy Segmentation Plan

[Original problem](https://oj.itousouta.me/problems/a039) | Let P be the prefix sums, and let `dp[j][i]` be the minimum sum of squares when the first i stations are split into j segments, with the transition `min(dp[j-1][t]+(P[i]-P[t])²)` (`j-1 ≤ t < i`). Because the energy values are non-negative, the optimal split point is monotonic in i, so each DP layer can be computed with divide-and-conquer optimization. Time O(KN log N), space O(N).

```cpp
#include <bits/stdc++.h>
using namespace std;
long long p[501], prevDp[501], curDp[501];
int parts;
void solve(int left, int right, int optLeft, int optRight) {
    if (left > right) return;
    int mid = (left + right) / 2, best = -1;
    for (int t = max(parts - 1, optLeft); t <= min(mid - 1, optRight); ++t) {
        if (prevDp[t] == (1LL << 62)) continue;
        long long diff = p[mid] - p[t];
        long long value = prevDp[t] + diff * diff;
        if (value < curDp[mid]) { curDp[mid] = value; best = t; }
    }
    solve(left, mid - 1, optLeft, best);
    solve(mid + 1, right, best, optRight);
}
int main() {
    int n, k; cin >> n >> k;
    for (int i = 1, x; i <= n; ++i) { cin >> x; p[i] = p[i - 1] + x; }
    const long long INF = 1LL << 62;
    for (int i = 1; i <= n; ++i) prevDp[i] = INF;
    for (parts = 1; parts <= k; ++parts) {
        for (int i = 0; i <= n; ++i) curDp[i] = INF;
        solve(parts, n, parts - 1, n - 1);
        for (int i = 0; i <= n; ++i) prevDp[i] = curDp[i];
    }
    cout << prevDp[n] << '\n';
}
```

## a040. The Cats Want to Eat

[Original problem](https://oj.itousouta.me/problems/a040) | The passage is a stack. If the cat that should come out next isn't on top, keep pushing cats in the order 1, 2, … until it can be popped or no more can be pushed. Per test case, time O(N), space O(N).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int t; cin >> t;
    while (t--) {
        int n, next = 1, top = 0; cin >> n;
        int st[100000];
        bool ok = true;
        for (int i = 0, want; i < n; ++i) {
            cin >> want;
            while (next <= n && (top == 0 || st[top - 1] != want))
                st[top++] = next++;
            if (top > 0 && st[top - 1] == want) --top;
            else ok = false;
        }
        cout << (ok ? "Yes" : "No") << '\n';
    }
}
```

## a041. The Final Message of the Student Computer Association

[Original problem](https://oj.itousouta.me/problems/a041) | When a zero appears, extend the current run; when a nonzero appears, reset it to zero. Time O(N), space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, streak = 0, best = 0; cin >> n;
    while (n--) {
        int x; cin >> x;
        streak = (x == 0 ? streak + 1 : 0);
        best = max(best, streak);
    }
    cout << best << '\n';
}
```

## a042. Divisible Interval

[Original problem](https://oj.itousouta.me/problems/a042) | The multiples of K from 1 to X number `X/K`, so the answer is `R/K-(L-1)/K`. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long l, r, k; cin >> l >> r >> k;
    cout << r / k - (l - 1) / k << '\n';
}
```

## a043. Longest Ascending Stretch

[Original problem](https://oj.itousouta.me/problems/a043) | Extend only when the current value is **strictly greater** than the previous one; otherwise restart from the current position. Update only when a longer stretch is found, which keeps the earliest start. Time O(N), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, prev, start = 1, bestLen = 1, bestStart = 1;
    cin >> n >> prev;
    for (int i = 2, x; i <= n; ++i) {
        cin >> x;
        if (x <= prev) start = i;
        int length = i - start + 1;
        if (length > bestLen) { bestLen = length; bestStart = start; }
        prev = x;
    }
    cout << bestLen << ' ' << bestStart << ' ' << bestStart + bestLen - 1 << '\n';
}
```

## a044. Shortest Path in a Maze

[Original problem](https://oj.itousouta.me/problems/a044) | Every step costs the same, so use BFS; the first time the goal is reached gives the minimum number of steps. Time and space O(HW).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int h, w; cin >> h >> w;
    string g[200]; queue<pair<int, int>> q;
    int dist[200][200];
    for (int r = 0; r < h; ++r) {
        cin >> g[r];
        for (int c = 0; c < w; ++c) {
            dist[r][c] = -1;
            if (g[r][c] == 'S') { q.push({r, c}); dist[r][c] = 0; }
        }
    }
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    while (!q.empty()) {
        int r = q.front().first, c = q.front().second;
        q.pop();
        if (g[r][c] == 'T') { cout << dist[r][c] << '\n'; return 0; }
        for (int d = 0; d < 4; ++d) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= h || nc < 0 || nc >= w ||
                g[nr][nc] == '#' || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.push({nr, nc});
        }
    }
    cout << -1 << '\n';
}
```

## a045. Range Sum Queries

[Original problem](https://oj.itousouta.me/problems/a045) | The prefix sum `P[i]` is the sum of the first i numbers, and the answer for the closed interval `[L,R]` is `P[R]-P[L-1]`. Use 64-bit. Time O(N+Q), space O(N).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; cin >> n >> q;
    long long p[200001] = {};
    for (int i = 1; i <= n; ++i) {
        long long x; cin >> x; p[i] = p[i - 1] + x;
    }
    while (q--) { int l, r; cin >> l >> r; cout << p[r] - p[l - 1] << '\n'; }
}
```

## a046. Miaoling's Nap Alarm

[Original problem](https://oj.itousouta.me/problems/a046) | Convert to minutes within a day, then take the remainder modulo 1440 to handle crossing midnight. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long h, m, d; cin >> h >> m >> d;
    long long now = (h * 60 + m + d) % 1440;
    cout << now / 60 << ' ' << now % 60 << '\n';
}
```

## a047. Miaoling Wants to Go Fishing

[Original problem](https://oj.itousouta.me/problems/a047) | Check for rain first, then choose by temperature; both 18 and 30 count as `FISH`. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int t, rain; cin >> t >> rain;
    if (rain) cout << "STAY\n";
    else if (t < 18) cout << "COLD\n";
    else if (t > 30) cout << "HOT\n";
    else cout << "FISH\n";
}
```

## a048. Miaoling's Magic Water Bottle

[Original problem](https://oj.itousouta.me/problems/a048) | **First** check whether there isn't enough and refill, **then** subtract this drink's amount. Drinking 0 ml doesn't trigger a refill. Time O(N), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, capacity, water, refills = 0; cin >> n >> capacity >> water;
    while (n--) {
        int drink; cin >> drink;
        if (water < drink) { water = capacity; ++refills; }
        water -= drink;
    }
    cout << refills << ' ' << water << '\n';
}
```

## a049. Miaoling's Dried Fish

[Original problem](https://oj.itousouta.me/problems/a049) | The snack days are `K, 2K, …, qK`, where `q=N/K`; sum them with the arithmetic series formula. Time and space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    long long n, k; cin >> n >> k;
    long long q = n / k;
    cout << k * q * (q + 1) / 2 << '\n';
}
```

## a050. Miaoling's Little Magic Trick

[Original problem](https://oj.itousouta.me/problems/a050) | Only track the position of the ball; if a swap doesn't involve that position, the ball doesn't move. Time O(N), space O(1).

```cpp
#include <iostream>
using namespace std;
int main() {
    int n, ball; cin >> n >> ball;
    while (n--) {
        int a, b; cin >> a >> b;
        if (ball == a) ball = b;
        else if (ball == b) ball = a;
    }
    cout << ball << '\n';
}
```

## a051. Bracket Depth Check

[Original problem](https://oj.itousouta.me/problems/a051) | Use a stack to verify bracket types and closing order, and update the maximum depth after pushing a left bracket. Time O(n), space O(n).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s, st; cin >> s;
    int depth = 0;
    for (int i = 0; i < (int)s.size(); ++i) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st += c; depth = max(depth, (int)st.size());
        } else {
            char want = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.empty() || st.back() != want) {
                cout << "NO\n"; return 0;
            }
            st.pop_back();
        }
    }
    if (st.empty()) cout << "YES " << depth << '\n';
    else cout << "NO\n";
}
```

## a052. One-Time Signal Stations

[Original problem](https://oj.itousouta.me/problems/a052) | All cells update **simultaneously** in the same second, so in each round compute the new matrix from the old one and then swap them as a whole; a 2 becomes 0 in the next second, and only a 1 can be affected by a neighboring 2. Time O(TMN), space O(MN).

```cpp
#include <bits/stdc++.h>
using namespace std;
int a[100][100], nextState[100][100];
int main() {
    int m, n, t; cin >> m >> n >> t;
    for (int y = 0; y < m; ++y)
        for (int x = 0; x < n; ++x) cin >> a[y][x];
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    for (int second = 0; second < t; ++second) {
        for (int r = 0; r < m; ++r) for (int c = 0; c < n; ++c) {
            nextState[r][c] = a[r][c];
            if (a[r][c] == 2) nextState[r][c] = 0;
            if (a[r][c] != 1) continue;
            for (int d = 0; d < 4; ++d) {
                int y = r + dr[d], x = c + dc[d];
                if (y >= 0 && y < m && x >= 0 && x < n && a[y][x] == 2)
                    nextState[r][c] = 2;
            }
        }
        for (int r = 0; r < m; ++r)
            for (int c = 0; c < n; ++c) a[r][c] = nextState[r][c];
    }
    for (int r = 0; r < m; ++r) {
        for (int c = 0; c < n; ++c) cout << (c ? " " : "") << a[r][c];
        cout << '\n';
    }
}
```

## a053. Campus Smart-Card Anomalous Transaction Analysis

[Original problem](https://oj.itousouta.me/problems/a053) | First verify the weighted sum of the first 14 digits against the final check digit, then build a string key from "store + category + amount"; the serial number and the reserved code are not part of the grouping key. After sorting, records with the same key are adjacent, so count group by group and pick the store with the highest count; on a tie, pick the smaller three-digit store code. Time O(15N log N), space O(N).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    string groups[10000];
    int used = 0;
    while (n--) {
        string s; cin >> s;
        int sum = 0;
        for (int i = 0; i < 14; ++i)
            sum += (i % 2 ? 3 : 1) * (s[i] - '0');
        if ((sum + s[14] - '0') % 10 != 0) continue;
        groups[used++] = s.substr(0, 3) + s.substr(3, 3) + s.substr(10, 3);
    }
    if (used == 0) { cout << "invalid\n"; return 0; }
    sort(groups, groups + used);
    string winner = "999";
    int best = 0;
    for (int i = 0; i < used;) {
        int end = i + 1;
        while (end < used && groups[end] == groups[i]) ++end;
        string shop = groups[i].substr(0, 3);
        if (end - i > best || (end - i == best && shop < winner)) {
            winner = shop;
            best = end - i;
        }
        i = end;
    }
    cout << winner << ' ' << best << '\n';
}
```

## a054. Data Card Restoration

[Original problem](https://oj.itousouta.me/problems/a054) | One operation is equivalent to reading by column (`i%k`) and then by row (`i/k`). To restore, process the operations in **reverse** order: enumerate the indices of the original string column by column, and place characters back at those indices in the order of the current string. Time O(nm), space O(n+m).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, m; cin >> n >> m;
    int k[100]; for (int i = 0; i < m; ++i) cin >> k[i];
    string s; cin >> s;
    for (int turn = m - 1; turn >= 0; --turn) {
        string original(n, '?');
        int pos = 0;
        for (int col = 0; col < k[turn]; ++col)
            for (int i = col; i < n; i += k[turn])
                original[i] = s[pos++];
        s = original;
    }
    cout << s << '\n';
}
```

## a055. Candy Crushhhhhhh

[Original problem](https://oj.itousouta.me/problems/a055) | Each round, first mark every non-zero horizontal or vertical line of length at least 3; after eliminating them all at once, compress each column downward from the bottom. If there are no lines, the round isn't counted. Each round is O(RC) with space O(RC); each round eliminates at least three candies, so the total time is O((RC)²).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    int a[50][50];
    for (int i = 0; i < r; ++i)
        for (int j = 0; j < c; ++j) cin >> a[i][j];
    int rounds = 0, total = 0;
    while (true) {
        bool mark[50][50] = {};
        for (int i = 0; i < r; ++i)
            for (int j = 0, end; j < c; j = end) {
                end = j + 1;
                while (end < c && a[i][end] == a[i][j]) ++end;
                if (a[i][j] && end - j >= 3)
                    for (int x = j; x < end; ++x) mark[i][x] = true;
            }
        for (int j = 0; j < c; ++j)
            for (int i = 0, end; i < r; i = end) {
                end = i + 1;
                while (end < r && a[end][j] == a[i][j]) ++end;
                if (a[i][j] && end - i >= 3)
                    for (int y = i; y < end; ++y) mark[y][j] = true;
            }
        int removed = 0;
        for (int i = 0; i < r; ++i) for (int j = 0; j < c; ++j)
            if (mark[i][j]) { a[i][j] = 0; ++removed; }
        if (!removed) break;
        ++rounds; total += removed;
        for (int j = 0; j < c; ++j) {
            int dest = r - 1;
            for (int i = r - 1; i >= 0; --i)
                if (a[i][j]) a[dest--][j] = a[i][j];
            while (dest >= 0) a[dest--][j] = 0;
        }
    }
    cout << rounds << ' ' << total << '\n';
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) cout << (j ? " " : "") << a[i][j];
        cout << '\n';
    }
}
```

## a056. Candy Crush Advanced

[Original problem](https://oj.itousouta.me/problems/a056) | After swapping non-empty adjacent cells, swap back immediately if there is no line; only a valid swap proceeds in order through "mark simultaneously, eliminate, drop vertically, refill candies column by column from left to right and from bottom to top". The chain-reaction score of each swap is computed from the first round again; running out of candies may leave a 0. With board size P=RC, the total time bound is O(QP(P+N)) and space O(P+N).

```cpp
#include <bits/stdc++.h>
using namespace std;
int r, c, board[20][20], refill[3000];
bool mark[20][20];
int findMatches() {
    for (int i = 0; i < r; ++i)
        for (int j = 0; j < c; ++j) mark[i][j] = false;
    for (int i = 0; i < r; ++i)
        for (int j = 0, end; j < c; j = end) {
            end = j + 1;
            while (end < c && board[i][end] == board[i][j]) ++end;
            if (board[i][j] != 0 && end - j >= 3)
                for (int x = j; x < end; ++x) mark[i][x] = true;
        }
    for (int j = 0; j < c; ++j)
        for (int i = 0, end; i < r; i = end) {
            end = i + 1;
            while (end < r && board[end][j] == board[i][j]) ++end;
            if (board[i][j] != 0 && end - i >= 3)
                for (int y = i; y < end; ++y) mark[y][j] = true;
        }
    int count = 0;
    for (int i = 0; i < r; ++i)
        for (int j = 0; j < c; ++j) if (mark[i][j]) ++count;
    return count;
}
int main() {
    int q, n; cin >> r >> c >> q >> n;
    for (int i = 0; i < r; ++i)
        for (int j = 0; j < c; ++j) cin >> board[i][j];
    for (int i = 0; i < n; ++i) cin >> refill[i];
    int used = 0, valid = 0, removedTotal = 0, points = 0;
    for (int operation = 0; operation < q; ++operation) {
        int y1, x1, y2, x2; cin >> y1 >> x1 >> y2 >> x2;
        --y1; --x1; --y2; --x2;
        if (!board[y1][x1] || !board[y2][x2]) continue;
        swap(board[y1][x1], board[y2][x2]);
        int matches = findMatches();
        if (!matches) { swap(board[y1][x1], board[y2][x2]); continue; }
        ++valid;
        int round = 0;
        while (matches > 0) {
            ++round; removedTotal += matches; points += round * matches;
            for (int i = 0; i < r; ++i) for (int j = 0; j < c; ++j)
                if (mark[i][j]) board[i][j] = 0;
            for (int j = 0; j < c; ++j) {
                int dest = r - 1;
                for (int i = r - 1; i >= 0; --i)
                    if (board[i][j]) board[dest--][j] = board[i][j];
                while (dest >= 0) board[dest--][j] = 0;
                for (int i = r - 1; i >= 0; --i)
                    if (!board[i][j] && used < n) board[i][j] = refill[used++];
            }
            matches = findMatches();
        }
    }
    cout << valid << ' ' << removedTotal << ' ' << points << '\n';
    for (int i = 0; i < r; ++i) {
        for (int j = 0; j < c; ++j) cout << (j ? " " : "") << board[i][j];
        cout << '\n';
    }
}
```

## a057. Marquee Shift Change

[Original problem](https://oj.itousouta.me/problems/a057) | Rotating left k times only needs `k % |s|`; the i-th output character is the original `(i+k)%|s|`-th character. Time O(|s|), extra space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; long long k; cin >> s >> k;
    int shift = k % s.size();
    for (int i = 0; i < (int)s.size(); ++i)
        cout << s[(i + shift) % s.size()];
    cout << '\n';
}
```

## a058. Rewind Message

[Original problem](https://oj.itousouta.me/problems/a058) | Find the runs of consecutive identical characters in order; output `1` even if a character appears only once, and for lengths over 9 print the full number directly. Time O(n), extra space O(1).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    for (int i = 0; i < (int)s.size();) {
        int j = i + 1;
        while (j < (int)s.size() && s[j] == s[i]) ++j;
        cout << s[i] << j - i;
        i = j;
    }
    cout << '\n';
}
```

## a059. Mirror Photo Frame

[Original problem](https://oj.itousouta.me/problems/a059) | `H` reverses the **characters in each row**; `V` reverses the **order of the rows**. Time O(RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; char dir; cin >> r >> c >> dir;
    string grid[30];
    for (int i = 0; i < r; ++i) cin >> grid[i];
    if (dir == 'H') {
        for (int i = 0; i < r; ++i)
            for (int j = 0; j < c / 2; ++j)
                swap(grid[i][j], grid[i][c - 1 - j]);
    } else {
        for (int i = 0; i < r / 2; ++i) swap(grid[i], grid[r - 1 - i]);
    }
    for (int i = 0; i < r; ++i) cout << grid[i] << '\n';
}
```

## a060. Snake Subtitle Wall

[Original problem](https://oj.itousouta.me/problems/a060) | Read even rows left to right and odd rows in reverse, concatenating them directly without inserting spaces. Time O(RC), space O(C).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    for (int i = 0; i < r; ++i) {
        string row; cin >> row;
        if (i % 2 == 0) {
            for (int j = 0; j < c; ++j) cout << row[j];
        } else {
            for (int j = c - 1; j >= 0; --j) cout << row[j];
        }
    }
    cout << '\n';
}
```

## a061. Stamp Coordinates

[Original problem](https://oj.itousouta.me/problems/a061) | Operation coordinates are 1-indexed; `S` can overwrite a cell with a letter or `.`, and `G` only queries. Time O(RC+Q), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c, q; cin >> r >> c;
    string a[50];
    for (int i = 0; i < r; ++i) cin >> a[i];
    cin >> q;
    for (int i = 0; i < q; ++i) {
        char op; int y, x; cin >> op >> y >> x; --y; --x;
        if (op == 'S') { char value; cin >> value; a[y][x] = value; }
        else cout << a[y][x] << '\n';
    }
}
```

## a062. Pixel Coastline

[Original problem](https://oj.itousouta.me/problems/a062) | For each of the four sides of every `#`, if the other side is out of bounds or is `.`, it counts as one exposed edge. Time O(RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    string a[100];
    for (int i = 0; i < r; ++i) cin >> a[i];
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1}, answer = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
        if (a[y][x] != '#') continue;
        for (int d = 0; d < 4; ++d) {
            int ny = y + dr[d], nx = x + dc[d];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c || a[ny][nx] == '.')
                ++answer;
        }
    }
    cout << answer << '\n';
}
```

## a063. Stamp Collage

[Original problem](https://oj.itousouta.me/problems/a063) | Process the stampings in order; a `.` on the stamp is transparent and doesn't change the poster, while a letter overwrites whatever was there. Time O(RC+QHW), space O(RC+HW).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c, h, w, q; cin >> r >> c;
    string poster[50];
    for (int i = 0; i < r; ++i) cin >> poster[i];
    cin >> h >> w;
    string stamp[50];
    for (int i = 0; i < h; ++i) cin >> stamp[i];
    cin >> q;
    for (int operation = 0; operation < q; ++operation) {
        int y, x; cin >> y >> x; --y; --x;
        for (int i = 0; i < h; ++i) for (int j = 0; j < w; ++j)
            if (stamp[i][j] != '.') poster[y + i][x + j] = stamp[i][j];
    }
    for (int i = 0; i < r; ++i) cout << poster[i] << '\n';
}
```

## a064. Signboard Shuffle

[Original problem](https://oj.itousouta.me/problems/a064) | Each time, copy only the row or column to be moved, and compute the new positions from the original order; take `k` modulo the length first. Time O(RC+Q(R+C)), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c, q; cin >> r >> c;
    string a[50];
    for (int i = 0; i < r; ++i) cin >> a[i];
    cin >> q;
    for (int operation = 0; operation < q; ++operation) {
        char op; int index; long long k; cin >> op >> index >> k;
        --index;
        if (op == 'R') {
            string old = a[index];
            for (int j = 0; j < c; ++j)
                a[index][(j + k % c) % c] = old[j];
        } else {
            string old;
            for (int i = 0; i < r; ++i) old += a[i][index];
            for (int i = 0; i < r; ++i)
                a[(i + k % r) % r][index] = old[i];
        }
    }
    for (int i = 0; i < r; ++i) cout << a[i] << '\n';
}
```

## a065. Word Search in Eight Directions

[Original problem](https://oj.itousouta.me/problems/a065) | Enumerate every starting point and each of the eight directions, checking character by character that we're still within bounds and that the characters match. Different starting points or directions count as different answers. Time O(8RCL), space O(RC+L).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    string a[30];
    for (int i = 0; i < r; ++i) cin >> a[i];
    string word; cin >> word;
    int answer = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x)
        for (int dy = -1; dy <= 1; ++dy) for (int dx = -1; dx <= 1; ++dx) {
            if (!dy && !dx) continue;
            bool ok = true;
            for (int i = 0; i < (int)word.size(); ++i) {
                int ny = y + dy * i, nx = x + dx * i;
                if (ny < 0 || ny >= r || nx < 0 || nx >= c ||
                    a[ny][nx] != word[i]) { ok = false; break; }
            }
            answer += ok;
        }
    cout << answer << '\n';
}
```

## a066. Damaged Subtitle Repair

[Original problem](https://oj.itousouta.me/problems/a066) | You can only look at the up/down/left/right neighbors in the **original image**, so store the result in a separate image; you can't edit and look at the same time. If candidate letters tie, pick the smaller one; if there is no original-letter neighbor, keep the `?`. Time O(RC×26), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    string a[100], result[100];
    for (int i = 0; i < r; ++i) { cin >> a[i]; result[i] = a[i]; }
    int dy[] = {-1, 1, 0, 0}, dx[] = {0, 0, -1, 1};
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
        if (a[y][x] != '?') continue;
        int count[26] = {}, best = 0;
        for (int d = 0; d < 4; ++d) {
            int ny = y + dy[d], nx = x + dx[d];
            if (ny >= 0 && ny < r && nx >= 0 && nx < c && a[ny][nx] != '?')
                ++count[a[ny][nx] - 'A'];
        }
        for (int i = 1; i < 26; ++i)
            if (count[i] > count[best]) best = i;
        if (count[best]) result[y][x] = char('A' + best);
    }
    for (int i = 0; i < r; ++i) cout << result[i] << '\n';
}
```

## a067. Editor Selection Box

[Original problem](https://oj.itousouta.me/problems/a067) | Precompute a 2D prefix sum for each letter; answer rectangle queries (boundaries included) by adding and subtracting the four corners. Time O(26RC+Q), space O(26RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int p[26][301][301];
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    string a[300];
    for (int i = 0; i < r; ++i) cin >> a[i];
    for (int letter = 0; letter < 26; ++letter)
        for (int y = 1; y <= r; ++y) for (int x = 1; x <= c; ++x)
            p[letter][y][x] = p[letter][y - 1][x] + p[letter][y][x - 1]
                - p[letter][y - 1][x - 1] + (a[y - 1][x - 1] == char('A' + letter));
    int q; cin >> q;
    for (int i = 0; i < q; ++i) {
        int y1, x1, y2, x2; char ch; cin >> y1 >> x1 >> y2 >> x2 >> ch;
        int letter = ch - 'A';
        cout << p[letter][y2][x2] - p[letter][y1 - 1][x2]
             - p[letter][y2][x1 - 1] + p[letter][y1 - 1][x1 - 1] << '\n';
    }
}
```

## a068. Broadcast Message Maze

[Original problem](https://oj.itousouta.me/problems/a068) | First adjust the facing direction according to the current cell, then use "position + adjusted facing" to detect loops; a repeated state **collects no letter**. Time O(4RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    string a[30];
    for (int i = 0; i < r; ++i) cin >> a[i];
    int y, x; char heading; cin >> y >> x >> heading; --y; --x;
    string dirs = "NESW", message;
    int dir = dirs.find(heading), dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    bool seen[30][30][4] = {};
    while (y >= 0 && y < r && x >= 0 && x < c && a[y][x] != '#') {
        char ch = a[y][x];
        if (ch == 'U') dir = 0;
        if (ch == 'R') dir = 1;
        if (ch == 'D') dir = 2;
        if (ch == 'L') dir = 3;
        if (seen[y][x][dir]) break;
        seen[y][x][dir] = true;
        if (ch != 'U' && ch != 'R' && ch != 'D' && ch != 'L') message += ch;
        y += dy[dir]; x += dx[dir];
    }
    cout << (message.empty() ? "-" : message) << '\n';
}
```

## a069. Synchronized Text Proofreading

[Original problem](https://oj.itousouta.me/problems/a069) | Enumerate all offsets where the two grids **overlap in at least one cell**. Check in ascending order of `dy`, then `dx`, and update only when the score becomes strictly higher, which takes care of the tie rule. Time O((R₁+R₂)(C₁+C₂)R₂C₂), space O(R₁C₁+R₂C₂).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int h1, w1, h2, w2; cin >> h1 >> w1;
    string a[12];
    for (int i = 0; i < h1; ++i) cin >> a[i];
    cin >> h2 >> w2;
    string b[12];
    for (int i = 0; i < h2; ++i) cin >> b[i];
    int best = -1, by = 0, bx = 0;
    for (int dy = 1 - h2; dy < h1; ++dy) for (int dx = 1 - w2; dx < w1; ++dx) {
        int count = 0;
        for (int y = 0; y < h2; ++y) for (int x = 0; x < w2; ++x) {
            int ay = dy + y, ax = dx + x;
            if (ay >= 0 && ay < h1 && ax >= 0 && ax < w1 &&
                b[y][x] != '.' && a[ay][ax] == b[y][x]) ++count;
        }
        if (count > best) { best = count; by = dy; bx = dx; }
    }
    cout << best << ' ' << by << ' ' << bx << '\n';
}
```

## a070. Four-Direction Watermark

[Original problem](https://oj.itousouta.me/problems/a070) | Generate the four clockwise rotations of 0°, 90°, 180°, and 270°; for the same top-left corner, add one if **any** orientation fits entirely and matches, without counting duplicates per orientation. Time O(4RC×HW), space O(RC+HW).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c; cin >> r >> c;
    string poster[60];
    for (int i = 0; i < r; ++i) cin >> poster[i];
    int h[4], w[4]; cin >> h[0] >> w[0];
    string stamp[4][10];
    for (int i = 0; i < h[0]; ++i) cin >> stamp[0][i];
    for (int turn = 1; turn < 4; ++turn) {
        h[turn] = w[turn - 1];
        w[turn] = h[turn - 1];
        for (int y = 0; y < h[turn]; ++y)
            stamp[turn][y] = string(w[turn], '?');
        for (int y = 0; y < h[turn - 1]; ++y)
            for (int x = 0; x < w[turn - 1]; ++x)
                stamp[turn][x][h[turn - 1] - 1 - y] = stamp[turn - 1][y][x];
    }
    int answer = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
        for (int turn = 0; turn < 4; ++turn) {
            if (y + h[turn] > r || x + w[turn] > c) continue;
            bool ok = true;
            for (int i = 0; i < h[turn] && ok; ++i)
                for (int j = 0; j < w[turn]; ++j)
                if (stamp[turn][i][j] != '?' &&
                    stamp[turn][i][j] != poster[y + i][x + j]) {
                    ok = false; break;
                }
            if (ok) { ++answer; break; }
        }
    }
    cout << answer << '\n';
}
```

## a071. Origami Cipher

[Original problem](https://oj.itousouta.me/problems/a071) | Each time, store only the current **front side**. The folded-over half becomes the upper layer and is laid out mirrored; the lower layer is shown only where the upper layer is `.`. Repeatedly shrink the paper according to the order of the instructions. Time O(QRC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c, q; cin >> r >> c;
    string a[32];
    for (int i = 0; i < r; ++i) cin >> a[i];
    cin >> q;
    for (int operation = 0; operation < q; ++operation) {
        char dir; cin >> dir;
        string next[32];
        if (dir == 'D' || dir == 'U') {
            for (int y = 0; y < r / 2; ++y) {
                for (int x = 0; x < c; ++x) {
                    char base = dir == 'D' ? a[r / 2 + y][x] : a[y][x];
                    char top = dir == 'D' ? a[r / 2 - 1 - y][x] : a[r - 1 - y][x];
                    next[y] += top == '.' ? base : top;
                }
            }
            r /= 2;
        } else {
            for (int y = 0; y < r; ++y) {
                for (int x = 0; x < c / 2; ++x) {
                    char base = dir == 'R' ? a[y][c / 2 + x] : a[y][x];
                    char top = dir == 'R' ? a[y][c / 2 - 1 - x] : a[y][c - 1 - x];
                    next[y] += top == '.' ? base : top;
                }
            }
            c /= 2;
        }
        for (int i = 0; i < r; ++i) a[i] = next[i];
    }
    cout << r << ' ' << c << '\n';
    for (int i = 0; i < r; ++i) cout << a[i] << '\n';
}
```

## a072. Multi-Zone Print Scoring

[Original problem](https://oj.itousouta.me/problems/a072) | Use a 2D difference array for rectangle updates, adding and subtracting v at the four corners; finally do a 2D prefix sum to restore all the scores, and compare every cell, including those never updated. Time O(Q+RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
long long diff[402][402];
int main() {
    int r, c, q; cin >> r >> c >> q;
    while (q--) {
        int y1, x1, y2, x2; long long v;
        cin >> y1 >> x1 >> y2 >> x2 >> v;
        diff[y1][x1] += v; diff[y2 + 1][x1] -= v;
        diff[y1][x2 + 1] -= v; diff[y2 + 1][x2 + 1] += v;
    }
    long long best = LLONG_MIN, count = 0;
    for (int y = 1; y <= r; ++y) for (int x = 1; x <= c; ++x) {
        diff[y][x] += diff[y - 1][x] + diff[y][x - 1] - diff[y - 1][x - 1];
        if (diff[y][x] > best) { best = diff[y][x]; count = 1; }
        else if (diff[y][x] == best) ++count;
    }
    cout << best << ' ' << count << '\n';
}
```

## a073. Largest Letter Block

[Original problem](https://oj.itousouta.me/problems/a073) | `dp[y][x]` is the largest side length of a solid square of the same letter with this cell as its bottom-right corner; only when the left, top, and top-left cells all have the same letter can you take the minimum of the three plus one. Ties are broken by comparing "letter, top-left row, top-left column". Time O(RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int dp[301][301];
int main() {
    int r, c; cin >> r >> c;
    string a[300];
    for (int i = 0; i < r; ++i) cin >> a[i];
    int best = 0, by = 0, bx = 0; char letter = '-';
    for (int y = 1; y <= r; ++y) for (int x = 1; x <= c; ++x) {
        char ch = a[y - 1][x - 1];
        if (ch == '.') continue;
        int size = 1;
        if (y > 1 && x > 1 && a[y - 2][x - 1] == ch &&
            a[y - 1][x - 2] == ch && a[y - 2][x - 2] == ch)
            size += min(dp[y - 1][x], min(dp[y][x - 1], dp[y - 1][x - 1]));
        dp[y][x] = size;
        int top = y - size + 1, left = x - size + 1;
        if (size > best || (size == best &&
            (ch < letter || (ch == letter &&
            (top < by || (top == by && left < bx)))))) {
            best = size; letter = ch; by = top; bx = left;
        }
    }
    cout << best << ' ' << letter << ' ' << by << ' ' << bx << '\n';
}
```

## a074. Shortest Spelling Path

[Original problem](https://oj.itousouta.me/problems/a074) | The BFS state is "coordinates, how many characters have been typed". The start can freely choose any cell whose letter matches the first character; when stepping onto a new cell, the index advances by one only if it equals the **next** target character, and other cells can just be passed through. Time and space O(RC×|s|).

```cpp
#include <bits/stdc++.h>
using namespace std;
int dist[30][20][20], que[12000];
int main() {
    int r, c; cin >> r >> c;
    string a[20];
    for (int i = 0; i < r; ++i) cin >> a[i];
    string word; cin >> word;
    for (int i = 0; i < (int)word.size(); ++i)
        for (int y = 0; y < r; ++y)
            for (int x = 0; x < c; ++x) dist[i][y][x] = -1;
    int head = 0, tail = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x)
        if (a[y][x] == word[0]) {
            dist[0][y][x] = 0;
            que[tail++] = y * c + x;
        }
    int dy[] = {-1, 1, 0, 0}, dx[] = {0, 0, -1, 1};
    while (head < tail) {
        int state = que[head++];
        int index = state / (r * c);
        int y = (state / c) % r, x = state % c;
        if (index + 1 == (int)word.size()) {
            cout << dist[index][y][x] << '\n'; return 0;
        }
        for (int d = 0; d < 4; ++d) {
            int ny = y + dy[d], nx = x + dx[d];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c || a[ny][nx] == '#') continue;
            int next = index + (a[ny][nx] == word[index + 1]);
            if (dist[next][ny][nx] != -1) continue;
            dist[next][ny][nx] = dist[index][y][x] + 1;
            que[tail++] = next * r * c + ny * c + nx;
        }
    }
    cout << -1 << '\n';
}
```

## a075. Rainstorm and Drains

[Original problem](https://oj.itousouta.me/problems/a075) | A drain only intercepts **new rain** and doesn't reduce the initial standing water; each time a cell is rained on, only 1 unit of capacity is deducted, regardless of the rainfall d. Visit every cell in each rain rectangle in order, and tally the whole map at the end. Time O(MRC+K), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int water[100][100], drain[100][100];
int main() {
    int r, c, k, m; cin >> r >> c;
    for (int y = 0; y < r; ++y)
        for (int x = 0; x < c; ++x) cin >> water[y][x];
    cin >> k;
    for (int i = 0; i < k; ++i) {
        int y, x, capacity; cin >> y >> x >> capacity;
        drain[y][x] = capacity;
    }
    cin >> m;
    for (int i = 0; i < m; ++i) {
        int y1, x1, y2, x2, d; cin >> y1 >> x1 >> y2 >> x2 >> d;
        for (int y = y1; y <= y2; ++y)
            for (int x = x1; x <= x2; ++x) {
                if (drain[y][x] > 0) --drain[y][x];
                else water[y][x] += d;
            }
    }
    int lo = INT_MAX, hi = INT_MIN, left = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
        if (water[y][x] < lo) lo = water[y][x];
        if (water[y][x] > hi) hi = water[y][x];
        left += drain[y][x];
    }
    cout << hi << ' ' << lo << ' ' << left << '\n';
}
```

## a076. Drone Patrol

[Original problem](https://oj.itousouta.me/problems/a076) | Handle turning with a cyclic index over N, E, S, W; `F k` moves one cell at a time, and if the way ahead is blocked, only that **single F** ends. The starting cell also counts as visited. Time O(RC+Q×max k), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
bool visited[100][100];
int main() {
    int r, c; cin >> r >> c;
    string grid[100];
    for (int i = 0; i < r; ++i) cin >> grid[i];
    int y, x, q; char heading; cin >> y >> x >> heading >> q;
    string directions = "NESW";
    int dir = 0;
    for (int i = 0; i < 4; ++i)
        if (directions[i] == heading) dir = i;
    int dy[] = {-1, 0, 1, 0}, dx[] = {0, 1, 0, -1};
    visited[y][x] = true;
    int count = 1;
    for (int i = 0; i < q; ++i) {
        char op; cin >> op;
        if (op == 'L') dir = (dir + 3) % 4;
        else if (op == 'R') dir = (dir + 1) % 4;
        else {
            int k; cin >> k;
            for (int step = 0; step < k; ++step) {
                int ny = y + dy[dir], nx = x + dx[dir];
                if (ny < 0 || ny >= r || nx < 0 || nx >= c || grid[ny][nx] == '#') break;
                y = ny; x = nx;
                if (!visited[y][x]) { visited[y][x] = true; ++count; }
            }
        }
    }
    cout << y << ' ' << x << ' ' << directions[dir] << ' ' << count << '\n';
}
```

## a077. Wildfire Spread

[Original problem](https://oj.itousouta.me/problems/a077) | Each round, find the burning `*` cells in the **old map**, turn them into `x`, and ignite the adjacent `.` cells of the old map in the new map. Fire newly started this round doesn't spread again. Time O(TRC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int r, c, t; cin >> r >> c >> t;
    string grid[100];
    for (int i = 0; i < r; ++i) cin >> grid[i];
    int dy[] = {-1, 1, 0, 0}, dx[] = {0, 0, -1, 1};
    for (int turn = 0; turn < t; ++turn) {
        string next[100];
        for (int i = 0; i < r; ++i) next[i] = grid[i];
        for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
            if (grid[y][x] != '*') continue;
            next[y][x] = 'x';
            for (int d = 0; d < 4; ++d) {
                int ny = y + dy[d], nx = x + dx[d];
                if (ny >= 0 && ny < r && nx >= 0 && nx < c && grid[ny][nx] == '.')
                    next[ny][nx] = '*';
            }
        }
        for (int i = 0; i < r; ++i) grid[i] = next[i];
    }
    int burned = 0, burning = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
        if (grid[y][x] == 'x') ++burned;
        if (grid[y][x] == '*') ++burning;
    }
    cout << burned << ' ' << burning << '\n';
}
```

## a078. Misaligned Photos

[Original problem](https://oj.itousouta.me/problems/a078) | Enumerate the nine shifts, mapping A's `(y,x)` to B's `(y+dr,x+dc)`, and count only cells that overlap and have equal pixels; ties are broken by comparing "moving distance, dr, dc". Time O(9RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int a[200][200], b[200][200];
int main() {
    int r, c; cin >> r >> c;
    for (int y = 0; y < r; ++y)
        for (int x = 0; x < c; ++x) cin >> a[y][x];
    for (int y = 0; y < r; ++y)
        for (int x = 0; x < c; ++x) cin >> b[y][x];
    int best = -1, by = 0, bx = 0;
    for (int dy = -1; dy <= 1; ++dy) for (int dx = -1; dx <= 1; ++dx) {
        int count = 0;
        for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
            int ny = y + dy, nx = x + dx;
            if (ny >= 0 && ny < r && nx >= 0 && nx < c && a[y][x] == b[ny][nx])
                ++count;
        }
        bool better = count > best;
        if (count == best) {
            int distance = abs(dy) + abs(dx), oldDistance = abs(by) + abs(bx);
            better = distance < oldDistance ||
                     (distance == oldDistance && (dy < by || (dy == by && dx < bx)));
        }
        if (better) { best = count; by = dy; bx = dx; }
    }
    cout << best << ' ' << by << ' ' << bx << '\n';
}
```

## a079. Partial Photo Repair

[Original problem](https://oj.itousouta.me/problems/a079) | After each rectangle repair, **immediately** clamp the pixels to 0–255; you can't merge the changes first and clamp afterward. Compare with B only after all repairs are done. Time O(QRC+RC), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int photo[100][100];
int main() {
    int r, c, q; cin >> r >> c >> q;
    for (int y = 0; y < r; ++y)
        for (int x = 0; x < c; ++x) cin >> photo[y][x];
    for (int i = 0; i < q; ++i) {
        int y1, x1, y2, x2, d; cin >> y1 >> x1 >> y2 >> x2 >> d;
        for (int y = y1; y <= y2; ++y) for (int x = x1; x <= x2; ++x) {
            photo[y][x] += d;
            if (photo[y][x] < 0) photo[y][x] = 0;
            if (photo[y][x] > 255) photo[y][x] = 255;
        }
    }
    int equal = 0, difference = 0;
    for (int y = 0; y < r; ++y) for (int x = 0; x < c; ++x) {
        int value; cin >> value;
        if (photo[y][x] == value) ++equal;
        difference += abs(photo[y][x] - value);
    }
    cout << equal << ' ' << difference << '\n';
}
```

## a080. Satellite Image After Scrolling

[Original problem](https://oj.itousouta.me/problems/a080) | Enumerate all N scroll amounts for each of R and C, and compare each directly against B; iterate over R first and then C, with k from small to large, and update only when the score **strictly increases**, which preserves the tie-breaking priority. Time O(N³), space O(N²).

```cpp
#include <bits/stdc++.h>
using namespace std;
int a[120][120], b[120][120];
int main() {
    int n; cin >> n;
    for (int y = 0; y < n; ++y)
        for (int x = 0; x < n; ++x) cin >> a[y][x];
    for (int y = 0; y < n; ++y)
        for (int x = 0; x < n; ++x) cin >> b[y][x];
    int best = -1, shift = 0; char way = 'R';
    for (int type = 0; type < 2; ++type) for (int k = 0; k < n; ++k) {
        int score = 0;
        for (int y = 0; y < n; ++y) for (int x = 0; x < n; ++x) {
            int ny = type == 0 ? (y + k) % n : y;
            int nx = type == 1 ? (x + k) % n : x;
            if (a[y][x] == b[ny][nx]) ++score;
        }
        if (score > best) { best = score; way = type == 0 ? 'R' : 'C'; shift = k; }
    }
    cout << best << ' ' << way << ' ' << shift << '\n';
}
```

## a081. Circular Light Strip Scoring

[Original problem](https://oj.itousouta.me/problems/a081) | Maintain each strip's accumulated rightward shift (reduce negatives modulo back into 0 to n-1); for every round and every position, count the occurrences of the 26 letters and sum the maximum values. Time O(kmn+26kn), space O(mn).

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int m, n, k; cin >> m >> n >> k;
    string bands[30];
    int shift[30] = {};
    for (int i = 0; i < m; ++i) cin >> bands[i];
    long long total = 0;
    for (int turn = 0; turn < k; ++turn) {
        for (int i = 0; i < m; ++i) {
            int d; cin >> d;
            shift[i] = ((shift[i] + d) % n + n) % n;
        }
        for (int pos = 0; pos < n; ++pos) {
            int count[26] = {}, best = 0;
            for (int i = 0; i < m; ++i) {
                int letter = bands[i][(pos - shift[i] + n) % n] - 'a';
                ++count[letter];
                if (count[letter] > best) best = count[letter];
            }
            total += best;
        }
    }
    cout << total << '\n';
}
```

## a082. Comet Impact

[Original problem](https://oj.itousouta.me/problems/a082) | A single cell may contain several awake dinosaurs, so use an integer count rather than a boolean. Each time, first scan the affected area: if an awake dinosaur is found, stun all awake dinosaurs in the range and **lower no heights**; otherwise lower the height of the whole range by d. Time O(M×min(R,S)×min(C,S)+K), space O(RC).

```cpp
#include <bits/stdc++.h>
using namespace std;
int ground[100][100], awake[100][100];
int main() {
    int r, c, height, k, m; cin >> r >> c >> height;
    for (int y = 0; y < r; ++y)
        for (int x = 0; x < c; ++x) ground[y][x] = height;
    cin >> k;
    for (int i = 0; i < k; ++i) {
        int y, x; cin >> y >> x; ++awake[y][x];
    }
    cin >> m;
    for (int operation = 0; operation < m; ++operation) {
        int y, x, side, depth; cin >> y >> x >> side >> depth;
        int t = side / 2;
        int y1 = max(0, y - t), y2 = min(r - 1, y + t);
        int x1 = max(0, x - t), x2 = min(c - 1, x + t);
        bool hasAwake = false;
        for (int i = y1; i <= y2; ++i)
            for (int j = x1; j <= x2; ++j)
                if (awake[i][j] > 0) hasAwake = true;
        for (int i = y1; i <= y2; ++i) for (int j = x1; j <= x2; ++j) {
            if (hasAwake) awake[i][j] = 0;
            else ground[i][j] -= depth;
        }
    }
    int hi = INT_MIN, lo = INT_MAX, left = 0;
    for (int i = 0; i < r; ++i) for (int j = 0; j < c; ++j) {
        if (ground[i][j] > hi) hi = ground[i][j];
        if (ground[i][j] < lo) lo = ground[i][j];
        left += awake[i][j];
    }
    cout << hi << ' ' << lo << ' ' << left << '\n';
}
```

## a083. 1. Minesweeper (Reverse Version)

[Original problem](https://oj.itousouta.me/problems/a083) | Undo the transformation cell by cell: subtract 1 first for cells in the first or last row; when searching for the center, divide by 2. The two n×m integer matrices correspond by identical positions. Time O(nm), space O(nm).

```cpp
#include <iostream>
using namespace std;
int result[1000][1000];
int main() {
    int n, m; cin >> n >> m;
    for (int y = 0; y < n; ++y)
        for (int x = 0; x < m; ++x) cin >> result[y][x];
    for (int y = 0; y < n; ++y) for (int x = 0; x < m; ++x) {
        int center; cin >> center;
        if (y == 0 || y == n - 1) --result[y][x];
        if (center == 1) result[y][x] /= 2;
    }
    for (int y = 0; y < n; ++y) {
        for (int x = 0; x < m; ++x) {
            if (x > 0) cout << ' ';
            cout << result[y][x];
        }
        cout << '\n';
    }
}
```

## a084. 2. Word Guessing Game

[Original problem](https://oj.itousouta.me/problems/a084) | First validate each candidate word against the original letter grid: it must not go out of bounds, and overlapping letters must be identical; only then is it filled in. When displaying, keep the first and last letters of each word and show the interior as `_`, with unfilled cells as `*`. This solution interprets `(x,y)` as a 0-indexed "row, column", and at an intersection keeps the letter as long as it is an endpoint of either word; the original problem doesn't state the coordinate base or the intersection-endpoint rule explicitly, so you may want to compare against the judge's data before submitting. Time O(rc+total word length), space O(rc).

```cpp
#include <bits/stdc++.h>
using namespace std;
char letters[200][200];
bool endpoint[200][200];
int main() {
    int r, c, n; cin >> r >> c >> n;
    for (int y = 0; y < r; ++y)
        for (int x = 0; x < c; ++x) letters[y][x] = '*';
    for (int operation = 0; operation < n; ++operation) {
        int row, col, dir; string word; cin >> row >> col >> dir >> word;
        int dy = dir == 1, dx = dir == 0;
        bool ok = true;
        for (int i = 0; i < (int)word.size(); ++i) {
            int y = row + i * dy, x = col + i * dx;
            if (y < 0 || y >= r || x < 0 || x >= c) { ok = false; break; }
            if (letters[y][x] != '*' && letters[y][x] != word[i]) {
                ok = false; break;
            }
        }
        if (!ok) continue;
        for (int i = 0; i < (int)word.size(); ++i) {
            int y = row + i * dy, x = col + i * dx;
            letters[y][x] = word[i];
            if (i == 0 || i + 1 == (int)word.size()) endpoint[y][x] = true;
        }
    }
    for (int y = 0; y < r; ++y) {
        for (int x = 0; x < c; ++x) {
            if (letters[y][x] == '*' || endpoint[y][x]) cout << letters[y][x];
            else cout << '_';
        }
        cout << '\n';
    }
}
```

## a085. 3. Sports Competition

[Original problem](https://oj.itousouta.me/problems/a085) | Each contestant's 3k numbers are read in as walking, running, and cycling day by day. Each day, first compute the exercise points, then add or subtract total points according to that day's highest/lowest, and from the second day on give f by comparing with the contestant's own previous day; finally pick the contestant with the highest total. This solution rounds down any part under 10 minutes, applies the bonus/penalty to **all contestants tied** for highest and lowest, and breaks ties in total score by the smallest ID; the original problem doesn't yet specify how ties and the under-10-minute case are handled.

```cpp
#include <bits/stdc++.h>
using namespace std;
int day[1000][1000];
long long total[1000];
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k, a, b, c, d, e, f;
    cin >> n >> k >> a >> b >> c >> d >> e >> f;
    for (int i = 0; i < n; ++i) for (int j = 0; j < k; ++j) {
        int walk, run, bike; cin >> walk >> run >> bike;
        day[i][j] = walk / 10 * a + run / 10 * b + bike / 10 * c;
    }
    for (int j = 0; j < k; ++j) {
        int hi = INT_MIN, lo = INT_MAX;
        for (int i = 0; i < n; ++i) {
            if (day[i][j] > hi) hi = day[i][j];
            if (day[i][j] < lo) lo = day[i][j];
        }
        for (int i = 0; i < n; ++i) {
            total[i] += day[i][j];
            if (day[i][j] == hi) total[i] += d;
            if (day[i][j] == lo) total[i] -= e;
            if (j > 0 && day[i][j] > day[i][j - 1]) total[i] += f;
        }
    }
    int winner = 0;
    for (int i = 1; i < n; ++i)
        if (total[i] > total[winner]) winner = i;
    cout << winner + 1 << ' ' << total[winner] << '\n';
}
```
