import { useMemo, useState } from 'react'
import { useApp } from '../app/AppContext'
import { base, remove, updateArray } from '../lib/data'
import { today, weekDates, weekday } from '../lib/date'
import { dayPlan } from '../lib/selectors'
import { Button, Card, Empty, Input } from '../components/ui'
import type { PlanTask, Recurrence, TimeBlock } from '../types/domain'

export function PlanPage() {
  const { data, setData } = useApp(); const [date,setDate]=useState(today()); const [task,setTask]=useState(''); const [block,setBlock]=useState(''); const [start,setStart]=useState('09:00'); const [end,setEnd]=useState('10:00'); const [routine,setRoutine]=useState('')
  const plan = useMemo(()=>dayPlan(data,date),[data,date])
  const addTask=()=>{if(!task.trim())return; setData(d=>({...d,planTasks:[...d.planTasks,base<PlanTask>({date,title:task,status:'todo',priority:'medium'})]}));setTask('')}
  const addBlock=()=>{if(!block.trim()||start>=end)return;setData(d=>({...d,timeBlocks:[...d.timeBlocks,base<TimeBlock>({date,title:block,start,end})]}));setBlock('')}
  const addRoutine=()=>{if(!routine.trim())return;setData(d=>({...d,recurrences:[...d.recurrences,base<Recurrence>({title:routine,weekday:weekday(date),kind:'task',priority:'medium'})]}));setRoutine('')}
  const applyRoutine=()=>setData(d=>{const dates=weekDates(date); const created= d.recurrences.flatMap(r=>dates.filter(x=>weekday(x)===r.weekday).filter(x=>!d.planTasks.some(t=>t.date===x&&t.generatedFrom===r.id)).map(x=>base<PlanTask>({date:x,title:r.title,status:'todo',priority:r.priority??'medium',generatedFrom:r.id,linkedRecord:r.linkedRecord})));return {...d,planTasks:[...d.planTasks,...created]}})
  return <div className="page"><div className="page-title"><div><p className="eyebrow">Daily execution</p><h1>Daily Plan</h1></div><Input aria-label="Plan date" type="date" value={date} onChange={e=>setDate(e.target.value)} /></div>
  <div className="grid two"><Card title="Time blocks"><div className="inline"><Input value={block} onChange={e=>setBlock(e.target.value)} placeholder="Focus block" /><Input type="time" value={start} onChange={e=>setStart(e.target.value)}/><Input type="time" value={end} onChange={e=>setEnd(e.target.value)}/><Button onClick={addBlock}>Add</Button></div>{plan.blocks.length? <div className="list">{plan.blocks.map(x=><div className="row" key={x.id}><b>{x.start}–{x.end}</b><span>{x.title}</span><Button onClick={()=>setData(d=>({...d,timeBlocks:remove(d.timeBlocks,x.id)}))}>×</Button></div>)}</div>:<Empty>No time blocks yet.</Empty>}</Card>
  <Card title="Flexible tasks"><div className="inline"><Input value={task} onChange={e=>setTask(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTask()} placeholder="What needs doing?" /><Button onClick={addTask}>Add task</Button></div>{plan.tasks.length?<div className="list">{plan.tasks.map(x=><label className="row" key={x.id}><input type="checkbox" checked={x.status==='done'} onChange={()=>setData(d=>({...d,planTasks:updateArray(d.planTasks,x.id,{status:x.status==='done'?'todo':'done'})}))}/><span className={x.status==='done'?'done':''}>{x.title}</span><Button onClick={()=>setData(d=>({...d,planTasks:remove(d.planTasks,x.id)}))}>×</Button></label>)}</div>:<Empty>No flexible tasks yet.</Empty>}</Card></div>
  <Card title="Weekly routines" actions={<Button onClick={applyRoutine}>Apply to this week</Button>}><div className="inline"><Input value={routine} onChange={e=>setRoutine(e.target.value)} placeholder="Weekly routine for this weekday" /><Button onClick={addRoutine}>Save routine</Button></div><div className="chips">{data.recurrences.map(x=><span className="chip" key={x.id}>{x.title}<button onClick={()=>setData(d=>({...d,recurrences:remove(d.recurrences,x.id)}))}>×</button></span>)}</div></Card></div>
}

