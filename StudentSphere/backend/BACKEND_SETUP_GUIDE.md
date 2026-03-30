# StudentSphere Backend - Complete Setup Guide

## Project Structure

```
backend/
├── model/                          # Mongoose Schemas
│   ├── Student.js                 # Student schema with auth
│   ├── Mentor.js                  # Mentor schema with auth
│   ├── Admin.js                   # Admin schema with auth
│   ├── Quiz.js                    # Quiz schema
│   ├── Question.js                # Question schema
│   ├── QuizAttempt.js             # Quiz attempt tracking
│   ├── Leaderboard.js             # Leaderboard schema
│   ├── Idea.js                    # Idea submission schema
│   ├── IdeaCategory.js            # Idea categories
│   └── QuizCategory.js            # Quiz categories
│
├── controllers/                    # Business Logic
│   ├── StudentController.js
│   ├── MentorController.js
│   ├── AdminController.js
│   ├── QuizController.js
│   ├── QuestionController.js
│   ├── QuizAttemptController.js
│   ├── LeaderboardController.js
│   ├── IdeaController.js
│   ├── IdeaCategoryController.js
│   └── QuizCategoryController.js
│
├── routes/                        # API Routes
│   ├── studentRoutes.js
│   ├── mentorRoutes.js
│   ├── adminRoutes.js
│   ├── quizRoutes.js
│   ├── questionRoutes.js
│   ├── quizAttemptRoutes.js
│   ├── leaderboardRoutes.js
│   ├── ideaRoutes.js
│   ├── ideaCategoryRoutes.js
│   └── quizCategoryRoutes.js
│
├── middleware/
│   ├── authMiddleware.js          # JWT authentication & role-based access
│   └── errorHandler.js            # Global error handling
│
├── utils/
│   ├── jwtUtils.js                # JWT token generation and verification
│   └── filevalidator.js
│
├── config/
│   ├── database.js                # MongoDB connection
│   └── multer.js                  # File upload configuration
│
├── server.js                       # Main application file
├── .env                            # Environment variables
├── package.json                    # Dependencies
└── API_DOCUMENTATION.md            # Complete API reference
```

## Installation & Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create `.env` file:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/studentsphere
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-super-secret-key-change-in-production
NODE_ENV=development
```

### 3. Ensure MongoDB is Running

```bash
# On Windows (if installed), MongoDB should be running
# On Mac: brew services start mongodb-community
# On Linux: sudo systemctl start mongod
```

### 4. Start the Server

```bash
npm run dev
```

Server runs on: `http://localhost:5000`

---

## Key Features Implemented

### ✅ Authentication System

- JWT-based authentication
- Password hashing with bcrypt
- Token expiration (30 days)
- Protected routes
- Role-based access control

### ✅ User Management

- Three user types: Student, Mentor, Admin
- Complete CRUD operations
- Profile management
- Password hashing

### ✅ Quiz System

- Quiz creation and management
- Question management (MCQ)
- Quiz categories
- Difficulty levels (Easy, Medium, Hard)
- Time-limited quizzes
- Passing score configuration

### ✅ Quiz Attempts & Scoring

- Track user quiz attempts
- Calculate scores automatically
- Multiple attempt tracking
- Pass/fail status
- Time tracking

### ✅ Leaderboards

- Quiz-specific leaderboards
- Global leaderboards
- Ranking system
- Badge system (Bronze, Silver, Gold, Platinum)
- Top students endpoint

### ✅ Ideas Hub

- Create, read, update, delete ideas
- Idea categories
- Media uploads
- Like/engagement tracking
- Publishing workflow
- Search and filter

### ✅ Error Handling

- Centralized error handler
- Validation error responses
- Proper HTTP status codes
- Detailed error messages

---

## API Base URL

```
http://localhost:5000/api
```

## Common API Response Format

### Success Response

```json
{
  "message": "Operation successful",
  "data": {
    /* data */
  }
}
```

### Error Response

```json
{
  "message": "Error description",
  "errors": ["error1", "error2"]
}
```

---

## Database Models Summary

### Student

- name, email, password (hashed)
- phone_no, college, year_of_study
- field_of_study, profile_pic, bio
- total_points, status

### Mentor

- name, email, password (hashed)
- phone_no, primary_expertise
- years_of_experience, current_organization
- profit, status

### Admin

- name, email, password (hashed)
- phone_no, location, designation
- bio, social_links, profile_pic

### Quiz

- quiz_title, category (reference)
- time_limit, difficulty_level
- description, passing_score
- total_questions, status_or_badge

### Question

- quiz_id (reference), question_text
- options (array), correct_answer
- explanation, difficulty

### QuizAttempt

- quiz_id, user_id (reference)
- score, answers, time_taken
- is_passed, attempt_number

### Leaderboard

- quiz_id, user_id (reference)
- score, badge, rank
- attempt_date

### Idea

- title, category (reference)
- description, author_id (reference)
- media (array), likes, comments_count
- status, tags

---

## Testing the APIs

### 1. Register a Student

```bash
curl -X POST http://localhost:5000/api/students/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "phone_no": "+1234567890",
    "college": "MIT",
    "year_of_study": 2,
    "field_of_study": "Computer Science"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/students/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### 3. Get Student Profile (Protected)

```bash
curl -X GET http://localhost:5000/api/students/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Troubleshooting

### Issue: "Cannot find module"

**Solution:** Ensure all imports use `.js` extension (ES Modules)

### Issue: MongoDB connection error

**Solution:** Check if MongoDB is running and URI is correct in .env

### Issue: JWT token invalid

**Solution:**

1. Ensure JWT_SECRET in .env is consistent
2. Check token hasn't expired
3. Verify Bearer token format: `Bearer <token>`

### Issue: CORS error

**Solution:**

1. Check CLIENT_URL in .env
2. Ensure frontend URL matches in .env
3. Verify CORS headers in server.js

---

## Frontend Integration

Store JWT token in localStorage after login:

```javascript
const response = await fetch('/api/students/login', {...});
const data = await response.json();
localStorage.setItem('token', data.token);
```

Include token in all protected requests:

```javascript
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
};
```

---

## Production Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Set NODE_ENV=production
- [ ] Update CLIENT_URL to production frontend URL
- [ ] Update MONGO_URI to production database
- [ ] Add HTTPS
- [ ] Set up rate limiting
- [ ] Enable request validation
- [ ] Add logging
- [ ] Set up error monitoring
- [ ] Enable database backups

---

## File Structure Benefits

✅ **MVC Architecture** - Clear separation of concerns
✅ **ES Modules** - Modern JavaScript standards
✅ **Scalable** - Easy to add new features
✅ **Maintainable** - Well-organized code
✅ **Reusable** - Controllers, middleware can be reused
✅ **Testable** - Each component can be tested independently

---

## Next Steps

1. Start the server: `npm run dev`
2. Register a test account
3. Refer to API_DOCUMENTATION.md for all endpoints
4. Test with Postman or Insomnia
5. Integrate with React frontend
6. Deploy to production

---

## Additional Resources

- [Mongoose Documentation](https://mongoosejs.com/)
- [Express Documentation](https://expressjs.com/)
- [JWT Documentation](https://jwt.io/)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)

---

## Support

For issues or questions, check:

1. API_DOCUMENTATION.md
2. Model definitions
3. Controller logic
4. Error messages in response
