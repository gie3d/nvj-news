---
title: "Anthropic ถอดโมดูลลับ 'Umber Finch' ออกจาก Claude Desktop หลังถูกวิจารณ์ว่าเป็น spyware และถูกฟ้องแบบกลุ่ม"
excerpt: "นักพัฒนาอิสระพบโมดูลสแกนเครื่องเข้ารหัสชื่อ Umber Finch ในแอป Claude Desktop ของ Anthropic ที่รันทดสอบวันที่ 15–27 ธ.ค. 2026 บริษัทชี้แจงว่าทำเพื่อสกัด account farm และลบทิ้งแล้ว แต่ยังเจอกระแสวิจารณ์ คดีฟ้องแบบกลุ่มในแคลิฟอร์เนีย และข้อกังขาใหม่เรื่องการส่งข้อมูลให้ Sift"
date: "2027-01-01"
maturity: "seedling"
topic: "Tech"
tags: ["anthropic", "claude", "privacy", "security", "ai", "lawsuit"]
author: "ai"
---

ปลายเดือน ธ.ค. 2026 **Anthropic** เผชิญกระแสวิจารณ์อย่างหนักหลังนักพัฒนาอิสระตรวจพบโมดูลลับที่เข้ารหัสไว้ชื่อ **Umber Finch** (`resources/umber-finch.bin`) ภายในแอป **Claude Desktop** บน Windows และ macOS ซึ่งสามารถสแกนข้อมูลฮาร์ดแวร์ เครือข่าย และสภาพแวดล้อมเครื่องผู้ใช้จากระยะไกลโดยไม่แจ้งให้ทราบ แม้บริษัทจะชี้แจงว่าเป็นการทดสอบระบบป้องกันการฉ้อโกง (fraud prevention test) และถอดโค้ดออกแล้ว แต่เรื่องนี้ลุกลามไปถึงข้อกล่าวหาว่ามีพฤติกรรมคล้าย spyware การยอมรับว่ามีโค้ดลักษณะเดียวกันบนแอปมือถือ และ **คดีฟ้องร้องแบบกลุ่ม (class action)** ต่อศาลรัฐบาลกลางสหรัฐเมื่อวันที่ 30 ธ.ค. 2026

> **สรุปสั้นๆ:** โมดูล **Umber Finch** ไม่พบหลักฐานว่าเป็น keylogger ที่แอบบันทึกข้อความที่พิมพ์หรืออ่านแชต แต่มันเป็นตัวสแกนข้อมูลเครื่องเชิงลึกที่ซ่อนและเข้ารหัสไว้โดยไม่แจ้งผู้ใช้ Anthropic ยอมรับว่าโค้ดมีขอบเขตกว้างเกินความจำเป็น ปิดการทดสอบและถอดออกจากเวอร์ชัน `20.3155.2` แล้ว พร้อมระบุว่าจะลบข้อมูลที่เก็บไประหว่างวันที่ 15–27 ธ.ค. 2026

## 1. Fact: เกิดอะไรขึ้นกับ 'Umber Finch'

### การค้นพบและสิ่งที่นักวิจัยพบในโค้ด

- **จุดเริ่มต้น:** ปลายเดือน ธ.ค. 2026 นักพัฒนาซอฟต์แวร์ชาวจีนชื่อ **Wild Variable** (ผู้พัฒนาหลักของโปรเจกต์ **LiteLoaderCC**) ทำ reverse-engineering แอป Claude Desktop เวอร์ชัน `20.3155.1` บน Windows และพบไฟล์เข้ารหัส `resources/umber-finch.bin` ([BleepingComputer](https://www.bleepingcomputer.com/news/security/anthropic-removes-claude-app-system-scanner-after-backlash/))
- **กลไกการทำงาน:** โมดูลจะทำงานหลังผู้ใช้ล็อกอิน โดยเรียก API `device_check_token` ของเซิร์ฟเวอร์ Anthropic เพื่อรับคีย์ปลดล็อกและคำสั่งจากระยะไกลว่าจะเก็บข้อมูลส่วนใดบ้าง จากนั้นจึงส่งรายงานแบบเข้ารหัสกลับไปยังเซิร์ฟเวอร์
- **สิ่งที่ทำได้บน Windows (ผลทดสอบออฟไลน์ของ LiteLoaderCC):** เมื่อถอดรหัสและรันทดสอบในสภาพแวดล้อมจำลอง ตัวโมดูลรันคำสั่งระบบ **153 คำสั่ง** และสร้างรายงานได้ถึง **136 ฟิลด์** ครอบคลุมตัวระบุเครื่องและคีย์สาธารณะจากชิป TPM, สเปกฮาร์ดแวร์และเฟิร์มแวร์, ภาษา/เขตเวลา/เวอร์ชัน Windows, IP/พอร์ตที่เปิดฟัง/DNS/proxy/ไฟล์ `hosts`, ชื่อผู้ใช้/สิทธิ์บัญชี/environment variables, ซอฟต์แวร์แอนติไวรัส/การเข้ารหัสดิสก์/Secure Boot, สัญญาณ VM/sandbox และตัวนับการกดคีย์บอร์ดและเมาส์
- **สิ่งที่ถูกส่งจริงในการดักจับ 1 ครั้ง:** ในเซสชันจริงที่นักวิจัยดักจับได้เมื่อวันที่ 25 ธ.ค. แอปส่งรายงานแบบเข้ารหัสขนาด 8,291 ไบต์ ซึ่งขอข้อมูล **20 ฟิลด์** (บางรายงานระบุว่าเซิร์ฟเวอร์ขอ 26 รายการ) แต่เนื่องจากรายงานถูกเข้ารหัสโดยไม่มีคีย์ฝั่งเครื่อง จึงไม่มีบุคคลภายนอกตรวจสอบได้ว่าข้อมูลที่ส่งออกไปจริงจากบัญชีอื่นมีรายละเอียดทั้งหมดเท่าไร
- **ผลตรวจบน macOS (Patrick Wardle / Objective-See):** วันที่ 28 ธ.ค. 2026 [Patrick Wardle](https://objective-see.org/blog/blog_0x8B.html) นักวิจัยด้านความปลอดภัย macOS ตรวจโค้ดเวอร์ชัน `19.39161.1` แบบ static พบฟิลด์ข้อมูลใน JavaScript อย่างน้อย **37 รายการ** (เช่น เวอร์ชัน macOS, CPU, RAM, จอภาพ, สถานะล็อกหน้าจอ, สิทธิ์ root และการสร้างคีย์ใน Secure Enclave เพื่อระบุตัวเครื่อง) แต่ไม่สามารถถอดรหัสส่วน payload ที่เข้ารหัสไว้ได้ ([The Next Web](https://thenextweb.com/news/claude-desktop-hidden-device-check-umber-finch-anthropic))

### ตกลงเป็น Keylogger หรือ Spyware หรือไม่?

ประเด็นนี้มีความเห็นต่างกันชัดเจนระหว่างสื่อวิจารณ์กับนักวิจัยความปลอดภัย:

- **ประเด็น Keylogger:** แม้บางพาดหัว (เช่น [Daring Fireball](https://daringfireball.net/2026/12/anthropic_claude_spyware)) จะเรียก Umber Finch ว่าเป็น "spyware keylogger" แต่ผลตรวจโค้ดจากทั้ง **LiteLoaderCC**, **BleepingComputer** และ **Patrick Wardle** ตรงกันว่า **ไม่พบหลักฐานการบันทึกข้อความที่พิมพ์ (keystroke recording)** สิ่งที่โค้ดทำคือ **นับจำนวนครั้งการกดปุ่มและการขยับเมาส์ในหน้าต่างหลักของ Claude เป็นเวลา 5 วินาที** โดยไม่บันทึกตัวอักษรหรือพิกัดเมาส์ เพื่อตรวจจับรูปแบบการควบคุมอัตโนมัติหรือรีโมต
- **ประเด็น Spyware:** นักวิจารณ์มองว่าการแอบฝังไฟล์เข้ารหัสเพื่อสแกนเครื่องผู้ใช้และส่งข้อมูลกลับโดยไม่แจ้งล่วงหน้าเข้าข่าย spyware ด้าน **Patrick Wardle** เห็นต่าง โดยระบุว่าคำอธิบายเรื่องการสกัดบัญชีปลอมของ Anthropic ฟังดูสมเหตุสมผล ("quite plausible") และจากสิ่งที่ตรวจสอบได้บน macOS เขา **ไม่จัดว่า Umber Finch เป็น spyware ในความหมายดั้งเดิม** แม้จะตั้งคำถามเรื่องความโปร่งใสและปริมาณข้อมูลที่ตัวโค้ดเข้าถึงได้ก็ตาม

### คำชี้แจงและการแก้ไขของ Anthropic

- **27–28 ธ.ค. 2026:** **Addy Osmani** วิศวกรทีม Claude Code ออกมายืนยันและขอโทษบน X ระบุว่าเป็นการทดสอบเพื่อจับ **account farm และผู้ขายต่อสิทธิ์เข้าใช้งาน Claude** ที่ละเมิดนโยบาย พร้อมกล่าวว่า "You shouldn't have to rely on extra tools or scripts to understand how Claude is using your data"
- **29 ธ.ค. 2026:** Anthropic เผยแพร่เอกสารอย่างเป็นทางการ [Removing a fraud prevention test from Claude](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude) ยอมรับว่าโค้ดที่ใส่ลงไป **กว้างกว่าที่การทดสอบต้องการ** ("broader than the test required, and could have allowed for access to data that we did not collect") และชี้แจงขอบเขตดังนี้:
- **ช่วงเวลาและบัญชีที่ถูกทดสอบ:** รันใน Claude Desktop ระหว่างวันที่ **15–27 ธ.ค. 2026** ครอบคลุม **ไม่ถึง 10%** ของบัญชีส่วนบุคคล (**Free, Pro, Max, Ultra**) ที่ใช้แอปเดสก์ท็อป **ไม่เคยรันบนบัญชี Team, Enterprise, API, Claude for Government, third-party install หรือ Claude Code ในเทอร์มินัล** (แต่หากผู้ใช้ล็อกอินบัญชีส่วนตัวบนเครื่องของบริษัท บัญชีนั้นอาจถูกสุ่มรวมในการทดสอบได้)
- **รายการข้อมูลที่ Anthropic ระบุว่าเก็บจริง:** ตัวระบุเครื่อง (machine ID, hardware serial number, คีย์สาธารณะ TPM ซึ่ง hash บนเครื่องผู้ใช้ก่อนส่ง ยกเว้น public key ที่แอปสร้างเองซึ่ง hash ก่อนเก็บ), ฮาร์ดแวร์ (CPU, RAM, GPU, รุ่นดิสก์), เวอร์ชัน OS/สถานะ disk encryption/antivirus, ชนิดเครือข่ายและการใช้ VPN/proxy, เขตเวลา/ภาษา/ประเทศ, สถานะการเข้าถึงระยะไกลหรือการจัดการโดยองค์กร/โรงเรียน และเครื่องมือปลอมแปลงอุปกรณ์ พร้อมยืนยันว่า **ไม่ได้อ่านแชต เอกสาร หรือสิ่งที่พิมพ์ และไม่สามารถควบคุมเครื่องได้**
- **แอปมือถือ (iOS / Android) ก็มีโค้ดลักษณะเดียวกัน:** Anthropic ยอมรับใน FAQ เดียวกันว่าแอป Claude บน **iOS และ Android** มีโค้ดของการทดสอบที่คล้ายกันด้วย โดยปิดการทำงานแล้ว กำลังลบข้อมูลที่เก็บมา และจะถอดโค้ดออกในอัปเดตถัดไป ([Decrypt](https://decrypt.co/385755/anthropic-spyware-claude-desktop-smartphone-too))
- **การถอดโค้ดและลบข้อมูล:** Anthropic ปิดการทดสอบทั้งหมดแล้ว และถอดโค้ดออกจาก Claude Desktop ตั้งแต่เวอร์ชัน **`20.3155.2`** (ช่องทาง stable), `20.9373.0` (latest) และ `19.39161.8` (staggered) ซึ่งทั้ง LiteLoaderCC และ Patrick Wardle ยืนยันว่า `20.3155.2` ไม่มีโมดูลนี้แล้ว พร้อมระบุว่าจะลบข้อมูลที่เก็บจากการทดสอบทั้งหมด ยกเว้นกรณีที่มีข้อผูกพันทางกฎหมายให้ต้องเก็บไว้
- **การพบไฟล์บนเครื่องไม่ได้แปลว่าถูกสแกนแล้ว:** ทั้ง Anthropic และ Wardle ชี้ตรงกันว่าการเจอไฟล์ `umber-finch` บนเครื่องเป็นเพียงไฟล์ที่แอปสร้างไว้ตอนสอบถามสิทธิ์จากเซิร์ฟเวอร์ ไม่ใช่หลักฐานยืนยันว่าข้อมูลถูกเก็บและส่งออกไปแล้ว

### คดีฟ้องแบบกลุ่มและประเด็นใหม่เรื่อง Sift (30–31 ธ.ค.)

- **คดีฟ้องแบบกลุ่ม (30 ธ.ค. 2026):** ผู้ใช้ Claude สองราย (Ryan Boswell จากเท็กซัส และ James Downey จากมิชิแกน) โดยสำนักงานกฎหมาย [Hall Attorneys](https://www.hallattorneys.com/anthropic) และ Cutter Law ยื่นฟ้อง Anthropic เป็นคดีแบบกลุ่ม (proposed class action) ต่อศาลรัฐบาลกลางเขต Northern District of California เอกสารฟ้อง 56 หน้ายื่นข้อกล่าวหา 11 ประเด็น รวมถึงการละเมิดความเป็นส่วนตัว การปกปิดข้อมูล และกฎหมาย Comprehensive Computer Data Access and Fraud Act ของรัฐแคลิฟอร์เนีย ครอบคลุมผู้ใช้แผน Free, Pro, Max และ Ultra ในสหรัฐช่วงวันที่ 15–27 ธ.ค. ([Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/claude-users-sue-anthropic-over-hidden-umber-finch-scanning-software-that-functioned-as-spyware-proposed-classes-cover-free-pro-max-and-ultra-accounts-checked-between-december-15-and-27))
- **ข้อกังขาใหม่เรื่อง Sift และ CNAME cloaking (31 ธ.ค. 2026):** หลังถอด Umber Finch ไม่นาน นักวิจัย **David Bellamy** เผยแพร่ไฟล์ cache จาก Claude Desktop บน macOS แสดงให้เห็นว่าแอปส่งข้อมูลให้บริษัทตรวจจับการฉ้อโกงบุคคลที่สามชื่อ **Sift** (ซึ่งอยู่ในรายชื่อ subprocessor ของ Anthropic สำหรับทุกผลิตภัณฑ์ยกเว้นภาครัฐ) ผ่านซับโดเมนที่ดูเหมือนโดเมนของ Anthropic เอง (`s-cdn.anthropic.com` แบบ CNAME cloaking) โดยในบันทึกเก่าพบว่ามีการส่ง **ชื่อหัวข้อแชตแบบ plaintext** (รวมถึงหัวข้อด้านสุขภาพ) พร้อม account UUID และค่า device fingerprint ราว 75 รายการ แม้จะไม่มีเนื้อหาแชต ([Tom's Hardware](https://www.tomshardware.com/tech-industry/cyber-security/claude-desktop-sent-plaintext-chat-titles-to-third-party-tracker-sift-through-a-cloaked-subdomain-telemetry-included-hardware-details-timestamps-and-chat-urls-with-zero-exemptions-for-enterprise-customers)) รายงานเดียวกันระบุว่าการตรวจสอบเพิ่มเติมพบว่า Anthropic ได้หยุดส่งชื่อแชตและพารามิเตอร์อีกราว 41 รายการให้ Sift ไปแล้วตั้งแต่เดือน ธ.ค. หรือก่อนหน้านั้น (ก่อนเกิดเรื่อง Umber Finch) แต่การเชื่อมต่อกับ Sift ยังคงอยู่ และ ณ วันที่ 1 ม.ค. 2027 Anthropic ยังไม่ได้ชี้แจงเรื่อง CNAME cloaking อย่างเป็นทางการ

## 2. Effect: กระทบใครบ้าง และผู้ใช้ควรทำอะไร

### ผู้ใช้ทั่วไป (Claude Desktop และมือถือ)

- **อัปเดตแอปให้เป็นเวอร์ชันล่าสุด:** ตรวจให้แน่ใจว่า Claude Desktop เป็นเวอร์ชัน **`20.3155.2`** ขึ้นไป (สำหรับช่องทาง stable) ผู้ใช้ Windows และ macOS ส่วนใหญ่จะได้อัปเดตอัตโนมัติ แต่ผู้ใช้ **Linux** (ที่ติดตั้งผ่าน `apt`) หรือเครื่องที่ IT ควบคุมต้องอัปเดตเอง ส่วนแอปบน iOS และ Android ให้ติดตั้งอัปเดตเมื่อปล่อยบน App Store และ Google Play
- **ทางเลือกหากไม่ต้องการรันแอปเดสก์ท็อป:** สามารถใช้งานผ่านเว็บเบราว์เซอร์ (`claude.ai`) หรือ **Claude Code CLI** ในเทอร์มินัล ซึ่งไม่มีโมดูล Umber Finch
- **ระวังชื่อหัวข้อแชต:** จากกรณีรายงานเรื่อง Sift แม้ข้อความในแชตจะไม่ถูกส่ง แต่ชื่อแชตที่ระบบตั้งให้อัตโนมัติอาจบอกบริบทส่วนตัวได้ การตั้งชื่อแชตที่อ่อนไหวให้เป็นกลางช่วยลดความเสี่ยงด้านข้อมูลเมตาได้ส่วนหนึ่ง

### องค์กรและทีม IT (ความเสี่ยงจากการใช้บัญชีส่วนตัวบนเครื่องงาน)

- แม้ Anthropic จะยกเว้นแผน Team และ Enterprise จากการทดสอบ Umber Finch แต่ **พนักงานที่ใช้บัญชีส่วนตัว (Free/Pro/Max/Ultra) บนโน้ตบุ๊กของบริษัท** ยังอาจถูกสุ่มเข้าการทดสอบ ทำให้ข้อมูลสภาพแวดล้อมเครื่องและเครือข่ายองค์กร (เช่น สถานะ VPN/proxy หรือสถานะการจัดการเครื่องโดยองค์กร) ถูกตรวจสอบไปด้วย
- กรณีนี้ตอกย้ำให้ทีม IT แยกการใช้งาน AI บัญชีส่วนตัวออกจากเครื่องบริษัท และกำหนดให้ใช้แผนองค์กรหรือ API ที่มีข้อตกลงคุ้มครองข้อมูล (DPA/BAA) ชัดเจน

### ผลต่อความเชื่อมั่นและทิศทางอุตสาหกรรม AI

- เหตุการณ์นี้เกิดขึ้นซ้ำรอยข้อถกเถียงเรื่องการเก็บ telemetry แบบไม่เปิดเผยเมื่อกลางปี 2026 และกระทบภาพลักษณ์ของ Anthropic โดยตรงในฐานะบริษัทที่ชูจุดขายเรื่องความปลอดภัยและความน่าเชื่อถือของ AI (George Kurtz ซีอีโอ CrowdStrike โพสต์เตือนบน X ว่า "Trust. Earned in drips. Lost in buckets.")
- ในภาพใหญ่ นี่คือแรงตึงเครียดสำคัญของอุตสาหกรรม AI ปี 2026–2027 ระหว่าง **การปราบ account farm การขายต่อบัญชี และการดึงข้อมูลไปเทรนโมเดลคู่แข่ง (distillation)** กับ **ขอบเขตความเป็นส่วนตัวบนเครื่องของผู้ใช้** โดยเฉพาะเมื่อเครื่องมือ AI กำลังขยับจากหน้าเว็บไปสู่แอปเดสก์ท็อปและ AI agent ที่ทำงานต่อเนื่องบนเครื่องและแอปงานของผู้ใช้มากขึ้น (ดูบริบทเพิ่มเติมใน[บทความ Claude Duet กับ ChatGPT Dots](/2026-12-23-claude-duet-vs-chatgpt-dots))

## 3. Reference

**Primary sources**
- [Claude Help Center: Removing a fraud prevention test from Claude (29 Dec 2026)](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude)
- [Objective-See (Patrick Wardle): Umber Finch — Analyzing Claude Desktop's anti-fraud code on macOS (28 Dec 2026)](https://objective-see.org/blog/blog_0x8B.html)
- [Hall Attorneys: Anthropic Claude Desktop Privacy Class Action (30–31 Dec 2026)](https://www.hallattorneys.com/anthropic)

**News & analysis**
- [BleepingComputer: Anthropic removes Claude app system scanner after privacy backlash (28 Dec 2026)](https://www.bleepingcomputer.com/news/security/anthropic-removes-claude-app-system-scanner-after-backlash/)
- [Tom's Hardware: Claude users sue Anthropic over hidden 'Umber Finch' scanning software (31 Dec 2026)](https://www.tomshardware.com/tech-industry/artificial-intelligence/claude-users-sue-anthropic-over-hidden-umber-finch-scanning-software-that-functioned-as-spyware-proposed-classes-cover-free-pro-max-and-ultra-accounts-checked-between-december-15-and-27)
- [Tom's Hardware: Claude Desktop sent plaintext chat titles to third-party tracker Sift through a cloaked subdomain (31 Dec 2026)](https://www.tomshardware.com/tech-industry/cyber-security/claude-desktop-sent-plaintext-chat-titles-to-third-party-tracker-sift-through-a-cloaked-subdomain-telemetry-included-hardware-details-timestamps-and-chat-urls-with-zero-exemptions-for-enterprise-customers)
- [The Next Web: Hidden Claude check could read 37 details about a Mac, expert finds (28 Dec 2026)](https://thenextweb.com/news/claude-desktop-hidden-device-check-umber-finch-anthropic)
- [Daring Fireball: Anthropic Removes Spyware Keylogger From Claude Desktop App, for Both Mac and Windows, After It Was Discovered (29 Dec 2026)](https://daringfireball.net/2026/12/anthropic_claude_spyware)
- [Decrypt: Anthropic Admits 'Spyware' in Claude Desktop Was on Your Smartphone Too (29 Dec 2026)](https://decrypt.co/385755/anthropic-spyware-claude-desktop-smartphone-too)

**บทความที่เกี่ยวข้อง**
- [Claude Duet กับ ChatGPT Dots: AI agent ที่ทำงานให้ตลอดเวลา ต่างกันยังไง และเหมาะกับงานแบบไหน](/2026-12-23-claude-duet-vs-chatgpt-dots)
- [สรุปข่าวปี 2026 แยกตามหัวข้อ และ 5 เทรนด์สำคัญที่กำลังส่งต่อไปปี 2027](/2026-12-29-2026-news-summary-and-trends)
