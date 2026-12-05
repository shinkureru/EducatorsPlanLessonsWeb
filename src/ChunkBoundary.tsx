import {Component} from 'react';
import type {ReactNode} from 'react';
export default class ChunkBoundary extends Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?<div className="lesson-error" role="alert">功能載入失敗，請確認網路。<button className="secondary" onClick={()=>{if(window.confirm('重新整理可能失去尚未儲存的草稿，確定繼續？'))window.location.reload();}}>重新整理</button></div>:this.props.children;}}
