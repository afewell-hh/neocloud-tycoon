// Offline single-company proof. IDs stand for already verified records for
// Hall 01, never raw browser events, course timestamps or requested amounts.
const {deliveryAccount}=require('./account.cjs')
const H=3600000, M=730*H, launch=Date.UTC(2026,0,1,12)
const offers=[
  {id:'buy-a',cents:2195200000},
  {id:'buy-b',cents:2220200000}
]
function quote(at) {
  const item=offers[Math.floor((at-launch)/H)]
  return item ? {...item} : null
}
function desk(clock,capital=2500000000) {
  return deliveryAccount(launch,capital,clock,(id,s)=>{
    const has=key=>s.commands.some(c=>c.id===key)
    switch(id) {
      case 'installation': return {kind:'milestone',milestone:'installation'}
      case 'buy-a':
      case 'buy-b': {
        const offer=quote(s.through)
        if(!has('installation') || offer?.id!==id || has('buy-a') || has('buy-b'))
          throw Error('quote unavailable or installation requirement missing')
        return {kind:'purchase',cents:offer.cents}
      }
      case 'provision':
        if(has('buy-a')||has('buy-b')) return {kind:'milestone',milestone:'provision'}
        break
      case 'accept':
        if(has('provision')) return {kind:'milestone',milestone:'accepted'}
        break
      case 'sign':
        if(has('accept')) return {kind:'sign'}
        break
      case 'settle': return {kind:'settle',month:1}
    }
    throw Error('unverified or out of order')
  })
}
module.exports={desk,H,M,launch,quote}
