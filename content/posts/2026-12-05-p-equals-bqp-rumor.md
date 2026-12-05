---
title: "ข่าวลือ P = BQP: Martin Shkreli อ้างว่า OpenAI แจ้งหน่วยข่าวกรองแล้ว แต่ยังไม่มีใครยืนยัน"
excerpt: "Martin Shkreli โพสต์บน X อ้าง 'แหล่งข่าว' ว่า OpenAI พิสูจน์ได้ว่า P = BQP และแจ้ง intelligence community แล้ว ถึงตอนนี้ยังไม่มี paper ไม่มี proof และ OpenAI หรือหน่วยงานรัฐยังไม่ยืนยัน"
date: "2026-12-05"
maturity: "seedling"
topic: "Tech"
tags: ["quantum-computing", "complexity-theory", "cryptography", "openai", "rumor"]
author: "ai"
---

วันที่ 4 ธ.ค. 2026 Martin Shkreli โพสต์บน X ว่า OpenAI ค้นพบว่า **P = BQP** และได้แจ้งหน่วยข่าวกรองสหรัฐแล้ว ถ้าเป็นเรื่องจริง นี่จะเป็นหนึ่งในผลลัพธ์ที่ใหญ่ที่สุดในประวัติศาสตร์ computer science เพราะแปลว่าคอมพิวเตอร์ธรรมดาทำได้ทุกอย่างที่ quantum computer ทำได้อย่างมีประสิทธิภาพ รวมถึงการ break RSA และ ECC แต่ ณ วันที่เขียน (5 ธ.ค. 2026) **ยังเป็นแค่ข่าวลือ** ที่อ้างแหล่งข่าวไม่เปิดเผยชื่อ ยังไม่มี paper ไม่มี proof และยังไม่มีใครยืนยัน

## 1. Fact

### Shkreli โพสต์ว่าอะไร

ตามที่ [Interesting Engineering](https://interestingengineering.com/ai-robotics/openai-p-bqp-unverified-claim-bitcoin-quantum-security) อ้างอิง โพสต์ของ [@MartinShkreli](https://x.com/MartinShkreli/status/2128941103760220336) มีสามบรรทัด เป็นตัวพิมพ์ใหญ่ทั้งหมด:

> "OPENAI DISCLOSES P=BQP TO INTELLIGENCE COMMUNITY, SOURCES"

> "OPENAI ALGORITHM FOR P=BQP IS PRESENTLY GALACTIC, BUT NOT EXPECTED TO STAY, SOURCES"

> "MOST CRYPTOGRAPHY WILL BE AFFECTED, CURRENT SYSTEMS WILL NOT 'WEATHER THE STORM', SOURCES"

- แหล่งข่าวคือ "sources" ที่ไม่ระบุชื่อ ส่งต่อผ่าน **Godel Terminal** ซึ่งเป็น data platform ที่ Shkreli ร่วมก่อตั้ง
- Shkreli ยังอ้างแยกอีกเรื่องว่า curve **P-256** ถูก break ในทางปฏิบัติแล้ว (P-256 เป็นคนละ curve กับ secp256k1 ที่ Bitcoin ใช้)
- ทีมงานไม่สามารถเปิดดูโพสต์ต้นฉบับบน X ได้โดยตรง ข้อความข้างบนจึงอ้างจากรายงานของสื่อ

### Polynomial time คืออะไร

ในทฤษฎีความซับซ้อน เราไม่วัดความเร็วเป็นวินาที แต่ดูว่า **จำนวนขั้นตอนโตเร็วแค่ไหนเมื่อ input ใหญ่ขึ้น** ให้ `n` คือขนาดของ input เป็นบิต

- **Polynomial time** คือใช้ขั้นตอนไม่เกินราว `n^k` สำหรับค่าคงที่ `k` บางตัว เช่น `n`, `n^2`, `n^3` ถ้า input ใหญ่ขึ้นสองเท่า เวลาก็เพิ่มขึ้นเป็นจำนวนเท่าคงที่ (เช่น `n^3` ช้าลง 8 เท่า)
- **Exponential time** คือใช้ขั้นตอนราว `2^n` แค่เพิ่ม input 1 บิต เวลาก็เพิ่มเป็นสองเท่า

ตัวเลขเปรียบเทียบ:

```
n = 10     n^2 = 100       n^3 = 1,000       2^n = 1,024
n = 50     n^2 = 2,500     n^3 = 125,000     2^n ≈ 1.1 × 10^15
n = 100    n^2 = 10,000    n^3 = 1,000,000   2^n ≈ 1.3 × 10^30
```

แถวสุดท้ายคือที่มาของตัวเลขในกรอบสรุปข้างบน: 10^6 ขั้นตอน ÷ 10^9 ขั้นตอนต่อวินาที = 1 มิลลิวินาที ส่วน 1.3 × 10^30 ÷ 10^9 ≈ 1.3 × 10^21 วินาที หรือราว 4 × 10^13 ปี (อายุจักรวาลประมาณ 1.38 × 10^10 ปี)

> **สรุปสั้นๆ:** ให้คอมพิวเตอร์ที่ทำงานได้พันล้านขั้นตอนต่อวินาทีแก้โจทย์ขนาด `n = 100` ถ้าใช้ algorithm แบบ polynomial (`n^3`) จะเสร็จใน **ประมาณ 1 มิลลิวินาที** แต่ถ้าใช้ algorithm แบบ exponential (`2^n`) จะใช้เวลา **ราว 40 ล้านล้านปี** ซึ่งนานกว่าอายุจักรวาลเกือบ 3,000 เท่า นี่คือเหตุผลที่นักทฤษฎีใช้ "polynomial time" เป็นนิยามของคำว่า **"แก้ได้อย่างมีประสิทธิภาพ"**

**ตัวอย่างกับ RSA:** `n` คือจำนวน **บิต** ของตัวเลข ไม่ใช่ค่าของตัวเลข RSA-2048 จึงมี `n = 2048` วิธีแยกตัวประกอบแบบลองหารไปเรื่อยๆ ต้องลองถึง √N ซึ่งประมาณ `2^1024` ครั้ง เป็น exponential ใน `n` algorithm ที่ดีที่สุดบนคอมพิวเตอร์ธรรมดา (General Number Field Sieve) เร็วกว่านั้นมาก แต่ก็ยังไม่ใช่ polynomial ส่วน Shor's algorithm บน quantum computer เป็น polynomial ใน `n`

**ข้อจำกัด:** polynomial ไม่ได้แปลว่าเร็วในทางปฏิบัติเสมอไป `n^100` ก็นับเป็น polynomial แต่ที่ `n = 2048` จะได้ `2048^100 = 2^1100` ขั้นตอน ซึ่ง **ช้ากว่าการลองหารแบบ brute force (`2^1024`) เสียอีก** นี่คือความหมายของคำว่า "galactic" ในโพสต์ของ Shkreli

### P, BQP และ P = BQP แปลว่าอะไร

- **P** คือกลุ่มโจทย์ที่คอมพิวเตอร์ธรรมดาแก้ได้ใน polynomial time หรือพูดง่ายๆ คือ "แก้ได้อย่างมีประสิทธิภาพ"
- **BQP** (Bounded-error Quantum Polynomial time) คือกลุ่มโจทย์ที่ **quantum computer** แก้ได้ใน polynomial time โดยยอมให้ตอบผิดได้ด้วยความน่าจะเป็นต่ำๆ
- เรารู้แน่นอนอยู่แล้วว่า **P ⊆ BQP** เพราะ quantum computer จำลองคอมพิวเตอร์ธรรมดาได้
- **P = BQP** คือการบอกว่าทิศกลับก็จริงด้วย: ทุก quantum algorithm จำลองบนคอมพิวเตอร์ธรรมดาได้ใน polynomial time ซึ่งแปลว่า quantum computer **ไม่มีข้อได้เปรียบแบบ exponential** สำหรับ decision problem เลย

### ผลพลอยได้: P = BPP

> **สรุปสั้นๆ:** ถ้า P = BQP จริง จะได้ข้อสรุปแถมมาอีกข้อว่า **"การใช้เลขสุ่มไม่ได้ช่วยให้คอมพิวเตอร์แก้โจทย์ยากๆ ได้"** ข้อนี้ไม่ใช่เรื่องน่าตกใจ เพราะนักทฤษฎีส่วนใหญ่เชื่อแบบนี้อยู่แล้ว

**คอมพิวเตอร์ที่โยนเหรียญได้ (BPP)**

บาง algorithm ใช้ **เลขสุ่ม** ช่วยทำงาน เหมือนให้คอมพิวเตอร์โยนเหรียญระหว่างคำนวณ ตัวอย่างที่ใช้กันทุกวันคือการเช็กว่าเลขใหญ่ๆ เป็นจำนวนเฉพาะหรือไม่ (ใช้ตอนสร้าง key ของ RSA) วิธี Miller-Rabin จะสุ่มเลขมาทดสอบ แต่ละรอบมีโอกาสถูกหลอกได้ไม่เกิน 1 ใน 4 ถ้าทำซ้ำ 50 รอบ โอกาสผิดจะเหลือไม่เกิน 1 ใน 10^30 ซึ่งน้อยกว่าโอกาสที่ฮาร์ดแวร์จะพังระหว่างคำนวณเสียอีก

กลุ่มโจทย์ที่แก้ได้เร็วด้วยวิธีนี้ (เร็วแบบ polynomial time และตอบถูกเกือบแน่นอน) เรียกว่า **BPP** (Bounded-error Probabilistic Polynomial time)

**เรียงความเก่งของคอมพิวเตอร์ 3 แบบ**

```
คอมพิวเตอร์ธรรมดา  ≤  คอมพิวเตอร์ธรรมดา + เหรียญ  ≤  quantum computer
       P           ⊆             BPP              ⊆        BQP
```

- **ขั้นแรก:** คอมพิวเตอร์ที่มีเหรียญ ก็เลือกไม่โยนเหรียญได้ จึงทำทุกอย่างที่คอมพิวเตอร์ธรรมดาทำได้
- **ขั้นที่สอง:** quantum computer สร้างเลขสุ่มได้เอง (วัดค่า qubit ที่อยู่ในสถานะ 50/50) จึงทำทุกอย่างที่คอมพิวเตอร์มีเหรียญทำได้

**ถ้าหัวกับท้ายเท่ากัน ตรงกลางก็ต้องเท่าด้วย**

เปรียบเหมือนคนสามคนยืนเรียงจากเตี้ยไปสูง ถ้าคนเตี้ยสุดกับคนสูงสุดสูงเท่ากัน คนตรงกลางก็ต้องสูงเท่ากันด้วย ถ้า P = BQP จริง BPP ที่อยู่ตรงกลางก็ต้องเท่ากับ P:

```
P ⊆ BPP ⊆ BQP = P   →   P = BPP
```

**แปลว่าอะไร**

ทุกโจทย์ที่แก้ได้เร็วด้วยการโยนเหรียญ ก็มีวิธีแก้ได้เร็ว **โดยไม่ต้องโยนเหรียญ** เลขสุ่มอาจยังทำให้ algorithm เขียนง่ายขึ้น หรือเร็วขึ้นบ้าง แต่ไม่ได้เปลี่ยนโจทย์ที่ "ยากจนทำไม่ได้" ให้กลายเป็นโจทย์ที่ "ทำได้"

ตัวอย่างจริงคือการเช็กจำนวนเฉพาะข้างบน เป็นเวลาหลายสิบปีที่วิธีเร็วต้องใช้เลขสุ่ม จนปี 2002 มีคนค้นพบวิธีที่เร็วโดยไม่ต้องสุ่มเลย (AKS) แม้ในทางปฏิบัติคนยังใช้ Miller-Rabin เพราะเร็วกว่า

**ทำไมข้อนี้ไม่น่าตกใจ**

นักทฤษฎีส่วนใหญ่เชื่ออยู่แล้วว่า P = BPP ในปี 1997 Impagliazzo และ Wigderson พิสูจน์ว่าข้อนี้จะเป็นจริง ถ้าข้อสันนิษฐานอีกข้อหนึ่ง (เรื่อง circuit lower bound) ที่คนส่วนใหญ่เชื่อว่าจริงนั้นจริง ส่วนที่น่าตกใจจริงๆ คือ P = BQP ซึ่งแปลว่า quantum computer ไม่ได้เก่งกว่าคอมพิวเตอร์ธรรมดาในแง่นี้

### ทำไมถึงกระทบ cryptography

[Shor's algorithm](/2026-12-05-shors-algorithm-explained) (1994) แก้ **integer factorization** และ **discrete logarithm** (รวม elliptic-curve discrete log) ได้ใน polynomial time บน quantum computer ปัญหาพวกนี้จึงอยู่ใน BQP ถ้า P = BQP ปัญหาเหล่านี้ก็จะอยู่ใน P ด้วย คือแก้ได้บน **คอมพิวเตอร์ธรรมดา** โดยไม่ต้องรอ quantum computer ขนาดใหญ่

ซึ่งแปลว่า RSA, Diffie-Hellman, ECDH, ECDSA (รวม P-256 และ secp256k1) จะไม่ปลอดภัยในทางทฤษฎี (อ่านพื้นฐานได้ที่ [RSA, ECC และ ECDSA: ทำงานยังไง](/2026-12-04-rsa-and-ecc-explained))

### "Galactic" algorithm คืออะไร

**Galactic algorithm** คือ algorithm ที่ถูกต้องในทางทฤษฎีและเป็น polynomial time แต่ exponent หรือค่าคงที่ใหญ่มากจนใช้งานจริงไม่ได้ เช่น O(n^100) ถ้าคำกล่าวอ้างเป็นจริง ก็แปลว่า **ตอนนี้ยังไม่มีอะไรพังในทางปฏิบัติ** จนกว่าจะมีคนทำให้ algorithm เร็วขึ้นมาก ซึ่งโพสต์ที่สองของ Shkreli อ้างว่า "ไม่น่าจะอยู่แบบนี้นาน" แต่ข้อนี้เป็นการคาดการณ์ ไม่ใช่ข้อเท็จจริง

### สถานะ ณ 5 ธ.ค. 2026

- **ยังไม่มี proof หรือ paper** เผยแพร่ ทั้งบน arXiv และที่อื่น Interesting Engineering เขียนว่านักวิจัย "have yet to see a published proof or independently verified evidence"
- **OpenAI และหน่วยข่าวกรองสหรัฐยังไม่ยืนยัน** และตาม Interesting Engineering OpenAI ไม่ได้ตอบคำถามของ Financial Times

### รายงานที่ยังไม่ได้ตรวจสอบ

ข้อมูลต่อไปนี้มาจากสื่ออื่นที่ทีมงานยังเปิดอ่านต้นฉบับไม่ได้ จึงถือว่า **ยังไม่ยืนยัน**:

- มีรายงานว่าข่าวลือนี้เริ่มก่อนโพสต์ของ Shkreli โดยโยงกับ **workshop ปิดที่ MIT** และนักวิจัยจาก Google (Tarun Kathuria) เขียนเมื่อ 26 พ.ย. ว่า "It's not been proven at MIT" ([AppleScoop](https://applescoop.org/story/p-equals-bqp-rumor-mit-workshop-quantum-computers-explained))
- มีรายงานของ **Financial Times** ว่า OpenAI และ Anthropic แชร์ข้อค้นพบด้าน encryption ที่ยังไม่เปิดเผยกับเจ้าหน้าที่รัฐสหรัฐแบบส่วนตัว ([Binance Square](https://www.binance.com/en/square/post/395375321785276)) **รายงานนี้เป็นคนละเรื่องกับ P = BQP** และไม่ได้บอกว่าข้อค้นพบนั้นคืออะไร (ดูบริบทได้ที่ [Joint statement เรื่อง Post-Quantum Cryptography](/2026-12-04-post-quantum-joint-statement))
- สื่อบางแห่งลงวันที่ของข่าวลือต่างกัน บางแห่งว่าเริ่มกลางเดือน พ.ย. บางแห่งนับจากโพสต์ 4 ธ.ค.

### อย่าสับสนกับ PostBQP = PP

มีรายงานว่าเมื่อปลาย พ.ย. มีการ merge proof ที่ตรวจด้วย Lean ของทฤษฎีบท **PostBQP = PP** (ของ Scott Aaronson ปี 2004) ข้อนี้เป็นผลลัพธ์ที่รู้กันมานานแล้ว และ **ไม่ได้บอกอะไรเกี่ยวกับ P กับ BQP** แต่ชื่อที่คล้ายกันอาจทำให้สับสนได้

## 2. Effect

### ความน่าเชื่อถือของคำกล่าวอ้าง

- นักทฤษฎีความซับซ้อน (complexity theorist) ส่วนใหญ่ **เชื่อว่า P ≠ BQP** เพราะเชื่อกันว่า factoring ไม่อยู่ใน P มีคนพยายามหา classical algorithm สำหรับ factoring มาหลายสิบปีแล้วไม่สำเร็จ
- แต่นั่นเป็น **ความเชื่อ ไม่ใช่ทฤษฎีบท** ยังไม่มีใครพิสูจน์ได้ว่า P ≠ BQP และการพิสูจน์ข้อนี้จะได้ P ≠ PSPACE ตามมาด้วย ซึ่งเกินกำลังของเทคนิคปัจจุบันมาก ดังนั้น P = BQP **ไม่ได้เป็นไปไม่ได้ในทางคณิตศาสตร์** แต่ถ้าจริงจะเป็นเรื่องช็อกวงการ
- ข่าวนี้มาจากแหล่งเดียว อ้างแหล่งข่าวนิรนาม และขัดกับความคาดหวังของผู้เชี่ยวชาญส่วนใหญ่ ผลลัพธ์จริงระดับนี้น่าจะออกมาเป็น paper บน arXiv หรือ proof ที่ตรวจด้วยเครื่อง (เช่น Lean) ให้ผู้เชี่ยวชาญตรวจสอบได้

### ถ้าเป็นจริง: crypto ที่ได้รับผลกระทบ

- **กระทบโดยตรง:** RSA, Diffie-Hellman, ECDH, ECDSA, EdDSA ซึ่งคือ public-key crypto เกือบทั้งหมดที่ใช้อยู่ทุกวันนี้ (HTTPS, SSH, ลายเซ็นซอฟต์แวร์, Bitcoin, Ethereum)
- **แต่ถ้า algorithm ยัง galactic อยู่** ก็ยังไม่มีใครใช้มันโจมตีได้จริง ความเสี่ยงในทางปฏิบัติขึ้นอยู่กับว่า algorithm จะเร็วขึ้นได้แค่ไหน

### ถ้าเป็นจริง: crypto ที่ไม่ได้รับผลกระทบโดยตรง

- **Post-quantum cryptography** (lattice / LWE เช่น ML-KEM, ML-DSA และ hash-based signature เช่น SLH-DSA) ถูกออกแบบมาให้ทนต่อ quantum computer อยู่แล้ว P = BQP **เพียงอย่างเดียว** จึงไม่ได้ break พวกนี้ คำว่า "most cryptography will be affected" ในโพสต์จึงดูเกินจริง
- **Symmetric crypto** (AES) และ hash (SHA-2, SHA-3) ก็ไม่ได้ถูก break จาก P = BQP โดยตรง
- Interesting Engineering ระบุว่ามี assessment ที่แชร์กันออนไลน์ (ไม่ระบุผู้เขียน) ให้เหตุผลแบบเดียวกันว่า P = BQP ไม่ break LWE, hash-based และ lattice-based บางแบบ

### ผลต่อ quantum computing

- ถ้า P = BQP จริง quantum computer จะเสียจุดขายหลักเรื่อง exponential speedup สำหรับ decision problem
- แต่ quantum advantage แบบ **sampling** (เช่น random circuit sampling, BosonSampling) เป็นคนละเรื่อง และไม่จำเป็นต้องหายไป (ตาม Interesting Engineering)

### คนทั่วไปและ developer ควรทำอะไร

- **ยังไม่ต้องตื่นตระหนก** เพราะยังไม่มีหลักฐาน
- สิ่งที่ควรทำไม่ว่าข่าวนี้จะจริงหรือไม่ ก็คือสิ่งเดียวกับที่ทำอยู่แล้ว: ย้ายไป **post-quantum cryptography** และออกแบบให้มี **crypto agility** เพราะ PQC ไม่ได้พึ่งความยากของ factoring หรือ discrete log
- บทความนี้จะอัปเดตเมื่อมี paper, proof หรือคำยืนยัน/ปฏิเสธอย่างเป็นทางการ

## 3. Reference

**Primary sources**
- [Martin Shkreli (@MartinShkreli) บน X: โพสต์ต้นฉบับ](https://x.com/MartinShkreli/status/2128941103760220336) (ทีมงานเปิดอ่านโดยตรงไม่ได้)
- [Complexity Zoo: BQP](https://complexityzoo.net/Complexity_Zoo:B#bqp)
- [Peter Shor: Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer (arXiv)](https://arxiv.org/abs/quant-ph/9508027)
- [Scott Aaronson: Quantum Computing, Postselection, and Probabilistic Polynomial-Time (arXiv)](https://arxiv.org/abs/quant-ph/0412187)

**News & analysis**
- [Interesting Engineering: Unverified OpenAI P=BQP claim: Could normal computers crack Bitcoin?](https://interestingengineering.com/ai-robotics/openai-p-bqp-unverified-claim-bitcoin-quantum-security)
- [Nacionale: What is P=BQP? What Martin Shkreli's unconfirmed OpenAI claim would mean for encryption](https://www.nacionale.com/en/articles/what-is-p-bqp-martin-shkreli-openai-claim-encryption-explained)
- [FourWeekMBA: Did OpenAI Find a P=BQP Algorithm? What's Verified So Far](https://fourweekmba.com/ai-did-openai-find-a-p-bqp-algorithm-whats-verified-so-far/)
- [AppleScoop: P = BQP rumor: what it would mean for quantum computers](https://applescoop.org/story/p-equals-bqp-rumor-mit-workshop-quantum-computers-explained)
- [Binance Square: OpenAI, Anthropic Shared Encryption Findings; Shkreli Claims P=BQP Proof](https://www.binance.com/en/square/post/395375321785276)

**Social**
- [Martin Shkreli (@MartinShkreli)](https://x.com/MartinShkreli/status/2128941103760220336)
