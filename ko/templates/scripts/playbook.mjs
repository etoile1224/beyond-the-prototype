import {execFileSync} from 'node:child_process';
import {appendFileSync,existsSync,mkdirSync,readFileSync,renameSync,rmdirSync,unlinkSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {render} from './playbook-report.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
process.chdir(git('rev-parse','--show-toplevel'));
const [action,task,agent,key,detail='-']=process.argv.slice(2);
const dir='PlaybookMetrics', log=join(dir,'events.jsonl');
const id=/^[a-z0-9][a-z0-9._-]{0,95}$/;
function hook() {
  if(resolve(git('rev-parse','--git-path','hooks'))!==resolve(git('rev-parse','--git-common-dir'),'hooks'))
    throw Error('Custom hooksPath in use');
  const file=resolve(git('rev-parse','--git-path','hooks/post-commit'));
  const marker='# playbook-metrics-v1';
  const content=['#!/bin/sh',marker,
    'nodebin='+JSON.stringify(process.execPath),
    '[ -x "$nodebin" ] || nodebin=node',
    '"$nodebin" scripts/playbook.mjs hook || echo "Playbook metrics failed. Retry node scripts/playbook.mjs hook" >&2',
    'exit 0',''].join('\n');
  if(existsSync(file)) {
    if(readFileSync(file,'utf8')!==content) throw Error('Existing post-commit preserved');
    if(action==='uninstall') unlinkSync(file);
  } else if(action==='install') {
    mkdirSync(resolve(file,'..'),{recursive:true});
    writeFileSync(file,content,{flag:'wx',mode:0o755});
  }
}
if(action==='install'||action==='uninstall') hook();
mkdirSync(dir,{recursive:true,mode:0o700});
const lock=join(dir,'.lock');
for(let i=0;;i++) {
  try {mkdirSync(lock); break;}
  catch(e) {
    if(e.code!=='EEXIST'||i>=200) throw e;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,25);
  }
}
try {
  const events=existsSync(log)?readFileSync(log,'utf8').trim().split('\n').filter(Boolean).map(x=>JSON.parse(x)):[];
  let e;
  if(action==='hook') {
    const hash=git('rev-parse','HEAD');
    const trailer=git('show','-s','--format=%(trailers:key=Playbook-Task,valueonly)',hash);
    e={task:id.test(trailer)?trailer:'-',agent:'git',action:'commit',key:hash,detail:'-'};
  } else if(!['install','uninstall','report'].includes(action)) {
    if(![task,key].every(v=>v && id.test(v)) || !['claude','codex'].includes(agent) ||
      (detail!=='-'&&!id.test(detail)) || action==='commit' || process.argv.length>7)
      throw Error('Usage: node scripts/playbook.mjs ACTION TASK codex|claude KEY [DETAIL]');
    if(['reported','repeat','reproduced','fixed'].includes(action)&&detail==='-') throw Error('Evidence ID required');
    if(action==='start'&&!['s','m','l'].includes(detail)) throw Error('Size s/m/l required');
    e={task,agent,action,key,detail};
  }
  if(e) {
    const prior=events.find(x=>x.task===e.task && (e.action==='start'?x.action==='start':
      x.action===e.action && x.key===e.key && x.detail===e.detail));
    if(prior) {
      if(prior.key!==e.key||prior.detail!==e.detail||prior.agent!==e.agent) throw Error('Conflicting event');
      e=null;
    } else {
      e.at=new Date().toISOString();
      events.push(e);
    }
  }
  const result=render(events);
  if(e) appendFileSync(log,JSON.stringify(e)+'\n',{mode:0o600});
  for(const [name,data] of [['monthly.md',result.markdown],['tasks.csv',result.csv]]) {
    const file=join(dir,name);
    writeFileSync(file+'.tmp',data);
    renameSync(file+'.tmp',file);
  }
  if(action!=='hook') console.log(events.length+' events · '+dir+'/monthly.md');
} finally { rmdirSync(lock); }
