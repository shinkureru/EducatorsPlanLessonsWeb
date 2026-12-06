// One timestamp represents one rendering opportunity, even if headless Chromium reports it twice.
export function summarizeFrames(timestamps){
 if(!Array.isArray(timestamps)||timestamps.some(t=>typeof t!=='number'||!Number.isFinite(t)))throw Error('invalid frame timestamp');
 const frames=[];let duplicateTimestamps=0;
 for(const t of timestamps){if(frames.length&&t===frames.at(-1)){duplicateTimestamps++;continue;}frames.push(t);}
 const gaps=frames.slice(1).map((t,i)=>t-frames[i]),sorted=gaps.slice().sort((a,b)=>a-b);
 return {frames:gaps.length,duplicateTimestamps,nonIncreasing:gaps.filter(x=>x<=0).length,medianMs:Math.round(sorted[Math.floor(gaps.length/2)]||0),p95Ms:Math.round(sorted[Math.max(0,Math.ceil(.95*gaps.length)-1)]||0),over50ms:gaps.filter(x=>x>50).length,maxMs:Math.round(Math.max(0,...gaps))};
}
