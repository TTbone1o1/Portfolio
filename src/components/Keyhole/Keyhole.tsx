import './Keyhole.css'

const shape = 'M82 0a82 82 0 0 1 30.9 157.9L139 278H25l26.1-120.1A82 82 0 0 1 82 0Z'
// The outer path covers the panel. Even-odd fill cuts the same keyhole out of it.
const cover = 'M-6000 -3000H6000V3000H-6000Z'

export function Keyhole({ opening = false }: { opening?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 164 278"
      className={opening ? 'keyhole-opening' : undefined}
    >
      <path fillRule="evenodd" d={opening ? cover + shape : shape} />
    </svg>
  )
}
