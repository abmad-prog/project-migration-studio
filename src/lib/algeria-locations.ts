export interface Wilaya {
  code: string;
  name: string;
  nameAr: string;
  communes: ReadonlyArray<string>;
}

// All 69 Algerian wilayas (01–58 plus the 11 wilayas added in 2025: 59–69)
export const ALGERIA_WILAYAS: ReadonlyArray<Wilaya> = [
  {
    code: "01",
    name: "Adrar",
    nameAr: "أدرار",
    communes: ["Adrar", "Reggane", "Aoulef", "Zaouiet Kounta", "Tsabit"],
  },
  {
    code: "02",
    name: "Chlef",
    nameAr: "الشلف",
    communes: ["Chlef", "Ténès", "Oued Fodda", "Boukadir", "El Karimia"],
  },
  {
    code: "03",
    name: "Laghouat",
    nameAr: "الأغواط",
    communes: ["Laghouat", "Ksar El Hirane", "Hassi R'Mel", "Aïn Madhi"],
  },
  {
    code: "04",
    name: "Oum El Bouaghi",
    nameAr: "أم البواقي",
    communes: ["Oum El Bouaghi", "Aïn Beïda", "Aïn M'lila", "Meskiana"],
  },
  {
    code: "05",
    name: "Batna",
    nameAr: "باتنة",
    communes: ["Batna", "Tazoult", "Aïn Touta", "Merouana", "Arris"],
  },
  {
    code: "06",
    name: "Béjaïa",
    nameAr: "بجاية",
    communes: ["Béjaïa", "Akbou", "El Kseur", "Sidi Aïch", "Amizour", "Tichy"],
  },
  {
    code: "07",
    name: "Biskra",
    nameAr: "بسكرة",
    communes: ["Biskra", "Tolga", "Sidi Okba", "Zeribet El Oued"],
  },
  {
    code: "08",
    name: "Béchar",
    nameAr: "بشار",
    communes: ["Béchar", "Kenadsa", "Abadla", "Taghit"],
  },
  {
    code: "09",
    name: "Blida",
    nameAr: "البليدة",
    communes: ["Blida", "Boufarik", "Mouzaïa", "El Affroun", "Ouled Yaïch", "Larbaa"],
  },
  {
    code: "10",
    name: "Bouira",
    nameAr: "البويرة",
    communes: ["Bouira", "Lakhdaria", "Sour El Ghozlane", "M'Chedallah"],
  },
  {
    code: "11",
    name: "Tamanrasset",
    nameAr: "تمنراست",
    communes: ["Tamanrasset", "Abalessa", "Idles", "Tazrouk"],
  },
  {
    code: "12",
    name: "Tébessa",
    nameAr: "تبسة",
    communes: ["Tébessa", "Cheria", "El Aouinet", "Morsott"],
  },
  {
    code: "13",
    name: "Tlemcen",
    nameAr: "تلمسان",
    communes: ["Tlemcen", "Maghnia", "Mansourah", "Ghazaouet", "Remchi"],
  },
  {
    code: "14",
    name: "Tiaret",
    nameAr: "تيارت",
    communes: ["Tiaret", "Sougueur", "Frenda", "Mahdia"],
  },
  {
    code: "15",
    name: "Tizi Ouzou",
    nameAr: "تيزي وزو",
    communes: ["Tizi Ouzou", "Azazga", "Draâ Ben Khedda", "Tigzirt", "Larbaâ Nath Irathen"],
  },
  {
    code: "16",
    name: "Algiers",
    nameAr: "الجزائر",
    communes: [
      "Alger Centre",
      "Bab El Oued",
      "Hydra",
      "El Biar",
      "Kouba",
      "Bab Ezzouar",
      "Bir Mourad Raïs",
      "Chéraga",
      "Draria",
      "Rouïba",
      "Dar El Beïda",
      "Zéralda",
    ],
  },
  {
    code: "17",
    name: "Djelfa",
    nameAr: "الجلفة",
    communes: ["Djelfa", "Hassi Bahbah", "Charef", "Dar Chioukh"],
  },
  {
    code: "18",
    name: "Jijel",
    nameAr: "جيجل",
    communes: ["Jijel", "El Milia", "Taher", "El Aouana"],
  },
  {
    code: "19",
    name: "Sétif",
    nameAr: "سطيف",
    communes: ["Sétif", "El Eulma", "Aïn Oulmene", "Bougaa", "Aïn Arnat"],
  },
  {
    code: "20",
    name: "Saïda",
    nameAr: "سعيدة",
    communes: ["Saïda", "Aïn El Hadjar", "Youb", "El Hassasna"],
  },
  {
    code: "21",
    name: "Skikda",
    nameAr: "سكيكدة",
    communes: ["Skikda", "Azzaba", "Collo", "El Harrouch", "Tamalous"],
  },
  {
    code: "22",
    name: "Sidi Bel Abbès",
    nameAr: "سيدي بلعباس",
    communes: ["Sidi Bel Abbès", "Telagh", "Sfisef", "Ben Badis"],
  },
  {
    code: "23",
    name: "Annaba",
    nameAr: "عنابة",
    communes: ["Annaba", "El Bouni", "El Hadjar", "Berrahal", "Seraïdi"],
  },
  {
    code: "24",
    name: "Guelma",
    nameAr: "قالمة",
    communes: ["Guelma", "Oued Zenati", "Bouchegouf", "Hammam Debagh"],
  },
  {
    code: "25",
    name: "Constantine",
    nameAr: "قسنطينة",
    communes: ["Constantine", "El Khroub", "Ali Mendjeli", "Hamma Bouziane", "Didouche Mourad"],
  },
  {
    code: "26",
    name: "Médéa",
    nameAr: "المدية",
    communes: ["Médéa", "Berrouaghia", "Tablat", "Beni Slimane"],
  },
  {
    code: "27",
    name: "Mostaganem",
    nameAr: "مستغانم",
    communes: ["Mostaganem", "Aïn Tédelès", "Sidi Ali", "Mesra"],
  },
  {
    code: "28",
    name: "M'Sila",
    nameAr: "المسيلة",
    communes: ["M'Sila", "Sidi Aïssa", "Magra", "Hammam Dhalaa"],
  },
  {
    code: "29",
    name: "Mascara",
    nameAr: "معسكر",
    communes: ["Mascara", "Sig", "Tighennif", "Mohammadia"],
  },
  {
    code: "30",
    name: "Ouargla",
    nameAr: "ورقلة",
    communes: ["Ouargla", "Hassi Messaoud", "Rouissat", "Sidi Khouiled"],
  },
  {
    code: "31",
    name: "Oran",
    nameAr: "وهران",
    communes: ["Oran", "Bir El Djir", "Es Sénia", "Arzew", "Aïn El Turk", "Gdyel"],
  },
  {
    code: "32",
    name: "El Bayadh",
    nameAr: "البيض",
    communes: ["El Bayadh", "Bougtob", "Brezina", "Rogassa"],
  },
  {
    code: "33",
    name: "Illizi",
    nameAr: "إليزي",
    communes: ["Illizi", "In Amenas", "Debdeb", "Bordj Omar Driss"],
  },
  {
    code: "34",
    name: "Bordj Bou Arréridj",
    nameAr: "برج بوعريريج",
    communes: ["Bordj Bou Arréridj", "Ras El Oued", "Mansourah", "El Achir"],
  },
  {
    code: "35",
    name: "Boumerdès",
    nameAr: "بومرداس",
    communes: ["Boumerdès", "Boudouaou", "Dellys", "Bordj Menaïel", "Khemis El Khechna"],
  },
  {
    code: "36",
    name: "El Tarf",
    nameAr: "الطارف",
    communes: ["El Tarf", "El Kala", "Ben M'Hidi", "Dréan"],
  },
  { code: "37", name: "Tindouf", nameAr: "تندوف", communes: ["Tindouf", "Oum El Assel"] },
  {
    code: "38",
    name: "Tissemsilt",
    nameAr: "تيسمسيلت",
    communes: ["Tissemsilt", "Theniet El Had", "Bordj Bounaama", "Lardjem"],
  },
  {
    code: "39",
    name: "El Oued",
    nameAr: "الوادي",
    communes: ["El Oued", "Guemar", "Robbah", "Debila", "Bayadha"],
  },
  {
    code: "40",
    name: "Khenchela",
    nameAr: "خنشلة",
    communes: ["Khenchela", "Kaïs", "El Hamma", "Chechar"],
  },
  {
    code: "41",
    name: "Souk Ahras",
    nameAr: "سوق أهراس",
    communes: ["Souk Ahras", "Sedrata", "M'Daourouch", "Taoura"],
  },
  {
    code: "42",
    name: "Tipaza",
    nameAr: "تيبازة",
    communes: ["Tipaza", "Koléa", "Cherchell", "Hadjout", "Bou Ismaïl"],
  },
  {
    code: "43",
    name: "Mila",
    nameAr: "ميلة",
    communes: ["Mila", "Chelghoum Laïd", "Ferdjioua", "Tadjenanet"],
  },
  {
    code: "44",
    name: "Aïn Defla",
    nameAr: "عين الدفلى",
    communes: ["Aïn Defla", "Khemis Miliana", "Miliana", "El Attaf"],
  },
  {
    code: "45",
    name: "Naâma",
    nameAr: "النعامة",
    communes: ["Naâma", "Mécheria", "Aïn Sefra", "Sfissifa"],
  },
  {
    code: "46",
    name: "Aïn Témouchent",
    nameAr: "عين تموشنت",
    communes: ["Aïn Témouchent", "Beni Saf", "Hammam Bou Hadjar", "El Amria"],
  },
  {
    code: "47",
    name: "Ghardaïa",
    nameAr: "غرداية",
    communes: ["Ghardaïa", "Berriane", "Metlili", "Guerrara"],
  },
  {
    code: "48",
    name: "Relizane",
    nameAr: "غليزان",
    communes: ["Relizane", "Oued Rhiou", "Mazouna", "Yellel"],
  },
  {
    code: "49",
    name: "Timimoun",
    nameAr: "تيميمون",
    communes: ["Timimoun", "Charouine", "Aougrout", "Tinerkouk"],
  },
  {
    code: "50",
    name: "Bordj Badji Mokhtar",
    nameAr: "برج باجي مختار",
    communes: ["Bordj Badji Mokhtar", "Timiaouine"],
  },
  {
    code: "51",
    name: "Ouled Djellal",
    nameAr: "أولاد جلال",
    communes: ["Ouled Djellal", "Sidi Khaled", "Doucen"],
  },
  {
    code: "52",
    name: "Béni Abbès",
    nameAr: "بني عباس",
    communes: ["Béni Abbès", "Kerzaz", "El Ouata", "Igli"],
  },
  {
    code: "53",
    name: "In Salah",
    nameAr: "عين صالح",
    communes: ["In Salah", "Foggaret Ezzaouia", "In Ghar"],
  },
  { code: "54", name: "In Guezzam", nameAr: "عين قزام", communes: ["In Guezzam", "Tin Zaouatine"] },
  {
    code: "55",
    name: "Touggourt",
    nameAr: "تقرت",
    communes: ["Touggourt", "Temacine", "Megarine", "Taibet"],
  },
  { code: "56", name: "Djanet", nameAr: "جانت", communes: ["Djanet", "Bordj El Haouas"] },
  {
    code: "57",
    name: "El M'Ghair",
    nameAr: "المغير",
    communes: ["El M'Ghair", "Djamaa", "Sidi Amrane", "Still"],
  },
  {
    code: "58",
    name: "El Meniaa",
    nameAr: "المنيعة",
    communes: ["El Meniaa", "Hassi Gara", "Hassi Fehal"],
  },
  {
    code: "59",
    name: "Aflou",
    nameAr: "أفلو",
    communes: ["Aflou", "Sebgag", "Sidi Bouzid", "Oued M'Zi"],
  },
  {
    code: "60",
    name: "Barika",
    nameAr: "بريكة",
    communes: ["Barika", "M'Doukal", "Bitam", "Seggana"],
  },
  {
    code: "61",
    name: "Ksar Chellala",
    nameAr: "قصر الشلالة",
    communes: ["Ksar Chellala", "Zmalet El Emir Abdelkader", "Rechaïga"],
  },
  {
    code: "62",
    name: "Messaad",
    nameAr: "مسعد",
    communes: ["Messaad", "Deldoul", "Salmana", "Guettara"],
  },
  {
    code: "63",
    name: "Aïn Oussera",
    nameAr: "عين وسارة",
    communes: ["Aïn Oussera", "Guernini", "Benhar", "Hassi Fedoul"],
  },
  {
    code: "64",
    name: "Boussaâda",
    nameAr: "بوسعادة",
    communes: ["Boussaâda", "El Hamel", "Oultem", "Maârif"],
  },
  {
    code: "65",
    name: "El Abiodh Sidi Cheikh",
    nameAr: "الأبيض سيدي الشيخ",
    communes: ["El Abiodh Sidi Cheikh", "Aïn El Orak", "Arbaouat", "El Bnoud"],
  },
  {
    code: "66",
    name: "El Kantara",
    nameAr: "القنطرة",
    communes: ["El Kantara", "Aïn Zaatout", "El Outaya", "Djemorah"],
  },
  {
    code: "67",
    name: "Bir El Ater",
    nameAr: "بئر العاتر",
    communes: ["Bir El Ater", "El Ogla El Malha", "Negrine", "Ferkane"],
  },
  {
    code: "68",
    name: "Ksar El Boukhari",
    nameAr: "قصر البخاري",
    communes: ["Ksar El Boukhari", "Saneg", "M'Fatha", "Boghar"],
  },
  {
    code: "69",
    name: "El Aricha",
    nameAr: "العريشة",
    communes: ["El Aricha", "El Gor", "Sidi Djillali", "Sebdou"],
  },
] as const;

export const DELIVERY_OPTIONS = [
  { id: "hand_to_hand", en: "Hand-to-hand", fr: "Main propre", ar: "تسليم يد بيد" },
  { id: "cod", en: "Cash on Delivery", fr: "Paiement à la livraison", ar: "الدفع عند الاستلام" },
  { id: "yalidine", en: "Yalidine Express", fr: "Yalidine Express", ar: "ياليدين إكسبريس" },
  { id: "zr_express", en: "ZR Express", fr: "ZR Express", ar: "زيد آر إكسبريس" },
  {
    id: "wilaya_delivery",
    en: "69 Wilayas Delivery",
    fr: "Livraison 69 Wilayas",
    ar: "توصيل 69 ولاية",
  },
] as const;

export const PAYMENT_OPTIONS = [
  { id: "cash", en: "Cash (DZD)", fr: "Espèces (DA)", ar: "نقداً (د.ج)" },
  { id: "baridimob", en: "BaridiMob", fr: "BaridiMob", ar: "بريدي موب" },
  { id: "ccp", en: "CCP", fr: "CCP", ar: "بريد الجزائر CCP" },
  { id: "cib", en: "CIB / Edahabia", fr: "CIB / Edahabia", ar: "بطاقة الذهبية / CIB" },
] as const;

export function getWilayaByName(name: string): Wilaya | undefined {
  return ALGERIA_WILAYAS.find(
    (w) => w.name === name || w.code === name || `${w.code} - ${w.name}` === name,
  );
}

export function getCommunesForWilaya(wilayaName: string): ReadonlyArray<string> {
  const found = getWilayaByName(wilayaName);
  return found === undefined ? [] : found.communes;
}

export function isValidAlgerianPhone(phone: string): boolean {
  const cleaned = phone.replaceAll(/[\s\-().]/gu, "");
  return /^(?:(?:\+213|00213|0)(?:5|6|7)\d{8}|(?:\+213|00213|0)(?:2|3|4)\d{7,8})$/u.test(cleaned);
}

export function formatWhatsAppNumber(phone: string): string | null {
  const cleaned = phone.replaceAll(/[\s\-().]/gu, "");
  if (!isValidAlgerianPhone(cleaned)) {
    return null;
  }
  if (cleaned.startsWith("+213")) {
    return cleaned.slice(1);
  }
  if (cleaned.startsWith("00213")) {
    return cleaned.slice(2);
  }
  if (cleaned.startsWith("0")) {
    return `213${cleaned.slice(1)}`;
  }
  return cleaned;
}

export function formatDzd(price: number | string, lang: "en" | "fr" | "ar" = "en"): string {
  const numeric = Number(price);
  if (!Number.isFinite(numeric)) {
    return lang === "ar" ? "0 د.ج" : "0 DA";
  }
  const formatted = new Intl.NumberFormat(lang === "ar" ? "fr-DZ" : "fr-FR", {
    maximumFractionDigits: 0,
  }).format(Math.round(numeric));
  return lang === "ar" ? `${formatted} د.ج` : `${formatted} DA`;
}
