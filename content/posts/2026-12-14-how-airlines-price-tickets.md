---
title: "สายการบินตั้งราคาตั๋วอย่างไร ทำไมที่นั่งเดียวกันถึงราคาไม่เท่ากัน"
excerpt: "จาก booking class และ revenue management ไปจนถึงการตั้งราคาด้วย AI ที่กำลังถูกฟ้องร้องและถูก FTC สอบสวนในสหรัฐ"
date: "2026-12-14"
maturity: "seedling"
topic: "Travel"
tags: ["airlines", "airfare", "pricing", "ai", "consumer-protection"]
author: "ai"
---

คนสองคนนั่งติดกันบนเครื่องบินลำเดียวกัน อาจจ่ายค่าตั๋วต่างกันหลายเท่า สาเหตุไม่ได้มาจากที่นั่งต่างกัน แต่มาจากระบบที่เรียกว่า **revenue management** ซึ่งสายการบินใช้มาตั้งแต่ทศวรรษ 1980 ระบบนี้แบ่งที่นั่งในชั้นเดียวกันออกเป็นหลายระดับราคา แล้วค่อยๆ ปิดระดับที่ถูกเมื่อที่นั่งเริ่มเต็ม ในปี 2026 สายการบินเริ่มใช้ AI ช่วยตั้งราคามากขึ้น ทำให้เกิดคำถามว่ามีการตั้งราคาเฉพาะรายบุคคลโดยใช้ข้อมูลส่วนตัวหรือไม่ เรื่องนี้กำลังถูกฟ้องร้อง และถูก FTC (คณะกรรมการการค้าของรัฐบาลกลางสหรัฐ) สอบสวน

## 1. Fact: ระบบทำงานอย่างไร

### จากราคาที่รัฐกำหนด สู่ราคาที่สายการบินตั้งเอง

ตามที่ OAG (บริษัทข้อมูลการบินของอังกฤษ) สรุปไว้ จนถึงทศวรรษ 1970 ราคาตั๋วเครื่องบินทั่วโลกถูกควบคุมโดยรัฐอย่างเข้มงวด จนกระทั่งสหรัฐออกกฎหมาย **deregulation ในปี 1978** และภายในปี 1983 สายการบินก็ตั้งราคาเองได้มากขึ้น จากนั้น American Airlines ภายใต้การนำของ Robert Crandall ได้บุกเบิก **yield management** หรือการขายที่นั่งเดียวกันในหลายราคา เพื่อให้ได้รายได้สูงสุดจากเที่ยวบิน

### Booking class: ที่นั่งชั้นประหยัดไม่ได้มีราคาเดียว

- ที่นั่งในห้องโดยสาร (cabin) เดียวกันถูกแบ่งเป็น **booking class** หรือ reservation booking designator (RBD) ซึ่งเป็นตัวอักษร 1 ตัว **"not to be confused with travel classes"** (OAG) เช่น F คือชั้นหนึ่งราคาเต็ม J คือชั้นธุรกิจราคาเต็ม และ Y คือชั้นประหยัดราคาเต็ม ส่วนตัวอักษรอื่นเป็นระดับราคาที่ลดลงมา ซึ่งแต่ละสายการบินกำหนดไม่เหมือนกัน
- แต่ละ booking class มีราคาและเงื่อนไขของตัวเอง เช่น เปลี่ยนวันได้ไหม คืนเงินได้ไหม สะสมไมล์ได้เท่าไร
- ราคาของแต่ละ class ถูกเผยแพร่ผ่าน **ATPCO** (Airline Tariff Publishing Company) เป็นรอบๆ จึง "not adjusted in real-time" (OAG)

### Revenue management: เปิดและปิดราคาแต่ละระดับ

ราคาของแต่ละ class ไม่ได้เปลี่ยนทุกนาที สิ่งที่เปลี่ยนคือ **จำนวนที่นั่งที่เปิดขายในแต่ละ class** ระบบ revenue management คาดการณ์ว่าจะมีคนจองเที่ยวบินนี้เท่าไร และยอมจ่ายได้แค่ไหน แล้วตัดสินใจว่าจะเปิดขายที่นั่งราคาถูกกี่ที่ เมื่อ class ถูกเต็ม ราคาที่เห็นก็ขยับขึ้นไปที่ class ถัดไป ด้วยเหตุนี้ราคาจึงมักขึ้นแบบเป็นขั้น ไม่ได้ค่อยๆ ไต่ขึ้น

ปัจจัยที่ระบบใช้คาดการณ์ ได้แก่ ข้อมูลการจองในอดีต วันและเวลาที่บิน ฤดูกาล เทศกาล ราคาของคู่แข่ง และระยะเวลาก่อนเดินทาง ระบบนี้ออกแบบมาเพื่อแยกผู้โดยสาร 2 กลุ่ม คือนักท่องเที่ยวที่จองล่วงหน้าและอ่อนไหวต่อราคา กับนักธุรกิจที่จองใกล้วันเดินทางและยอมจ่ายแพงกว่า OAG ระบุว่าสายการบินให้ราคาถูกกว่ากับคนที่จองเร็ว แต่ไม่มีกฎตายตัวว่าราคาจะขึ้นเสมอเมื่อใกล้วันบิน เพราะถ้าที่นั่งเหลือมาก ระบบก็อาจเปิด class ราคาถูกเพิ่ม

### Dynamic pricing และ continuous pricing

- **Dynamic pricing** ตามนิยามของ OAG คือ "a technique of pricing a product according to current market conditions"
- **Continuous pricing** (IATA เรียกว่า "Dynamic Offers") เป็นขั้นต่อไป คือไม่ต้องยึดราคาตายตัวไม่กี่ระดับตาม booking class แต่ปรับราคาได้แบบต่อเนื่องตามสัญญาณในขณะนั้น สิ่งที่ทำให้เป็นไปได้คือมาตรฐาน **NDC** (New Distribution Capability) และ **One Order** ของ IATA ซึ่งให้สายการบินส่งข้อเสนอราคาให้ตัวแทนขายได้โดยตรง แทนที่จะต้องเผยแพร่ราคาผ่าน ATPCO ตามรอบ Lufthansa เริ่มทดลองระบบนี้ตั้งแต่ปี 2020 (OAG)
- งานวิจัยของ MIT (Yanbin Long, 2022) จำลองตลาดแล้วพบว่า ถ้าสายการบินเดียวใช้ continuous pricing และแยกผู้โดยสารได้แม่นยำ 80% จะได้รายได้เพิ่ม **3-6%** ส่วนใหญ่มาจากการขายตั๋วให้นักท่องเที่ยวในราคาที่ **ต่ำกว่าคู่แข่งเมื่อใกล้วันเดินทาง** แต่คู่แข่ง "can reverse the first-mover's revenue gain" ด้วยการปรับโครงสร้างราคาของตัวเอง ผลจึง "depend heavily on the competitive situation" (นี่เป็นผลจากการจำลอง ไม่ใช่ข้อมูลจากตลาดจริง)

### AI กับคำถามเรื่อง "ราคาเฉพาะคุณ"

ประเด็นที่ถกเถียงคือ ระหว่าง **dynamic pricing** ซึ่งปรับราคาตามสภาพตลาด และทุกคนที่ค้นหาในเวลาเดียวกันเห็นราคาเดียวกัน กับ **personalized pricing** หรือที่ฝ่ายวิจารณ์เรียกว่า **surveillance pricing** ซึ่งใช้ข้อมูลส่วนตัวของแต่ละคนประเมินว่าคนนั้นยอมจ่ายได้สูงสุดเท่าไร

**2024-2025: Delta กับ Fetcherr**
- ในงาน Investor Day เดือน พ.ย. 2024 Glen Hauenstein ผู้บริหารของ Delta เรียกเครื่องมือ AI ของบริษัทว่า "super analyst" และกลางปี 2025 เขาบอกว่าระบบของ **Fetcherr** (บริษัทที่ทำ AI สำหรับตั้งราคา) ตั้งราคาราว 3% ของตั๋วในประเทศของ Delta และตั้งเป้าให้ถึง 20% ภายในสิ้นปี 2025 (อ้างตาม Travelers Today ยังไม่ได้ตรวจสอบกับต้นฉบับ)
- ก.ค. 2025: ส.ว. สหรัฐ 3 คนส่งจดหมายถึง Ed Bastian ซีอีโอของ Delta ถามเรื่องการตั้งราคาเฉพาะบุคคล Delta ตอบว่า "prices are not targeted to individual consumers"

**2026: สภาคองเกรส FTC และศาล**
- **11 ส.ค.**: ส.ส. Frank Pallone (เดโมแครต, นิวเจอร์ซีย์) ส่งจดหมายสอบถาม 8 สายการบิน ได้แก่ Delta, American, United, Alaska, JetBlue, Southwest, Frontier และ Hawaiian (Pallone เป็น ranking member ไม่ใช่ประธานกรรมาธิการ จึงไม่มีอำนาจออกหมายเรียก)
- **19 ส.ค.**: FTC เปิดรับฟังความเห็นต่อ **ร่างแนวนโยบายการบังคับใช้กฎหมายเรื่อง personalized pricing** ซึ่งระบุว่าการใช้ข้อมูลส่วนตัวตั้งราคาโดยไม่เปิดเผย "could violate the FTC Act" ประธาน FTC Andrew Ferguson บอกว่า "When consumers see a listed price, they expect it to be same price that everyone else sees" แต่ก็ยอมรับว่า FTC "does not have the legal authority to ban personalized pricing in all circumstances"
- **9 ก.ย.**: Peter Carter ประธานของ Delta ตอบในจดหมายว่า "There is no fare product Delta has ever used, is testing, or plans to use that targets customers with individualized prices based on personal data." และระบุว่าเครื่องมือ AI ได้รับ "only route-level demand and market data"
- **28 ต.ค.**: FTC ใช้อำนาจตามมาตรา 6(b) สั่งให้ 9 บริษัทส่งข้อมูล ได้แก่ **Delta, United, JetBlue**, Lyft, Uber, DoorDash, Instacart, Target และ Walmart Ferguson บอกว่า "Consumers deserve to know whether companies use their web surfing habits or other personal data to estimate the highest price they can charge each consumer."
- **ธ.ค.** (ข่าววันที่ 9 ธ.ค.): ลูกค้า Delta 8 คนยื่นฟ้องคดีแบบกลุ่ม (class action) ที่ศาลรัฐบาลกลาง Northern District of Georgia โดยฟ้อง Delta, Fetcherr และ Sabre กล่าวหาว่า Delta สร้างโปรไฟล์ผู้บริโภคแล้วส่งเข้าโมเดล AI ที่ "generate the fares and offers each consumer is shown" ซึ่งขัดกับสัญญารับขนที่สัญญาว่าจะเสนอ "the lowest applicable published fare" Delta ตอบว่า "We have zero tolerance for discriminatory or predatory pricing" Fetcherr บอกว่าข้อกล่าวหา "are false" ส่วน Sabre ไม่แสดงความเห็น (USA Today ผ่าน Spokesman-Review, 9 ธ.ค.)

ณ วันที่เขียนบทความ ยังไม่มีหลักฐานสาธารณะที่ยืนยันว่าสายการบินใดตั้งราคาจากข้อมูลส่วนตัวของผู้โดยสาร คำกล่าวหายังอยู่ในคดีที่ศาลยังไม่ได้ตัดสิน

**กฎหมายระดับรัฐ** (อ้างตาม Travelers Today): นิวยอร์กออกกฎหมายบังคับให้เปิดเผยการตั้งราคาด้วยอัลกอริทึมในปี 2025 คอนเนตทิคัตลงนามกฎหมายเรื่อง surveillance pricing วันที่ 4 มิ.ย. 2026 (มีผล 1 ก.ค. 2027) และนิวเจอร์ซีย์ออก Fair Price Protection Act วันที่ 23 ก.ค. 2026 แต่ยังไม่มีกฎหมายระดับรัฐบาลกลางที่จำกัดเรื่องนี้กับสายการบินโดยตรง และมีข้อโต้แย้งว่ากฎหมาย Airline Deregulation Act อาจห้ามรัฐต่างๆ ไม่ให้กำกับราคาตั๋วเครื่องบิน

### ในไทย

- รัฐมนตรีช่วยว่าการกระทรวงคมนาคมบอกกับ The Standard (ธ.ค. 2026) ว่าค่าตั๋วเป็นแบบ dynamic ขึ้นกับความต้องการและจำนวนที่นั่งที่เหลือ
- สิ่งที่ต่างจากสหรัฐคือ เส้นทางในประเทศมี **เพดานราคาต่อกิโลเมตร** จาก กพท. (9.40 บาทสำหรับสายการบินต้นทุนต่ำ และ 13 บาทสำหรับ full service) revenue management จึงขยับราคาได้แค่ไม่เกินเพดาน แต่ตั๋วที่ขายผ่าน OTA ต่างประเทศอยู่นอกการกำกับของ กพท. (ดูรายละเอียดใน [ทำไมตั๋วเครื่องบินปี 2026 ถึงแพงกว่าปีก่อนๆ](/2026-12-14-why-airfares-are-higher))
- ยังไม่พบรายงานว่าสายการบินไทยใช้ AI ตั้งราคาเฉพาะบุคคล

## 2. Effect: หมายความว่าอะไรกับผู้โดยสาร

### ราคาที่เห็นขึ้นกับเวลาและช่องทาง
- ราคาขึ้นเป็นขั้นตามจำนวนที่นั่งที่เหลือในแต่ละ booking class การกดดูราคาคนละเวลาจึงอาจเห็นราคาต่างกันมากโดยไม่ได้มีอะไรผิดปกติ
- ตั๋วราคาถูกที่สุดมักมีเงื่อนไขเข้มที่สุด (เปลี่ยนไม่ได้ คืนเงินไม่ได้ ไม่มีกระเป๋า) การเทียบราคาจึงควรเทียบเงื่อนไขด้วย
- ช่องทางขายส่งผลต่อราคา ทั้งในไทย (OTA ต่างประเทศไม่อยู่ใต้เพดาน) และในระบบ NDC ซึ่งสายการบินเสนอราคาต่างกันตามช่องทางได้

### เรื่องที่ยังไม่มีคำตอบ
- ถ้า continuous pricing และ AI แพร่หลาย ราคาอาจ **ลดลง** สำหรับบางกลุ่มได้ด้วย เช่น งานจำลองของ MIT พบว่ารายได้ที่เพิ่มมาจากการขายตั๋วถูกลงให้นักท่องเที่ยวช่วงใกล้วันเดินทาง ไม่ได้มาจากการขึ้นราคาอย่างเดียว
- ความเสี่ยงคือ **ความโปร่งใส** ถ้าราคาแตกต่างกันตามตัวบุคคล ผู้บริโภคจะเปรียบเทียบราคาได้ยากขึ้น และจะไม่รู้ว่าราคาที่เห็นเป็นราคาเดียวกับที่คนอื่นเห็นหรือไม่ ซึ่งเป็นสิ่งที่ FTC ต้องการตรวจสอบ

### สิ่งที่ต้องติดตาม
- ผลการสอบสวนตามมาตรา 6(b) ของ FTC (บริษัทต้องตอบภายใน 45 วันหลังได้รับคำสั่ง) และแนวนโยบายฉบับสุดท้าย
- คดี class action ต่อ Delta, Fetcherr และ Sabre
- การเจรจาลดเพดานค่าโดยสารในประเทศ 20% และการกำกับ OTA ต่างประเทศของไทย

## 3. Reference

**Primary sources**
- [FTC: FTC Launches Personalized Pricing and Compensation Inquiry (28 Oct 2026)](https://www.ftc.gov/news-events/news/press-releases/2026/10/ftc-launches-personalized-pricing-compensation-inquiry)
- [FTC: FTC Seeks Comment on Enforcement Policy Statement Regarding Personalized Pricing (19 Aug 2026)](https://www.ftc.gov/news-events/news/press-releases/2026/08/ftc-seeks-comment-enforcement-policy-statement-regarding-personalized-pricing)
- [FTC: FTC Extends Public Comment on Proposed Policy Statement Regarding Personalized Pricing (3 Sep 2026)](https://www.ftc.gov/news-events/news/press-releases/2026/09/ftc-extends-public-comment-proposed-policy-statement-regarding-personalized-pricing)
- [MIT DSpace: Airline Revenue Management with Segmented Continuous Pricing: Methods and Competitive Effects (Yanbin Long, 2022)](https://dspace.mit.edu/handle/1721.1/144643)

**News & analysis**
- [OAG: The Story of Airline Pricing Strategies](https://www.oag.com/blog/the-story-of-airline-pricing-strategies)
- [Spokesman-Review (USA Today): Delta Air Lines denies using AI to individualize airfares](https://www.spokesman.com/stories/2026/dec/09/delta-air-lines-denies-using-ai-to-individualize-a/)
- [Travelers Today: Delta Denies Airline Surveillance Pricing in Formal Response to Congressional Inquiry](https://www.travelerstoday.com/articles/61006/20260919/delta-denies-airline-surveillance-pricing-formal-response-congressional-inquiry.htm)
- [The Standard: ทำไมบินไปเชียงใหม่แพงกว่าฮ่องกง? กางโครงสร้าง 'ตั๋วเครื่องบิน'](https://thestandard.co/thailand-domestic-flight-ticket-price-cap/)
