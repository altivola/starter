// A quiet backdrop for the sign-in page: snowy hills, falling snow by day and stars by night.
const dots = [
  [8, 12, 2],
  [18, 30, 1.5],
  [27, 8, 2.5],
  [36, 22, 1.5],
  [47, 14, 2],
  [58, 6, 1.5],
  [66, 26, 2.5],
  [74, 11, 1.5],
  [83, 20, 2],
  [92, 9, 1.5],
  [13, 44, 1.5],
  [88, 40, 2],
] as const

export function LoginScene() {
  return (
    <div aria-hidden="true" className="login-scene pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {dots.map(([x, y, size], index) => (
        <span
          key={`${x}-${y}`}
          className="login-dot"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size * 2,
            height: size * 2,
            animationDelay: `${(index % 6) * -1.7}s`,
          }}
        />
      ))}
      <svg
        className="absolute inset-x-0 bottom-0 h-[38vh] min-h-56 w-full"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="login-hill-back" d="M0 170 C220 90 420 120 620 150 S1040 70 1440 130 V320 H0 Z" />
        <path className="login-hill-front" d="M0 240 C260 180 520 210 760 230 S1180 170 1440 210 V320 H0 Z" />
      </svg>
    </div>
  )
}
