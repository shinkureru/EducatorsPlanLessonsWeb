// Pure route metadata. Importable by the shell without loading API clients or Demo records.
export type Kind='calendar'|'template'|'worksheet'|'idea'|'reflection';
export const plannerPages:{kind:Kind;path:string;label:string;starter:string}[]=[
 {kind:'calendar',path:'/calendar',label:'課程',starter:'## 課程安排\n\n## 備課事項'},
 {kind:'template',path:'/templates',label:'範本',starter:'## 教學目標\n\n## 教材準備\n\n## 課堂流程\n\n## 成果檢核\n\n## 課後反思'},
 {kind:'worksheet',path:'/worksheets',label:'學習單／活動',starter:'## 活動目標\n\n## 引導問題\n\n## 練習任務\n\n## 教師備註'},
 {kind:'idea',path:'/ideas',label:'靈感／提示詞',starter:'## 使用情境\n\n## 備課清單（選用）\n- [ ] 找舊教材\n- [ ] 核對資料與來源\n- [ ] 完成 PPT\n\n## GPT 提示詞\n\n## 延伸想法'},
 {kind:'reflection',path:'/reflection',label:'教學反思',starter:'## 課程觀察\n\n## 有效的教學方法\n\n## 待改善事項\n\n## 下次調整（不記錄學生個資）'}
];
