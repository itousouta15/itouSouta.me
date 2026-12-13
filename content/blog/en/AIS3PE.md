---
title: AIS3 pre-exam 2025
categories:
  - Tech Sharing
tags:
  - AIS3
---
# Preface

This was my first CTF.
I played badly and the writeup is badly written too.
~~For the sake of your eyes, please don't keep reading~~

# web
## tomorin db
### Observing the Challenge
First, open the URL given by the challenge, http://chals1.ais3.org:30000/ :
![](/assets/blog/originals/ais3/tomorin.webp)
There are four files:
- cute.jpg
- flag
- is.jpg
- tomorin.jpg

Three of them are images, **but clicking flag redirects to [MyGO!!!!!'s 聿日箋秋](https://www.youtube.com/watch?v=lQuWN0biOBU)** ~~going at it again~~
![](/assets/blog/originals/ais3/MyGO.webp)


### Vulnerability Analysis
Since the flag file really does exist but the /flag path is handled specially, we can try to bypass the /flag path.
### Bypass Idea
After some experiments, I found that if we URL-encode the slash **(%2f)** and then add flag, we don't get redirected.
So I appended ***/%2fflag*** to the root URL.
![](/assets/blog/originals/ais3/成功訪問.webp)

And we get the flag:
```
AIS3{G01ang_H2v3_a_c0O1_way!!!_Us3ing_C0NN3ct_M3Th07_L0l@T0m0r1n_1s_cute_D0_yo7_L0ve_t0MoRIN?} 
```
## Login Screen 1
### Page Analysis
After opening the page we see a login screen:
![](/assets/blog/originals/ais3/登入畫面.webp)
It contains:
- Username input box
- Password input box
- Login button
### Injection Attack
![](/assets/blog/originals/ais3/FLAGG.webp)
And we get the FLAG:
```
AIS3{1.Es55y_SQL_1nJ3ct10n_w1th_2fa_IuABDADGeP0}
```
# misc
## Ramen CTF
This is the one I found the most fun.
### Observing the Challenge
It gives us an image:
![](/assets/blog/originals/ais3/chal.webp)
The only valuable thing in it is that receipt, so I figured the receipt's information might let me look up some data.
![](/assets/blog/originals/ais3/發票.webp)

We can get the following information:
- 平和....
- Starts with MF
- Receipt from 2025/04/13
- Random code 7095
- Seller number 3478592...

Next, scanning it with a QR code scanner tells us:
![](/assets/blog/originals/ais3/QRcode.webp)
- Full receipt number MF16879911
- The dish was shrimp ramen
### Finding the Address
Enter the information above into the [Ministry of Finance Uniform Invoice Platform](https://www.einvoice.nat.gov.tw/portal/btc/audit/btc601w/search)

![](/assets/blog/originals/ais3/完整資訊.webp)
We get the address, and then entering the address into Google Maps,
we can find a shop called **樂山溫泉拉麵** (Leshan Hot Spring Ramen).
![](/assets/blog/originals/ais3/Map.webp)

And we get the Flag:
```
AIS3{樂山溫泉拉麵:蝦拉麵}
```
## AIS3 Tiny Server - Web / Misc
First, open the URL given by the challenge and use the token;
we arrive at http://chals1.ais3.org:20096/index.html
![](/assets/blog/originals/ais3/Tiny-server.webp)
I tried all the common hidden paths, and after many attempts I found that **adding // brings up the file directory**.
![](/assets/blog/originals/ais3/目錄.webp)
There were lots of files inside, and I clicked the one with flag in its name, **readable_flag_jkO47trw1ctKlOIFC7smx7hivqoCPL8Y**.
![](/assets/blog/originals/ais3/FLAG.webp)
And we got the flag:
```
AIS3{tInY_we8_53Rv3R_wi7H_fILe_8R0Ws1nG_AS_@_FeAtURe}
```
## Welcome
### I just typed it in owo
![](/assets/blog/originals/ais3/welcome.webp)
# crypto
## SlowECDSA

After seeing the challenge, I realized this is a classic LCG attack challenge. The security of ECDSA relies entirely on the unpredictability of the random number k; if the server uses an LCG to generate these numbers, it's not hard.

### **Collecting Samples**
Since the server provides a `get_example` function, I first called it twice to get two different signatures. This gives me a pair of signatures that use consecutive LCG random numbers.

### **Mathematical Relationship**
According to what Perplexity said:
The ECDSA signature formula is:
$$ s = k^{-1} \times (h + r \times d) \bmod n $$

If k₁ and k₂ are linearly related: k₂ = (a × k₁ + c) mod n, then we can build an equation in d.

## **Solving**
From the relationship between the two signatures, we can derive:
$$ s₂^{-1} \times (h + r₂ \times d) \equiv a \times s₁^{-1} \times (h + r₁ \times d) + c \pmod{n} $$

Solving this linear equation gives us d.

### **Prediction**
With the private key, we can work backward to the real k₁, and then use the linearity of the LCG to predict k₃.

### **Forging the Signature**
Using the predicted k₃ and the known private key, generate a fully valid signature for the target message "give_me_flag".

### **Attack**

I had an AI write a Python script to carry out this attack:

```python
from pwn import *
from hashlib import sha1
from sage.all import *
import re

# Elliptic curve parameters (secp256k1)
p = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f
a_curve = 0
b_curve = 7
n = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141

# LCG parameters
a = 0x5deece66d
c = 0xb

def get_example_signature(conn):
    """Get an example signature"""
    conn.sendline(b'1')
    response = conn.recvuntil(b'Choice: ').decode()
    
    # Parse the r and s values
    r_match = re.search(r'r=0x([0-9a-f]+)', response)
    s_match = re.search(r's=0x([0-9a-f]+)', response)
    
    if r_match and s_match:
        r = int(r_match.group(1), 16)
        s = int(s_match.group(1), 16)
        print(f"[*] Received example: msg='example_msg', r=0x{r:x}, s=0x{s:x}")
        return {'r': r, 's': s}
    else:
        raise ValueError("Unable to parse signature")

def solve_for_private_key(sig1, sig2, h, n, a, c):
    """Solve for the private key"""
    r1, s1 = sig1['r'], sig1['s']
    r2, s2 = sig2['r'], sig2['s']
    
    # Build a linear congruence to solve for the private key
    # s2^-1 * (h + r2 * d) ≡ a * s1^-1 * (h + r1 * d) + c (mod n)
    
    s1_inv = pow(s1, -1, n)
    s2_inv = pow(s2, -1, n)
    
    # Rearrange the equation
    # s2_inv * h + s2_inv * r2 * d ≡ a * s1_inv * h + a * s1_inv * r1 * d + c (mod n)
    # (s2_inv * r2 - a * s1_inv * r1) * d ≡ a * s1_inv * h - s2_inv * h + c (mod n)
    
    coeff_d = (s2_inv * r2 - a * s1_inv * r1) % n
    rhs = (a * s1_inv * h - s2_inv * h + c) % n
    
    # Solve for d
    coeff_d_inv = pow(coeff_d, -1, n)
    d = (coeff_d_inv * rhs) % n
    
    return d

def predict_next_k(sk, sig1, h, n, a, c):
    """Predict the next random number"""
    r1, s1 = sig1['r'], sig1['s']
    
    # Compute the actual k1
    s1_inv = pow(s1, -1, n)
    k1_actual = (s1_inv * (h + r1 * sk)) % n
    print(f"[*] Calculated k1_actual: 0x{k1_actual:x}")
    
    # Compute k2
    k2_actual = (a * k1_actual + c) % n
    
    # Predict k3
    k3_for_flag = (a * k2_actual + c) % n
    print(f"[*] Predicted k3 for flag signing: 0x{k3_for_flag:x}")
    
    return k3_for_flag

def forge_signature(k, h, sk, G, n):
    """Forge a signature"""
    # Compute r
    point = k * G
    r = point.xy()[0] % n
    
    # Compute s
    k_inv = pow(k, -1, n)
    s = (k_inv * (h + r * sk)) % n
    
    return r, s

def main():
    # Connect to the server
    print("[+] Opening connection to chals1.ais3.org on port 19000: Done")
    conn = remote('chals1.ais3.org', 19000)
    
    # Skip the initial message
    conn.recvuntil(b'Choice: ')
    
    # Get the first example signature
    print("[*] Getting first example signature...")
    example1 = get_example_signature(conn)
    
    # Get the second example signature
    print("[*] Getting second example signature...")
    example2 = get_example_signature(conn)
    
    # Build the elliptic curve
    E = EllipticCurve(GF(p), [a_curve, b_curve])
    G = E(0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798,
          0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8)
    
    # Compute the hash of example_msg
    h_ex = int.from_bytes(sha1(b"example_msg").digest(), 'big')
    print(f"[*] h_ex (for 'example_msg') = 0x{h_ex:x}")
    
    # Solve for the private key
    sk = solve_for_private_key(example1, example2, h_ex, n, a, c)
    print(f"[+] Recovered private key (sk): 0x{sk:x}")
    
    # Predict the next random number
    k3_predicted = predict_next_k(sk, example1, h_ex, n, a, c)
    
    # Compute the hash of give_me_flag
    h_flag = int.from_bytes(sha1(b"give_me_flag").digest(), 'big')
    print(f"[*] h_flag (for 'give_me_flag') = 0x{h_flag:x}")
    
    # Forge the signature
    r_flag, s_flag = forge_signature(k3_predicted, h_flag, sk, G, n)
    print(f"[+] Forged signature for 'give_me_flag': r=0x{r_flag:x}, s=0x{s_flag:x}")
    
    # Submit the forged signature
    print("[*] Sending forged signature to verify...")
    conn.sendline(b'2')
    conn.sendline(hex(r_flag)[2:].encode())
    conn.sendline(hex(s_flag)[2:].encode())
    
    # Receive the response
    print("[*] Server response:")
    response = conn.recvall().decode()
    print(response)
    
    # Close the connection
    conn.close()

if __name__ == "__main__":
    main()
```

After running it, we got the Flag:
![](/assets/blog/originals/ais3/response.webp)
```
AIS3{Aff1n3_nounc3s_c@N_bE_broke_ezily...}
```

## Stream
From the Python program provided by the challenge, we can see a flaw in this encryption scheme:
**When the plaintext is small relative to the key, the result of the XOR is mainly determined by the key.**
So we can use this mathematical relationship to attack in reverse.
![](/assets/blog/originals/ais3/缺陷.webp)
### **Idea**
Now we know the encryption formula is:
```
encrypted_int = flag_int ⊕ (rand_num²)
```
When flag_int is much smaller than rand_num², we have:
```
encrypted_int ≈ rand_num²
```
Then we can work backward to the flag.
### **Attack**
First we compute the approximate random number:
```python
approx_rand_num = math.isqrt(encrypted_int)
```
Then search over offsets:
```python
for offset in range(-search_width, search_width + 1):
    rand_num_candidate = approx_rand_num + offset
```
Next, for each candidate random number, compute its square and try to decrypt:
```python
key_squared = rand_num_candidate ** 2
flag_candidate = encrypted_int ^ key_squared
```
Basic filtering:
```python
# Exclude invalid results
if flag_candidate == 0:
    continue

# Check that the length is reasonable
num_bits = flag_candidate.bit_length()
byte_len = (num_bits + 7) // 8
if not (5 < byte_len < 80):
    continue
```
Convert to a string:
```python
def int_to_bytes(n: int) -> bytes:
    if n == 0:
        return b'\x00'
    byte_length = (n.bit_length() + 7) // 8
    return n.to_bytes(byte_length, 'big')

flag_bytes_candidate = int_to_bytes(flag_candidate)
```
The last step, decoding:
```python
    try:
        potential_flag = flag_bytes_candidate.decode('ascii')
        
        # Check the AIS3 format
        if (potential_flag.startswith('AIS3{') and 
            potential_flag.endswith('}') and 
            potential_flag.isprintable()):
            
            print(f"[Success] Found AIS3 flag, offset: {offset}")
            print(f"Candidate rand_num: {hex(rand_num_candidate)}")
            print(f"Flag bytes: {flag_bytes_candidate}")
            print(f"Decryption result: {potential_flag}")
            found_flag = True
            break
            
    except UnicodeDecodeError
        continue
    except Exception as e:
        print(f"Error while processing offset {offset}: {e}")

if not found_flag:
    print(f"\nNo valid flag found in range [{-search_width}, {search_width}]")
    print("Try increasing search_width or check the encryption assumptions")
```
After running it, we got the flag:
![](/assets/blog/originals/ais3/print.webp)
```
AIS3{no_more_junks...plz}
```
## Hill
The system uses two matrices A and B:

- First block: c₀ = A × m₀

- Subsequent blocks: cᵢ = A × mᵢ + B × mᵢ₋₁
### **Idea**
(The server only allows a single `input()`)
I needed a special input sequence that recovers both matrices A and B at once. I thought of using the standard basis vectors:
```text
payload = [e₀, 0, e₁, 0, e₂, 0, ..., e₇, 0]```

When the server processes this payload:

- c₀ = A × e₀  gives column 0 of A
- c₁ = A × 0 + B × e₀  gives column 0 of B
- c₂ = A × e₁  gives column 1 of A
- and so on...

After recovering A and B, compute the inverse of A, and then decrypt the target FLAG in reverse.
### **Attack**
```python
import numpy as np
from sympy import Matrix
from pwn import *
import re

# Set parameters
HOST = 'chals1.ais3.org'
PORT = 18000
n = 8  # Block size and matrix dimension
p_mod = 251  # Modulus

def parse_block_line(line):
    """Use a regular expression to parse a line containing 8 numbers"""
    if isinstance(line, bytes):
        line = line.decode().strip()
    else:
        line = line.strip()
    
    # Use a regular expression to extract all the numbers
    nums = re.findall(r'\d+', line)
    if len(nums) == 8:
        return np.array([int(x) for x in nums])
    else:
        return None

def inv_mod(matrix, mod):
    """Compute the modular inverse of a matrix"""
    A_matrix = Matrix(matrix)
    A_inv = np.array(A_matrix.inv_mod(mod), dtype=int)
    return A_inv

def solve():
    r = remote(HOST, PORT)
    
    try:
        # 1. First read all the initial output
        print("[*] Reading all initial output...")
        all_lines = []
        
        try:
            while True:
                line = r.recvline(timeout=2)
                if not line:
                    break
                decoded_line = line.decode().strip()
                all_lines.append(decoded_line)
                print(f"[DEBUG] Received: '{decoded_line}'")
                
                # Stop if we see the input prompt
                if any(keyword in decoded_line.lower() for keyword in ['input', 'enter', 'message']):
                    break
        except EOFError:
            print("[DEBUG] EOF reached")
        
        # 2. Parse the target FLAG from all the lines
        print("[*] Parsing target flag from received lines...")
        C_target_flag = []
        flag_started = False
        
        for line in all_lines:
            print(f"[DEBUG] Processing line: '{line}'")
            
            # Check whether the flag section begins
            if "encrypted flag" in line.lower():
                flag_started = True
                continue
            
            # Stop parsing the flag if we hit the input prompt
            if any(keyword in line.lower() for keyword in ['input', 'enter', 'message']):
                break
            
            # If we're in the flag section, try to parse numbers
            if flag_started and line.strip():
                block = parse_block_line(line)
                if block is not None:
                    C_target_flag.append(block)
                    print(f"[DEBUG] Parsed flag block {len(C_target_flag)}: {list(block)}")
        
        print(f"[*] Target flag has {len(C_target_flag)} blocks")
        
        if len(C_target_flag) == 0:
            print("[ERROR] Failed to parse target flag")
            return
        
        # 3. Construct the payload M_payload
        print("[*] Constructing payload...")
        M_payload_blocks = []
        for i in range(n):
            e_i = np.zeros(n, dtype=int)
            e_i[i] = 1
            M_payload_blocks.append(e_i)  # p_{2i} = e_i
            M_payload_blocks.append(np.zeros(n, dtype=int))  # p_{2i+1} = 0
        
        payload_bytes_list = []
        for block in M_payload_blocks:
            payload_bytes_list.extend(list(block))
        final_payload = bytes(payload_bytes_list)
        
        print(f"[DEBUG] Payload length: {len(final_payload)} bytes")
        
        # 4. Send the payload
        print("[*] Sending payload...")
        r.sendline(final_payload)
        
        # 5. Receive the 2n ciphertext blocks (C_response)
        print("[*] Receiving response blocks...")
        C_response = []
        
        try:
            while len(C_response) < 2 * n:
                line = r.recvline(timeout=3)
                if not line:
                    break
                
                decoded_line = line.decode().strip()
                print(f"[DEBUG] Response line: '{decoded_line}'")
                
                if not decoded_line:
                    continue
                
                block = parse_block_line(decoded_line)
                if block is not None:
                    C_response.append(block)
                    print(f"[DEBUG] Received response block {len(C_response)}: {list(block)}")
                    
        except EOFError:
            print("[DEBUG] EOF while receiving response")
        
        if len(C_response) < 2 * n:
            print(f"[ERROR] Expected {2*n} response blocks, got {len(C_response)}")
            return
        
        # 6. Extract A and B from C_response
        print("[*] Recovering matrices A and B...")
        A_recovered_cols = []
        B_recovered_cols = []
        
        for i in range(n):
            A_recovered_cols.append(C_response[2*i])
            B_recovered_cols.append(C_response[2*i+1])
        
        A_recovered = np.array(A_recovered_cols).T % p_mod
        B_recovered = np.array(B_recovered_cols).T % p_mod
        
        print("[*] Recovered matrix A:")
        print(A_recovered)
        
        # 7. Compute the modular inverse of A
        print("[*] Calculating inverse of A...")
        A_inv = inv_mod(A_recovered, p_mod)
        print("[+] Calculated A_inv successfully")
        
        # 8. Decrypt C_target_flag
        print(f"[*] Decrypting {len(C_target_flag)} target flag blocks...")
        decrypted_blocks_list = []
        
        # Decrypt the first block
        block_0 = (A_inv @ C_target_flag[0]) % p_mod
        decrypted_blocks_list.append(block_0)
        print(f"[DEBUG] Decrypted target flag block 0: {list(block_0)}")
        
        # Loop to decrypt the remaining blocks
        for i in range(1, len(C_target_flag)):
            temp = (C_target_flag[i] - B_recovered @ decrypted_blocks_list[i-1] + p_mod) % p_mod
            block_i = (A_inv @ temp) % p_mod
            decrypted_blocks_list.append(block_i)
            print(f"[DEBUG] Decrypted target flag block {i}: {list(block_i)}")
        
        # 9. Assemble the FLAG string
        flag_bytes = b"".join(bytes(list(block_array)) for block_array in decrypted_blocks_list)
        flag_str = flag_bytes.decode('utf-8', errors='ignore').rstrip('\x00')
        
        print(f"[+] Decrypting all target flag blocks.")
        print(f"[+] FLAG: {flag_str}")
        
    except Exception as e:
        print(f"[ERROR] Attack failed: {e}")
        import traceback
        traceback.print_exc()
    finally:
        r.close()

# Program entry point
if __name__ == "__main__":
    solve()
```
After running it, we get:
![](/assets/blog/originals/ais3/FLAGGG.webp)
FLAG:
```text
AIS3{b451c_h1ll_c1ph3r_15_2_3z_f0r_u5}```
## Happy Happy Factoring 
This is a classic attack combining multiple algorithms:
- wi: Williams' p+1 algorithm
- po: Pollard's p-1 algorithm
- fp, fq: Fermat factorization

First use Pollard's p-1 to find po, remove po², then use Williams' p+1 to find wi, and finally factor the remaining part with Fermat's method.

After obtaining all the factors, compute Euler's totient function and decrypt.
```python
import gmpy2
from collections import Counter

def read_input(filename="output.txt"):
    with open(filename, "r") as f:
        lines = f.read().strip().splitlines()
        n = int(lines[0].split(" = ")[1])
        e = int(lines[1].split(" = ")[1])
        c = int(lines[2].split(" = ")[1])
        return n, e, c

def generate_prime_list():
    return [p for p in range(3, 5000) if gmpy2.is_prime(p)]

def pollard_p_minus_1(n, prime_list):
    a = gmpy2.mpz(2)
    for _ in range(86):
        a = gmpy2.powmod(a, 2, n)
    for p in prime_list:
        for _ in range(85):
            a = gmpy2.powmod(a, p, n)
    return gmpy2.gcd(a - 1, n)

def extract_factor(gcd_val, n, expected_power=1):
    if gcd_val in [1, n]: return None
    if gmpy2.is_prime(gcd_val): return int(gcd_val)
    temp = gcd_val
    factors = []
    for p in [2] + generate_prime_list():
        while temp % p == 0:
            factors.append(p)
            temp //= p
        if temp == 1:
            break
    if temp > 1 and gmpy2.is_prime(temp): factors.append(int(temp))
    counts = Counter(factors)
    for f, count in counts.items():
        if count >= expected_power and gmpy2.is_prime(f):
            return f
    return None

def lucas_V(k, P, N):
    if k == 0: return 2
    if k == 1: return P
    V0, V1 = 2, P
    for bit in bin(k)[3:]:
        if bit == "0":
            V1 = (V0 * V1 - P) % N
            V0 = (V0 * V0 - 2) % N
        else:
            V0 = (V0 * V1 - P) % N
            V1 = (V1 * V1 - 2) % N
    return V1

def williams_p_plus_1(n, prime_list, P=3):
    V = P
    for _ in range(86):
        V = lucas_V(2, V, n)
    for p in prime_list:
        for _ in range(85):
            V = lucas_V(p, V, n)
    return gmpy2.gcd(V - 2, n)

def fermat(n, max_iter=200_000_000):
    a = gmpy2.isqrt(n) + 1
    for i in range(max_iter):
        b2 = a * a - n
        b = gmpy2.isqrt(b2)
        if b * b == b2:
            return int(a + b), int(a - b)
        if i % 1_000_000 == 0 and i > 0:
            print(f"    [Fermat] Tried {i:,} times...")
        a += 1
    return None, None

def rsa_decrypt(n, e, c, po, wi, fp, fq):
    phi = po * (po - 1) * (wi - 1) * (fp - 1) * (fq - 1)
    d = gmpy2.invert(e, phi)
    m = gmpy2.powmod(c, d, n)
    flag = int(m).to_bytes((m.bit_length() + 7) // 8, 'big').decode()
    return phi, d, m, flag

def main():
    print("[*] Reading RSA public parameters")
    n, e, c = read_input()
    primes = generate_prime_list()

    print("[*] Step 1: Pollard p-1")
    g = pollard_p_minus_1(n, primes)
    po = extract_factor(g, n, expected_power=2)
    if not po: raise Exception("po not found")
    n1 = n // (po * po)

    print("[*] Step 2: Williams p+1 or fallback")
    wi = None
    for base in [3, 5, 7, 11, 13, 17, 19, 23]:
        g = williams_p_plus_1(n1, primes, base)
        candidate = extract_factor(g, n1)
        if candidate and gmpy2.is_prime(candidate):
            wi = candidate
            break
    if not wi:
        print("[!] Williams p+1 failed, falling back to Fermat")
        f1, f2 = fermat(n1)
        if f1 and gmpy2.is_prime(f1):
            wi, n2 = f1, f2
        elif f2 and gmpy2.is_prime(f2):
            wi, n2 = f2, f1
        else:
            raise Exception("wi not found")
    else:
        n2 = n1 // wi

    print("[*] Step 3: Fermat factorization of fp, fq")
    fp, fq = fermat(n2)
    if fp < fq:
        fp, fq = fq, fp

    print("[*] Step 4: RSA decryption")
    phi, d, m, flag = rsa_decrypt(n, e, c, po, wi, fp, fq)

    print("\n🎉 Decryption successful! Here are the details:")
    print("\nFactors found:")
    print(f"po = {po}")
    print(f"wi = {wi}")
    print(f"fp = {fp}")
    print(f"fq = {fq}\n")
    print(f"phi_n = {phi}\n")
    print(f"d = {d}")
    print(f"m = {m}")
    print(f"\n🚩 Flag: {flag}")

if __name__ == "__main__":
    main()

```
![](/assets/blog/originals/ais3/結果.webp)
And we got the FLAG:
`AIS3{H@ppY_#ap9y_CRypT0_F4(7or1n&~~~}`

# Conclusion

Glad your eyes haven't gone blind from reading this far.
But there's nothing below, so see you next time(?)
