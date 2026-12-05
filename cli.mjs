import {readFile,writeFile} from 'node:fs/promises';
import {execute,verify,fixture} from './src/runtime.mjs';
import {project,inspectCode} from './src/cvnss.mjs';
const [cmd,...a]=process.argv.slice(2);
const read=async p=>{const b=await readFile(p);if(b.length>16*1024*1024)throw Error('file too large');return JSON.parse(b);};
const output=x=>JSON.stringify(x,null,2)+'\n';
try{
  if(cmd==='demo'){const f=fixture(),r=execute(f.raw,f.policy);console.log(output({run:r,verification:verify(r,r.root)}));}
  else if(cmd==='run'&&a.length===3)await writeFile(a[2],output(execute(await read(a[0]),await read(a[1]))),{flag:'wx'});
  else if(cmd==='verify'&&(a.length===1||a.length===2))console.log(output(verify(await read(a[0]),a[1]??null)));
  else if(cmd==='vi'&&a.length===3)console.log(output(await project(a[0],a[2],a[1])));
  else if(cmd==='inspect'&&a.length===3)console.log(output(await inspectCode(a[0],a[2],a[1])));
  else throw Error('Usage: demo | run ADC.json policy.json out.trace.json | verify trace.json [trusted-root] | vi licensed.js cqn|cvn|cvss text | inspect licensed.js cvn|cvss word');
}catch(e){console.error(e.message);process.exitCode=1;}
