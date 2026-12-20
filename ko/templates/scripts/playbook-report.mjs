// Rows are start-month cohorts. Later evidence updates the original cohort.
const month = iso => new Date(Date.parse(iso) + 9 * 3600000).toISOString().slice(0,7);
const unknown = '미확인';
const total = xs => xs.reduce((a,b) => a+b, 0);
function median(xs) {
  if (!xs.length) return unknown;
  xs.sort((a,b) => a-b);
  return +((xs[(xs.length-1)>>1]+xs[xs.length>>1])/2).toFixed(2);
}
export function summarize(events) {
  const tasks = new Map(), defects = new Map(), unlinked = [];
  for (const {task,at,agent,action,key,detail} of events) {
    if (action === 'start') {
      if(tasks.has(task)) throw Error('Duplicate task '+task);
      tasks.set(task,{task,month:month(at),kind:key,size:detail,agent,commits:[],
        minutes:[],pending:null,fixes:new Set(),recurrences:0,reported:new Set(),criteria:new Set(),
        repeats:0,rounds:0,review:unknown,gate:unknown});
      continue;
    }
    const t = tasks.get(task);
    if (!t && action==='commit') { unlinked.push(key); continue; }
    if (!t) throw Error('Unknown task '+task);
    const requireState = ok => { if (!ok) throw Error('Invalid transition '+task+' '+action+' '+key); };
    switch(action) {
      case 'commit': t.commits.push(key); break;
      case 'handoff':
        requireState(!t.pending && agent!==t.agent);
        t.pending={at,key}; t.agent=agent; break;
      case 'ready': {
        requireState(t.pending?.key===key && t.agent===agent);
        const delta=Date.parse(at)-Date.parse(t.pending.at);
        requireState(delta>=0);
        t.minutes.push(+(delta/60000).toFixed(2)); t.pending=null; break;
      }
      case 'fixed':
        requireState(!defects.has(key));
        defects.set(key,t); t.fixes.add(key); break;
      case 'reproduced':
        // Attribute recurrence to the last verified fix, even across tasks.
        if (defects.has(key)) { defects.get(key).recurrences++; defects.delete(key); }
        break;
      case 'reported': t.reported.add(key); t.criteria.add(key); break;
      case 'repeat':
        requireState(t.reported.has(key)); t.reported.delete(key); t.repeats++; break;
      case 'submit':
        requireState(t.review!== '통과');
        t.rounds++; t.review='대기'; break;
      case 'accept': requireState(t.review==='대기'); t.review='통과'; break;
      case 'pass': case 'fail': t.gate=action; break;
      case 'feedback': case 'change': break;
      default: throw Error('Invalid action '+action);
    }
  }
  return {rows:[...tasks.values()],unlinked};
}

export function render(events) {
  const {rows,unlinked}=summarize(events);
  const csv=[['시작월_KST','작업','유형','규모','최종담당','인수_분','인수미완료','해결결함수','재발','수정보고기준수','재지적','기술검사','오너검수','재제출','커밋']];
  const cohorts=new Map();
  for (const t of rows) {
    if (!cohorts.has(t.month)) cohorts.set(t.month,[]);
    cohorts.get(t.month).push(t);
    t.targets = t.criteria.size;
    csv.push([t.month,t.task,t.kind,t.size,t.agent,t.minutes.join('|')||unknown,+!!t.pending,
      t.fixes.size,t.fixes.size?t.recurrences:unknown,t.targets,t.targets?t.repeats:unknown,
      t.gate,t.review,t.rounds?t.rounds-1:unknown,t.commits.join('|')||unknown]);
  }
  const md=['# 7장 · 플레이북 관찰 기록','',
    '작업 시작월 기준(KST). 후속 검수와 재발은 원래 작업에 반영됩니다. 미확인은 평균과 분포에서 제외합니다.',
    '재발·재지적은 관찰한 사건 수 / 대상 수입니다. 기록이 없는 사건과 인과 효과는 추정하지 않습니다.','',
    '미연결 커밋 '+unlinked.length+'건 '+unlinked.join(' ')];
  for (const [m,ts] of cohorts) {
    const times=ts.flatMap(t=>t.minutes);
    const approved=ts.filter(t=>t.review==='통과');
    const dist=new Map();
    for(const t of approved) dist.set(t.rounds-1,(dist.get(t.rounds-1)||0)+1);
    const count=f=>ts.filter(f).length;
    const sum=f=>total(ts.map(f));
    md.push('','## '+m+' · '+ts.length+'건','',
      '- 인수인계 중앙값 '+median(times)+' (분) · 완료 '+times.length+'건 · 미완료 '+count(t=>t.pending)+'건',
      '- 재발 '+sum(t=>t.recurrences)+' / 해결한 결함 '+sum(t=>t.fixes.size)+' · 대상 기록 없는 작업 '+count(t=>!t.fixes.size),
      '- 재지적 '+sum(t=>t.repeats)+' / 수정 보고 기준 '+sum(t=>t.targets)+' · 대상 기록 없는 작업 '+count(t=>!t.targets),
      '- 오너 통과 '+approved.length+' · 대기 '+count(t=>t.review==='대기')+' · 미확인 '+count(t=>!t.rounds),
      '- 통과까지 재제출 분포 '+([...dist].map(([n,c])=>n+'회 '+c+'건').join(', ')||unknown),
      '- 기술 검사 미확인 '+count(t=>t.gate===unknown)+' · 커밋 미연결 작업 '+count(t=>!t.commits.length),'',
      '| 작업 | 유형 · 규모 | 기술 검사 | 오너 검수 | 근거 커밋 |','|---|---|---|---|---|',
      ...ts.map(t=>'| '+[t.task,t.kind+' · '+t.size,t.gate,t.review,t.commits.map(h=>h.slice(0,9)).join(', ')||unknown].join(' | ')+' |'));
  }
  return {markdown:md.join('\n')+'\n',csv:'\uFEFF'+csv.map(row=>row.join(',')).join('\r\n')+'\r\n'};
}
