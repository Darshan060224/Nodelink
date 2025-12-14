import DOMPurify from 'isomorphic-dompurify';

export const sanitizeMessage = (content) => {
  if (!content || typeof content !== 'string') {
    return '';
  }

  // Remove HTML tags and potential XSS attacks [web:51]
  const sanitized = DOMPurify.sanitize(content, { 
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  });

  return sanitized.trim();
};

export const validateMessageContent = (content) => {
  if (!content || typeof content !== 'string') {
    return false;
  }
  
  const trimmed = content.trim();
  if (trimmed.length === 0 || trimmed.length > 1000) {
    return false;
  }
  
  return true;
};

// Rate limiting helpers
export const createRateLimitKey = (userId, action) => {
  return `rate_limit:${action}:${userId}`;
};

// Input validation helpers
export const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};
