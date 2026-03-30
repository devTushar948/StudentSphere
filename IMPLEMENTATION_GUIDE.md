# StudentSphere Registration System - Separate Pages Implementation

## ✅ Changes Implemented

### 1. **Created Separate Registration Pages**

#### StudentRegisterPage.jsx

- **Location**: `src/pages/StudentRegisterPage.jsx`
- **Shows**: Only student-specific form fields
- **Fields**: Full Name, Email, Password, Confirm Password, Phone, College/University, Year of Study, Profile Picture
- **Endpoint**: `POST /api/students/register`
- **Validation**: Only validates student-required fields

#### MentorRegisterPage.jsx

- **Location**: `src/pages/MentorRegisterPage.jsx`
- **Shows**: Only mentor-specific form fields
- **Fields**: Full Name, Email, Password, Confirm Password, Phone, Primary Expertise, Years of Experience, Current Organization, Profile Picture
- **Endpoint**: `POST /api/mentors/register`
- **Validation**: Only validates mentor-required fields

### 2. **Updated Routing (App.jsx)**

```javascript
/register          → Redirects to /register-student
/register-student  → StudentRegisterPage component
/register-mentor   → MentorRegisterPage component
```

**Navigation between pages**: Each page has a button to switch to the other registration type

### 3. **Added File Upload Middleware**

**Student Routes** (`backend/routes/studentRoutes.js`):

```javascript
router.post(
  "/register",
  uploadProfilePic.single("profile_pic"),
  registerStudent,
);
```

**Mentor Routes** (`backend/routes/mentorRoutes.js`):

```javascript
router.post(
  "/register",
  uploadProfilePic.single("profile_pic"),
  registerMentor,
);
```

### 4. **Improved Error Handling**

**StudentController** and **MentorController**:

- ✅ Validates all required fields before database operation
- ✅ Handles MongoDB ValidationError properly
- ✅ Handles duplicate key errors (11000)
- ✅ Always returns valid JSON response
- ✅ Fixed "Unexpected end of JSON input" error

**Enhanced Error Messages**:

```json
{
  "message": "Validation failed",
  "errors": ["email must be valid", ...]
}
```

---

## 🎯 Key Features

### Separate Registration Pages

- ✅ Student page only shows student fields
- ✅ Mentor page only shows mentor fields
- ✅ Navigation buttons to switch between pages
- ✅ Same beautiful UI maintained
- ✅ Same data table (Users) for both

### Unified Data Storage

- ✅ All users stored in Users table
- ✅ Role field distinguishes between "student" and "mentor"
- ✅ No duplicate tables needed
- ✅ Easier user management

### Improved Error Handling

- ✅ Validates required fields
- ✅ Checks for duplicate emails
- ✅ Handles file upload errors
- ✅ Returns proper JSON in all cases
- ✅ No "Unexpected end of JSON input" errors

---

## 📋 Registration Flow

### Student Registration

1. User visits `/register` (auto-redirects to `/register-student`)
2. User fills in **ONLY** student fields:
   - Full Name
   - Email
   - Password
   - Confirm Password
   - Phone Number
   - College/University
   - Year of Study
   - Profile Picture (optional)
3. Form validates only student fields
4. Submits `POST /api/students/register` with FormData
5. Backend creates User document with `role: "student"`
6. Returns JWT token
7. User redirected to login page

### Mentor Registration

1. User clicks "Mentor" button on student page or visits `/register-mentor`
2. User fills in **ONLY** mentor fields:
   - Full Name
   - Email
   - Password
   - Confirm Password
   - Phone Number
   - Primary Expertise
   - Years of Experience
   - Current Organization
   - Profile Picture (optional)
3. Form validates only mentor fields
4. Submits `POST /api/mentors/register` with FormData
5. Backend creates User document with `role: "mentor"`
6. Returns JWT token
7. User redirected to login page

---

## 🔌 Backend Configuration

### File Uploads

- **Directory**: `/backend/uploads/profilePics/`
- **Allowed Types**: JPEG, PNG, GIF, WebP
- **Max Size**: 5 MB
- **Auto-created**: Yes (directory created if missing)

### API Endpoints

#### Student Registration

```
POST /api/students/register
Content-Type: multipart/form-data

Request Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone_no": "9876543210",
  "college": "Stanford University",
  "year_of_study": "2",
  "profile_pic": [File] (optional)
}

Response (201):
{
  "message": "Student registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "student": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### Mentor Registration

```
POST /api/mentors/register
Content-Type: multipart/form-data

Request Body:
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "SecurePass123!",
  "phone_no": "9876543211",
  "primary_expertise": "Machine Learning",
  "years_of_experience": "5",
  "current_organization": "Google",
  "profile_pic": [File] (optional)
}

Response (201):
{
  "message": "Mentor registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "mentor": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "mentor"
  }
}
```

---

## ✅ Error Handling

### Common Errors & Solutions

| Error                            | Causes                          | Solution                                                         |
| -------------------------------- | ------------------------------- | ---------------------------------------------------------------- |
| "Email already registered"       | Email exists in system          | Use a different email                                            |
| "Validation failed"              | Missing/invalid required fields | Check all fields are filled correctly                            |
| "Password must contain..."       | Weak password                   | Use 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char |
| "Passwords do not match"         | Confirmation password different | Make sure both passwords are identical                           |
| "Only JPEG, PNG are allowed"     | Wrong file format               | Upload .jpg or .png file only                                    |
| "Image must be smaller than 5MB" | File too large                  | Compress image or use smaller file                               |

### Error Response Examples

**Duplicate Email:**

```json
{
  "message": "Email already registered"
}
```

**Validation Error:**

```json
{
  "message": "Validation failed",
  "errors": ["email must be valid", "Name must be at least 3 characters"]
}
```

**Server Error:**

```json
{
  "message": "Registration failed. Please try again."
}
```

---

## 🧪 Testing Checklist

- [ ] Student registration page shows only student fields
- [ ] Mentor registration page shows only mentor fields
- [ ] Can navigate from student page to mentor page (and vice versa)
- [ ] Student registration creates user with role="student"
- [ ] Mentor registration creates user with role="mentor"
- [ ] Profile picture uploads successfully
- [ ] Duplicate email is prevented
- [ ] Weak password shows error
- [ ] Non-matching passwords show error
- [ ] Required fields show validation errors if empty
- [ ] JWT token is returned and stored in localStorage
- [ ] User can login after successful registration
- [ ] No "Unexpected end of JSON input" errors

---

## 📊 Database Structure

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  phone_no: String,
  role: String ("student" | "mentor"),
  profile_pic: String (filename),
  status: String ("Active" | "Inactive" | "Suspended"),

  // Student fields (null for mentors)
  college: String,
  year_of_study: Number,
  field_of_study: String,
  bio: String,
  total_points: Number,

  // Mentor fields (null for students)
  primary_expertise: String,
  years_of_experience: Number,
  current_organization: String,
  profit: Number,

  createdAt: Date,
  updatedAt: Date
}
```

---

## 🚀 How to Run

### Backend

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:5000
```

### Frontend

```bash
npm install
npm run dev
# App runs on http://localhost:5173
```

### Test URLs

- Student Registration: `http://localhost:5173/register-student`
- Mentor Registration: `http://localhost:5173/register-mentor`
- Auto-redirect: `http://localhost:5173/register` → `/register-student`

---

## 📝 File Structure

```
StudentSphere/
├── src/
│   ├── pages/
│   │   ├── StudentRegisterPage.jsx      (NEW)
│   │   ├── MentorRegisterPage.jsx       (NEW)
│   │   ├── RegisterPage.jsx             (OLD - kept for reference)
│   │   └── ...
│   ├── App.jsx                          (UPDATED - routing)
│   └── ...
└── backend/
    ├── routes/
    │   ├── studentRoutes.js             (UPDATED - middleware)
    │   ├── mentorRoutes.js              (UPDATED - middleware)
    │   └── ...
    ├── controllers/
    │   ├── StudentController.js         (UPDATED - error handling)
    │   ├── MentorController.js          (UPDATED - error handling)
    │   └── ...
    └── ...
```

---

## 🔐 Security Notes

1. **Password Hashing**: All passwords are bcrypt-hashed before storage
2. **JWT Authentication**: 30-day expiring tokens
3. **File Validation**: Type and size validation on upload
4. **CORS Enabled**: Cross-origin requests properly configured
5. **Error Messages**: Don't leak sensitive information

---

## 🚨 Troubleshooting

### Issue: Pages still show both student and mentor fields

**Solution**: Clear browser cache (Ctrl+Shift+Delete) and rebuild frontend

### Issue: File upload fails silently

**Solution**: Check `/backend/uploads/` directory exists and is writeable

### Issue: "MongoDB connection failed"

**Solution**: Ensure .env has correct MONGO_URI and MongoDB is running

### Issue: Tokens not persisting

**Solution**: Check localStorage is enabled in browser, not in private mode

### Issue: 404 on registration endpoints

**Solution**: Ensure backend is running and routes are properly configured

---

## 📞 Support

For issues or questions:

1. Check console for error messages (F12)
2. Check network tab for API responses
3. Check backend logs for server errors
4. Verify all files have been updated correctly
5. Clear cache and restart servers
