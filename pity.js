// Edit these lists if HoYoverse adds new standard 5-stars.
const STANDARD_CHARACTERS = ['Jean','Diluc','Qiqi','Mona','Keqing','Tighnari','Dehya','Yumemizuki Mizuki'];
const STANDARD_WEAPONS = ["Amos' Bow",'Aquila Favonia','Lost Prayer to the Sacred Winds','Primordial Jade Winged-Spear','Skyward Atlas','Skyward Blade','Skyward Harp','Skyward Pride','Skyward Spine',"Wolf's Gravestone"];

const BANNERS = [
  { type: '301', name: 'Character Event', soft: 74, hard: 90, standard: STANDARD_CHARACTERS },
  { type: '302', name: 'Weapon Event', soft: 63, hard: 80, standard: STANDARD_WEAPONS },
  { type: '200', name: 'Standard', soft: 74, hard: 90 },
  { type: '500', name: 'Chronicled Wish', soft: 74, hard: 90 }
];

// list is newest first, as the API returns it
function analyse(list, banner) {
  let pity = 0, pity4 = 0, found = false, guaranteed = false;
  const fives = [];
  for (const w of [...list].reverse()) {
    pity++; pity4++;
    if (w.rank_type === '4') pity4 = 0;
    if (w.rank_type !== '5') continue;
    let result = '';
    if (banner.standard) {
      const lost = banner.standard.includes(w.name);
      // before the first 5-star in history we can't know if it was guaranteed
      result = lost ? 'standard' : guaranteed ? 'guaranteed' : found ? 'won' : 'featured';
      guaranteed = lost;
    }
    fives.unshift({ name: w.name, pity, result });
    pity = 0; found = true;
  }
  let next = '';
  if (banner.standard) {
    next = !found ? 'Guarantee status unknown (no 5★ in history)'
      : guaranteed ? 'Next 5★: featured GUARANTEED'
      : banner.type === '301' ? 'Next 5★: 50/50' : 'Next 5★: 75/25';
  }
  return { pity, pity4, found, fives, next, total: list.length };
}
if (typeof module !== 'undefined') module.exports = { BANNERS, analyse };
