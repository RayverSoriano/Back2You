// Demo photography for the portal. Seed items rarely carry an uploaded photo,
// so listings fall back to a representative campus-life image.
// Every consumer hides the <img> on error and keeps the gradient fallback.

const img = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`

export const CAMPUS_PHOTO = img('photo-1562774053-701939374585', 1400)
export const UNION_PHOTO = img('photo-1523050854058-8df90110c9f1', 1400)

const BY_CATEGORY = {
  Electronics: img('photo-1600294037681-c80b4cb5b434'),
  Accessories: img('photo-1553062407-98eeb64c6a62'),
  'Bottle / Container': img('photo-1602143407151-7111542de6e8'),
  Books: img('photo-1512820790803-83ca734da794'),
  Clothing: img('photo-1556821840-3a63f95609a7'),
  Phone: img('photo-1511707171634-5f897ff02aa9'),
  Wallet: img('photo-1627123424574-724758594e93'),
  'ID / Keys': img('photo-1582139329536-e7284fece509'),
}

// A few demo reports get a closer match than their category photo.
const BY_ITEM = {
  102: img('photo-1600294037681-c80b4cb5b434'), // AirPods case
  103: img('photo-1556821840-3a63f95609a7'), // hoodie
  104: img('photo-1511499767150-a48a237f0083'), // glasses
  105: img('photo-1590874103328-eac38a683ce7'), // tote bag
  106: img('photo-1587145820266-a5951ee6f620'), // calculator
  107: img('photo-1582139329536-e7284fece509'), // keys
  108: img('photo-1602143407151-7111542de6e8'), // bottle
  109: img('photo-1556821840-3a63f95609a7'), // hoodie
  110: img('photo-1553062407-98eeb64c6a62'), // backpack
  111: img('photo-1602143407151-7111542de6e8'), // bottle
  112: img('photo-1511707171634-5f897ff02aa9'), // phone
  114: img('photo-1553062407-98eeb64c6a62'), // laptop sleeve
}

/** A stable, representative photo for an item (uploaded photo wins). */
export function photoForItem(item) {
  if (!item) return null
  if (item.photo) return item.photo
  if (BY_ITEM[item.id]) return BY_ITEM[item.id]
  if (item.category === 'Other') return null
  return BY_CATEGORY[item.category] || null
}

/** Hide a broken remote image so the gradient + icon fallback shows through. */
export function hideOnError(e) {
  e.currentTarget.style.display = 'none'
}
