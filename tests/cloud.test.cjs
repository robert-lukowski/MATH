const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const crypto = require('node:crypto')
const source = fs.readFileSync(['cloud.js','assets/cloud.js','src/cloud.js']
  .map(name=>path.resolve(__dirname,'..',name)).find(name=>fs.existsSync(name)), 'utf8')
const config={
  apiBase:'https://demo1.execute-api.eu-central-1.amazonaws.com/v1',
  clientId:'example-client-1'.replaceAll('-',''),
  domain:'https://test.auth.eu-central-1.amazoncognito.com',
  region:'eu-central-1',userPoolId:'eu-central-1_example',analyticsEnabled:true
}
function storage(){
  const m=new Map()
  return {getItem:k=>m.get(k)||null, setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),dump:()=>[...m.values()]}
}
const site='https://example.test/MATH/'
const guest={progress:{mnozenie:3},last:'mnozenie'}
const ok=body=>({ok:true,status:200,json:async()=>body})
const raw=x=>JSON.parse(JSON.stringify(x))
function fixture({cfg=config, href=site, session=storage(), local=storage(), api}={}){
  const window={MF_CONFIG:cfg,addEventListener(){}}
  const requests=[]
  const loc=Object.assign(new URL(href),{assign(path){this.href=path},replace(path){this.href=path}})
  const document={querySelector:()=>null,getElementById:()=>null}
  const history={replaceState(_,__,url){loc.href=url}}
  const fetch=async (url,options)=>{
    requests.push({url,...options})
    if (api) return api(url,options)
    return ok({})
  }
  const context={window,document,history,location:loc,fetch,sessionStorage:session,localStorage:local,URL,
    URLSearchParams,TextEncoder,AbortController,atob,btoa,crypto:crypto.webcrypto,
    setTimeout:()=>0,clearTimeout(){},confirm:()=>true}
  const service=vm.runInNewContext(source+'\n;Cloud',context)
  let state=raw(guest)
  const init=()=>service.init({get:()=>state,set:d=>{state=raw(d)},ids:['mnozenie','gauss','det2']})
  const controls=()=>{
    const buttons=[...service.menu().matchAll(/data-cloud="(\w+)"/g)].map(([,cloud])=>({dataset:{cloud}}))
    const checkbox={}
    service.bind({querySelector:()=>({querySelectorAll:()=>buttons,querySelector:()=>checkbox})})
    return {...Object.fromEntries(buttons.map(b=>[b.dataset.cloud,b.onclick])), consent(v){checkbox.checked=v;checkbox.onchange()}}
  }
  return {service,controls,init,requests,loc,session,local,get:()=>state}
}
function fakeToken(extra={}){
  const claims={client_id:config.clientId,token_use:'access',scope:'openid email',exp:Math.ceil(Date.now()/1000)+3600,
    iss:'https://cognito-idp.'+config.region+'.amazonaws.com/'+config.userPoolId,...extra}
  return 'fake.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.test'
}
const authKey='mf:'+config.clientId+':access'
test('No endpoints or storage are used on a public build without cloud config',async()=>{
  for (const cfg of [null,{}, {...config,domain:'https://wrong.test'}, {...config,apiBase:'https://wrong.test'}]){
    const f=fixture({cfg})
    await f.init()
    f.service.event('visit')
    f.service.changed()
    assert.equal(f.service.menu(),'')
    assert.equal(f.requests.length,0)
    assert.deepEqual(f.session.dump(),[])
  }
})
test('Consent, event validation, no identity or answers in telemetry, one visit per tab',async()=>{
  const f=fixture()
  await f.init()
  f.service.event('open',{lesson:'gauss'})
  assert.equal(f.requests.length,0)
  f.controls().consent(true)
  f.service.event('visit')
  f.service.event('open',{lesson:'gauss',email:'secret'})
  f.service.event('complete',{lesson:'unknown'})
  f.service.event('exam',{score:22})
  f.service.event('exam',{score:6,answers:['private']})
  f.controls().consent(false)
  f.service.event('exam',{score:3})
  assert.deepEqual(f.requests.map(r=>JSON.parse(r.body)),[{type:'visit',first:'month'},{type:'open',lesson:'gauss'},{type:'exam',score:6}])
  for (const r of f.requests){
    assert.equal(r.url,config.apiBase+'/events')
    assert.equal(r.credentials,'omit')
    assert.equal(r.headers.Authorization,undefined)
  }
})
test('Callback fails closed if state does not match',async()=>{
  const f=fixture()
  await f.init()
  await f.controls().login()
  const g=fixture({href:site+'?code=x&state=wrong',session:f.session})
  await g.init()
  assert.equal(g.requests.length,0)
  assert.equal(g.loc.href,site)
  assert.equal(g.service.hasSession(),false)
  assert.deepEqual(g.get(),guest)
})
test('PKCE exchange, API access token only, explicit guest merge and guest restore',async()=>{
  const f=fixture()
  await f.init()
  await f.controls().login()
  const q=f.loc.searchParams
  assert.equal(q.get('redirect_uri'),site)
  assert.equal(q.get('code_challenge_method'),'S256')
  assert.equal(q.get('response_type'),'code')
  const token=fakeToken()
  const account={progress:{gauss:2},last:'gauss'}
  const g=fixture({href:site+'?code=x&state='+q.get('state'),session:f.session,api:(url,o)=>{
    if (url.endsWith('/oauth2/token')) return ok({access_token:token,id_token:'never-send',refresh_token:'never-store'})
    if (o.method==='PUT') return ok({progress:{gauss:2,mnozenie:3},last:'gauss'})
    return ok(account)
  }})
  await g.init()
  assert.equal(g.loc.href,site)
  assert.equal(g.requests.length,2)
  const verifier=g.requests[0].body.get('code_verifier')
  assert.equal(crypto.createHash('sha256').update(verifier).digest('base64url'),q.get('code_challenge'))
  assert.equal(g.requests[1].headers.Authorization,'Bearer '+token)
  assert.deepEqual(g.session.dump(),[token])
  assert.deepEqual(g.local.dump(),[])
  assert.deepEqual(g.get(),account)
  assert.equal(g.service.hasSession(),true)
  g.controls().merge()
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(JSON.parse(g.requests[2].body),{progress:{mnozenie:3}})
  assert.deepEqual(g.get().progress,{gauss:2,mnozenie:3})
  g.controls().logout()
  assert.equal(g.service.hasSession(),false)
  assert.deepEqual(g.session.dump(),[])
  assert.deepEqual(g.get(),guest)
  assert.equal(g.loc.searchParams.get('logout_uri'),site)
})
test('Reject expired, ID, or wrong audience tokens before calling API',async()=>{
  for(const tf of [{exp:10},{token_use:'id'},{client_id:'different'}]){
    const f=fixture()
    f.session.setItem(authKey,fakeToken(tf))
    await f.init()
    assert.equal(f.requests.length,0)
    assert.equal(f.service.hasSession(),false)
  }
})
test('Serial saves retain changes made while waiting for an API response',async()=>{
  let finish
  const f=fixture({api:(url,o)=>{
    if(!o.method) return ok({progress:{},last:''})
    if(JSON.parse(o.body).last==='gauss') return new Promise(resolve=>{finish=resolve})
    return ok({progress:{gauss:1,det2:1},last:'det2'})
  }})
  f.session.setItem(authKey,fakeToken({'cognito:groups':['Admins']}))
  await f.init()
  assert.ok(f.controls().report)
  f.get().last='gauss'; f.get().progress.gauss=1
  const pending=f.service.changed()
  f.get().last='det2'; f.get().progress.det2=1
  await f.service.changed()
  finish(ok({progress:{gauss:1},last:'gauss'}))
  await pending
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(f.requests.slice(1).map(r=>JSON.parse(r.body)),[{progress:{gauss:1},last:'gauss'},{progress:{det2:1},last:'det2'}])
})

test('Two tabs count two visits and one browser without a persistent id',async()=>{
  const f=fixture()
  await f.init()
  f.controls().consent(true)
  const g=fixture({local:f.local})
  await g.init()
  assert.deepEqual(JSON.parse(f.requests[0].body),{type:'visit',first:'month'})
  assert.deepEqual(JSON.parse(g.requests[0].body),{type:'visit'})
  g.controls().consent(false)
  assert.deepEqual(g.local.dump(),['no'])
})
