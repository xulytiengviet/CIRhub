// Licensed converter is not bundled. Profile from CVNSS4.0-CIR/src/cvnss.mjs.
import {readFile} from 'node:fs/promises';
import {byteDigest,digest,equal} from './trace.mjs';
import {requireThat,bytesTo27,bytesFrom27} from './math.mjs';
export const ORACLE=Object.freeze({version:'5.0.0-audit-safe',sha256:'8137cdf0949444f5e7cec215befc9391d768701c9dafc5f93adcf3d0e58ba708',size:73091});
const methods={cqn:'fromCqn',cvn:'fromCvn',cvss:'fromCvss'};
let loaded;
export async function loadOracle(path){
  const bytes=await readFile(path);
  requireThat(bytes.length===ORACLE.size&&byteDigest(bytes)===ORACLE.sha256,'licensed converter hash/size mismatch');
  if(!loaded)loaded=(async()=>{
    const old=Object.getOwnPropertyDescriptor(globalThis,'CVNSSConverter');
    try{
      const source=bytes.toString('utf8')+'\nexport default globalThis.CVNSSConverter;\n';
      const {default:api}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
      requireThat(api?.VERSION===ORACLE.version&&['fromCqn','fromCvn','fromCvss','inspectWord','candidatesForWord','audit','selfTest'].every(k=>typeof api[k]==='function'),'oracle API mismatch');
      const a=api.audit(),t=api.selfTest();
      requireThat(t.ok&&t.tests===23&&a.baseRows===758&&a.totalPatchEntries===336&&a.ambiguityGroups===56&&a.criticalCollisionGroups===5&&a.silentReverseOverwrite===0,'oracle conformance failed');
      return api;
    }finally{if(old)Object.defineProperty(globalThis,'CVNSSConverter',old);else delete globalThis.CVNSSConverter;}
  })().catch(e=>{loaded=undefined;throw e;});
  return loaded;
}
function validText(s){
  requireThat(typeof s==='string'&&Buffer.byteLength(s)<=65536&&Buffer.from(s,'utf8').toString('utf8')===s,'invalid Unicode/size');
}
export async function project(path,source,mode){
  validText(source);requireThat(Object.hasOwn(methods,mode),'explicit mode cqn/cvn/cvss required');
  const api=await loadOracle(path),r=api[methods[mode]](source);
  for(const m of Object.keys(methods))validText(r[m]);
  const canonical=api.fromCvss(r.cvss).cqn;validText(canonical);
  const body={schema:'cir.vi.symbol/1',oracle:ORACLE.sha256,mode,source,source_sha256:byteDigest(Buffer.from(source,'utf8')),
    cqn:r.cqn,cvn:r.cvn,cvss:r.cvss,canonical_cqn:canonical,canonical_matches_source:mode==='cqn'?canonical===source:null,
    recovery:'EXACT_SOURCE_SIDECAR',ambiguity:'NOT_RESOLVED_BY_ROUNDTRIP'};
  return {...body,hash:digest(body)};
}
export async function verifyProjection(path,p){
  requireThat(equal(await project(path,p.source,p.mode),p),'projection replay mismatch');return p.source;
}
export async function inspectCode(path,word,mode){
  validText(word);requireThat(['cvn','cvss'].includes(mode)&&/^\p{L}+$/u.test(word),'single code word required');
  const api=await loadOracle(path);return {inspection:api.inspectWord(word,mode),candidates:api.candidatesForWord(word,mode)};
}
export function transportText(s){validText(s);return bytesTo27(Buffer.from(s,'utf8'));}
export function recoverText(a){const b=bytesFrom27(a);return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b);}
