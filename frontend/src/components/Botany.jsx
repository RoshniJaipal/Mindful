function Daisy({x,y,color,angle}) {
  return <g transform={'translate('+x+' '+y+') rotate('+angle+')'}>
    <path d="M0 0Q-6 66 17 135" stroke="#198776" fill="none" strokeWidth="5"/>
    <path d="M2 60Q-35 56 -38 27Q-5 27 2 60M7 87Q8 40 47 44Q41 79 7 87" fill="#51b696"/>
    <g className="petals">{Array.from({length:8},(_,i)=><ellipse key={i} cy="-20" rx="12" ry="19" transform={'rotate('+45*i+')'} fill={color}/>)}</g>
    <circle r="13" fill="#ffbe44"/>
  </g>;
}
export function Wings({x=0,y=0,color='#9468d3'}) {
  return <g transform={'translate('+x+' '+y+') rotate(-20)'}><g className="wings">
    <path d="M0 0C-46-62-62-9-29 5C-41 31-10 39 0 7C13 39 45 30 29 5C62-9 46-62 0 0" fill={color}/>
    <path d="M0-6V14M0-5Q-1-19-9-20M0-5Q1-19 9-20" fill="none" stroke="#483861" strokeWidth="3" strokeLinecap="round"/>
    <circle cx="-26" cy="-7" r="6" fill="#fff9"/><circle cx="26" cy="-7" r="6" fill="#fff9"/>
  </g></g>;
}
export default function Botany({kind}) {
  return <svg viewBox="0 0 220 190" className="botany" aria-hidden="true">
    <circle cx="110" cy="94" r="87" fill="#ffffff69"/>
    {kind==='depression' ? <><Daisy x={57} y={97} color="#ffa28e" angle={-17}/><Daisy x={127} y={54} color="#f783a8" angle={10}/><Daisy x={168} y={121} color="#fffdf5" angle={30}/></>
    : kind==='anxiety' ? <><path fill="white" d="M28 82q-2-19 22-20 20-54 55-12 23-4 26 15 20 0 21 17Z"/>
      <path d="M74 181Q120 142 156 42" stroke="#167a68" strokeWidth="5" fill="none"/>
      {Array.from({length:4},(_,i)=><g key={i} transform={'translate('+(90+i*20)+' '+(160-i*34)+') rotate(24)'}>
      <path d="M0 0Q-46 4-55-35Q-9-39 0 0" fill={i%2?'#56b991':'#208975'}/><path d="M0 0Q34 8 44-37Q12-36 0 0" fill="#91d5a5"/></g>)}</>
    : kind==='bipolar' ? <><circle cx="75" cy="74" r="40" fill="#ffdc65"/><path d="M151 36A66 66 0 1 0 204 122Q115 143 151 36" fill="#997add"/><g fill="#fff" className="drift"><path d="M164 52l6 18 18 6-18 6-6 18-6-18-18-6 18-6Z"/><circle cx="54" cy="145" r="7"/></g></>
    : <><path d="M20 148Q58 192 118 130T210 52" stroke="white" strokeWidth="5" strokeDasharray="6 8" fill="none"/><Wings x={78} y={67}/><Wings x={155} y={121} color="#ff9dae"/></>}
  </svg>;
}
