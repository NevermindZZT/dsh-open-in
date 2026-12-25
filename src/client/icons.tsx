import type { SVGProps } from 'react'

/** Private SVGs avoid the renamed size-specific DSH icon exports in 0.3. */
export type IconProps = SVGProps<SVGSVGElement>
function icon(path: string) {
  return function Icon(props: IconProps) {
    return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" {...props}><path d={path} /></svg>
  }
}
export const IconCodeOutline16 = icon('M5 4 1 8l4 4m6-8 4 4-4 4M9 2 7 14')
export const IconFolderOpenOutline16 = icon('M1 13V3h5l2 2h6v3M1 13l2-5h12l-2 5Z')
export const IconPlayOutline16 = icon('m5 2 8 6-8 6Z')
export const IconRightUpOutline16 = icon('M4 12 12 4M4 4h8v8')
export const IconChevronDownOutline14 = icon('m3 6 5 5 5-5')
