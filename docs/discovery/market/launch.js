// Only the close control is shared. The exercise owns no campaign state.
function marketPreview(){
  const dialog=el('marketDesk')
  const button=document.createElement('button')
  button.id='tryMarket'
  button.innerHTML='<small>Optional CEO practice · 2 min</small>What if you only lease 24 of 32 servers? →'
  button.onclick=()=>{
    if(dialog.open)return
    const frame=document.createElement('iframe')
    frame.name='northstar-leasing'
    frame.title='Northstar leasing desk'
    frame.src='market/index.html'
    dialog.onclose=()=>frame.remove()
    dialog.append(frame)
    dialog.showModal()
  }
  el('task').append(button)
}
