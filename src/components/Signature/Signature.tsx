import './Signature.css'

// Draw the @ and the flourish as one continuous pen stroke.
const at = 'M38 23C34 15 24 20 21 29C18 39 29 41 35 31L40 19C37 27 31 42 43 37C54 32 57 14 45 9C32 3 12 15 8 30C3 47 15 55 31 51C37 50 42 47 46 44'
const flourish = 'C54 38 61 31 66 30C73 29 55 49 63 45C72 40 81 30 85 31C89 32 76 46 83 43C90 40 100 29 102 33C104 37 89 47 105 42Q116 38 132 37'

export function Signature({ plain = false }: { plain?: boolean }) {
  return (
    <svg
      className="signature"
      aria-hidden="true"
      viewBox={plain ? '0 0 60 60' : '0 0 138 60'}
      fill="none"
      stroke="currentColor"
      strokeWidth="4.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={plain ? at : at + flourish} pathLength="1" />
    </svg>
  )
}
