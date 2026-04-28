// Validation rules for auth forms (no external library — pure JS)

export const authValidation = {
  email: (value) => {
    if (!value) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
    return null
  },

  password: (value) => {
    if (!value) return 'Password is required'
    if (value.length < 8) return 'Password must be at least 8 characters'
    return null
  },

  confirmPassword: (value, password) => {
    if (!value) return 'Please confirm your password'
    if (value !== password) return 'Passwords do not match'
    return null
  },

  name: (value) => {
    if (!value) return 'Name is required'
    if (value.trim().length < 2) return 'Name must be at least 2 characters'
    return null
  },

  validateLogin: (data) => {
    const errors = {}
    const emailError = authValidation.email(data.email)
    const passwordError = authValidation.password(data.password)
    if (emailError) errors.email = emailError
    if (passwordError) errors.password = passwordError
    return errors
  },

  validateRegister: (data) => {
    const errors = {}
    const nameError = authValidation.name(data.name)
    const emailError = authValidation.email(data.email)
    const passwordError = authValidation.password(data.password)
    const confirmError = authValidation.confirmPassword(data.confirmPassword, data.password)
    if (nameError) errors.name = nameError
    if (emailError) errors.email = emailError
    if (passwordError) errors.password = passwordError
    if (confirmError) errors.confirmPassword = confirmError
    return errors
  },

  validateForgotPassword: (data) => {
    const errors = {}
    const emailError = authValidation.email(data.email)
    if (emailError) errors.email = emailError
    return errors
  },

  validateResetPassword: (data) => {
    const errors = {}
    const passwordError = authValidation.password(data.password)
    const confirmError = authValidation.confirmPassword(data.confirmPassword, data.password)
    if (passwordError) errors.password = passwordError
    if (confirmError) errors.confirmPassword = confirmError
    return errors
  },
}
