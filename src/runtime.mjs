import {integer,requireThat,exactNumber,packStream,unpackStream} from './math.mjs';
import {canonical,digest,equal,node} from './trace.mjs';
export const VERSION='0.1.0';
const MAX=65536;
const keys=(o,names)=>{requireThat(o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join('|')===names.slice().sort().join('|'),'unexpected schema fields');};
const str=(x)=>{requireThat(typeof x==='string'&&x.length>0&&x.length<=256,'invalid identifier');};
export function validateADC(x){
  keys(x,['schema','origin','session','device','start_sample','sample_rate_hz','coupling','drift_uv','samples']);
  requireThat(x.schema==='cir.electro/1'&&['synthetic','measured'].includes(x.origin),'ADC schema/origin');
  str(x.session);str(x.device);integer(x.start_sample,0);integer(x.sample_rate_hz,1,1000000);
  requireThat(['STABLE','DEGRADED','LOST','UNKNOWN'].includes(x.coupling),'coupling');
  if(x.drift_uv!==null)integer(x.drift_uv,0);
  requireThat(Array.isArray(x.samples)&&x.samples.length>0&&x.samples.length<=MAX,'sample length');
  for(const v of x.samples)integer(v,-32768,32767);
  integer(x.start_sample+x.samples.length,1);
  return x;
}
export function validatePolicy(p){
  keys(p,['calibration_id','gain_uv_per_count','offset_uv','max_drift_uv','max_clipped_ppm','threshold_uv','scale_uv','budget_uv']);
  str(p.calibration_id);integer(p.gain_uv_per_count,1,1000000);integer(p.offset_uv,-1000000000,1000000000);
  integer(p.max_drift_uv,0);integer(p.max_clipped_ppm,0,1000000);
  integer(p.threshold_uv,0,100000000000);integer(p.scale_uv,1,100000000000);integer(p.budget_uv,0,100000000000);
  return p;
}
function calibrate(x,p){
  return {schema:'cir.signal/1',unit:'uV',session:x.session,device:x.device,origin:x.origin,start_sample:x.start_sample,
    sample_rate_hz:x.sample_rate_hz,calibration_id:p.calibration_id,
    samples:x.samples.map(v=>exactNumber(BigInt(v)*BigInt(p.gain_uv_per_count)+BigInt(p.offset_uv)))};
}
function quality(x,p){
  const clipped=x.samples.filter(v=>v===-32768||v===32767).length;
  const clipped_ppm=Math.ceil(clipped*1000000/x.samples.length);
  const reasons=[];
  if(x.coupling!=='STABLE')reasons.push('COUPLING_'+x.coupling);
  if(x.drift_uv===null)reasons.push('DRIFT_UNKNOWN');
  else if(x.drift_uv>p.max_drift_uv)reasons.push('DRIFT_LIMIT');
  if(clipped_ppm>p.max_clipped_ppm)reasons.push('CLIPPING_LIMIT');
  return {schema:'cir.quality/1',coupling:x.coupling,drift_uv:x.drift_uv,clipped_ppm,status:reasons.length?'ABSTAIN':'ACCEPT',reasons};
}
function quantize(signal,p){
  let max_error_uv=0;
  const trits=signal.samples.map(v=>{
    const q=v>p.threshold_uv?1:v< -p.threshold_uv?-1:0;
    max_error_uv=Math.max(max_error_uv,Math.abs(v-q*p.scale_uv));
    return q;
  });
  const ok=max_error_uv<=p.budget_uv;
  return {schema:'cir.trit/1',status:ok?'ACCEPT':'ABSTAIN',mode:ok?'BOUNDED_LOSS':'REJECTED',
    threshold_uv:p.threshold_uv,scale_uv:p.scale_uv,max_error_uv,budget_uv:p.budget_uv,trits:ok?trits:null};
}
export function execute(raw,policy){
  validateADC(raw);validatePolicy(policy);
  // Clone validated data before hashing; provenance contains exact source and policy.
  raw=JSON.parse(canonical(raw));policy=JSON.parse(canonical(policy));
  const stages=[],trace=[];
  const add=(pass,input,output,params,contract)=>{
    stages.push({pass,output});trace.push(node(pass,input,output,params,contract,trace.at(-1)?.hash??null));return output;
  };
  add('verify_adc',raw,raw,{},'LOSSLESS');
  const q=add('quality_gate',raw,quality(raw,policy),{max_drift_uv:policy.max_drift_uv,max_clipped_ppm:policy.max_clipped_ppm},'DERIVED');
  let status=q.status,reason=q.reasons;
  if(status==='ACCEPT'){
    const s=add('calibrate',raw,calibrate(raw,policy),{calibration_id:policy.calibration_id,gain_uv_per_count:policy.gain_uv_per_count,offset_uv:policy.offset_uv},'EXACT_INTEGER_AFFINE');
    const t=add('quantize',s,quantize(s,policy),{threshold_uv:policy.threshold_uv,scale_uv:policy.scale_uv,budget_uv:policy.budget_uv},'MEASURED_MAX_ABS_ERROR');
    status=t.status;reason=status==='ACCEPT'?[]:['ERROR_BUDGET'];
    if(status==='ACCEPT'){
      const b=packStream(t.trits);
      requireThat(equal(unpackStream(b),t.trits),'pack27 roundtrip');
      add('pack27',t,{schema:'cir.base27/1',...b},{},'LOSSLESS_TRIT_STREAM');
    }
  }
  const result={schema:'cir.run/1',runtime:VERSION,raw,policy,stages,trace,decision:{status,reasons:reason,semantic_status:'NO_MODEL'}};
  return {...result,root:digest(result)};
}
// Replay verifies actual pass semantics, not just hashes. A root from an external
// trusted channel anchors integrity; without it an adversary can replace the run.
export function verify(run,expectedRoot=null){
  const rebuilt=execute(run.raw,run.policy);
  requireThat(equal(run,rebuilt),'trace/replay mismatch');
  if(expectedRoot!==null)requireThat(run.root===expectedRoot,'trusted root mismatch');
  return {integrity:true,replay:true,anchored:expectedRoot!==null,semantic_validity:'NOT_EVALUATED',root:run.root};
}
export function fixture(){
  return {raw:{schema:'cir.electro/1',origin:'synthetic',session:'synth-001',device:'sim-adc',start_sample:0,sample_rate_hz:2000,coupling:'STABLE',drift_uv:0,samples:[-10,-8,-1,0,1,8,10]},
    policy:{calibration_id:'sim-cal-1',gain_uv_per_count:10,offset_uv:0,max_drift_uv:5,max_clipped_ppm:0,threshold_uv:40,scale_uv:100,budget_uv:20}};
}
