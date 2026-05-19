# Password Reset API Documentation

## Overview
The Student Sphere platform includes a complete password reset system supporting Students, Mentors, and Admins. All users can reset their passwords through the forgot password flow.

---

## Endpoints

### 1. Request Password Reset
**Endpoint**: `POST /api/auth/forgot-password`
**Authentication**: None required
**Rate Limit**: Recommended: 5 requests per 15 minutes per email

#### Request
```json
{
  "email": "user@example.com"
}
```

#### Response (200 OK)
```json
{
  "message": "Password reset link sent successfully",
  "resetPath": "/reset-password/[token]",
  "email": "user@example.com",
  "role": "student"
}
```

#### Response (200 OK - Email Not Found)
*Note: Returns 200 even if email doesn't exist for security*
```json
{
  "message": "If an account exists for that email, a reset link has been sent."
}
```

#### Response (400 Bad Request)
```json
{
  "message": "Email is required"
}
```

#### Response (500 Internal Server Error)
```json
{
  "message": "Failed to send reset link"
}
```

---

### 2. Reset Password
**Endpoint**: `POST /api/auth/reset-password`
**Authentication**: None required
**Rate Limit**: Recommended: 3 attempts per token

#### Request
```json
{
  "token": "[reset-token-from-url]",
  "password": "NewSecurePassword123!"
}
```

#### Response (200 OK)
```json
{
  "message": "Password reset successfully",
  "redirectTo": "/login"
}
```

#### Response (400 Bad Request - Missing Fields)
```json
{
  "message": "Token and password are required"
}
```

#### Response (400 Bad Request - Weak Password)
```json
{
  "message": "Password must be at least 8 characters long"
}
```

#### Response (401 Unauthorized - Invalid Token)
```json
{
  "message": "Invalid or expired reset token"
}
```

#### Response (500 Internal Server Error)
```json
{
  "message": "Failed to reset password"
}
```

---

## Token Generation & Validation

### Token Lifecycle
```
1. User requests password reset
   ↓
2. Backend generates 32-byte random token
   └─ Raw Token: e.g., "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
   ↓
3. Token is hashed using SHA-256
   └─ Hashed Token: e.g., "abc123def456..."
   ↓
4. Hashed token stored in database with 15-minute expiry
   └─ resetPasswordToken: "abc123def456..."
   └─ resetPasswordExpires: Date object (now + 15 min)
   ↓
5. Raw token sent in reset URL to user
   └─ Link: "http://localhost:5173/reset-password/a1b2c3d4e5f6..."
   ↓
6. User clicks link and enters new password
   ↓
7. Backend hashes the token from URL and compares with database
   ↓
8. If match and not expired:
   ├─ Password updated
   └─ Token cleared from database
```

### Token Security
- **Generation**: Cryptographically secure random bytes
- **Storage**: SHA-256 hash (not plaintext)
- **Expiry**: 15 minutes (900,000 ms)
- **Transmission**: Raw token only in URL/email (not stored plaintext)

---

## Password Requirements

### Validation Rules
```javascript
// Must pass ALL of these:
- Minimum length: 8 characters
- Contains uppercase: A-Z
- Contains lowercase: a-z
- Contains number: 0-9
- Contains special character: !@#$%^&* etc.
```

### Valid Examples
```
✓ MyPassword123!
✓ SecurePass@2024
✓ P@ssw0rd123
✓ Admin#Secure!Pass
```

### Invalid Examples
```
✗ password123 (no uppercase, no special char)
✗ PASSWORD123 (no lowercase, no special char)
✗ Password123 (no special char)
✗ Pass@123 (only 8 chars - minimum exactly 8)
```

---

## Database Schema

### User Document
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String,  // Hashed with bcrypt
  role: String,      // "student", "mentor", or "admin"
  phone_no: String,
  
  // Password reset fields
  resetPasswordToken: String,      // Hidden by default
  resetPasswordExpires: Date,       // Hidden by default
  
  // ... other fields
}
```

### Important Notes
- `resetPasswordToken` and `resetPasswordExpires` are **not included** in normal queries (select: false)
- They're only fetched when specifically requested
- Token is **SHA-256 hashed** before storage
- Timestamp is **not hashed** for easy expiry checking

---

## Email Service

### SMTP Configuration
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tbabar813@rku.ac.in
SMTP_PASS=repx hpyv debh gcoq
SMTP_FROM=tbabar813@rku.ac.in
SMTP_SECURE=true
```

### Email Template

**Subject**: "Student Sphere password reset for [role] account"

**Text Version**:
```
Hello [name],

We received a request to reset your Student Sphere password. Use the link below to set a new password:

[reset-url]

This link expires in 15 minutes. If you did not request this, you can ignore this email.
```

**HTML Version**:
```html
<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
  <h2 style="margin: 0 0 12px;">Student Sphere Password Reset</h2>
  <p>Hello [name],</p>
  <p>We received a request to reset your password for your [role] account.</p>
  <p>
    <a href="[reset-url]" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#0f172a;color:#ffffff;text-decoration:none;">
      Reset Password
    </a>
  </p>
  <p>Or paste this link: [reset-url]</p>
  <p>This link expires in 15 minutes.</p>
</div>
```

### Fallback Behavior
If SMTP is not configured:
- System logs reset link to console instead of emailing
- Used for development/testing without email setup

---

## Implementation Flow Chart

```
┌─────────────────────────────────────┐
│  User Requests Password Reset       │
│  POST /api/auth/forgot-password     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Validate Email Format              │
│  Check if empty                     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Find User by Email                 │
│  SELECT email FROM users WHERE...   │
└────────────┬────────────────────────┘
             │
        ┌────┴────┐
        │          │
        ▼          ▼
    [Found]    [Not Found]
        │          │
        │    Return 200 + "If account
        │    exists..." message
        │
        ▼
┌─────────────────────────────────────┐
│  Generate Reset Token               │
│  crypto.randomBytes(32).toString()  │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Hash Token (SHA-256)               │
│  For secure storage                 │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Save to Database                   │
│  resetPasswordToken (hashed)        │
│  resetPasswordExpires (15 min)      │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Build Reset URL                    │
│  {CLIENT_URL}/reset-password/{token}│
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Send Email                         │
│  Via SMTP or Log to Console         │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Return Success Response            │
│  resetPath & email details          │
└─────────────────────────────────────┘


┌─────────────────────────────────────┐
│  User Submits New Password          │
│  POST /api/auth/reset-password      │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Validate Token & Password          │
│  Check required fields              │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Validate Password Strength         │
│  8+ chars, uppercase, lowercase,    │
│  number, special char               │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Hash Token from URL                │
│  SHA-256 hash to match database     │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Find User by Token                 │
│  resetPasswordToken = hashedToken   │
│  resetPasswordExpires > now          │
└────────────┬────────────────────────┘
             │
        ┌────┴────────────┐
        │                 │
        ▼                 ▼
    [Found]         [Not Found/Expired]
        │                 │
        │          Return 401: "Invalid 
        │          or expired token"
        │
        ▼
┌─────────────────────────────────────┐
│  Hash New Password (bcrypt)         │
│  Secure password storage            │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Update User in Database            │
│  password = hashedPassword          │
│  resetPasswordToken = null          │
│  resetPasswordExpires = null        │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Return Success Response            │
│  Redirect to /login                 │
└─────────────────────────────────────┘
```

---

## Code Examples

### JavaScript/Fetch
```javascript
// Request password reset
const requestReset = async (email) => {
  const response = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  return response.json();
};

// Reset password
const resetPassword = async (token, newPassword) => {
  const response = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      token, 
      password: newPassword 
    })
  });
  return response.json();
};
```

### cURL
```bash
# Request password reset
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'

# Reset password
curl -X POST http://localhost:5000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"abc123def456...","password":"NewPass123!"}'
```

### Python
```python
import requests

# Request password reset
url = "http://localhost:5000/api/auth/forgot-password"
data = {"email": "user@example.com"}
response = requests.post(url, json=data)
print(response.json())

# Reset password
url = "http://localhost:5000/api/auth/reset-password"
data = {
    "token": "abc123def456...",
    "password": "NewPass123!"
}
response = requests.post(url, json=data)
print(response.json())
```

---

## Error Handling

### Client-Side Errors
```javascript
// Example error handling
try {
  const response = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: userEmail })
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('Error:', error.message);
    // Handle: "Email is required", "Invalid format", etc.
  } else {
    const success = await response.json();
    // Navigate to check-email page
  }
} catch (err) {
  console.error('Network error:', err);
}
```

### Common Errors
| Status | Message | Cause |
|--------|---------|-------|
| 400 | Email is required | Empty email field |
| 400 | Invalid email format | Malformed email |
| 400 | Token and password required | Missing request field |
| 400 | Password must be 8+ characters | Weak password |
| 401 | Invalid or expired token | Expired or wrong token |
| 500 | Failed to send reset link | SMTP error |

---

## Security Considerations

### ✅ Implemented
- Password hashing with bcrypt
- Token hashing with SHA-256
- Time-based token expiry
- HTTPS in production
- Rate limiting recommended
- Password strength validation
- Secure token transmission in URL
- Email verification for identity

### 🔐 Recommendations
- Enable HTTPS in production
- Implement rate limiting (5 req/15 min per email)
- Monitor for brute force attempts
- Use strong JWT_SECRET
- Regularly update npm dependencies
- Log password reset attempts
- Consider 2FA for sensitive accounts

---

## Testing the API

### Using Insomnia/Postman

**1. Request Reset**
```
POST http://localhost:5000/api/auth/forgot-password
Content-Type: application/json

{
  "email": "test@example.com"
}
```

**2. Copy token from response**
```
"resetPath": "/reset-password/[token]"
```

**3. Reset Password**
```
POST http://localhost:5000/api/auth/reset-password
Content-Type: application/json

{
  "token": "[copied-token]",
  "password": "NewSecure123!"
}
```

---

**API Status**: ✅ Production Ready
**Last Updated**: May 5, 2026
