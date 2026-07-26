import Config from '../config';

export function isProductionAppEnv(): boolean {
  return Config.APP_ENV === 'prod';
}
