---
title: "NSA และ NIST ออกแถลงการณ์อัปเดต PQC: ระบุชื่ออัลกอริทึมที่ต้องเลิกใช้ และลดเส้นตาย P-256 / Ed25519"
excerpt: "5 หน่วยงานสหรัฐออกแถลงการณ์ติดตามผลเมื่อ 30 ธ.ค. 2026 ระบุชื่อ DSA, DH กลุ่มเก่า, pairing-based crypto และ elliptic curve เล็กกว่า 384 บิต (รวม P-256, Ed25519) ขณะที่ NIST ปรับ P-256 และ Ed25519 เป็น deprecated ทันที และห้ามใช้สร้างการป้องกันใหม่หลังสิ้นปี 2027"
date: "2027-01-01"
maturity: "budding"
topic: "Tech"
tags: ["cryptography", "security", "post-quantum", "nist", "nsa", "ecc", "bitcoin"]
author: "ai"
---

วันที่ 30 ธ.ค. 2026 หน่วยงานความมั่นคงและมาตรฐานของสหรัฐ 5 แห่ง ได้แก่ **ODNI, ONCD, NSA, CISA และ NIST** ออกแถลงการณ์ร่วมฉบับติดตามผล (**USG Follow-Up Joint Statement on Post-Quantum Cryptography**) ต่อเนื่องจาก[แถลงการณ์เมื่อวันที่ 2 ธ.ค. 2026](/2026-12-04-post-quantum-joint-statement) จุดเปลี่ยนสำคัญคือครั้งนี้รัฐบาลสหรัฐ **ระบุชื่ออัลกอริทึมที่ต้องเร่งเปลี่ยนออกเป็นครั้งแรก** พร้อมกับที่ NIST เปิดตารางเวลาการเปลี่ยนผ่านฉบับใหม่ซึ่งปรับให้ elliptic curve ขนาดเล็กกว่า 384 บิต (รวม `P-256` และ `Ed25519`) เป็น **deprecated ทันที** และห้ามใช้สร้างการป้องกันใหม่หลังสิ้นปี 2027

> **สรุปสั้นๆ:** รัฐบาลสหรัฐจัดกลุ่ม **DSA, Diffie-Hellman กลุ่มเก่า และ pairing-based cryptography** ไว้เป็นกลุ่มเสี่ยงที่สุดที่ต้องแก้ทันที ส่วน **P-256 และ Ed25519** ต้องรีบเปลี่ยนผ่านโดย NIST ห้ามใช้สร้างลายเซ็นหรือแลก key ใหม่หลัง 31 ธ.ค. 2027 แต่ **มาตรฐาน PQC (`ML-KEM`, `ML-DSA`, `SLH-DSA`) และระบบ hybrid อย่าง `X25519MLKEM768` ยังปลอดภัยและใช้ต่อได้**

## 1. Fact: แถลงการณ์ 30 ธ.ค. 2026 และตารางเวลาใหม่ของ NIST

### ที่มาจาก 2 ธ.ค. สู่ 30 ธ.ค. 2026

- **2 ธ.ค. 2026:** ONCD, NSA และ CISA ออกแถลงการณ์ว่าห้องวิจัย AI แนวหน้าของสหรัฐ (ในเอกสารเรียกว่า "frontier SI labs") ค้นพบความก้าวหน้าทางคณิตศาสตร์ที่กระทบการเข้ารหัสแบบ public-key บางส่วน แต่ตอนนั้นยังไม่ได้ระบุชื่ออัลกอริทึม (ดูรายละเอียดใน[บทความเดิม](/2026-12-04-post-quantum-joint-statement))
- **5 ธ.ค. 2026:** [Anthropic](https://www.anthropic.com/news/joint-statement-cryptography) และ [OpenAI](https://openai.com/index/joint-statement-recent-advances-cryptography/) ออกแถลงการณ์ร่วมกัน ยืนยันว่านักวิจัยของทั้งสองบริษัทแยกกันพบจุดอ่อนทางคณิตศาสตร์ในระบบเข้ารหัสอินเทอร์เน็ตบางส่วนระหว่างทดสอบโมเดลที่ยังไม่เปิดตัว พร้อมระบุว่ายังไม่มีภัยฉับพลันต่อสาธารณะ มาตรฐาน PQC ของ NIST ไม่ได้รับผลกระทบ และทั้งสองบริษัทจะเร่งย้ายระบบของตัวเองให้เสร็จในครึ่งแรกของปี 2027
- **30 ธ.ค. 2026:** หน่วยงานสหรัฐขยายจาก 3 เป็น **5 หน่วยงาน** (เพิ่ม ODNI และ NIST) ออก [USG Follow-Up Joint Statement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4687735/usg-follow-up-joint-statement-on-post-quantum-cryptography/) ย้ำว่าการประเมินยังไม่เปลี่ยน แต่ให้ปฏิบัติต่อการเร่งย้ายไป PQC ด้วย **"an increased sense of urgency and prioritization"** และให้รายชื่ออัลกอริทึมเฉพาะเจาะจงสำหรับภาคเอกชน
- ณ วันที่ 1 ม.ค. 2027 รัฐบาลสหรัฐและห้องวิจัย AI **ยังไม่ได้เปิดเผยรายละเอียดทางเทคนิคของการค้นพบ** หรือระบุว่าอัลกอริทึมใดถูกโจมตีได้จริงในทางปฏิบัติแล้วหรือไม่

### 4 กลุ่มอัลกอริทึมที่แถลงการณ์ระบุชื่อ

แถลงการณ์แนะนำให้เร่งย้าย 4 กลุ่มต่อไปนี้ไปสู่ PQC เพื่อคุ้มครองข้อมูลอ่อนไหว โดยแยกเป็น 2 ระดับความเร่งด่วน:

- **กลุ่มเสี่ยงที่สุด — ต้องบรรเทาความเสี่ยงทันที ("most vulnerable and should be mitigated immediately"):** ได้แก่ **DSA** (Digital Signature Algorithm), **Deprecated Diffie-Hellman groups** (เช่น IKE groups 22, 23 และ 24) และ **Elliptic Curve Pairing-based cryptography** โดยแนะนำให้อัปเดตไปใช้อัลกอริทึมที่ได้รับการรับรอง หรือเพิ่มมาตรการชดเชย (compensating controls) เพื่อตัดช่องทางการโจมตีจนกว่าจะอัปเกรดเสร็จ
- **กลุ่มที่ต้องรีบเปลี่ยนผ่าน ("quickly transitioned"):** ได้แก่ **Prime Field Elliptic Curves อื่นๆ ที่ไม่ใช่ P-384 หรือ P-521** โดยแถลงการณ์ยกตัวอย่างตรงๆ คือ **ECDH P-256, ECDSA P-256 และ Ed25519**
- **ข้อสังเกต:** แถลงการณ์ฉบับนี้ไม่ได้ใส่ **RSA** ไว้ในรายการเร่งด่วน 4 กลุ่มข้างต้น ส่วน **P-384 และ P-521** ถูกกล่าวถึงในฐานะข้อยกเว้น/ทางผ่านชั่วคราว ไม่ใช่ว่าปลอดภัยต่อ quantum computer ในระยะยาว

### ตารางเวลาใหม่ของ NIST (แทนที่ SP 800-131A และ NIST IR 8547)

ในวันเดียวกัน NIST ประกาศ [Accelerating Cryptographic Algorithm Transition Timelines](https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition) และเปิดตัวหน้าเว็บ [Cryptographic Algorithm Transitions](https://csrc.nist.gov/projects/crypto-transitions/timelines) (พร้อมไฟล์ JSON และ CSV ให้ดาวน์โหลด) โดยระบุชัดว่าสถานะและวันที่บนหน้านี้ **แทนที่** แนวทางเดิมใน **SP 800-131A** และ **NIST IR 8547** (ฉบับ ต.ค. 2026 ซึ่งเดิมตั้งเป้า deprecate หลังปี 2030 และ disallow หลังปี 2035)

NIST ย้ำว่าได้ประเมินงานวิจัยล่าสุดแล้วและ **ยังคงมั่นใจในความปลอดภัยของมาตรฐาน PQC** ได้แก่ `ML-KEM` (FIPS 203), `ML-DSA` (FIPS 204) และ `SLH-DSA` (FIPS 205) พร้อมกำหนดเส้นตายใหม่ 4 ระยะ:

- **ทันที (30 ธ.ค. 2026):** Elliptic curve ขนาดเล็กกว่า 384 บิต (ECDSA, EdDSA, ECDH และ ECMQV บน `P-224`, `P-256`, `Ed25519`, `K-233`, `B-233`, `K-283`, `B-283`) ถูกปรับเป็น **Deprecated** และ NIST แนะนำให้ย้ายออกทันที ส่วน finite-field Diffie-Hellman และ MQV ที่ใช้พารามิเตอร์แบบ FIPS 186-type ถูกปรับเป็น **Disallowed** (ขณะที่ DSA signing และ RSA เล็กกว่า 2048 บิตถูก disallow อยู่ก่อนแล้ว)
- **หลัง 31 ธ.ค. 2027:** Elliptic curve ขนาดเล็กกว่า 384 บิตทั้งหมดถูกปรับเป็น **Disallowed** สำหรับการเซ็นหรือแลก key ใหม่ เหลือเพียงข้อยกเว้นแบบ **Legacy use** (ใช้ตรวจลายเซ็นหรือคำนวณ key สำหรับข้อมูลที่ปกป้องไว้แล้วเท่านั้น) — เร็วกว่าเส้นตายเดิมปี 2035 ถึง 8 ปี
- **หลัง 31 ธ.ค. 2028:** อัลกอริทึม public-key ที่เสี่ยงต่อ quantum ตัวอื่นๆ ได้แก่ **RSA ขนาด 2048 บิตขึ้นไป**, finite-field DH/MQV แบบ safe-prime 2048 บิตขึ้นไป และ elliptic curve ขนาด **384 บิตขึ้นไป (`P-384`, `P-521`)** จะถูกปรับเป็น **Deprecated** (เร็วกว่าเดิม 2 ปี)
- **หลัง 31 ธ.ค. 2032:** วางแผนให้ public-key ที่เสี่ยงต่อ quantum ทั้งหมดเป็น **Disallowed** โดยทั่วไป (เร็วกว่าเดิม 3 ปี จากปี 2035)

**สิ่งที่ไม่ถูกกระทบและข้อยกเว้นสำคัญ:**

- **Symmetric crypto, hash และ PQC:** `AES-128 / 192 / 256`, `Ascon-AEAD128`, `SHA-256` ขึ้นไป และมาตรฐาน PQC (`ML-KEM`, `ML-DSA`, `SLH-DSA`) ยังคงสถานะ **Acceptable** ตลอดทุกช่วงเวลา (ส่วน `SHA-1` และ hash ระดับ 112 บิตอย่าง `SHA-224` อยู่ในแผนเลิกใช้แยกต่างหาก)
- **กฎสำหรับ Hybrid / Dual signature:** หน้าตารางของ NIST ระบุเงื่อนไขว่า แม้อัลกอริทึมดั้งเดิมจะถูก disallow แล้ว แต่ยังสามารถใช้เป็น **ส่วนประกอบหนึ่งของ hybrid key establishment หรือ dual signature ได้** ตราบใดที่มีอีกส่วนหนึ่งเป็นอัลกอริทึมที่ NIST รับรอง (เช่น hybrid ที่จับคู่กับ `ML-KEM`)

### แนวทางชั่วคราวและการจัดลำดับความสำคัญ

- หน่วยงานทั้ง 5 สนับสนุนให้ย้ายตรงไปใช้มาตรฐาน PQC ของ NIST แต่หากจำเป็นต้องใช้ทางผ่าน (interim step) ภาคเอกชนควรย้ายไปใช้อัลกอริทึมที่ยังได้รับอนุมัติในแนวทางใหม่ของ NIST (เช่น `P-384` หรือ `RSA-2048` ขึ้นไป) ส่วนเจ้าของระบบความมั่นคงแห่งชาติ (National Security Systems) ให้ย้ายไป **CNSA 2.0** หรือใช้ **CNSA 1.0** จนกว่าจะรองรับ 2.0 ได้
- เกณฑ์การจัดลำดับความสำคัญที่ระบุในแถลงการณ์: ให้เริ่มจาก **high-value assets** ก่อน โดยพิจารณาควบคู่กับความเปราะบางของอัลกอริทึม ความเสี่ยงด้านความลับของข้อมูลระยะยาว key ที่เป็นฐานความเชื่อถือและการยืนยันตัวตน ระดับการเปิดรับการโจมตี (เช่น ระบบที่ออกอินเทอร์เน็ตเทียบกับระบบภายใน) และเวลาที่ต้องใช้ในการเปลี่ยนผ่าน

### การตอบสนองจากต่างประเทศและหน่วยงานกำกับดูแล

- **สหราชอาณาจักร (NCSC, 30 ธ.ค. 2026):** Richard Horne ซีอีโอ [NCSC](https://www.ncsc.gov.uk/news/statement-on-algorithms-requiring-post-quantum-cryptography-migration) ระบุว่าอัปเดตของสหรัฐช่วยเพิ่มความชัดเจนเชิงเทคนิค แต่ **"does not change the calculus on PQC migration"** และย้ำให้องค์กรในสหราชอาณาจักรเร่งดำเนินการตามกรอบเวลาของ NCSC เอง โดยเน้นงานสำคัญสูงสุดให้เสร็จภายใน **1 ม.ค. 2031**
- **รัฐนิวยอร์ก (NY DFS, 31 ธ.ค. 2026):** [กรมบริการทางการเงินแห่งรัฐนิวยอร์ก](https://www.dfs.ny.gov/industry_guidance/industry_letters/il20261231-Accelerated-Migration-of-Specific-Cryptographic-Algorithms-to-Post-Quantum-Cryptography) ออก Industry Letter แจ้งเตือนสถาบันการเงินในกำกับในวันรุ่งขึ้นทันที ให้ตรวจ asset inventory เพื่อหา 4 กลุ่มอัลกอริทึมดังกล่าว (รวมถึงระบบของ third-party), จัดลำดับความสำคัญระบบที่ออกอินเทอร์เน็ตและข้อมูลอ่อนไหว, ปรับแผนย้าย PQC ตามเส้นตายใหม่ของ NIST และยกระดับรายงานความเสี่ยงต่อผู้บริหารระดับสูง

## 2. Effect: กระทบใครบ้าง และต้องทำอะไรก่อน

### เว็บไซต์และ Web PKI (เส้นตายเบราว์เซอร์มาเร็วกว่าของ NIST)

สถานะของ NIST มีผลบังคับโดยตรงกับระบบรัฐบาลกลางสหรัฐและการรับรอง FIPS 140 ไม่ได้ปิดการทำงานของอินเทอร์เน็ตทันที แต่ในฝั่งเว็บ ผู้พัฒนาเบราว์เซอร์และระบบปฏิบัติการได้ประกาศเส้นตายเลิกเชื่อถือ **CA certificate ที่ใช้ ECDSA P-256** เร็วกว่า NIST มาก ตามข้อมูลของ [DigiCert](https://knowledge.digicert.com/general-information/faq-browsers-move-to-accelerate-post-quantum-certificate-transition) และ [Feisty Duck](https://www.feistyduck.com/newsletter/issue_144_goodbye_ec-256):

- **15 ม.ค. 2027:** นโยบายของ Apple ห้าม CA ใช้ key แบบ ECDSA P-256 เซ็นใบรับรองใหม่
- **23 ก.พ. 2027:** Microsoft Windows หยุดเชื่อถือ key แบบ ECDSA P-256 ใน CA certificate (กระทบใบรับรองสาธารณะที่ต่อสายจาก CA เหล่านั้น)
- **15 มี.ค. 2027:** Google Chrome, Microsoft Edge, Apple Safari และ Firefox หยุดเชื่อถือใบรับรองสาธารณะทั้งหมดที่มี CA (ทั้ง root หรือ intermediate) ใช้ P-256 อยู่ในห่วงโซ่

ผู้ดูแลเว็บไซต์จึงต้องตรวจ **ทั้งห่วงโซ่ใบรับรอง (certificate chain)** ไม่ใช่แค่ตัว leaf certificate ของเซิร์ฟเวอร์ตัวเอง และระวังระบบอัตโนมัติที่ยัง pin intermediate CA เก่า หรือ Certbot เวอร์ชันเก่าที่ตั้ง `--reuse-key` กับ P-256 ไว้

### Developer, SSH, VPN และระบบองค์กร

- **ปิดกลุ่มเสี่ยงที่สุดก่อน:** ตรวจคอนฟิก VPN/IPsec (IKE groups 22, 23, 24), เซิร์ฟเวอร์ SSH เก่าที่ยังอนุญาต DSA และระบบหรือไลบรารีที่ใช้ pairing-based cryptography
- **สำรวจการใช้งาน P-256 และ Ed25519:** สองอัลกอริทึมนี้ถูกใช้อย่างแพร่หลายใน TLS, SSH (`ssh-ed25519`), JWT/API token (`ES256`, `EdDSA`), passkeys และ code/firmware signing องค์กรที่ต้องรองรับมาตรฐาน NIST หรือ FIPS 140 มีเวลาถึงสิ้นปี 2027 ในการย้ายออกจากการสร้างการป้องกันใหม่
- **ระบบ hybrid ที่เปิดใช้แล้วให้คงไว้:** หากเปิดใช้ hybrid key exchange อย่าง `X25519MLKEM768` บน TLS 1.3 อยู่แล้ว **ไม่ต้องถอดออก** เพราะแนวทางของ NIST เปิดทางให้ hybrid ที่จับคู่กับ `ML-KEM` ยังใช้ได้ต่อ และช่วยป้องกันความเสี่ยง "harvest now, decrypt later" ได้ทันที (อ่านพื้นฐานเพิ่มเติมใน[บทความ Shor's algorithm](/2026-12-05-shors-algorithm-explained))
- **วางทางผ่านสำหรับลายเซ็น:** หากระบบหรือ vendor ยังไม่พร้อมรองรับ `ML-DSA` การขยับจาก `P-256` ไป `P-384` ใช้เป็นทางผ่านได้ถึงสิ้นปี 2028 แต่ควรออกแบบให้เปลี่ยนอัลกอริทึมได้ง่าย (crypto agility) เพื่อต่อยอดสู่ PQC ก่อนปี 2032

### ผลกระทบต่อ Bitcoin

- **ไม่ได้ถูกสั่งห้ามและยังไม่ถูก break แต่เข้าข่ายโดยตรงตามหมวดหมู่:** แถลงการณ์ของ 5 หน่วยงานสหรัฐ **ไม่ได้เอ่ยชื่อ Bitcoin หรือ `secp256k1`** ไม่มีคำสั่งบังคับหรือเส้นตายต่อเครือข่าย และยังไม่มีหลักฐานสาธารณะว่ามีใครเจาะลายเซ็นของ Bitcoin ได้ แต่ Bitcoin ใช้ **ECDSA** และ **Schnorr** (ตั้งแต่ Taproot ปี 2021) บนเส้นโค้ง **`secp256k1`** ซึ่งเป็น prime-field elliptic curve ขนาด 256 บิต จึงตกอยู่ในกลุ่มที่ 4 ของแถลงการณ์ ("Prime Field Elliptic Curves other than P-384 or P-521") และอยู่ต่ำกว่าเกณฑ์ 384 บิตตามเส้นตายใหม่ของ NIST (ดูพื้นฐานเพิ่มเติมใน[บทความ RSA, ECC และ ECDSA](/2026-12-04-rsa-and-ecc-explained))
- **ไม่ได้เสี่ยงเท่ากันทุกเหรียญ — จุดสำคัญคือ public key ถูกเปิดเผยหรือยัง:** ผู้โจมตี elliptic curve ต้องเห็น **public key** ก่อน เหรียญที่เสี่ยงที่สุดหากมีการโจมตีที่ใช้งานได้จริงคือกลุ่มที่ public key แสดงอยู่บน blockchain แล้ว ได้แก่ output แบบ **P2PK** ยุคแรก, **Taproot (P2TR)** (ซึ่งเปิดเผย public key ในตัว output), bare multisig และ **address ที่ถูกใช้ซ้ำ (reused addresses)** ส่วนเหรียญใน address แบบ P2PKH หรือ SegWit ที่ไม่เคยใช้จ่ายออกจะซ่อน public key ไว้หลัง hash (`SHA-256` + `RIPEMD-160`) และเปิดเผยเฉพาะช่วงสั้นๆ ตอนส่งธุรกรรม ตัวเลขประเมินเหรียญที่ public key เปิดเผยแล้วต่างกันตามวิธีนับ: **Glassnode** ประเมินราว **6.04 ล้าน BTC** (เปิดเผยโดยโครงสร้างราว 1.92 ล้าน BTC และจากการใช้ซ้ำราว 4.12 ล้าน BTC), **Galaxy Research** (ธ.ค. 2026) ประเมินราว **6.88 ล้าน BTC** และรายงานข่าวบางแห่งอ้างตัวเลขของ **Kaspersky** ราว **7.2 ล้าน BTC**
- **แรงกดดันต่อแผนอัปเกรดของนักพัฒนา Bitcoin (Waystone, P-521 และ SHRINCS):** วันเดียวกับที่แถลงการณ์สหรัฐออก (30 ธ.ค. 2026) **Matt Corallo** และทีมผู้พัฒนาข้อเสนอ soft fork ชื่อ **Waystone** เผยแพร่[อัปเดตบน Delving Bitcoin](https://delvingbitcoin.org/t/waystone-updates/4108) พร้อมร่าง BIP 3 ฉบับ (Wayscript, Waystone และ Schnorr Signatures สำหรับ `secp521r1`) โดยยอมปรับให้ output แบบใหม่ (Pay-to-Merkle-Root หรือ P2MR) ยังเลือกใช้ `secp256k1` เดี่ยวๆ ได้เพื่อให้สร้างฉันทามติในชุมชนง่ายขึ้น แต่ Corallo ย้ำว่าคำเตือนวันที่ 30 ธ.ค. เพิ่มน้ำหนักว่า 256-bit EC อาจอ่อนแอลงจริง และไม่แนะนำให้ wallet ใหม่พึ่งพา `secp256k1` เพียงอย่างเดียว พร้อมระบุชัดว่าจะ **ไม่ใช้วิธี freeze เหรียญเก่าหรือห้ามธุรกรรม** ขณะที่ **Adam Back** (ซีอีโอ Blockstream) แนะนำเมื่อ 31 ธ.ค. ให้ผู้ถือระยะยาว (cold storage) เตรียมใช้ **`secp521r1` (P-521)** ควบคู่กับลายเซ็นแบบ hash-based อย่าง **SHRINCS** เมื่ออัปเกรดพร้อมใช้งาน ([CoinMarketCap](https://coinmarketcap.com/academy/article/bitcoin-p521-shrincs-nist-advisory-adam-back))
- **ท่าทีผู้เชี่ยวชาญ:** ศ. **Matthew Green** (Johns Hopkins) ให้สัมภาษณ์กับ [Cointelegraph](https://cointelegraph.com/news/us-agencies-identify-cryptography-at-risk-from-ai-advances) ว่าทั้ง Bitcoin และ Ethereum มีนักพัฒนาและแผนอัปเกรดที่ดี หากเร่งดำเนินการโดยไม่ถกเถียงกันยืดเยื้อเกินไปผู้ถือทั่วไปน่าจะปลอดภัย ส่วน **Charles Guillemet** (CTO ของ Ledger) เตือนว่าเรายังไม่รู้ 3 เรื่องสำคัญ คือเส้นโค้งพวกนี้อ่อนแอลงแค่ไหน ต้นทุนการโจมตีเท่าไร และเหลือเวลาอีกนานแค่ไหน
- **ฝั่งสถาบัน ผู้รับฝากสินทรัพย์ และตลาด:** แม้เส้นตายสิ้นปี 2027 ของ NIST จะไม่บังคับโปรโตคอล Bitcoin โดยตรง แต่โครงสร้างพื้นฐานของธนาคาร, ETF custodian และระบบ HSM ที่ต้องผ่านเกณฑ์ **FIPS 140** หรืออยู่ใต้การกำกับ (เช่น [NY DFS](https://www.dfs.ny.gov/industry_guidance/industry_letters/il20261231-Accelerated-Migration-of-Specific-Cryptographic-Algorithms-to-Post-Quantum-Cryptography)) จะเจอแรงกดดันให้เร่งประเมินความเสี่ยงคีย์ 256 บิต ด้านตลาด ความกังวลเรื่อง AI cryptanalysis ตลอดเดือน ธ.ค. เป็นหนึ่งในปัจจัยกดดันราคา Bitcoin (เคลื่อนไหวแถว $48,600–$49,200 ช่วงวันที่ 30–31 ธ.ค. หลังลงไปแตะจุดต่ำสุดของปีราว $40,788 ต้นเดือน ธ.ค. ตามรายงานข่าว) และโจทย์ระยะยาวที่ยังไม่มีข้อสรุปคือ **เหรียญเก่าที่เจ้าของทำกุญแจหาย (lost coins)** ซึ่งไม่สามารถย้ายไป address แบบใหม่ได้เอง
- **สิ่งที่ผู้ถือ Bitcoin ทำได้ตอนนี้:** ยังไม่ต้องตื่นตระหนกเพราะยังไม่มีการโจมตีที่ใช้ได้จริงในทางปฏิบัติ สิ่งที่ทำได้ทันทีคือ **หลีกเลี่ยงการใช้ address ซ้ำ** เพื่อไม่ให้ public key เปิดเผยบนเชนโดยไม่จำเป็น และติดตามแผนอัปเกรดของเครือข่ายรวมถึงการรองรับจากผู้ผลิต hardware wallet และ custodian ที่ใช้งานอยู่

### บล็อกเชนอื่น (Ethereum, Solana, Sui)

- แถลงการณ์วันที่ 30 ธ.ค. ส่งผลเชิงสัญลักษณ์แรงยิ่งกว่าต่อเครือข่ายที่พึ่งพากลุ่มเสี่ยงระดับ 1 หรืออัลกอริทึมที่ถูกเอ่ยชื่อตรงๆ: **Ethereum** ใช้ทั้ง `secp256k1` สำหรับบัญชีทั่วไป และ **pairing-based cryptography (BLS12-381)** สำหรับลายเซ็นของ validator (ซึ่งอยู่ในกลุ่มเสี่ยงที่สุดที่สหรัฐแนะนำให้แก้ทันที โดย Matthew Green ย้ำว่าความเสี่ยงเชิงทฤษฎีหลักของ Ethereum อยู่ที่ staked ETH และทีมผู้พัฒนากำลังผลักดันการย้ายไปลายเซ็นแบบ hash-based)
- **Solana** ใช้ `Ed25519` และ **Sui** รองรับ `ECDSA P-256` ซึ่งทั้งสองชื่อปรากฏในแถลงการณ์ตรงๆ ตามรายงานของ [Cointelegraph](https://cointelegraph.com/news/us-agencies-identify-cryptography-at-risk-from-ai-advances) ทั้งสองเครือข่ายกำลังเร่งพัฒนาและเปิดใช้ทางเลือกแบบ post-quantum อยู่เช่นกัน

### ข้อจำกัดและคำถามที่ยังเปิดอยู่

- ผู้เชี่ยวชาญด้านความปลอดภัยอย่าง Ivan Ristić ([Feisty Duck](https://www.feistyduck.com/newsletter/issue_144_goodbye_ec-256)) ชี้ว่าหน่วยงานรัฐและห้องวิจัย AI **ระบุแล้วว่าอัลกอริทึมไหนเสี่ยง แต่ยังไม่เปิดเผยว่าวิธีโจมตีทำงานอย่างไรหรือมีต้นทุนเท่าไร** ทำให้ภาคเอกชนประเมินความเร่งด่วนและงบประมาณได้ยาก (มีเพียงรายงานข่าวจาก New York Times ที่ Feisty Duck อ้างถึงว่านักวิจัย Anthropic เคยประเมินต้นทุนการเจาะ ECC ในวงปิดไว้ระดับหลายร้อยล้านถึงหลายพันล้านดอลลาร์ แต่ตัวเลขนี้ยังไม่ได้รับการยืนยันอย่างเป็นทางการ)
- ในอีกด้านหนึ่ง บริษัท AI แนวหน้าเริ่มจำกัดไม่ให้ผู้ใช้ภายนอกใช้โมเดลค้นหาช่องโหว่ของการเข้ารหัสที่ใช้งานแพร่หลาย ซึ่งจุดกระแสถกเถียงในหมู่นักวิจัยการเข้ารหัสอิสระว่าอาจทำให้ชุมชนวิชาการตรวจสอบความเสี่ยงและสร้างแนวป้องกันได้ยากขึ้น

## 3. Reference

**Primary sources**
- [NSA: USG Follow-Up Joint Statement on Post-Quantum Cryptography (30 Dec 2026)](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4687735/usg-follow-up-joint-statement-on-post-quantum-cryptography/)
- [NIST: USG Follow-Up Joint Statement on Post Quantum Cryptography (30 Dec 2026)](https://www.nist.gov/news-events/news/2026/12/usg-follow-joint-statement-post-quantum-cryptography)
- [CISA: USG Follow-Up Joint Statement on Post Quantum Cryptography (30 Dec 2026)](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography)
- [NIST CSRC: Accelerating Cryptographic Algorithm Transition Timelines (30 Dec 2026)](https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition)
- [NIST CSRC: Cryptographic Algorithm Transitions (Timelines & Statuses)](https://csrc.nist.gov/projects/crypto-transitions/timelines)
- [UK NCSC: Statement on algorithms requiring post-quantum cryptography migration (30 Dec 2026)](https://www.ncsc.gov.uk/news/statement-on-algorithms-requiring-post-quantum-cryptography-migration)
- [NY DFS: Cybersecurity Alert – Accelerated Migration of Specific Cryptographic Algorithms to Post-Quantum Cryptography (31 Dec 2026)](https://www.dfs.ny.gov/industry_guidance/industry_letters/il20261231-Accelerated-Migration-of-Specific-Cryptographic-Algorithms-to-Post-Quantum-Cryptography)
- [Anthropic: Joint statement from Anthropic and OpenAI on recent advances in cryptography (5 Dec 2026)](https://www.anthropic.com/news/joint-statement-cryptography)
- [OpenAI: Joint statement from OpenAI and Anthropic on recent advances in cryptography (5 Dec 2026)](https://openai.com/index/joint-statement-recent-advances-cryptography/)
- [Delving Bitcoin (Matt Corallo): Waystone Updates (30 Dec 2026)](https://delvingbitcoin.org/t/waystone-updates/4108)

**News & analysis**
- [Feisty Duck (Ivan Ristić): Goodbye EC-256 (31 Dec 2026)](https://www.feistyduck.com/newsletter/issue_144_goodbye_ec-256)
- [Secria: NIST deprecated algorithms: the new P-256, Ed25519 and RSA dates (31 Dec 2026)](https://secria.me/blog/nist-deprecated-algorithms/)
- [The Qubit Report: Five U.S. Agencies Issue Follow-Up Joint Statement on Post-Quantum Cryptography (31 Dec 2026)](https://thequbitreport.com/security-policy/2026/12/31/five-u-s-agencies-issue-follow-up-joint-statement-on-post-quantum-cryptography/)
- [DigiCert: Browsers move to accelerate the post-quantum certificate transition (FAQ)](https://knowledge.digicert.com/general-information/faq-browsers-move-to-accelerate-post-quantum-certificate-transition)
- [Cointelegraph: US Agencies Name Cryptography at Risk From AI Advances (30 Dec 2026)](https://cointelegraph.com/news/us-agencies-identify-cryptography-at-risk-from-ai-advances)
- [CoinMarketCap Academy: Bitcoin Holders Should Use P-521 and SHRINCS — Adam Back (31 Dec 2026)](https://coinmarketcap.com/academy/article/bitcoin-p521-shrincs-nist-advisory-adam-back)

**บทความที่เกี่ยวข้อง**
- [Post-Quantum Cryptography: ทำไม Big Tech ถึงออกมาพูดพร้อมกัน](/2026-12-04-post-quantum-joint-statement)
- [RSA, ECC และ ECDSA: ทำงานยังไง และถ้าถูก break จะเกิดอะไรขึ้น](/2026-12-04-rsa-and-ecc-explained)
- [Shor's algorithm: quantum computer แยกตัวประกอบเลขได้ยังไง](/2026-12-05-shors-algorithm-explained)
- [ข่าวลือ P = BQP: Martin Shkreli อ้างว่า OpenAI แจ้งหน่วยข่าวกรองแล้ว แต่ยังไม่มีใครยืนยัน](/2026-12-05-p-equals-bqp-rumor)
