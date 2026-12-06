import {demoFigure} from './demoFigures';
export default function DemoOverview(){return <section className="glass-section"><div className="section-heading"><h2>本週備課紀錄</h2><span>高三 · 虛構資料</span></div><img className="demo-figure" src={demoFigure('demo-figure:space')} alt="自製閱讀角教學示意" width={800} height={450} loading="lazy"/><p>專題閱讀與研究：已準備雙文本、分鏡及學習單；下一節課討論主張與證據。請由各功能清單查看完整內容。</p></section>;}
