<script>
import { h } from 'vue'

// Static line icons per project route.
const ICONS = {
  'laravel-cart': { d: ['M3 4h2l2.4 11h10.2l2-8H6.2', 'M9 19.5a1.3 1.3 0 1 0 0.01 0', 'M17 19.5a1.3 1.3 0 1 0 0.01 0'] },
  'laravel-webex': { d: ['M3 7h11v10H3z', 'M14 11l6-3v8l-6-3'], dot: [6.5, 10] },
  'laravel-fatture-in-cloud-v2': { d: ['M6 3h9l4 4v14H6z', 'M15 3v4h4'], lines: [[9, 11, 16], [9, 14, 16], [9, 17, 13]] },
  'laravel-aruba-sms': { d: ['M4 5h16v11H9l-4 4v-4H4z'], dots: [[9, 10.5], [12, 10.5], [15, 10.5]] },
  'laravel-mongo-auto-sync': { d: ['M20 12a8 8 0 0 1-13.7 5.7', 'M4 12a8 8 0 0 1 13.7-5.7', 'M17.7 3v3.3h-3.3', 'M6.3 21v-3.3h3.3'] },
  'laravel-bank-of-italy': { d: ['M4 8h15', 'M16 5l3 3-3 3', 'M20 16H5', 'M8 13l-3 3 3 3'] },
  'odps-validator': { d: ['M6 3h9l4 4v14H6z', 'M15 3v4h4'], check: 'M9 14l2 2 4-4' },
  'braintree-vue3': { d: ['M3 6h18v12H3z', 'M3 10h18'], bar: true },
  'vue3-burger-menu': { lines: [[5, 7, 19], [5, 12, 19], [5, 17, 19]] },
  'spid-laravel-trentino': { d: ['M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z', 'M12 9.5a1.6 1.6 0 1 0 0.01 0', 'M12 11.5v3'] },
  'filament-spid': { d: ['M3 5h18v14H3z', 'M3 9h18', 'M12 12a1.8 1.8 0 1 0 0.01 0', 'M8.8 17.2c.7-1.5 1.8-2.2 3.2-2.2s2.5.7 3.2 2.2'] },
  'image-puzzle': { d: ['M4 4h7v4.2a1.6 1.6 0 1 0 0 3.6V16H4z', 'M13 4h7v12h-4.2a1.6 1.6 0 1 0-3.6 0H13z', 'M4 18h16'] },
  'laravel-email-chef': { d: ['M3 6h18v12H3z', 'M3 7l9 6 9-6', 'M15.5 15.5h4'], dot: [17.5, 15.5] },
  pgr_dmmsy: { d: ['M5 18L10 8L16 14L19 5'], nodes: [[5, 18], [10, 8], [16, 14], [19, 5]] },
  'filament-mongodb': { d: ['M3 5h18v14H3z', 'M3 9h18', 'M12 11c1.9 1.6 1.9 3.6 0 5.2c-1.9-1.6-1.9-3.6 0-5.2z', 'M12 14v3.4'] },
  'laravel-mapserver': { d: ['M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z', 'M9 4v14', 'M15 6v14'] },
  'php-shapefile': { d: ['M5 7L14 4L20 12L13 20L4 16z'], nodes: [[5, 7], [14, 4], [20, 12], [13, 20], [4, 16]] },
  'aws-blockchain-laravel': { d: ['M3 9h6v6H3z', 'M15 9h6v6h-6z', 'M9 12h6'] },
  'laravel-fatture-in-cloud': { d: ['M6 3h9l4 4v14H6z', 'M15 3v4h4', 'M9.5 11.5l5 5', 'M14.5 11.5l-5 5'] },
}
const C = '#22706b'

export default {
  props: { slug: { type: String, required: true } },
  setup: props => () => {
    const s = ICONS[props.slug]
    if (!s) return null
    return h('svg', {
      class: 'project-icon', width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: C,
      'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
    }, [
      ...(s.d || []).map(d => h('path', { d })),
      ...(s.lines || []).map(([x1, y, x2]) => h('path', { d: `M${x1} ${y}H${x2}` })),
      ...[...(s.dot ? [s.dot] : []), ...(s.dots || [])].map(([cx, cy]) => h('circle', { cx, cy, r: 1.2, fill: C, stroke: 'none' })),
      ...(s.check ? [h('path', { d: s.check })] : []),
      ...(s.bar ? [h('path', { d: 'M6 14.5h4', 'stroke-width': 2.2 })] : []),
      ...(s.nodes || []).map(([cx, cy]) => h('circle', { cx, cy, r: 1.6, fill: '#fff' })),
    ])
  },
}
</script>
