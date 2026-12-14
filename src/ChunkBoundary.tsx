import {Component} from 'react';
import type {ReactNode} from 'react';
import {useConfirm} from './Confirmation';
function ReloadButton(){const ask=useConfirm();return <button className="secondary" onClick={async()=>{if(await ask({title:'重新整理頁面？',message:'尚未儲存的草稿可能遺失，建議先匯出內容。',confirmLabel:'重新整理',danger:true}))window.location.reload();}}>重新整理</button>;}
export default class ChunkBoundary extends Component<{children:ReactNode;fallbackContent?:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?<><div className="lesson-error" role="alert">功能載入失敗，請確認網路。<ReloadButton/></div>{this.props.fallbackContent}</>:this.props.children;}}
