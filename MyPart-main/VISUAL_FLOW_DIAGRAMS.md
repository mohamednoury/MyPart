# QR Code Attendance System - Visual Flow Diagrams

## 1. Scenario: Teacher Pre-Selects Student (Instant Attendance)

```
TEACHER SIDE                              STUDENT SIDE
═══════════════════════════════════════════════════════════════════════════

Step 1: Create Session
┌─────────────────────────┐
│ Create Session Form     │
│ - Filière              │
│ - Course Name          │
│ - Professor            │
└──────────┬──────────────┘
           │ Submit
           ▼
      Database
    ┌──────────┐
    │ New Class│ (qrcode=xyz123)
    │ session  │
    └──────────┘


Step 2: View QR Modal
┌─────────────────────────┐        
│ Sessions Table          │
│ [👁️ Eye Icon]          │
└──────────┬──────────────┘
           │ Click
           ▼
    ┌─────────────────────────────┐
    │   QR Code Modal             │
    │ ┌──────────────────────────┐│
    │ │ Student Selector         ││
    │ │ [Dropdown ▼]             ││
    │ │ Searching...             ││
    │ │ - Sara Ait Taleb (ID: 1) ││ ◄─── Click to select
    │ │ - Omar Nouri (ID: 2)     ││
    │ │ - Lina El Fassi (ID: 3)  ││
    │ └──────────────────────────┘│
    │                             │
    │ ℹ️ QR code contains ID      │
    │                             │
    │ ┌──────────────────────────┐│
    │ │  █████ ██ █████          ││ ◄─── Auto-generated QR
    │ │  █   █ ██ █   █          ││
    │ │  █ ██ █   █ ██ █         ││
    │ │  █   █ ██ █   █          ││
    │ │  █████ ██ █████          ││
    │ │ URL with student_id=1    ││
    │ └──────────────────────────┘│
    │ [Télécharger] [Fermer]      │
    └─────────────────────────────┘
           │
           │ Display on projector


STUDENT PHONE (WiFi: 10.117.108.160)
═══════════════════════════════════════════════════════════════════════════

Step 3: Student Scans QR
┌──────────────────────┐
│ 📱 Phone Camera      │
│ Scanning QR...       │
│     ▲                │
│     │ Scans QR       │
│  [QR Image]          │
└──────────────────────┘
           │
           ▼ Opens URL
    http://10.117.108.160:3000/attend
    ?qrcode=xyz123&student_id=1
           │
           ▼


Step 4: Auto-Detection & Auto-Submit
    ┌────────────────────────────────────┐
    │ /attend Page Loads                  │
    ├────────────────────────────────────┤
    │ 1. Parse URL params                │
    │    ✓ qrcode: xyz123               │
    │    ✓ student_id: 1                │
    │                                    │
    │ 2. Check if student_id in URL      │
    │    ✓ YES! Found: 1                │
    │                                    │
    │ 3. Auto-submit                     │
    │    POST /api/attend                │
    │    {                               │
    │      qrcode: "xyz123",             │
    │      student_id: 1                 │
    │    }                               │
    │                                    │
    │ 4. Store in localStorage           │
    │    student_id: "1"                 │
    │    student_info: {...}             │
    └────────────────────────────────────┘
           │
           ▼ Processing...
    ┌────────────────────────────────────┐
    │ 🔄 Enregistrement automatique...    │
    │                                    │
    │ Validating QR code...              │
    │ Validating student...              │
    │ Recording attendance...            │
    └────────────────────────────────────┘
           │
           ▼ Success!


Step 5: Confirmation Screen
    ┌────────────────────────────────────┐
    │ ✅ Présence Confirmée!              │
    ├────────────────────────────────────┤
    │                                    │
    │ 👤 Sara Ait Taleb                 │
    │    Computer Science                │
    │                                    │
    │ 📚 Web Programming                 │
    │    Computer Science                │
    │    2025-11-09 09:00:00             │
    │                                    │
    │ [Marquer un autre étudiant]        │
    └────────────────────────────────────┘
           │
           ▼ No Action Needed!
        (Automatic)
        
           
BACKEND/DATABASE
═══════════════════════════════════════════════════════════════════════════

POST /api/attend_session
   ↓
Validate QR code
   ├─ SELECT * FROM class WHERE qrcode='xyz123'
   ├─ Result: Found class_id=1
   │
   ▼
Validate Student
   ├─ SELECT * FROM student WHERE student_id=1
   ├─ Result: Found (Sara)
   │
   ▼
Record Attendance
   ├─ INSERT IGNORE INTO attendance
   │  (class_id, student_id, method, meta)
   │  VALUES (1, 1, 'qr', '...')
   │
   ├─ Timestamp auto-generated
   ├─ Meta: {device: mobile, scanned_at: ...}
   │
   ▼
Return Success Response (201)
{
  "message": "Attendance marked successfully",
  "student": {
    "student_id": 1,
    "firstname": "Sara",
    "lastname": "Ait Taleb",
    "filiere": "Computer Science"
  },
  "session": {
    "class_id": 1,
    "class_name": "Web Programming",
    "filiere": "Computer Science",
    "datetime": "2025-11-09 09:00:00"
  }
}
```

**Result: 0 seconds of student action required! ⚡**

---

## 2. Scenario: Returning Student (Using localStorage)

```
FIRST VISIT
═══════════════════════════════════════════════════════════════════════════

Student scans generic QR → Enters ID → Success → ID stored
                                              ↓
                                    localStorage:
                                    student_id: "1"
                                    student_info: {...}


SECOND VISIT (Same or Different Class)
═══════════════════════════════════════════════════════════════════════════

Student scans QR (without student_id parameter)
           │
           ▼ Opens URL
    http://10.117.108.160:3000/attend?qrcode=xyz456
           │
           ▼
    ┌────────────────────────────────────┐
    │ /attend Page Loads                  │
    ├────────────────────────────────────┤
    │ 1. Parse URL params                │
    │    ✓ qrcode: xyz456               │
    │    ✗ student_id: NOT FOUND         │
    │                                    │
    │ 2. Check localStorage              │
    │    ✓ Found student_id: "1"        │
    │                                    │
    │ 3. Auto-submit                     │
    │    POST /api/attend                │
    │    {                               │
    │      qrcode: "xyz456",             │
    │      student_id: 1                 │
    │    }                               │
    └────────────────────────────────────┘
           │
           ▼ Processing...
           
    ┌────────────────────────────────────┐
    │ 🔄 Enregistrement automatique...    │
    │ (Using stored ID)                  │
    └────────────────────────────────────┘
           │
           ▼ Success!
           
    ┌────────────────────────────────────┐
    │ ✅ Présence Confirmée!              │
    │    Sara Ait Taleb                  │
    └────────────────────────────────────┘

**Result: Still instant! No action needed! ⚡⚡**
```

---

## 3. Scenario: Generic QR (Student Types ID)

```
TEACHER                              STUDENT
═══════════════════════════════════════════════════════════════════════════

Create Session
         ↓
View QR Modal
         ↓
[Student Selector]
  Don't select anyone
         ↓
Generic QR Generated
    (no student_id param)
         ↓
Display QR
              │
              │ Scan
              ▼
    http://10.117.108.160:3000/attend
    ?qrcode=xyz789
              │
              ▼
    ┌────────────────────────────────────┐
    │ /attend Page Loads                  │
    ├────────────────────────────────────┤
    │ 1. Parse URL params                │
    │    ✓ qrcode: xyz789               │
    │    ✗ student_id: NOT FOUND         │
    │                                    │
    │ 2. Check localStorage              │
    │    ✗ NOT FOUND (private mode)      │
    │                                    │
    │ 3. Show form for manual entry      │
    └────────────────────────────────────┘
              │
              ▼
    ┌────────────────────────────────────┐
    │ Marquer Présence                   │
    ├────────────────────────────────────┤
    │ ID Étudiant: [_____]               │
    │                                    │
    │ Type: 1 (Sara)                     │
    │       2 (Omar)                     │
    │       etc.                         │
    │                                    │
    │ [Confirmer Présence]               │
    └────────────────────────────────────┘
              │
              │ Type: 1
              │ Click Button
              ▼
    ┌────────────────────────────────────┐
    │ 🔄 Enregistrement...                │
    │    POST /api/attend                │
    │    {qrcode, student_id: 1}         │
    └────────────────────────────────────┘
              │
              ▼ Success!
              
    ┌────────────────────────────────────┐
    │ ✅ Présence Confirmée!              │
    │    ID stored in localStorage       │
    │    for next time                   │
    └────────────────────────────────────┘

**Result: 5 seconds (type ID) on first visit, instant on return ⚡**
```

---

## 4. Data Priority Flowchart

```
Student scans QR & navigates to /attend page
                    │
                    ▼
    ┌──────────────────────────────────┐
    │ Try to get student_id from URL   │
    │ (?student_id=X parameter)        │
    └──────────────────────────────────┘
                    │
            ┌───────┴──────┐
            │              │
          YES              NO
            │              │
            ▼              ▼
        ┌─────┐    ┌──────────────────────────┐
        │AUTO │    │ Try localStorage         │
        │FILL │    │ student_id key exists?   │
        └─────┘    └──────────────────────────┘
            │              │
            │      ┌───────┴──────┐
            │      │              │
            │    YES              NO
            │      │              │
            │      ▼              ▼
            │    ┌─────┐    ┌──────────────┐
            │    │AUTO │    │ SHOW FORM    │
            │    │FILL │    │ Manual entry │
            │    └─────┘    └──────────────┘
            │      │              │
            │      └───────┬──────┘
            │              │
            └──────┬───────┘
                   │
                   ▼
        ┌────────────────────┐
        │ AUTO-SUBMIT        │
        │ POST /api/attend   │
        └────────────────────┘
                   │
         ┌─────────┴─────────┐
         │                   │
        OK                 ERROR
         │                   │
         ▼                   ▼
    SUCCESS            ┌──────────┐
    ✓ Confirm          │ Show error
    ✓ Store ID         │ Form stays
                       └──────────┘
```

---

## 5. Student ID Source Priority

```
         ┌─ URL Parameter?
         │  (?student_id=1)
         │      │
         │      ├─ YES → HIGHEST PRIORITY
         │      │        (teacher pre-selected)
         │      │
         │      └─ NO ↓
         │
         ├─ localStorage?
         │  (student_id key exists)
         │      │
         │      ├─ YES → MEDIUM PRIORITY
         │      │        (returning student)
         │      │
         │      └─ NO ↓
         │
         └─ Manual Form
            LOWEST PRIORITY
            (user types ID)


        EACH SOURCE TRIGGERS AUTO-SUBMIT
        (Except manual form - requires button click)
```

---

## 6. Browser Storage Timeline

```
Timeline: Multiple Class Sessions
═══════════════════════════════════════════════════════════════════════════

Class 1: Math (2:00 PM)
   │
   ├─ Scan generic QR (teacher didn't select student)
   ├─ See form
   ├─ Type: 1
   ├─ Click button
   ├─ ✓ Success
   └─ localStorage.setItem('student_id', '1')
      localStorage.setItem('student_info', '{...}')
             │
             ▼ Student's browser now remembers


Class 2: Physics (3:00 PM)  ← 1 hour later
   │
   ├─ Scan generic QR (different teacher)
   ├─ Page loads /attend?qrcode=abc456
   ├─ Check URL: no student_id
   ├─ Check localStorage: ✓ Found '1'
   ├─ Auto-submit with stored ID
   ├─ ✓ Success (instant!)
   └─ localStorage still has ID
      (ready for next class)
             │
             ▼


Class 3: Biology (4:00 PM)  ← 2 hours later
   │
   ├─ Scan teacher's QR who pre-selected Sara
   ├─ Navigate to: /attend?qrcode=def789&student_id=1
   ├─ Check URL: ✓ Found student_id=1
   ├─ Auto-submit immediately
   ├─ ✓ Success (instant!)
   └─ localStorage updated with latest data


Private Browser / Incognito Mode
   │
   ├─ No localStorage access
   ├─ Only URL parameter detection works
   ├─ Generic QR → See form (must type)
   ├─ Pre-selected QR → Auto-submit (teacher selected)
   └─ Closing browser → Data lost


Clearing Browser Data
   │
   ├─ User: Settings → Clear browsing data
   ├─ Select "Cookies and site data"
   ├─ Confirm
   └─ localStorage.clear() executed
      └─ Next QR scan → See form again
         (Back to manual entry until successful)
```

---

## 7. Complete System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                    ATTENDANCE SYSTEM ARCHITECTURE                 │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│          TEACHER INTERFACE              │
│                                         │
│  Sessions Page (/sessions)              │
│  ├─ List all sessions                  │
│  ├─ [👁️ Eye] → View QR Modal          │
│  │   ├─ Student Selector               │
│  │   │  ├─ Fetch from /api/students   │
│  │   │  ├─ Search box                  │
│  │   │  └─ Pre-select student         │
│  │   ├─ QR Code Display                │
│  │   │  └─ Dynamic URL generation     │
│  │   └─ Download button                │
│  └─ [👥 Users] → View attendees       │
└─────────────────────────────────────────┘
         │
         │ Creates Session
         ▼
┌─────────────────────────────────────────┐
│       BACKEND API ENDPOINTS              │
│                                         │
│ POST /api/attend_session                │
│ ├─ Input: {qrcode, student_id}         │
│ ├─ Validation:                         │
│ │  ├─ SELECT class by qrcode           │
│ │  └─ SELECT student by student_id     │
│ ├─ Record:                             │
│ │  └─ INSERT IGNORE INTO attendance    │
│ └─ Output: Success/Error               │
│                                         │
│ GET /api/students                       │
│ ├─ Returns: All students               │
│ └─ Used by: Student Selector           │
│                                         │
│ GET /api/sessions/X/attendees          │
│ ├─ Returns: Attendance records         │
│ └─ Used by: Attendees modal            │
└─────────────────────────────────────────┘
         │
         │
         ▼
┌─────────────────────────────────────────┐
│         DATABASE TABLES                  │
│                                         │
│ Table: class                            │
│ ├─ class_id (PK)                       │
│ ├─ qrcode (unique)                     │
│ ├─ datetime                            │
│ ├─ filiere                             │
│ ├─ teacher_id (FK)                     │
│ └─ class_name                          │
│                                         │
│ Table: student                          │
│ ├─ student_id (PK)                     │
│ ├─ firstname                           │
│ ├─ lastname                            │
│ ├─ email (unique)                      │
│ ├─ filiere                             │
│ └─ password                            │
│                                         │
│ Table: attendance ★                     │
│ ├─ attendance_id (PK)                  │
│ ├─ class_id (FK)                       │
│ ├─ student_id (FK)                     │
│ ├─ timestamp                           │
│ ├─ method ('qr')                       │
│ ├─ meta (JSON)                         │
│ └─ UNIQUE(class_id, student_id)        │
└─────────────────────────────────────────┘


┌─────────────────────────────────────────┐
│         STUDENT INTERFACE               │
│                                         │
│  Attend Page (/attend)                  │
│  ├─ Route params:                       │
│  │  ├─ ?qrcode=...                     │
│  │  └─ ?student_id=... (optional)      │
│  │                                     │
│  ├─ Auto-detection logic:               │
│  │  ├─ getStudentId() function         │
│  │  ├─ Check URL params first          │
│  │  ├─ Check localStorage fallback     │
│  │  └─ Return found ID                 │
│  │                                     │
│  ├─ Auto-submission:                    │
│  │  ├─ useEffect hook                  │
│  │  ├─ If ID found → submit            │
│  │  └─ Show loading state              │
│  │                                     │
│  └─ Fallback form:                      │
│     ├─ Show if no ID detected          │
│     ├─ Student types ID                │
│     └─ Manual submission               │
│                                         │
│  Success Screen                         │
│  ├─ Show student details               │
│  ├─ Show session details               │
│  ├─ Store ID in localStorage           │
│  └─ Ready for next class               │
└─────────────────────────────────────────┘
         │
         │ Scans QR
         ▼
┌─────────────────────────────────────────┐
│     BROWSER STORAGE (localStorage)       │
│                                         │
│ Key: student_id                         │
│ Value: "1"                              │
│ Scope: Per-browser                      │
│ Expiration: Never (user must clear)    │
│                                         │
│ Key: student_info                       │
│ Value: {                                │
│   id: 1,                                │
│   firstname: "Sara",                    │
│   lastname: "Ait Taleb",               │
│   filiere: "Computer Science",         │
│   timestamp: 1703505600000             │
│ }                                       │
└─────────────────────────────────────────┘
```

---

## 8. Error Handling Flow

```
Student Scans QR
         │
         ▼
  /attend page loads
         │
         ▼
  ┌──────────────────────┐
  │ Validation Checks    │
  └──────────────────────┘
         │
    ┌────┴────┬──────────┬──────────┐
    │          │          │          │
    ▼          ▼          ▼          ▼
 QR Valid? Student? Network? Form Valid?
    │          │          │          │
    N          N          N          N
    │          │          │          │
    ▼          ▼          ▼          ▼
ERROR:    ERROR:      ERROR:      ERROR:
Invalid   Student     Connection  Missing
QR Code   Not Found   Failed      ID

All show error message:
┌────────────────────────────────┐
│ ⚠️ Error Message               │
│ "Invalid QR code"              │
│ OR "Student not found"         │
│ OR "Connection error"          │
│ OR "Invalid ID"                │
└────────────────────────────────┘
         │
         ▼
Form stays visible:
Student can retry
```

---

This visual documentation shows how students can mark attendance with **zero typing required** when teachers pre-select them! 🎯
