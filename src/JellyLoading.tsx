export default function JellyLoading({label='載入中…',floating=false}:{label?:string;floating?:boolean}){
 return <div className={floating?'jelly-loading jelly-overlay':'jelly-loading jelly-inline'} role="status" aria-live="polite"><div className="jelly-loading-card"><span className="jelly-orbit" aria-hidden="true"><i/><i/><i/></span><span>{label}</span></div></div>;
}
