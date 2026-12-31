/**
 * Vœux de bonne année dans le monde entier.
 * code   : code langue (ISO 639-1 approximatif)
 * name   : nom de la langue en français
 * text   : le vœu dans la langue
 * say    : translittération / prononciation indicative (optionnel)
 */
export const LANGUAGES = [
  { code: "fr", name: "Français", text: "Bonne année !" },
  { code: "en", name: "Anglais", text: "Happy New Year!" },
  { code: "es", name: "Espagnol", text: "¡Feliz Año Nuevo!" },
  { code: "ca", name: "Catalan", text: "Bon any nou!" },
  { code: "pt", name: "Portugais", text: "Feliz Ano Novo!" },
  { code: "it", name: "Italien", text: "Buon Anno!" },
  { code: "de", name: "Allemand", text: "Frohes neues Jahr!" },
  { code: "nl", name: "Néerlandais", text: "Gelukkig Nieuwjaar!" },
  { code: "sv", name: "Suédois", text: "Gott nytt år!" },
  { code: "no", name: "Norvégien", text: "Godt nyttår!" },
  { code: "da", name: "Danois", text: "Godt nytår!" },
  { code: "fi", name: "Finnois", text: "Hyvää uutta vuotta!" },
  { code: "is", name: "Islandais", text: "Gleðilegt nýtt ár!" },
  { code: "ga", name: "Irlandais", text: "Athbhliain faoi mhaise duit!" },
  { code: "cy", name: "Gallois", text: "Blwyddyn Newydd Dda!" },
  { code: "eu", name: "Basque", text: "Urte berri on!" },
  { code: "gl", name: "Galicien", text: "Feliz Ano Novo!" },
  { code: "mt", name: "Maltais", text: "Is-Sena t-Tajba!" },
  { code: "pl", name: "Polonais", text: "Szczęśliwego Nowego Roku!" },
  { code: "cs", name: "Tchèque", text: "Šťastný nový rok!" },
  { code: "sk", name: "Slovaque", text: "Šťastný nový rok!" },
  { code: "hu", name: "Hongrois", text: "Boldog új évet!" },
  { code: "ro", name: "Roumain", text: "La mulți ani!" },
  { code: "el", name: "Grec", text: "Καλή Χρονιά!", say: "Kali Chroniá" },
  { code: "tr", name: "Turc", text: "Yeni Yılınız Kutlu Olsun!" },
  { code: "sq", name: "Albanais", text: "Gëzuar Vitin e Ri!" },
  { code: "sr", name: "Serbe", text: "Срећна Нова година!" },
  { code: "hr", name: "Croate", text: "Sretna Nova godina!" },
  { code: "sl", name: "Slovène", text: "Srečno novo leto!" },
  { code: "bg", name: "Bulgare", text: "Честита Нова година!" },
  { code: "mk", name: "Macédonien", text: "Среќна Нова Година!" },
  { code: "ru", name: "Russe", text: "С Новым годом!", say: "S Novym godom" },
  { code: "uk", name: "Ukrainien", text: "З Новим роком!", say: "Z Novym rokom" },
  { code: "be", name: "Biélorusse", text: "З Новым годам!" },
  { code: "et", name: "Estonien", text: "Head uut aastat!" },
  { code: "lv", name: "Letton", text: "Laimīgu Jauno gadu!" },
  { code: "lt", name: "Lituanien", text: "Laimingų Naujųjų metų!" },
  { code: "ka", name: "Géorgien", text: "გილოცავთ ახალ წელს!", say: "Gilotsavt akhal ts'els" },
  { code: "hy", name: "Arménien", text: "Շնորհավոր Նոր տարի!", say: "Shnorhavor Nor tari" },
  { code: "az", name: "Azéri", text: "Yeni iliniz mübarək!" },
  { code: "kk", name: "Kazakh", text: "Жаңа жыл құтты болсын!" },
  { code: "uz", name: "Ouzbek", text: "Yangi yilingiz qutlug' bo'lsin!" },
  { code: "mn", name: "Mongol", text: "Шинэ жилийн баярын мэнд хүргэе!" },
  { code: "ja", name: "Japonais", text: "明けましておめでとうございます！", say: "Akemashite omedetō gozaimasu" },
  { code: "zh", name: "Chinois", text: "新年快乐！", say: "Xīnnián kuàilè" },
  { code: "ko", name: "Coréen", text: "새해 복 많이 받으세요!", say: "Saehae bok mani badeuseyo" },
  { code: "vi", name: "Vietnamien", text: "Chúc mừng năm mới!" },
  { code: "th", name: "Thaï", text: "สวัสดีปีใหม่!", say: "Sà-wàt-dii pii-mài" },
  { code: "id", name: "Indonésien", text: "Selamat Tahun Baru!" },
  { code: "ms", name: "Malais", text: "Selamat Tahun Baru!" },
  { code: "tl", name: "Filipino", text: "Manigong bagong taon!" },
  { code: "hi", name: "Hindi", text: "नव वर्ष की शुभकामनाएँ!", say: "Nava varṣ kī śubhkāmnāeṁ" },
  { code: "bn", name: "Bengali", text: "শুভ নববর্ষ!", say: "Shubho noboborsho" },
  { code: "ta", name: "Tamoul", text: "புத்தாண்டு வாழ்த்துக்கள்!", say: "Puththāṇḍu vāḻtthukkaḷ" },
  { code: "ar", name: "Arabe", text: "كل عام وأنتم بخير!", say: "Kull ʿām wa antum bikhayr" },
  { code: "he", name: "Hébreu", text: "שנה טובה!", say: "Shanah tovah" },
  { code: "fa", name: "Persan", text: "سال نو مبارک!", say: "Sāl-e no mobārak" },
  { code: "sw", name: "Swahili", text: "Heri ya Mwaka Mpya!" },
  { code: "am", name: "Amharique", text: "መልካም አዲስ ዓመት!", say: "Melkam addis amet" },
  { code: "yo", name: "Yoruba", text: "E ku odun, e ku iyedun!" },
  { code: "zu", name: "Zoulou", text: "Unyaka omusha omuhle!" },
  { code: "ha", name: "Haoussa", text: "Barka da sabuwar shekara!" },
];

const byCode = new Map(LANGUAGES.map((l) => [l.code.toLowerCase(), l]));

export function getLanguage(code) {
  if (!code) return undefined;
  return byCode.get(String(code).toLowerCase());
}

/**
 * Sélectionne `count` vœux aléatoires, sans doublon et en évitant
 * éventuellement un code (celui du vœu principal).
 */
export function pickGreetings(count = 6, excludeCode = null) {
  const pool = LANGUAGES.filter((l) => l.code !== excludeCode);
  const picked = [];
  const used = new Set();
  while (picked.length < Math.min(count, pool.length)) {
    const i = Math.floor(Math.random() * pool.length);
    if (used.has(i)) continue;
    used.add(i);
    picked.push(pool[i]);
  }
  return picked;
}

export function pickRandomLanguage() {
  return LANGUAGES[Math.floor(Math.random() * LANGUAGES.length)];
}
