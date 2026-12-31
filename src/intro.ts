const intro = new URLSearchParams(location.search).get('intro')
export const design = intro === 'type' || intro === 'studio' ? intro : 'signature'

// Keep the two alternate layouts in their original mixed-case face.
const firstPair = design === 'signature' ? ['Cinzel', 'Inter'] : ['Inter', 'Cinzel']
export const nameFonts = [...firstPair, 'Anton', 'Bodoni Moda', 'Orbitron']
