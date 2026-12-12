import {useState,lazy,Suspense} from 'react'
import {places,lookup,missing,station,valid} from './geo'
import {Cite} from './sources'
const MapView=lazy(()=>import('./MapView'))
export type LocationProps={code:string,choose:(code:string)=>void}
export function LocalInfo({code}:{code:string}){
 const t=places.find(p=>p.code===code)
 return <>{t&&<><h3>{t.name} · {t.province}</h3>
 <p>Veiligheidsregio {t.region} · <Cite id="region"/><br/>Regionale omroep in je provincie — {station[t.province]} · <Cite id="radio"/></p>
 <small>Indicatie op basis van het CBS-gemeentepunt (2025). Controleer je regio. Buurt, stedelijkheid, drinkwaterbedrijf, netbeheerder en gemeentelijke crisislink zijn hier niet geverifieerd.</small></>}
 <p>{missing} <Cite id="aid"/></p></>
}
export function Locator({code,choose}:LocationProps){
 const [msg,set]=useState('')
 const [busy,wait]=useState(false)
 return <><form onSubmit={async e=>{
 e.preventDefault(); const value=String(new FormData(e.currentTarget).get('postcode'))
 if(!valid(value)){set('Gebruik bijvoorbeeld 1012 of 1012 JS.');return}
 wait(true);set('Postcode zoeken…')
 try{choose(await lookup(value));set('Controleer de gevonden gemeente. Vooral bij vier cijfers zijn meerdere uitkomsten mogelijk.')}
 catch{choose('');set('Geen resultaat of PDOK niet bereikbaar. Kies zelf een gemeente.')}
 finally{wait(false)}
 }}>
 <div className="row"><label>Postcode<input name="postcode" placeholder="1234 AB" maxLength={7} autoComplete="off"/></label><button disabled={busy}>Zoeken</button>
 <label>Of kies je gemeente<select disabled={busy} value={code} onChange={e=>{choose(e.target.value);set('')}}><option value="">Geen gemeente</option>{places.map(t=><option key={t.code} value={t.code}>{t.name}</option>)}</select></label></div>
 <small>Alleen bij zoeken gaat je postcode naar PDOK. We bewaren alleen je gemeentekeuze op dit apparaat.</small>
 <p role="status">{msg}</p></form></>
}
export function Local(props:LocationProps){
 return <><Locator {...props}/><Suspense fallback="Kaart laden…"><MapView {...props}/></Suspense><LocalInfo code={props.code}/></>
}
