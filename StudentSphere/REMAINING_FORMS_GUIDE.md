# Remaining Forms - Implementation Quick Reference

This guide helps developers complete the validation implementation for the 6 remaining forms in StudentSphere.

## Forms to Complete

### 1. **AdminAddQuizPage.jsx** ⭐ HIGH PRIORITY

**Location:** `src/pages/AdminAddQuizPage.jsx`

**Validation Rules Needed:**

```javascript
const validationRules = {
  quizTitle: [
    rules.required("Quiz title is required"),
    rules.minLength(5),
    rules.maxLength(100),
  ],
  category: [rules.required("Please select a category")],
  difficultyLevel: [rules.required("Please select difficulty level")],
  timeLimit: [
    rules.required("Time limit is required"),
    rules.numeric(),
    rules.min(1, "Minimum 1 minute"),
    rules.max(180, "Maximum 180 minutes"),
  ],
  description: [rules.minLength(10), rules.maxLength(2000)],
  // For questions (handle dynamically):
  // Each question needs: questionText, optionA, optionB, optionC, optionD, correctAnswer
};
```

**Key Features:**

- Difficulty level buttons (Easy/Medium/Hard) - store selected value
- Dynamic question addition (complex - needs array handling)
- Multiple choice question validation
- Radio button for correct answer selection

**Challenge:** Handling dynamic question arrays with `useFormValidation`

**Implementation Tip:** Consider wrapping question form section in a sub-component with its own validation

### 2. **AdminEditIdeaPage.jsx** ⭐ HIGH PRIORITY

**Location:** `src/pages/AdminEditIdeaPage.jsx`

**Validation Rules Needed:**

```javascript
const validationRules = {
  ideaTitle: [
    rules.required("Title is required"),
    rules.minLength(5),
    rules.maxLength(150),
  ],
  category: [rules.required("Please select a category")],
  description: [
    rules.required("Description is required"),
    rules.minLength(20),
    rules.maxLength(5000),
  ],
  media: [
    rules.fileTypes(["image/jpeg", "image/png", "image/webp"]),
    rules.fileSize(10),
  ],
};
```

**Form Structure:**

- Edit title, category, description (similar to SubmitIdeaPage)
- Media upload with drag & drop
- Status/notification settings

**Implementation Tip:** Used as reference from SubmitIdeaPage - very similar pattern

### 3. **MentorSessionDetailsPage.jsx** ⭐ HIGH PRIORITY

**Location:** `src/pages/MentorSessionDetailsPage.jsx`

**Validation Rules Needed:**

```javascript
const validationRules = {
  sessionGoal: [rules.required("Please select session goal")],
  specificTopics: [
    rules.required("Please describe topics"),
    rules.minLength(10),
    rules.maxLength(1000),
  ],
  preferredTool: [rules.required("Please select preferred tool")],
  attachments: [
    rules.fileSize(10, "Max 10MB per file"),
    rules.maxSelected(3, "Maximum 3 attachments"),
  ],
};
```

**Form Elements:**

- Session goal dropdown
- Topics textarea
- Tool preference (Google Meet/Zoom/Teams)
- File attachments
- Navigation to payment after validation

**Implementation Tip:** Uses conditional field logic

### 4. **IdeaDiscussionPage.jsx** 🎯 MEDIUM PRIORITY

**Location:** `src/pages/IdeaDiscussionPage.jsx`

**Validation Rules:**

```javascript
const validationRules = {
  comment: [
    rules.required("Comment cannot be empty"),
    rules.minLength(2),
    rules.maxLength(2000),
  ],
};
```

**Simple form:** Just textarea for comments

**Implementation Tip:** Simplest remaining form - good starting point

### 5. **MessagesPage.jsx** 🎯 MEDIUM PRIORITY

**Location:** `src/pages/MessagesPage.jsx`

**Validation Rules:**

```javascript
const validationRules = {
  messageText: [
    rules.required("Message cannot be empty"),
    rules.minLength(1),
    rules.maxLength(5000),
  ],
};
```

**Only one field:** Message textarea/input

### 6. **EventsSection.jsx** 🎯 MEDIUM PRIORITY

**Location:** `src/components/EventsSection.jsx`

**Validation Rules:**

```javascript
const validationRules = {
  email: [rules.required("Email is required"), rules.email()],
};
```

**Component form:**

- Newsletter subscription email input
- Single submit button

---

## Step-by-Step Implementation Process

### For Each Form:

#### Step 1: Import Validation

```javascript
import { rules, useFormValidation } from "../validation/formValidation";
import { useState } from "react";
```

#### Step 2: Define Rules

```javascript
const validationRules = {
  fieldName: [rules.required("Error message")],
  // ... more fields
};
```

#### Step 3: Replace State with Hook

```javascript
// OLD:
const [fieldName, setFieldName] = useState("");

// NEW:
const {
  values,
  errors,
  handleChange,
  handleBlur,
  handleSubmit,
  getInputClass,
} = useFormValidation({
  initialValues: { fieldName: "" },
  validationRules,
  onSubmit: (formValues) => {
    /* ... */
  },
});
```

#### Step 4: Update Form Attributes

```javascript
// Form tag:
<form onSubmit={handleSubmit} noValidate>

// Each input:
<input
  name="fieldName"
  value={values.fieldName}
  onChange={handleChange}
  onBlur={handleBlur}
  className={getInputClass('fieldName', 'form-control')}
/>
{errors.fieldName && <div className="invalid-feedback d-block small">{errors.fieldName}</div>}
```

#### Step 5: Remove Old Handlers

- Remove old `onChange={(e) => setFieldName(e.target.value)}`
- Remove old form submit handler function
- Remove old alert() calls - replace with `setSubmitMessage`

---

## Common Patterns to Copy

### File Upload Validation

```javascript
const validationRules = {
  attachments: [
    rules.fileTypes(["application/pdf", "image/png", "image/jpeg"]),
    rules.fileSize(10), // 10 MB
    rules.maxSelected(3), // Max 3 files
  ],
};
```

### Dropdown/Select Validation

```javascript
const validationRules = {
  category: [rules.required("Please select a category")],
  difficultyLevel: [rules.required("Please select difficulty level")],
};
```

### Textarea Validation

```javascript
const validationRules = {
  description: [
    rules.required("Description is required"),
    rules.minLength(20, "At least 20 characters"),
    rules.maxLength(2000, "Maximum 2000 characters"),
  ],
};
```

### Conditional Validation

```javascript
const validationRules = {
  password: editMode ? [] : [rules.required(), rules.strongPassword()],
  newPassword: [rules.minLength(8)],
};
```

---

## Testing Each Form

After implementing validation:

1. **Required Field Check** - Leave field empty, submit form
2. **Invalid Input Check** - Enter invalid data (wrong email format, too short, etc.)
3. **Valid Input Check** - Enter valid data, should enable submit button
4. **Success Message** - Should show success alert/message
5. **Error Display** - Error text should appear below field
6. **Bootstrap Classes** - Field should show red border for error, green for valid

---

## Bootstrap Class Integration

The `getInputClass()` function automatically handles:

- `.is-invalid` class when field has error (red border)
- `.is-valid` class when field is valid and touched (green checkmark)
- Regular `.form-control` class when pristine (no interaction)

Error messages use:

```html
<div className="invalid-feedback d-block small text-danger">
  {errors.fieldName}
</div>
```

---

## Expected Timeline

- **Simple Forms** (Messages, Events, Discussion): 15 min each
- **Medium Forms** (Edit pages): 30 min each
- **Complex Forms** (Quiz with dynamic questions): 60+ min

---

## Estimated Remaining Work

| Form                 | Complexity      | Est. Time   |
| -------------------- | --------------- | ----------- |
| AdminAddQuizPage     | ⭐⭐⭐⭐⭐ High | 60+ min     |
| AdminEditIdeaPage    | ⭐⭐⭐ Medium   | 20 min      |
| MentorSessionDetails | ⭐⭐⭐ Medium   | 25 min      |
| IdeaDiscussionPage   | ⭐ Simple       | 10 min      |
| MessagesPage         | ⭐ Simple       | 10 min      |
| EventsSection        | ⭐ Simple       | 10 min      |
| **Total**            | -               | **135 min** |

---

## Files Already Completed ✅

Reference these for patterns when implementing remaining forms:

1. **LoginPage.jsx** - Simple authentication pattern
2. **RegisterPage.jsx** - Conditional student/mentor fields
3. **EditProfilePage.jsx** - Multiple field groups with validation
4. **AdminProfileEditPage.jsx** - Admin editing with textarea
5. **SubmitIdeaPage.jsx** - Content submission with category
6. **AdminEditUserPage.jsx** - Simple user management
7. **MentorSessionPaymentPage.jsx** - Payment form with conditional fields
8. **ForgotPasswordPage.jsx**, **ResetPasswordPage.jsx** - Password forms

---

## Need Help?

### Example Imports

```javascript
import { rules, useFormValidation } from "../validation/formValidation";
import { useState } from "react";
```

### Common Error Messages

- "This field is required" - for required validation
- "Please enter a valid email" - for email validation
- "Must be at least X characters" - for minLength
- "Must not exceed X characters" - for maxLength

All error messages are fully customizable in the validation rules!
