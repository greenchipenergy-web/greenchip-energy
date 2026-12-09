import {useState, useEffect, useRef} from 'react'
import {SOLUTIONS} from '../data/content.js'
import {X, Loader2} from 'lucide-react'

// PHP Backend endpoint (works on Hostinger/shared hosting)
const API_URL = '/api/send-lead.php'

export default function LeadForm({visible,setVisible}){
  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [phone,setPhone]=useState('')
  const [location,setLocation]=useState('')
  const [ebBill,setEbBill]=useState('')
  const [customerType,setCustomerType]=useState('Residential')
  const [installationType,setInstallationType]=useState('New Installation')
  const [solution,setSolution]=useState(SOLUTIONS?.[0]?.id||'')
  const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(false)
  const [sent,setSent]=useState(false)
  const [error,setError]=useState('')
  const box=useRef(null)

  async function handleSubmit(e){
    e.preventDefault()
    setError('')
    
    // Validation
    if(!name||!email) return alert('Please enter name and email')
    if(!solution) return alert('Please select a solution')
    
    setLoading(true)
    try{
      const solutionTitle = SOLUTIONS.find(s=>s.id===solution)?.title || solution
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name,
          email,
          phone: phone || '',
          location: location || '',
          eb_bill: ebBill || '',
          customer_type: customerType,
          installation_type: installationType,
          solution: solutionTitle,
          message: message || '',
        })
      })

      const data = await response.json()
      
      if(!response.ok){
        throw new Error(data.error || 'Failed to send')
      }

      setSent(true)
      setName('')
      setEmail('')
      setPhone('')
      setLocation('')
      setEbBill('')
      setMessage('')
      
      setTimeout(()=>{
        setVisible(false)
        setSent(false)
      },2000)
    }catch(err){
      console.error('Error:', err)
      setError(`Failed to send: ${err.message}`)
    }finally{
      setLoading(false)
    }
  }

  useEffect(()=>{
    if(!visible) return
    const opener=document.activeElement
    const key=e=>{
      if(e.key==='Escape') return setVisible(false)
      if(e.key!=='Tab'||!box.current) return
      const f=box.current.querySelectorAll('button:not(:disabled),input,select,textarea')
      const first=f[0],last=f[f.length-1]
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
    document.body.style.overflow='hidden'
    window.addEventListener('keydown',key)
    box.current?.querySelector('input')?.focus()
    return()=>{document.body.style.overflow='';window.removeEventListener('keydown',key);opener?.focus?.()}
  },[visible,setVisible])

  if(!visible) return null

  return(
    <div className="lf-back" onMouseDown={e=>{if(e.target===e.currentTarget)setVisible(false)}}>
      <div className="lf" ref={box} role="dialog" aria-modal="true" aria-labelledby="lf-title">
        <div className="lf-head">
          <div>
            <h2 id="lf-title">Request a quote</h2>
            <p>Leave your details and we'll reach out soon.</p>
          </div>
          <button type="button" className="icon-btn" onClick={()=>setVisible(false)} aria-label="Close"><X size={20} aria-hidden="true"/></button>
        </div>
        <form onSubmit={handleSubmit} className="form">
          <label>Full name<input name="name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="input" required/></label>
          <label>Email<input name="email" autoComplete="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} className="input" required/></label>
          <label>Phone (optional)<input name="phone" autoComplete="tel" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} className="input"/></label>
          <label>Location (city, state)<input name="location" value={location} onChange={e=>setLocation(e.target.value)} className="input"/></label>
          <label>Monthly EB bill (₹)<input name="eb_bill" inputMode="numeric" value={ebBill} onChange={e=>setEbBill(e.target.value)} className="input"/></label>
          <label>Customer type<select name="customer_type" value={customerType} onChange={e=>setCustomerType(e.target.value)} className="input">
            <option>Residential</option>
            <option>Commercial</option>
            <option>Industrial</option>
          </select></label>
          <label>Installation<select name="installation_type" value={installationType} onChange={e=>setInstallationType(e.target.value)} className="input">
            <option>New Installation</option>
            <option>Existing Solar</option>
          </select></label>
          <label>Solution<select name="solution" value={solution} onChange={e=>setSolution(e.target.value)} className="input" required>
            <option value="">Select a solution</option>
            {SOLUTIONS.map(s=> <option key={s.id} value={s.id}>{s.title}</option>)}
          </select></label>
          <label className="full">Message / project details<textarea name="message" value={message} onChange={e=>setMessage(e.target.value)} rows={4} className="input"/></label>
          {error && <p className="note-error" role="alert">{error}</p>}
          {sent && <p className="note-ok" role="status">Sent successfully! We'll contact you soon.</p>}
          <button type="submit" disabled={loading||sent} className="btn-primary full">
            {loading? <><Loader2 size={18} className="spin" aria-hidden="true"/>Sending…</> : sent? 'Sent' : 'Send request'}
          </button>
        </form>
      </div>
    </div>
  )
}
