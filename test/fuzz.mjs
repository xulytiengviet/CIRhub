import assert from 'node:assert/strict';
import {execute,verify,fixture} from '../src/runtime.mjs';
import {packStream,unpackStream} from '../src/math.mjs';
let state=0x12345678;const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
for(let i=0;i<10000;i++){
 const f=fixture();f.raw.samples=Array.from({length:1+next()%24},()=>Number(next()%201)-100);
 f.policy.budget_uv=next()%1001;const r=execute(f.raw,f.policy);assert.equal(verify(r,r.root).replay,true);
 const a=Array.from({length:next()%32},()=>next()%3-1);assert.deepEqual(unpackStream(packStream(a)),a);
 if(r.decision.status==='ACCEPT')assert.ok(r.stages.find(x=>x.pass==='quantize').output.max_error_uv<=f.policy.budget_uv);
}
console.log('10000 deterministic synthetic property cases passed; not scientific validation');
