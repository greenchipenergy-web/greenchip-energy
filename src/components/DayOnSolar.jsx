import{useState,useEffect,useRef}from'react'
import{Pause,Play}from'lucide-react'
import DayDrawing from'./DayDrawing.jsx'

/* One day at a solar factory. The hour runs from 6.5 to 22 on the slider, then
   hurries through the night to 30.5 (the next sunrise) and starts again. */
const START=6.5,END=22,NEXT=30.5
const PHASES=[
  ['Morning',7.5,'Panels wake up and start to carry the factory. The grid covers the rest.'],
  ['Midday',12.5,'Panels run the whole factory. Surplus charges the battery and goes out to the grid.'],
  ['Late afternoon',17,'The sun drops. Panels and battery share the load.'],
  ['Night',20.5,'The battery takes over, so peak-rate grid power stays off the bill.'],
]
const phaseAt=t=>t<9?0:t<15?1:t<18.5?2:3
/* What each part of the site is doing in each phase; null means resting */
const TAG_TEXT={
  solar:['Solar',['Waking up','Full power','Winding down',null]],
  battery:['Battery',[null,'Charging','Helping the factory','Running the factory']],
  grid:['Grid',['Covering the rest','Taking the surplus',null,null]],
}
const still=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function DayOnSolar(){
  const[t,setT]=useState(12.5)
  const[playing,setPlaying]=useState(false)
  const[live,setLive]=useState(false)      // the 3D site has drawn its first frame
  const[seen,setSeen]=useState(false)      // on screen now
  const box=useRef(null),canvas=useRef(null),scene=useRef(null),hour=useRef(12.5),tags=useRef({}),shown=useRef(false)
  const go=v=>{hour.current=v;setT(v);scene.current?.time(v)}

  // Fetch the 3D site shortly before it scrolls into view
  useEffect(()=>{
    let gone=false,sizer
    const load=async()=>{
      try{
        const{createSolarScene,TAGS}=await import('./solarScene.js')
        if(gone) return
        let first=true
        const s=createSolarScene(canvas.current,{still:still(),onFrame(place){
          for(const k in TAGS){
            const el=tags.current[k];if(!el) continue
            const[x,y]=place(TAGS[k]),w=el.offsetWidth,W=canvas.current.clientWidth
            el.style.opacity=x>20&&x<W-20&&y>0?1:0
            el.style.transform=`translate(${Math.round(Math.min(W-w-12,Math.max(12,x-w/2)))}px,${Math.round(Math.max(12,y-18))}px)`
          }
          if(first){first=false;setLive(true)}
        }})
        scene.current=s
        s.jump(hour.current)
        sizer=new ResizeObserver(([e])=>s.size(e.contentRect.width,e.contentRect.height))
        sizer.observe(canvas.current.parentElement)
        s.size(canvas.current.clientWidth,canvas.current.clientHeight)
        if(shown.current) s.start()
      }catch{/* no WebGL: the drawing stays */}
    }
    const near=new IntersectionObserver(([e])=>{if(e.isIntersecting){near.disconnect();load()}},{rootMargin:'700px'})
    const view=new IntersectionObserver(([e])=>{
      shown.current=e.isIntersecting;setSeen(e.isIntersecting)
      e.isIntersecting?scene.current?.start():scene.current?.stop()
    },{threshold:.15})
    near.observe(box.current);view.observe(box.current)
    return()=>{gone=true;near.disconnect();view.disconnect();sizer?.disconnect();scene.current?.dispose();scene.current=null}
  },[])

  // The day starts by itself the first time the 3D site is on screen
  const begun=useRef(false)
  useEffect(()=>{
    if(!live||!seen||begun.current) return
    begun.current=true
    if(!still()){go(START);scene.current?.jump(START);setPlaying(true)}
  },[live,seen])

  useEffect(()=>{
    if(!playing||!seen) return
    let frame,last=performance.now()
    const step=now=>{
      const dt=Math.min(.1,(now-last)/1000);last=now
      const v=hour.current+dt*(hour.current<END?.5:2)
      if(v>=NEXT){go(START);scene.current?.jump(START)}else go(v)
      frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
    return()=>cancelAnimationFrame(frame)
  },[playing,seen])

  const pick=v=>{setPlaying(false);begun.current=true;go(v)}
  const phase=phaseAt(t)
  const half=Math.floor(t*2)/2,hh=Math.floor(half)%24,label=`${((hh+11)%12)+1}:${half%1?'30':'00'} ${hh<12?'am':'pm'}`
  const along=t<=END?(t-START)/(END-START):1-(t-END)/(NEXT-END)
  const drag=useRef(null)
  return(
    <div className={`day${live?' live':''}`} ref={box}>
      <div className="day-view" role="img" aria-label={`Solar factory. ${PHASES[phase][0]}: ${PHASES[phase][2]}`}>
        {!live&&<DayDrawing t={Math.min(END,half)} phase={phase}/>}
        <canvas ref={canvas}
          onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
          onPointerMove={e=>{if(drag.current!==null){scene.current?.turn((drag.current-e.clientX)*.004);drag.current=e.clientX}}}
          onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}/>
        {live&&Object.entries(TAG_TEXT).map(([k,[name,does]])=>(
          <p key={k} ref={el=>{tags.current[k]=el}} className={`day-tag${does[phase]?' on':''}`}><b>{name}</b><span>{does[phase]??'Resting'}</span></p>
        ))}
      </div>
      <div className="day-ui">
        <div className="day-text" aria-live={playing?'off':'polite'}>
          <p className="day-time">{label}</p>
          <div key={phase}><h3>{PHASES[phase][0]}</h3><p>{PHASES[phase][2]}</p></div>
        </div>
        <div className="day-play">
          <button type="button" className="play" onClick={()=>setPlaying(!playing)} aria-label={playing?'Pause the day':'Play the day'}>
            {playing?<Pause size={22} aria-hidden="true"/>:<Play size={22} aria-hidden="true"/>}
          </button>
          <div className="slide" style={{'--along':along}}>
            <input type="range" min={START} max={END} step="0.1" value={START+along*(END-START)} onChange={e=>pick(+e.target.value)} aria-label="Time of day" aria-valuetext={label}/>
            <span aria-hidden="true"/>
          </div>
          <div className="day-jump">{PHASES.map(([name,at],i)=><button key={name} type="button" aria-pressed={i===phase} onClick={()=>pick(at)}>{name}</button>)}</div>
        </div>
      </div>
    </div>
  )
}
