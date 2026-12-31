const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const read=name=>fs.readFileSync(require.resolve('../docs/discovery/'+name),'utf8')
const terms=read('reserve.html').match(/<script id="terms">([\s\S]*?)<\/script>/)[1]
const capitalStudy={options:[{key:'full',now:240000000},{key:'wait',now:0}]}
const {choose,result,books,hallDecision}=vm.runInNewContext(terms+read('route-finance.js')+
  ';({choose,result,books,hallDecision})',{capitalStudy})
test('first-hall hold buys no second slot, including after replay',()=>{
  for(const [held,market,act,cents] of [
    [true,2,'exercise',544887402],[true,0,'spot',644887402],[true,1,'spot',444887402],
    [false,0,'spot',694887402],[false,1,'spot',494887402]
  ]){
    const order=result(choose(held),market,act)
    for(const operator of ['crew','read']){
      const input={operator,order,book:books(order,'paid')}
      for(const slot of [false,true,false,true]){
        const {forecast:f,books:b}=hallDecision(input,slot)
        assert.equal(f.closing,cents-(slot?240000000:0))
        assert.equal(f.closing+f.credit,cents)
        assert.equal(f.floor,100000000)
        assert.equal(f.delivery.fee,held?50000000:0)
        assert.equal(f.delivery.unbilled,184960)
        assert.equal(f.delivery.credit,1445)
        assert.equal(b.collected,135019355)
        assert.equal(b.outstanding,0)
        assert.ok(f.closing-f.floor>=100000000)
      }
    }
  }
})
test('no Lumen application for lost orders, held evidence or uncollected invoices',()=>{
  const order=result(choose(true),0,'spot')
  for(const phase of ['held','sample','hold','verified','active','loss','close','pending']){
    assert.throws(()=>hallDecision({order,operator:'read',book:books(order,phase)},true))
  }
  const book=books(order,'paid')
  const valid={order,book,operator:'crew'}
  for(const bad of [{order:result(choose(false),2,'auto')},{operator:null},
    {book:{...book,bank:book.bank+book.unbilled}},{book:{...book,serving:31}},
    {book:{...book,frame:{...book.frame,collected:book.frame.gross}}}]){
    assert.throws(()=>hallDecision({...valid,...bad},false))
  }
})
