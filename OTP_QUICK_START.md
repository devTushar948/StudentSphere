# OTP Password Reset - Quick Start Guide 🚀

## What's New?

Your password reset system now uses **OTP (One-Time Passwords)** instead of email links. It's more secure and easier to use!

---

## ⚡ Start in 30 Seconds

### Step 1: Start Backend
```bash
cd backend
npm start
```

**Look for:**
```
✅ SMTP Connection Verified - Ready to send emails
```

### Step 2: Start Frontend (if not running)
```bash
cd ..
npm run dev
```

### Step 3: Go to Login
```
http://localhost:5173/login
```

---

## 🧪 Test Password Reset

### Flow:

1. **Click "Forgot Password?"**
   - You'll see a form asking for email

2. **Enter Email Address**
   - Use an existing user's email
   - Click "Send OTP"

3. **Get Your OTP**
   - **Real Email**: Check inbox for 6-digit code
   - **Console Test**: Look for OTP box in terminal output

4. **Enter OTP**
   - Type 6 digits into the boxes
   - Fields auto-advance as you type
   - Click "Verify OTP"

5. **Reset Password**
   - Enter new password (must have uppercase, lowercase, number, special char)
   - Confirm password
   - Click "Reset Password"

6. **Login**
   - Redirected to login page
   - Login with new password ✅

---

## 📧 Where to Find OTP

### Option A: Real Email
1. Check your inbox for email from tbabar813@rku.ac.in
2. Subject: "Student Sphere password reset OTP for [role] account"
3. Get 6-digit code from email
4. Enter it on the verification page

### Option B: Console (Testing)
1. Check backend console for this box:
   ```
   ╔════════════════════════════════════════════════════════╗
   ║         PASSWORD RESET OTP (SIMULATED)                 ║
   ╠════════════════════════════════════════════════════════╣
   ║ To: user@example.com                                   ║
   ║ OTP: 123456                                            ║
   ║ Valid for: 10 minutes                                  ║
   ╚════════════════════════════════════════════════════════╝
   ```
2. Copy the 6-digit OTP
3. Enter it on the verification page

---

## 🎨 OTP Verification Page Features

✨ **Beautiful Input**
- 6 separate digit boxes
- Auto-focus and auto-advance
- Paste support (e.g., paste "123456" and it fills all boxes)

🎯 **User-Friendly**
- Arrow keys to navigate
- Backspace to delete
- Real-time validation
- Clear error messages

⏱️ **Smart Timing**
- OTP valid for 10 minutes
- Resend button available
- 30-second cooldown between resends

🔒 **Security**
- Max 5 incorrect attempts
- Shows remaining attempts
- Blocks after max attempts (request new OTP)

---

## ❌ Common Issues & Fixes

### Issue: "Invalid OTP"
**Cause**: Wrong code entered
**Fix**: 
1. Check your email again for correct code
2. Or click "Resend OTP" to get a new code
3. Try again

### Issue: "OTP has expired"
**Cause**: More than 10 minutes passed
**Fix**: Click "Resend OTP" to get a new code

### Issue: "Too many incorrect attempts"
**Cause**: 5+ wrong attempts
**Fix**: Click "Resend OTP" to get a new code and start over

### Issue: "Session expired"
**Cause**: More than 5 minutes after OTP verification
**Fix**: Go back and start the password reset again

### Issue: Email not received
**Cause**: 
- SMTP not configured
- Spam folder
- Email blocked

**Fix**:
- Check spam/junk folder
- For testing, use console output
- Check backend console for errors

### Issue: OTP never arrives
**Cause**: SMTP configuration
**Fix**:
- Check backend console for connection status
- Verify `.env` file has correct credentials
- If showing "Simulating email", copy OTP from console box

---

## 📊 OTP Requirements

- ✅ 6 digits (0-9 only)
- ✅ Valid for 10 minutes
- ✅ Max 5 wrong attempts
- ✅ Resendable anytime
- ✅ Secure hashing (SHA-256)

---

## 🔐 Password Requirements

New password must have:
- ✅ 8+ characters
- ✅ Uppercase letter (A-Z)
- ✅ Lowercase letter (a-z)
- ✅ Number (0-9)
- ✅ Special character (!@#$%^&*)

**Example**: `MyNewPass123!`

---

## 📝 Test Scenarios

### Scenario 1: Happy Path (Success)
```
1. Enter email → Send OTP
2. Receive OTP → Enter correctly
3. Verify success → Reset Password
4. Enter new password → Success
5. Login with new password ✅
```

### Scenario 2: Wrong OTP
```
1. Enter email → Send OTP
2. Enter wrong OTP (attempt 1)
3. System shows: "Invalid OTP" (4 attempts left)
4. Enter correct OTP on 2nd try
5. Verify success ✅
```

### Scenario 3: Resend OTP
```
1. Enter email → Send OTP
2. Wait more than 10 minutes (OTP expires)
3. Click "Resend OTP"
4. New OTP sent → Enter new code
5. Verify success ✅
```

### Scenario 4: Multiple Failed Attempts
```
1. Enter email → Send OTP
2. Enter wrong OTP 5 times
3. System blocks access after 5th attempt
4. Click "Resend OTP"
5. New OTP sent → Can try again
```

---

## 🎯 Testing Checklist

- [ ] Backend shows SMTP verified on startup
- [ ] Can click "Forgot Password?" on login page
- [ ] Can enter email and click "Send OTP"
- [ ] Redirected to OTP verification page
- [ ] OTP received in email or console
- [ ] Can enter OTP into 6 boxes
- [ ] Fields auto-advance as typing
- [ ] Can paste full OTP (fills all boxes)
- [ ] "Verify OTP" button works
- [ ] Redirected to reset password page
- [ ] Can enter new password
- [ ] Password validation works
- [ ] Can reset password successfully
- [ ] Redirected to login with success message
- [ ] Can login with new password
- [ ] Old password doesn't work anymore
- [ ] "Resend OTP" button works with cooldown
- [ ] Max attempts limit works (5 attempts)
- [ ] Error messages are clear

---

## 💡 Pro Tips

1. **Test All Roles**: Try forgot password with student, mentor, and admin accounts
2. **Check Console**: Watch backend console for detailed logs
3. **Test Resend**: Try resending OTP multiple times
4. **Test Wrong OTP**: Intentionally enter wrong code to see attempt counter
5. **Check Email**: Verify email format and styling in inbox

---

## 📊 New Pages

**Created:**
- ✅ `src/pages/OtpVerificationPage.jsx` - Beautiful OTP input with auto-advance

**Updated:**
- ✅ `src/pages/ForgotPasswordPage.jsx` - Now sends OTP
- ✅ `src/pages/ResetPasswordPage.jsx` - Now uses temp token
- ✅ `src/App.jsx` - Added OTP verification route

---

## 🔄 Backend Changes

**Updated:**
- ✅ `backend/controllers/AuthController.js` - OTP generation & verification
- ✅ `backend/utils/mailer.js` - Send OTP emails
- ✅ `backend/routes/authRoutes.js` - New OTP endpoints
- ✅ `backend/model/User.js` - OTP storage fields

**API Endpoints:**
1. `POST /api/auth/forgot-password` - Send OTP
2. `POST /api/auth/verify-otp` - Verify OTP
3. `POST /api/auth/reset-password` - Reset password

---

## 📞 Your Configuration

```
Email: tbabar813@rku.ac.in
Password: repxhpyvdebhgcoq
SMTP: smtp.gmail.com:587
Status: ✅ Working
```

---

## 🚀 Ready to Test!

Everything is set up and ready. Start your backend and test the new OTP-based password reset system!

```bash
cd backend
npm start
```

Then go to: http://localhost:5173/login

Click "Forgot Password?" and test the flow!

---

**Enjoy your new, more secure OTP password reset system! 🎉**
