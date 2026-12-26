import { useId } from 'react';
import { Wings } from './Botany.jsx';
export default function Meadow() {
  const id = useId().replace(/:/g, "");
  return <svg className="meadow" viewBox="0 0 600 400" aria-hidden="true">
    <defs>
      <linearGradient id={id+'field'} x2="1" y2="1"><stop stopColor="#43c7ac"/><stop offset="1" stopColor="#178a87"/></linearGradient>
      <path id={id+'glint'} d="M0 -22 Q3 -3 18 0 Q3 3 0 22 Q-3 3 -18 0 Q-3 -3 0 -22"/>
    </defs>
    <g className="drift">
      <path fill="#fff" d="M40 155q0-27 32-27 14-55 61-16 28-6 35 19 29-4 29 24Z"/>
      <path fill="#fff" d="M425 98q4-21 25-20 26-60 65-4 38-2 40 24Z"/>
      <use href={'#'+id+'glint'} x="191" y="57" fill="#f28864"/><use href={'#'+id+'glint'} x="461" y="186" fill="#7453d7"/>
    </g>
    <g transform="translate(307 175)">
      <g className="sun-rays">{Array.from({length:16},(_,i)=><rect key={i} x="-7" y="-139" width="14" height="33" rx="7" transform={'rotate('+i*22.5+')'} fill="#ffad46"/>)}</g>
      <circle r="92" fill="#ffdc65"/>
      <path d="M-48 -3q12 16 24 0m48 0q12 16 24 0M-12 21q12 12 24 0" fill="none" stroke="#502e56" strokeWidth="5" strokeLinecap="round"/>
      <g fill="#ff9576"><ellipse cx="-55" cy="19" rx="15" ry="9"/><ellipse cx="55" cy="19" rx="15" ry="9"/></g>
    </g>
    <path d="M90 400Q210 198 340 245T600 148V400" fill="#ac92ef"/>
    <path d="M0 400Q131 127 380 295T600 252V400" fill="#ffab9a"/>
    <path d="M33 400Q298 245 600 322V400" fill="#ffdf84"/>
    <path d="M106 400C287 393 393 208 600 230V400" fill={'url(#'+id+'field)'}/>
    {[[413,323,1],[479,274,.68],[541,340,1.15],[162,303,.7],[235,357,.48]].map(([x,y,k])=>
      <g key={x} transform={'translate('+x+' '+y+') scale('+k+')'}>
        <path d="M0 0Q-6 39 10 150" stroke="#275867" strokeWidth="5" fill="none"/>
        <path d="M1 68Q-34 64 -38 32Q-6 32 1 68M2 86Q6 45 42 44Q38 76 2 86" fill="#166769"/>
        {Array.from({length:8},(_,i)=><ellipse key={i} cy="-18" rx="10" ry="17" fill={x===479?'#ffb4c7':'#fffaf4'} transform={'rotate('+i*45+')'}/>)}
        <circle r="12" fill="#ffbf38"/>
      </g>)}
    <g className="drift"><Wings x={108} y={220} color="#a06bdc"/><Wings x={520} y={153} color="#fa8eac"/></g>
  </svg>;
}
