# Custom Validation Implementation Guide - StudentSphere

## Overview

All forms in StudentSphere-main now use the custom validation system from `src/validation/formValidation.js`, which is based on the backend implementation pattern.

## Validation Module Location

`src/validation/formValidation.js`

## Available Validation Rules

### Basic Rules

- `required(message)` - Field is required
- `email(message)` - Valid email format
- `minLength(length, message)` - Minimum character count
- `maxLength(length, message)` - Maximum character count
- `min(value, message)` - Minimum numeric value
- `max(value, message)` - Maximum numeric value

### Specialized Rules

- `alphabetic(message)` - Only letters and spaces
- `numeric(message)` - Only numbers
- `strongPassword(message)` - 8+ chars with uppercase, lowercase, number, special char
- `matchField(fieldName, message)` - Must match another field (e.g., confirm password)
- `minSelected(count, message)` - Array minimum items
- `maxSelected(count, message)` - Array maximum items
- `fileTypes(types, message)` - File type validation
- `fileSize(maxSizeMB, message)` - File size validation

## Form Status

### ✅ Fully Implemented (9 forms)

#### Authentication & Profile

- **LoginPage.jsx** - Validates email and password
- **RegisterPage.jsx** - Student/Mentor registration with full field validation
- **ForgotPasswordPage.jsx** - Email validation
- **ResetPasswordPage.jsx** - Strong password with confirmation
- **EditProfilePage.jsx** - Personal & academic information

#### Admin Management

- **AdminProfileEditPage.jsx** - Admin profile with bio and social links
- **AdminEditUserPage.jsx** - User role and status management

#### Content & Sessions

- **SubmitIdeaPage.jsx** - Idea submission with category selection
- **MentorSessionPaymentPage.jsx** - Card and PayPal payment validation

### ⏳ Remaining Forms to Update (6 forms)

#### High Priority

- **AdminAddQuizPage.jsx** - Quiz creation with question validation
- **AdminEditIdeaPage.jsx** - Idea editing
- **MentorSessionDetailsPage.jsx** - Session goals and attachments
- **IdeaDiscussionPage.jsx** - Comment posting

#### Medium Priority

- **MessagesPage.jsx** - Message input
- **AdminResetPasswordPage.jsx** - Admin password reset (currently has basic validation)
- **EventsSection.jsx** - Newsletter subscription

## How to Use the Validation Hook

### 1. Import the module

```javascript
import { rules, useFormValidation } from "../validation/formValidation";
```

### 2. Define validation rules

```javascript
const validationRules = {
  email: [rules.required("Email is required"), rules.email()],
  password: [rules.required("Password is required"), rules.strongPassword()],
  confirmPassword: [
    rules.required("Confirm password"),
    rules.matchField("password", "Passwords do not match"),
  ],
  acceptTerms: [rules.required("Must accept terms")],
};
```

### 3. Setup form with hook

```javascript
const {
  values, // Current form values
  errors, // Validation errors
  handleChange, // onChange handler
  handleBlur, // onBlur handler
  handleSubmit, // onSubmit handler
  getInputClass, // CSS class helper (is-valid/is-invalid)
  resetForm, // Reset form to initial state
} = useFormValidation({
  initialValues: {
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  },
  validationRules,
  onSubmit: (formValues) => {
    // Handle form submission
    console.log("Form data:", formValues);
  },
});
```

### 4. Update form inputs

```javascript
<input
  name="email"
  type="email"
  className={getInputClass("email", "form-control")}
  value={values.email}
  onChange={handleChange}
  onBlur={handleBlur}
/>;
{
  errors.email && (
    <div className="invalid-feedback d-block">{errors.email}</div>
  );
}
```

## Key Features

### Real-time Validation

- Validates on change after field is touched
- Shows errors only after user interaction
- Prevents form submission with invalid data

### Field Status Indicator

The `getInputClass()` helper automatically adds CSS classes:

- `.is-invalid` - Has validation error
- `.is-valid` - Valid and touched
- `.form-control` - Default state

### Error Handling

- Display errors as div with class `.invalid-feedback d-block small`
- Errors only show after field blur or form submit attempt
- Reset errors when field becomes valid

### File Uploads

```javascript
const validationRules = {
  profileImage: [
    rules.required('Profile image required'),
    rules.fileTypes(['image/jpeg', 'image/png'], 'Only JPG/PNG allowed'),
    rules.fileSize(5, 'Max 5MB')
  ]
}

// In form:
<input type="file" name="profileImage" onChange={handleChange} />
```

### Conditional Fields

```javascript
const validationRules = {
  // Only require password if creating new account
  password: editId
    ? []
    : [rules.required("Password required"), rules.strongPassword()],
  // Confirm password not needed on edit
  confirmPassword: editId
    ? []
    : [rules.required("Confirm password"), rules.matchField("password")],
};
```

## Bootstrap CSS Integration

The solution integrates with Bootstrap 5 validation classes:

- `.is-valid` - Green checkmark
- `.is-invalid` - Red X mark
- `.invalid-feedback` - Error message display

## Examples by Form Type

### Login Form Example

See: `pages/LoginPage.jsx`

- Simple email and password validation
- Remember me checkbox (no validation needed)

### Registration Form Example

See: `pages/RegisterPage.jsx`

- Conditional fields based on role (Student/Mentor)
- File upload validation
- Password matching with matchField rule

### Complex Profile Edit Form

See: `pages/EditProfilePage.jsx`

- Multiple sections (personal, academic, security)
- Optional and required fields mixed
- Shows success/error messages

### Payment Form Example

See: `pages/MentorSessionPaymentPage.jsx`

- Conditional validation based on payment method
- Different validation rules for card vs PayPal
- Dynamic form switching

## Migration Checklist for Remaining Forms

For each form to implement:

1. ✅ Import validation module
2. ✅ Define validationRules object
3. ✅ Replace useState with useFormValidation hook
4. ✅ Update form element: `onSubmit={handleSubmit} noValidate`
5. ✅ Update each input: `name=`, `value=`, `onChange=`, `onBlur=`, `className={getInputClass(...)}`
6. ✅ Add error messages below each field
7. ✅ Add submit success/error messages to form
8. ✅ Update buttons to proper types (submit/button)

## Troubleshooting

### Validation not triggering

- Ensure `name` attribute matches validationRules key
- Check that `onChange={handleChange}` is set
- Verify initial values match rules

### Not showing error messages

- Use `noValidate` on form element
- Check error div is `d-block` to display
- Error only shows after field blur

### Form won't validate file uploads

- File inputs work with `onChange={handleChange}` automatically
- Check file type matches rules (e.g., 'image/jpeg')
- File size is in bytes, rule takes MB

## Future Enhancements

Potential additions to validation system:

- Custom regex patterns
- Async validation (checking email uniqueness)
- Localization of error messages
- Conditional validation based on other fields
- Credit card validation (Luhn algorithm)
- Phone number formatting with country codes

## Support

For questions about specific form implementations, refer to the completed examples in:

- Authentication forms: LoginPage, RegisterPage
- Profile forms: EditProfilePage, AdminProfileEditPage
- Payment form: MentorSessionPaymentPage
- Content submission: SubmitIdeaPage
