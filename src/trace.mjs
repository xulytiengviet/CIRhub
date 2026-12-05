import {createHash} from 'node:crypto';
import {requireThat,integer} from './math.mjs';
// CIR-CJSON/1: sorted JS UTF-16 keys, JSON strings, safe integer numbers only.
// Not RFC 8785. Binary/floating-point data must be explicitly encoded.
export function canonical(x,depth=0){
  requireThat(depth<=32,'canonical depth');
  if(x===null||typeof x==='boolean'||typeof x==='string')return JSON.stringify(x);
  if(typeof x==='number')return JSON.stringify(integer(x));
  if(Array.isArray(x)){
    requireThat(Object.keys(x).length===x.length,'sparse or augmented array');
    return '['+Array.from(x,v=>canonical(v,depth+1)).join(',')+']';
  }
  requireThat(x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype,'plain JSON object required');
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k],depth+1)).join(',')+'}';
}
export function digest(x){return createHash('sha256').update(canonical(x),'utf8').digest('hex');}
export function byteDigest(bytes){return createHash('sha256').update(bytes).digest('hex');}
export function equal(a,b){return canonical(a)===canonical(b);}
export function node(pass,input,output,params,contract,previous=null){
  const body={schema:'cir.trace/1',pass,input_hash:digest(input),output_hash:digest(output),params,contract,previous};
  return {...body,hash:digest(body)};
}
