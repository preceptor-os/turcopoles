import { appIconImage, appTile, useAppIcon } from '../appIcon'
import { CROSS } from '../../../shared/logo'

/** The Beaucéant. Black over white, the cross across both. */
export function MarkPaths() {
  return (
    <>
      <rect width="64" height="32" fill="#13161D" />
      <rect y="32" width="64" height="32" fill="#E7EDF4" />
      <path fill="#C81D2A" d={CROSS} />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" fill="none" stroke="#8A93A2" strokeWidth="1.5" />
    </>
  )
}

export function TemplarMark({ size = 28, className = '', testId }: { size?: number; className?: string; testId?: string }) {
  return (
    <svg data-testid={testId} role="img" aria-label="Turcopoles" width={size} height={size} viewBox="0 0 64 64" className={`shrink-0 ${className}`}>
      <MarkPaths />
    </svg>
  )
}

/** The Turcopoles mark. */
export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return <TemplarMark size={size} className={className} testId="logo" />
}

/** The mark with the name next to it. Sized by its height. */
export function Wordmark({ height = 32 }: { height?: number }) {
  return (
    <svg data-testid="wordmark" role="img" aria-label="Turcopoles" height={height} width={height * 360 / 64} viewBox="0 0 360 64" className="shrink-0">
      <MarkPaths />
      <text x="76" y="42" className="fill-[#1C1C1E] dark:fill-[#F2F2F3]" fontFamily="system-ui, sans-serif" fontSize="32" fontWeight="650">Turcopoles</text>
    </svg>
  )
}

/** The app tile on Turcopoles's cards follows the icon picked in Settings. Onboarding keeps the standard one: nothing is picked yet. */
export function AppIcon({ className, onboarding = false }: { className: string; onboarding?: boolean }) {
  const icon = useAppIcon()
  const light = onboarding ? appIconImage('mac-default') : appTile(icon, false), dark = onboarding ? light : appTile(icon, true)
  return <picture className={className}>
    {dark !== light && <source media="(prefers-color-scheme: dark)" srcSet={dark} />}
    <img src={light} alt="" className="size-full" />
  </picture>
}
