// ========================================
// TEMPORARY DATA STORAGE (Frontend Only)
// NOTE: Replace this with backend API calls
// ========================================
// ========================================
// REAL API INTEGRATION (Production Ready)
// ========================================
const API_BASE = 'http://localhost:5000/api';  // Change for deploy later

let userGoals = [];
let userTransactions = [];
let currentUser = null;
let currentPage = 'home';
let currentTab = 'goals';  // Fixed typo from your code

// 🔥 API HELPER - ONE FUNCTION FOR ALL API CALLS
async function apiCall(endpoint, options = {}) {
  try {
    const token = localStorage.getItem('token');
    const config = {
      headers: { 
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    };
    
    if (token) config.headers.Authorization = `Bearer ${token}`;
    
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    if (!res.ok) {
      const error = await res.text();
      throw new Error(error);
    }
    return res.json();
  } catch (error) {
    showToast(`API Error: ${error.message}`, 'error');
    throw error;
  }
}

// Load user data after login
async function loadUserData(userId) {
  userGoals = await apiCall(`/goals?userId=${userId}`);
  userTransactions = await apiCall(`/transactions?userId=${userId}`);
}


// ========================================
// URL ROUTING SYSTEM
// ========================================
function getRouteFromURL() {
  const hash = window.location.hash.slice(1) || '/';
  return hash;
}

function setRouteInURL(route) {
  window.location.hash = route;
}

function handleRouteChange() {
  const route = getRouteFromURL();
  
  // Route mapping
  const routeMap = {
    '/': 'home',
    '/login': 'login',
    '/register': 'register',
    '/about': 'about',
    '/contact': 'contact',
    '/dashboard': 'userDashboard',
    '/admin': 'adminDashboard'
  };
  
  const page = routeMap[route];
  
  if (page) {
    // Check authentication for protected routes
    if ((page === 'userDashboard' || page === 'adminDashboard') && !currentUser) {
      currentPage = 'login';
      setRouteInURL('/login');
      showToast('Please login to access this page', 'error');
      return;
    } else if (page === 'adminDashboard' && currentUser && !currentUser.isAdmin) {
      // Non-admin trying to access admin panel
      currentPage = 'userDashboard';
      setRouteInURL('/dashboard');
      showToast('Access denied. Admins only.', 'error');
      return;
    } else if (page === 'userDashboard' && currentUser && currentUser.isAdmin) {
      // Admin should go to admin panel instead
      currentPage = 'adminDashboard';
      setRouteInURL('/admin');
      return;
    } else {
      currentPage = page;
    }
  } else {
    // Invalid route - redirect to home
    currentPage = 'home';
    setRouteInURL('/');
  }
  
  renderCurrentPage();
}

// Listen for URL changes (back/forward buttons)
window.addEventListener('hashchange', handleRouteChange);

// ========================================
// SVG ICONS
// ========================================
const ICONS = {
  eye: `<svg class="icon" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
  eyeOff: `<svg class="icon" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
  check: `<svg class="icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  x: `<svg class="icon" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  alert: `<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
  back: `<svg style="width: 18px; height: 18px; stroke: currentColor; stroke-width: 2; fill: none;" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`
};

// ========================================
// PASSWORD TOGGLE FUNCTION
// ========================================
function togglePassword(inputId, button) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    button.innerHTML = ICONS.eyeOff;
  } else {
    input.type = 'password';
    button.innerHTML = ICONS.eye;
  }
}

// ========================================
// VALIDATION HELPERS
// ========================================
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isEmailRegistered(email) {
  return registeredUsers.some(user => user.email.toLowerCase() === email.toLowerCase());
}

function findUserByEmail(email) {
  return registeredUsers.find(user => user.email.toLowerCase() === email.toLowerCase());
}

function showFieldError(fieldId, message) {
  const errorEl = document.getElementById(`${fieldId}-error`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) {
    errorEl.innerHTML = `${ICONS.alert} ${message}`;
    errorEl.classList.add('show');
  }
  if (inputEl) {
    inputEl.classList.add('error');
  }
}

function hideFieldError(fieldId) {
  const errorEl = document.getElementById(`${fieldId}-error`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) {
    errorEl.classList.remove('show');
  }
  if (inputEl) {
    inputEl.classList.remove('error');
  }
}

function showFieldSuccess(fieldId, message) {
  const successEl = document.getElementById(`${fieldId}-success`);
  const inputEl = document.getElementById(fieldId);
  if (successEl) {
    successEl.innerHTML = `${ICONS.check} ${message}`;
    successEl.classList.add('show');
  }
  if (inputEl) {
    inputEl.classList.remove('error');
  }
}

function hideFieldSuccess(fieldId) {
  const successEl = document.getElementById(`${fieldId}-success`);
  if (successEl) {
    successEl.classList.remove('show');
  }
}

// ========================================
// NAVIGATION - Now updates URL
// ========================================
function navigateTo(page) {
  const routeMap = {
    'home': '/',
    'login': '/login',
    'register': '/register',
    'about': '/about',
    'contact': '/contact',
    'userDashboard': '/dashboard',
    'adminDashboard': '/admin'
  };
  
  const route = routeMap[page] || '/';
  setRouteInURL(route);
}

function goBack() {
  if (currentUser) {
    if (currentUser.isAdmin) {
      navigateTo('adminDashboard');
    } else {
      navigateTo('userDashboard');
    }
  } else {
    navigateTo('home');
  }
}

function switchTab(tab) {
  currentTab = tab;
  renderCurrentPage();
}

function renderCurrentPage() {
  const app = document.getElementById('app');
  
  switch(currentPage) {
    case 'home':
      app.innerHTML = renderHomePage();
      break;
    case 'about':
      app.innerHTML = renderAboutPage();
      break;
    case 'contact':
      app.innerHTML = renderContactPage();
      break;
    case 'login':
      app.innerHTML = renderLoginPage();
      break;
    case 'register':
      app.innerHTML = renderRegisterPage();
      break;
    case 'userDashboard':
      app.innerHTML = renderUserDashboard();
      break;
    case 'adminDashboard':
      app.innerHTML = renderAdminDashboard();
      break;
  }
}

// ========================================
// HOME PAGE
// ========================================
function renderHomePage() {
  return `
    <div style="min-height: 100vh;">
      ${renderNavBar()}
      <div class="gradient-bg" style="padding: 100px 20px 120px; text-align: center; color: white; position: relative; overflow: hidden;">
        <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; opacity: 0.1; background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 50px 50px;"></div>
        <div style="max-width: 1200px; margin: 0 auto; position: relative; z-index: 1;">
          <h1 style="font-size: 56px; font-weight: 900; margin-bottom: 24px; letter-spacing: -2px; line-height: 1.1;">Wealth Management<br>Made Simple</h1>
          <p style="font-size: 20px; margin-bottom: 40px; opacity: 0.95; max-width: 600px; margin-left: auto; margin-right: auto; line-height: 1.6;">Track your financial goals, manage investments, and achieve your dreams with powerful analytics and insights</p>
          <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
            <button onclick="navigateTo('register')" class="btn-primary" style="color: white; padding: 16px 40px; border-radius: 12px; font-size: 18px;">Get Started Free</button>
            <button onclick="navigateTo('login')" style="background: white; color: #1e40af; padding: 16px 40px; border-radius: 12px; font-size: 18px; font-weight: 600; border: none; cursor: pointer; transition: all 0.3s;">Sign In</button>
          </div>
        </div>
      </div>
      
      <div style="max-width: 1200px; margin: -60px auto 0; padding: 0 20px 80px; position: relative; z-index: 2;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 32px;">
          ${renderFeatureCard('Goal Tracking', 'Set financial targets and monitor progress with real-time visual dashboards')}
          ${renderFeatureCard('Transaction Management', 'Track all your expenses and income with detailed categorization')}
          ${renderFeatureCard('Advanced Analytics', 'Get detailed insights with interactive reports and statistics')}
          ${renderFeatureCard('Bank-Level Security', 'Your data is protected with enterprise-grade encryption')}
        </div>
      </div>

      <div style="background: white; padding: 80px 20px;">
        <div style="max-width: 1200px; margin: 0 auto; text-align: center;">
          <h2 style="font-size: 42px; font-weight: 800; margin-bottom: 20px; color: #1e293b;">Trusted by Thousands</h2>
          <p style="font-size: 18px; color: #64748b; margin-bottom: 40px;">Join the community of smart investors and savers</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 32px; margin-top: 60px;">
            <div>
              <div style="font-size: 48px; font-weight: 900; color: #3b82f6; margin-bottom: 8px;">10K+</div>
              <div style="font-size: 16px; color: #64748b; font-weight: 500;">Active Users</div>
            </div>
            <div>
              <div style="font-size: 48px; font-weight: 900; color: #1e40af; margin-bottom: 8px;">$50M+</div>
              <div style="font-size: 16px; color: #64748b; font-weight: 500;">Assets Tracked</div>
            </div>
            <div>
              <div style="font-size: 48px; font-weight: 900; color: #60a5fa; margin-bottom: 8px;">25K+</div>
              <div style="font-size: 16px; color: #64748b; font-weight: 500;">Goals Achieved</div>
            </div>
            <div>
              <div style="font-size: 48px; font-weight: 900; color: #3b82f6; margin-bottom: 8px;">4.9</div>
              <div style="font-size: 16px; color: #64748b; font-weight: 500;">User Rating</div>
            </div>
          </div>
        </div>
      </div>

      <div class="gradient-bg" style="padding: 80px 20px; text-align: center; color: white;">
        <h2 style="font-size: 40px; font-weight: 800; margin-bottom: 20px;">Ready to Take Control?</h2>
        <p style="font-size: 18px; margin-bottom: 40px; opacity: 0.95;">Start your financial journey today</p>
        <button onclick="navigateTo('register')" class="btn-primary" style="background: white; color: #1e40af; padding: 16px 40px; border-radius: 12px; font-size: 18px;">Create Free Account</button>
      </div>
    </div>
  `;
}

function renderFeatureCard(title, description) {
  return `
    <div class="feature-card card-shadow" style="background: white; padding: 40px; border-radius: 16px;">
      <h3 style="font-size: 22px; font-weight: 700; margin-bottom: 12px; color: #1e293b;">${title}</h3>
      <p style="font-size: 15px; color: #64748b; line-height: 1.6;">${description}</p>
    </div>
  `;
}

// ========================================
// NAVIGATION BAR
// ========================================
function renderNavBar() {
  const showBackButton = currentPage !== 'home' && !currentUser;
  return `
    <nav style="background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.1); position: sticky; top: 0; z-index: 100;">
      <div style="max-width: 1200px; margin: 0 auto; padding: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 16px;">
          ${showBackButton ? `
            <button onclick="goBack()" style="background: #f1f5f9; border: none; border-radius: 8px; padding: 8px 12px; cursor: pointer; display: flex; align-items: center; gap: 6px; color: #475569; font-weight: 600; transition: all 0.2s;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background='#f1f5f9'">
              ${ICONS.back}
              Back
            </button>
          ` : ''}
          <h2 onclick="navigateTo('home')" style="font-size: 24px; font-weight: 800; background: linear-gradient(135deg, #1e40af 0%, #60a5fa 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin: 0; cursor: pointer;">WealthTrack</h2>
        </div>
        <div style="display: flex; gap: 32px; align-items: center;">
          <a href="#/" class="nav-link">Home</a>
          <a href="#/about" class="nav-link">About</a>
          <a href="#/contact" class="nav-link">Contact</a>
          <a href="#/login" class="nav-link">Login</a>
          <button onclick="navigateTo('register')" class="btn-primary" style="color: white; padding: 10px 24px; border-radius: 8px; font-size: 14px;">Sign Up</button>
        </div>
      </div>
    </nav>
  `;
}

// ========================================
// ABOUT PAGE
// ========================================
function renderAboutPage() {
  return `
    <div style="min-height: 100vh; background: #f8fafc;">
      ${renderNavBar()}
      <div style="max-width: 900px; margin: 0 auto; padding: 80px 20px;">
        <h1 style="font-size: 48px; font-weight: 800; margin-bottom: 32px; color: #1e293b;">About WealthTrack</h1>
        <div class="card-shadow" style="background: white; padding: 48px; border-radius: 16px;">
          <p style="font-size: 18px; line-height: 1.8; margin-bottom: 24px; color: #475569;">
            WealthTrack is a comprehensive financial management solution designed to help individuals and organizations achieve their financial goals through intelligent tracking, powerful analytics, and actionable insights.
          </p>
          <p style="font-size: 16px; line-height: 1.8; margin-bottom: 24px; color: #64748b;">
            Our platform provides an intuitive interface that makes it easy to set financial goals, track progress in real-time, and make informed decisions based on data-driven insights. Whether you're saving for retirement, planning a major purchase, or managing investment portfolios, WealthTrack gives you the tools you need to succeed.
          </p>
          
          <div style="margin-top: 48px; padding-top: 32px; border-top: 2px solid #e2e8f0;">
            <h3 style="font-size: 24px; font-weight: 700; margin-bottom: 20px; color: #1e293b;">Why Choose Us?</h3>
            <div style="display: grid; gap: 16px;">
              ${renderBulletPoint('Bank-level security and data encryption')}
              ${renderBulletPoint('Real-time synchronization across all devices')}
              ${renderBulletPoint('Advanced analytics and reporting tools')}
              ${renderBulletPoint('Dedicated customer support team')}
              ${renderBulletPoint('Free forever with no hidden fees')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBulletPoint(text) {
  return `
    <div style="display: flex; align-items: start; gap: 12px;">
      <span style="color: #3b82f6; font-size: 20px; flex-shrink: 0;">✓</span>
      <span style="color: #64748b; font-size: 16px;">${text}</span>
    </div>
  `;
}

// ========================================
// CONTACT PAGE
// ========================================
function renderContactPage() {
  return `
    <div style="min-height: 100vh; background: #f8fafc;">
      ${renderNavBar()}
      <div style="max-width: 700px; margin: 0 auto; padding: 80px 20px;">
        <h1 style="font-size: 48px; font-weight: 800; margin-bottom: 16px; color: #1e293b; text-align: center;">Get In Touch</h1>
        <p style="text-align: center; font-size: 18px; color: #64748b; margin-bottom: 48px;">We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        
        <div class="card-shadow" style="background: white; padding: 48px; border-radius: 16px;">
          <form onsubmit="handleContact(event)">
            <div style="margin-bottom: 24px;">
              <label for="contact-name" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Full Name</label>
              <input type="text" id="contact-name" required class="input-field" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 16px;" placeholder="John Doe">
            </div>
            <div style="margin-bottom: 24px;">
              <label for="contact-email" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Email Address</label>
              <input type="email" id="contact-email" required class="input-field" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 16px;" placeholder="john@example.com">
            </div>
            <div style="margin-bottom: 24px;">
              <label for="contact-message" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Message</label>
              <textarea id="contact-message" required rows="6" class="input-field" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 16px; resize: vertical;" placeholder="Tell us how we can help you..."></textarea>
            </div>
            <button type="submit" class="btn-primary" style="width: 100%; color: white; padding: 14px; border-radius: 8px; font-size: 16px;">Send Message</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

// ========================================
// LOGIN PAGE
// ========================================
function renderLoginPage() {
  return `
    <div style="min-height: 100vh; background: #f8fafc;">
      ${renderNavBar()}
      <div style="max-width: 480px; margin: 0 auto; padding: 80px 20px;">
        <div class="card-shadow" style="background: white; padding: 48px; border-radius: 16px;">
          <h2 style="font-size: 32px; font-weight: 800; margin-bottom: 8px; text-align: center; color: #1e293b;">Welcome Back</h2>
          <p style="text-align: center; color: #64748b; margin-bottom: 32px;">Sign in to continue to your dashboard</p>
          
          <form onsubmit="handleLogin(event)" id="loginForm">
            <div style="margin-bottom: 20px;">
              <label for="login-email" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Email Address</label>
              <input type="email" id="login-email" required class="input-field" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 16px;" placeholder="your.email@example.com" oninput="hideFieldError('login-email')">
              <div id="login-email-error" class="error-message"></div>
            </div>
            <div style="margin-bottom: 24px;">
              <label for="login-password" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Password</label>
              <div style="position: relative;">
                <input type="password" id="login-password" required class="input-field" style="width: 100%; padding: 12px 40px 12px 12px; border-radius: 8px; font-size: 16px;" placeholder="Enter your password" oninput="hideFieldError('login-password')">
                <button type="button" onclick="togglePassword('login-password', this)" class="password-toggle">${ICONS.eye}</button>
              </div>
              <div id="login-password-error" class="error-message"></div>
            </div>
            
            <button type="submit" id="loginButton" class="btn-primary" style="width: 100%; color: white; padding: 14px; border-radius: 8px; font-size: 16px; margin-bottom: 16px;">Sign In</button>
            <p style="text-align: center; font-size: 14px; color: #64748b;">
              Don't have an account? <a href="#/register" style="color: #3b82f6; font-weight: 600; text-decoration: none;">Create Account</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  `;
}

// ========================================
// REGISTER PAGE
// ========================================
function renderRegisterPage() {
  return `
    <div style="min-height: 100vh; background: #f8fafc;">
      ${renderNavBar()}
      <div style="max-width: 480px; margin: 0 auto; padding: 80px 20px;">
        <div class="card-shadow" style="background: white; padding: 48px; border-radius: 16px;">
          <h2 style="font-size: 32px; font-weight: 800; margin-bottom: 8px; text-align: center; color: #1e293b;">Create Account</h2>
          <p style="text-align: center; color: #64748b; margin-bottom: 32px;">Start your financial journey today</p>
          
          <form onsubmit="handleRegister(event)" id="registerForm">
            <div style="margin-bottom: 20px;">
              <label for="register-name" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Full Name</label>
              <input type="text" id="register-name" required class="input-field" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 16px;" placeholder="John Doe" oninput="hideFieldError('register-name')">
              <div id="register-name-error" class="error-message"></div>
            </div>
            <div style="margin-bottom: 20px;">
              <label for="register-email" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Email Address</label>
              <input type="email" id="register-email" required class="input-field" style="width: 100%; padding: 12px; border-radius: 8px; font-size: 16px;" placeholder="your.email@example.com" oninput="hideFieldError('register-email'); hideFieldSuccess('register-email');" onblur="checkEmailAvailability()">
              <div id="register-email-error" class="error-message"></div>
              <div id="register-email-success" class="success-message"></div>
            </div>
            <div style="margin-bottom: 24px;">
              <label for="register-password" style="display: block; margin-bottom: 8px; font-weight: 600; color: #1e293b; font-size: 14px;">Password</label>
              <div style="position: relative;">
                <input type="password" id="register-password" required minlength="6" class="input-field" style="width: 100%; padding: 12px 40px 12px 12px; border-radius: 8px; font-size: 16px;" placeholder="Minimum 6 characters" oninput="hideFieldError('register-password')">
                <button type="button" onclick="togglePassword('register-password', this)" class="password-toggle">${ICONS.eye}</button>
              </div>
              <div id="register-password-error" class="error-message"></div>
            </div>
            <button type="submit" class="btn-primary" style="width: 100%; color: white; padding: 14px; border-radius: 8px; font-size: 16px; margin-bottom: 16px;">Create Account</button>
            <p style="text-align: center; font-size: 14px; color: #64748b;">
              Already have an account? <a href="#/login" style="color: #3b82f6; font-weight: 600; text-decoration: none;">Sign In</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  `;
}

// ========================================
// EMAIL AVAILABILITY CHECK
// ========================================
function checkEmailAvailability() {
  const emailInput = document.getElementById('register-email');
  if (!emailInput) return;
  
  const email = emailInput.value.trim();
  
  if (!email) return;
  
  if (!isValidEmail(email)) {
    showFieldError('register-email', 'Please enter a valid email address');
    return;
  }
  
  if (isEmailRegistered(email)) {
    showFieldError('register-email', 'This email is already registered. Please login or use a different email.');
    hideFieldSuccess('register-email');
  } else {
    hideFieldError('register-email');
    showFieldSuccess('register-email', 'Email is available!');
  }
}

// ========================================
// EVENT HANDLERS
// ========================================
async function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const loginButton = document.getElementById('loginButton');
  
  // Clear previous errors
  hideFieldError('login-email');
  hideFieldError('login-password');
  
  // Validate email
  if (!isValidEmail(email)) {
    showFieldError('login-email', 'Please enter a valid email address');
    return;
  }
  
  // Show loading
  loginButton.disabled = true;
  loginButton.innerHTML = '<span class="spinner"></span>Signing in...';
  
  try {
    // 🔥 REAL API CALL
    const response = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    // Save user & token
    currentUser = response.user;
    localStorage.setItem('token', response.token);
    
    showToast(`Welcome back, ${currentUser.name}!`, 'success');
    
    // Load user's goals & transactions
    await loadUserData(currentUser.id);
    
    // Redirect based on role
    setTimeout(() => {
      if (currentUser.isAdmin) {
        navigateTo('adminDashboard');
      } else {
        currentTab = 'goals';
        navigateTo('userDashboard');
      }
    }, 800);
    
  } catch (error) {
    showFieldError('login-email', error.message || 'Login failed');
  } finally {
    loginButton.disabled = false;
    loginButton.innerHTML = 'Sign In';
  }
}


async function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  
  // Clear errors
  hideFieldError('register-name');
  hideFieldError('register-email');
  hideFieldError('register-password');
  hideFieldSuccess('register-email');
  
  // Validation
  if (name.length < 2) {
    showFieldError('register-name', 'Name must be at least 2 characters long');
    return;
  }
  if (!isValidEmail(email)) {
    showFieldError('register-email', 'Please enter a valid email address');
    return;
  }
  if (password.length < 6) {
    showFieldError('register-password', 'Password must be at least 6 characters long');
    return;
  }
  
  try {
    // 🔥 REAL API CALL
    await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    
    showToast('Registration successful! Please login.', 'success');
    setTimeout(() => navigateTo('login'), 2000);
    
  } catch (error) {
    if (error.message.includes('duplicate') || error.message.includes('email')) {
      showFieldError('register-email', 'Email already registered. Please login.');
    } else {
      showFieldError('register-email', error.message || 'Registration failed');
    }
  }
}


function handleContact(event) {
  event.preventDefault();
  showToast('Message sent! We will get back to you soon.', 'success');
  event.target.reset();
}

// ========================================
// USER DASHBOARD
// ========================================
async function renderUserDashboard() {
  // 🔥 AUTO-REFRESH REAL DATA FROM API
  if (currentUser) {
    try {
      await loadUserData(currentUser.id);
    } catch (error) {
      console.error('Dashboard load error:', error);
    }
  }
  
  const currentUserGoals = userGoals.filter(g => g.userId === currentUser.id || g.userId === currentUser._id);
  const currentUserTransactions = userTransactions.filter(t => t.userId === currentUser.id || t.userId === currentUser._id);
  
  const totalGoals = currentUserGoals.length;
  const completedGoals = currentUserGoals.filter(g => g.status === 'Completed').length;
  const totalTarget = currentUserGoals.reduce((sum, g) => sum + (g.targetAmount || 0), 0);
  const totalCurrent = currentUserGoals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
  
  const totalIncome = currentUserTransactions.filter(t => t.category === 'Income').reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalExpense = currentUserTransactions.filter(t => t.category !== 'Income').reduce((sum, t) => sum + (t.amount || 0), 0);
  const balance = totalIncome - totalExpense;
  
  return `
    <div style="min-height: 100vh; background: #f8fafc;">
      ${renderDashboardNav()}
      <div style="max-width: 1400px; margin: 0 auto; padding: 40px 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; flex-wrap: wrap; gap: 16px;">
          <div>
            <h1 style="font-size: 36px; font-weight: 800; color: #1e293b; margin-bottom: 8px;">Welcome, ${currentUser.name}!</h1>
            <p style="font-size: 16px; color: #64748b;">Here's your financial overview</p>
          </div>
          <button onclick="logout()" style="background: #ef4444; color: white; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; font-size: 14px; transition: all 0.3s;">Logout</button>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-bottom: 40px;">
          ${renderStatCard('Total Goals', totalGoals, '#3b82f6')}
          ${renderStatCard('Completed', completedGoals, '#10b981')}
          ${renderStatCard('Balance', `$${balance.toLocaleString()}`, balance >= 0 ? '#10b981' : '#ef4444')}
          ${renderStatCard('Expenses', `$${totalExpense.toLocaleString()}`, '#f59e0b')}
        </div>
        
        <div style="background: white; border-bottom: 2px solid #e2e8f0; border-radius: 16px 16px 0 0; overflow: hidden; margin-bottom: 0;">
          <div style="display: flex; border-bottom: 2px solid #e2e8f0;">
            <button onclick="switchTab('goals')" class="tab-button ${currentTab === 'goals' ? 'active' : ''}" style="flex: 1;">
              Goals (${totalGoals})
            </button>
            <button onclick="switchTab('transactions')" class="tab-button ${currentTab === 'transactions' ? 'active' : ''}" style="flex: 1;">
              Transactions (${currentUserTransactions.length})
            </button>
          </div>
        </div>
        
        <div class="card-shadow" style="background: white; padding: 32px; border-radius: 0 0 16px 16px; margin-top: 0;">
          ${currentTab === 'goals' ? renderGoalsTab(currentUserGoals) : renderTransactionsTab(currentUserTransactions)}
        </div>
      </div>
    </div>
  `;
}


function renderGoalsTab(goals) {
  return `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
      <h3 style="font-size: 20px; font-weight: 700; color: #1e293b;">My Financial Goals</h3>
      <button onclick="showAddGoalModal()" class="btn-primary" style="color: white; padding: 10px 20px; border-radius: 8px; font-size: 14px;">Add Goal</button>
    </div>
    ${renderGoalsList(goals)}
  `;
}

function renderTransactionsTab(transactions) {
  return `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
      <h3 style="font-size: 20px; font-weight: 700; color: #1e293b;">Transaction History</h3>
      <button onclick="showAddTransactionModal()" class="btn-primary" style="color: white; padding: 10px 20px; border-radius: 8px; font-size: 14px;">Add Transaction</button>
    </div>
    ${renderTransactionsList(transactions)}
  `;
}

// ========================================
// ADMIN DASHBOARD
// ========================================
async function renderAdminDashboard() {
  try {
    // 🔥 LOAD ALL ADMIN DATA FROM API
    const [allUsers, allGoals, allTransactions] = await Promise.all([
      apiCall('/users'),
      apiCall('/goals'),
      apiCall('/transactions')
    ]);
    
    const totalUsers = allUsers.filter(u => !u.isAdmin).length;
    const totalGoals = allGoals.length;
    const totalTransactions = allTransactions.length;
    const totalWealth = allGoals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
    
    return `
      <div style="min-height: 100vh; background: #f8fafc;">
        ${renderDashboardNav(true)}
        <div style="max-width: 1400px; margin: 0 auto; padding: 40px 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; flex-wrap: wrap; gap: 16px;">
            <div>
              <h1 style="font-size: 36px; font-weight: 800; color: #1e293b; margin-bottom: 8px;">Admin Dashboard</h1>
              <p style="font-size: 16px; color: #64748b;">System overview and management</p>
            </div>
            <button onclick="logout()" style="background: #ef4444; color: white; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; font-size: 14px;">Logout</button>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-bottom: 40px;">
            ${renderStatCard('Total Users', totalUsers, '#3b82f6')}
            ${renderStatCard('Total Goals', totalGoals, '#10b981')}
            ${renderStatCard('Transactions', totalTransactions, '#f59e0b')}
            ${renderStatCard('Total Wealth', `$${totalWealth.toLocaleString()}`, '#1e40af')}
          </div>
          
          <div class="card-shadow" style="background: white; padding: 32px; border-radius: 16px; margin-bottom: 32px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
              <h3 style="font-size: 20px; font-weight: 700; color: #1e293b;">Registered Users</h3>
            </div>
            ${renderUsersList(allUsers.filter(u => !u.isAdmin))}
          </div>
          
          <div class="card-shadow" style="background: white; padding: 32px; border-radius: 16px; margin-bottom: 32px;">
            <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 24px; color: #1e293b;">All Goals</h3>
            ${renderAllGoalsList(allGoals)}
          </div>

          <div class="card-shadow" style="background: white; padding: 32px; border-radius: 16px;">
            <h3 style="font-size: 20px; font-weight: 700; margin-bottom: 24px; color: #1e293b;">All Transactions</h3>
            ${renderAllTransactionsList(allTransactions)}
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    return `<div style="padding: 40px; text-align: center;"><h2>Admin data loading failed</h2></div>`;
  }
}


function renderDashboardNav(isAdmin = false) {
  return `
    <nav class="gradient-bg" style="box-shadow: 0 2px 8px rgba(0,0,0,0.1); position: sticky; top: 0; z-index: 100;">
      <div style="max-width: 1400px; margin: 0 auto; padding: 20px; display: flex; justify-content: space-between; align-items: center;">
        <h2 style="font-size: 24px; font-weight: 800; color: white; margin: 0;">${isAdmin ? 'Admin Panel' : 'WealthTrack'}</h2>
        <div style="font-weight: 600; color: white; background: rgba(255,255,255,0.2); padding: 8px 16px; border-radius: 8px;">${isAdmin ? 'Administrator' : currentUser?.name || 'User'}</div>
      </div>
    </nav>
  `;
}

function renderStatCard(label, value, color) {
  return `
    <div class="stat-card card-shadow" style="background: white; padding: 28px; border-radius: 12px; border-left: 4px solid ${color};">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div style="flex: 1;">
          <p style="font-size: 13px; color: #64748b; font-weight: 600; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">${label}</p>
          <p style="font-size: 32px; font-weight: 800; color: #1e293b;">${value}</p>
        </div>
      </div>
    </div>
  `;
}

function renderGoalsList(goals) {
  if (goals.length === 0) {
    return `
      <div style="text-align: center; padding: 60px 20px;">
        <p style="font-size: 20px; color: #64748b; margin-bottom: 12px; font-weight: 600;">No goals yet</p>
        <p style="font-size: 16px; color: #94a3b8; margin-bottom: 24px;">Start by creating your first financial goal</p>
        <button onclick="showAddGoalModal()" class="btn-primary" style="color: white; padding: 12px 28px; border-radius: 8px; font-weight: 600;">Create Your First Goal</button>
      </div>
    `;
  }
  
  return `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      ${goals.map(goal => {
        const progress = Math.min(((goal.currentAmount || 0) / (goal.targetAmount || 1)) * 100, 100);
        const isCompleted = goal.status === 'Completed';
        const deadline = new Date(goal.deadline);
        const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
        
        return `
          <div class="table-row" style="border: 2px solid #e2e8f0; border-radius: 12px; padding: 24px; transition: all 0.2s;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
              <div style="flex: 1; min-width: 200px;">
                <h4 style="font-size: 18px; font-weight: 700; margin-bottom: 8px; color: #1e293b;">${goal.goalTitle}</h4>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                  <span style="background: #f1f5f9; color: #475569; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">${goal.category}</span>
                  <span style="background: ${isCompleted ? '#d1fae5' : '#fef3c7'}; color: ${isCompleted ? '#065f46' : '#92400e'}; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">${goal.status || 'Active'}</span>
                  ${!isCompleted && daysLeft > 0 ? `<span style="background: #e0e7ff; color: #3730a3; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">${daysLeft} days left</span>` : ''}
                  ${!isCompleted && daysLeft <= 0 ? `<span style="background: #fee2e2; color: #991b1b; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600;">Overdue</span>` : ''}
                </div>
                <p style="font-size: 13px; color: #64748b; margin-top: 8px;">Deadline: ${deadline.toLocaleDateString()}</p>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button onclick="updateGoalProgress('${goal._id || goal.id}')" class="btn-secondary" style="padding: 8px 14px; border-radius: 6px; font-size: 13px;">Update</button>
                <button onclick="deleteGoal('${goal._id || goal.id}')" style="background: #ef4444; color: white; padding: 8px 14px; border-radius: 6px; border: none; cursor: pointer; font-size: 13px; font-weight: 600;">Delete</button>
              </div>
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span style="font-size: 14px; color: #64748b; font-weight: 600;">${progress.toFixed(1)}%</span>
                <span style="font-size: 14px; color: #64748b; font-weight: 600;">$${(goal.currentAmount || 0).toLocaleString()} / $${(goal.targetAmount || 0).toLocaleString()}</span>
              </div>
              <div style="width: 100%; background: #e2e8f0; border-radius: 999px; height: 10px; overflow: hidden;">
                <div class="progress-bar" style="width: ${progress}%; background: ${isCompleted ? '#10b981' : '#3b82f6'}; height: 100%; border-radius: 999px;"></div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderTransactionsList(transactions) {
  if (transactions.length === 0) {
    return `
      <div style="text-align: center; padding: 60px 20px;">
        <p style="font-size: 20px; color: #64748b; margin-bottom: 12px; font-weight: 600;">No transactions yet</p>
        <p style="font-size: 16px; color: #94a3b8; margin-bottom: 24px;">Start by recording your first transaction</p>
        <button onclick="showAddTransactionModal()" class="btn-primary" style="color: white; padding: 12px 28px; border-radius: 8px; font-weight: 600;">Add Your First Transaction</button>
      </div>
    `;
  }
  
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  return `
    <div style="display: flex; flex-direction: column; gap: 12px;">
      ${sortedTransactions.map(transaction => {
        const isIncome = transaction.category === 'Income';
        const categoryColors = {
          'Income': { bg: '#d1fae5', text: '#065f46' },
          'Food': { bg: '#fed7aa', text: '#9a3412' },
          'Transport': { bg: '#bfdbfe', text: '#1e40af' },
          'Shopping': { bg: '#fecaca', text: '#991b1b' },
          'Entertainment': { bg: '#e9d5ff', text: '#6b21a8' },
          'Bills': { bg: '#fef3c7', text: '#92400e' },
          'Other': { bg: '#f1f5f9', text: '#475569' }
        };
        const colors = categoryColors[transaction.category] || categoryColors['Other'];
        
        return `
          <div class="table-row" style="border: 2px solid #e2e8f0; border-radius: 10px; padding: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div style="flex: 1; min-width: 200px;">
              <h4 style="font-size: 16px; font-weight: 700; margin-bottom: 6px; color: #1e293b;">${transaction.transactionTitle}</h4>
              <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                <span style="background: ${colors.bg}; color: ${colors.text}; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 600;">${transaction.category}</span>
                <span style="font-size: 13px; color: #64748b;">${new Date(transaction.date).toLocaleDateString()}</span>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 12px;">
              <span style="font-size: 20px; font-weight: 800; color: ${isIncome ? '#10b981' : '#ef4444'};">
                ${isIncome ? '+' : '-'}$${Math.abs(transaction.amount || 0).toLocaleString()}
              </span>
              <button onclick="deleteTransaction('${transaction._id || transaction.id}')" style="background: #ef4444; color: white; padding: 6px 12px; border-radius: 6px; border: none; cursor: pointer; font-size: 12px; font-weight: 600;">Delete</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderUsersList(users) {
  if (users.length === 0) {
    return `<p style="text-align: center; color: #64748b; padding: 40px;">No users registered yet.</p>`;
  }
  
  return `
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f8fafc; border-bottom: 2px solid #3b82f6;">
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Name</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Email</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Registered</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Goals</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Transactions</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(user => {
            const userGoalCount = userGoals.filter(g => g.userId === (user._id || user.id)).length;
            const userTransactionCount = userTransactions.filter(t => t.userId === (user._id || user.id)).length;
            return `
              <tr class="table-row" style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 16px; font-weight: 600; color: #1e293b;">${user.name}</td>
                <td style="padding: 16px; color: #475569;">${user.email}</td>
                <td style="padding: 16px; color: #64748b;">${new Date(user.createdAt).toLocaleDateString()}</td>
                <td style="padding: 16px; color: #64748b;">${userGoalCount}</td>
                <td style="padding: 16px; color: #64748b;">${userTransactionCount}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderAllGoalsList(goals) {
  if (goals.length === 0) {
    return `<p style="text-align: center; color: #64748b; padding: 40px;">No goals created yet.</p>`;
  }
  
  return `
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f8fafc; border-bottom: 2px solid #3b82f6;">
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">User</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Goal</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Category</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Target</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Current</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Deadline</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Progress</th>
          </tr>
        </thead>
        <tbody>
          ${goals.map(goal => {
            const progress = Math.min(((goal.currentAmount || 0) / (goal.targetAmount || 1)) * 100, 100);
            const user = registeredUsers.find(u => u._id || u.id === goal.userId);
            const userEmail = user ? user.email : 'N/A';
            return `
              <tr class="table-row" style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 16px; color: #475569;">${userEmail}</td>
                <td style="padding: 16px; font-weight: 600; color: #1e293b;">${goal.goalTitle}</td>
                <td style="padding: 16px; color: #64748b;">${goal.category}</td>
                <td style="padding: 16px; color: #64748b;">$${(goal.targetAmount || 0).toLocaleString()}</td>
                <td style="padding: 16px; color: #64748b;">$${(goal.currentAmount || 0).toLocaleString()}</td>
                <td style="padding: 16px; color: #64748b;">${new Date(goal.deadline).toLocaleDateString()}</td>
                <td style="padding: 16px; color: #10b981; font-weight: 700;">${progress.toFixed(1)}%</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderAllTransactionsList(transactions) {
  if (transactions.length === 0) {
    return `<p style="text-align: center; color: #64748b; padding: 40px;">No transactions recorded yet.</p>`;
  }
  
  return `
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f8fafc; border-bottom: 2px solid #3b82f6;">
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">User</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Transaction</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Category</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Amount</th>
            <th style="text-align: left; padding: 16px; font-weight: 700; color: #1e293b;">Date</th>
          </tr>
        </thead>
        <tbody>
          ${transactions.map(transaction => {
            const user = registeredUsers.find(u => u.id === transaction.userId);
            const userEmail = user ? user.email : 'N/A';
            const isIncome = transaction.category === 'Income';
            return `
              <tr class="table-row" style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 16px; color: #475569;">${userEmail}</td>
                <td style="padding: 16px; font-weight: 600; color: #1e293b;">${transaction.transactionTitle}</td>
                <td style="padding: 16px; color: #64748b;">${transaction.category}</td>
                <td style="padding: 16px; font-weight: 700; color: ${isIncome ? '#10b981' : '#ef4444'};">
                  ${isIncome ? '+' : '-'}$${Math.abs(transaction.amount || 0).toLocaleString()}
                </td>
                <td style="padding: 16px; color: #64748b;">${new Date(transaction.date).toLocaleDateString()}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ========================================
// GOAL MODALS
// ========================================
function showAddGoalModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.cssText = 'position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1000;';
  modal.innerHTML = `
    <div class="card-shadow" style="background: white; border-radius: 16px; padding: 40px; max-width: 500px; width: 90%; margin: 0 20px;">
      <h3 style="font-size: 24px; font-weight: 800; margin-bottom: 24px; color: #1e293b;">Add New Goal</h3>
      <form onsubmit="handleAddGoal(event)">
        <div style="margin-bottom: 16px;">
          <label for="goalTitle" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Goal Title</label>
          <input type="text" id="goalTitle" required class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;" placeholder="Emergency Fund">
        </div>
        <div style="margin-bottom: 16px;">
          <label for="goalCategory" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Category</label>
          <select id="goalCategory" required class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;">
            <option value="Savings">Savings</option>
            <option value="Investment">Investment</option>
            <option value="Retirement">Retirement</option>
            <option value="Education">Education</option>
            <option value="Property">Property</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div style="margin-bottom: 16px;">
          <label for="targetAmount" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Target Amount ($)</label>
          <input type="number" id="targetAmount" required min="1" class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;" placeholder="10000">
        </div>
        <div style="margin-bottom: 16px;">
          <label for="currentAmount" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Current Amount ($)</label>
          <input type="number" id="currentAmount" required min="0" class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;" placeholder="0" value="0">
        </div>
        <div style="margin-bottom: 16px;">
          <label for="goalDeadline" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Deadline</label>
          <input type="date" id="goalDeadline" required class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;">
        </div>
        <div style="display: flex; gap: 10px;">
          <button type="submit" class="btn-primary" style="flex: 1; color: white; padding: 12px; border-radius: 8px; font-weight: 600;">Add Goal</button>
          <button type="button" onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="flex: 1; padding: 12px; border-radius: 8px;">Cancel</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('goalDeadline').setAttribute('min', today);
}

// 🔥 1. ADD GOAL (Real API)
async function handleAddGoal(event) {
  event.preventDefault();
  
  const goalData = {
    userId: currentUser.id,
    goalTitle: document.getElementById('goalTitle').value,
    category: document.getElementById('goalCategory').value,
    targetAmount: parseFloat(document.getElementById('targetAmount').value),
    currentAmount: parseFloat(document.getElementById('currentAmount').value),
    deadline: document.getElementById('goalDeadline').value,
    status: 'Active'
  };
  
  try {
    await apiCall('/goals', {
      method: 'POST',
      body: JSON.stringify(goalData)
    });
    
    showToast('Goal added successfully!', 'success');
    document.querySelector('.modal-overlay').remove();
    await loadUserData(currentUser.id);  // Refresh from DB
    renderCurrentPage();
    
  } catch (error) {
    showToast('Failed to add goal', 'error');
  }
}

// 🔥 2. UPDATE GOAL PROGRESS (Real API)
async function updateGoalProgress(goalId) {
  const goal = userGoals.find(g => g._id === goalId || g.id === goalId);
  if (!goal) return;
  
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.cssText = 'position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1000;';
  modal.innerHTML = `
    <div class="card-shadow" style="background: white; border-radius: 16px; padding: 40px; max-width: 400px; width: 90%; margin: 0 20px;">
      <h3 style="font-size: 22px; font-weight: 800; margin-bottom: 12px; color: #1e293b;">Update Progress</h3>
      <p style="color: #64748b; margin-bottom: 24px;">${goal.goalTitle}</p>
      <form onsubmit="handleUpdateGoal(event, '${goalId}')">
        <div style="margin-bottom: 16px;">
          <label for="updateAmount" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Current Amount ($)</label>
          <input type="number" id="updateAmount" required min="0" class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;" value="${goal.currentAmount}" max="${goal.targetAmount}">
        </div>
        <div style="display: flex; gap: 10px;">
          <button type="submit" class="btn-primary" style="flex: 1; color: white; padding: 12px; border-radius: 8px; font-weight: 600;">Update</button>
          <button type="button" onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="flex: 1; padding: 12px; border-radius: 8px;">Cancel</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
}

async function handleUpdateGoal(event, goalId) {
  event.preventDefault();
  
  const newAmount = parseFloat(document.getElementById('updateAmount').value);
  
  try {
    await apiCall(`/goals/${goalId}`, {
      method: 'PUT',
      body: JSON.stringify({ currentAmount: newAmount })
    });
    
    showToast('Goal progress updated!', 'success');
    document.querySelector('.modal-overlay').remove();
    await loadUserData(currentUser.id);  // Refresh from DB
    renderCurrentPage();
    
  } catch (error) {
    showToast('Failed to update goal', 'error');
  }
}

// 🔥 3. DELETE GOAL (Real API)
async function deleteGoal(goalId) {
  const goal = userGoals.find(g => g._id === goalId || g.id === goalId);
  if (!goal) return;
  
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.cssText = 'position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1000;';
  modal.innerHTML = `
    <div class="card-shadow" style="background: white; border-radius: 16px; padding: 40px; max-width: 400px; width: 90%; margin: 0 20px; text-align: center;">
      <h3 style="font-size: 22px; font-weight: 800; margin-bottom: 12px; color: #1e293b;">Delete Goal?</h3>
      <p style="color: #64748b; margin-bottom: 24px;">Delete "${goal.goalTitle}"? This cannot be undone.</p>
      <div style="display: flex; gap: 10px;">
        <button onclick="confirmDeleteGoal('${goalId}')" style="flex: 1; background: #ef4444; color: white; padding: 12px; border-radius: 8px; font-weight: 600; border: none; cursor: pointer;">Delete</button>
        <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="flex: 1; padding: 12px; border-radius: 8px;">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function confirmDeleteGoal(goalId) {
  try {
    await apiCall(`/goals/${goalId}`, { method: 'DELETE' });
    showToast('Goal deleted successfully!', 'success');
    document.querySelector('.modal-overlay').remove();
    await loadUserData(currentUser.id);  // Refresh from DB
    renderCurrentPage();
  } catch (error) {
    showToast('Failed to delete goal', 'error');
  }
}


// 🔥 1. SHOW TRANSACTION MODAL (Keep same - just API ready)
function showAddTransactionModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.cssText = 'position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1000;';
  modal.innerHTML = `
    <div class="card-shadow" style="background: white; border-radius: 16px; padding: 40px; max-width: 500px; width: 90%; margin: 0 20px;">
      <h3 style="font-size: 24px; font-weight: 800; margin-bottom: 24px; color: #1e293b;">Add New Transaction</h3>
      <form onsubmit="handleAddTransaction(event)">
        <div style="margin-bottom: 16px;">
          <label for="transactionTitle" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Transaction Title</label>
          <input type="text" id="transactionTitle" required class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;" placeholder="Grocery Shopping">
        </div>
        <div style="margin-bottom: 16px;">
          <label for="transactionCategory" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Category</label>
          <select id="transactionCategory" required class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;">
            <option value="Income">Income</option>
            <option value="Food">Food & Dining</option>
            <option value="Transport">Transport</option>
            <option value="Shopping">Shopping</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Bills">Bills & Utilities</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div style="margin-bottom: 16px;">
          <label for="transactionAmount" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Amount ($)</label>
          <input type="number" id="transactionAmount" required min="0.01" step="0.01" class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;" placeholder="50.00">
        </div>
        <div style="margin-bottom: 16px;">
          <label for="transactionDate" style="display: block; margin-bottom: 6px; font-weight: 600; color: #1e293b; font-size: 14px;">Date</label>
          <input type="date" id="transactionDate" required class="input-field" style="width: 100%; padding: 10px; border-radius: 6px;">
        </div>
        <div style="display: flex; gap: 10px;">
          <button type="submit" class="btn-primary" style="flex: 1; color: white; padding: 12px; border-radius: 8px; font-weight: 600;">Add Transaction</button>
          <button type="button" onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="flex: 1; padding: 12px; border-radius: 8px;">Cancel</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('transactionDate').value = today;
}

// 🔥 2. ADD TRANSACTION (Real API)
async function handleAddTransaction(event) {
  event.preventDefault();
  
  const transactionData = {
    userId: currentUser.id,
    transactionTitle: document.getElementById('transactionTitle').value,
    category: document.getElementById('transactionCategory').value,
    amount: parseFloat(document.getElementById('transactionAmount').value),
    date: document.getElementById('transactionDate').value
  };
  
  try {
    await apiCall('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData)
    });
    
    showToast('Transaction added successfully!', 'success');
    document.querySelector('.modal-overlay').remove();
    await loadUserData(currentUser.id);  // Refresh from DB
    renderCurrentPage();
    
  } catch (error) {
    showToast('Failed to add transaction', 'error');
  }
}

// 🔥 3. DELETE TRANSACTION (Real API)
async function deleteTransaction(transactionId) {
  const transaction = userTransactions.find(t => t._id === transactionId || t.id === transactionId);
  if (!transaction) return;
  
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.cssText = 'position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1000;';
  modal.innerHTML = `
    <div class="card-shadow" style="background: white; border-radius: 16px; padding: 40px; max-width: 400px; width: 90%; margin: 0 20px; text-align: center;">
      <h3 style="font-size: 22px; font-weight: 800; margin-bottom: 12px; color: #1e293b;">Delete Transaction?</h3>
      <p style="color: #64748b; margin-bottom: 24px;">Delete "${transaction.transactionTitle}"? This cannot be undone.</p>
      <div style="display: flex; gap: 10px;">
        <button onclick="confirmDeleteTransaction('${transactionId}')" style="flex: 1; background: #ef4444; color: white; padding: 12px; border-radius: 8px; font-weight: 600; border: none; cursor: pointer;">Delete</button>
        <button onclick="this.closest('.modal-overlay').remove()" class="btn-secondary" style="flex: 1; padding: 12px; border-radius: 8px;">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function confirmDeleteTransaction(transactionId) {
  try {
    await apiCall(`/transactions/${transactionId}`, { method: 'DELETE' });
    showToast('Transaction deleted successfully!', 'success');
    document.querySelector('.modal-overlay').remove();
    await loadUserData(currentUser.id);  // Refresh from DB
    renderCurrentPage();
  } catch (error) {
    showToast('Failed to delete transaction', 'error');
  }
}

// ========================================
// UTILITIES
// ========================================
function logout() {
  currentUser = null;
  showToast('Logged out successfully!', 'success');
  navigateTo('home');
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  const color = type === 'success' ? '#10b981' : '#ef4444';
  toast.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="color: ${color};">${type === 'success' ? ICONS.check : ICONS.x}</div>
      <div>
        <p style="font-weight: 700; font-size: 14px; color: #1e293b; margin-bottom: 2px;">${type === 'success' ? 'Success' : 'Error'}</p>
        <p style="font-size: 13px; color: #475569;">${message}</p>
      </div>
    </div>
  `;
  toast.style.borderLeftColor = color;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ========================================
// INIT - Call handleRouteChange on load
// ========================================
document.addEventListener('DOMContentLoaded', handleRouteChange);