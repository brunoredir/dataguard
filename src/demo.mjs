import { GENERIC_CONFIG } from './audit.mjs';
export { GENERIC_CONFIG };
export const DEMO_TEXT = 'data;hora;peso\n' + [['00', '0'], ['01', '0,3'], ['02', '2,0'], ['03', '2,0'], ['04', '2,0'], ['05', '2,0'], ['06', '0,5'], ['10', '0,6'], ['10', '0,6'], ['09', '0,6'], ['11', '-0,2'], ['12', '21'], ['13', 'erro']].map(([m, v]) => `02/12/2026;08:${m}:00;${v}`).join('\n') + '\n';
export const DEMO_MAPPING = Object.freeze({ mode: 'split', dateCol: 0, timeCol: 1, timestampCol: null, valueCol: 2, dateFormat: 'br', decimal: ',', unit: 'kg' });
export const DEMO_CONFIG = Object.freeze({ ...GENERIC_CONFIG, min: 0, max: 20, jumpUp: 1, jumpDown: 1, gapSeconds: 120, flatSeconds: 180, flatTolerance: .01, resetDaily: true });
export const createDemoFile = () => new File([DEMO_TEXT], 'pesagens_demo.csv', { type: 'text/csv' });
