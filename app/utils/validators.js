/**
 * validators.js
 * Advanced validation utilities with configurable rules
 */

import { VALIDATION_RULES, ERROR_MESSAGES } from '../constants/config';

/**
 * Validation result interface
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Whether the validation passed
 * @property {string[]} errors - Array of error messages
 * @property {*} sanitizedValue - Cleaned/processed value
 */

/**
 * Base validator class
 */
class Validator {
  constructor(value, fieldName = 'field') {
    this.value = value;
    this.fieldName = fieldName;
    this.errors = [];
  }

  /**
   * Add error message
   * @param {string} message - Error message
   */
  addError(message) {
    this.errors.push(message);
    return this;
  }

  /**
   * Check if value is required
   * @param {string} customMessage - Custom error message
   */
  required(customMessage) {
    if (this.value === null || this.value === undefined || this.value === '') {
      this.addError(customMessage || ERROR_MESSAGES.VALIDATION.REQUIRED_FIELD);
    }
    return this;
  }

  /**
   * Check minimum length
   * @param {number} min - Minimum length
   * @param {string} customMessage - Custom error message
   */
  minLength(min, customMessage) {
    if (this.value && this.value.length < min) {
      this.addError(customMessage || `${this.fieldName} must be at least ${min} characters long.`);
    }
    return this;
  }

  /**
   * Check maximum length
   * @param {number} max - Maximum length
   * @param {string} customMessage - Custom error message
   */
  maxLength(max, customMessage) {
    if (this.value && this.value.length > max) {
      this.addError(customMessage || `${this.fieldName} cannot exceed ${max} characters.`);
    }
    return this;
  }

  /**
   * Check if value matches pattern
   * @param {RegExp} pattern - Regular expression pattern
   * @param {string} customMessage - Custom error message
   */
  matches(pattern, customMessage) {
    if (this.value && !pattern.test(this.value)) {
      this.addError(customMessage || `${this.fieldName} format is invalid.`);
    }
    return this;
  }

  /**
   * Check if value is not in reserved list
   * @param {string[]} reserved - Reserved values
   * @param {string} customMessage - Custom error message
   */
  notReserved(reserved, customMessage) {
    if (this.value && reserved.includes(this.value.toLowerCase())) {
      this.addError(customMessage || `${this.fieldName} is reserved and cannot be used.`);
    }
    return this;
  }

  /**
   * Trim whitespace from value
   */
  trim() {
    if (typeof this.value === 'string') {
      this.value = this.value.trim();
    }
    return this;
  }

  /**
   * Convert to lowercase
   */
  toLowerCase() {
    if (typeof this.value === 'string') {
      this.value = this.value.toLowerCase();
    }
    return this;
  }

  /**
   * Get validation result
   * @returns {ValidationResult}
   */
  result() {
    return {
      isValid: this.errors.length === 0,
      errors: this.errors,
      sanitizedValue: this.value
    };
  }
}

/**
 * Create validator instance
 * @param {*} value - Value to validate
 * @param {string} fieldName - Field name for error messages
 * @returns {Validator}
 */
export const validate = (value, fieldName) => new Validator(value, fieldName);

/**
 * Username validation
 * @param {string} username - Username to validate
 * @returns {ValidationResult}
 */
export const validateUsername = (username) => {
  return validate(username, 'Username')
    .trim()
    .toLowerCase()
    .required()
    .minLength(VALIDATION_RULES.USERNAME.MIN_LENGTH)
    .maxLength(VALIDATION_RULES.USERNAME.MAX_LENGTH)
    .matches(VALIDATION_RULES.USERNAME.PATTERN, ERROR_MESSAGES.VALIDATION.USERNAME_INVALID)
    .notReserved(VALIDATION_RULES.USERNAME.RESERVED)
    .result();
};

/**
 * Email validation
 * @param {string} email - Email to validate
 * @returns {ValidationResult}
 */
export const validateEmail = (email) => {
  return validate(email, 'Email')
    .trim()
    .toLowerCase()
    .required()
    .maxLength(VALIDATION_RULES.EMAIL.MAX_LENGTH)
    .matches(VALIDATION_RULES.EMAIL.PATTERN, ERROR_MESSAGES.VALIDATION.INVALID_EMAIL)
    .result();
};

/**
 * Password validation
 * @param {string} password - Password to validate
 * @returns {ValidationResult}
 */
export const validatePassword = (password) => {
  const validator = validate(password, 'Password')
    .required()
    .minLength(VALIDATION_RULES.PASSWORD.MIN_LENGTH, ERROR_MESSAGES.VALIDATION.PASSWORD_TOO_SHORT)
    .maxLength(VALIDATION_RULES.PASSWORD.MAX_LENGTH);

  // Additional password requirements based on configuration
  if (VALIDATION_RULES.PASSWORD.REQUIRE_UPPERCASE && password) {
    if (!/[A-Z]/.test(password)) {
      validator.addError('Password must contain at least one uppercase letter.');
    }
  }

  if (VALIDATION_RULES.PASSWORD.REQUIRE_LOWERCASE && password) {
    if (!/[a-z]/.test(password)) {
      validator.addError('Password must contain at least one lowercase letter.');
    }
  }

  if (VALIDATION_RULES.PASSWORD.REQUIRE_NUMBERS && password) {
    if (!/\d/.test(password)) {
      validator.addError('Password must contain at least one number.');
    }
  }

  if (VALIDATION_RULES.PASSWORD.REQUIRE_SYMBOLS && password) {
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      validator.addError('Password must contain at least one special character.');
    }
  }

  return validator.result();
};

/**
 * Message validation
 * @param {string} message - Message to validate
 * @returns {ValidationResult}
 */
export const validateMessage = (message) => {
  const validator = validate(message, 'Message')
    .required()
    .maxLength(VALIDATION_RULES.MESSAGE.MAX_LENGTH, ERROR_MESSAGES.VALIDATION.MESSAGE_TOO_LONG);

  if (VALIDATION_RULES.MESSAGE.TRIM_WHITESPACE) {
    validator.trim();
  }

  return validator.result();
};

/**
 * Display name validation
 * @param {string} displayName - Display name to validate
 * @returns {ValidationResult}
 */
export const validateDisplayName = (displayName) => {
  const validator = validate(displayName, 'Display name')
    .required()
    .minLength(VALIDATION_RULES.DISPLAY_NAME.MIN_LENGTH)
    .maxLength(VALIDATION_RULES.DISPLAY_NAME.MAX_LENGTH);

  if (VALIDATION_RULES.DISPLAY_NAME.TRIM_WHITESPACE) {
    validator.trim();
  }

  return validator.result();
};

/**
 * File validation
 * @param {Object} file - File object with name, size, type
 * @param {string} mediaType - Media type (image, video, audio, document)
 * @returns {ValidationResult}
 */
export const validateFile = (file, mediaType) => {
  const validator = validate(file, 'File');
  
  if (!file) {
    validator.addError('File is required.');
    return validator.result();
  }

  // Get configuration based on media type
  let config;
  switch (mediaType?.toLowerCase()) {
    case 'image':
      config = MEDIA_CONFIG.IMAGE;
      break;
    case 'video':
      config = MEDIA_CONFIG.VIDEO;
      break;
    case 'audio':
      config = MEDIA_CONFIG.AUDIO;
      break;
    case 'document':
      config = MEDIA_CONFIG.DOCUMENT;
      break;
    default:
      validator.addError('Unknown media type.');
      return validator.result();
  }

  // Check file size
  if (file.size > config.MAX_SIZE) {
    validator.addError(ERROR_MESSAGES.MEDIA.FILE_TOO_LARGE);
  }

  // Check file type
  if (file.name) {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!config.ALLOWED_TYPES.includes(extension)) {
      validator.addError(ERROR_MESSAGES.MEDIA.INVALID_FORMAT);
    }
  }

  return validator.result();
};

/**
 * Batch validation
 * @param {Object} data - Object with field values
 * @param {Object} rules - Object with validation rules for each field
 * @returns {Object} Validation results for each field
 */
export const validateBatch = (data, rules) => {
  const results = {};
  
  for (const [field, value] of Object.entries(data)) {
    if (rules[field]) {
      results[field] = rules[field](value);
    }
  }
  
  return results;
};

/**
 * Check if any validation results have errors
 * @param {Object} results - Validation results object
 * @returns {boolean}
 */
export const hasValidationErrors = (results) => {
  return Object.values(results).some(result => !result.isValid);
};

/**
 * Get all validation errors as flat array
 * @param {Object} results - Validation results object
 * @returns {string[]}
 */
export const getAllValidationErrors = (results) => {
  return Object.values(results)
    .filter(result => !result.isValid)
    .flatMap(result => result.errors);
};

/**
 * Login credentials validation
 * @param {Object} credentials - Login credentials
 * @returns {Object} Validation results
 */
export const validateLoginCredentials = (credentials) => {
  const { login, password } = credentials;
  
  return validateBatch(
    { login, password },
    {
      login: (value) => {
        // Login can be username or email
        const emailResult = validateEmail(value);
        if (emailResult.isValid) {
          return emailResult;
        }
        
        // If not valid email, try username validation
        return validateUsername(value);
      },
      password: validatePassword
    }
  );
};

/**
 * Registration data validation
 * @param {Object} userData - Registration data
 * @returns {Object} Validation results
 */
export const validateRegistrationData = (userData) => {
  const { username, email, password, displayName } = userData;
  
  return validateBatch(
    { username, email, password, displayName },
    {
      username: validateUsername,
      email: validateEmail,
      password: validatePassword,
      displayName: validateDisplayName
    }
  );
};

// Import MEDIA_CONFIG for file validation
import { MEDIA_CONFIG } from '../constants/config';

export default {
  validate,
  validateUsername,
  validateEmail,
  validatePassword,
  validateMessage,
  validateDisplayName,
  validateFile,
  validateBatch,
  hasValidationErrors,
  getAllValidationErrors,
  validateLoginCredentials,
  validateRegistrationData
};