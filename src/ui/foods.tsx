// Small drawings of food for the Learn tab. No people, no animals.
import type { ReactNode } from 'react'
import type { Food } from '../content/learn'

const DARK = '#221a14'
const FOODS: Readonly<Record<Food, ReactNode>> = {
  egg: <><ellipse cx="20" cy="22" rx="11" ry="14" fill="#fff" /><circle cx="20" cy="25" r="6" fill="#ffc61a" /></>,
  bowl: <><path d="M5 19h30a15 15 0 0 1-30 0z" fill="#fff" /><path d="M8 19a4 4 0 0 1 8 0 4 4 0 0 1 8 0 4 4 0 0 1 8 0z" fill="#8a4b16" /></>,
  milk: <><path d="M12 12h16l-2 23H14z" fill="#fff" /><path d="M12.6 19h14.8L26 35H14z" fill="#ece6da" /></>,
  fish: <><ellipse cx="20" cy="13" rx="14" ry="5" fill="#ece6da" /><path d="M6 13v14c0 3 6 5 14 5s14-2 14-5V13c0 3-6 5-14 5S6 16 6 13z" fill="#fff" /><path d="M6 19c2 2 7 3 14 3s12-1 14-3v6c-2 2-7 3-14 3S8 27 6 25z" fill="#5f9ea0" /></>,
  hen: <><path d="M9 10c8-6 20 1 18 11-1 5-7 7-11 4C10 22 5 15 9 10z" fill="#c9793a" /><path d="M24 24l7 8" stroke="#fff" strokeWidth="5" /></>,
  banana: <path d="M7 11c2 14 13 21 27 17l1 4C18 38 4 28 4 12z" fill="#ffc61a" />,
  date: <><ellipse cx="14" cy="22" rx="6" ry="10" fill="#6b3410" /><ellipse cx="26" cy="20" rx="6" ry="10" fill="#8a4b16" /></>,
  potato: <><path d="M8 24c-2-8 5-14 13-13s13 8 10 15-19 9-23-2z" fill="#c99a55" /><path d="M15 19h.1M23 22h.1M18 27h.1" stroke="#7d5722" strokeWidth="3" /></>,
  bread: <><ellipse cx="20" cy="22" rx="16" ry="10" fill="#e0ab62" /><path d="M12 19l4 5M19 17l4 6M26 18l3 4" stroke="#a66f26" strokeWidth="2" /></>,
  meal: <><circle cx="20" cy="20" r="15" fill="#fff" /><circle cx="20" cy="20" r="8" fill="#ffc61a" /></>,
  leaf: <><path d="M20 36C6 28 6 12 20 4c14 8 14 24 0 32z" fill="#4c9a57" /><path d="M20 10v24M20 18l6-4M20 24l7-4M20 18l-6-4M20 24l-7-4" /></>,
  tub: <><path d="M9 13h22v20a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#fff" /><path d="M7 6h26v7H7z" fill={DARK} /><path d="M9 19h22v9H9z" fill="#b9a98c" /></>,
  pill: <g transform="rotate(-40 20 20)"><rect x="5" y="13" width="30" height="14" rx="7" fill="#fff" /><path d="M20 13h8a7 7 0 0 1 0 14h-8z" fill="#d8552c" /></g>,
  page: <><path d="M9 4h16l7 7v25H9z" fill="#fff" /><path d="M14 16h12M14 22h12M14 28h7" /></>,
  moon: <path d="M26 5a16 16 0 1 0 10 23A14 14 0 0 1 26 5z" fill="#f0c75e" />,
  box: <><path d="M8 5h24v31H8z" fill="#fff" /><path d="M8 5h24v10H8z" fill="#ffc61a" /><path d="M13 27a7 5 0 0 0 14 0z" fill="#b9a98c" /></>,
}
export const FoodPicture = ({ food, className = '' }: { food: Food; className?: string }) => (
  <svg className={`food ${className}`} viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke={DARK} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">{FOODS[food]}</svg>
)
