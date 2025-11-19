

(function () {
  const USERS_KEY = 'users';                 
  const LOGGED_KEY = 'isLoggedIn';
  const CURRENT_KEY = 'currentUser';
  const REDIRECT_KEY = 'ff_redirect_after_login';
  const JUST_SIGNED_EMAIL = 'ff_justSignedEmail';
  const JUST_SIGNED_NAME  = 'ff_justSignedName';

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    } catch (e) {
      console.error('Error reading users from localStorage', e);
      return [];
    }
  }
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  function findUserByEmail(emailLower) {
    return getUsers().find(u => u.email === emailLower);
  }
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  document.addEventListener('DOMContentLoaded', function () {
    const path = window.location.pathname.split('/').pop().toLowerCase();
    const restrictedPages = ['currency_conversion.html', 'saving.html', 'savings.html'];

    if (restrictedPages.includes(path) && localStorage.getItem(LOGGED_KEY) !== 'true') {
      localStorage.setItem(REDIRECT_KEY, path); // remember
      alert('Please log in to access this page.');
      window.location.href = './login.html';
      return;
    }
    const justSignedEmail = localStorage.getItem(JUST_SIGNED_EMAIL);
    const justSignedName = localStorage.getItem(JUST_SIGNED_NAME);
    if (justSignedEmail && (document.getElementById('email') || document.getElementById('loginEmail'))) {
      const emailInput = document.getElementById('email') || document.getElementById('loginEmail');
      const usernameInput = document.getElementById('username') || document.getElementById('loginUsername');
      if (emailInput) emailInput.value = justSignedEmail;
      if (usernameInput && justSignedName) usernameInput.value = justSignedName;
      // remove the flags so this only pre-fills once
      localStorage.removeItem(JUST_SIGNED_EMAIL);
      localStorage.removeItem(JUST_SIGNED_NAME);
    }
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const usernameEl = document.getElementById('username');
        const emailEl = document.getElementById('email');
        const passwordEl = document.getElementById('password');

        const username = usernameEl?.value.trim() || '';
        const emailRaw = emailEl?.value.trim() || '';
        const password = passwordEl?.value || '';

        if (!username || !emailRaw || !password) {
          alert('Please fill in all fields.');
          return;
        }
        const email = emailRaw.toLowerCase();
        if (!isValidEmail(email)) {
          alert('Please enter a valid email address.');
          return;
        }
        if (password.length < 6) {
          alert('Password must be at least 6 characters.');
          return;
        }

        const users = getUsers();
        if (users.some(u => u.email === email)) {
          alert('An account with this email already exists. Please login.');
          return;
        }
        users.push({
          username: username,
          email: email,
          password: password,
          createdAt: new Date().toISOString()
        });
        saveUsers(users);
        localStorage.setItem(JUST_SIGNED_EMAIL, email);
        localStorage.setItem(JUST_SIGNED_NAME, username);

        alert('Sign up successful! You will be redirected to login. Please sign in to continue.');
        window.location.href = './login.html';
      });
    }
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        console.log('[Auth] login submit');

        const usernameEl = document.getElementById('username');
        const emailEl = document.getElementById('email');
        const passwordEl = document.getElementById('password');
        const rememberEl = document.getElementById('rememberMe'); 

        const username = usernameEl?.value.trim() || '';
        const emailRaw = emailEl?.value.trim() || '';
        const password = passwordEl?.value || '';

        if (!emailRaw || !password) {
          alert('Please enter email and password.');
          return;
        }
        const email = emailRaw.toLowerCase();
        if (!isValidEmail(email)) {
          alert('Please enter a valid email address.');
          return;
        }

        const user = findUserByEmail(email);
        if (!user) {
          alert('No account found with this email. Please sign up first.');
          return;
        }
        if (user.password !== password) {
          alert('Incorrect password. Please try again.');
          return;
        }
        
        if (username && username.toLowerCase() !== (user.username || '').toLowerCase()) {
          alert('Username does not match registered account. Please check your username.');
          return;
        }

        // Login successful
        localStorage.setItem(LOGGED_KEY, 'true');
        localStorage.setItem(CURRENT_KEY, JSON.stringify(user));
        if (rememberEl && !rememberEl.checked) {
        }

        alert('Login successful! Redirecting...');
        const redirectTarget = localStorage.getItem(REDIRECT_KEY);
        if (redirectTarget) {
          localStorage.removeItem(REDIRECT_KEY);
          
          window.location.href = './' + redirectTarget;
        } else {
          window.location.href = './currency_conversion.html';
        }
      });
    }
    const loginLogout = document.getElementById('loginLogout');
    if (loginLogout) {
      if (localStorage.getItem(LOGGED_KEY) === 'true') {
        const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY) || 'null');
        const name = currentUser?.username || (currentUser?.email || 'User');
        loginLogout.innerHTML = `<span class="nav-link text-white me-2">Hi, ${name}</span>
                                 <a class="nav-link btn btn-outline-danger ms-2 px-3" href="#" onclick="logout()">Logout</a>`;
      } else {
        loginLogout.innerHTML = `<a class="nav-link btn btn-outline-warning ms-2 px-3" href="./login.html">Login</a>`;
      }
    }    try {
      const page = window.location.pathname.split('/').pop().toLowerCase();
      if (restrictedPages.includes(page) && localStorage.getItem(LOGGED_KEY) === 'true') {
        // nothing mandatory to change in markup — optional UI logic could go here
      }
    } catch (e) {  }

    const planForm = document.getElementById('planForm');
    if (planForm) {
      planForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const planType = document.getElementById('planType')?.value;
        const amount = parseFloat(document.getElementById('investmentAmount')?.value);
        const rate = parseFloat(document.getElementById('interestRate')?.value) / 100;
        const years = parseFloat(document.getElementById('duration')?.value);

        if (!planType || isNaN(amount) || isNaN(rate) || isNaN(years)) {
          alert('Please fill in all fields correctly.');
          return;
        }

        let maturityValue = 0;
        if (planType === 'RecurringDeposit') {
          const months = years * 12;
          const monthlyRate = rate / 12;
          maturityValue = amount * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
        } else {
          maturityValue = amount * Math.pow(1 + rate, years);
        }
        const principal = (planType === 'RecurringDeposit') ? amount * years * 12 : amount;
        const interestEarned = maturityValue - principal;
        const resultText = `Maturity Value: Rs. ${maturityValue.toFixed(2)} <br>Interest Earned: Rs. ${interestEarned.toFixed(2)}`;
        const resultEl = document.getElementById('result');
        if (resultEl) resultEl.innerHTML = resultText;
      });
    }

    const navUser = document.getElementById('navUser');
    if (navUser && localStorage.getItem(LOGGED_KEY) === 'true') {
      const cu = JSON.parse(localStorage.getItem(CURRENT_KEY) || 'null');
      navUser.textContent = `Welcome, ${cu?.username || cu?.email || 'User'}`;
    }
  });
  window.convertCurrency = async function convertCurrency() {
    const from = document.getElementById('from')?.value;
    const to = document.getElementById('to')?.value;
    const amount = parseFloat(document.getElementById('amount')?.value);

    if (!from || !to || isNaN(amount)) {
      alert('Please select currencies and enter a valid amount.');
      return;
    }

    const resultEl = document.getElementById('result');
    const rateEl = document.getElementById('exchangeRate');
    const lastEl = document.getElementById('lastUpdated');

    const now = new Date();
    const currentTimeString = now.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    async function fetchRateWithFallback(base, quote) {
      if (base === quote) return 1;
      // Provider 1: exchangerate.host
      try {
        const r1 = await fetch(`https://api.exchangerate.host/latest?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(quote)}`);
        if (r1.ok) {
          const d1 = await r1.json();
          const rate1 = d1?.rates?.[quote];
          if (rate1) return rate1;
        }
      } catch (_) {}
      // Provider 2: frankfurter.app
      try {
        const r2 = await fetch(`https://api.frankfurter.app/latest?amount=1&from=${encodeURIComponent(base)}&to=${encodeURIComponent(quote)}`);
        if (r2.ok) {
          const d2 = await r2.json();
          const rate2 = d2?.rates?.[quote];
          if (rate2) return rate2;
        }
      } catch (_) {}
      // Provider 3: open.er-api.com
      try {
        const r3 = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`);
        if (r3.ok) {
          const d3 = await r3.json();
          const rate3 = d3?.rates?.[quote];
          if (rate3) return rate3;
        }
      } catch (_) {}
      throw new Error('All providers failed');
    }

    try {
      if (rateEl) rateEl.textContent = 'Fetching live rate…';
      const rate = await fetchRateWithFallback(from, to);
      const converted = amount * rate;
      if (resultEl) resultEl.innerHTML = `${amount} ${from} = ${converted.toFixed(2)} ${to}`;
      if (rateEl) rateEl.innerHTML = `1 ${from} = ${Number(rate).toFixed(4)} ${to}`;
      if (lastEl) lastEl.innerHTML = `Last updated at ${currentTimeString}`;
    } catch (err) {
      console.error('Currency conversion failed:', err);
      if (rateEl) rateEl.textContent = 'Live rate unavailable.';
      if (resultEl) resultEl.textContent = 'Could not fetch live rates. Please try again later.';
    }
  };

  window.swapCurrencies = function swapCurrencies() {
    const from = document.getElementById('from');
    const to = document.getElementById('to');
    if (!from || !to) return;
    const tmp = from.value;
    from.value = to.value;
    to.value = tmp;
    window.convertCurrency?.();
  };

  window.quickConvert = function quickConvert(fromCurr, toCurr) {
    const from = document.getElementById('from');
    const to = document.getElementById('to');
    if (!from || !to) return;
    from.value = fromCurr;
    to.value = toCurr;
    window.convertCurrency?.();
  };
  window.logout = function logout() {
    localStorage.removeItem(LOGGED_KEY);
    localStorage.removeItem(CURRENT_KEY);
    // optional: remove redirect key too
    localStorage.removeItem(REDIRECT_KEY);
    alert('You have been logged out.');
    window.location.href = './Home.html';
  };

})();
