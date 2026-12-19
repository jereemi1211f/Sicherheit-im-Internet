(() => {
  'use strict';

  const api = window.SecurityCrypto;
  const byId = (id) => document.getElementById(id);

  const lengthInput = byId('password-length');
  const passwordOutput = byId('password-output');
  const passwordStatus = byId('password-status');
  const uppercaseInput = byId('include-uppercase');
  const lowercaseInput = byId('include-lowercase');
  const digitsInput = byId('include-digits');
  const specialInput = byId('include-special');

  function selectedPasswordOptions() {
    return {
      uppercase: uppercaseInput.checked,
      lowercase: lowercaseInput.checked,
      digits: digitsInput.checked,
      special: specialInput.checked
    };
  }

  function generatePassword() {
    try {
      const password = api.generatePassword(Number(lengthInput.value), selectedPasswordOptions());
      passwordOutput.value = password;
      passwordStatus.classList.remove('error');
      passwordStatus.textContent = 'Neues Passwort mit sicherem Zufall erzeugt.';
    } catch (error) {
      passwordStatus.classList.add('error');
      passwordStatus.textContent = error.message;
    }
  }

  async function copyText(text, statusElement) {
    try {
      await navigator.clipboard.writeText(text);
      statusElement.classList.remove('error');
      statusElement.textContent = 'In die Zwischenablage kopiert.';
    } catch (error) {
      statusElement.classList.add('error');
      statusElement.textContent = 'Kopieren ist nicht erlaubt. Bitte markieren und kopieren.';
    }
  }

  byId('generate-password')?.addEventListener('click', generatePassword);
  byId('copy-password')?.addEventListener('click', () => {
    if (passwordOutput.value) {
      copyText(passwordOutput.value, passwordStatus);
    }
  });

  const secretInput = byId('totp-secret');
  const issuerInput = byId('totp-issuer');
  const accountInput = byId('totp-account');
  const codeOutput = byId('totp-code');
  const countdownOutput = byId('totp-countdown');
  const otpauthOutput = byId('totp-otpauth');
  const totpStatus = byId('totp-status');

  function updateTotp() {
    const secret = secretInput.value.trim();
    if (!secret) {
      codeOutput.textContent = '------';
      countdownOutput.textContent = 'Schlüssel fehlt';
      return;
    }
    try {
      codeOutput.textContent = api.totp(secret);
      countdownOutput.textContent = `Nächster Code in ${api.totpRemaining()} s`;
      otpauthOutput.value = api.makeOtpAuthUrl({
        secret,
        issuer: issuerInput.value.trim() || 'Sicherheit Demo',
        account: accountInput.value.trim() || 'demo'
      });
      totpStatus.classList.remove('error');
      totpStatus.textContent = 'TOTP wird lokal berechnet.';
    } catch (error) {
      codeOutput.textContent = '------';
      countdownOutput.textContent = 'Ungültiger Schlüssel';
      totpStatus.classList.add('error');
      totpStatus.textContent = error.message;
    }
  }

  byId('generate-secret')?.addEventListener('click', () => {
    secretInput.value = api.randomBase32(32);
    updateTotp();
  });
  byId('copy-secret')?.addEventListener('click', () => copyText(secretInput.value, totpStatus));
  byId('copy-otpauth')?.addEventListener('click', () => copyText(otpauthOutput.value, totpStatus));
  secretInput.addEventListener('input', updateTotp);
  issuerInput.addEventListener('input', updateTotp);
  accountInput.addEventListener('input', updateTotp);

  if (!secretInput.value) {
    secretInput.value = api.randomBase32(32);
  }
  generatePassword();
  updateTotp();
  window.setInterval(updateTotp, 1000);
})();
