import { useState } from 'react'
import { useApp } from '../app/AppContext'
import { base, remove, updateArray } from '../lib/data'
import { today } from '../lib/date'
import { Button, Card, Empty, Input } from '../components/ui'
import type { Workout } from '../types/domain'

const sports = [['🏀','Basketball'],['🏈','American football'],['⚽','Soccer'],['🏐','Volleyball'],['🎾','Tennis'],['🏸','Badminton'],['🏓','Table tennis'],['🏃','Running'],['🚴','Cycling'],['🏊','Swimming'],['🥊','Boxing'],['⛳','Golf'],['🥋','Martial arts'],['⛷️','Skiing']] as const
export function SportsPage() {
 const {data,setData}=useApp(); const [sport,setSport]=useState('Basketball');const [duration,setDuration]=useState('60')
 const add=()=>{const minutes=Number(duration);if(!Number.isFinite(minutes)||minutes<=0)return;setData(d=>({...d,workouts:[...d.workouts,base<Workout>({date:today(),title:sport,completed:true,exercises:[{id:crypto.randomUUID(),name:sport,duration:minutes}]})]}))}
 return <div className="page"><div className="page-title"><div><p className="eyebrow">Play, train, recover</p><h1>Sports</h1></div></div><Card title="Log a sports activity"><div className="sport-picker">{sports.map(([icon,name])=><button className={sport===name?'sport selected':'sport'} onClick={()=>setSport(name)} key={name}><span>{icon}</span>{name}</button>)}</div><div className="inline"><Input aria-label="Activity duration in minutes" type="number" value={duration} onChange={e=>setDuration(e.target.value)} placeholder="Minutes"/><Button onClick={add}>Log {sport}</Button></div></Card><Card title="Recent activities">{data.workouts.length?<div className="list">{data.workouts.map(x=><label className="row" key={x.id}><input type="checkbox" checked={x.completed} onChange={()=>setData(d=>({...d,workouts:updateArray(d.workouts,x.id,{completed:!x.completed})}))}/><span>{x.date} · {x.title} · {x.exercises.reduce((n,e)=>n+(e.duration??0),0)} min</span><Button onClick={()=>setData(d=>({...d,workouts:remove(d.workouts,x.id)}))}>×</Button></label>)}</div>:<Empty>Choose a sport and log your first activity.</Empty>}</Card></div>
}

