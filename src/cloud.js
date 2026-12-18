// Opcjonalna synchronizacja. Pusta konfiguracja oznacza brak żądań sieciowych.
const Cloud = (() => {
  function configuration() {
    const cfg = window.MF_CONFIG
    if (!cfg || location.protocol !== 'https:') return null
    const {region, clientId, userPoolId} = cfg
    if (!/^[a-z]{2}-[a-z]+-\d+$/.test(region || '') ||
        !/^[a-z0-9]{6,128}$/i.test(clientId || '') ||
        typeof userPoolId!=='string' || !userPoolId.startsWith(region + '_')) return null
    const apiBase = String(cfg.apiBase).replace(/\/$/, '')
    const domain = String(cfg.domain).replace(/\/$/, '')
    if (!/^https:\/\/[a-z0-9]+\.execute-api\.[a-z0-9-]+\.amazonaws\.com(\/[a-zA-Z0-9_-]+)?$/.test(apiBase) ||
        !apiBase.includes('.execute-api.' + region + '.') ||
        !/^https:\/\/[a-z0-9-]+\.auth\.[a-z0-9-]+\.amazoncognito\.com$/.test(domain) ||
        !domain.includes('.auth.' + region + '.')) return null
    return {apiBase, domain, region, userPoolId, clientId, analytics:cfg.analyticsEnabled === true}
  }
  const cfg = configuration()
  const disabled = () => {}
  if (!cfg) return {init:disabled, changed:disabled, event:disabled, menu:()=>'', bind:disabled, hasSession:()=>false}

  const callback = new URL('./', location.href).href
  const prefix = 'mf:' + cfg.clientId + ':'
  const sessionKey = prefix + 'access'
  const pendingKey = prefix + 'pkce'
  const optKey = prefix + 'counts-v1'
  const counted = prefix + 'counted'
  const lastVisit = prefix + 'last-day'
  const authData = {client_id:cfg.clientId, redirect_uri:callback}
  let bridge, guest, active = null, known, busy = false, applying = false
  let status = '', sessionWarning = '', expiryTimer, opt = false, adminOpen = false
  const translate = (value) => {
    const progress = {}
    for (const id of bridge.ids) {
      const n = value?.progress?.[id]
      if (Number.isInteger(n) && n > 0 && n <= 3) progress[id] = n
    }
    return {progress, last:bridge.ids.includes(value?.last) ? value.last : ''}
  }
  const snapshot = () => translate(bridge.get())
  function apply(value) {
    applying = true
    try { bridge.set(translate(value)) } finally { applying = false }
  }
  function show() {
    const panel = document.querySelector('.mf-account')
    if (!panel?.isConnected) return
    const container = panel.parentElement
    panel.outerHTML = menu()
    bind(container)
  }
  function notify() {
    if (!document.getElementById('stats')?.open) document.getElementById('progress')?.click()
    show()
  }
  function clearToken() {
    try { sessionStorage.removeItem(sessionKey) } catch {}
  }
  function expire() {
    clearTimeout(expiryTimer)
    clearToken()
    active = null
    adminOpen = false
    known = null
    busy = false
    status = 'Sesja wygasła. Wróciłeś do postępu gościa. Zaloguj się ponownie, żeby pobrać wyniki z konta.'
    apply(guest)
    notify()
  }
  // Żadne żądanie z tokenem nie może pójść za przekierowaniem.
  async function request(url, options = {}) {
    const abort = new AbortController()
    const timer = setTimeout(()=>abort.abort(), 12000)
    try {
      const response = await fetch(url, {
        credentials:'omit', cache:'no-store', redirect:'error', referrerPolicy:'no-referrer',
        signal:abort.signal, ...options
      })
      if (!response.ok) throw new Error(String(response.status))
      return await response.json()
    } finally { clearTimeout(timer) }
  }
  function api(token, path, body) {
    const headers = {Authorization:'Bearer ' + token}
    if (!body) return request(cfg.apiBase + path, {headers})
    headers['Content-Type'] = 'application/json'
    return request(cfg.apiBase + path, {headers, method:'PUT', body:JSON.stringify(body), keepalive:true})
  }
  function b64url(bytes) {
    return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  }
  const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)))
  async function login() {
    try {
      const state = random(), verifier = random()
      const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
      sessionStorage.setItem(pendingKey, JSON.stringify({state, verifier, at:Date.now()}))
      const q = new URLSearchParams({...authData, response_type:'code', scope:'openid email',
        state, code_challenge_method:'S256', code_challenge:b64url(new Uint8Array(digest))})
      location.assign(cfg.domain + '/oauth2/authorize?' + q)
    } catch {
      status = 'Logowanie wymaga dostępu do pamięci sesji i bezpiecznego połączenia.'
      show()
    }
  }
  async function callbackToken(q) {
    const stored = sessionStorage.getItem(pendingKey)
    sessionStorage.removeItem(pendingKey)
    const pending = JSON.parse(stored || 'null')
    if (!pending || q.has('error') || q.getAll('code').length !== 1 || q.getAll('state').length !== 1 ||
        !pending.state || q.get('state') !== pending.state || !pending.verifier ||
        !Number.isFinite(pending.at) || Math.abs(Date.now()-pending.at)>600000) throw Error()
    const data = await request(cfg.domain+'/oauth2/token', {
      method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({...authData,grant_type:'authorization_code',code:q.get('code'),code_verifier:pending.verifier})
    })
    return data.access_token
  }
  function logout() {
    if ((busy || (known && delta(snapshot()))) && !confirm('Nie wszystkie wyniki zapisano. Wylogować się mimo to?')) return
    clearTimeout(expiryTimer)
    clearToken()
    active = null
    known = null
    busy = false
    adminOpen = false
    apply(guest)
    location.replace(cfg.domain + '/logout?' + new URLSearchParams({client_id:cfg.clientId, logout_uri:callback}))
  }
  // Metadane do wyświetlenia interfejsu. Podpis, zakres i dostęp weryfikują API Gateway i Lambda.
  function metadata(token) {
    const raw = token.split('.')[1].replaceAll('-','+').replaceAll('_','/')
    const data = JSON.parse(atob(raw))
    if (data.token_use !== 'access' || data.client_id !== cfg.clientId ||
        data.iss !== 'https://cognito-idp.'+cfg.region+'.amazonaws.com/'+cfg.userPoolId ||
        !Number.isFinite(data.exp) || data.exp*1000 <= Date.now() ||
        !String(data.scope).split(' ').includes('openid')) throw Error()
    return {expires:data.exp*1000, admin:Array.isArray(data['cognito:groups']) && data['cognito:groups'].includes('Admins')}
  }
  async function init(io) {
    bridge = io
    if (cfg.analytics) {
      try { opt = localStorage.getItem(optKey)==='yes' } catch {}
      window.addEventListener('storage',e=>{
        if (e.key===optKey || e.key===null) { opt=e.newValue==='yes'; show() }
      })
      event('visit')
    }
    const q = new URLSearchParams(location.search)
    const returning = q.has('code') || q.has('error')
    if (returning) history.replaceState(null,'',callback)
    let token
    try {
      token = returning ? await callbackToken(q) : sessionStorage.getItem(sessionKey)
      if (!token && !returning) return
      const info = metadata(token)
      const data = await api(token,'/progress')
      if (!data?.progress || typeof data.progress !== 'object') throw Error()
      guest = snapshot()
      sessionStorage.setItem(sessionKey,token)
      known = translate(data)
      active = {token,...info}
      expiryTimer = setTimeout(expire,Math.max(1,info.expires-Date.now()))
      status = 'Postęp pobrany z konta.'
      apply(known)
      if (returning) notify()
    } catch {
      clearToken()
      active = null
      status = 'Nie udało się otworzyć konta. Zachowano wyniki gościa. Spróbuj zalogować się ponownie.'
      notify()
    }
  }
  function delta(local) {
    const patch = {}, progress = {}
    for (const [id,n] of Object.entries(local.progress)) if ((known.progress[id] || 0)<n) progress[id]=n
    if (Object.keys(progress).length) patch.progress=progress
    if (local.last && local.last !== known.last) patch.last=local.last
    return Object.keys(patch).length ? patch : undefined
  }
  const merge = (account,other) => {
    const next = translate(account)
    for (const [id,n] of Object.entries(other.progress)) next.progress[id]=Math.max(n,next.progress[id]||0)
    return next
  }
  async function sync(manual=false) {
    if (!active || busy || applying) return
    const session = active
    const base = snapshot()
    const patch = delta(base)
    if (!patch && !manual) return
    busy = true
    status = 'Synchronizacja…'
    show()
    let success = false
    try {
      const data = await api(session.token,'/progress',patch)
      if (active !== session) return
      if (!data?.progress || typeof data.progress!=='object') throw Error()
      known = translate(data)
      // Zachowaj poprawne odpowiedzi udzielone w trakcie zapisu i nie nadpisuj nowszej lekcji.
      const current = snapshot()
      const combined = merge(known,current)
      if (current.last !== base.last) combined.last=current.last
      if (patch?.progress && Object.entries(patch.progress).some(([id,n])=>(known.progress[id]||0)<n)) throw Error()
      if (combined.last!==current.last || bridge.ids.some(id=>combined.progress[id]!==current.progress[id])) apply(combined)
      success = true
      status = 'Postęp zsynchronizowany.'
    } catch (e) {
      if (active !== session) return
      if (e.message==='401') return expire()
      status = 'Synchronizacja nie powiodła się. Spróbuj ponownie przed odświeżeniem strony.'
    } finally {
      if (active === session) {
        busy = false
        show()
        if (success && delta(snapshot())) void sync()
      }
    }
  }
  // Anonimowe liczniki po zgodzie. Nigdy nie przesyłamy tokenu, identyfikatora ani wpisanych odpowiedzi.
  function event(type,extra={}) {
    if (!opt || !bridge || !cfg.analytics) return
    const payload={type}
    if (type==='visit') {
      try {
        const today=new Date().toISOString().slice(0,10)
        if (sessionStorage.getItem(counted)===today) return
        sessionStorage.setItem(counted,today)
        // No persistent identifier. The date never leaves the browser.
        try {
          const previous=localStorage.getItem(lastVisit)||''
          localStorage.setItem(lastVisit,today)
          if (previous!==today) payload.first=previous.slice(0,7)===today.slice(0,7)?'day':'month'
        } catch {}
      } catch { return }
    } else if (type==='open' || type==='complete') {
      if (!bridge.ids.includes(extra.lesson)) return
      payload.lesson=extra.lesson
    } else if (type==='exam') {
      if (!Number.isInteger(extra.score) || extra.score<0 || extra.score>10) return
      payload.score=extra.score
    } else return
    fetch(cfg.apiBase+'/events', {method:'POST', headers:{'Content-Type':'application/json'},
      credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,
      body:JSON.stringify(payload)}).catch(()=>{})
  }
  async function stats(area) {
    const session = active
    area.textContent = 'Pobieranie statystyk…'
    try {
      const data = await api(session.token,'/stats')
      if (active!==session || !area.isConnected) return
      const n=value=>Number.isSafeInteger(value)&&value>=0?value:0
      const days=data.days.slice(-30)
      const total=k=>days.reduce((a,r)=>a+n(r[k]),0)
      const exams=total('exams')
      const average=exams?(total('scoreSum')/exams).toLocaleString('pl',{maximumFractionDigits:1})+'/10':'—'
      area.innerHTML='<h3>Zasięg · UTC</h3><dl><dt>Przeglądarki dzisiaj</dt><dd>'+n(days.at(-1)?.browsers)+'</dd><dt>Od początku miesiąca</dt><dd>'+n(data.monthBrowsers)+'</dd></dl>'+
        '<h3>Ostatnie 30 dni · UTC</h3><dl><dt>Wizyty</dt><dd>'+total('visits')+
        '</dd><dt>Otwarcia lekcji</dt><dd>'+total('opened')+'</dd><dt>Ukończenia</dt><dd>'+total('completed')+
        '</dd><dt>Egzaminy</dt><dd>'+exams+'</dd><dt>Średni wynik</dt><dd>'+average+'</dd></dl>'+
        '<p>Liczymy dobrowolne zgłoszenia. Wizyta to użycie karty w danym dniu. Jedna osoba może korzystać z kilku przeglądarek lub wyczyścić dane. Zasięg jest szacunkiem.</p>'+
        '<table><thead><tr><th>Lekcja</th><th>Otwarto</th><th>Ukończono</th></tr></thead><tbody></tbody></table>'+
        '<details><summary>Dane dzienne</summary><table><thead><tr><th>Dzień</th><th>Przegl.</th><th>Wizyty</th><th>Egzaminy</th></tr></thead><tbody></tbody></table></details>'
      const [topics,daily]=area.querySelectorAll('tbody')
      function row(el,values) {
        const tr=el.insertRow()
        for (const value of values) tr.insertCell().textContent=value
      }
      const ranks=bridge.ids.filter(id=>data.lessons?.[id]).sort((a,b)=>n(data.lessons[b].opened)-n(data.lessons[a].opened))
      if (!ranks.length) row(topics,['Brak danych','—','—'])
      for (const id of ranks) {
        const label=typeof findLesson==='function'?findLesson(id)?.name:id
        row(topics,[label || id,n(data.lessons[id].opened),n(data.lessons[id].completed)])
      }
      for (const d of days) row(daily,[String(d.date).slice(0,10),n(d.browsers),n(d.visits),n(d.exams)])
    } catch {
      area.textContent='Nie można pobrać raportu. Sprawdź dostęp administratora.'
    }
  }
  function menu() {
    const canMerge=active && guest && Object.keys(guest.progress).some(id=>guest.progress[id]>(snapshot().progress[id]||0))
    const button=(name,title,primary=false)=>'<button type="button" class="'+(primary?'primary':'')+'" data-cloud="'+name+'">'+title+'</button>'
    return '<section class="mf-account"><h3>'+(active?'Konto studenta':'Synchronizacja na urządzeniach')+'</h3>'+
      '<p role="status">'+status+'</p>'+
      (active?'<div>'+button('sync','Synchronizuj',true)+button('logout','Wyloguj')+'</div>'+
        (canMerge?'<p>Możesz dodać do konta wyniki gościa z tej przeglądarki. Zachowamy wyższy wynik z każdej lekcji.</p>'+button('merge','Dodaj wyniki gościa'):'')+
        (active.admin?button('report',adminOpen?'Ukryj raport':'Raport administratora')+'<section class="mf-report" aria-live="polite"></section>':'')
        :'<p>Po zalogowaniu możesz kontynuować naukę na innym urządzeniu. Wyniki gościa pozostają oddzielne.</p>'+button('login','Zaloguj się lub załóż konto',true))+
      (cfg.analytics?'<label><input type="checkbox" '+(opt?'checked':'')+'> Zgadzam się na udział w statystykach kursu.</label>'+
        '<p>Zliczamy przeglądarki, wizyty, otwarcia i ukończenia lekcji oraz wyniki egzaminów. Datę wizyty zapisujemy na tym urządzeniu, aby ograniczyć powtórzenia. Zdarzenia wysyłamy do AWS bez danych konta. Możesz wycofać zgodę tutaj.'+sessionWarning+'</p>':'')+'</section>'
  }
  function bind(container) {
    const panel=container.querySelector('.mf-account')
    if (!panel) return
    const actions={
      login,logout, sync:()=>sync(true),
      merge:()=>{
        const combined=merge(snapshot(),guest)
        if (!combined.last) combined.last=guest.last
        apply(combined)
        void sync()
      },
      report:()=>{adminOpen=!adminOpen;show()}
    }
    for (const btn of panel.querySelectorAll('[data-cloud]')) {
      const key=btn.dataset.cloud
      btn.disabled=busy && key!=='logout'
      btn.onclick=actions[key]
    }
    const checkbox=panel.querySelector('input')
    if (checkbox) checkbox.onchange=()=>{
      opt=checkbox.checked
      try {
        localStorage.setItem(optKey,opt?'yes':'no')
        if(!opt)localStorage.removeItem(lastVisit)
        sessionWarning=''
      } catch {sessionWarning=' Ta zmiana obowiązuje tylko do odświeżenia strony.'}
      if (opt) event('visit')
      show()
    }
    if (active?.admin && adminOpen) void stats(panel.querySelector('.mf-report'))
  }
  window.addEventListener('pageshow',e=>{
    if (e.persisted && active) {
      try { if (sessionStorage.getItem(sessionKey)!==active.token) expire() } catch { expire() }
    }
  })
  return {init, menu, bind, event, changed:()=>sync(), hasSession:()=>!!active}
})()
