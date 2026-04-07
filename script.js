/**
 * ============================================
 * Authentication — Script
 * Handles: view switching, validation, password toggle
 * ============================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // DOM References
  // ==========================================
  const signinView = document.getElementById('signin-view');
  const signupView = document.getElementById('signup-view');
  const switchLinks = document.querySelectorAll('.switch-link');

  // Sign In form elements
  const signinForm = document.getElementById('signin-form');
  const siUsername = document.getElementById('signin-username');
  const siPassword = document.getElementById('signin-password');
  const btnSignin = document.getElementById('btn-signin');

  // Sign Up form elements
  const signupForm = document.getElementById('signup-form');
  const suEmail = document.getElementById('signup-email');
  const suUsername = document.getElementById('signup-username');
  const suContact = document.getElementById('signup-contact');
  const suPassword = document.getElementById('signup-password');
  const btnSignup = document.getElementById('btn-signup');

  // Password toggle buttons
  const passwordToggles = document.querySelectorAll('.password-toggle');

  // ==========================================
  // 1. View Switching (Sign In ↔ Sign Up)
  // ==========================================
  switchLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.switch;

      if (target === 'signup') {
        signinView.classList.remove('active');
        signupView.classList.add('active');
      } else {
        signupView.classList.remove('active');
        signinView.classList.add('active');
      }

      // Reset forms when switching
      clearForm(signinForm);
      clearForm(signupForm);
    });
  });

  // ==========================================
  // 2. Password Toggle (Show/Hide)
  // ==========================================
  passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const targetId = toggle.dataset.target;
      const input = document.getElementById(targetId);
      const eyeIcon = toggle.querySelector('.icon-eye');
      const eyeOffIcon = toggle.querySelector('.icon-eye-off');

      if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.style.display = 'none';
        eyeOffIcon.style.display = 'block';
      } else {
        input.type = 'password';
        eyeIcon.style.display = 'block';
        eyeOffIcon.style.display = 'none';
      }
    });
  });

  // ==========================================
  // 3. Validation Utilities
  // ==========================================

  /**
   * Show error message below the input field
   * @param {HTMLInputElement} input - input element
   * @param {string} message - error text
   */
  function showError(input, message) {
    const errorEl = document.getElementById(`${input.id}-error`);
    input.classList.add('error');
    input.classList.remove('valid');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  /**
   * Clear error state from an input field
   * @param {HTMLInputElement} input - input element
   */
  function clearError(input) {
    const errorEl = document.getElementById(`${input.id}-error`);
    input.classList.remove('error');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  /**
   * Mark input as valid
   * @param {HTMLInputElement} input - input element
   */
  function markValid(input) {
    clearError(input);
    input.classList.add('valid');
  }

  /**
   * Clear all errors and values from a form
   * @param {HTMLFormElement} form - form element
   */
  function clearForm(form) {
    form.reset();
    form.querySelectorAll('input').forEach(input => {
      input.classList.remove('error', 'valid');
    });
    form.querySelectorAll('.error-message').forEach(el => {
      el.textContent = '';
      el.classList.remove('visible');
    });
    // Re-disable the submit button
    const btn = form.querySelector('.btn-submit');
    if (btn) btn.disabled = true;
  }

  /**
   * Check if email format is valid (RFC 5322 simplified)
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /**
   * Check if contact number contains only digits
   * @param {string} value
   * @returns {boolean}
   */
  function isDigitsOnly(value) {
    return /^\d+$/.test(value);
  }

  // ==========================================
  // 4. Sign In Validation
  // ==========================================

  /**
   * Validate a single Sign In field
   * @param {HTMLInputElement} input
   * @returns {boolean} valid?
   */
  function validateSigninField(input) {
    const value = input.value.trim();

    switch (input.id) {
      case 'signin-username':
        if (!value) {
          showError(input, 'Username or email is required');
          return false;
        }
        if (value.length < 3) {
          showError(input, 'Must be at least 3 characters');
          return false;
        }
        if (value.includes('@') && !isValidEmail(value)) {
          showError(input, 'Please enter a valid email address');
          return false;
        }
        markValid(input);
        return true;

      case 'signin-password':
        if (!value) {
          showError(input, 'Password is required');
          return false;
        }
        if (value.length < 8) {
          showError(input, 'Password must be at least 8 characters');
          return false;
        }
        markValid(input);
        return true;

      default:
        return true;
    }
  }

  /**
   * Validate entire Sign In form and update button state
   * @returns {boolean}
   */
  function validateSigninForm() {
    const fields = [siUsername, siPassword];
    let allValid = true;

    fields.forEach(field => {
      if (!validateSigninField(field)) {
        allValid = false;
      }
    });

    btnSignin.disabled = !allValid;
    return allValid;
  }

  // Real-time validation on blur
  [siUsername, siPassword].forEach(input => {
    input.addEventListener('blur', () => validateSigninField(input));
    input.addEventListener('input', () => {
      // Clear error while typing, re-check button state
      if (input.classList.contains('error')) {
        clearError(input);
      }
      // Lightweight check: enable button if both fields have minimum content
      const usrVal = siUsername.value.trim();
      const pwdVal = siPassword.value.trim();
      btnSignin.disabled = !(usrVal.length >= 3 && pwdVal.length >= 8);
    });
  });

  // Form submit
  signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateSigninForm()) {
      // Simulate success — replace with real API call
      btnSignin.textContent = 'Signing in...';
      btnSignin.disabled = true;
      setTimeout(() => {
        alert('Sign in successful! (Demo)');
        btnSignin.textContent = 'Sign in';
        btnSignin.disabled = false;
      }, 1200);
    }
  });

  // ==========================================
  // 5. Sign Up Validation
  // ==========================================

  /**
   * Validate a single Sign Up field
   * @param {HTMLInputElement} input
   * @returns {boolean}
   */
  function validateSignupField(input) {
    const value = input.value.trim();

    switch (input.id) {
      case 'signup-email':
        if (!value) {
          showError(input, 'Email is required');
          return false;
        }
        if (!isValidEmail(value)) {
          showError(input, 'Please enter a valid email address');
          return false;
        }
        markValid(input);
        return true;

      case 'signup-username':
        if (!value) {
          showError(input, 'Username is required');
          return false;
        }
        if (value.length < 3) {
          showError(input, 'Username must be at least 3 characters');
          return false;
        }
        markValid(input);
        return true;

      case 'signup-contact':
        // Contact is optional, but if provided must be digits only
        if (value && !isDigitsOnly(value)) {
          showError(input, 'Contact number must contain only digits');
          return false;
        }
        if (value) markValid(input);
        else clearError(input);
        return true;

      case 'signup-password':
        if (!value) {
          showError(input, 'Password is required');
          return false;
        }
        if (value.length < 8) {
          showError(input, 'Password must be at least 8 characters');
          return false;
        }
        markValid(input);
        return true;

      default:
        return true;
    }
  }

  /**
   * Validate entire Sign Up form and update button state
   * @returns {boolean}
   */
  function validateSignupForm() {
    const requiredFields = [suEmail, suUsername, suPassword];
    let allValid = true;

    requiredFields.forEach(field => {
      if (!validateSignupField(field)) {
        allValid = false;
      }
    });

    // Also validate contact if it has a value
    if (!validateSignupField(suContact)) {
      allValid = false;
    }

    btnSignup.disabled = !allValid;
    return allValid;
  }

  // Real-time validation on blur
  [suEmail, suUsername, suContact, suPassword].forEach(input => {
    input.addEventListener('blur', () => validateSignupField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        clearError(input);
      }
      // Lightweight check for enabling button
      const emailVal = suEmail.value.trim();
      const usrVal = suUsername.value.trim();
      const pwdVal = suPassword.value.trim();
      const contactVal = suContact.value.trim();
      const contactOk = !contactVal || isDigitsOnly(contactVal);
      btnSignup.disabled = !(
        isValidEmail(emailVal) &&
        usrVal.length >= 3 &&
        pwdVal.length >= 8 &&
        contactOk
      );
    });
  });

  // Form submit
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateSignupForm()) {
      btnSignup.textContent = 'Creating account...';
      btnSignup.disabled = true;
      setTimeout(() => {
        alert('Account created! Check your email. (Demo)');
        btnSignup.textContent = 'Sign up';
        // Switch to Sign In view
        signupView.classList.remove('active');
        signinView.classList.add('active');
        clearForm(signupForm);
      }, 1200);
    }
  });
});
