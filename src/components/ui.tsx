import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

export const Button = ({ children, className='', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => <button className={`button ${className}`} {...props}>{children}</button>
export const Card = ({ title, actions, children }: { title?: string; actions?: ReactNode; children: ReactNode }) => <section className="card">{(title || actions) && <header className="card-head"><h2>{title}</h2>{actions}</header>}{children}</section>
export const Input = (props: InputHTMLAttributes<HTMLInputElement>) => <input className="input" {...props} />
export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>
export const Progress = ({ value, max }: { value: number; max: number }) => <div className="progress"><span style={{ width: `${Math.min(100, max ? value / max * 100 : 0)}%` }} /></div>

