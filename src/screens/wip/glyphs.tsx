/* Segni delle schermate WIP, copiati dai mock del decisore «Settimana del programma»
   (tratto 1,5, angoli vivi come il set del Brand book). */
type P = { size?: number }

export const Tick = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none', display: 'block' }}>
    <path d="M5 12.5L10 17.5L19 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Chevron = ({ open = false }: { open?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}>
    <path d={open ? 'M6 9L12 15L18 9' : 'M9 6L15 12L9 18'} fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Arrow = ({ size = 24 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}>
    <path d="M16.5254 14.1417C17.1788 13.5125 16.7916 12.7381 16.0414 12.7381H3.19122V11.2377H16.0414C16.7674 11.2377 17.1546 10.5117 16.5254 9.8825L12.0484 5.5507L13.0648 4.5343L20.8088 11.9879L13.089 19.4657L12.0484 18.4735L16.5254 14.1417Z" fill="currentColor" />
  </svg>
)

export const Back = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 6L4 12L10 18M4 12H20" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Close = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 5L19 19M19 5L5 19" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Plus = ({ open = false }: { open?: boolean }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d={open ? 'M5 12H19' : 'M12 5V19M5 12H19'} fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Play = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5v14l11-7z" fill="currentColor" />
  </svg>
)

export const People = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <rect x="5.5" y="4.5" width="6" height="6" rx="2.4" />
    <path d="M3.25 19.5V17.6A3.85 3.85 0 0 1 7.1 13.75H9.9A3.85 3.85 0 0 1 13.75 17.6V19.5" />
    <rect x="13.5" y="4.5" width="6" height="6" rx="2.4" />
    <path d="M16 13.75H16.9A3.85 3.85 0 0 1 20.75 17.6V19.5" />
  </svg>
)

export const ExposureGlyph = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4.75" y="2.75" width="14.5" height="18.5" strokeWidth="1.5" stroke="currentColor" />
    <path d="M10 8.75L15.5 12L10 15.25V8.75Z" fill="currentColor" />
  </svg>
)

export const Flag = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5.75 21V3.75H18.25L15.5 8L18.25 12.25H5.75" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Lens = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M10.5 17.25a6.75 6.75 0 1 0 0-13.5 6.75 6.75 0 0 0 0 13.5ZM15.25 15.25 20.5 20.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)
