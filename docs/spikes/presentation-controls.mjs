export function stepSlide(index,delta,count){if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(index)||!Number.isSafeInteger(delta))throw new RangeError('Invalid slide state');return Math.min(count-1,Math.max(0,index+delta));}
export function keyboardDelta(key){return ['ArrowRight','ArrowDown','PageDown',' '].includes(key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(key)?-1:0;}
