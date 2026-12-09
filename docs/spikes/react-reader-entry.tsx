// QA-only React mount. No production imports or arbitrary private content.
import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import SyntheticPresentationReader from '../../src/features/presentation/SyntheticPresentationReader';
const root=document.getElementById('root')!;
const fixtures=JSON.parse(root.dataset.fixtures!);
const candidate=root.dataset.candidate==='true',long=root.dataset.long==='true';
type Fixture='zh-teaching'|'zh-teaching-4x3'|'candidate-wide'|'candidate-classic'|'candidate-long-wide'|'candidate-long-classic';
function App(){
 const [fixture,setFixture]=useState<Fixture|null>(null);
 return <main><h1>合成簡報閱讀器驗收</h1><button id="open-wide" onClick={()=>setFixture(long?'candidate-long-wide':candidate?'candidate-wide':'zh-teaching')}>開啟 16:9</button><button id="open-classic" onClick={()=>setFixture(long?'candidate-long-classic':candidate?'candidate-classic':'zh-teaching-4x3')}>開啟 4:3</button>{fixture&&<SyntheticPresentationReader config={{fixture,sha256:fixtures[fixture],rendererUrl:root.dataset.renderer!}} onClose={()=>setFixture(null)}/>}</main>;
}
createRoot(root).render(<App/>);
