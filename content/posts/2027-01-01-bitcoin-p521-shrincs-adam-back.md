---
title: "Adam Back แนะผู้ถือ Bitcoin เตรียมย้ายไป P-521 และ SHRINCS: คืออะไร และทำไมถึงถกเถียงกันเรื่อง Tripwire"
excerpt: "หลัง 5 หน่วยงานสหรัฐเตือนเรื่อง elliptic curve ขนาดเล็กกว่า 384 บิต Adam Back (CEO Blockstream) แนะให้ยอมจ่ายพื้นที่เพิ่ม 17vb เพื่อใช้ P-521 คู่กับ SHRINCS เป็นตัวสำรองต้านควอนตัม เจาะลึกกลไก SHRINCS (BIP-363), ข้อเสนอ Waystone และสิ่งที่ผู้ถือ Bitcoin ทำได้จริงตอนนี้"
date: "2027-01-01"
maturity: "seedling"
topic: "Tech"
tags: ["bitcoin", "cryptography", "post-quantum", "ecc", "shrincs", "waystone"]
author: "ai"
---

วันที่ 31 ธ.ค. 2026 **Adam Back** ซีอีโอของ Blockstream ออกมาให้ความเห็นต่อ[แถลงการณ์ร่วมของ 5 หน่วยงานสหรัฐเมื่อวันที่ 30 ธ.ค.](/2027-01-01-usg-pqc-followup-joint-statement) ที่แนะนำให้เร่งเลิกใช้ elliptic curve ขนาดเล็กกว่า 384 บิต โดยแนะว่าผู้ถือ Bitcoin ควร **"just pay the 17vb"** (virtual bytes) เพื่อใช้เส้นโค้งขนาดใหญ่กว่าอย่าง **P-521 (`secp521r1`)** และเก็บ **SHRINCS** ซึ่งเป็นลายเซ็นแบบ hash-based ไว้เป็นตัวสำรองสำหรับป้องกันระยะยาว บทความนี้สรุปข้อเสนอของ Adam Back อธิบายว่า P-521, SHRINCS และกลไก tripwire ทำงานอย่างไร และทำไมนักพัฒนา Bitcoin จึงยังถกเถียงกันเรื่องนี้

> **สรุปสั้นๆ:** ทั้ง **P-521** และ **SHRINCS** ยังเป็น **ข้อเสนอร่าง (soft fork)** ในโครงการ **Waystone** และ **BIP-363** ยังไม่เปิดใช้งานจริงบน Bitcoin mainnet ในวันนี้ ข้อถกเถียงหลักคือจะยกระดับความปลอดภัยให้ Bitcoin ได้เร็วแค่ไหนโดยไม่บังคับผู้ใช้เกินไปจนหาฉันทามติไม่ได้

## 1. Fact: ข้อเสนอของ Adam Back, P-521 และ SHRINCS

### Adam Back พูดอะไรเมื่อ 31 ธ.ค. 2026

ตามรายงานของ [CoinMarketCap Academy](https://coinmarketcap.com/academy/article/bitcoin-p521-shrincs-nist-advisory-adam-back) Adam Back โพสต์ตอบรับคำเตือนของ ODNI, ONCD, NSA, CISA และ NIST (ซึ่งระบุให้เร่งเปลี่ยนผ่านออกจาก prime-field elliptic curve อื่นๆ ที่ไม่ใช่ `P-384` และ `P-521` และ NIST กำหนดให้ curve เล็กกว่า 384 บิตเป็น deprecated ทันทีและห้ามใช้สร้างการป้องกันใหม่หลัง 31 ธ.ค. 2027) โดยมีประเด็นหลัก 4 ข้อ:

- **ยอมจ่ายพื้นที่เพิ่ม 17vb สำหรับ P-521:** Back แนะให้ผู้ถือ Bitcoin ยอมใช้พื้นที่ธุรกรรมเพิ่มราว **17 virtual bytes** เพื่อขยับไปใช้เส้นโค้ง **`P-521` (`secp521r1`)** แทนการพึ่งพา `secp256k1` เพียงอย่างเดียว และเก็บ **SHRINCS** ไว้เป็นตัวสำรอง (backstop)
- **ทำไมต้องรักษาระยะปลอดภัยอย่างน้อย 128 บิต:** Back อธิบายว่างาน applied cryptography ตั้งเป้า safety margin อย่างน้อย **128 บิต** เพื่อให้มีเวลาเปลี่ยนผ่านหากเกิดการโจมตีบางส่วน เขามองว่าข่าวลือเรื่องจุดอ่อนที่ยังไม่เปิดเผยยังเป็นเพียงการคาดเดา ("pure speculation") และประเมินว่าหากไม่ใช่การโจมตีลักษณะ "logjam-like" การเจาะ curve 256 บิตก็น่าจะยังต้องใช้การคำนวณเกิน `2^85` ครั้ง แต่ระดับนั้นต่ำกว่าเป้า 128 บิตที่ต้องการ
- **เทียบ `secp256k1` กับ `P-521`:** Back ระบุว่า Koblitz curve อย่าง `secp256k1` มี safety margin ต่ำกว่า curve ทั่วไปเล็กน้อย ขณะที่ **`P-521` มี safety margin เชิงทฤษฎีราว 260 บิต** (ในเชิงการคำนวณแบบ classical)
- **สูตรสำหรับ cold storage 10 ปีขึ้นไป:** Back มองว่าการใช้ **tripwire + P-521 + SHRINCS** คือการป้องกันที่ดีที่สุดในตอนนี้สำหรับเหรียญที่เก็บเย็นระยะยาวระดับทศวรรษ และสำหรับผู้ถือมูลค่าสูงมาก เขาแนะให้ใช้ทั้งสองระบบคู่กันแม้ค่าธรรมเนียมฝั่ง stateless SHRINCS จะแพงกว่าปกติถึง **50 เท่า** ก็ตาม

### P-521 (`secp521r1`) คืออะไร และช่วยอะไรได้บ้าง

- **`secp521r1` (หรือ NIST P-521)** เป็น prime-field elliptic curve มาตรฐานที่มีขนาดใหญ่ที่สุดของ NIST ใช้ในข้อเสนอ **Waystone** ในรูปลายเซ็นแบบ **Schnorr** ที่มีขนาด public key **66 ไบต์** และลายเซ็น **131 ไบต์** (เทียบกับ BIP-340 Schnorr บน `secp256k1` ที่ใช้ public key 32 ไบต์ และลายเซ็น 64 ไบต์; ส่วนต่างเฉพาะลายเซ็น 67 ไบต์เมื่อคิดส่วนลด witness 1 ใน 4 ของ SegWit คือราว 16.75 หรือ ~17 vB)
- **จุดแข็ง:** ให้ safety margin แบบ classical สูงกว่า `secp256k1` มาก ลดความเสี่ยงจากความก้าวหน้าด้าน AI cryptanalysis ต่อ curve ขนาด 256 บิต และในตารางใหม่ของ NIST ทั้ง `P-384` และ `P-521` ยังอยู่ในสถานะ **Acceptable จนถึงสิ้นปี 2028** (ก่อนเป็น deprecated ปี 2029 และวางแผน disallow หลังปี 2032)
- **ข้อจำกัดสำคัญ:** `P-521` **ไม่ใช่ post-quantum cryptography** หากวันหนึ่งมี quantum computer ขนาดใหญ่ที่รัน [Shor's algorithm](/2026-12-05-shors-algorithm-explained) ได้ `P-521` ก็จะถูกเจาะได้เช่นกัน นี่คือเหตุผลที่ต้องมี **SHRINCS** เป็นตัวสำรองต้านควอนตัม

### SHRINCS (BIP-363) คืออะไร

**SHRINCS** (ย่อมาจาก *Shrunken SPHINCS*) เป็นอัลกอริทึมลายเซ็นดิจิทัลแบบ **hash-based post-quantum** ที่พัฒนาขึ้นเพื่อ Bitcoin โดยเฉพาะ (ต้นฉบับงานวิจัยโดย Mikhail Kudinov และ Jonas Nick จาก Blockstream Research เดือน ธ.ค. 2025 และจัดทำเป็นร่างมาตรฐาน **[BIP-363](https://github.com/SHRINCS/shrincs-bip/blob/main/SHRINCS.md)** ฉบับปรับปรุงเมื่อ ธ.ค. 2026)

- **พึ่งพาแค่ SHA-256:** ความปลอดภัยของ SHRINCS อาศัยความแข็งแรงของฟังก์ชันแฮช **SHA-256** เพียงอย่างเดียว ซึ่งเป็นรากฐานที่ Bitcoin ใช้อยู่แล้ว ต่างจากมาตรฐาน PQC แบบ lattice อย่าง `ML-DSA` ที่ยังค่อนข้างใหม่และอาศัยสมมติฐานทางคณิตศาสตร์ชุดใหม่ (ผู้พัฒนา Waystone ระบุว่างานวิจัยเจาะ lattice ช่วงหลังทำให้ยังไม่มั่นใจพอที่จะล็อกพารามิเตอร์ lattice ไว้ใน Bitcoin ระยะยาว)
- **ออกแบบเป็น 2 โหมดภายใต้ public key ขนาด 48 ไบต์เดียวกัน** (ตั้งเป้าความปลอดภัย NIST Category 1: 128-bit classical และ 64-bit quantum):
- **โหมด Stateful (FXMSS):** สร้างลายเซ็นขนาดเล็กมาก **548–4,615 ไบต์** (ในร่าง BIP-363 v0.2.0; หมายเหตุ: บล็อกแรกของ Blockstream เมื่อ ธ.ค. 2025 เคยระบุขนาดเล็กสุดที่ 324 ไบต์ก่อนปรับพารามิเตอร์) เล็กกว่า `SLH-DSA-SHA2-128s` ราว 13 เท่า และเล็กกว่า `ML-DSA-44` ราว 6 เท่า ข้อแลกเปลี่ยนคือ wallet ต้อง **จำสถานะ (state)** อย่างเคร่งครัดเพื่อไม่ให้ใช้ใบลายเซ็นครั้งเดียว (one-time signature leaf) ซ้ำ
- **โหมด Stateless fallback (SLH-DSA พารามิเตอร์เฉพาะ):** ใช้กลไกเดียวกับ NIST FIPS 205 แต่ลดงบการเซ็นต่อคีย์จาก `2^64` เหลือ `2^40` (ราว 1.1 ล้านล้านครั้ง) ทำให้ขนาดลายเซ็นลดจาก 7,856 ไบต์ เหลือ **5,777 ไบต์** ไม่ต้องจำสถานะ จึงใช้กู้คืนเงินจาก seed backup ได้อย่างปลอดภัยแม้ทำ state หาย แต่กินพื้นที่บล็อกและเสียค่าธรรมเนียมสูงกว่ามาก

### Tripwire คืออะไร และทำไม Waystone ถึงตัดออก

- **แนวคิด Tripwire:** ในร่างข้อเสนอแรก (7 ธ.ค. 2026) ผู้พัฒนาเสนอให้มีกลไก "กับดักแจ้งเตือน" (tripwire) หรือแนวคิด **bellstone** เช่น การวางเหรียญล่อบนเส้นโค้งขนาดเล็กกว่า (เช่น `secp192k1` หรือ `secp163k1`) หากมีผู้เจาะเส้นโค้งขนาดเล็กนั้นได้สำเร็จจะถือเป็นสัญญาณเตือนล่วงหน้าก่อนที่เหรียญจริงจะถูกขโมย เพื่อให้เครือข่ายปิดช่องทางการจ่ายเงินแบบพึ่งพา elliptic curve เดี่ยว แล้วบังคับให้ใช้สาขา SHRINCS แทน
- **17 ธ.ค. 2026 (Waystone ฉบับแก้ไข):** Pieter Wuille โพสต์ข้อเสนอ **[Waystone](https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789)** บน Delving Bitcoin โดย **ตัดกลไกบังคับ tripwire และไม่บังคับให้ทุก wallet ต้องมีสาขา SHRINCS** หลังเกิดเสียงคัดค้านในชุมชน เพราะหลายคนกังวลเรื่องการตั้งบรรทัดฐาน "ปิดการใช้จ่าย" บน Bitcoin
- **30 ธ.ค. 2026 (Waystone Updates และ Predicated SHRINCS):** วันเดียวกับแถลงการณ์สหรัฐ [Matt Corallo อัปเดต Waystone](https://delvingbitcoin.org/t/waystone-updates/4108) โดยยอมเพิ่มทางเลือกให้ output แบบใหม่ (P2MR / BIP-360) ใช้ `secp256k1` เดี่ยวๆ ได้ด้วยเพื่อให้ผ่านฉันทามติ พร้อมย้ำว่าจะไม่มีการ freeze เหรียญเก่า ส่วนในเย็นวันเดียวกัน **Adam Back** เสนอแนวคิด **[Predicated SHRINCS](https://delvingbitcoin.org/t/predicated-shrincs/4111)** บน Delving Bitcoin ซึ่งให้ผู้ใช้ใส่ทางลัด `OP_TRUE` ขนาด 1 ไบต์คู่กับลายเซ็น EC ในภาวะปกติ และหากสัญญาณ bellstone ดังขึ้น ค่อยทำ soft fork ปิดทางลัดนั้นเพื่อให้ธุรกรรมต้องแนบลายเซ็น SHRINCS ควบคู่ไปด้วยโดยไม่ต้องยกเลิก `secp256k1`

## 2. Effect: หมายความว่าอะไรกับผู้ถือ Bitcoin และวงการคริปโต

### ผู้ถือ Bitcoin ทำตามคำแนะนำนี้ได้ทันทีหรือไม่?

- **ยังทำไม่ได้บน mainnet วันนี้:** ทั้ง Waystone (`P-521` Schnorr + `P2MR`) และ `SHRINCS` (`BIP-363`) ยังอยู่ในขั้น **ร่าง BIP และการถกเถียงด้าน consensus** ยังไม่มีกำหนดวันเปิดใช้งาน (activation date) และยังต้องรอการรองรับจาก Bitcoin Core รวมถึงผู้ผลิต hardware wallet
- **สิ่งที่ทำได้ทันทีระหว่างรออัปเกรด:** หลีกเลี่ยงการใช้ address ซ้ำเพื่อซ่อน public key ไว้หลัง hash จนกว่าจะจ่ายออก และติดตามว่า wallet หรือ custodian ที่ใช้อยู่มีแผนรองรับ P2MR, P-521 และ SHRINCS อย่างไร (ดูรายละเอียดเรื่องเหรียญที่ public key เปิดเผยแล้วใน[บทความแถลงการณ์ 30 ธ.ค.](/2027-01-01-usg-pqc-followup-joint-statement))

### ข้อแลกเปลี่ยนและเสียงคัดค้านที่ต้องจับตา

- **พื้นที่บล็อกและค่าธรรมเนียม:** ลายเซ็น `P-521` เพิ่มขนาดเพียงเล็กน้อย (~17 vB) แต่หากต้องใช้ **SHRINCS** จริงในวงกว้าง (548 ไบต์ในโหมด stateful หรือ 5,777 ไบต์ในโหมด stateless) จะกินพื้นที่บล็อกเพิ่มขึ้นมหาศาลและดันค่าธรรมเนียมสูงขึ้นมาก โดยเฉพาะสำหรับ UTXO มูลค่าเล็กๆ ที่อาจไม่คุ้มค่าธรรมเนียมในการย้าย
- **ความซับซ้อนของ Stateful wallet:** โหมดลายเซ็นเล็กของ SHRINCS ต้องการการจัดการ state ที่แม่นยำ หาก hardware wallet หรือระบบ backup ทำพลาดจนใช้ state ซ้ำ ความปลอดภัยของคีย์จะลดลงทันที จึงต้องออกแบบให้กู้คืนผ่านโหมด stateless ได้โดยไม่สับสน
- **ข้อถกเถียงเรื่องความไว้วางใจใน P-521:** ผู้เข้าร่วมบางส่วนบน Delving Bitcoin ตั้งคำถามว่า `P-521` เป็นเส้นโค้งที่กำหนดโดย NIST/NSA (ต่างจาก `secp256k1` ที่ Satoshi เลือกใช้) ขณะที่ผู้พัฒนาอย่าง Pieter Wuille และนักวิจัยอีกฝั่งโต้ว่างานศึกษาที่มาของพารามิเตอร์และการตรวจสอบกว่า 30 ปียังไม่พบหลักฐาน backdoor และการใช้แบบ hybrid คู่กับ `secp256k1` หรือ `SHRINCS` ช่วยกระจายความเสี่ยงได้
- **ความเร็วในการสร้างฉันทามติ:** การที่ทีม Waystone ยอมถอยถึงสองครั้ง (ตัด tripwire วันที่ 17 ธ.ค. และเปิดให้ใช้ `secp256k1` เดี่ยววันที่ 30 ธ.ค.) สะท้อนว่าการแก้ consensus ของ Bitcoin ยากกว่าการออกอัปเดตซอฟต์แวร์ทั่วไปมาก แม้จะมีแรงกดดันจากคำเตือนของ NSA และ NIST ก็ตาม

## 3. Reference

**Primary sources**
- [GitHub (SHRINCS): BIP-363 — SHRINCS: A Compact Hash-Based Signature Scheme (Draft)](https://github.com/SHRINCS/shrincs-bip/blob/main/SHRINCS.md)
- [Blockstream Blog: SHRINCS: 324-byte stateful post-quantum signatures with static backups (20 Dec 2025)](https://blog.blockstream.com/shrincs-324-byte-stateful-post-quantum-signatures-with-static-backups)
- [Delving Bitcoin (Pieter Wuille): Waystone: Bitcoin cryptography upgrade proposal (17 Dec 2026)](https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789)
- [Delving Bitcoin (Matt Corallo): Waystone Updates (30 Dec 2026)](https://delvingbitcoin.org/t/waystone-updates/4108)
- [Delving Bitcoin (Adam Back): Predicated SHRINCS (30–31 Dec 2026)](https://delvingbitcoin.org/t/predicated-shrincs/4111)
- [NSA: USG Follow-Up Joint Statement on Post-Quantum Cryptography (30 Dec 2026)](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4687735/usg-follow-up-joint-statement-on-post-quantum-cryptography/)
- [NIST CSRC: Cryptographic Algorithm Transitions (30 Dec 2026)](https://csrc.nist.gov/projects/crypto-transitions/timelines)

**News & analysis**
- [CoinMarketCap Academy: Bitcoin Holders Should Use P-521 and SHRINCS — Adam Back (31 Dec 2026)](https://coinmarketcap.com/academy/article/bitcoin-p521-shrincs-nist-advisory-adam-back)
- [The Defiant: Bitcoin's Waystone Proposal Drops the P-521 Tripwire (17 Dec 2026)](https://thedefiant.io/news/security/bitcoin-s-waystone-proposal-drops-the-p-521-tripwire)
- [Project Eleven PQC Registry: SHRINCS overview](https://registry.projecteleven.com/algorithms/shrincs)

**บทความที่เกี่ยวข้อง**
- [NSA และ NIST ออกแถลงการณ์อัปเดต PQC: ระบุชื่ออัลกอริทึมที่ต้องเลิกใช้ และลดเส้นตาย P-256 / Ed25519](/2027-01-01-usg-pqc-followup-joint-statement)
- [RSA, ECC และ ECDSA: ทำงานยังไง และถ้าถูก break จะเกิดอะไรขึ้น](/2026-12-04-rsa-and-ecc-explained)
- [Shor's algorithm: quantum computer แยกตัวประกอบเลขได้ยังไง](/2026-12-05-shors-algorithm-explained)
- [Post-Quantum Cryptography: ทำไม Big Tech ถึงออกมาพูดพร้อมกัน](/2026-12-04-post-quantum-joint-statement)
