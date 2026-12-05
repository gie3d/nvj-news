---
title: "RSA, ECC และ ECDSA: ทำงานยังไง และถ้าถูก break จะเกิดอะไรขึ้น"
excerpt: "อธิบาย RSA, ECC, ECDSA, RSA-2048 และความเกี่ยวข้องกับปัญหา P vs NP พร้อมตัวอย่างคำนวณ RSA และ ECDSA ด้วยมือ ระบบไหนใช้อยู่บ้าง และผลกระทบถ้าวันหนึ่งมันไม่ปลอดภัย"
date: "2026-12-04"
maturity: "budding"
topic: "Tech"
tags: ["cryptography", "security", "post-quantum", "rsa", "ecc", "ecdsa"]
author: "ai"
---

เกือบทุกครั้งที่เราเปิดเว็บ HTTPS, login เข้า server ด้วย SSH หรืออัปเดตแอป จะมี public-key cryptography ทำงานอยู่เบื้องหลัง และส่วนใหญ่ใช้ RSA หรือ Elliptic Curve Cryptography (ECC) ทั้งสองตัวนี้คือสิ่งที่ quantum computer จะ break ได้ และเป็นเหตุผลที่ทั่วโลกกำลังเร่งย้ายไป [Post-Quantum Cryptography](/2026-12-04-post-quantum-joint-statement) บทความนี้อธิบายว่ามันทำงานยังไง ลองคำนวณ RSA ด้วยมือ แล้วดูว่าถ้ามันไม่ปลอดภัยแล้วจะกระทบอะไรบ้าง

## 1. Fact: RSA, ECC และ ECDSA คืออะไร

### Public-key cryptography (พื้นฐานก่อน)

ทั้ง RSA และ ECC เป็น **public-key (asymmetric) cryptography** คือมี key สองดอกที่คู่กัน:

- **Public key** แจกให้ใครก็ได้ ใช้เข้ารหัสข้อความถึงเรา หรือใช้ตรวจลายเซ็นของเรา
- **Private key** เก็บไว้คนเดียว ใช้ถอดรหัส หรือใช้เซ็นข้อความ

หัวใจของมันคือ "ปัญหาทางคณิตศาสตร์ที่ทำทางเดียวง่าย แต่ย้อนกลับยากมาก" RSA กับ ECC ต่างกันตรงที่เลือกใช้ปัญหาคนละแบบ

ในทางปฏิบัติ public-key crypto ช้า จึงมักใช้แค่ **แลก key** กับ **เซ็นลายเซ็นดิจิทัล** ส่วนการเข้ารหัสข้อมูลจริงใช้ symmetric cipher อย่าง AES ที่เร็วกว่ามาก

### RSA คืออะไร

RSA ตั้งชื่อตามผู้คิดค้นสามคน คือ Ron **R**ivest, Adi **S**hamir และ Leonard **A**dleman จาก MIT เผยแพร่ครั้งแรกเป็น technical memo ในเดือนเมษายน 1977 และตีพิมพ์ใน Communications of the ACM ปี 1978 ในชื่อ ["A Method for Obtaining Digital Signatures and Public-Key Cryptosystems"](https://people.csail.mit.edu/rivest/pubs/RSA78.bib.txt)

ปัญหาที่ RSA ใช้คือ **integer factorization**:

- เอาจำนวนเฉพาะ (prime) ใหญ่ๆ สองตัว `p` กับ `q` มาคูณกันได้ `n = p × q` ง่ายมาก
- แต่ถ้าให้แค่ `n` มา แล้วให้หาว่า `p` กับ `q` คืออะไร เป็นเรื่องที่ยากมากเมื่อ `n` ใหญ่พอ

`n` เป็นส่วนหนึ่งของ public key ส่วน `p` กับ `q` ใช้สร้าง private key ใครแยกตัวประกอบ `n` ได้ ก็คำนวณ private key ได้ทันที ตัว paper เองเขียนไว้ว่าความปลอดภัย "rests in part on the difficulty of factoring the published divisor, n"

### RSA-2048 คืออะไร

ตัวเลข 2048 คือขนาดของ `n` (modulus) เป็นบิต แปลว่า `n` มีประมาณ **617 หลักในเลขฐานสิบ** และ `p`, `q` แต่ละตัวยาวราว 1024 bit

- RSA-2048 เป็นขนาดขั้นต่ำที่ใช้กันทั่วไปในปัจจุบัน ให้ความปลอดภัยราว 112 bit ตาม NIST
- สถิติแยกตัวประกอบ RSA ด้วยคอมพิวเตอร์ธรรมดาที่ใหญ่ที่สุดคือ **RSA-250 (829 bit)** ทำสำเร็จเมื่อ 28 ก.พ. 2020 โดยทีม Boudot, Gaudry, Guillevic, Heninger, Thomé และ Zimmermann ใช้ CPU รวมราว 2,700 core-years ([records ของ Zimmermann](https://members.loria.fr/PZimmermann/records/factor.html), [Schneier](https://www.schneier.com/blog/archives/2020/04/rsa-250_factore.html)) ซึ่งยังห่างจาก 2048 bit มาก และความยากโตแบบก้าวกระโดดเมื่อ bit เพิ่ม
- ภัยจริงของ RSA-2048 จึงไม่ใช่คอมพิวเตอร์ธรรมดา แต่เป็น **quantum computer** ที่รัน Shor's algorithm (1994) ซึ่งแก้ได้ทั้ง factorization และ discrete log (รวมถึง ECDLP) ดูตัวเลขประเมินในหัวข้อ [quantum computer ต้องใหญ่แค่ไหน](#quantum-computer)

### Demo: คำนวณ RSA ด้วยมือ

ตัวอย่างนี้ใช้ตัวเลขเล็กมากเพื่อให้คิดตามได้ ของจริงใช้ตัวเลขยาวหลายร้อยหลัก (ทุกตัวเลขข้างล่างตรวจด้วยการคำนวณแล้ว)

**ขั้นที่ 1: เลือก prime สองตัว**

```
p = 61
q = 53
```

**ขั้นที่ 2: คำนวณ n**

```
n = p × q = 61 × 53 = 3,233
```

`n` จะอยู่ใน public key

**ขั้นที่ 3: คำนวณ φ(n)** (Euler's totient คือจำนวนของเลข 1 ถึง n ที่ไม่มีตัวประกอบร่วมกับ n หรือ ห.ร.ม. กับ n เท่ากับ 1)

```
φ(n) = (p − 1) × (q − 1) = 60 × 52 = 3,120
```

ค่านี้ต้องเป็นความลับ ใครรู้ φ(n) ก็หา private key ได้ และวิธีเดียวที่จะรู้คือต้องรู้ p กับ q

**ขั้นที่ 4: เลือก public exponent e**

ต้องเป็นเลขที่ `1 < e < φ(n)` และไม่มีตัวประกอบร่วมกับ φ(n) (gcd = 1) เลือก:

```
e = 17        (gcd(17, 3120) = 1)
```

**"ไม่มีตัวประกอบร่วม" คือ ห.ร.ม. = 1** gcd ย่อมาจาก greatest common divisor ซึ่งก็คือ **ห.ร.ม. (หารร่วมมาก)** ที่เรียนกันตอนประถม คือเลขที่มากที่สุดที่หารทั้งสองจำนวนลงตัว ถ้า ห.ร.ม. = 1 แปลว่านอกจาก 1 แล้วไม่มีเลขไหนหารทั้งคู่ลงตัวเลย ภาษาคณิตศาสตร์เรียกว่าสองจำนวนนี้เป็น **จำนวนเฉพาะสัมพัทธ์ (coprime)**

ลองแยกตัวประกอบดู:

```
3,120 = 2 × 2 × 2 × 2 × 3 × 5 × 13
  17 = 17                      (เป็นจำนวนเฉพาะ)

ไม่มีตัวประกอบตัวไหนซ้ำกัน → ห.ร.ม.(17, 3120) = 1  ✓

ถ้าเลือก e = 3:
   3 = 3
3,120 มี 3 เป็นตัวประกอบ → ห.ร.ม.(3, 3120) = 3  ✗
```

ทำไมต้อง ห.ร.ม. = 1: ถ้า e กับ φ(n) มีตัวประกอบร่วมกัน จะหา d ในขั้นต่อไปไม่ได้เลย (ไม่มีเลข d ที่ทำให้ `e × d mod φ(n) = 1`) เท่ากับว่าถอดรหัสไม่ได้

ของจริงนิยมใช้ `e = 65,537`

**ขั้นที่ 5: หา private exponent d**

`d` คือตัวเลขที่ทำให้ `e × d mod φ(n) = 1` (เรียกว่า modular inverse) หาได้ด้วย Extended Euclidean Algorithm:

```
3,120 = 17 × 183 + 9
  17 =  9 × 1   + 8
   9 =  8 × 1   + 1

ย้อนกลับ:
1 = 9 − 8
  = 9 − (17 − 9)        = 2 × 9 − 17
  = 2 × (3,120 − 183 × 17) − 17
  = 2 × 3,120 − 367 × 17

ดังนั้น d ≡ −367 ≡ 3,120 − 367 = 2,753
```

ตรวจ: `17 × 2,753 = 46,801 = 15 × 3,120 + 1` ✓

วิธีหารต่อกันไปเรื่อยๆ ข้างบนคือ **ขั้นตอนวิธีของยุคลิด (Euclidean algorithm)** วิธีเดียวกับที่ใช้หา ห.ร.ม. ด้วยการหารต่อเนื่องตอนเด็ก (หารจนเศษเป็น 0 แล้วตัวหารสุดท้ายคือ ห.ร.ม.) ที่นี่ได้เศษสุดท้ายเป็น 1 ซึ่งยืนยันอีกทางว่า ห.ร.ม.(17, 3120) = 1 ส่วนคำว่า "Extended" คือการย้อนสมการกลับขึ้นไปเพื่อหา d

> **แล้ว ค.ร.น. เกี่ยวไหม?** เกี่ยว แต่เป็นตัวเลือกเสริม ตัวอย่างนี้ใช้ φ(n) = (p − 1) × (q − 1) ตาม paper ต้นฉบับ แต่มาตรฐานอย่าง [NIST FIPS 186-4](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-4.pdf) (ภาคผนวก B.3.1) ใช้ **λ(n) = ค.ร.น.(p − 1, q − 1)** (Carmichael function) แทน ซึ่งเล็กกว่าแต่ใช้ได้เหมือนกัน กับตัวอย่างนี้ ค.ร.น.(60, 52) = 780 ได้ d = 413 แทน 2753 และถอดรหัส 2790 กลับเป็น 65 ได้เหมือนกัน (ตรวจด้วยการคำนวณแล้ว)

ได้ key คู่:

- **Public key** = `(e, n) = (17, 3233)`
- **Private key** = `(d, n) = (2753, 3233)`

**ขั้นที่ 6: เข้ารหัส**

ข้อความต้องแปลงเป็นตัวเลขที่น้อยกว่า n ก่อน สมมติข้อความคือ `m = 65` (รหัส ASCII ของตัว "A")

```
c = m^e mod n = 65^17 mod 3,233
```

65¹⁷ เป็นเลขใหญ่มาก จึงใช้วิธี **square-and-multiply** คือยกกำลังสองซ้ำๆ แล้ว mod ทุกครั้ง (17 = 16 + 1):

```
65^1  mod 3,233 = 65
65^2  mod 3,233 = 992
65^4  mod 3,233 = 992²  mod 3,233 = 1,232
65^8  mod 3,233 = 1,232² mod 3,233 = 1,547
65^16 mod 3,233 = 1,547² mod 3,233 = 789

65^17 = 65^16 × 65^1 → 789 × 65 mod 3,233 = 2,790
```

ได้ ciphertext `c = 2,790`

**ขั้นที่ 7: ถอดรหัส**

```
m = c^d mod n = 2,790^2753 mod 3,233 = 65  ✓
```

ได้ข้อความเดิมกลับมา (ทำด้วยวิธี square-and-multiply เหมือนกัน แค่ขั้นตอนยาวกว่า)

**แถม: ลายเซ็นดิจิทัล** กลับด้านกัน คือใช้ private key เซ็น แล้วให้ใครก็ได้ตรวจด้วย public key

```
signature s = m^d mod n = 65^2753 mod 3,233 = 588
verify:       s^e mod n = 588^17  mod 3,233 = 65  ✓ (ตรงกับข้อความ)
```

**ทำไมถึงปลอดภัย** ผู้โจมตีรู้แค่ `e = 17` กับ `n = 3,233` ถ้าแยก 3,233 = 61 × 53 ได้ ก็คำนวณ φ(n) และ d ได้ตามขั้นที่ 3-5 ทันที กับเลข 4 หลักทำได้ในพริบตา แต่กับ n ขนาด 617 หลักยังไม่มีใครทำได้ด้วยคอมพิวเตอร์ธรรมดา

> หมายเหตุ: นี่คือ "textbook RSA" เพื่อการเรียนรู้เท่านั้น ของจริงต้องมี padding (เช่น OAEP สำหรับเข้ารหัส, PSS สำหรับลายเซ็น) ถ้าไม่มี padding จะโจมตีได้หลายแบบ อย่าเขียน RSA เอง ให้ใช้ library มาตรฐาน

### ลองคำนวณเอง: เครื่องคิดเลข RSA

ตัวคำนวณข้างล่างทำทุกขั้นแบบเดียวกับ demo ข้างบน ตั้งต้นด้วยตัวเลขชุดเดียวกัน (p = 61, q = 53, e = 17, m = 65) ลองเปลี่ยน p, q, e หรือข้อความดูว่าแต่ละขั้นเปลี่ยนไปยังไง ถ้าใส่ค่าที่ใช้ไม่ได้ (เช่น p ไม่ใช่จำนวนเฉพาะ หรือ e มีตัวประกอบร่วมกับ φ(n)) จะบอกว่าผิดตรงขั้นไหน

:::widget rsa p=61 q=53 e=17 m=65

### ECC คืออะไร

**Elliptic Curve Cryptography** ถูกเสนอแยกกันโดย Neal Koblitz และ Victor Miller ในปี 1985 ([Koblitz, *Elliptic curve cryptosystems*, Mathematics of Computation 1987](https://doi.org/10.2307/2007884)) และเริ่มถูกใช้แพร่หลายราวปี 2004-2005

ECC ใช้จุดบนเส้นโค้งรูป `y² = x³ + ax + b` ที่นิยามบน finite field (คิดเลขแบบ mod จำนวนเฉพาะ) จุดบนโค้งพวกนี้ "บวก" กันได้ด้วยกฎทางเรขาคณิต ปัญหาที่ใช้คือ **Elliptic Curve Discrete Logarithm Problem (ECDLP)**:

- มีจุดตั้งต้น `G` กับตัวเลขลับ `k` คำนวณ `Q = k × G` (บวก G ซ้ำ k ครั้ง ซึ่งมีวิธีลัดทำให้เร็ว) ง่าย
- แต่ถ้าให้ `G` กับ `Q` มา แล้วให้หา `k` ยากมาก

`k` คือ private key ส่วน `Q` คือ public key

**หน้าตาของ curve** ถ้าวาดบนจำนวนจริง (real numbers) จะได้รูปแบบนี้ ค่า `a` กับ `b` ต่างกัน รูปก็ต่างกัน และกราฟสมมาตรรอบแกน x เสมอ เพราะถ้า `(x, y)` อยู่บนโค้ง `(x, −y)` ก็อยู่ด้วย

:::graph x=-2..2.5 y=-2.5..2.5 caption="y² = x³ + ax + b สองแบบ: a = −1, b = 1 ได้เส้นเดียว ส่วน a = −1, b = 0 แยกเป็นสองส่วน"
y^2 = x^3 - x + 1 | (a = −1, b = 1)
y^2 = x^3 - x | (a = −1, b = 0) | orange
:::

**การ "บวก" จุด** ทำแบบนี้: ลากเส้นตรงผ่านจุด P กับ Q เส้นจะไปตัด curve อีกจุดหนึ่ง (R′) แล้วสะท้อนจุดนั้นข้ามแกน x ได้ผลลัพธ์ P + Q

ตัวอย่างบน `y² = x³ − x + 1` ให้ P = (−1, 1) และ Q = (0, 1) เส้นที่ผ่านทั้งสองจุดคือ `y = 1` แทนค่าลงใน curve ได้ `x³ − x + 1 = 1` หรือ `x(x − 1)(x + 1) = 0` คือ x = −1, 0, 1 จุดที่สามจึงเป็น R′ = (1, 1) สะท้อนแล้วได้ **P + Q = (1, −1)** (ตรวจ: 1³ − 1 + 1 = 1 = (−1)² ✓)

:::graph x=-2..2.5 y=-2.5..2.5 caption="P + Q บน y² = x³ − x + 1: เส้นผ่าน P, Q ตัด curve ที่ R′ แล้วสะท้อนข้ามแกน x"
y^2 = x^3 - x + 1 | curve
y = 1 | เส้นผ่าน P และ Q | dashed gray
segment 1, 1 -> 1, -1 | สะท้อนข้ามแกน x | dashed orange
point -1, 1 | P
point 0, 1 | Q
point 1, 1 | R′ | gray
point 1, -1 | P + Q | orange
:::

`k × G` ก็คือการบวก G เข้ากับตัวเองซ้ำๆ ด้วยกฎนี้

**ของจริงไม่ได้ใช้จำนวนจริง** แต่คิดแบบ mod จำนวนเฉพาะ p ทำให้ "curve" กลายเป็นจุดกระจัดกระจาย ตัวอย่างข้างล่างคือ `y² = x³ + 2x + 2 (mod 17)` มี 18 จุด (บวก "จุดที่อนันต์" อีกหนึ่งจุด รวมเป็น 19) กฎการบวกยังเหมือนเดิมทุกอย่าง แต่ดูจากรูปแล้วเดาไม่ได้เลยว่า `k × G` จะไปตกที่ไหน นี่คือเหตุผลที่หา `k` ย้อนกลับได้ยาก ของจริงใช้ p ขนาดราว 2²⁵⁶

:::graph x=-1..17 y=-1..17 caption="y² = x³ + 2x + 2 (mod 17): จุดทั้งหมดที่เป็นคำตอบ"
point 0, 6 | | orange
point 0, 11 | | orange
point 3, 1 | | orange
point 3, 16 | | orange
point 5, 1 | | orange
point 5, 16 | | orange
point 6, 3 | | orange
point 6, 14 | | orange
point 7, 6 | | orange
point 7, 11 | | orange
point 9, 1 | | orange
point 9, 16 | | orange
point 10, 6 | | orange
point 10, 11 | | orange
point 13, 7 | | orange
point 13, 10 | | orange
point 16, 4 | | orange
point 16, 13 | | orange
:::

**ข้อได้เปรียบหลักของ ECC คือ key เล็กกว่ามาก** ที่ระดับความปลอดภัยเท่ากัน ตามตารางเทียบของ [NIST SP 800-57 Part 1 Rev. 5](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf):

- RSA-2048 ≈ ECC 224-255 bit ≈ ความปลอดภัย **112 bit**
- RSA-3072 ≈ ECC 256-383 bit ≈ ความปลอดภัย **128 bit**

key เล็กแปลว่าคำนวณเร็วขึ้น ใช้ bandwidth น้อยลง เหมาะกับมือถือและอุปกรณ์เล็กๆ ตัวอย่าง curve ที่เจอบ่อย:

- **P-256** (secp256r1): มาตรฐาน NIST ใช้มากใน TLS certificate
- **Curve25519**: ใช้ใน X25519 (แลก key) และ Ed25519 (ลายเซ็น) เช่นใน SSH และ Signal
- **secp256k1**: ใช้ใน Bitcoin และ Ethereum

### ECDSA คืออะไร และเกี่ยวกับ RSA / ECC ยังไง

**ECDSA (Elliptic Curve Digital Signature Algorithm)** คือ algorithm สำหรับ **เซ็นลายเซ็นดิจิทัล** ที่สร้างบน ECC ไม่ใช่ระบบ crypto ใหม่แยกจาก ECC แต่เป็น "วิธีใช้งาน" ECC แบบหนึ่ง

- **ECC** คือคณิตศาสตร์พื้นฐาน (จุดบน curve + ปัญหา ECDLP) ตัวมันเองไม่ได้บอกว่าจะเอาไปทำอะไร
- เอา ECC ไปใช้ **แลก key** เรียกว่า **ECDH / ECDHE** (เช่น X25519)
- เอา ECC ไปใช้ **เซ็นลายเซ็น** เรียกว่า **ECDSA** (หรือ EdDSA เช่น Ed25519)

ส่วน RSA ทำได้ทั้งสองอย่างด้วย key ชุดเดียว (เหมือนที่เห็นใน demo ข้างบน เซ็นคือ `m^d mod n`) ในงานด้านลายเซ็น **ECDSA จึงเป็นคู่แข่งโดยตรงของ RSA signature** เช่น certificate ของเว็บไซต์จะเป็นแบบ RSA หรือ ECDSA อย่างใดอย่างหนึ่ง

**ที่มา** ECDSA ถูกเสนอโดย Scott Vanstone ในปี 1992 เพื่อตอบ NIST ที่เปิดรับความเห็นต่อร่าง Digital Signature Standard (DSS) ซึ่งตอนนั้นใช้ **DSA** (algorithm ลายเซ็นที่ทำงานบนเลข mod จำนวนเฉพาะธรรมดา) ECDSA คือ DSA ที่ย้ายมาทำงานบน elliptic curve จากนั้นถูกรับเป็นมาตรฐาน ANSI X9.62 (1999) และ FIPS 186-2 (2000) ([Johnson, Menezes, Vanstone: *The Elliptic Curve Digital Signature Algorithm (ECDSA)*](https://www.cs.miami.edu/~burt/learning/Csc609.142/ecdsa-cert.pdf)) มาตรฐานปัจจุบันคือ [NIST FIPS 186-5](https://csrc.nist.gov/pubs/fips/186-5/final) (3 ก.พ. 2023) ซึ่งกำหนดลายเซ็นไว้สามแบบ: **RSA, ECDSA และ EdDSA** และเหลือ DSA ไว้แค่ตรวจลายเซ็นเก่าเท่านั้น

**เทียบกับ RSA ที่ความปลอดภัยใกล้กัน** ลายเซ็น ECDSA บน P-256 มีขนาด 64 byte (ค่า r กับ s ตัวละ 32 byte) ส่วนลายเซ็น RSA-2048 มีขนาด 256 byte (เท่ากับขนาด n) และ public key ก็เล็กกว่ามากเช่นกัน นี่คือเหตุผลที่เว็บและ blockchain นิยม ECDSA

**ความปลอดภัย** ECDSA ปลอดภัยเท่ากับ ECDLP ของ curve ที่ใช้ แปลว่า quantum computer ที่ break ECC ได้ก็ break ECDSA ได้ด้วย (ตัวเลขประเมินของ Google เรื่อง secp256k1 ในหัวข้อ Effect คือการโจมตีลายเซ็น ECDSA ของ Bitcoin นั่นเอง)

### Demo: ECDSA บน curve เล็กๆ

ใช้ curve ตัวอย่างเดียวกับข้างบน `y² = x³ + 2x + 2 (mod 17)` (ทุกตัวเลขข้างล่างตรวจด้วยการคำนวณแล้ว)

**ค่าที่ตกลงกันไว้ล่วงหน้า (public)**

```
จุดตั้งต้น   G = (5, 1)
ลำดับของ G   n = 19       (บวก G ซ้ำ 19 ครั้งจะวนกลับไป "จุดที่อนันต์")
```

ค่า `n` สำคัญมาก ตัวเลขทุกตัวในลายเซ็นจะคิดแบบ **mod 19** (ไม่ใช่ mod 17 ซึ่งเป็นของพิกัดจุด)

**ขั้นที่ 1: สร้าง key**

```
private key  d = 7
public key   Q = 7 × G = (0, 6)
```

**ขั้นที่ 2: เซ็นข้อความ** ข้อความจริงจะถูก hash (เช่น SHA-256) แล้วแปลงเป็นตัวเลข สมมติได้ `z = 12`

เลือกเลขสุ่มลับ **k** (เรียกว่า nonce) ใช้ครั้งเดียวทิ้ง สมมติ `k = 3`

```
R = k × G = 3 × G = (10, 6)
r = x ของ R mod n = 10 mod 19 = 10

s = k⁻¹ × (z + r × d)  mod n
  = 3⁻¹ × (12 + 10 × 7) mod 19
  = 13 × 82            mod 19      (3⁻¹ mod 19 = 13 เพราะ 3 × 13 = 39 = 2 × 19 + 1)
  = 13 × 6             mod 19      (82 mod 19 = 6)
  = 78 mod 19 = 2
```

ลายเซ็นคือคู่ตัวเลข **(r, s) = (10, 2)**

**ขั้นที่ 3: ตรวจลายเซ็น** ผู้ตรวจรู้แค่ `G`, `n`, `Q`, ข้อความ (จึงคำนวณ z ได้) และ `(r, s)`

```
w  = s⁻¹ mod n   = 2⁻¹ mod 19 = 10
u1 = z × w mod n = 12 × 10 mod 19 = 6
u2 = r × w mod n = 10 × 10 mod 19 = 5

X = u1 × G + u2 × Q = 6G + 5 × (7G) = 41G = 3G = (10, 6)   (41 mod 19 = 3)

x ของ X = 10 = r  ✓  ลายเซ็นถูกต้อง
```

ผู้ตรวจไม่ต้องรู้ `d` หรือ `k` เลย แต่ได้จุด `R` เดิมกลับมา เพราะ `u1 + u2 × d = k (mod n)` พอดี ถ้าใครแก้ข้อความ (z เปลี่ยน) หรือไม่มี d จริง จะได้จุดอื่นที่ x ไม่ตรงกับ r

:::graph x=-1..17 y=-1..17 caption="จุดที่ใช้ใน demo: G, public key Q = 7G และ R = 3G บน y² = x³ + 2x + 2 (mod 17)"
point 0, 11 | | gray
point 3, 1 | | gray
point 3, 16 | | gray
point 5, 16 | | gray
point 6, 3 | | gray
point 6, 14 | | gray
point 7, 6 | | gray
point 7, 11 | | gray
point 9, 1 | | gray
point 9, 16 | | gray
point 10, 11 | | gray
point 13, 7 | | gray
point 13, 10 | | gray
point 16, 4 | | gray
point 16, 13 | | gray
point 5, 1 | G | blue
point 0, 6 | Q = 7G | orange
point 10, 6 | R = 3G | green
:::

**จุดอ่อนสำคัญ: ห้ามใช้ k ซ้ำ** สมมติเซ็นข้อความที่สอง `z = 4` ด้วย `k = 3` ตัวเดิม จะได้ `(r, s) = (10, 12)` สังเกตว่า **r เหมือนเดิม** (เพราะ R = kG เดิม) ใครเห็นลายเซ็นสองอันนี้ก็คำนวณ private key ได้ทันที:

```
k = (z1 − z2) / (s1 − s2)  mod n = (12 − 4) / (2 − 12) = 8 / 9  mod 19
  = 8 × 17 mod 19 = 3          (9⁻¹ mod 19 = 17)

d = (s1 × k − z1) / r      mod n = (2 × 3 − 12) / 10   mod 19
  = 13 × 2  mod 19 = 7         (−6 ≡ 13, 10⁻¹ mod 19 = 2)
```

ได้ `d = 7` ซึ่งคือ private key จริง ไม่ต้องแก้ ECDLP เลย และถ้า k แค่ "เดาได้" หรือสุ่มไม่ดีพอก็โจมตีได้ในทำนองเดียวกัน นี่ต่างจาก RSA signature ที่ไม่มีค่าสุ่มลับต่อครั้งแบบนี้

ทางแก้ที่ใช้กันคือสร้าง k จาก private key กับ hash ของข้อความแบบ deterministic แทนการสุ่ม ตาม [RFC 6979](https://www.rfc-editor.org/rfc/rfc6979) (2013) ซึ่ง FIPS 186-5 รับเข้าเป็น deterministic ECDSA แล้ว ส่วน EdDSA (Ed25519) ออกแบบมาให้ k เป็น deterministic ตั้งแต่ต้น

> หมายเหตุ: ของจริงใช้ curve ที่ n ยาวราว 256 bit เช่น P-256 หรือ secp256k1 และ z คือ hash ที่ตัดให้ยาวเท่ากับ n ตัวอย่างนี้เพื่อการเรียนรู้เท่านั้น ให้ใช้ library มาตรฐาน

### ลองคำนวณเอง: เครื่องคิดเลข ECC และ ECDSA

ตัวคำนวณข้างล่างเริ่มจาก curve และตัวเลขชุดเดียวกับ demo ข้างบน (G = (5, 1), d = 7, z = 12, k = 3) แล้วทำทีละขั้นตั้งแต่หาจุดทั้งหมดบน curve, หาลำดับ n ของ G, สูตรบวกจุด, สร้าง key, เซ็น, ตรวจ จนถึงการหา private key เมื่อใช้ k ซ้ำ ลองเปลี่ยน curve, G หรือตัวเลขอื่นดูได้ ถ้าค่าไหนใช้ไม่ได้จะบอกว่าผิดตรงขั้นไหน

:::widget ecc a=2 b=2 p=17 g="5, 1" d=7 z=12 k=3 z2=4

### เทคโนโลยีที่ใช้ RSA และ ECC

- **HTTPS / TLS**: certificate ของเว็บไซต์ส่วนใหญ่ยังใช้ลายเซ็น RSA หรือ ECDSA ส่วนการแลก key ใน TLS 1.3 ใช้ (EC)DHE เท่านั้น เพราะ TLS 1.3 ตัดการแลก key แบบ static RSA ออกไปแล้ว เพื่อบังคับให้มี forward secrecy ([RFC 8446](https://www.rfc-editor.org/rfc/rfc8446), ปัจจุบันถูกแทนด้วย [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)) เว็บเก่าที่ยังใช้ TLS 1.2 บางแห่งอาจยังแลก key ด้วย RSA ตรงๆ อยู่
- **SSH**: key แบบ `ssh-rsa`, `ecdsa-sha2-nistp256` และ `ssh-ed25519` ที่ใช้ login server
- **Email**: PGP/GPG และ S/MIME ใช้ RSA หรือ ECC ในการเข้ารหัสและเซ็นอีเมล
- **Code signing / software update**: ลายเซ็นของแอป ไดรเวอร์ firmware และแพ็กเกจ OS ยืนยันว่าไม่ถูกแก้ไขระหว่างทาง
- **VPN**: IPsec/IKE และ OpenVPN ใช้ certificate และการแลก key แบบ RSA/ECC (WireGuard ใช้ Curve25519)
- **บัตรประชาชนอิเล็กทรอนิกส์ / smart card / TPM / security key**: เก็บ private key RSA หรือ ECC ไว้ในชิป
- **DNSSEC**: ลายเซ็นของ DNS record (ใช้ทั้ง RSA และ ECDSA)
- **Messaging**: Signal, WhatsApp ใช้ Curve25519 ในการแลก key (ปัจจุบันเพิ่ม post-quantum แบบ hybrid แล้วในหลายแอป)
- **Cryptocurrency**: Bitcoin และ Ethereum ใช้ ECDSA บน secp256k1 เป็นลายเซ็นยืนยันว่าใครเป็นเจ้าของเหรียญ

## 2. Effect: ถ้า RSA / ECC ถูก break

"ถูก hack" มีได้สองแบบ ซึ่งผลต่างกันมาก

### แบบที่ 1: implementation พัง (เกิดขึ้นจริงแล้วหลายครั้ง)

คณิตศาสตร์ยังแข็งแรง แต่การสร้าง key หรือการใช้งานผิด ผลกระทบจำกัดเฉพาะระบบที่ใช้โค้ดหรือชิปนั้น ตัวอย่าง:

- **ROCA (CVE-2017-15361)**: library ของ Infineon สร้าง RSA key ที่มีโครงสร้างผิดปกติ ทำให้คำนวณ private key จาก public key ได้ กระทบ TPM, YubiKey บางรุ่น, smart card และบัตรประชาชนเอสโตเนียราว 750,000 ใบ ซึ่งต้องออก certificate ใหม่ ([CRoCS paper](https://crocs.fi.muni.cz/public/papers/rsa_ccs17), [NVD](https://nvd.nist.gov/vuln/detail/CVE-2017-15361))
- **Sony PlayStation 3 (2010)**: Sony ใช้ค่า nonce `k` ตัวเดิมทุกครั้งที่เซ็น firmware ด้วย ECDSA ทีม fail0verflow จึงคำนวณ private key ของ Sony ได้ด้วยวิธีเดียวกับใน demo ECDSA ข้างบน และนำเสนอที่งาน 27C3 เดือนธันวาคม 2010 ทำให้เซ็นโค้ดอะไรก็ได้ให้ PS3 รัน ([fail0verflow, *Console Hacking 2010*, 27C3](https://fahrplan.events.ccc.de/congress/2010/Fahrplan/events/4087.en.html))
- ปัญหาแบบนี้แก้ได้ด้วยการ patch และออก key ใหม่ ไม่ต้องเปลี่ยน algorithm

### แบบที่ 2: คณิตศาสตร์ถูก break (Q-Day)

ถ้ามี quantum computer ที่ใหญ่พอ (หรือมีการค้นพบ algorithm ใหม่) **ทุกระบบที่ใช้ RSA และ ECC จะไม่ปลอดภัยพร้อมกันทั้งโลก** ผลกระทบคือ:

- **ข้อมูลที่เคยเข้ารหัสไว้ถูกเปิดอ่านย้อนหลังได้**: นี่คือปัญหา "harvest now, decrypt later" ใครที่ดักเก็บ traffic ไว้ตอนนี้ วันหน้าก็ถอดได้ forward secrecy ช่วยไม่ได้ในกรณีนี้ เพราะตัว ECDHE ที่ใช้แลก key ก็ถูก break ด้วย ข้อมูลที่ต้องเป็นความลับนาน (สุขภาพ, การเงิน, ความมั่นคง, ทรัพย์สินทางปัญญา) เสี่ยงที่สุด
- **ปลอมตัวตนได้**: ถ้าคำนวณ private key ของ certificate authority หรือของเว็บไซต์ได้ ก็ปลอมเว็บธนาคารแบบที่เบราว์เซอร์ขึ้นแม่กุญแจปกติได้
- **ปลอม software update**: เซ็น malware ให้ดูเหมือน update จริงจาก Microsoft, Apple หรือผู้ผลิต firmware ได้ ซึ่งอันตรายมากกับ IoT และ critical infrastructure ที่อัปเดตอัตโนมัติ
- **SSH / VPN**: login เข้า server หรือเครือข่ายองค์กรได้โดยปลอมเป็น user หรือ server
- **Cryptocurrency**: ใครที่ public key ถูกเปิดเผยบน blockchain แล้ว (เช่น address ที่เคยใช้จ่ายเงินออก) อาจถูกคำนวณ private key และโอนเหรียญออกได้ การย้ายไปใช้ลายเซ็นแบบ post-quantum ต้องอาศัยความเห็นพ้องทั้ง community จึงช้ากว่าระบบทั่วไป
- **บัตรและอุปกรณ์ที่อัปเดตไม่ได้**: smart card, บัตรประชาชน, ชิปใน IoT ที่ key ฝังอยู่ใน hardware ต้องเปลี่ยนตัวอุปกรณ์

### quantum computer ต้องใหญ่แค่ไหน

- ปี 2019 Gidney และ Ekerå ประเมินว่าต้องใช้ราว 20 ล้าน physical qubits ถึงจะ break RSA-2048 ได้ เดือนพฤษภาคม 2025 Craig Gidney (Google Quantum AI) ลดตัวเลขเหลือ **ไม่ถึง 1 ล้าน noisy qubits ใช้เวลาไม่ถึงหนึ่งสัปดาห์** ([arXiv:2505.15917](https://arxiv.org/abs/2505.15917)) ทั้งนี้เป็นการประเมินบนสมมติฐาน hardware (เช่น gate error 0.1%) และยังเป็น preprint
- ECC 256 bit ใช้ทรัพยากรน้อยกว่า RSA-2048 อีก เดือนมีนาคม 2026 Google Quantum AI ประเมินว่า break ECDLP 256 bit บน secp256k1 ได้ด้วยราว 1,200-1,450 logical qubits ([ePrint 2026/625](https://eprint.iacr.org/2026/625), [Google Research blog](https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/)) สื่อหลายแห่งรายงานว่าเทียบเท่า physical qubits ไม่ถึง 500,000 ตัว (ตัวเลขนี้มาจากรายงานข่าว ยังไม่ได้ตรวจกับตัว paper)
- เครื่อง quantum ที่มีอยู่ตอนนี้ยังห่างจากตัวเลขเหล่านี้มาก [postquantum.com](https://postquantum.com/security-pqc/algorithm-quantum-ecc/) ระบุว่าเครื่องที่ใหญ่ที่สุดทำงานกับ logical qubits ได้ระดับหลักสิบเท่านั้น

> ข้อสังเกต: ตัวเลขประเมินจากต่างทีมใช้สมมติฐานต่างกัน (logical vs physical qubits, ชนิด hardware, เน้นลด qubit หรือลดเวลา) จึงเทียบกันตรงๆ ไม่ได้ แต่แนวโน้มชัดเจนว่าตัวเลขลดลงเรื่อยๆ

### แล้วปัญหา P = NP เกี่ยวไหม?

คำถามที่มักตามมาคือ "ถ้ามีคนพิสูจน์ได้ว่า P = NP แล้ว RSA จะพังไหม" คำตอบสั้นๆ คือเกี่ยวกัน แต่ไม่ตรงไปตรงมาอย่างที่หลายคนคิด

**P vs NP คืออะไร**

- **P** คือกลุ่มปัญหาที่ **หาคำตอบ** ได้เร็ว (polynomial time คือเวลาโตตามขนาดโจทย์แบบ n², n³ ไม่ได้ระเบิดแบบ 2ⁿ)
- **NP** คือกลุ่มปัญหาที่ถ้ามีคนยื่นคำตอบมาให้ **ตรวจ** ได้เร็ว
- คำถาม **P = NP?** ถามว่า "ทุกปัญหาที่ตรวจคำตอบได้เร็ว หาคำตอบได้เร็วด้วยหรือเปล่า" เป็นหนึ่งในเจ็ด [Millennium Prize Problems](https://www.claymath.org/millennium-problems) ที่ Clay Mathematics Institute ตั้งรางวัลไว้ 1 ล้านดอลลาร์ตั้งแต่ปี 2000 จนถึงวันนี้ยังไม่มีใครพิสูจน์ได้ นักวิจัยส่วนใหญ่เชื่อว่า P ≠ NP

**ทำไม RSA / ECC อยู่ใน NP** ปัญหาที่ใช้ทั้งสองแบบ "ตรวจง่าย" ตามนิยามของ NP พอดี:

```
RSA:    ถ้ามีคนบอกว่า 3,233 = 61 × 53   → คูณตรวจได้ทันที
ECC:    ถ้ามีคนบอกว่า k = 7            → คำนวณ 7 × G แล้วเทียบกับ Q ได้ทันที
ECDSA:  ตรวจลายเซ็นได้เร็ว (ขั้นที่ 3 ใน demo) แต่ปลอมลายเซ็นโดยไม่มี d ต้องยาก
```

**ถ้าพิสูจน์ได้ว่า P = NP** (และได้ algorithm ที่เร็วจริงในทางปฏิบัติ) RSA, ECC, ECDSA จะถูก break ได้ด้วยคอมพิวเตอร์ธรรมดา ไม่ต้องรอ quantum computer และผลกระทบจะกว้างกว่า Q-Day มาก เพราะ AES, hash และ Post-Quantum Cryptography ก็อาศัยปัญหาที่ "ตรวจง่ายแต่หายาก" เหมือนกัน แทบทุกระบบ crypto ที่ใช้อยู่จะไม่ปลอดภัย

> ข้อสังเกต: นี่เป็นกรณีสมมติ แม้ P = NP จริง ก็อาจเป็นการพิสูจน์ที่ไม่ได้ให้ algorithm มาด้วย หรือได้ algorithm ที่เป็น polynomial แต่ช้ามากจนใช้จริงไม่ได้ (เช่น n¹⁰⁰) ผลในทางปฏิบัติจึงยังขึ้นกับรายละเอียด

**แต่ถ้าพิสูจน์ได้ว่า P ≠ NP ก็ไม่ได้แปลว่า RSA ปลอดภัย** เพราะ:

- P ≠ NP บอกแค่ว่า "มีบางปัญหาใน NP ที่ยาก" โดยเฉพาะกลุ่มที่ยากที่สุดที่เรียกว่า **NP-complete** แต่ factoring กับ discrete log **ไม่เชื่อว่าเป็น NP-complete** (ทั้งสองอยู่ใน NP ∩ coNP คือตรวจได้ทั้งคำตอบ "ใช่" และ "ไม่ใช่" ถ้าเป็น NP-complete ด้วยจะทำให้ NP = coNP ซึ่งนักวิจัยเชื่อว่าไม่จริง) แปลว่า factoring อาจแก้ได้เร็วก็ได้ แม้ P ≠ NP
- P vs NP พูดถึงโจทย์ที่ยากที่สุด (worst case) แต่ crypto ต้องการให้ **key ที่สุ่มมาเกือบทุกดอก** แก้ยาก (average case) ซึ่งเป็นเงื่อนไขที่แรงกว่า

**ความปลอดภัยของ RSA / ECC จึงเป็นแค่ "สมมติฐาน"** ไม่ใช่สิ่งที่พิสูจน์แล้ว ที่เราเชื่อใจมันได้เพราะคนเก่งๆ พยายามหาวิธีแยกตัวประกอบเร็วๆ มาหลายสิบปีแล้วยังไม่สำเร็จ วิธีที่ดีที่สุดบนคอมพิวเตอร์ธรรมดาตอนนี้ (Number Field Sieve ที่ใช้ทำสถิติ RSA-250) ยังใช้เวลาโตเร็วเกิน polynomial

**ตัวอย่างที่ทำให้เห็นภาพ**: การ **ตรวจว่าเลขเป็นจำนวนเฉพาะหรือไม่** ถูกพิสูจน์ในปี 2002 ว่าอยู่ใน P ([Agrawal, Kayal, Saxena: *PRIMES is in P*](https://annals.math.princeton.edu/2004/160-2/p12), Annals of Mathematics 2004) ทำให้การสร้าง RSA key (หา p, q ที่เป็นจำนวนเฉพาะ) ทำได้เร็ว แต่การ **แยกตัวประกอบ** ยังไม่มีใครรู้ว่าอยู่ใน P หรือไม่ สองโจทย์ที่ดูคล้ายกันจึงยากต่างกันมาก (ในทางปฏิบัติ library ใช้ Miller-Rabin ที่เร็วกว่า AKS)

**แล้ว quantum ล่ะ?** Shor's algorithm ไม่ได้แปลว่า P = NP มันใช้โครงสร้างพิเศษของ factoring และ discrete log ซึ่งไม่ใช่ NP-complete และนักวิจัยไม่เชื่อว่า quantum computer จะแก้ปัญหา NP-complete ได้เร็ว ส่วน Post-Quantum Cryptography ก็ยังอยู่บนสมมติฐานแบบเดียวกัน คือเลือกปัญหา (เช่น lattice) ที่ยังไม่มีใครหาวิธีแก้เร็วได้ ทั้งบนคอมพิวเตอร์ธรรมดาและ quantum แต่ก็ยังไม่มีใครพิสูจน์ได้ว่ายากจริง

### สิ่งที่ไม่ได้รับผลกระทบมาก

- **Symmetric crypto (AES) และ hash (SHA-2, SHA-3)**: quantum computer ใช้ Grover's algorithm ลดความปลอดภัยลงได้ราวครึ่งหนึ่งในแง่ bit เท่านั้น AES-256 ยังถือว่าปลอดภัย
- **Post-Quantum Cryptography**: algorithm ใหม่ของ NIST เช่น ML-KEM (แลก key) และ ML-DSA (ลายเซ็น) ถูกออกแบบมาแทน RSA/ECC โดยเฉพาะ

### Timeline การเลิกใช้

- [NIST IR 8547](https://csrc.nist.gov/News/2026/transition-to-pqc-standards-nist-ir-8547) ฉบับสุดท้าย (27 ต.ค. 2026) วางแผนให้ algorithm public-key ที่ quantum break ได้ (RSA, ECDSA, ECDH ฯลฯ) เป็น **deprecated หลังปี 2030** และ **disallowed หลังปี 2035** ตามมาตรฐาน NIST (รายละเอียดว่าครอบคลุมทุกขนาด key หรือไม่ มาจากบทวิเคราะห์ของ [postquantum.com](https://postquantum.com/security-pqc/nist-ir-8547-final/) ซึ่งระบุว่าฉบับสุดท้ายรวมขนาด 128 bit ขึ้นไปด้วย ต่างจาก draft ปี 2024 ที่ deprecate แค่ระดับ 112 bit เช่น RSA-2048)
- ระบบสำคัญของรัฐบาลสหรัฐต้องใช้ PQC สำหรับแลก key ภายใน 31 ธ.ค. 2030 และลายเซ็นภายใน 31 ธ.ค. 2031 ตาม Executive Order 14412 (ดูรายละเอียดใน[บทความ PQC ก่อนหน้า](/2026-12-04-post-quantum-joint-statement))

### สรุปสำหรับคนทั่วไปและ developer

- **คนทั่วไป**: อัปเดตเบราว์เซอร์ OS และแอปสม่ำเสมอ การเปลี่ยนส่วนใหญ่เกิดเบื้องหลัง
- **Developer / องค์กร**: ทำ inventory ว่าระบบใช้ RSA/ECC ตรงไหน (certificate, SSH key, code signing, HSM, ฝังในอุปกรณ์) ออกแบบให้เปลี่ยน algorithm ได้ (crypto agility) และเริ่มเปิดใช้ hybrid key exchange (เช่น X25519 + ML-KEM) ที่ library หลักรองรับแล้ว

## 3. Reference

**Primary sources**
- [Rivest, Shamir, Adleman (1978): A Method for Obtaining Digital Signatures and Public-Key Cryptosystems (bibliographic record)](https://people.csail.mit.edu/rivest/pubs/RSA78.bib.txt)
- [Koblitz (1987): Elliptic curve cryptosystems, Mathematics of Computation](https://doi.org/10.2307/2007884)
- [NIST FIPS 186-4: Digital Signature Standard (RSA key generation, Appendix B.3.1)](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-4.pdf)
- [NIST FIPS 186-5: Digital Signature Standard (RSA, ECDSA, EdDSA)](https://csrc.nist.gov/pubs/fips/186-5/final)
- [Johnson, Menezes, Vanstone (2001): The Elliptic Curve Digital Signature Algorithm (ECDSA)](https://www.cs.miami.edu/~burt/learning/Csc609.142/ecdsa-cert.pdf)
- [RFC 6979: Deterministic Usage of DSA and ECDSA](https://www.rfc-editor.org/rfc/rfc6979)
- [fail0verflow: Console Hacking 2010 / PS3 Epic Fail (27C3)](https://fahrplan.events.ccc.de/congress/2010/Fahrplan/events/4087.en.html)
- [NIST SP 800-57 Part 1 Rev. 5: Recommendation for Key Management](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf)
- [NIST IR 8547: Transition to Post-Quantum Cryptography Standards (announcement)](https://csrc.nist.gov/News/2026/transition-to-pqc-standards-nist-ir-8547)
- [NIST IR 8547 (PDF)](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf)
- [Gidney (2025): How to factor 2048 bit RSA integers with less than a million noisy qubits](https://arxiv.org/abs/2505.15917)
- [Babbush, Zalcman, Gidney (2026): Securing Elliptic Curve Cryptocurrencies against Quantum Vulnerabilities (ePrint 2026/625)](https://eprint.iacr.org/2026/625)
- [Google Research: Safeguarding cryptocurrency by disclosing quantum vulnerabilities responsibly](https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/)
- [Clay Mathematics Institute: Millennium Prize Problems (P vs NP)](https://www.claymath.org/millennium-problems)
- [Agrawal, Kayal, Saxena (2004): PRIMES is in P, Annals of Mathematics 160(2)](https://annals.math.princeton.edu/2004/160-2/p12)
- [Paul Zimmermann: Integer factoring records](https://members.loria.fr/PZimmermann/records/factor.html)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446) / [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
- [CRoCS: ROCA, Vulnerable RSA generation (CVE-2017-15361)](https://crocs.fi.muni.cz/public/papers/rsa_ccs17)
- [NVD: CVE-2017-15361](https://nvd.nist.gov/vuln/detail/CVE-2017-15361)

**News & analysis**
- [Bruce Schneier: RSA-250 Factored](https://www.schneier.com/blog/archives/2020/04/rsa-250_factore.html)
- [postquantum.com: NIST IR 8547 Final](https://postquantum.com/security-pqc/nist-ir-8547-final/)
- [postquantum.com: A New Algorithm Shrinks the Quantum Attack Surface for ECC](https://postquantum.com/security-pqc/algorithm-quantum-ecc/)
- [SecurityWeek: Google slashes quantum resource requirements for breaking cryptocurrency encryption](https://securityweek.com/google-slashes-quantum-resource-requirements-for-breaking-cryptocurrency-encryption/)
- [CERT-EU Security Advisory 2017-023 (ROCA)](https://www.cert.europa.eu/publications/security-advisories/2017-023/)
