import {newswire} from './village-dispatch.js?v=1';

// A dated signal grows a gate once. Use the paper's seven-day window,
// PR identity and merge priority, even for houses below the front page.
export function bloomLevels(state,visible){
  const rows=new Map();
  for(const e of newswire(state.signals.slice(0,8),state.day)){
    if(!visible.has(e.repo))continue;
    const weight=['first','release','merge','thanks'].includes(e.kind)?2:1;
    rows.set(e.repo,Math.min(3,(rows.get(e.repo)||0)+weight));
  }
  return rows;
}
