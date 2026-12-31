// Eight illustrative cabinets, four servers each. No physical layout claim.
function hall(mode) {
  const empty=mode==='empty', plan=mode==='plan'
  const light=({live:'#8affca',clear:'#73dbff',hold:'#ffc578',plan:'#7cdbff',empty:'#4d6a7f'})[mode]
  const tile=(x,y,w,h)=>[200+(x-y)*19,45+(x+y)*7.7,w,h]
  let drawing='<defs><linearGradient id="floor" x2="0.3" y2="1"><stop stop-color="#395366"/><stop offset="1" stop-color="#1d3244"/></linearGradient><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#4b667a"/></pattern></defs><rect width="400" height="210" fill="url(#dots)" opacity=".45"/>'
  function path(d,fill,stroke='none',extra=''){
    drawing+='<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" '+extra+'/>'
  }
  path('M10 122l190 77 190-77v8l-190 77L10 130Z','#0b131f','#314d60')
  path('M10 122V85L200 8v37Z','#233c4c','#416478')
  path('M390 122V85L200 8v37Z','#1b3041','#416478')
  for(let i=0;i<10;i++){
    for(const dir of [1,-1]){
      const x=200+dir*i*19,y=8+i*7.7
      path('M'+x+' '+y+'v37','none','#435b6a')
      if(i%2===0) path('M'+(x+dir*4)+' '+(y+8)+'l'+(dir*29)+' 11.75','none','#9aced9','stroke-width="2.3"')
    }
  }
  path('M10 122L200 45l190 77-190 77Z','url(#floor)','#567487')
  for (let i=1;i<10;i++) for(const dir of [1,-1]) {
    path('M'+(200+dir*i*19)+' '+(45+i*7.7)+'l'+(-dir*190)+' 77','none','#435f71','stroke-width=".7"')
  }
  for(let i=0;i<2;i++) for(let j=0;j<4;j++){
    const [x,y]=tile(1+j*2,1.65+i*4)
    drawing+='<g transform="translate('+x+','+y+')">'
    path('M0 0l27 11-27 11-27-11Z','#142938',light,'stroke-dasharray="4 2"')
    if(!empty){
      if(plan)drawing+='<g opacity=".46">'
      path('M-24 10l24 10v-48l-24-10Z','#324e64',light,'stroke-width=".7"')
      path('M0 20l24-10v-48L0-28Z','#0a1a27',light,'stroke-width=".7"')
      path('M0-28l24-10-24-10-24 10Z','#648498',light,'stroke-width=".7"')
      for(let f=0;f<4;f++){
        const top=f*10-24
        path('M3 '+top+'l18-7v7L3 '+(top+7)+'Z','#233f52','#567989','stroke-width=".55"')
        path('M5 '+(top+3)+'l5-2','none',light,'stroke-width="2.5"')
        path('M-18 '+(top-8)+'l12 5','none','#142a3b','stroke-width="5"')
      }
      if(plan)drawing+='</g>'
    }
    drawing+='</g>'
  }
  return '<svg class="hall" viewBox="0 0 400 212" role="img" aria-label="Hall 01, '+(empty?'empty':plan?'preview of eight cabinets':'eight cabinets with four servers each')+'">'+drawing+'</svg>'
}
