# Auto-Attendance QR Code System (Updated)

## Overview

Students now have **three ways** to mark attendance automatically:

1. **Generic QR Code** - Student scans and enters their ID manually
2. **Student-Specific QR Code** - Teacher pre-selects a student, QR code auto-fills the ID
3. **Stored ID** - Student ID saved in browser localStorage for quick re-use

## How It Works

### Method 1: Generic QR Code (Teacher selects "No Student")
```
Teacher: Create Session → View QR → Don't select student
Student: Scan QR → Enter ID (1-6) → Auto-submit → ✓ Marked
```

### Method 2: Student-Specific QR Code (Recommended)
```
Teacher: Create Session → View QR → Select Student → Scan/Show QR
Student: Scan QR → Attendance auto-marked instantly → ✓ Marked
```

### Method 3: Stored ID (Returning Student)
```
First Visit: Scan Generic QR → Enter ID → ✓ ID saved to browser
Return Visit: Scan any QR → ✓ Attendance auto-marked with saved ID
```

## Technical Flow

### For Teachers

1. **Create Session** → Go to "Créer une séance"
2. **View QR Modal** → Click eye icon (👁️) in sessions table
3. **Select Student** (optional) → Use dropdown to find and select a specific student
4. **Share QR Code** → Display on projector or print
   - If student selected: QR includes `?student_id=X` parameter
   - If not selected: Generic QR, students can still use stored ID

### For Students

**First Time:**
1. Scan QR code → Opens `/attend?qrcode=...&student_id=X` (if pre-selected)
2. Page auto-detects student_id from URL
3. If found: Auto-submits immediately ✓
4. If not found: Shows form, student enters ID
5. After success: ID stored in localStorage for future sessions

**Return Visits:**
1. Scan any QR code
2. Page checks URL for `student_id` parameter
3. If not in URL, checks localStorage for saved ID
4. Auto-submits with saved ID
5. Success: Instant confirmation

## Browser Storage

### localStorage Keys
- `student_id` - The student's numeric ID
- `student_info` - JSON object with full student details

Example:
```javascript
// Stored data
localStorage.setItem('student_id', '5');
localStorage.setItem('student_info', JSON.stringify({
  id: 5,
  firstname: 'Meryem',
  lastname: 'Khalid',
  filiere: 'Mathematics',
  timestamp: 1703505600000
}));
```

### Clear Data
Students can manually clear their stored ID by:
1. Opening developer tools (F12)
2. Going to Application → localStorage
3. Removing `student_id` and `student_info` keys

Or by navigating to `/attend` and clicking "Marquer un autre étudiant" after a successful attendance.

## API Endpoint

**POST /api/attend_session**

```json
{
  "qrcode": "string",      // Required: QR code identifier
  "student_id": "number"   // Required: Student ID
}
```

Response (201):
```json
{
  "message": "Attendance marked successfully",
  "student": {
    "student_id": 5,
    "firstname": "Meryem",
    "lastname": "Khalid",
    "filiere": "Mathematics"
  },
  "session": {
    "class_id": 1,
    "class_name": "Web Programming",
    "filiere": "Computer Science",
    "datetime": "2025-11-09 09:00:00"
  }
}
```

## Frontend Pages

### `/sessions` - Session Management
- View all sessions
- Click eye icon → QR Code modal
- **NEW**: Student selector dropdown
- Auto-generate student-specific QR codes

### `/attend` - Attendance Marking
- Query params:
  - `qrcode` (required) - QR code identifier
  - `student_id` (optional) - Pre-filled student ID
- Auto-detects student ID from:
  1. URL parameter (`?student_id=X`)
  2. localStorage backup
- Auto-submits if ID is found
- Falls back to manual entry if needed
- Stores successful ID in localStorage

## Components

### New: `StudentSelector.tsx`
Dropdown component in QR modal that:
- Fetches all students from `/api/students`
- Allows searching by name or ID
- Pre-selects a student for QR generation
- Shows student details (name, ID, filiere)
- Clear selection button

### Updated: `Sessions/page.tsx`
- Import and use `StudentSelector`
- Split QR generation into `generateQRCode()` function
- Support dynamic QR URLs with optional `&student_id=X`
- Updated QR modal with student selection

### Updated: `Attend/page.tsx`
- Import `studentUtils` functions
- Auto-detect student ID on mount
- Auto-submit if ID is available
- Store student info on success
- Show loading state during auto-submit
- Indicate detected ID with visual feedback

## Utility Functions

### `lib/studentUtils.ts`

```typescript
// Get student ID from any available source
getStudentId(searchParams: URLSearchParams): number | null

// Store/retrieve from localStorage
storeStudentId(id: number): void
getStoredStudentId(): number | null

// Store/retrieve full student info
storeStudentInfo(info: StudentInfo): void
getStoredStudentInfo(): StudentInfo | null

// Clear all stored data
clearStudentData(): void
```

## Examples

### Example 1: Teacher Pre-selects Student

1. Teacher creates session "Web Programming"
2. Teacher clicks eye icon → QR modal
3. Teacher searches for "Sara" in Student Selector
4. Teacher selects "Sara Ait Taleb (ID: 1)"
5. QR code updates to: `http://10.117.108.160:3000/attend?qrcode=xyz&student_id=1`
6. Teacher displays QR on projector
7. Sara scans with her phone
8. Page loads `/attend?qrcode=xyz&student_id=1`
9. Page detects student_id=1 in URL
10. Auto-submits attendance
11. **✓ Instant confirmation** - No typing needed!

### Example 2: Generic QR with Stored ID

1. First class: Sara scans generic QR → Enters "1" → ✓ Success
2. Attendance page stores student_id=1 in localStorage
3. Second class: Sara scans different QR
4. Page detects no `student_id` in URL
5. Page checks localStorage → Finds student_id=1
6. Auto-submits with stored ID
7. **✓ Instant confirmation** again!

### Example 3: Manual Entry (Fallback)

1. Student scans generic QR with no stored ID
2. Page shows form with student ID input
3. Student types their ID manually
4. Page stores it for next time
5. ✓ Success

## Database

Same as before - `attendance` table with unique constraint on `(class_id, student_id)`:
- Prevents duplicate attendance records
- Auto-increments `attendance_id`
- Stores method='qr', timestamp, and metadata

## Security Considerations

⚠️ **Current Implementation (Development)**
- Student ID exposed in URL
- localStorage unencrypted
- No authentication
- Suitable for classroom demo/testing

🔒 **For Production**
- Implement user login/authentication
- Use JWT tokens with short expiration
- Encrypt sensitive data in localStorage
- Add HTTPS
- Implement rate limiting
- Add IP/geofencing
- Verify student enrollment in class
- Log all attendance changes

## Testing Checklist

- [ ] Teacher selects student → QR updates with `&student_id=X`
- [ ] Student scans pre-filled QR → Auto-submits instantly
- [ ] Student scans generic QR → Form shows, enters ID
- [ ] After first attendance → localStorage has student_id
- [ ] Second scan → Auto-submits with stored ID
- [ ] Clear button works → Form appears again
- [ ] Switching browsers → No stored ID (localStorage is browser-specific)
- [ ] Invalid QR → Error message displays
- [ ] Invalid student ID → Error message displays
- [ ] Duplicate attendance → Ignored (unique constraint)

## Files Changed

### Created
- `frontend/src/lib/studentUtils.ts` - Student ID utilities
- `frontend/src/components/StudentSelector.tsx` - Student dropdown selector

### Updated
- `frontend/src/app/attend/page.tsx` - Auto-detection & auto-submit
- `frontend/src/app/sessions/page.tsx` - Student selector in QR modal
- `backend/app.py` - Already has endpoint (no changes needed)

## Browser Compatibility

Works on all modern browsers with localStorage support:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Mobile: iOS Safari 14+, Chrome Mobile, Firefox Mobile

## FAQ

**Q: Can students use someone else's stored ID?**
A: Yes, localStorage is unencrypted. For security, add authentication.

**Q: What if a student clears their browser data?**
A: They'll see the form again and can enter their ID or be pre-selected by teacher.

**Q: Can teachers see which QR code each student scanned?**
A: Not yet. Metadata is stored but not displayed. Could add analytics dashboard.

**Q: What if WiFi network IP changes?**
A: Update `attendanceUrl` in `sessions/page.tsx` openQRModal function.

**Q: Can one QR code be used by multiple students?**
A: Yes, generic QR codes. For student-specific QR, only that student's ID is in the URL.

**Q: How long is the student ID stored?**
A: Until browser data is cleared. No expiration is set.

## Troubleshooting

### "ID not detected" message appears
- Check if `student_id` parameter is in URL
- Check browser localStorage (F12 → Application → Storage)
- Try entering ID manually

### QR code not auto-submitting
- Check network connectivity
- Check browser console for errors (F12)
- Ensure backend is running on port 5000

### Student info not storing
- Check localStorage is enabled
- Check browser privacy settings
- Try incognito/private browsing mode

### Dropdown not showing students
- Check `/api/students` endpoint is accessible
- Check network tab (F12) for 404 or 500 errors
- Refresh the page

## Future Enhancements

- [ ] QR code expiration (time-based)
- [ ] Bulk import student IDs to QR codes
- [ ] Attendance analytics dashboard
- [ ] Email confirmation after attendance
- [ ] Parent/student notifications
- [ ] Biometric verification (face recognition)
- [ ] NFC card support (tap instead of scan)
- [ ] Offline attendance (sync when online)
