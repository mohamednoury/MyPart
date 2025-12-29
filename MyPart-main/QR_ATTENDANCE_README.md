# QR Code Attendance System

## Overview

This system allows students to mark their attendance by scanning a QR code with their mobile device. When connected to the school WiFi network, students can scan the QR code displayed during class and instantly register their presence.

## How It Works

### For Teachers

1. **Create a Session**: Go to "Créer une séance" and create a new class session
2. **Display QR Code**: In the "Séances" page, click the eye icon (👁️) on any session to view its QR code
3. **Show to Students**: Display the QR code on a projector or print it out for students to scan

### For Students

1. **Connect to WiFi**: Ensure your phone is connected to the school WiFi network
2. **Scan QR Code**: Use your phone's camera or QR scanner app to scan the displayed code
3. **Enter Student ID**: You'll be redirected to the attendance page where you enter your student ID
4. **Confirm**: Click "Confirmer Présence" to mark your attendance
5. **Success**: You'll see a confirmation with your name and the class details

## Technical Details

### Backend API

**Endpoint**: `POST /api/attend_session`

**Request Body**:
```json
{
  "qrcode": "string (QR code identifier from class table)",
  "student_id": "number (Student ID)"
}
```

**Success Response** (201):
```json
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

**Error Responses**:
- `400`: Missing required fields (qrcode or student_id)
- `404`: Invalid QR code or student not found
- `500`: Server error

### Frontend Pages

#### 1. Sessions Page (`/sessions`)
- Displays all class sessions
- QR code button (eye icon) opens a modal with:
  - Generated QR code image
  - URL encoded with the session's QR code identifier
  - Download button to save QR code as PNG

#### 2. Attendance Page (`/attend`)
- Accessible via QR code scan: `http://10.117.108.160:3000/attend?qrcode=...`
- Query parameter: `qrcode` - The QR code identifier from the class
- Form to enter student ID
- Real-time validation and error handling
- Success confirmation with student and session details

### Database

**Attendance Table**:
- `attendance_id`: Primary key (auto-increment)
- `class_id`: Foreign key to class table
- `student_id`: Foreign key to student table
- `timestamp`: Auto-generated on insert
- `method`: 'qr' for QR code scans
- `meta`: JSON metadata (device info, scan time)
- Unique constraint on (`class_id`, `student_id`) prevents duplicates

### Configuration

**WiFi Network IP**: The QR codes are configured to use `http://10.117.108.160:3000`

To change the IP address:
1. Open `frontend/src/app/sessions/page.tsx`
2. Find the `openQRModal` function
3. Update the `attendanceUrl` variable with your network IP

Example:
```typescript
const attendanceUrl = `http://YOUR_IP:3000/attend?qrcode=${encodeURIComponent(session.qrcode)}`;
```

## Testing

### Backend Test

Run the attendance endpoint test:

```bash
cd backend
python test_attend_session.py
```

This will test:
- ✓ Valid attendance marking
- ✓ Invalid QR code rejection
- ✓ Invalid student ID rejection

### Manual Testing

1. Start backend:
   ```bash
   cd backend
   python app.py
   ```

2. Start frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Create a test session:
   - Go to http://localhost:3000/create-session
   - Create a new session

4. View QR code:
   - Go to http://localhost:3000/sessions
   - Click eye icon on your session
   - QR code will be displayed

5. Test attendance (simulate scan):
   - Copy the QR code URL or manually navigate to:
   - `http://10.117.108.160:3000/attend?qrcode=YOUR_QRCODE_VALUE`
   - Enter a valid student ID (1-6 from sample data)
   - Click "Confirmer Présence"

6. Verify attendance:
   - In sessions page, click the users icon
   - You should see the student listed as present

## Features

### Current Features ✓
- QR code generation with session-specific URLs
- Mobile-friendly attendance page
- Duplicate attendance prevention
- Real-time validation
- Success/error feedback
- Dark mode support
- Downloadable QR codes

### Future Enhancements (Not Yet Implemented)
- [ ] Student authentication/login
- [ ] Session expiration (time-based attendance window)
- [ ] GPS/location verification
- [ ] Multi-factor verification (QR + face recognition)
- [ ] Attendance analytics dashboard
- [ ] Email/SMS attendance confirmations
- [ ] Bulk attendance marking by teacher

## Security Notes

⚠️ **Important**: The current implementation bypasses authentication for testing purposes. Students only need to enter their ID number.

**For Production**:
1. Implement proper student authentication
2. Add session tokens/JWT
3. Verify student enrollment in the specific class
4. Add rate limiting to prevent abuse
5. Implement HTTPS for secure communication
6. Add geofencing to restrict attendance to campus

## Troubleshooting

### QR Code Not Scanning
- Ensure phone is on the correct WiFi network
- Check that the QR code image is clear and well-lit
- Try a different QR scanner app

### "Invalid QR code" Error
- The session may have been deleted
- The QR code data may be corrupted
- Check backend logs for details

### "Student not found" Error
- Verify the student ID is correct (1-6 in sample data)
- Check if student exists in database

### Cannot Connect to Server
- Verify backend is running on port 5000
- Verify frontend is running on port 3000
- Check firewall settings
- Ensure correct network IP is configured

## Sample Data

From `school_managemen.sql`:

**Students**:
- ID 1: Sara Ait Taleb (Computer Science)
- ID 2: Omar Nouri (Computer Science)
- ID 3: Lina El Fassi (Business Management)
- ID 4: Adam El Idrissi (Business Management)
- ID 5: Meryem Khalid (Mathematics)
- ID 6: Youssef Badr (Computer Science)

**Classes**:
- Class ID 1: Web Programming (QR: qr001.png)
- Class ID 6: Database (QR: 576f4f01-aaae-4386-982e-67e9eff9cffd)

## API Flow Diagram

```
Student Phone                 Frontend                  Backend                Database
     |                           |                         |                      |
     | 1. Scan QR Code           |                         |                      |
     |-------------------------->|                         |                      |
     |                           |                         |                      |
     | 2. Navigate to /attend    |                         |                      |
     |    ?qrcode=xyz            |                         |                      |
     |-------------------------->|                         |                      |
     |                           |                         |                      |
     | 3. Enter Student ID       |                         |                      |
     |    Click Submit           |                         |                      |
     |-------------------------->|                         |                      |
     |                           |                         |                      |
     |                           | 4. POST /api/attend     |                      |
     |                           |    {qrcode, student_id} |                      |
     |                           |------------------------>|                      |
     |                           |                         |                      |
     |                           |                         | 5. Validate QR code  |
     |                           |                         |--------------------->|
     |                           |                         |    SELECT class      |
     |                           |                         |<---------------------|
     |                           |                         |                      |
     |                           |                         | 6. Validate student  |
     |                           |                         |--------------------->|
     |                           |                         |    SELECT student    |
     |                           |                         |<---------------------|
     |                           |                         |                      |
     |                           |                         | 7. Insert attendance |
     |                           |                         |--------------------->|
     |                           |                         |    INSERT IGNORE     |
     |                           |                         |<---------------------|
     |                           |                         |                      |
     |                           | 8. Success response     |                      |
     |                           |<------------------------|                      |
     |                           |                         |                      |
     | 9. Show confirmation      |                         |                      |
     |<--------------------------|                         |                      |
```

## Files Modified/Created

### Backend
- ✓ `backend/app.py` - Added `attend_session` endpoint
- ✓ `backend/test_attend_session.py` - Test script for the new endpoint
- ✓ `backend/models.py` - Already had Attendance model (no changes needed)

### Frontend
- ✓ `frontend/src/app/api/attend/route.ts` - API route proxy
- ✓ `frontend/src/app/attend/page.tsx` - Attendance marking page
- ✓ `frontend/src/app/sessions/page.tsx` - Updated QR modal to generate real QR codes
- ✓ `frontend/package.json` - Already includes `qrcode` dependency

## Support

For issues or questions:
1. Check backend logs: Console output when running `app.py`
2. Check frontend logs: Browser console (F12)
3. Review database: Check `attendance` table for records
4. Run tests: Execute `test_attend_session.py`
