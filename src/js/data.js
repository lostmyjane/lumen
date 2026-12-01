export const colors = [
  { id: 'amber',  name: 'Янтарь', hex: '#ffb347' },
  { id: 'violet', name: 'Фиолет', hex: '#a78bfa' },
  { id: 'cyan',   name: 'Аква',   hex: '#38e1ff' },
  { id: 'rose',   name: 'Роза',   hex: '#ff5c8a' }
];

export const products = [
  { id: 'orb',    name: 'Orb',    shape: 'orb',    price: 7900,  desc: 'Круглый настольный светильник с мягким рассеянным светом.' },
  { id: 'arc',    name: 'Arc',    shape: 'arc',    price: 9400,  desc: 'Полукруглый ночник для спальни с режимом рассвета.' },
  { id: 'pillar', name: 'Pillar', shape: 'pillar', price: 12900, desc: 'Высокий напольный светильник для атмосферы в гостиной.' }
];

export const money = n => n.toLocaleString('ru-RU') + ' ₽';
