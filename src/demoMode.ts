// Build-time environment only; query parameters and localStorage cannot enable demo mode.
export const demo=import.meta.env.DEV||import.meta.env.MODE==='demo';
export const publicDemo=import.meta.env.MODE==='demo';

export const staging=import.meta.env.MODE==='staging';
