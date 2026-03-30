# StudentSphere Registration Testing Guide

## 📋 Pre-Testing Checklist

Before testing, ensure:

- [ ] Backend dependencies installed: `npm install`
- [ ] MongoDB connection configured in `.env`
- [ ] Frontend running on correct port (default: 5173)
- [ ] Backend running on correct port (default: 5000)

---

## 🧪 Test Case 1: Student Registration

### Steps:

1. Navigate to registration page: `http://localhost:5173/register`
2. Verify **Student button is highlighted** (default selection)
3. Verify **only student fields are visible**:
   - Full Name ✓
   - Email ✓
   - Password ✓
   - Confirm Password ✓
   - Phone Number ✓
   - College/University ✓
   - Year of Study ✓
   - Profile Image ✓
   - Terms Checkbox ✓

4. Fill in the form with valid data:

   ```
   Full Name: John Doe
   Email: john.student@example.com
   Password: Student@123456
   Confirm Password: Student@123456
   Phone: 9876543210
   College: Stanford University
   Year of Study: Sophomore
   Profile Image: (optional)
   ```

5. Accept terms and click "Create Student Account →"

### Expected Result:

- ✅ Success message appears: "Account created successfully as student! Redirecting to login..."
- ✅ Form clears automatically
- ✅ Token stored in localStorage
- ✅ User created in MongoDB `users` collection with `role: "student"`

### Verify in MongoDB:

```javascript
db.users.findOne({ email: "john.student@example.com" })
// Should return:
{
  _id: ObjectId(...),
  name: "John Doe",
  email: "john.student@example.com",
  password: "hashedPassword",
  phone_no: "9876543210",
  role: "student",
  college: "Stanford University",
  year_of_study: 2,
  total_points: 0,
  status: "Active",
  createdAt: ISODate(...),
  updatedAt: ISODate(...)
}
```

---

## 🧪 Test Case 2: Mentor Registration

### Steps:

1. Navigate back to registration page
2. Click **Mentor button**
3. Verify **only mentor fields are visible** now:
   - Full Name ✓
   - Email ✓
   - Password ✓
   - Confirm Password ✓
   - Phone Number ✓
   - Primary Expertise ✓
   - Years of Experience ✓
   - Current Organization ✓
   - Profile Image ✓
   - Terms Checkbox ✓

4. Fill in the form:

   ```
   Full Name: Jane Smith
   Email: jane.mentor@example.com
   Password: Mentor@123456
   Confirm Password: Mentor@123456
   Phone: 9876543211
   Primary Expertise: Machine Learning
   Years of Experience: 5+ years
   Current Organization: Google
   Profile Image: (optional)
   ```

5. Accept terms and click "Create Mentor Account →"

### Expected Result:

- ✅ Success message appears: "Account created successfully as mentor! Redirecting to login..."
- ✅ Form clears automatically
- ✅ Token stored in localStorage
- ✅ User created in MongoDB `users` collection with `role: "mentor"`

### Verify in MongoDB:

```javascript
db.users.findOne({ email: "jane.mentor@example.com" })
// Should return:
{
  _id: ObjectId(...),
  name: "Jane Smith",
  email: "jane.mentor@example.com",
  password: "hashedPassword",
  phone_no: "9876543211",
  role: "mentor",
  primary_expertise: "Machine Learning",
  years_of_experience: 5,
  current_organization: "Google",
  profit: 0,
  status: "Active",
  createdAt: ISODate(...),
  updatedAt: ISODate(...)
}
```

---

## 🧪 Test Case 3: Validation & Error Handling

### Test 3.1: Duplicate Email

1. Try registering with the same email as student registration test
2. Expected: Error message "Email already registered"

### Test 3.2: Weak Password

1. Enter password: "weak"
2. Expected: Error message "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character"

### Test 3.3: Password Mismatch

1. Password: "Student@123456"
2. Confirm Password: "Different@123456"
3. Expected: Error message "Passwords do not match"

### Test 3.4: Invalid Email

1. Email: "notanemail"
2. Expected: Error message "Valid email is required"

### Test 3.5: Missing Required Fields

1. Leave a required field empty
2. Expected: Error message for that field

---

## 🧪 Test Case 4: Student Login

### Steps:

1. Navigate to login page
2. Select **Student** option (if applicable)
3. Enter credentials:
   ```
   Email: john.student@example.com
   Password: Student@123456
   ```
4. Click Login

### Expected Result:

- ✅ Login successful message
- ✅ Token returned and verified
- ✅ User data displayed: name, email, role, total_points
- ✅ Redirected to student dashboard

### API Response Example:

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIS...",
  "student": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john.student@example.com",
    "role": "student",
    "total_points": 0
  }
}
```

---

## 🧪 Test Case 5: Mentor Login

### Steps:

1. Navigate to login page
2. Select **Mentor** option (if applicable)
3. Enter credentials:
   ```
   Email: jane.mentor@example.com
   Password: Mentor@123456
   ```
4. Click Login

### Expected Result:

- ✅ Login successful message
- ✅ Token returned and verified
- ✅ User data displayed: name, email, role
- ✅ Redirected to mentor dashboard

---

## 🧪 Test Case 6: Profile Picture Upload

### Steps:

1. During registration, click on "Drag & drop or browse"
2. Select a JPG or PNG file (less than 5MB)
3. File name should appear in the upload box
4. Complete registration

### Expected Result:

- ✅ File uploaded to `/backend/uploads/` directory
- ✅ Filename stored in user document
- ✅ Image can be retrieved later

### Test Invalid Files:

- Large file (>5MB): Should show error "Image must be smaller than 5MB"
- Wrong format (.pdf, .doc): Should show error "Only JPG and PNG are allowed"

---

## 📊 MongoDB Verification

### Check all users created:

```javascript
db.users.find();
```

### Check student count:

```javascript
db.users.countDocuments({ role: "student" });
```

### Check mentor count:

```javascript
db.users.countDocuments({ role: "mentor" });
```

---

## 🔍 Browser Console Checks

Open DevTools (F12) and check:

### 1. Network Tab:

- ✅ POST /api/students/register (201 Created)
- ✅ POST /api/mentors/register (201 Created)
- ✅ Requests contain correct form data
- ✅ Responses contain token

### 2. Application Tab (LocalStorage):

- ✅ `token` key exists with JWT value
- ✅ `userRole` key exists with "student" or "mentor"

### 3. Console:

- ✅ No error messages
- ✅ Form submission logged (if kept in code for debugging)

---

## ✅ Success Criteria

All the following should be true:

| Criterion                                             | Status |
| ----------------------------------------------------- | ------ |
| Student registration creates user with role="student" | ✅     |
| Mentor registration creates user with role="mentor"   | ✅     |
| Only relevant form fields shown per role              | ✅     |
| Validation errors displayed correctly                 | ✅     |
| Duplicate email prevented                             | ✅     |
| JWT token returned on success                         | ✅     |
| User stored in Users table (not separate tables)      | ✅     |
| Profile picture upload works                          | ✅     |
| Login works for both roles                            | ✅     |
| Password hashing working (not plaintext)              | ✅     |

---

## 🐛 Troubleshooting

### Issue: "Network Error" during registration

- **Solution**: Check backend is running on correct port (5000)
- **Solution**: Check CORS is enabled
- **Solution**: Check MongoDB connection is active

### Issue: "Email already registered" but first time

- **Solution**: Check MongoDB for duplicate entries
- **Solution**: Clear database and restart

### Issue: Form shows all fields simultaneously

- **Solution**: Clear browser cache
- **Solution**: Reload page completely (Ctrl+Shift+R)

### Issue: Token not stored in localStorage

- **Solution**: Check browser allows localStorage
- **Solution**: Check console for errors
- **Solution**: Verify token is in API response

### Issue: File upload fails

- **Solution**: Check multer configuration
- **Solution**: Verify upload directory exists: `/backend/uploads/`
- **Solution**: Check file size (max 5MB)
- **Solution**: Check file type (only JPEG, PNG)

---

## 📝 Test Report Template

```
Date: ___________
Tester: ___________

Test Case 1 (Student Registration): [ ] PASS [ ] FAIL [ ] SKIP
Notes: _________________________________

Test Case 2 (Mentor Registration): [ ] PASS [ ] FAIL [ ] SKIP
Notes: _________________________________

Test Case 3 (Validation): [ ] PASS [ ] FAIL [ ] SKIP
Notes: _________________________________

Test Case 4 (Student Login): [ ] PASS [ ] FAIL [ ] SKIP
Notes: _________________________________

Test Case 5 (Mentor Login): [ ] PASS [ ] FAIL [ ] SKIP
Notes: _________________________________

Test Case 6 (File Upload): [ ] PASS [ ] FAIL [ ] SKIP
Notes: _________________________________

Overall Result: [ ] ALL PASS [ ] SOME FAIL

Critical Issues Found:
_________________________________
_________________________________

Recommendations:
_________________________________
_________________________________
```

---

## 🚀 Next Steps After Testing

If all tests pass:

1. Deploy changes to production
2. Test with real users
3. Monitor error logs
4. Gather user feedback
5. Make improvements based on feedback
