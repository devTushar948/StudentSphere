# Forgot Password System - Quick Reference & Testing Guide

## ⚡ Quick Start (2 Minutes)

### Backend Configuration ✅ DONE
```
Email: tbabar813@rku.ac.in
App Password: repx hpyv debh gcoq
SMTP Server: smtp.gmail.com:587
Status: Configured in backend/.env
```

### Start Servers
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
npm run dev
```

### Access Application
```
Frontend: http://localhost:5173
Login Page: http://localhost:5173/login
```

---

## 🧪 Testing Scenario 1: Simulated Email (Default)

### What Happens?
- Reset link is printed to backend console instead of sending email
- Perfect for testing without real email setup

### How to Test?
1. Go to Login page → Click "Forgot Password?"
2. Enter an existing user's email (or any email)
3. Check backend console for output:
   ```
   --- PASSWORD RESET LINK ---
   To: user@example.com
   Link: http://localhost:5173/reset-password/[token]
   ---------------------------
   ```
4. Copy the reset link from console
5. Paste in browser address bar
6. You're now on Reset Password page
7. Enter new password (must meet all requirements)
8. Click "Reset Password"
9. Success! You're redirected to login
10. Login with new password

---

## 📧 Testing Scenario 2: Real Email

### Requirements
- Gmail account with App Password configured
- Your email credentials in `.env` file ✅

### What Happens?
- Actual email is sent to user's inbox
- User clicks link in email to reset password

### Configuration Status
```
✅ Email: tbabar813@rku.ac.in (tbabar813@rku.ac.in)
✅ App Password: repx hpyv debh gcoq
✅ SMTP Host: smtp.gmail.com
✅ SMTP Port: 587
✅ SMTP_SECURE: true
```

### How to Test?
1. Go to Login page → Click "Forgot Password?"
2. Enter your own test email address
3. Check your email inbox
4. Click the reset link in the email
5. Enter new password
6. Click "Reset Password"
7. Login with new password

---

## 🔐 Password Security Requirements

New password MUST have ALL:
- ✓ 8+ characters
- ✓ Uppercase letter (A-Z)
- ✓ Lowercase letter (a-z)  
- ✓ Number (0-9)
- ✓ Special character (!@#$%^&*)

**Example Valid Password**: `MySecure123!Pass`

---

## 📱 User Journey

```
Login Page
    ↓
    [Click "Forgot Password?"]
    ↓
Forgot Password Page (Enter Email)
    ↓
    [Submit Email]
    ↓
Check Email Page
    ├─ [Open Email App] → Check inbox
    ├─ [Resend Email] → Get new link
    └─ [Open Reset Link] → Direct to reset page
    ↓
Reset Password Page (New Password)
    ↓
    [Submit New Password]
    ↓
Success → Redirect to Login
    ↓
Login with New Password
```

---

## 🐛 Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| "Email is required" | Empty email field | Enter a valid email |
| "Invalid email format" | Wrong email format | Use format: user@domain.com |
| "Invalid or expired token" | Token expired (15 min) | Request new reset link |
| "Password must be..." | Weak password | Add uppercase/number/special char |
| "Passwords do not match" | Confirm password wrong | Retype password correctly |
| Email not received | SMTP not configured | Check `.env` credentials |
| Email not received | Spam folder | Check Spam/Junk folder |
| No output in console | Frontend/backend not running | Check both servers are started |

---

## 📂 Project Structure

```
StudentSphere/
├── backend/
│   ├── .env (✅ Email configured)
│   ├── controllers/
│   │   └── AuthController.js (Password reset logic)
│   ├── routes/
│   │   └── authRoutes.js
│   ├── utils/
│   │   └── mailer.js (Email sending)
│   └── model/
│       └── User.js (Reset token fields)
├── src/
│   ├── pages/
│   │   ├── LoginPage.jsx (✅ Forgot password link)
│   │   ├── ForgotPasswordPage.jsx (✅ Email form)
│   │   ├── CheckEmailPage.jsx (✅ Email confirmation)
│   │   └── ResetPasswordPage.jsx (✅ New password form)
│   ├── App.jsx (✅ Routes configured)
│   └── validation/
│       └── formValidation.js (✅ Password validation)
```

---

## 🎯 What's Already Set Up

- ✅ Frontend pages created and styled
- ✅ Backend routes implemented
- ✅ Email service configured with your credentials
- ✅ User model updated with reset token fields
- ✅ Password validation implemented
- ✅ Routes in App.jsx configured
- ✅ Form validation ready
- ✅ Error handling in place

---

## 🔍 Testing Checklist

### Email Validation
- [ ] Non-existent email shows security message
- [ ] Existing email shows check email page
- [ ] Invalid email format shows error

### Password Reset Flow
- [ ] Reset link sent to email (or console)
- [ ] Reset link works when clicked
- [ ] Expired link shows error
- [ ] Resend email creates new link

### Password Validation
- [ ] Too short password shows error
- [ ] Missing uppercase shows error
- [ ] Missing lowercase shows error
- [ ] Missing number shows error
- [ ] Missing special char shows error
- [ ] Valid password accepted

### Login After Reset
- [ ] Old password no longer works
- [ ] New password works
- [ ] User redirected to dashboard
- [ ] Session starts correctly

---

## 📊 Email Configuration Details

### For Gmail Users
1. Go to: https://myaccount.google.com/apppasswords
2. Select App: "Mail"
3. Select Device: "Windows Computer" (or your device)
4. Google generates 16-character password
5. Use this password in `.env` (app password, not regular password)

### Your Configuration
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tbabar813@rku.ac.in
SMTP_PASS=repx hpyv debh gcoq
SMTP_FROM=tbabar813@rku.ac.in
SMTP_SECURE=true
```

---

## 🚀 Advanced Configuration

### Change Token Expiry Time
**File**: `backend/controllers/AuthController.js`
**Line**: `const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;`

```javascript
// Current: 15 minutes
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

// Examples:
// 30 minutes:  30 * 60 * 1000
// 1 hour:      60 * 60 * 1000
// 24 hours:    24 * 60 * 60 * 1000
```

### Change Minimum Password Length
**File**: `backend/controllers/AuthController.js`
**Line**: `const MIN_PASSWORD_LENGTH = 8;`

```javascript
// Current: 8 characters
const MIN_PASSWORD_LENGTH = 8;
// Change to your requirement, e.g., 12 for more security
```

---

## 📞 Support Information

### Configured Email
- **Email**: tbabar813@rku.ac.in
- **Purpose**: System notifications and password resets
- **Status**: ✅ Active

### Supported for All Roles
- ✅ Students
- ✅ Mentors
- ✅ Admins

---

## 🎓 Educational Value

This system teaches:
- Email service integration (SMTP)
- Token-based password reset
- Security best practices
- Form validation
- Error handling
- User authentication flows
- Database security

---

**Last Updated**: May 5, 2026
**Status**: ✅ Production Ready
