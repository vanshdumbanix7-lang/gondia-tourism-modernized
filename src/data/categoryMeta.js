// Static route/label config for the three fixed tourism categories. This
// is app structure (page routes, emoji, labels), not editable content, so
// it stays in the codebase rather than the database — places themselves
// (see src/api/places.js) are what the admin panel manages.
export const CATEGORY_META = {
  waterfalls: { label: 'Waterfalls', link: '/waterfall', emoji: '💧' },
  'nature-wildlife': { label: 'Rich Nature and Wildlife', link: '/nature-wildlife', emoji: '🌿' },
  funparks: { label: 'Family Fun & Fun Parks', link: '/funparks', emoji: '🎢' },
}
