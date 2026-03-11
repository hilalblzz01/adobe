const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ================== KONFIGURASI SEDERHANA ==================
// Ubah sesuai kebutuhan Anda

// PROXY CONFIG
const user_proxy = false; // true = pakai proxy, false = tidak pakai proxy

// Daftar proxy (hanya digunakan jika user_proxy = true)
// Format: IP:PORT atau IP:PORT:USERNAME:PASSWORD
const proxy_list = [
  '103.149.162.195:80',                    // Proxy tanpa auth
  '45.77.45.98:8080:user123:pass123',      // Proxy dengan auth
];

// TAB CONFIG
const jumlah_tab = 1; // Jumlah tab yang akan dibuka secara paralel (1-4)

// ================== URL CHECKOUT ==================
const CHECKOUT_URL =
  'https://commerce.adobe.com/store/checkout?items%5B0%5D%5Bid%5D=EE6DFF0928A8D09B4F9C8BA91A7AC5CB&items%5B0%5D%5Bq%5D=10&co=GB&lang=en&cli=mini_plans&rrItems%5B0%5D%5Bid%5D=EE6DFF0928A8D09B4F9C8BA91A7AC5CB&rrItems%5B0%5D%5Bq%5D=10';

// ================== DAFTAR USER AGENT ==================
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36 Edg/118.0.0.0',
];

// ================== DAFTAR GPU ==================
const GPU_LIST = [
  { renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)', vendor: 'Google Inc. (NVIDIA)' },
  { renderer: 'ANGLE (AMD, AMD Radeon RX 6700 XT Direct3D11 vs_5_0 ps_5_0)', vendor: 'Google Inc. (AMD)' },
  { renderer: 'ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps_5_0)', vendor: 'Google Inc. (Intel)' },
  { renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4090 Direct3D11 vs_5_0 ps_5_0)', vendor: 'Google Inc. (NVIDIA)' },
  { renderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti Direct3D11 vs_5_0 ps_5_0)', vendor: 'Google Inc. (NVIDIA)' },
  { renderer: 'ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0)', vendor: 'Google Inc. (AMD)' },
  { renderer: 'Apple M2', vendor: 'Apple Inc.' },
  { renderer: 'Apple M1 Pro', vendor: 'Apple Inc.' },
  { renderer: 'SwiftShader (ANGLE)', vendor: 'Google Inc.' },
];

// ================== DAFTAR CPU ==================
const CPU_LIST = [
  { architecture: 'Intel Core i7-13700K', cores: 16, speed: 3.4 },
  { architecture: 'Intel Core i5-12400F', cores: 6, speed: 2.5 },
  { architecture: 'AMD Ryzen 9 7950X', cores: 16, speed: 4.5 },
  { architecture: 'AMD Ryzen 7 7800X3D', cores: 8, speed: 4.2 },
  { architecture: 'Intel Core i9-13900H', cores: 14, speed: 2.6 },
  { architecture: 'Apple M2 Pro', cores: 10, speed: 3.5 },
  { architecture: 'Apple M1', cores: 8, speed: 3.2 },
];

// ================== DAFTAR TIMEZONE ==================
const TIMEZONES = [
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Madrid',
  'Europe/Rome',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Asia/Singapore',
];

// ================== DAFTAR LOCALE ==================
const LOCALES = [
  'en-GB',
  'en-US',
  'en-CA',
  'en-AU',
  'fr-FR',
  'de-DE',
  'es-ES',
];

// ================== DAFTAR RESOLUSI ==================
const RESOLUTIONS = [
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
  { width: 1536, height: 864 },
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1600, height: 900 },
  { width: 2560, height: 1440 },
  { width: 3440, height: 1440 },
];

// ================== FUNGSI GENERATE UUID ==================
function generateUUID() {
  return crypto.randomUUID();
}

function generateAndroidID() {
  return '8' + crypto.randomBytes(7).toString('hex').toUpperCase();
}

function generateIMEI() {
  const digits = [];
  for (let i = 0; i < 14; i++) {
    digits.push(Math.floor(Math.random() * 10));
  }
  // Hitung checksum Luhn untuk 14 digit pertama
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    let digit = digits[i];
    if (i % 2 === 0) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  const checkDigit = (sum * 9) % 10;
  digits.push(checkDigit);
  return digits.join('');
}

function generateMACAddress() {
  const hex = '0123456789ABCDEF';
  let mac = '';
  for (let i = 0; i < 6; i++) {
    if (i > 0) mac += ':';
    mac += hex[Math.floor(Math.random() * 16)];
    mac += hex[Math.floor(Math.random() * 16)];
  }
  return mac;
}

// ================== FUNGSI RANDOM FINGERPRINT ==================
function getRandomFingerprint(tabIndex) {
  // Gunakan kombinasi tabIndex + random agar setiap tab berbeda
  const seed = tabIndex * 1000 + Date.now() + Math.random() * 100000;
  
  const userAgent = USER_AGENTS[Math.floor((seed + Math.random() * 1000) % USER_AGENTS.length)];
  const timezone = TIMEZONES[Math.floor((seed + Math.random() * 1000) % TIMEZONES.length)];
  const locale = LOCALES[Math.floor((seed + Math.random() * 1000) % LOCALES.length)];
  const resolution = RESOLUTIONS[Math.floor((seed + Math.random() * 1000) % RESOLUTIONS.length)];
  const gpu = GPU_LIST[Math.floor((seed + Math.random() * 1000) % GPU_LIST.length)];
  const cpu = CPU_LIST[Math.floor((seed + Math.random() * 1000) % CPU_LIST.length)];
  
  // Generate UUIDs
  const uuid = generateUUID();
  const androidId = generateAndroidID();
  const imei = generateIMEI();
  const macAddress = generateMACAddress();
  
  return {
    userAgent,
    timezone,
    locale,
    viewport: { 
      width: resolution.width - Math.floor(Math.random() * 50), 
      height: resolution.height - Math.floor(Math.random() * 100) 
    },
    geolocation: {
      latitude: 51.5 + (Math.random() - 0.5) * 0.2,
      longitude: -0.1 + (Math.random() - 0.5) * 0.2
    },
    gpu: {
      renderer: gpu.renderer,
      vendor: gpu.vendor
    },
    cpu: {
      architecture: cpu.architecture,
      cores: cpu.cores,
      speed: cpu.speed
    },
    hardware: {
      deviceMemory: [2, 4, 8, 16, 32][Math.floor(Math.random() * 5)],
      hardwareConcurrency: [4, 6, 8, 12, 16][Math.floor(Math.random() * 5)]
    },
    uuids: {
      browser: uuid,
      androidId: androidId,
      imei: imei,
      macAddress: macAddress,
      sessionId: generateUUID()
    }
  };
}

// ================== FUNGSI GET PROXY ==================
function getProxyConfig(index) {
  if (!user_proxy || proxy_list.length === 0) return undefined;
  
  const proxyIndex = index % proxy_list.length;
  const proxyString = proxy_list[proxyIndex];
  const parts = proxyString.split(':');
  
  if (parts.length === 4) {
    const [ip, port, username, password] = parts;
    return { server: `http://${ip}:${port}`, username, password };
  } else {
    const [ip, port] = parts;
    return { server: `http://${ip}:${port}` };
  }
}

// ================== FUNGSI POSISI TAB ==================
function getTabPosition(index, totalTabs) {
  const padding = 30;
  const screenWidth = 1920;
  const screenHeight = 1080;
  
  // Atur posisi berdasarkan jumlah tab
  if (totalTabs === 1) {
    return { x: (screenWidth - VIEWPORT_WIDTH) / 2, y: (screenHeight - VIEWPORT_HEIGHT) / 2 };
  } else if (totalTabs === 2) {
    if (index === 0) return { x: padding, y: (screenHeight - VIEWPORT_HEIGHT) / 2 };
    else return { x: screenWidth - VIEWPORT_WIDTH - padding, y: (screenHeight - VIEWPORT_HEIGHT) / 2 };
  } else if (totalTabs === 3) {
    if (index === 0) return { x: padding, y: padding };
    else if (index === 1) return { x: screenWidth - VIEWPORT_WIDTH - padding, y: padding };
    else return { x: (screenWidth - VIEWPORT_WIDTH) / 2, y: screenHeight - VIEWPORT_HEIGHT - padding };
  } else {
    if (index === 0) return { x: padding, y: padding };
    else if (index === 1) return { x: screenWidth - VIEWPORT_WIDTH - padding, y: padding };
    else if (index === 2) return { x: padding, y: screenHeight - VIEWPORT_HEIGHT - padding };
    else return { x: screenWidth - VIEWPORT_WIDTH - padding, y: screenHeight - VIEWPORT_HEIGHT - padding };
  }
}

// ================== FILE UNTUK MENYIMPAN HASIL ==================
const AKUN_FILE = path.join(__dirname, 'akun.txt');

// SIMPEL: cuma email|OK atau email|GAGAL
const saveResultToFile = (email, status) => {
  try {
    const logLine = `${email}|${status}\n`;
    
    // Append secara atomic
    fs.appendFileSync(AKUN_FILE, logLine, { flag: 'a' });
    
    const tabInfo = global.currentTabIndex !== undefined ? `[Tab ${global.currentTabIndex + 1}]` : '';
    console.log(`  ${tabInfo} 📝 Hasil disimpan: ${email}|${status}`);
  } catch (error) {
    console.error(`  ❌ Gagal menyimpan: ${error.message}`);
  }
};

// ================== BACA CARD DARI FILE ==================
function readCardFromFile() {
  const cardFilePath = path.join(__dirname, 'card.txt');
  
  try {
    if (!fs.existsSync(cardFilePath)) {
      throw new Error('File card.txt tidak ditemukan!');
    }
    
    const cardData = fs.readFileSync(cardFilePath, 'utf8').trim();
    const parts = cardData.split('|');
    
    if (parts.length !== 3) {
      throw new Error('Format card.txt salah! Harusnya: NUMBERCARD|BULAN|TAHUN');
    }
    
    const cardNumber = parts[0].trim().replace(/\s/g, '');
    const expMonth = parts[1].trim().padStart(2, '0');
    const expYear = parts[2].trim();
    const expiryDate = `${expMonth}${expYear}`;
    
    return { number: cardNumber, expiry: expiryDate, cvv: '123' };
    
  } catch (error) {
    console.error('Error membaca card.txt:', error.message);
    console.log('Menggunakan data dummy...');
    return { number: '4111111111111111', expiry: '0230', cvv: '123' };
  }
}

// ================== PROFILE ==================
const baseDir = path.join(__dirname, 'adobepp');
if (!fs.existsSync(baseDir)) fs.mkdirSync(baseDir, { recursive: true });

function randomId(len = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

// ================== RANDOM GENERATORS ==================
function randomString(len = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function randomEmail() {
  return `${randomString(10)}@auramail.my.id`;
}

function randomBusinessName() {
  const suffix = ['LTD', 'INC', 'GROUP', 'LLC', 'CORP'];
  return `${randomString(6).toUpperCase()} ${suffix[Math.floor(Math.random() * suffix.length)]}`;
}

function randomPhoneGBish() {
  return `07992${Math.floor(100000 + Math.random() * 900000)}`;
}

function randomFirstName() {
  const names = ['Alex', 'Ryan', 'Jordan', 'Taylor', 'Casey', 'Morgan', 'Jamie', 'Charlie', 'Riley', 'Sam'];
  return names[Math.floor(Math.random() * names.length)];
}

function randomLastName() {
  const names = ['Smith', 'Brown', 'Johnson', 'Wilson', 'Miller', 'Davis', 'Clark', 'Lewis', 'Taylor', 'Moore'];
  return names[Math.floor(Math.random() * names.length)];
}

function randomPostalCodeGBish() {
  const outbound = ['SW1A', 'EC1A', 'M1', 'B33', 'L1', 'EH1', 'CF10'];
  const inbound = ['1AA', '2BB', '3CC', '4DD', '5EE', '6FF'];
  return `${outbound[Math.floor(Math.random() * outbound.length)]} ${inbound[Math.floor(Math.random() * inbound.length)]}`;
}

// ================== HELPERS ==================
function randomDelay(min = 0.5, max = 1.5) {
  const delayMs = Math.floor((Math.random() * (max - min) + min) * 1000);
  return new Promise(resolve => setTimeout(resolve, delayMs));
}

async function humanLikeType(page, selector, value) {
  try {
    await page.waitForSelector(selector, { state: 'visible', timeout: 10000 });
    await page.click(selector);
    await page.fill(selector, '');
    
    for (const char of value) {
      await page.type(selector, char, { delay: Math.floor(50 + Math.random() * 100) });
    }
    return true;
  } catch (error) {
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✗] Gagal mengetik: ${selector}`);
    return false;
  }
}

async function fillFieldInIframe(page, iframeSelector, fieldSelector, value) {
  try {
    await page.waitForSelector(iframeSelector, { state: 'attached', timeout: 15000 });
    const frameElement = await page.$(iframeSelector);
    const frame = await frameElement.contentFrame();
    if (!frame) return false;
    
    const field = await frame.$(fieldSelector);
    if (!field) return false;
    
    await field.click();
    await field.fill('');
    for (const char of value) {
      await field.type(char, { delay: Math.floor(50 + Math.random() * 100) });
    }
    return true;
  } catch (error) {
    return false;
  }
}

async function fillPaymentFields(page, cardData) {
  console.log(`\n[Tab ${global.currentTabIndex + 1}] 🔄 Mengisi payment fields...`);
  
  const iframeSelector = "iframe[data-testid='credit-form-iframe']";
  
  try {
    await page.waitForSelector(iframeSelector, { state: 'attached', timeout: 10000 });
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] Iframe payment ditemukan`);
    
    await fillFieldInIframe(page, iframeSelector, "#card-number", cardData.number);
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] Nomor kartu terisi`);
    
    await randomDelay(1, 2);
    await fillFieldInIframe(page, iframeSelector, "#expiry-date", cardData.expiry);
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] Expiry date terisi`);
    
    await randomDelay(1, 2);
    await fillFieldInIframe(page, iframeSelector, "#cvv", cardData.cvv);
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] CVV terisi`);
    
  } catch (error) {
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✗] Error payment: ${error.message}`);
  }
}

// ================== FUNGSI KLIK START FREE TRIAL ==================
async function clickStartFreeTrial(page) {
  console.log(`\n[Tab ${global.currentTabIndex + 1}] 🔄 Mencari tombol Start free trial...`);
  
  await randomDelay(3, 5);
  
  const selectors = [
    'button:has-text("Start free trial")',
    'button[data-daa-ll="Start free trial"]',
    'button[data-testid="action-container-cta"]:has-text("Start")'
  ];
  
  for (const selector of selectors) {
    try {
      console.log(`  [Tab ${global.currentTabIndex + 1}] Mencoba: ${selector}`);
      await page.waitForSelector(selector, { state: 'visible', timeout: 8000 });
      
      const buttonText = await page.$eval(selector, el => el.textContent);
      console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] Ditemukan button: "${buttonText}"`);
      
      await page.mouse.move(100 + Math.random() * 100, 100 + Math.random() * 100);
      await randomDelay(0.5, 1);
      await page.click(selector);
      console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] Berhasil klik tombol`);
      
      return true;
    } catch (error) {
      console.log(`  [Tab ${global.currentTabIndex + 1}] [✗] Gagal: ${error.message}`);
    }
  }
  
  return false;
}

// ================== FUNGSI CEK HASIL ==================
async function checkSuccess(page, email, fingerprint) {
  console.log(`\n[Tab ${global.currentTabIndex + 1}] 🔍 Memeriksa hasil...`);
  
  // Tunggu 20-25 detik untuk proses finalisasi
  console.log(`  [Tab ${global.currentTabIndex + 1}] ⏳ Menunggu 20-25 detik...`);
  await randomDelay(10, 15);
  
  try {
    await page.waitForLoadState('networkidle', { timeout: 10000 });
  } catch (e) {}
  
  // Scroll untuk memuat konten
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await randomDelay(2, 3);
  await page.evaluate(() => window.scrollTo(0, 0));
  
  // ========== CEK NOT ELIGIBLE ==========
  const notEligibleTexts = [
    'Sorry, you’re not eligible',
    'not eligible for a free trial',
    'Agree and subscribe'
  ];
  
  for (const text of notEligibleTexts) {
    try {
      const element = await page.$(`text="${text}"`);
      if (element) {
        const fullText = await page.evaluate(el => el.textContent, element);
        console.log(`  [Tab ${global.currentTabIndex + 1}] [✗] NOT ELIGIBLE: ${fullText.trim()}`);
        saveResultToFile(email, 'GAGAL', `Not eligible: ${fullText.substring(0, 100)}`, fingerprint);
        return false;
      }
    } catch (e) {}
  }
  
  // ========== CEK SUKSES ==========
  const successTexts = [
    'Thank you',
    'free trial has started',
    'successfully'
  ];
  
  for (const text of successTexts) {
    try {
      const element = await page.$(`h1:has-text("${text}")`);
      if (element) {
        const fullText = await page.evaluate(el => el.textContent, element);
        console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] SUKSES! ${fullText.trim()}`);
        saveResultToFile(email, 'OK', fullText.trim(), fingerprint);
        return true;
      }
    } catch (e) {}
  }
  
  // ========== CEK URL ==========
  const currentUrl = page.url();
  if (currentUrl.includes('success') || currentUrl.includes('thank-you')) {
    console.log(`  [Tab ${global.currentTabIndex + 1}] [✓] SUKSES (URL)`);
    saveResultToFile(email, 'OK', 'Success based on URL', fingerprint);
    return true;
  }
  
  // ========== TIDAK ADA INDIKASI ==========
  console.log(`  [Tab ${global.currentTabIndex + 1}] ⚠️ TIDAK ADA INDIKASI - GAGAL`);
  saveResultToFile(email, 'GAGAL', 'Tidak ada indikasi', fingerprint);
  return false;
}

// ================== FUNGSI UTAMA SATU TAB ==================
async function runSingleTab(tabIndex, cardData) {
  // Set global tab index untuk logging
  global.currentTabIndex = tabIndex;
  
  console.log(`\n[Tab ${tabIndex + 1}] ================== START ==================`);
  
  const profilePath = path.join(baseDir, `profile_${randomId(6)}_tab${tabIndex + 1}`);
  const fingerprint = getRandomFingerprint(tabIndex);
  const proxyConfig = getProxyConfig(tabIndex);
  const position = getTabPosition(tabIndex, jumlah_tab);
  
  // Tampilkan fingerprint
  console.log(`[Tab ${tabIndex + 1}] 🔍 FINGERPRINT:`);
  console.log(`   - UUID Browser: ${fingerprint.uuids.browser}`);
  console.log(`   - Android ID: ${fingerprint.uuids.androidId}`);
  console.log(`   - IMEI: ${fingerprint.uuids.imei}`);
  console.log(`   - MAC: ${fingerprint.uuids.macAddress}`);
  console.log(`   - GPU: ${fingerprint.gpu.renderer}`);
  console.log(`   - CPU: ${fingerprint.cpu.architecture} (${fingerprint.cpu.cores} cores)`);
  console.log(`   - Memory: ${fingerprint.hardware.deviceMemory}GB`);
  console.log(`   - Resolusi: ${fingerprint.viewport.width}x${fingerprint.viewport.height}`);
  
  // Options browser
  const contextOptions = {
    headless: false,
    viewport: fingerprint.viewport,
    userAgent: fingerprint.userAgent,
    locale: fingerprint.locale,
    timezoneId: fingerprint.timezone,
    args: [
      `--window-position=${position.x},${position.y}`,
      `--window-size=${VIEWPORT_WIDTH},${VIEWPORT_HEIGHT}`,
      '--disable-blink-features=AutomationControlled',
      '--disable-automation'
    ]
  };
  
  if (proxyConfig) {
    contextOptions.proxy = proxyConfig;
    console.log(`[Tab ${tabIndex + 1}] 🌐 Proxy: ${proxyConfig.server}`);
  }
  
  let context;
  try {
    context = await chromium.launchPersistentContext(profilePath, contextOptions);
    const page = await context.newPage();
    
    // Anti-detection dengan fingerprint lengkap
    await page.addInitScript((fp) => {
      // Override navigator properties
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
      Object.defineProperty(navigator, 'plugins', { get: () => [1,2,3,4] });
      window.chrome = { runtime: {} };
      
      // Override hardware concurrency
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => fp.hardware.hardwareConcurrency });
      
      // Override device memory
      Object.defineProperty(navigator, 'deviceMemory', { get: () => fp.hardware.deviceMemory });
      
      // Override GPU info via WebGL
      const getParameter = WebGLRenderingContext.prototype.getParameter;
      WebGLRenderingContext.prototype.getParameter = function(parameter) {
        if (parameter === 37445) return fp.gpu.vendor;
        if (parameter === 37446) return fp.gpu.renderer;
        return getParameter(parameter);
      };
      
      // Override platform based on user agent
      Object.defineProperty(navigator, 'platform', { 
        get: () => fp.userAgent.includes('Windows') ? 'Win32' : 
                fp.userAgent.includes('Mac') ? 'MacIntel' : 'Linux x86_64'
      });
      
      // Add custom UUID to localStorage
      localStorage.setItem('device_uuid', fp.uuids.browser);
      localStorage.setItem('session_id', fp.uuids.sessionId);
      
      // Override canvas fingerprint
      const toDataURL = HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL = function() {
        // Add random noise to canvas fingerprint
        const ctx = this.getContext('2d');
        if (ctx) {
          const imageData = ctx.getImageData(0, 0, this.width, this.height);
          for (let i = 0; i < imageData.data.length; i += 4) {
            imageData.data[i] = imageData.data[i] ^ 1; // Flip least significant bit
          }
          ctx.putImageData(imageData, 0, 0);
        }
        return toDataURL.apply(this, arguments);
      };
    }, fingerprint);
    
    // Generate data UNIK untuk setiap tab
    const email = randomEmail();
    const business = randomBusinessName();
    const phone = randomPhoneGBish();
    const firstName = randomFirstName();
    const lastName = randomLastName();
    const postalCode = randomPostalCodeGBish();
    
    console.log(`[Tab ${tabIndex + 1}] 📧 Email: ${email}`);
    console.log(`[Tab ${tabIndex + 1}] 📞 Phone: ${phone}`);
    console.log(`[Tab ${tabIndex + 1}] 💳 Card: ${cardData.number}`);
    
    // Buka halaman
    await page.goto(CHECKOUT_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    
    // Isi email
    await humanLikeType(page, '#email-input-field', email);
    await randomDelay(1, 2);
    await page.getByTestId('action-container-cta').click();
    await randomDelay(3, 5);
    
    // Isi form
    await humanLikeType(page, '[data-testid="company-name-field"]', business);
    await randomDelay(1, 2);
    await humanLikeType(page, '[data-testid="pandora-phone-input"]', phone);
    await randomDelay(1, 2);
    await humanLikeType(page, '[data-testid="first-name-field"]', firstName);
    await randomDelay(1, 2);
    await humanLikeType(page, '[data-testid="last-name-field"]', lastName);
    await randomDelay(1, 2);
    await humanLikeType(page, '[data-testid="postal-code-field"]', postalCode);
    
    // Payment fields
    await randomDelay(3, 5);
    await fillPaymentFields(page, cardData);
    
    // Klik Start Free Trial
    await randomDelay(3, 5);
    const clicked = await clickStartFreeTrial(page);
    
    if (clicked) {
      await checkSuccess(page, email, fingerprint);
    } else {
      console.log(`[Tab ${tabIndex + 1}] ⚠️ Tombol tidak ditemukan`);
      saveResultToFile(email, 'GAGAL', 'Button tidak ditemukan', fingerprint);
    }
    
  } catch (error) {
    console.log(`[Tab ${tabIndex + 1}] ❌ Error: ${error.message}`);
    if (typeof email !== 'undefined') {
      saveResultToFile(email, 'GAGAL', `Error: ${error.message}`, fingerprint);
    }
  }
  
  console.log(`[Tab ${tabIndex + 1}] ================== SELESAI ==================`);
}

// ================== FUNGSI UTAMA MULTI TAB PARALEL ==================
async function runMultiTabs() {
  console.log('='.repeat(70));
  console.log('🚀 MEMULAI PROSES PARALEL');
  console.log('='.repeat(70));
  
  console.log(`\n📋 Konfigurasi:`);
  console.log(`   - Jumlah Tab: ${jumlah_tab} (BERJALAN PARALEL)`);
  console.log(`   - Proxy: ${user_proxy ? 'ENABLED' : 'DISABLED'}`);
  console.log(`   - Mode: PARALEL - semua tab berjalan bersamaan`);
  
  console.log(`\n📱 Posisi Tab:`);
  if (jumlah_tab === 1) console.log('   Tab 1: Tengah');
  else if (jumlah_tab === 2) {
    console.log('   Tab 1: Kiri Tengah');
    console.log('   Tab 2: Kanan Tengah');
  } else if (jumlah_tab === 3) {
    console.log('   Tab 1: Kiri Atas');
    console.log('   Tab 2: Kanan Atas');
    console.log('   Tab 3: Bawah Tengah');
  } else {
    console.log('   Tab 1: Kiri Atas');
    console.log('   Tab 2: Kanan Atas');
    console.log('   Tab 3: Kiri Bawah');
    console.log('   Tab 4: Kanan Bawah');
  }
  
  const cardData = readCardFromFile();
  
  console.log(`\n📊 Menjalankan ${jumlah_tab} tab secara PARALEL...`);
  console.log('='.repeat(70) + '\n');
  
  // Buat array promise untuk semua tab
  const tabPromises = [];
  
  for (let i = 0; i < jumlah_tab; i++) {
    // Jalankan semua tab secara paralel dengan delay awal 2 detik antar tab
    // agar tidak semuanya start bersamaan (mencegah bottleneck)
    const promise = new Promise(resolve => {
      setTimeout(() => {
        runSingleTab(i, cardData).then(resolve);
      }, i * 2000); // Delay 2 detik antar tab
    });
    
    tabPromises.push(promise);
  }
  
  // Tunggu SEMUA tab selesai
  await Promise.all(tabPromises);
  
  // Tampilkan ringkasan
  console.log('\n' + '='.repeat(70));
  console.log('📊 RINGKASAN HASIL PARALEL');
  console.log('='.repeat(70));
  
  if (fs.existsSync(AKUN_FILE)) {
    const content = fs.readFileSync(AKUN_FILE, 'utf8');
    const lines = content.trim().split('\n').filter(line => line.trim() !== '');
    const successCount = lines.filter(line => line.includes('|OK|')).length;
    const failCount = lines.filter(line => line.includes('|GAGAL|')).length;
    const total = lines.length;
    
    console.log(`✅ Berhasil: ${successCount}`);
    console.log(`❌ Gagal: ${failCount}`);
    console.log(`📁 Total entri: ${total}`);
    
    if (total > 0) {
      console.log('\n📋 100 Hasil Terakhir:');
      const last5 = lines.slice(-100);
      last5.forEach((line, idx) => {
        const parts = line.split('|');
        console.log(`   ${idx+1}. ${parts[0]} | ${parts[1]} | ${parts[2]} | UUID: ${parts[4]}`);
      });
    }
  }
  
  console.log('='.repeat(70));
  console.log('✅ SEMUA TAB PARALEL SELESAI');
  console.log('📌 Browser akan tetap terbuka');
  console.log('='.repeat(70));
}

// ================== EKSEKUSI ==================
const VIEWPORT_WIDTH = 800;
const VIEWPORT_HEIGHT = 600;

runMultiTabs().catch(error => {
  console.error('Fatal error:', error);
});