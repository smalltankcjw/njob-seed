'use client'
import {useEffect,useState,useRef} from 'react'
import {jobs as originalJobs} from './jobs'
import {extraJobs,guides} from './guides'
const jobs=[...originalJobs,...extraJobs]

const topics=guides.map(g=>g[0])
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
  const picks=matches.filter(a=>!topic||topics[jobs.indexOf(a)]===topic)
  const visible=matches.filter(a=>{
    const i=jobs.indexOf(a)
    return (!only||saved.includes(i)) && (!topic||topics[i]===topic)
      && [...guides[i],...a.slice(1,3),...a.slice(5)].join(' ').toLowerCase().includes(query.trim().toLowerCase())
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
    <details className="plan">
      <summary>처음이라면? 첫 의뢰를 준비하는 7일 계획</summary>
      <ol>
        <li><b>1일차 · 한 가지 고르기</b> 이번 주에 쓸 수 있는 시간과 기기를 정하고, 직접 해 본 일이 있는 분야를 찜하세요.</li>
        <li><b>2~3일차 · 샘플 만들기</b> 아래 연습 3단계를 따라 한 작품을 만들고 걸린 시간을 기록하세요. 연습용 결과물임을 표시하세요.</li>
        <li><b>4일차 · 검토하기</b> 지인 한 명에게 결과물만 보여 주고 이해하기 어려운 부분을 물어보세요. 수정 전후를 함께 저장하세요.</li>
        <li><b>5일차 · 작업 범위 정하기</b> 납품 수량, 형식, 작업일, 수정 횟수를 적으세요. 예를 들어 15초 세로 영상 1편, MP4, 원본 수령 후 3일, 자막 수정 1회로 정할 수 있어요.</li>
        <li><b>6일차 · 의뢰 찾기</b> 상세 안내에 나온 검색어로 모집 글 3개를 비교하세요. 작업 전에 가입비나 물품 구매를 요구하는 곳은 피하세요.</li>
        <li><b>7일차 · 맞춤 제안 보내기</b> 조건이 맞는 공고 한 곳에 샘플과 견적을 보내세요. 작업 전 비용, 지급일, 수정 범위를 글로 남기세요.</li>
      </ol>
      <h3>첫 제안 메시지 예시</h3>
      <p>안녕하세요. 카페 신메뉴 영상 편집 공고를 보고 연락드립니다. 직접 촬영해 만든 15초 연습 영상입니다. 원본을 보내 주시면 3일 안에 자막을 넣은 세로 영상 한 편을 전달드릴 수 있어요. 자막 수정 1회 포함 견적은 [금액]원입니다. 원본 길이와 원하시는 게시일을 알려 주실 수 있을까요?</p>
    </details>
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
        <div><i style={{background:colors[i%colors.length]}}>{a[0]}</i>
          <button aria-label={a[1]+' 찜'} aria-pressed={saved.includes(i)} onClick={e=>{e.stopPropagation();toggle(i)}}>{saved.includes(i)?'♥':'♡'}</button>
        </div>
        <small>{topics[i]}</small><h3>{a[1]}</h3><p>{a[2]}</p>
        <div><small>{devices[a[4]]} · 첫 연습 {a[3]}분</small><button aria-label={a[1]+' 연습 열기'}>{completed(i)===a.length-5?'완료 ✓':completed(i)?'이어서 '+completed(i)+'/'+(a.length-5):'시작하기 →'}</button></div>
      </article>
    })}{!visible.length&&<p>해당하는 부업이 없어요. <button onClick={()=>{setQuery('');setTopic('');setOnly(false);setDevice('');setTime(99)}}>전체 보기</button></p>}</main>
    <footer>기존 기기와 인터넷, 무료 도구를 기준으로 합니다. 표시 시간은 첫 연습 예상 시간이며 실제 수익은 보장되지 않습니다.</footer>
    <dialog ref={modal} aria-labelledby="title">
      {job?<>
        <h2 id="title">{job[0]} {job[1]}</h2><small>{devices[job[4]]} · {job[3]}분 연습</small>
        <p className="prep"><b>준비물</b> {guides[id][1]}</p>
        <div className="tasks">
          <strong aria-live="polite">{completed(id)===job.length-5?'첫 연습을 마쳤어요!':'연습 진행률 '+completed(id)+' / '+(job.length-5)}</strong>
          <progress aria-label="연습 진행률" max={job.length-5} value={completed(id)}/>
          {job.slice(5).map((step,i)=>{
            const key=id+'-'+i
            return <label key={key}><input type="checkbox" checked={done.includes(key)} onChange={()=>mark(key)}/><span>{step}</span></label>
          })}
        </div>
        <div className="brief">
          <b>포트폴리오에 넣을 샘플</b><p>{guides[id][2]}</p>
          <b>첫 의뢰 찾기</b><p>{guides[id][3]}</p>
        </div>
        <button className="solid" onClick={()=>{toggle(id);modal.current.close()}}>{saved.includes(id)?'찜 해제':'찜하기'}</button>
      </>:<>
        <h2 id="title">시간과 기기, 관심 분야를 골라 보세요</h2>
        <div style={{margin:'20px 0'}}>{filters}</div>
        <select aria-label="추천 관심 분야" value={topic} onChange={e=>setTopic(e.target.value)}>
          <option value="">모든 분야</option>{[...new Set(topics)].map(t=><option key={t}>{t}</option>)}
        </select>
        <p role="status">{picks.length ? '조건에 맞는 부업 '+picks.length+'개' : '이 조건에 맞는 부업이 없어요. 기기나 시간을 바꿔 보세요.'}</p>
        <button className="solid" disabled={!picks.length} onClick={()=>{setQuery('');setOnly(false);modal.current.close();list.current.scrollIntoView()}}>추천 목록 보기</button>
      </>}{' '}<button onClick={()=>modal.current.close()}>닫기</button>
    </dialog>
  </>
}
