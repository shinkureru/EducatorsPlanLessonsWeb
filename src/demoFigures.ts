// Only fixed, app-authored SVGs, never arbitrary Markdown SVG or URLs.
const diagrams={
 space:{title:'閱讀角｜空間與動線',labels:['入口','閱讀座位','安靜區'],art:'<rect x="58" y="116" width="684" height="250" rx="18" fill="#e1ece8" stroke="#557d76" stroke-width="3"/><rect x="80" y="140" width="180" height="90" rx="12" fill="#a8c6d7"/><rect x="300" y="140" width="200" height="90" rx="12" fill="#d6c7e6"/><rect x="540" y="140" width="180" height="90" rx="12" fill="#b8d6c3"/><path d="M95 292H690" stroke="#526b85" stroke-width="22" stroke-linecap="round" stroke-dasharray="15 13"/><path d="M660 268L710 292L660 316" fill="none" stroke="#526b85" stroke-width="8"/>'},
 evidence:{title:'閱讀研究｜論證三階段',labels:['提出主張','找到證據','檢驗推論'],art:'<rect x="65" y="155" width="180" height="130" rx="22" fill="#b9d4e5"/><rect x="310" y="155" width="180" height="130" rx="22" fill="#b8d9cc"/><rect x="555" y="155" width="180" height="130" rx="22" fill="#d9cbea"/><path d="M253 220H300M498 220H545" stroke="#586b85" stroke-width="8"/><circle cx="155" cy="220" r="30" fill="#eff7fb"/><path d="M365 204H435M365 225H425M365 246H414" stroke="#42645e" stroke-width="7"/><path d="M603 218L631 247L684 191" stroke="#665a85" stroke-width="10" fill="none"/>'},
 story:{title:'影像敘事｜三格分鏡',labels:['遠景：場域','中景：行動','近景：細節'],art:'<rect x="55" y="142" width="210" height="153" rx="12" fill="#bcd5e4"/><path d="M70 280L140 185L195 250L250 205V280Z" fill="#779ca0"/><rect x="295" y="142" width="210" height="153" rx="12" fill="#c5dbcb"/><circle cx="400" cy="190" r="25" fill="#536f83"/><path d="M400 217V277M365 245H435" stroke="#536f83" stroke-width="15"/><rect x="535" y="142" width="210" height="153" rx="12" fill="#d9cbe9"/><rect x="588" y="172" width="102" height="95" rx="8" fill="#f6f0e9" stroke="#6f6289" stroke-width="5"/><path d="M603 198H675M603 220H675M603 242H650" stroke="#6f6289" stroke-width="5"/>'},
 timeline:{title:'教學節奏｜50 分鐘',labels:['導入 10','閱讀 20','討論 15','收束 5'],art:'<rect x="65" y="160" width="134" height="100" rx="16" fill="#9abed2"/><rect x="199" y="160" width="268" height="100" fill="#a3cdbb"/><rect x="467" y="160" width="201" height="100" fill="#c5b3e0"/><rect x="668" y="160" width="67" height="100" rx="12" fill="#e5bc94"/>'},
 reflection:{title:'課後回饋｜虛構資料',labels:['主張辨識','證據引用','反方回應'],art:'<path d="M110 125V350H720" stroke="#667787" stroke-width="4" fill="none"/><rect x="165" y="155" width="110" height="195" rx="9" fill="#9abed2"/><rect x="345" y="205" width="110" height="145" rx="9" fill="#a3cdbb"/><rect x="525" y="245" width="110" height="105" rx="9" fill="#c5b3e0"/>'}
} as const;
const generated=new Map<string,string>();
export function demoFigure(url:string){
 const key=url.slice('demo-figure:'.length);
 if(!url.startsWith('demo-figure:')||!Object.hasOwn(diagrams,key))return '';
 const cached=generated.get(key);if(cached)return cached;
 const d=diagrams[key as keyof typeof diagrams],n=d.labels.length;
 const labels=d.labels.map((label,i)=>'<text x="'+(60+(i+.5)*680/n)+'" y="405" font-size="23" text-anchor="middle">'+label+'</text>').join('');
 const image='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" rx="22" fill="#f1f5f4"/><g fill="#233d4a" font-family="sans-serif"><text x="40" y="60" font-size="30" font-weight="bold">'+d.title+'</text><text x="40" y="90" font-size="18">LESSON STUDIO · 自製教學示意</text>'+d.art+labels+'</g></svg>');
 generated.set(key,image);return image;
}
