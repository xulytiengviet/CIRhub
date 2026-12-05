// Mathematical indices, not the CVNSS4.0 alphabet.
export function requireThat(condition, message) { if (!condition) throw new Error(message); }
export function integer(x, min=Number.MIN_SAFE_INTEGER, max=Number.MAX_SAFE_INTEGER) {
  requireThat(Number.isSafeInteger(x) && x>=min && x<=max && !Object.is(x,-0), 'integer out of range'); return x;
}
export function exactNumber(x) { return integer(Number(x)); }
export function trit(x) { return integer(x,-1,1); }
export function pack27(a) {
  requireThat(Array.isArray(a) && a.length===3,'three trits required');
  return 13+9*trit(a[0])+3*trit(a[1])+trit(a[2]);
}
export function unpack27(n) {
  integer(n,0,26); return [Math.floor(n/9)-1,Math.floor(n/3)%3-1,n%3-1];
}
export function packStream(trits) {
  requireThat(Array.isArray(trits),'trits required');
  const indices=[];
  for(let i=0;i<trits.length;i+=3) {
    const a=trits.slice(i,i+3).map(trit);
    while(a.length<3)a.push(0);
    indices.push(pack27(a));
  }
  return {length:trits.length,indices};
}
export function unpackStream(p) {
  integer(p.length,0,65536);
  requireThat(Array.isArray(p.indices)&&p.indices.length===Math.ceil(p.length/3),'packed length');
  const a=p.indices.flatMap(unpack27);
  requireThat(a.slice(p.length).every(x=>x===0),'noncanonical padding');
  return a.slice(0,p.length);
}
export function crtSplit(k){integer(k,0,107);return [k%4,k%27];}
export function crtJoin(a,b){integer(a,0,3);integer(b,0,26);return (81*a+28*b)%108;}
export function ternaryDot(weights,activation) {
  requireThat(Array.isArray(weights)&&Array.isArray(activation)&&weights.length===activation.length&&weights.length<=65536,'dot shape');
  let s=0n;
  for(let i=0;i<weights.length;i++)s+=BigInt(trit(weights[i]))*BigInt(integer(activation[i],-128,127));
  return exactNumber(s);
}
// Byte transport: two Base27 indices per byte, exact; not compression.
export function bytesTo27(bytes) {
  requireThat(bytes instanceof Uint8Array,'bytes required');
  return Array.from(bytes).flatMap(x=>[Math.floor(x/27),x%27]);
}
export function bytesFrom27(a) {
  requireThat(Array.isArray(a)&&a.length%2===0,'byte-pair shape');
  const out=new Uint8Array(a.length/2);
  for(let i=0;i<a.length;i+=2)out[i/2]=integer(27*integer(a[i],0,26)+integer(a[i+1],0,26),0,255);
  return out;
}
