import test from 'node:test';import assert from 'node:assert/strict';
import {message,validLoad,validCommand,validReport,MAX_BYTES} from '../docs/spikes/renderer-protocol.mjs';
test('versioned synthetic load and bounded commands',()=>{
 const data=new ArrayBuffer(4);
 assert.ok(validLoad(message('load-synthetic',{data})));
 for(const m of [{type:'load-synthetic',data},message('load-synthetic',{data,token:'no'}),message('load-synthetic',{data:new ArrayBuffer(0)}),message('load-synthetic',{data:new ArrayBuffer(MAX_BYTES+1)})])assert.equal(validLoad(m),false);
 assert.ok(validCommand(message('navigate',{seq:1,index:2}),0));
 for(const m of [message('navigate',{seq:1,index:2}),message('navigate',{seq:3,index:2}),message('navigate',{seq:2,index:3}),message('navigate',{seq:2,index:-1}),message('navigate',{seq:2,index:1,extra:0})])assert.equal(validCommand(m,1),false);
});
test('report schema disallows extra data, invalid dimensions and out-of-range page',()=>{
 const d={width:100,height:50},state=message('state',{index:0,fits:true,viewport:d,slide:d});
 assert.ok(validReport(state));assert.ok(validReport(message('navigated',{seq:1,index:2})));
 assert.ok(validReport(message('loaded',{count:3,probes:{parent:true,storage:true,cookie:true,network:true}})));
 for(const m of [{...state,v:2},{...state,index:3},{...state,slide:{width:Infinity,height:1}},{...state,slide:{width:0,height:1}},{...state,secret:'no'},message('loaded',{count:4,probes:{}}),message('navigated',{seq:0,index:1}),message('error',{detail:'no'})])assert.equal(validReport(m),false);
});

test('long synthetic count requires an explicitly pinned 12-page session; default remains three',()=>{
 const probes={parent:true,storage:true,cookie:true,network:true},d={width:100,height:50};
 assert.equal(validReport(message('loaded',{count:12,probes})),false);
 assert.equal(validReport(message('loaded',{count:12,probes}),12),true);
 assert.equal(validReport(message('loaded',{count:3,probes}),12),false);
 assert.equal(validReport(message('state',{index:11,fits:true,viewport:d,slide:d}),12),true);
 assert.equal(validReport(message('state',{index:12,fits:true,viewport:d,slide:d}),12),false);
 assert.equal(validCommand(message('navigate',{seq:2,index:11}),1,12),true);
 assert.equal(validCommand(message('navigate',{seq:2,index:11}),1),false);
 assert.equal(validCommand(message('navigate',{seq:2,index:12}),1,12),false);
 assert.equal(validCommand(message('navigate',{seq:2,index:0}),1,100),false);
 assert.equal(validReport(message('error'),100),false);
});
