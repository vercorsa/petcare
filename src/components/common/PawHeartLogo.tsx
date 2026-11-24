interface Props {
  className?: string
}

export function PawHeartLogo({ className }: Props) {
  return (
    <svg
      viewBox="0 0 40 44"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="PetCare logo"
    >
      {/* Toe pads */}
      <ellipse cx="7"  cy="12" rx="5" ry="5.5" />
      <ellipse cx="15" cy="5"  rx="5" ry="5.5" />
      <ellipse cx="25" cy="5"  rx="5" ry="5.5" />
      <ellipse cx="33" cy="12" rx="5" ry="5.5" />

      {/* Heart-shaped main pad */}
      <path d="M20 43 C20 43 6 34 6 26 C6 21 9.5 18 14 18 C16.5 18 19 19.5 20 21.5 C21 19.5 23.5 18 26 18 C30.5 18 34 21 34 26 C34 34 20 43 20 43Z" />
    </svg>
  )
}
