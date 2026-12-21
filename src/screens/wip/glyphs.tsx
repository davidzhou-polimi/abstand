import { Icon } from '../../components/Icon'

/* Segni delle schermate WIP: dal 21 dic (giro 24 dei mock) sono le icone del set approvate da
   David (web-app/icone/svg) e quelle già nel repo, non più disegni a mano. */
type P = { size?: number }
const st = { flex: 'none', display: 'block' } as const

export const Tick = ({ size = 20 }: P) => <Icon name="check" size={size} className="glyph" />
export const Chevron = ({ open = false }: { open?: boolean }) => <Icon name={open ? 'chevron-down' : 'chevron-right'} size={20} />
export const Arrow = ({ size = 24 }: P) => <Icon name="arrow-right" size={size} />
export const Back = () => <Icon name="arrow-left" />
export const Close = () => <Icon name="close" />
export const Plus = ({ open = false }: { open?: boolean }) => <Icon name={open ? 'minus' : 'plus'} />
export const Play = ({ size = 18 }: P) => <Icon name="play" size={size} />
export const People = () => <Icon name="challenge" />
export const ExposureGlyph = () => <Icon name="exposure" />
export const Flag = () => <Icon name="challenge" />
export const Lens = () => <Icon name="search" />
void st
