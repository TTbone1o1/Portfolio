const rotation = { left: 180, right: 0, down: 90, outward: -45 }

export function Arrow({ direction = 'right' }: { direction?: keyof typeof rotation }) {
  return (
    <svg
      aria-hidden="true"
      width="1.4em"
      height="1.4em"
      viewBox="0 0 26 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M2 13h22M15 4l9 9-9 9" transform={`rotate(${rotation[direction]} 13 13)`} />
    </svg>
  )
}
