// ======================================================
// UTILITY: Random ID generators
// ======================================================

/**
 * Generate a PhonePe-style Transaction ID: "T" + 20 digits
 * Pattern from images: T260828191240148646535 (T + timestamp-like + random digits)
 */
function generateTransactionId() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);       // 2 digits
  const mm = String(now.getMonth() + 1).padStart(2, '0'); // 2 digits
  const dd = String(now.getDate()).padStart(2, '0');    // 2 digits
  const hh = String(now.getHours()).padStart(2, '0');   // 2 digits
  const min = String(now.getMinutes()).padStart(2, '0'); // 2 digits
  const sec = String(now.getSeconds()).padStart(2, '0'); // 2 digits
  // Total so far: yy+mm+dd+hh+min+sec = 12 digits, need 20 → 8 more random
  const suffix = String(Math.floor(Math.random() * 90000000 + 10000000)); // 8 digits
  return `T${yy}${mm}${dd}${hh}${min}${sec}${suffix}`;
}

/**
 * Generate a 12-digit UTR (Unique Transaction Reference) number.
 * UTR numbers are typically 12 digits.
 */
function generateUTR() {
  // 12-digit random number
  const min = 100000000000;
  const max = 999999999999;
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

// ======================================================
// GLOBAL STATE
// ======================================================
let currentTxnId = '';
let currentUtr = '';

// Initialize IDs on page load
window.addEventListener('DOMContentLoaded', () => {
  regenerateIds();
  // Pre-fill date/time with current values
  const now = new Date();
  document.getElementById('txnDate').value = now.toISOString().split('T')[0];
  // Format time as HH:MM
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('txnTime').value = `${hh}:${mm}`;
  // Default footer logos
  document.getElementById('footerLogos').innerHTML = `
    <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
    <img src="Yes_bank_logo.png" class="footer-bank-img" alt="YES BANK" />
  `;
});


/**
 * Regenerate both Transaction ID and UTR, display in preview
 */
function regenerateIds() {
  currentTxnId = generateTransactionId();
  currentUtr = generateUTR();
  document.getElementById('previewTxnId').textContent = currentTxnId;
  document.getElementById('previewUtr').textContent = currentUtr;
}

// ======================================================
// DATE / TIME FORMATTING
// ======================================================

/**
 * Format a date string (YYYY-MM-DD) and time string (HH:MM) into:
 * "07:12 pm on 28 Aug 2026"
 */
function formatDateTime(dateStr, timeStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun',
                      'Jul','Aug','Sep','Oct','Nov','Dec'];

  const ampm = hours >= 12 ? 'pm' : 'am';
  const displayHour = hours % 12 || 12;
  const displayMin = String(minutes).padStart(2, '0');

  return `${String(displayHour).padStart(2, '0')}:${displayMin} ${ampm} on ${day} ${monthNames[month - 1]} ${year}`;
}

// ======================================================
// AVATAR HELPERS
// ======================================================

/**
 * Extract initials from a name (up to 2 chars).
 */
function getInitials(name) {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/**
 * Return a deterministic pastel/vibrant color based on the name.
 */
function getAvatarColor(name) {
  const colors = [
    '#1a9bd8', // blue
    '#5f259f', // purple
    '#e8433a', // red
    '#2ecc71', // green
    '#f39c12', // orange
    '#9b59b6', // violet
    '#1abc9c', // teal
    '#e74c3c', // crimson
    '#3498db', // sky
    '#2c3e50', // dark blue
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

// ======================================================
// FORMAT CURRENCY
// ======================================================
function formatCurrency(value) {
  const num = parseFloat(value);
  // If it's a whole number, show no decimals; else show as-is
  if (Number.isInteger(num)) {
    return '₹' + num.toLocaleString('en-IN');
  }
  // Format with Indian locale
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// ======================================================
// GENERATE RECEIPT (Page 1 → Page 2)
// ======================================================
function generateReceipt(event) {
  event.preventDefault();

  // Collect inputs
  const dateStr = document.getElementById('txnDate').value;
  const timeStr = document.getElementById('txnTime').value;
  const paidToName = document.getElementById('paidToName').value.trim().toUpperCase();
  const upiId = document.getElementById('upiId').value.trim();
  const amount = document.getElementById('amount').value;
  const lastFour = document.getElementById('lastFourDigits').value.trim();

  // Validate last 4 digits
  if (!/^\d{4}$/.test(lastFour)) {
    alert('Please enter exactly 4 digits for the account number.');
    return;
  }

  // ---- Populate Page 2 ----

  // DateTime header
  document.getElementById('receiptDateTime').textContent = formatDateTime(dateStr, timeStr);

  // Avatar
  const initials = getInitials(paidToName);
  const avatarColor = getAvatarColor(paidToName);
  const avatarCircle = document.getElementById('avatarCircle');
  avatarCircle.style.background = avatarColor;
  document.getElementById('avatarInitials').textContent = initials;

  // Paid To name & UPI
  document.getElementById('receiptPaidToName').textContent = paidToName;
  document.getElementById('receiptUpiId').textContent = upiId;

  // Amount (both places)
  const formattedAmount = formatCurrency(amount);
  document.getElementById('receiptAmount').textContent = formattedAmount;
  document.getElementById('receiptDebitAmount').textContent = formattedAmount;

  // Transaction ID
  document.getElementById('receiptTxnId').textContent = currentTxnId;

  // Account number (masked)
  const masked = 'XXXXXXXXXXX' + lastFour;
  document.getElementById('receiptAccount').textContent = masked;

  // UTR
  document.getElementById('receiptUtr').textContent = 'UTR: ' + currentUtr;

  // Bank logo and footer logos: choose based on UPI domain hint
  const bankLogoImg = document.getElementById('bankLogoImg');
  const footerLogos = document.getElementById('footerLogos');
  const upiLower = upiId.toLowerCase();

  // Detect which bank
  let bankName = 'YES BANK';
  let bankLogoSrc = 'BOI_Logo.jpg'; // Default debited-from icon = BOI star logo
  let footerHtml = '';

  if (upiLower.includes('ybl') || upiLower.includes('yes')) {
    bankName = 'YES BANK';
    bankLogoSrc = 'BOI_Logo.jpg'; // Keep BOI as the debit bank icon (matches assets)
    // Footer: UPI logo + Yes Bank logo
    footerHtml = `
      <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
      <img src="Yes_bank_logo.png" class="footer-bank-img" alt="YES BANK" />
    `;
  } else if (upiLower.includes('kotak') || upiLower.includes('kmbl')) {
    bankName = 'KOTAK BANK';
    bankLogoSrc = 'BOI_Logo.jpg';
    // Footer: UPI logo + Axis Bank text (Kotak uses Axis Bank as payment partner per asset)
    footerHtml = `
      <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
      <span class="bank-name-text" style="color:#b5007e; margin-left:4px; font-size:14px;">&#x2B50; AXIS BANK</span>
    `;
  } else if (upiLower.includes('axis') || upiLower.includes('axisbank')) {
    bankName = 'AXIS BANK';
    bankLogoSrc = 'BOI_Logo.jpg';
    // Footer: UPI logo + Axis Bank text (matching asset screenshot 3)
    footerHtml = `
      <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
      <span class="bank-name-text" style="color:#b5007e; margin-left:4px; font-size:14px;">&#x2B50; AXIS BANK</span>
    `;
  } else if (upiLower.includes('hdfc') || upiLower.includes('hdfcbank')) {
    bankName = 'HDFC BANK';
    bankLogoSrc = 'BOI_Logo.jpg';
    // Footer: Yes Bank logo only (matching asset screenshot 1 — HDFC payee but powered by Yes Bank, no UPI logo)
    footerHtml = `
      <img src="Yes_bank_logo.png" class="footer-bank-img" alt="YES BANK" />
    `;
  } else if (upiLower.includes('sbi') || upiLower.includes('oksbi')) {
    bankName = 'SBI';
    bankLogoSrc = 'BOI_Logo.jpg';
    footerHtml = `
      <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
      <span class="bank-name-text" style="color:#1a5f9c; margin-left:4px;">SBI</span>
    `;
  } else if (upiLower.includes('icici') || upiLower.includes('ibl')) {
    bankName = 'ICICI BANK';
    bankLogoSrc = 'BOI_Logo.jpg';
    footerHtml = `
      <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
      <span class="bank-name-text" style="color:#f57f20; margin-left:4px;">ICICI BANK</span>
    `;
  } else {
    // Default: UPI + YES BANK
    bankLogoSrc = 'BOI_Logo.jpg';
    footerHtml = `
      <img src="UPI_logo.png" class="footer-upi-img" alt="UPI" />
      <img src="Yes_bank_logo.png" class="footer-bank-img" alt="YES BANK" />
    `;
  }

  // Apply bank debit icon
  bankLogoImg.src = bankLogoSrc;

  // Apply footer logos
  footerLogos.innerHTML = footerHtml;

  // Transition to Page 2
  switchPage('page1', 'page2');
}

// ======================================================
// PAGE NAVIGATION
// ======================================================
function switchPage(fromId, toId) {
  const fromEl = document.getElementById(fromId);
  const toEl = document.getElementById(toId);
  fromEl.classList.remove('active');
  // Small delay for animation smoothness
  setTimeout(() => {
    toEl.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 50);
}

function goBack() {
  // Regenerate IDs so every new receipt is fresh
  regenerateIds();
  switchPage('page2', 'page1');
}

// ======================================================
// PRINT / SAVE
// ======================================================
function printReceipt() {
  window.print();
}
