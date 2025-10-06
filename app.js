// Character sets
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUM   = "0123456789";
const SYM   = "!@#$%^&*()_+[]{}<>?,.-";

// Elements
const lengthEl = document.getElementById("length");
const upperEl  = document.getElementById("uppercase");
const lowerEl  = document.getElementById("lowercase");
const numEl    = document.getElementById("numbers");
const symEl    = document.getElementById("symbols");
const pwdEl    = document.getElementById("password");
const genBtn   = document.getElementById("generateBtn");
const copyBtn  = document.getElementById("copyBtn");
const errEl    = document.getElementById("error");
const strengthEl = document.getElementById("strength");

// Secure random integer using crypto
function randInt(max) {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] % max;
}

// Shuffle array
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Build password
function buildPassword(len, useUpper, useLower, useNum, useSym) {
  errEl.style.display = "none";
  const pools = [];
  if (useUpper) pools.push(UPPER);
  if (useLower) pools.push(LOWER);
  if (useNum)   pools.push(NUM);
  if (useSym)   pools.push(SYM);

  if (pools.length === 0) {
    throw new Error("Select at least one character type.");
  }
  if (len < pools.length) {
    throw new Error(`Length must be at least ${pools.length}.`);
  }

  const result = [];
  // Guarantee one char from each pool
  for (const pool of pools) {
    result.push(pool[randInt(pool.length)]);
  }
  // Fill rest
  const combined = pools.join("");
  for (let i = result.length; i < len; i++) {
    result.push(combined[randInt(combined.length)]);
  }
  return shuffle(result).join("");
}

// Strength label
function strengthLabel(password) {
  let score = 0;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 12) score++;
  if (password.length >= 20) score++;
  if (score <= 1) return "Very weak";
  if (score === 2) return "Weak";
  if (score === 3) return "Moderate";
  if (score === 4) return "Strong";
  return "Very strong";
}

// Generate & show
function generateAndShow() {
  const len = Math.max(4, Math.min(32, parseInt(lengthEl.value) || 12));
  lengthEl.value = len;
  const useUpper = upperEl.checked;
  const useLower = lowerEl.checked;
  const useNum   = numEl.checked;
  const useSym   = symEl.checked;

  try {
    const pwd = buildPassword(len, useUpper, useLower, useNum, useSym);
    pwdEl.textContent = pwd;
    strengthEl.textContent = strengthLabel(pwd);
    errEl.style.display = "none";
  } catch (err) {
    errEl.style.display = "block";
    errEl.textContent = err.message;
    pwdEl.textContent = "—";
    strengthEl.textContent = "—";
  }
}

// Copy password
async function copyPassword() {
  const pwd = pwdEl.textContent || "";
  if (!pwd || pwd === "—" || pwd.startsWith("Click")) return;
  try {
    await navigator.clipboard.writeText(pwd);
    copyBtn.textContent = "Copied!";
    setTimeout(() => copyBtn.textContent = "Copy", 1200);
  } catch {
    copyBtn.textContent = "Failed";
    setTimeout(() => copyBtn.textContent = "Copy", 1200);
  }
}

// Events
[lengthEl, upperEl, lowerEl, numEl, symEl].forEach(el => {
  el.addEventListener("input", generateAndShow);
  el.addEventListener("change", generateAndShow);
});
genBtn.addEventListener("click", generateAndShow);
copyBtn.addEventListener("click", copyPassword);

// Initial
generateAndShow();
