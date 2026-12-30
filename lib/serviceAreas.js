/* lib/serviceAreas.js (added 2026-12-11)
   The countries and regions where Starvelle offers its services (all services, 2026-12-14).
   Used by the Service Areas page (pages/service-areas.js) and the link block
   on the Services page (pages/services.js). Moved here from pages/services.js.

   To add or remove a country: edit the list below and redeploy. The counts on
   both pages update by themselves, and the globe lights the country up from
   its two-letter ISO code (public/data/coverage-globe.json holds every
   country in the world, so no other file needs to change).

   iso     — ISO 3166-1 two-letter code (shown on the page, and used by the globe)
   center  — where the globe turns to when the region is selected [longitude, latitude]
   Regions are listed from the longest list to the shortest; the page shows
   them in this order.

   Other languages: region and country names are translated in
   lib/locales/<code>.js (English name → translation), as before. */

export const SERVICE_AREAS = [
  {
    region: { en: 'NORTH AMERICA', zh: '北美洲' },
    center: [-95, 36],
    places: [
      { iso: 'US', en: 'United States', zh: '美國' },
      { iso: 'CA', en: 'Canada', zh: '加拿大' },
      { iso: 'MX', en: 'Mexico', zh: '墨西哥' },
      { iso: 'PR', en: 'Puerto Rico', zh: '波多黎各' },
      { iso: 'BS', en: 'Bahamas', zh: '巴哈馬' },
      { iso: 'BB', en: 'Barbados', zh: '巴巴多斯' },
      { iso: 'BM', en: 'Bermuda', zh: '百慕大' },
      { iso: 'KY', en: 'Cayman Islands', zh: '開曼群島' },
      { iso: 'VG', en: 'British Virgin Islands', zh: '英屬維爾京群島' },
      { iso: 'TC', en: 'Turks and Caicos Islands', zh: '特克斯和凱科斯群島' },
      { iso: 'AG', en: 'Antigua and Barbuda', zh: '安提瓜和巴布達' },
      { iso: 'KN', en: 'Saint Kitts and Nevis', zh: '聖基茨和尼維斯' },
      { iso: 'DO', en: 'Dominican Republic', zh: '多米尼加共和國' },
      { iso: 'AW', en: 'Aruba', zh: '阿魯巴' },
    ],
  },
  {
    region: { en: 'WESTERN EUROPE', zh: '西歐' },
    center: [4, 48],
    places: [
      { iso: 'GB', en: 'United Kingdom', zh: '英國' },
      { iso: 'IE', en: 'Ireland', zh: '愛爾蘭' },
      { iso: 'FR', en: 'France', zh: '法國' },
      { iso: 'DE', en: 'Germany', zh: '德國' },
      { iso: 'NL', en: 'Netherlands', zh: '荷蘭' },
      { iso: 'BE', en: 'Belgium', zh: '比利時' },
      { iso: 'LU', en: 'Luxembourg', zh: '盧森堡' },
      { iso: 'CH', en: 'Switzerland', zh: '瑞士' },
      { iso: 'AT', en: 'Austria', zh: '奧地利' },
      { iso: 'MC', en: 'Monaco', zh: '摩納哥' },
      { iso: 'LI', en: 'Liechtenstein', zh: '列支敦士登' },
      { iso: 'AD', en: 'Andorra', zh: '安道爾' },
    ],
  },
  {
    region: { en: 'EASTERN EUROPE', zh: '東歐' },
    center: [22, 50],
    places: [
      { iso: 'PL', en: 'Poland', zh: '波蘭' },
      { iso: 'CZ', en: 'Czech Republic', zh: '捷克' },
      { iso: 'SK', en: 'Slovakia', zh: '斯洛伐克' },
      { iso: 'SI', en: 'Slovenia', zh: '斯洛文尼亞' },
      { iso: 'HR', en: 'Croatia', zh: '克羅地亞' },
      { iso: 'HU', en: 'Hungary', zh: '匈牙利' },
      { iso: 'RO', en: 'Romania', zh: '羅馬尼亞' },
      { iso: 'BG', en: 'Bulgaria', zh: '保加利亞' },
      { iso: 'EE', en: 'Estonia', zh: '愛沙尼亞' },
      { iso: 'LV', en: 'Latvia', zh: '拉脫維亞' },
      { iso: 'LT', en: 'Lithuania', zh: '立陶宛' },
    ],
  },
  {
    region: { en: 'MIDDLE EAST', zh: '中東' },
    center: [48, 22],
    places: [
      { iso: 'AE', en: 'United Arab Emirates', zh: '阿聯酋' },
      { iso: 'SA', en: 'Saudi Arabia', zh: '沙特阿拉伯' },
      { iso: 'QA', en: 'Qatar', zh: '卡塔爾' },
      { iso: 'KW', en: 'Kuwait', zh: '科威特' },
      { iso: 'BH', en: 'Bahrain', zh: '巴林' },
      { iso: 'OM', en: 'Oman', zh: '阿曼' },
      { iso: 'IL', en: 'Israel', zh: '以色列' },
      { iso: 'MU', en: 'Mauritius', zh: '毛里求斯' },
      { iso: 'SC', en: 'Seychelles', zh: '塞舌爾' },
      { iso: 'MV', en: 'Maldives', zh: '馬爾代夫' },
    ],
  },
  {
    region: { en: 'EAST & SOUTHEAST ASIA', zh: '東亞／東南亞' },
    center: [118, 24],
    places: [
      { iso: 'JP', en: 'Japan', zh: '日本' },
      { iso: 'KR', en: 'South Korea', zh: '韓國' },
      { iso: 'HK', en: 'Hong Kong', zh: '香港' },
      { iso: 'MO', en: 'Macau', zh: '澳門' },
      { iso: 'TW', en: 'Taiwan', zh: '台灣' },
      { iso: 'SG', en: 'Singapore', zh: '新加坡' },
      { iso: 'MY', en: 'Malaysia', zh: '馬來西亞' },
      { iso: 'BN', en: 'Brunei', zh: '文萊' },
      { iso: 'TH', en: 'Thailand', zh: '泰國' },
    ],
  },
  {
    region: { en: 'SOUTHERN EUROPE', zh: '南歐' },
    center: [12, 40],
    places: [
      { iso: 'IT', en: 'Italy', zh: '意大利' },
      { iso: 'ES', en: 'Spain', zh: '西班牙' },
      { iso: 'PT', en: 'Portugal', zh: '葡萄牙' },
      { iso: 'GR', en: 'Greece', zh: '希臘' },
      { iso: 'MT', en: 'Malta', zh: '馬耳他' },
      { iso: 'CY', en: 'Cyprus', zh: '塞浦路斯' },
      { iso: 'SM', en: 'San Marino', zh: '聖馬力諾' },
      { iso: 'GI', en: 'Gibraltar', zh: '直布羅陀' },
    ],
  },
  {
    region: { en: 'NORTHERN EUROPE', zh: '北歐' },
    center: [15, 62],
    places: [
      { iso: 'SE', en: 'Sweden', zh: '瑞典' },
      { iso: 'DK', en: 'Denmark', zh: '丹麥' },
      { iso: 'NO', en: 'Norway', zh: '挪威' },
      { iso: 'FI', en: 'Finland', zh: '芬蘭' },
      { iso: 'IS', en: 'Iceland', zh: '冰島' },
    ],
  },
  {
    region: { en: 'SOUTH AMERICA', zh: '南美洲' },
    center: [-60, -22],
    places: [
      { iso: 'BR', en: 'Brazil', zh: '巴西' },
      { iso: 'AR', en: 'Argentina', zh: '阿根廷' },
      { iso: 'CL', en: 'Chile', zh: '智利' },
      { iso: 'UY', en: 'Uruguay', zh: '烏拉圭' },
    ],
  },
  {
    region: { en: 'CENTRAL AMERICA', zh: '中美洲' },
    center: [-82, 10],
    places: [
      { iso: 'PA', en: 'Panama', zh: '巴拿馬' },
      { iso: 'CR', en: 'Costa Rica', zh: '哥斯達黎加' },
    ],
  },
  {
    region: { en: 'BRITISH CROWN DEPENDENCIES', zh: '英倫附屬' },
    center: [-4, 53],
    places: [
      { iso: 'JE', en: 'Jersey', zh: '澤西島' },
      { iso: 'IM', en: 'Isle of Man', zh: '馬恩島' },
    ],
  },
  {
    region: { en: 'OCEANIA', zh: '大洋洲' },
    center: [145, -30],
    places: [
      { iso: 'AU', en: 'Australia', zh: '澳大利亞' },
      { iso: 'NZ', en: 'New Zealand', zh: '新西蘭' },
    ],
  },
]

export const AREA_COUNT = SERVICE_AREAS.reduce((n, r) => n + r.places.length, 0)

/* Toronto head office [longitude, latitude] — shown on the globe */
export const HQ = [-79.38, 43.65]

/* 'EAST & SOUTHEAST ASIA' → 'east-and-southeast-asia' (used in the console's address line) */
export function regionSlug(name) {
  return String(name).toLowerCase().replace(/&/g, 'and').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
}
