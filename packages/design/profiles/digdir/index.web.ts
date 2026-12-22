import { setTooltipClass } from '../_shared/tooltip/index.web.js';
// Built from the profile's CSS, so run `pnpm build` before `pnpm typecheck`.
import { styles } from './styles.js';

export * from '@digdir/designsystemet-web';

setTooltipClass(styles['ds-tooltip']);
