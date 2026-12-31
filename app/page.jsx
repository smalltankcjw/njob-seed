'use client'
import {useEffect,useState,useRef} from 'react'
import {jobs} from './jobs'

const topics=['글쓰기','사진·영상','문서·자료','사진·영상','문서·자료','디자인']
const devices=['스마트폰','PC']
const colors=['#fff1d6','#eeeaff','#e1f4ed','#e6f3ff','#ffe9ee','#fff2d9']
function Filters({time,device,onTime,onDevice}){
  return <div>
    <select aria-label="연습 시간" value={time} onChange={e=>onTime(Number(e.target.value))}>
      <option value={99}>시간 전체</option><option value={15}>15분 이내</option>
      <option value={30}>30분 이내</option><option value={60}>1시간 이내</option>
    </select>{' '}
    <select aria-label="보유 기기" value={device} onChange={e=>onDevice(e.target.value)}>
      <option value="">기기 전체</option>{devices.map(x=><option key={x}>{x}</option>)}
    </select>
  </div>
}
export default function Home(){
  const [saved,setSaved]=useState([])
  const [only,setOnly]=useState(false)
  const [time,setTime]=useState(99)
  const [device,setDevice]=useState('')
  const [job,setJob]=useState(null)
  const [topic,setTopic]=useState('')
  const [query,setQuery]=useState('')
  const [done,setDone]=useState([])
  const [warning,setWarning]=useState(false)
  const modal=useRef(null)
  const list=useRef(null)
  useEffect(()=>{
    try{
      const progress=JSON.parse(localStorage.getItem('njob-progress') || '[]')
      if(Array.isArray(progress)) setDone(progress.filter(key=>typeof key==='string'))
      const ids=JSON.parse(localStorage.seed || '[]')
      if(Array.isArray(ids)) setSaved(ids.filter(i=>Number.isInteger(i)&&jobs[i]))
    }catch{setWarning(true)}
  },[])
  function toggle(i){
    const ids=saved.includes(i)?saved.filter(id=>id!==i):[...saved,i]
    setSaved(ids)
    try{localStorage.seed=JSON.stringify(ids)}catch{setWarning(true)}
  }
  function mark(key){
    const next=done.includes(key)?done.filter(k=>k!==key):[...done,key]
    setDone(next)
    try{localStorage.setItem('njob-progress',JSON.stringify(next))}
    catch{setWarning(true)}
  }
  function completed(index){
    return jobs[index].slice(5).filter((_,n)=>done.includes(index+'-'+n)).length
  }
  function open(item){
    setJob(item)
    modal.current.showModal()
  }
  const matches=jobs.filter(a=>a[3]<=time&&(!device||devices[a[4]]===device))
  const visible=matches.filter(a=>{
    const i=jobs.indexOf(a)
    return (!only||saved.includes(i)) && (!topic||topics[i]===topic)
      && [topics[i],...a.slice(1,3),...a.slice(5)].join(' ').includes(query.trim())
  })
  const filters=<Filters time={time} device={device} onTime={setTime} onDevice={setDevice}/>
  const id=jobs.indexOf(job)
  return <>
    <header><span>🌱 엔잡씨드</span><button onClick={()=>{setOnly(!only);list.current.scrollIntoView()}}>{only?'← 전체 보기':'♡ 찜한 부업 '+saved.length}</button></header>
    <section>
      <h1>자본금 0원,<br/><b>나만의 수익 씨앗을 심다.</b></h1>
      <p>지금 가진 기기와 남는 시간으로 시작해 보세요.</p>
      <button className="solid" onClick={()=>open(null)}>내게 맞는 부업 추천받기　→</button>
      <img src="/njob-hero.webp" width="1080" height="720" fetchPriority="high" alt="노트북으로 글쓰기와 사진·영상 편집 부업을 하는 모습"/>
    </section>
    <aside ref={list}><h2>{only?'찜한 부업':'부업 둘러보기'} <small>{visible.length}</small></h2>{filters}</aside>
    <nav aria-label="관심 분야">
      {['',...new Set(topics)].map(name=><button key={name} aria-pressed={topic===name}
        onClick={()=>setTopic(name)}>{name||'전체'}</button>)}
      <input type="search" aria-label="부업 검색" placeholder="부업 또는 연습 내용 검색" value={query} onChange={e=>setQuery(e.target.value)}/>
    </nav>
    {warning&&<p role="alert">브라우저 저장이 제한되어 찜과 진행 상황이 유지되지 않을 수 있어요.</p>}
    <main>{visible.map(a=>{
      const i=jobs.indexOf(a)
      return <article key={i} onClick={()=>open(a)}>
        <div><i style={{background:colors[i]}}>{a[0]}</i>
          <button aria-label={a[1]+' 찜'} aria-pressed={saved.includes(i)} onClick={e=>{e.stopPropagation();toggle(i)}}>{saved.includes(i)?'♥':'♡'}</button>
        </div>
        <h3>{a[1]}</h3><p>{a[2]}</p>
        <div><small>{devices[a[4]]} · 첫 연습 {a[3]}분</small><button aria-label={a[1]+' 연습 열기'}>{completed(i)===a.length-5?'완료 ✓':completed(i)?'이어서 '+completed(i)+'/'+(a.length-5):'시작하기 →'}</button></div>
      </article>
    })}{!visible.length&&<p>해당하는 부업이 없어요. <button onClick={()=>{setQuery('');setTopic('');setOnly(false);setDevice('');setTime(99)}}>전체 보기</button></p>}</main>
    <footer>기존 기기와 인터넷, 무료 도구를 기준으로 합니다. 표시 시간은 첫 연습 예상 시간이며 실제 수익은 보장되지 않습니다.</footer>
    <dialog ref={modal} aria-labelledby="title">
      {job?<>
        <h2 id="title">{job[0]} {job[1]}</h2><small>{devices[job[4]]} · {job[3]}분 연습</small>
        <div className="tasks">
          <strong aria-live="polite">{completed(id)===job.length-5?'첫 연습을 마쳤어요!':'연습 진행률 '+completed(id)+' / '+(job.length-5)}</strong>
          <progress aria-label="연습 진행률" max={job.length-5} value={completed(id)}/>
          {job.slice(5).map((step,i)=>{
            const key=id+'-'+i
            return <label key={key}><input type="checkbox" checked={done.includes(key)} onChange={()=>mark(key)}/><span>{step}</span></label>
          })}
        </div>
        <button className="solid" onClick={()=>{toggle(id);modal.current.close()}}>{saved.includes(id)?'찜 해제':'찜하기'}</button>
      </>:<>
        <h2 id="title">오늘 쓸 수 있는 시간과 기기는?</h2>
        <div style={{margin:'20px 0'}}>{filters}</div>
        <button className="solid" onClick={()=>{setQuery('');setTopic('');setOnly(false);setJob(matches.reduce((a,b)=>a[3]>=b[3]?a:b))}}>추천 보기</button>
      </>}{' '}<button onClick={()=>modal.current.close()}>닫기</button>
    </dialog>
  </>
}
