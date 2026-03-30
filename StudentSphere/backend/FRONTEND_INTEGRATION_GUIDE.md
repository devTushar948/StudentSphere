# Frontend Integration Guide - StudentSphere

## Setting Up API Client

Create a file `src/utils/api.js`:

```javascript
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "API Error");
  }

  return data;
};
```

Create `.env.local`:

```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Authentication Flow

### 1. Student Registration

```javascript
// src/pages/RegisterPage.jsx
import { apiCall } from "../utils/api";

const handleRegister = async (formData) => {
  try {
    const response = await apiCall("/students/register", {
      method: "POST",
      body: JSON.stringify(formData),
    });

    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.student));
    localStorage.setItem("role", "student");

    navigate("/profile");
  } catch (error) {
    console.error("Registration failed:", error.message);
  }
};
```

### 2. Student Login

```javascript
// src/pages/LoginPage.jsx
const handleLogin = async (email, password) => {
  try {
    const response = await apiCall("/students/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem("token", response.token);
    localStorage.setItem("user", JSON.stringify(response.student));
    localStorage.setItem("role", "student");

    navigate("/profile");
  } catch (error) {
    console.error("Login failed:", error.message);
  }
};
```

### 3. Logout

```javascript
const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  navigate("/login");
};
```

### 4. Check Authentication

```javascript
// src/utils/auth.js
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

export const getUserRole = () => {
  return localStorage.getItem("role");
};

export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};
```

---

## Quiz Features

### 1. Get All Quizzes

```javascript
import { useEffect, useState } from "react";
import { apiCall } from "../utils/api";

export function QuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await apiCall("/quizzes?page=1&limit=10");
        setQuizzes(data.quizzes);
      } catch (error) {
        console.error("Error fetching quizzes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {quizzes.map((quiz) => (
        <div key={quiz._id}>
          <h3>{quiz.quiz_title}</h3>
          <p>Difficulty: {quiz.difficulty_level}</p>
          <p>Time Limit: {quiz.time_limit} min</p>
          <a href={`/quiz/${quiz._id}`}>Take Quiz</a>
        </div>
      ))}
    </div>
  );
}
```

### 2. Get Quiz by ID with Questions

```javascript
const fetchQuiz = async (quizId) => {
  try {
    const data = await apiCall(`/quizzes/${quizId}`);
    setQuiz(data.quiz);
    setQuestions(data.quiz.questions);
  } catch (error) {
    console.error("Error fetching quiz:", error);
  }
};
```

### 3. Attempt Quiz

```javascript
const handleSubmitQuiz = async () => {
  try {
    const answers = {};

    // Collect user answers
    questions.forEach((question) => {
      answers[question._id] = userAnswers[question._id];
    });

    const response = await apiCall("/quiz-attempts/attempt", {
      method: "POST",
      body: JSON.stringify({
        quiz_id: quizId,
        answers,
        time_taken: timeTaken,
      }),
    });

    console.log("Quiz submitted!");
    console.log(`Your Score: ${response.quizAttempt.score}`);
    console.log(`Passed: ${response.quizAttempt.is_passed}`);

    navigate(`/quiz/${quizId}/results`, { state: response.quizAttempt });
  } catch (error) {
    console.error("Error submitting quiz:", error);
  }
};
```

### 4. Get My Quiz Attempts

```javascript
const fetchMyAttempts = async () => {
  try {
    const data = await apiCall("/quiz-attempts/my-attempts");
    setAttempts(data.attempts);
  } catch (error) {
    console.error("Error fetching attempts:", error);
  }
};
```

---

## Leaderboard

### 1. Get Quiz Leaderboard

```javascript
const fetchLeaderboard = async (quizId) => {
  try {
    const data = await apiCall(`/leaderboard/quiz/${quizId}?page=1&limit=20`);
    setLeaderboard(data.leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
  }
};
```

### 2. Display Leaderboard

```javascript
export function LeaderboardView({ quizId }) {
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    fetchLeaderboard(quizId);
  }, [quizId]);

  return (
    <table>
      <thead>
        <tr>
          <th>Rank</th>
          <th>Name</th>
          <th>Score</th>
          <th>Badge</th>
        </tr>
      </thead>
      <tbody>
        {leaderboard.map((entry) => (
          <tr key={entry._id}>
            <td>{entry.rank}</td>
            <td>{entry.user_id.name}</td>
            <td>{entry.score}</td>
            <td>{entry.badge}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

## Profile Management

### 1. Get Student Profile

```javascript
const fetchProfile = async () => {
  try {
    const data = await apiCall("/students/profile");
    setStudent(data.student);
  } catch (error) {
    console.error("Error fetching profile:", error);
  }
};
```

### 2. Update Student Profile

```javascript
const handleUpdateProfile = async (formData) => {
  try {
    const response = await apiCall("/students/profile", {
      method: "PUT",
      body: JSON.stringify(formData),
    });

    console.log("Profile updated successfully");
    setStudent(response.student);
  } catch (error) {
    console.error("Error updating profile:", error);
  }
};
```

---

## Ideas Hub

### 1. Get All Ideas

```javascript
const fetchIdeas = async () => {
  try {
    const data = await apiCall("/ideas?page=1&limit=10&status=Published");
    setIdeas(data.ideas);
  } catch (error) {
    console.error("Error fetching ideas:", error);
  }
};
```

### 2. Create New Idea

```javascript
const handleCreateIdea = async (ideaData) => {
  try {
    const formData = new FormData();
    formData.append("title", ideaData.title);
    formData.append("category", ideaData.category);
    formData.append("description", ideaData.description);
    formData.append("tags", ideaData.tags.join(","));

    // Add media files
    ideaData.media.forEach((file) => {
      formData.append("media", file);
    });

    const response = await fetch(`${API_BASE_URL}/ideas`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData,
    });

    const data = await response.json();
    console.log("Idea created successfully!");
    navigate(`/ideas/${data.idea._id}`);
  } catch (error) {
    console.error("Error creating idea:", error);
  }
};
```

### 3. Like Idea

```javascript
const handleLikeIdea = async (ideaId) => {
  try {
    const response = await apiCall(`/ideas/${ideaId}/like`, {
      method: "PATCH",
    });

    setIdeas(ideas.map((idea) => (idea._id === ideaId ? response.idea : idea)));
  } catch (error) {
    console.error("Error liking idea:", error);
  }
};
```

### 4. Publish Idea

```javascript
const handlePublishIdea = async (ideaId) => {
  try {
    const response = await apiCall(`/ideas/${ideaId}/publish`, {
      method: "PATCH",
    });

    console.log("Idea published successfully!");
  } catch (error) {
    console.error("Error publishing idea:", error);
  }
};
```

---

## Global Leaderboard

```javascript
export function GlobalLeaderboard() {
  const [topStudents, setTopStudents] = useState([]);

  useEffect(() => {
    const fetchTopStudents = async () => {
      try {
        const data = await apiCall("/leaderboard/top/students?limit=10");
        setTopStudents(data.topStudents);
      } catch (error) {
        console.error("Error fetching top students:", error);
      }
    };

    fetchTopStudents();
  }, []);

  return (
    <div className="leaderboard">
      <h2>Top Students</h2>
      {topStudents.map((student) => (
        <div key={student.user_id._id} className="student-card">
          <span className="rank">#{student.rank}</span>
          <span className="name">{student.user_id.name}</span>
          <span className="score">{student.score} pts</span>
        </div>
      ))}
    </div>
  );
}
```

---

## Error Handling

```javascript
const handleApiError = (error) => {
  if (error.message === "Invalid token") {
    // Token expired or invalid
    localStorage.removeItem("token");
    window.location.href = "/login";
  } else if (error.message === "Email already registered") {
    // Handle duplicate email
    setError("This email is already registered");
  } else {
    // Generic error
    setError("An error occurred. Please try again.");
  }
};
```

---

## Summary of Integration Steps

1. Create `utils/api.js` with `apiCall` function
2. Create `utils/auth.js` for auth helpers
3. Store JWT token in localStorage after login
4. Include token in Authorization header for protected routes
5. Handle errors appropriately
6. Update component state based on API responses
7. Use loading and error states for better UX

All API endpoints are documented in `API_DOCUMENTATION.md`
