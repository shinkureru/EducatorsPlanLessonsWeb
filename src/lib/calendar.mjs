// Civil dates are calendar labels, never UTC instants.
export function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'2000-01-01'||s>'2099-12-31')return false;
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;
}
export function addDays(s,n){const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
// Modern Taiwan civil dates (2000–2099) use UTC+8, independent of host time zone.
export function taiwanDay(d=new Date()){return new Date(d.getTime()+8*3600000).toISOString().slice(0,10);}
export function todayLocal(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
export function weekStart(s){const day=new Date(s+'T00:00:00Z').getUTCDay();return addDays(s,-((day+6)%7));}
export function calendarPeriodAnchor(s,mode){return mode==='week'?weekStart(s):s.slice(0,7)+'-01';}
export function calendarRange(s,mode){
 const start=mode==='week'?weekStart(s):weekStart(s.slice(0,7)+'-01');
 const count=mode==='week'?7:42;
 const dates=Array.from({length:count},(_,i)=>addDays(start,i));
 return {dates,from:dates[0],to:dates[count-1]};
}
export function shiftPeriod(s,mode,delta){if(mode==='week')return addDays(s,delta*7);const d=new Date(s.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);return d.toISOString().slice(0,10);}
