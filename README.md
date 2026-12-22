# Thai patch for ONLYOFFICE (ชุดภาษาไทยสำหรับ ONLYOFFICE)

ชุดแปลภาษาไทยสำหรับ **ONLYOFFICE Desktop Editors บน Windows** แปลครบทั้ง
หน้าแก้ไขเอกสาร สเปรดชีต งานนำเสนอ PDF และ Visio, เมนูของตัวโปรแกรม และหน้า Home

> **โปรเจกต์ชุมชน** ไม่ได้เป็นของ Ascensio System SIA / ONLYOFFICE และไม่ได้รับการรับรองจาก ONLYOFFICE
> ONLYOFFICE เป็นเครื่องหมายการค้าของ Ascensio System SIA

## รองรับ

| รายการ | รายละเอียด |
|---|---|
| โปรแกรม | ONLYOFFICE Desktop Editors (Community) สำหรับ Windows |
| เวอร์ชันที่ทดสอบแล้ว | 10.0 (10.0.0.169), x64 |
| เวอร์ชันอื่น | อาจใช้ได้บางส่วน ข้อความที่เพิ่มใหม่ในเวอร์ชันหลังจะเป็นภาษาอังกฤษ |

## วิธีติดตั้ง

1. ติดตั้ง ONLYOFFICE Desktop Editors ให้เรียบร้อยก่อน
2. ดาวน์โหลดไฟล์ zip จากหน้า [Releases](../../releases/latest) แล้ว**แตกไฟล์ก่อน** (อย่ารันจากใน zip)
3. ล็อกอินด้วยบัญชีของคนที่จะใช้งาน แล้ว**ดับเบิลคลิก** `install-thai.bat` ตามปกติ
   (ไม่ต้องคลิกขวา Run as administrator)
4. Windows จะถามสิทธิ์ผู้ดูแลระบบหนึ่งครั้ง ให้กด **Yes**
5. เปิด ONLYOFFICE ใหม่ เมนูจะเป็นภาษาไทย

ถ้าเครื่องมีหลายบัญชี ให้แต่ละบัญชีดับเบิลคลิก `install-thai.bat` เอง

### ถอนการติดตั้ง
ดับเบิลคลิก `uninstall-thai.bat` แล้วกด Yes ตัวถอนจะลบไฟล์ภาษาไทย คืนไฟล์หน้า Home เดิม และตั้งภาษากลับเป็นอังกฤษ

### ข้อควรรู้
- ในหน้า Settings จะไม่มี "ภาษาไทย" ในรายการเลือกภาษา เป็นเรื่องปกติ
  อย่าเปลี่ยน Interface language แล้วกด Apply เพราะจะกลับเป็นภาษาอังกฤษ ถ้าเผลอกดให้รัน `install-thai.bat` ใหม่
- เมื่ออัปเดต ONLYOFFICE ไฟล์ภาษาไทยจะถูกเขียนทับ ให้รัน `install-thai.bat` ใหม่
- ปุ่ม OK และชื่อเฉพาะบางคำ (PDF, SmartArt, Pivot) คงไว้เป็นภาษาอังกฤษ

## ฟังก์ชันไทยในสเปรดชีต (ใหม่ใน 1.1.0)

| สูตร | ผลลัพธ์ | ใน Excel |
|---|---|---|
| `=BAHTTEXT(1234.5)` | หนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบสตางค์ | มี |
| `=THAINUMTEXT(3.14)` | สามจุดหนึ่งสี่ | ไม่มี |
| `=THAIDATE(A1)` | 22 ธันวาคม 2569 | ไม่มี |
| `=THAIDATE(A1,"วันddddที่ d mmm bb")` | วันอังคารที่ 22 ธ.ค. 69 | ไม่มี |
| `=THAIDIGIT(TEXT(A1,"#,##0.00"))` | ๑,๒๓๔.๕๐ | มีชื่อนี้ แต่ไม่ได้ทดสอบเทียบ |

- รูปแบบของ `THAIDATE`: `d` วัน, `m` เดือน, `b` ปี พ.ศ., `y` ปี ค.ศ.
- `BAHTTEXT` อ่านจากค่าจริงในเซลล์ ปัดเป็น 2 ตำแหน่ง ไม่ได้อ่านจากเลขที่จัดรูปแบบให้เห็น
- ไฟล์ที่มี `THAINUMTEXT` หรือ `THAIDATE` จะขึ้น `#NAME?` เมื่อ Excel คำนวณใหม่
- ทดสอบฟังก์ชันกับ ONLYOFFICE 10.0 บน Linux แล้ว ส่วนตัวติดตั้งบน Windows ยังไม่ได้ทดสอบ

## ตัวติดตั้งทำอะไรบ้าง

| ไฟล์ในแพตช์ | ไปไว้ที่ (ในโฟลเดอร์ติดตั้ง ONLYOFFICE) | ใช้กับ |
|---|---|---|
| `th/<editor>/<part>/locale/th.json` (14 ไฟล์) | `editors\web-apps\apps\<editor>\<part>\locale\th.json` | หน้าแก้ไขเอกสารทุกชนิด |
| `desktop/th.qm` | `langs\th.qm` | เมนูและกล่องโต้ตอบของตัวโปรแกรม |
| `desktop/home-th.json` | แทรกเข้า `index.html` โดย `desktop/patch-home.ps1` (สำรองเดิมเป็น `index.html.thbak`) | หน้า Home / Settings |
| `bahttext/plugin/` | `editors\sdkjs-plugins\{7B41C5D2-3E8A-4F6B-9C17-BA8777E87001}\` | ฟังก์ชันไทยในสเปรดชีต |
| `bahttext/native.js` | ต่อท้าย `editors\sdkjs\cell\sdk-all.js` และปิดชื่อ `BAHTTEXT` เปล่าของเดิม โดย `bahttext/patch-bahttext.ps1` (ตัวถอนคืนค่าเดิมให้) | บันทึกไฟล์และส่งออก PDF |

และตั้งค่า registry `HKCU\Software\ONLYOFFICE\DesktopEditors\locale = th` ให้บัญชีที่ล็อกอินอยู่
(และ `HKLM\...\locale = th` เป็นค่าเริ่มต้นของบัญชีอื่นในเครื่อง)

## สำหรับผู้พัฒนา

- `tools/translations/strings.json` ข้อความภาษาอังกฤษที่ไม่ซ้ำกันจาก `en.json` ของ [ONLYOFFICE/web-apps](https://github.com/ONLYOFFICE/web-apps)
- `tools/translations/out/t*.json` คำแปลตามลำดับ id ของ `strings.json`
- `tools/scripts/check.py` ตรวจว่าตัวแปร (`%1`, `<br>`, `{0}` ฯลฯ) ครบ, `tools/scripts/merge.py` สร้าง `th/` ใหม่
- `desktop/th.ts` ไฟล์ต้นฉบับของ `th.qm` (สร้างด้วย `lrelease th.ts`) จาก `win-linux/langs/en.ts` ของ [ONLYOFFICE/desktop-apps](https://github.com/ONLYOFFICE/desktop-apps)
- `bahttext/plugin/scripts/code.js` โค้ดของฟังก์ชันไทย แก้แล้วให้รัน `tools/scripts/build_bahttext.py` เพื่อสร้าง `bahttext/native.js` ใหม่

พบคำแปลที่ควรปรับ แจ้งได้ที่ Issues หรือส่ง Pull request

## สัญญาอนุญาต

GNU Affero General Public License v3.0 (ดู [LICENSE](LICENSE)) เช่นเดียวกับต้นฉบับของ ONLYOFFICE

---

## English

Community Thai translation for **ONLYOFFICE Desktop Editors on Windows**: all editors (document, spreadsheet,
presentation, PDF, Visio), the app shell menus, and the Home page. Tested with **ONLYOFFICE 10.0 (10.0.0.169, x64)**.
Since 1.1.0 it also adds the spreadsheet functions `BAHTTEXT`, `THAINUMTEXT`, `THAIDATE` and `THAIDIGIT`.

**This is a community project, not affiliated with or endorsed by Ascensio System SIA / ONLYOFFICE.**

**Install:** download the zip from [Releases](../../releases/latest), extract it, double-click `install-thai.bat`
as the normal user (not "Run as administrator") and click Yes on the UAC prompt, then restart ONLYOFFICE.
**Uninstall:** double-click `uninstall-thai.bat`.
Re-run the installer after every ONLYOFFICE update. Thai does not appear in the Settings language list; changing the
language there and pressing Apply switches back to the selected language.

License: AGPL-3.0.
