import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useApp } from '../app/AppContext'
import { base, remove } from '../lib/data'
import { dayPlan, weeklyWorkoutCompletion } from '../lib/selectors'
import { Button, Card, Empty, Input, Progress } from '../components/ui'
import type { Memo } from '../types/domain'

export function HomePage() {
 const {data,setData}=useApp();const [text,setText]=useState('');const plan=dayPlan(data);const sports=weeklyWorkoutCompletion(data)
 const add=()=>{if(!text.trim())return;setData(d=>({...d,memos:[base<Memo>({text,pinned:false}),...d.memos]}));setText('')}
 const cards={plan:<Card title="Today’s calendar" actions={<Link to="/calendar">Open calendar</Link>}>{plan.blocks.map(x=><p key={x.id}><b>{x.start}</b> {x.title}</p>)}{plan.tasks.filter(x=>x.status!=='done').map(x=><p key={x.id}>○ {x.title}</p>)}{!plan.blocks.length&&!plan.tasks.length&&<Empty>A clear day. Add an item to your calendar.</Empty>}</Card>,memos:<Card title="Quick memos"><div className="inline"><Input value={text} onChange={e=>setText(e.target.value)} placeholder="Capture a thought…" onKeyDown={e=>e.key==='Enter'&&add()}/><Button onClick={add}>Add</Button></div><div className="list">{data.memos.slice(0,5).map(x=><div className="row" key={x.id}><span>{x.text}</span><Button onClick={()=>setData(d=>({...d,memos:remove(d.memos,x.id)}))}>×</Button></div>)}</div></Card>,sports:<Card title="Sports this week" actions={<Link to="/sports">Open sports</Link>}><p>{sports.completed}/{sports.total} activities completed</p><Progress value={sports.completed} max={sports.total}/><p>{data.workouts.slice(0,3).map(x=>x.title).join(' · ') || 'Choose a sport to start tracking.'}</p></Card>,entertainment:<Card title="Entertainment" actions={<Link to="/entertainment">Open library</Link>}><p>{data.entertainment.filter(x=>x.status==='current').map(x=>x.title).join(', ') || 'Nothing currently in progress.'}</p></Card>}
 return <div className="page"><div className="page-title"><div><p className="eyebrow">Your day, in focus</p><h1>Home</h1></div></div><div className="grid dashboard">{data.settings.cardOrder.filter(x=>!data.settings.hiddenCards.includes(x)).map(x=>cards[x as keyof typeof cards]).filter(Boolean).map((card,i)=><div key={i}>{card}</div>)}</div></div>
}

