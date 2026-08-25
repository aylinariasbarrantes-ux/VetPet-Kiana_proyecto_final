export function LogoVetPet({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="var(--color-teal-700)" />
      <circle cx="24" cy="24" r="23" fill="url(#vetpet-gradient)" />
      <defs>
        <linearGradient id="vetpet-gradient" x1="2" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--color-teal-600)" />
          <stop offset="1" stopColor="var(--color-teal-900)" />
        </linearGradient>
      </defs>
      {/* Cruz clínica */}
      <rect x="21" y="12" width="6" height="16" rx="1.5" fill="var(--color-mint-100)" />
      <rect x="16" y="17" width="16" height="6" rx="1.5" fill="var(--color-mint-100)" />
      {/* Huella */}
      <g fill="var(--color-mint-400)">
        <ellipse cx="16" cy="33" rx="2.6" ry="3.2" />
        <ellipse cx="21.5" cy="30.5" rx="2.2" ry="2.8" />
        <ellipse cx="26.5" cy="30.5" rx="2.2" ry="2.8" />
        <ellipse cx="32" cy="33" rx="2.6" ry="3.2" />
        <path d="M24 34c3.5 0 6.5 1.6 6.5 4.2 0 1.9-1.8 2.8-3.6 2.3-1.6-.5-2-1.3-2.9-1.3s-1.3.8-2.9 1.3c-1.8.5-3.6-.4-3.6-2.3 0-2.6 3-4.2 6.5-4.2z" />
      </g>
    </svg>
  )
}
