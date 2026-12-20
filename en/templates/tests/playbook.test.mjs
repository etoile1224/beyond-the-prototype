import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync,writeFileSync,cpSync} from 'node:fs';
import {execFileSync,execFile} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {render,summarize} from '../scripts/playbook-report.mjs';

const event=(action,key='one',agent='codex',min=0,task='a')=>({
  task,action,key,agent,at:new Date(Date.UTC(2026,0,31,14,58+min)).toISOString(),detail:'s'
});
const first=event('start','fix');
test('handoff across KST month boundary and missing end',()=>{
  const es=[first,event('handoff','h','claude')];
  assert.match(render(es).markdown,/미완료 1건/);
  es.push(event('ready','h','claude',3));
  assert.match(render(es).markdown,/중앙값 3 /);
  assert.match(render(es).markdown,/2026-01/);
});
test('only a verified fix can recur, once per fix across tasks',()=>{
  const es=[first,event('reproduced'),event('reproduced'),event('fixed')];
  assert.equal(summarize(es).rows[0].recurrences,0);
  es.push(event('start','fix','codex',1,'b'),event('reproduced','one','codex',2,'b'),event('reproduced'));
  assert.equal(summarize(es).rows[0].recurrences,1);
});
test('changed requirements and initial feedback are separate from repeats',()=>{
  const es=[first,event('feedback'),event('reported'),event('change')];
  assert.equal(summarize(es).rows[0].repeats,0);
  assert.equal(summarize([...es,event('repeat')]).rows[0].repeats,1);
  assert.throws(()=>summarize([first,event('repeat')]));
});
test('only explicit acceptance counts, separate from technical pass',()=>{
  for(const n of [0,2]) {
    const es=[first,event('pass')];
    for(let i=0;i<=n;i++) es.push(event('submit','r'+i));
    assert.match(render(es).markdown,/대기 1/);
    es.push(event('accept'));
    assert.match(render(es).markdown,new RegExp(n+'회 1건'));
  }
});
test('local hook, concurrent tasks, retry, feedback without commits, restore and protect existing hook',async()=>{
  const cwd=mkdtempSync(join(tmpdir(),'playbook-'));
  const opts={cwd,encoding:'utf8',stdio:'pipe'};
  const git=(...args)=>execFileSync('git',args,opts);
  const run=(...args)=>execFileSync(process.execPath,['scripts/playbook.mjs',...args],opts);
  const read=f=>readFileSync(join(cwd,f),'utf8');
  git('init','-q');
  for(const n of ['playbook','playbook-report']) cpSync('scripts/'+n+'.mjs',join(cwd,'scripts',n+'.mjs'));
  run('install'); run('install');
  await Promise.all(['a','b'].map(k=>promisify(execFile)(process.execPath,['scripts/playbook.mjs','start',k,'codex','fix','s'],{cwd})));
  git('-c','user.name=Test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','--allow-empty','-m','test','-m','Playbook-Task: a');
  const log='PlaybookMetrics/events.jsonl';
  assert.equal(read(log).trim().split('\n').length,3);
  run('hook');
  assert.match(read('PlaybookMetrics/tasks.csv'),new RegExp('a,fix,.*'+git('rev-parse','HEAD').trim()));
  run('reported','a','codex','sound','r1');
  for(let i=0;i<2;i++) run('repeat','a','codex','sound','f2');
  assert.match(read('PlaybookMetrics/monthly.md'),/재지적 1 /);
  assert.equal(read(log).trim().split('\n').length,5);
  run('uninstall');
  const hook='.git/hooks/post-commit';
  assert.ok(!existsSync(join(cwd,hook)));
  writeFileSync(join(cwd,hook),'existing');
  assert.throws(()=>run('install'));
  assert.equal(read(hook),'existing');
});
