import { AppError, errorCodes } from './error-handler';

export interface ValidationRule {
  test: (value: any) => boolean;
  message: string;
}

export interface ValidationSchema {
  [key: string]: ValidationRule[];
}

export const commonRules = {
  required: (fieldName: string): ValidationRule => ({
    test: (value: any) => value !== undefined && value !== null && value !== '',
    message: `${fieldName} is required`,
  }),
  
  minLength: (fieldName: string, min: number): ValidationRule => ({
    test: (value: string) => value.length >= min,
    message: `${fieldName} must be at least ${min} characters long`,
  }),
  
  maxLength: (fieldName: string, max: number): ValidationRule => ({
    test: (value: string) => value.length <= max,
    message: `${fieldName} must not exceed ${max} characters`,
  }),
  
  email: (): ValidationRule => ({
    test: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: 'Please enter a valid email address',
  }),
  
  matches: (fieldName: string, pattern: RegExp, customMessage?: string): ValidationRule => ({
    test: (value: string) => pattern.test(value),
    message: customMessage || `${fieldName} contains invalid characters`,
  }),
};

export function validateInput(data: any, schema: ValidationSchema): void {
  const errors: string[] = [];

  Object.entries(schema).forEach(([field, rules]) => {
    const value = data[field];
    
    rules.forEach((rule) => {
      if (!rule.test(value)) {
        errors.push(rule.message);
      }
    });
  });

  if (errors.length > 0) {
    throw new AppError(
      errors.join('. '),
      errorCodes.VALIDATION_ERROR,
      400
    );
  }
}

// Example validation schemas
export const loginValidation: ValidationSchema = {
  email: [
    commonRules.required('Email'),
    commonRules.email(),
  ],
  password: [
    commonRules.required('Password'),
    commonRules.minLength('Password', 8),
  ],
};

export const registrationValidation: ValidationSchema = {
  username: [
    commonRules.required('Username'),
    commonRules.minLength('Username', 3),
    commonRules.maxLength('Username', 30),
    commonRules.matches('Username', /^[a-zA-Z0-9_]+$/),
  ],
  email: [
    commonRules.required('Email'),
    commonRules.email(),
  ],
  password: [
    commonRules.required('Password'),
    commonRules.minLength('Password', 8),
    commonRules.matches('Password', /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  ],
};