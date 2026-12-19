(() => {
  'use strict';

  const api = window.SecurityCrypto;
  const STORAGE_KEY = 'sicherheit-im-internet-demo-accounts-v1';
  const byId = (id) => document.getElementById(id);
  let accounts = loadAccounts();
  let pendingAccount = null;
  let setupSecret = null;

  function loadAccounts() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveAccounts() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    } catch (error) {
      setStatus('register-status', 'Lokaler Speicher ist nicht verfügbar.', true);
      throw error;
    }
  }

  function setStatus(id, message, isError = false) {
    const element = byId(id);
    if (!element) return;
    element.textContent = message;
    element.classList.toggle('error', isError);
  }

  function showPanel(id, visible) {
    byId(id)?.classList.toggle('hidden', !visible);
  }

  function showSetup(username, secret) {
    pendingAccount = username;
    setupSecret = secret;
    byId('setup-username').textContent = username;
    byId('setup-secret').textContent = secret;
    byId('setup-otpauth').value = api.makeOtpAuthUrl({
      secret,
      issuer: 'Sicherheit Demo',
      account: username
    });
    byId('setup-code').value = '';
    showPanel('setup-panel', true);
    showPanel('otp-panel', false);
    setStatus('setup-status', 'Code aus deiner Authenticator-App oder dieser Demo eingeben.');
  }

  byId('register-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = byId('register-username').value.trim();
    const password = byId('register-password').value;
    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
      setStatus('register-status', 'Benutzername: 3–32 Zeichen, Buchstaben, Ziffern, Punkt, Unterstrich oder Minus.', true);
      return;
    }
    if (password.length < 12) {
      setStatus('register-status', 'Das Test-Passwort muss mindestens 12 Zeichen haben.', true);
      return;
    }
    if (accounts[username]) {
      setStatus('register-status', 'Dieser Demo-Benutzername ist bereits vergeben.', true);
      return;
    }
    const passwordData = api.hashPassword(password);
    accounts[username] = {
      saltHex: passwordData.saltHex,
      passwordHash: passwordData.passwordHash,
      totpSecret: null,
      totpEnabled: false
    };
    saveAccounts();
    byId('register-form').reset();
    setStatus('register-status', 'Account lokal angelegt. Jetzt 2FA einrichten.');
    showSetup(username, api.randomBase32(32));
  });

  byId('login-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = byId('login-username').value.trim();
    const password = byId('login-password').value;
    const account = accounts[username];
    if (!account || !api.verifyPassword(password, account)) {
      setStatus('login-status', 'Benutzername oder Passwort ist falsch.', true);
      return;
    }
    setStatus('login-status', 'Passwort bestätigt.');
    if (account.totpEnabled) {
      pendingAccount = username;
      byId('otp-username').textContent = username;
      byId('otp-code').value = '';
      showPanel('otp-panel', true);
      showPanel('setup-panel', false);
      setStatus('otp-status', 'Bitte den aktuellen 2FA-Code eingeben.');
    } else {
      showSetup(username, account.totpSecret || api.randomBase32(32));
    }
  });

  byId('setup-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!pendingAccount || !setupSecret) {
      setStatus('setup-status', 'Bitte zuerst ein Konto anlegen oder sich mit dem Passwort anmelden.', true);
      return;
    }
    const code = byId('setup-code').value.trim();
    if (!api.verifyTotp(setupSecret, code)) {
      setStatus('setup-status', 'Der Code ist nicht gültig. Prüfe Schlüssel und Zeit.', true);
      return;
    }
    accounts[pendingAccount].totpSecret = setupSecret;
    accounts[pendingAccount].totpEnabled = true;
    saveAccounts();
    showPanel('setup-panel', false);
    setStatus('login-success', `2FA für ${pendingAccount} aktiviert. Der nächste Login fragt nach Passwort und Code.`);
    pendingAccount = null;
    setupSecret = null;
  });

  byId('skip-setup')?.addEventListener('click', () => {
    showPanel('setup-panel', false);
    setStatus('login-success', '2FA-Einrichtung übersprungen. Du kannst sie beim nächsten Login nachholen.');
    pendingAccount = null;
    setupSecret = null;
  });

  byId('otp-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const account = accounts[pendingAccount];
    if (!account || !api.verifyTotp(account.totpSecret, byId('otp-code').value.trim())) {
      setStatus('otp-status', 'Der 2FA-Code ist nicht gültig.', true);
      return;
    }
    showPanel('otp-panel', false);
    setStatus('login-success', `Login für ${pendingAccount} erfolgreich (lokale Demo).`);
    pendingAccount = null;
  });

  byId('reset-demo')?.addEventListener('click', () => {
    if (window.confirm('Alle lokal gespeicherten Demo-Accounts löschen?')) {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    }
  });
})();
