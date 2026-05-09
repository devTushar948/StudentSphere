# Forgot Password System - Complete Setup Guide

## Overview
The forgot password system is now fully configured and ready to use. This guide explains how the system works and how to test it.

## System Components

### 1. **Frontend Pages**
- **Login Page** (`src/pages/LoginPage.jsx`): Contains "Forgot Password?" link
- **Forgot Password Page** (`src/pages/ForgotPasswordPage.jsx`): User enters their email
- **Check Email Page** (`src/pages/CheckEmailPage.jsx`): Confirmation page with options to resend or open reset link
- **Reset Password Page** (`src/pages/ResetPasswordPage.jsx`): User sets new password

### 2. **Backend Routes**
- `POST /api/auth/forgot-password`: Request password reset
- `POST /api/auth/reset-password`: Reset password with token

### 3. **Email Configuration**
- Provider: Gmail SMTP
- Configuration file: `backend/.env`
- Configured credentials:
  - Email: `tbabar813@rku.ac.in`
  - App Password: `repx hpyv debh gcoq`

---

## System Flow

```
1. User clicks "Forgot Password?" on Login Page
   ↓
2. Redirected to Forgot Password Page
   ↓
3. User enters their email address
   ↓
4. Backend checks if email exists in database
   ├─ If NOT FOUND: Shows success message anyway (for security)
   └─ If FOUND: 
       ├─ Generates reset token
       ├─ Hashes token and stores in database (15-minute expiry)
       ├─ Sends reset link via email
       ↓
5. User redirected to Check Email Page
   ↓
6. User clicks link in email OR uses "Open Reset Link" button
   ↓
7. Redirected to Reset Password Page with token in URL
   ↓
8. User enters new password (must meet security requirements)
   ├─ 8+ characters
   ├─ Uppercase letter
   ├─ Lowercase letter
   ├─ Number
   └─ Special character
   ↓
9. Backend validates token (not expired, exists in database)
   ↓
10. Password hashed and saved to database
    ↓
11. Token cleared from database
    ↓
12. User redirected to Login Page
    ↓
13. User logs in with new password
```

---

## Email Sending Configuration

### Current Setup (Gmail)
**Location**: `backend/.env`

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tbabar813@rku.ac.in
SMTP_PASS=repx hpyv debh gcoq
SMTP_FROM=tbabar813@rku.ac.in
SMTP_SECURE=true
```

### Email Template
- **From**: tbabar813@rku.ac.in
- **Subject**: "Student Sphere password reset for [Role] account"
- **Content**: 
  - Plain text version
  - HTML version with formatted reset button
  - Expiry warning (15 minutes)

### Implementation File
- `backend/utils/mailer.js`: Handles email sending

---

## Database Schema

### User Model Fields
```javascript
resetPasswordToken: {
  type: String,
  default: null,
  select: false  // Hidden by default
}

resetPasswordExpires: {
  type: Date,
  default: null,
  select: false  // Hidden by default
}
```

### Token Management
- **Token Generation**: 32-byte random hex string
- **Storage**: SHA-256 hashed in database
- **Expiry**: 15 minutes (900,000 milliseconds)
- **Validation**: Checked against current timestamp

---

## Security Features

1. **Token Hashing**: Reset tokens are hashed before storage
2. **Time-based Expiry**: Tokens expire after 15 minutes
3. **One-time Use**: Token is cleared after password reset
4. **User Verification**: System checks if email exists (without revealing)
5. **Password Strength**: Required security checklist
6. **Role-based**: Works for Student, Mentor, and Admin roles

---

## Testing the System

### Step 1: Start the Backend Server
```bash
cd backend
npm install  # If not already done
npm start
```

### Step 2: Start the Frontend
```bash
cd ..
npm install  # If not already done
npm run dev
```

### Step 3: Test Password Reset (Simulated Email)
1. Go to `http://localhost:5173/login`
2. Click "Forgot Password?"
3. Enter any registered user's email (e.g., an email from a test account)
4. Check the backend terminal output - reset link will be printed like:
   ```
   --- PASSWORD RESET LINK ---
   To: user@example.com
   Link: http://localhost:5173/reset-password/[token]
   ---------------------------
   ```
5. Copy the link and paste it in the browser
6. You'll be redirected to the Reset Password page
7. Enter a new password meeting all requirements
8. Click "Reset Password"
9. You'll be redirected to login page with success message
10. Log in with new password

### Step 4: Test with Real Email (Using Your Email)
If you want to send actual emails instead of printing to terminal:
1. The system will automatically send emails via Gmail SMTP
2. Check your email inbox for the reset link
3. Click the link and follow the same steps above

---

## Troubleshooting

### Issue: Reset link not sent
**Solution**: 
- Check backend `.env` file has correct SMTP credentials
- Verify email address exists in database
- Check backend console for error messages

### Issue: Reset link expired
**Solution**: 
- Use "Resend Email" button on Check Email page
- Reset links expire after 15 minutes
- Time limit can be changed in `AuthController.js`: `RESET_TOKEN_TTL_MS = 15 * 60 * 1000`

### Issue: Password doesn't meet requirements
**Solution**: 
- Password must be at least 8 characters
- Must contain uppercase, lowercase, number, and special character
- Use the security checklist as guide

### Issue: "Invalid or expired reset token"
**Solution**: 
- Token may have expired (15-minute limit)
- Request a new password reset
- Token may not exist in database

### Issue: Email not received (Real Email Mode)
**Solution**: 
- Check Gmail SMTP credentials in `.env`
- Gmail may block less secure apps - use App Passwords
- Check spam/junk folder
- Verify email address is correct
- Check backend console for connection errors

---

## File Modifications Made

### Backend
- `backend/.env`: Updated SMTP credentials ✅

### Frontend
- All pages already exist and configured ✅
- Routes already set up in `src/App.jsx` ✅

### Routes
- `POST /api/auth/forgot-password`: Already implemented ✅
- `POST /api/auth/reset-password`: Already implemented ✅

---

## Email Service Configuration Details

### Why App Password?
Gmail blocks "less secure app passwords" by default. We use Gmail App Passwords which are:
- Unique 16-character passwords generated by Google
- Specific to your application
- More secure than main password
- Can be revoked anytime

### Your Configured Email
```
Email: tbabar813@rku.ac.in
App Password: repx hpyv debh gcoq
```

---

## Next Steps

1. **Test the system**: Follow Testing the System section above
2. **Monitor logs**: Check backend console for any errors
3. **Verify emails**: Confirm emails are being received
4. **Production setup**: 
   - Change `JWT_SECRET` in `.env`
   - Update `CLIENT_URL` to production domain
   - Consider longer or shorter token expiry as needed
   - Use environment-specific configurations

---

## Support for Different Roles

The system automatically adapts for different user roles:
- **Student**: "Student Sphere password reset for Student account"
- **Mentor**: "Student Sphere password reset for Mentor account"
- **Admin**: "Student Sphere password reset for Admin account"

---

## Additional Resources

- **Email Service**: `backend/utils/mailer.js`
- **Authentication Controller**: `backend/controllers/AuthController.js`
- **User Model**: `backend/model/User.js`
- **Auth Routes**: `backend/routes/authRoutes.js`
- **Form Validation**: `src/validation/formValidation.js`

---

**System Status**: ✅ Fully Configured and Ready to Use
