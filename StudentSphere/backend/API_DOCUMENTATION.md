# StudentSphere Backend API Documentation

## Overview

Complete MERN backend for StudentSphere with authentication, quiz management, leaderboards, and ideas hub.

## Environment Setup

Create a `.env` file with:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/studentsphere
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## API Endpoints

### 1. STUDENT ROUTES (`/api/students`)

#### Register Student

```
POST /api/students/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "phone_no": "+1234567890",
  "college": "MIT",
  "year_of_study": 2,
  "field_of_study": "Computer Science"
}

Response: { token, student }
```

#### Login Student

```
POST /api/students/login
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}

Response: { token, student }
```

#### Get My Profile (Protected)

```
GET /api/students/profile
Headers: Authorization: Bearer <token>

Response: { student }
```

#### Update My Profile (Protected)

```
PUT /api/students/profile
Headers: Authorization: Bearer <token>
{
  "name": "John Doe Updated",
  "phone_no": "+1234567890",
  "bio": "Computer Science student",
  "college": "MIT",
  "year_of_study": 2,
  "field_of_study": "Computer Science"
}

Response: { message, student }
```

#### Get All Students (Admin)

```
GET /api/students?page=1&limit=10

Response: { students, pagination }
```

#### Get Student by ID

```
GET /api/students/:id

Response: { student }
```

#### Delete Student (Admin)

```
DELETE /api/students/:id

Response: { message }
```

---

### 2. MENTOR ROUTES (`/api/mentors`)

#### Register Mentor

```
POST /api/mentors/register
{
  "name": "Dr. Sarah Engineering",
  "email": "sarah@mentor.com",
  "password": "MentorPass123!",
  "phone_no": "+1987654321",
  "primary_expertise": "Web Development",
  "years_of_experience": 8,
  "current_organization": "Google"
}

Response: { token, mentor }
```

#### Login Mentor

```
POST /api/mentors/login
{
  "email": "sarah@mentor.com",
  "password": "MentorPass123!"
}

Response: { token, mentor }
```

#### Get All Mentors

```
GET /api/mentors?page=1&limit=10&expertise=Web%20Development

Response: { mentors, pagination }
```

#### Get Mentor by ID

```
GET /api/mentors/:id

Response: { mentor }
```

---

### 3. ADMIN ROUTES (`/api/admins`)

#### Register Admin

```
POST /api/admins/register
{
  "name": "Admin User",
  "email": "admin@studentsphere.com",
  "password": "AdminPass123!",
  "phone_no": "+1234567890",
  "location": "San Francisco",
  "designation": "Platform Admin"
}

Response: { token, admin }
```

#### Login Admin

```
POST /api/admins/login
{
  "email": "admin@studentsphere.com",
  "password": "AdminPass123!"
}

Response: { token, admin }
```

---

### 4. QUIZ ROUTES (`/api/quizzes`)

#### Create Quiz (Admin Only)

```
POST /api/quizzes
Headers: Authorization: Bearer <token>
{
  "quiz_title": "JavaScript Basics",
  "category": "507f1f77bcf86cd799439011",
  "time_limit": 30,
  "difficulty_level": "Easy",
  "description": "Learn JS fundamentals",
  "passing_score": 60
}

Response: { message, quiz }
```

#### Get All Quizzes

```
GET /api/quizzes?page=1&limit=10&difficulty_level=Easy&category=<id>

Response: { quizzes, pagination }
```

#### Get Quiz by ID

```
GET /api/quizzes/:id

Response: { quiz: { ...quiz, questions: [] } }
```

#### Update Quiz (Admin Only)

```
PUT /api/quizzes/:id
Headers: Authorization: Bearer <token>
{
  "quiz_title": "JavaScript Advanced",
  "difficulty_level": "Hard",
  "passing_score": 70
}

Response: { message, quiz }
```

#### Delete Quiz (Admin Only)

```
DELETE /api/quizzes/:id
Headers: Authorization: Bearer <token>

Response: { message }
```

#### Publish Quiz (Admin Only)

```
PATCH /api/quizzes/:id/publish
Headers: Authorization: Bearer <token>

Response: { message, quiz }
```

---

### 5. QUESTION ROUTES (`/api/questions`)

#### Create Question (Admin Only)

```
POST /api/questions
Headers: Authorization: Bearer <token>
{
  "quiz_id": "507f1f77bcf86cd799439011",
  "question_text": "What is JavaScript?",
  "options": ["Language", "Framework", "Library", "Tool"],
  "correct_answer": "Language",
  "explanation": "JavaScript is a programming language",
  "difficulty": "Easy"
}

Response: { message, question }
```

#### Get Questions by Quiz

```
GET /api/questions/quiz/:quiz_id

Response: { questions, total }
```

#### Update Question (Admin Only)

```
PUT /api/questions/:id
Headers: Authorization: Bearer <token>
{
  "question_text": "What is JavaScript?",
  "options": ["Language", "Framework", "Library", "Tool"],
  "correct_answer": "Language"
}

Response: { message, question }
```

#### Delete Question (Admin Only)

```
DELETE /api/questions/:id
Headers: Authorization: Bearer <token>

Response: { message }
```

---

### 6. QUIZ ATTEMPT ROUTES (`/api/quiz-attempts`)

#### Attempt Quiz (Protected - Students)

```
POST /api/quiz-attempts/attempt
Headers: Authorization: Bearer <token>
{
  "quiz_id": "507f1f77bcf86cd799439011",
  "answers": {
    "question_id_1": "Option 1",
    "question_id_2": "Option 2"
  },
  "time_taken": 1500
}

Response: { message, quizAttempt: { ...attempt, is_passed } }
```

#### Get My Quiz Attempts (Protected)

```
GET /api/quiz-attempts/my-attempts?quiz_id=<id>
Headers: Authorization: Bearer <token>

Response: { attempts, total }
```

#### Get All Attempts (Admin)

```
GET /api/quiz-attempts?quiz_id=<id>&user_id=<id>

Response: { attempts, total }
```

---

### 7. LEADERBOARD ROUTES (`/api/leaderboard`)

#### Get Leaderboard by Quiz

```
GET /api/leaderboard/quiz/:quiz_id?page=1&limit=20

Response: { leaderboard: [{ ...entry, rank }], pagination }
```

#### Get Global Leaderboard

```
GET /api/leaderboard?page=1&limit=50

Response: { leaderboard: [{ ...entry, rank }], pagination }
```

#### Get Top Students

```
GET /api/leaderboard/top/students?limit=10

Response: { topStudents: [{ ...entry, rank }] }
```

---

### 8. QUIZ CATEGORY ROUTES (`/api/quiz-categories`)

#### Create Category (Admin Only)

```
POST /api/quiz-categories
Headers: Authorization: Bearer <token>
{
  "category_name": "Programming",
  "description": "Programming related quizzes"
}

Response: { message, category }
```

#### Get All Categories

```
GET /api/quiz-categories

Response: { categories, total }
```

---

### 9. IDEA ROUTES (`/api/ideas`)

#### Create Idea (Protected - Students)

```
POST /api/ideas
Headers: Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "title": "AI Learning Platform",
  "category": "507f1f77bcf86cd799439011",
  "description": "Platform to learn AI with gamification",
  "tags": "ai,learning,gamification",
  "media": [file1, file2]
}

Response: { message, idea }
```

#### Get All Ideas

```
GET /api/ideas?page=1&limit=10&category=<id>&status=Published&search=ai

Response: { ideas, pagination }
```

#### Get Idea by ID

```
GET /api/ideas/:id

Response: { idea }
```

#### Update Idea (Protected - Author)

```
PUT /api/ideas/:id
Headers: Authorization: Bearer <token>
{
  "title": "AI Learning Platform v2",
  "description": "Updated description",
  "status": "Published"
}

Response: { message, idea }
```

#### Delete Idea (Protected - Author or Admin)

```
DELETE /api/ideas/:id
Headers: Authorization: Bearer <token>

Response: { message }
```

#### Like Idea (Protected)

```
PATCH /api/ideas/:id/like
Headers: Authorization: Bearer <token>

Response: { message, idea }
```

#### Publish Idea (Protected - Author or Admin)

```
PATCH /api/ideas/:id/publish
Headers: Authorization: Bearer <token>

Response: { message, idea }
```

---

### 10. IDEA CATEGORY ROUTES (`/api/idea-categories`)

#### Create Category (Admin Only)

```
POST /api/idea-categories
Headers: Authorization: Bearer <token>
{
  "name": "AI & Machine Learning",
  "description": "AI and ML related ideas",
  "icon": "🤖"
}

Response: { message, category }
```

#### Get All Categories

```
GET /api/idea-categories

Response: { categories, total }
```

---

## React Frontend Integration Examples

### 1. Student Registration

```javascript
const registerStudent = async (formData) => {
  const response = await fetch("http://localhost:5000/api/students/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });
  const data = await response.json();
  localStorage.setItem("token", data.token);
  return data;
};
```

### 2. Login

```javascript
const loginStudent = async (email, password) => {
  const response = await fetch("http://localhost:5000/api/students/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  localStorage.setItem("token", data.token);
  return data;
};
```

### 3. Protected API Call

```javascript
const getStudentProfile = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch("http://localhost:5000/api/students/profile", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return await response.json();
};
```

### 4. Attempt Quiz

```javascript
const attemptQuiz = async (quizId, answers, timeTaken) => {
  const token = localStorage.getItem("token");
  const response = await fetch(
    "http://localhost:5000/api/quiz-attempts/attempt",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        quiz_id: quizId,
        answers,
        time_taken: timeTaken,
      }),
    },
  );
  return await response.json();
};
```

### 5. Get Leaderboard

```javascript
const getLeaderboard = async (quizId) => {
  const response = await fetch(
    `http://localhost:5000/api/leaderboard/quiz/${quizId}?page=1&limit=20`,
  );
  return await response.json();
};
```

---

## Error Handling

All errors follow this format:

```json
{
  "message": "Error description",
  "errors": ["Validation error 1", "Validation error 2"]
}
```

---

## Status Codes

- `200 OK` - Successful request
- `201 Created` - Resource created
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Running the Server

```bash
npm install
npm run dev
```

Server will run on `http://localhost:5000`

---

## Features Implemented

✅ User Authentication (JWT)
✅ Password Hashing (bcrypt)
✅ Role-based Access Control
✅ Quiz Management
✅ Question Management
✅ Quiz Attempts & Scoring
✅ Leaderboards
✅ Ideas Hub
✅ Error Handling Middleware
✅ MongoDB Integration
✅ CORS Support
✅ Environment Variables
✅ ES Modules
✅ MVC Architecture
