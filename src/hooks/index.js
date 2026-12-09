import{useRef,useState,useEffect}from'react'
/* Content is visible from the start; kept so the longer pages' markup still works. */
export function useReveal(){
  return[useRef(null),true]
}

/* Follows a number: whenever it changes, the returned value runs to it and settles. */
export function useGlide(target,ms=650){
  const[shown,setShown]=useState(target)
  const now=useRef(target)
  useEffect(()=>{
    const from=now.current
    if(from===target) return
    const put=v=>{now.current=v;setShown(v)}
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return put(target)
    let frame,start
    const step=t=>{
      start??=t
      const k=Math.min(1,(t-start)/ms)
      put(k===1?target:from+(target-from)*(1-(1-k)**4))
      if(k<1) frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
    return()=>cancelAnimationFrame(frame)
  },[target,ms])
  return shown
}
