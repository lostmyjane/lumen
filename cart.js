import { products, colors } from './data.js';

const KEY = 'lumen-cart';
let items = JSON.parse(localStorage.getItem(KEY) || '[]');
const listeners = new Set();

const save = () => {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach(fn => fn(items));
};

export const subscribe = fn => { listeners.add(fn); fn(items); };

export function add(productId, colorId) {
  const found = items.find(i => i.productId === productId && i.colorId === colorId);
  found ? found.qty++ : items.push({ productId, colorId, qty: 1 });
  save();
}

export function change(index, delta) {
  items[index].qty += delta;
  if (items[index].qty < 1) items.splice(index, 1);
  save();
}

export function clear() { items = []; save(); }

export const detailed = () => items.map((i, index) => ({
  ...i, index,
  product: products.find(p => p.id === i.productId),
  color: colors.find(c => c.id === i.colorId)
}));

export const count = () => items.reduce((s, i) => s + i.qty, 0);
export const total = () => detailed().reduce((s, i) => s + i.qty * i.product.price, 0);
