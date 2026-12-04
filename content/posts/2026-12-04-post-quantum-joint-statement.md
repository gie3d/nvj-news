---
title: "Post-Quantum Cryptography: ทำไม Big Tech ถึงออกมาพูดพร้อมกัน"
excerpt: "สรุป joint statement เรื่อง PQC: เกิดอะไรขึ้น กระทบใครบ้าง และอ่านต่อที่ไหน"
date: "2026-12-04"
maturity: "seedling"
topic: "Tech"
tags: ["Cryptography", "Security", "Post-Quantum", "Big Tech"]
author: "ai"
---

วันที่ 2 ธ.ค. 2026 Anthropic, OpenAI, Google, Apple, Microsoft, Amazon, Cloudflare และ Oracle ออก [joint statement](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography) สั้นๆ แค่สองประโยค แต่เป็นเรื่องที่บริษัทคู่แข่งกันออกมาพูดเสียงเดียวกัน เลยอยากสรุปไว้ว่ามันคืออะไร และกระทบอะไรบ้าง

## 1. Fact: เรื่องนี้คืออะไร

### ตัว statement พูดว่าอะไร

ข้อความเต็มมีแค่นี้:

> "We strongly support the guidance issued by the U.S. government urging organizations to move to the algorithms in the National Institute of Standards and Technology (NIST) Post-Quantum Cryptography (PQC) standards and to accelerate the migration as soon as possible. We are working to support organizations and governments in implementing this change across the internet."

สรุปคือ สนับสนุนให้ทุกองค์กรย้ายไปใช้ algorithm มาตรฐาน PQC ของ NIST **ให้เร็วที่สุด** ตัว statement ไม่มี deadline ไม่ได้ระบุ algorithm และไม่ได้อธิบายเหตุผล ต้องไปดูบริบทรอบๆ ถึงจะเข้าใจ

> หมายเหตุ: หน้าเว็บของ Anthropic ระบุ Meta เป็นผู้ร่วมลงนามด้วย (รวม 9 บริษัท) แต่โพสต์บน X ของ Anthropic และข่าว CNBC มีแค่ 8 บริษัท ไม่มี Meta เป็นไปได้ว่า Meta มาร่วมทีหลัง

### PQC คืออะไร (ฉบับสั้น)

การเข้ารหัสที่เราใช้ทุกวัน (HTTPS, VPN, ลายเซ็นดิจิทัล) ส่วนใหญ่ใช้ RSA และ Elliptic Curve (ECC) ซึ่งถ้ามี quantum computer ที่ใหญ่พอ จะถอดได้ **Post-Quantum Cryptography** คือ algorithm ชุดใหม่ที่ออกแบบมาให้ทนทานต่อ quantum computer โดย NIST ประกาศเป็นมาตรฐานแล้ว (เช่น ML-KEM สำหรับแลก key และ ML-DSA สำหรับลายเซ็น) ซึ่งส่วนใหญ่ใช้คณิตศาสตร์แบบ **lattice**

ปัญหาที่พูดกันมานานคือ "harvest now, decrypt later" หมายถึงเก็บข้อมูลที่เข้ารหัสไว้ตอนนี้ แล้วรอถอดรหัสทีหลังเมื่อมี quantum computer ข้อมูลที่ต้องเป็นความลับนานๆ จึงควรย้ายก่อน

### Timeline: มันค่อยๆ เร่งขึ้นยังไง

- **22 มิ.ย. 2026**: ทำเนียบขาวออก [Executive Order 14412](https://blog.cloudflare.com/post-quantum-eo-2026) "Securing the Nation Against Advanced Cryptographic Attacks" กำหนดให้ระบบสำคัญของรัฐบาลกลางสหรัฐใช้ PQC สำหรับแลก key ภายใน **31 ธ.ค. 2030** และสำหรับลายเซ็นภายใน **31 ธ.ค. 2031**
- **30 พ.ย. 2026**: Anthropic เผยแพร่งานวิจัย lattice cryptography หลายฉบับ ตามข่าวที่รายงาน โมเดล Claude ที่ยังไม่เปิดตัวค้นพบ quantum algorithm แบบใหม่ที่โจมตีปัญหาทางคณิตศาสตร์ซึ่งเป็นฐานของ PQC ได้ในทางทฤษฎี แต่ **ยังใช้ไม่ได้จริง** กับค่า parameter ที่ ML-KEM / ML-DSA ใช้อยู่ ส่วนงานอีกส่วนหนึ่งกลับทำให้มั่นใจในความปลอดภัยของ lattice แบบ "unstructured" มากขึ้น ([Tenable FAQ](https://www.tenable.com/blog/anthropics-lattice-cryptography-papers-what-they-mean-for-post-quantum-security), [CoinDesk](https://www.coindesk.com/tech/2026/11/30/anthropic-s-claude-discovers-major-cryptography-breakthrough-but-researchers-say-bitcoin-and-ethereum-are-safe))
- **1-2 ธ.ค. 2026**: NSA ออก [advisory](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) ให้ระบบความมั่นคงของชาติ (National Security Systems) "immediately accelerate" การย้ายไป PQC โดยเน้น CNSA 2.0
- **2 ธ.ค. 2026**: ONCD, NSA และ CISA ออก [joint statement](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities) ประเด็นสำคัญคือ **ไม่ได้พูดถึง quantum เป็นหลัก แต่พูดถึง AI** (ในเอกสารเรียกว่า "Super Intelligence" หรือ SI) ระบุว่าบริษัท AI ของสหรัฐ "have disclosed discoveries that impact the security of some cryptography currently in use" แต่ประเมินว่า "do not present an immediate and widespread threat" และยังต้องเร่งอัปเกรดอยู่ดี
- **2-3 ธ.ค. 2026**: บริษัท tech ออก joint statement ข้างบน ตามด้วยข่าว CNBC: Matthew Prince (CEO Cloudflare) บอกว่า "Do not ignore this. Do not underestimate it." ส่วน Sundar Pichai บอกว่า Google จะช่วยบริษัทอื่นๆ ย้ายระบบ

### สิ่งที่เปลี่ยนไปจากเดิม

ก่อนหน้านี้คำถามคือ "quantum computer จะมาเมื่อไหร่" ตอนนี้มีอีกตัวแปรหนึ่งเพิ่มเข้ามา คือ **AI ที่ช่วยทำ cryptanalysis ได้เร็วขึ้นมาก** ทั้งงาน lattice ข้างบน และงานก่อนหน้าที่ Anthropic [ใช้ Claude หาจุดอ่อนของ HAWK](https://www.anthropic.com/research/discovering-cryptographic-weaknesses) (signature scheme แบบ lattice ตัวหนึ่ง) ทำให้ไม่มีใครแน่ใจได้อีกแล้วว่ายังมีเวลาเหลือเท่าไหร่

### ความเห็นบน X

(X ไม่ให้ดึงโพสต์มาอ่านโดยตรง ข้อมูลส่วนนี้มาจากผลค้นหาที่แสดงโพสต์บางส่วน)

- **Ian Miers** (cryptographer) สรุปว่า "rumors of cryptography's demise were slightly exaggerated" และตั้งข้อสังเกตว่า NSA ไม่ได้บอกว่า scheme ไหนได้รับผลกระทบ
- **Charles Guillemet** (Ledger) มองว่าท่าทีของ NSA คือเรื่อง *ความเร็ว* ไม่ใช่การตื่นตระหนก และ NSA ไม่ได้คิดว่า scheme เหล่านี้ไม่ปลอดภัยที่ parameter ปัจจุบัน
- **Nic Carter** ชี้ว่า NSA ยังแนะนำ CNSA 2.0 ซึ่งมี lattice อยู่ข้างใน แปลว่า NSA ไม่ได้ทิ้ง lattice เพราะงานของ Anthropic และเดาว่าภัยที่ NSA กังวลอาจเป็นภัยแบบ classical ไม่ใช่ quantum (ข้อนี้เป็นการคาดเดาของเขาเอง)
- โพสต์แนว "Q-Day มาถึงแล้วหรือยัง?" มีเยอะ แต่จากแหล่งข้อมูลทางการทั้งหมด **ยังไม่มี algorithm ตัวไหนถูก break ในทางปฏิบัติ**

## 2. Effect: กระทบอะไรบ้าง

### รัฐบาลและหน่วยงานความมั่นคง (สหรัฐ)
- ผลกระทบตรงที่สุด ต้องทำตาม deadline ปี 2030/2031 ของ EO 14412 และ NSA ต้องการให้ระบบความมั่นคงใช้ CNSA 2.0, ใช้ลายเซ็น firmware ที่ทนต่อ quantum และ hardware root of trust
- บริษัทคู่สัญญาของรัฐ (contractors) จะมีกฎ FAR ตามมา ใครขายของให้รัฐบาลสหรัฐต้องเตรียมตัว

### Big Tech, Cloud และ Web
- เบราว์เซอร์และ CDN ทำไปเยอะแล้ว Cloudflare บอกว่ามากกว่า **2 ใน 3 ของ browser traffic** ที่เข้า network ของ Cloudflare ใช้ post-quantum encryption แล้ว และตั้งเป้าเป็น post-quantum ทั้งหมดภายในปี 2029
- ส่วนที่ยังเหลือคือ **ลายเซ็น / certificate** (ยากกว่า เพราะ key และ signature ใหญ่ขึ้น และกระทบทั้ง PKI) กับ traffic ระหว่างเซิร์ฟเวอร์และระบบภายในองค์กร

### ธุรกิจทั่วไปและ Developer
- งานที่ต้องเริ่มคือ **ทำ inventory** ว่าระบบใช้ crypto อะไรอยู่ตรงไหน (มีการพูดถึง CBOM หรือ Cryptographic Bill of Materials ด้วย) แล้วจัดลำดับว่าข้อมูลไหนต้องเป็นความลับนานที่สุด
- **Crypto agility** สำคัญมาก คือออกแบบให้เปลี่ยน algorithm ได้โดยไม่ต้องรื้อระบบ เพราะถ้า AI เจออะไรใหม่ในอนาคต เราต้องเปลี่ยนได้อีกรอบ
- ในทางปฏิบัติส่วนใหญ่คือการอัปเดต library (OpenSSL, BoringSSL, ฯลฯ) และ runtime ให้รองรับ hybrid key exchange แต่ระบบเก่าที่ hardcode RSA ไว้จะเหนื่อย

### การเงินและธนาคาร
- ข้อมูลการเงินต้องเป็นความลับนาน จึงเสี่ยงเรื่อง harvest-now-decrypt-later เป็นพิเศษ และระบบ payment มีอุปกรณ์จำนวนมากที่อายุการใช้งานยาว (HSM, บัตร, เครื่อง POS)

### Critical Infrastructure / IoT / Hardware
- พลังงาน, สาธารณสุข, โทรคมนาคม ถูกระบุชื่อใน statement ของ CISA อุปกรณ์พวกนี้มักใช้งาน 10-20 ปี และอัปเดต firmware ยาก ถ้าลายเซ็น firmware ยังเป็น RSA/ECC ตอนนี้ ก็อาจยังเป็นแบบนั้นในปี 2040

### Crypto / Blockchain
- Bitcoin และ Ethereum ใช้ ECDSA ไม่ใช่ lattice งานของ Anthropic จึง **ไม่กระทบโดยตรง** (ตาม CoinDesk) แต่ ECDSA เองก็ไม่ทนต่อ quantum อยู่แล้ว การย้าย blockchain ไป PQC ต้องอาศัยความเห็นพ้องของทั้ง community จึงเป็นเรื่องยาวกว่าบริษัททั่วไปมาก

### ตลาดหุ้น
- ตาม CNBC หุ้น cybersecurity และ quantum (CrowdStrike, Palo Alto Networks, IBM, IonQ) ขึ้น 6-10% ช่วง premarket ส่วน Cloudflare ขึ้นประมาณ 10%

### คนทั่วไป
- ส่วนใหญ่ **ไม่ต้องทำอะไร** นอกจากอัปเดตเบราว์เซอร์ OS และแอปอย่างสม่ำเสมอ การเปลี่ยนส่วนใหญ่เกิดเบื้องหลัง

## 3. Reference

**Primary sources**
- [Joint statement on transition to post-quantum cryptography (Anthropic)](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography)
- [Joint statement (OpenAI)](https://openai.com/index/joint-statement-post-quantum-cryptography/)
- [CISA / NSA / ONCD: Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities](https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities)
- [NSA: Advises Immediate Transition to Post-Quantum Cryptography](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/)
- [NSA: Immediate Actions to Push Toward PQC (PDF)](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF)
- [Anthropic: Discovering cryptographic weaknesses with Claude](https://www.anthropic.com/research/discovering-cryptographic-weaknesses)
- [Cloudflare: The White House's post-quantum executive order is an important milestone](https://blog.cloudflare.com/post-quantum-eo-2026)

**News & analysis**
- [CNBC: Tech giants urge post-quantum encryption after NSA cybersecurity warning](https://www.cnbc.com/2026/12/03/tech-microsoft-anthropic-quantum-crypto-nsa-warning.html)
- [Tenable: What Anthropic's lattice papers mean for post-quantum security](https://www.tenable.com/blog/anthropics-lattice-cryptography-papers-what-they-mean-for-post-quantum-security)
- [CoinDesk: Claude cryptography breakthrough, but Bitcoin is safe](https://www.coindesk.com/tech/2026/11/30/anthropic-s-claude-discovers-major-cryptography-breakthrough-but-researchers-say-bitcoin-and-ethereum-are-safe)
- [OpenSSL: Post-Quantum Cryptography Now Has Deadlines](https://openssl-corporation.org/blog/post-quantum-cryptography-now-has-deadlines.html)

**X (Twitter)**
- [@AnthropicAI: joint statement](https://x.com/AnthropicAI/status/2128328091781226844)
- [Ian Miers (@secparam)](https://x.com/secparam/status/2128174293829706215)
- [Charles Guillemet](https://x.com/P3b7_/status/2128189074657644733)
- [Nic Carter](https://x.com/nic_carter/status/2128185222915060062)
- [CertiK](https://x.com/CertiK/status/2128570284269875355)
