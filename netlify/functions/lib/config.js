// ============================================================================
//  TK LABS — SHIPPING & PRODUCT CONFIG   (edit this file to change prices)
// ============================================================================
//  Shared by both functions. All money is in CENTS (euro). 2490 = €24.90
// ----------------------------------------------------------------------------

// ---- PRODUCT CATALOG (server-side source of truth — prices can't be faked) --
// Keys MUST match the product ids used on the website (ghkcu, bpc157, ...).
const CATALOG = {
  ghkcu:  { name: 'GHK-CU 50mg',              price: 2490, img: 'ghk-cu-vial.png' },
  bpc157: { name: 'BPC-157 5mg',              price: 1990, img: 'TKLABS_BPC-157_5MG_nobg.png' },
  tb500:  { name: 'TB-500 2mg',               price: 2990, img: 'TKLABS_TB-500_2MG_nobg.png' },
  cjc:    { name: 'CJC-1295 + Ipamorelin 10mg', price: 6990, img: 'TKLABS_CJC-IPA_10MG_nobg.png' },
  nad:    { name: 'NAD+ 100mg',               price: 2490, img: 'TKLABS_NAD__100MG_nobg.png' },
  reta:   { name: 'Retatrutide 20mg',         price: 9990, img: 'TKLABS_RETA_20MG_nobg.png' },
  bac:    { name: 'BAC Water 3ml',            price: 490,  img: 'TKLABS_BAC-WATER_3ML_nobg.png' },
};

// ---- MULTIBUY DISCOUNT (matches the website) --------------------------------
// total vials >= 3  -> 15% off products | >= 2 -> 8% off | else none
function discountPercent(totalQty) {
  if (totalQty >= 3) return 15;
  if (totalQty >= 2) return 8;
  return 0;
}

// ---- SHIPPING ZONES ---------------------------------------------------------
// Cyprus = your home country (cheapest). EU = ACS courier. Rest = DHL.
// Move any country between the lists below to change which courier/price it gets.

const DOMESTIC = ['CY']; // Cyprus

// EU / EEA  ->  ACS courier
const EU_ACS = [
  'AT','BE','BG','HR','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV',
  'LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE',   // EU-27 (minus CY)
  'IS','LI','NO'                                            // EEA
];

// Everywhere else we ship  ->  DHL Express
const INTERNATIONAL = [
  'GB','CH','US','CA','AU','NZ','JP','SG','HK','KR','TW','TH','MY','ID','PH',
  'VN','IN','AE','SA','QA','KW','BH','OM','JO','IL','TR','UA','RS','ZA','EG',
  'MA','BR','MX','CL','AR','CO','NG','KE'
];

// Every country the store will let a customer choose at checkout.
const ALLOWED_COUNTRIES = [...DOMESTIC, ...EU_ACS, ...INTERNATIONAL];

// ---- SHIPPING PRICES (CENTS) ---  >>> EDIT THESE TO YOUR REAL RATES <<< ------
const SHIPPING = {
  domestic: { amount: 350,  label: 'ACS Courier — Cyprus',        minDays: 1, maxDays: 2 },
  eu:       { amount: 900,  label: 'ACS Courier — Europe',        minDays: 2, maxDays: 5 },
  intl:     { amount: 2500, label: 'DHL Express — International',  minDays: 3, maxDays: 8 },
};

// Optional surcharge added PER EXTRA VIAL beyond the first (0 = flat per zone).
// e.g. set to 150 to add €1.50 for each additional vial.
const PER_EXTRA_ITEM = 0;

// Work out which zone a country belongs to. Returns null if we don't ship there.
function zoneForCountry(country) {
  if (!country) return null;
  const c = String(country).toUpperCase();
  if (DOMESTIC.includes(c)) return 'domestic';
  if (EU_ACS.includes(c)) return 'eu';
  if (INTERNATIONAL.includes(c)) return 'intl';
  return null;
}

module.exports = {
  CATALOG, discountPercent,
  ALLOWED_COUNTRIES, SHIPPING, PER_EXTRA_ITEM, zoneForCountry,
  CURRENCY: 'eur',
};
