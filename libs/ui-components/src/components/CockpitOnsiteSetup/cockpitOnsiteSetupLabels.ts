import type { CockpitOnsiteSetupValues } from './types';

export const getEffectiveDeviceAlias = (values: CockpitOnsiteSetupValues): string =>
  values.aliasMode === 'hostname' ? values.hostname.trim() : values.deviceAlias.trim();
