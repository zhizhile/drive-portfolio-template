import * as THREE from 'three/webgpu'
import { Game } from './Game/Game.js'

// Local preview only. The original game remains responsible for rendering,
// suspension, wheel animation, scenery and free-driving physics.
export function createGuidedController({ onReady, onStateChange, onArrival } = {}) {
  const state = { ready: false, mode: 'guided', chapter: 0, moving: false, caseOpen: false, nearProject: false }
  let game, body, destroyed = false, route = null, savedGuide = null, caseSnapshot = null
  let pendingChapter = 0, lastPublished = '', arrivalTimer = 0, readyTimer
  let anchors = [], cruisingSpeed = 0, targetChapter = 0, originalEnabled = true
  let rideHeight = 1.05, wheelRest = [], cameraLead = 0
  let projectStop = null, restoreFade = null, restoreTimer = 0, fadeTimer = 0, restoreGeneration = 0
  const up = new THREE.Vector3(0, 1, 0)
  const identity = { x: 0, y: 0, z: 0, w: 1 }
  const rotation = new THREE.Quaternion()
  const movingKeys = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','KeyB','KeyR','KeyE','KeyF'])
  const snapshot = () => ({
    position: { ...body.translation() }, quaternion: { ...body.rotation() },
    enabled: body.isEnabled(), chapter: state.chapter
  })
  function getState() {
    return { ...state, chapterId: ['introduction','capabilities','products'][state.chapter],
      position: game ? { ...body.translation() } : null,
      progress: route ? route.index / Math.max(1, route.points.length) : 1 }
  }
  function publish(force = false) {
    const signature = JSON.stringify(state)
    if (force || signature !== lastPublished) { lastPublished = signature; onStateChange?.(getState()) }
  }
  function clearInput() {
    if (!game) return
    for (const action of game.inputs.actions.values()) {
      for (const key of [...action.activeKeys]) game.inputs.end(key)
    }
    game.inputs.keyboard.pressed.length = 0
    game.inputs.nipple.reset?.()
    game.player.accelerating = game.player.steering = game.player.boosting = 0
    game.player.braking = 1
    game.player.suspensions.fill('low')
  }
  function trackCar() {
    game.view.setMode(game.view.constructor.MODE_DEFAULT)
    game.view.cinematic.end()
    game.view.focusPoint.isTracking = true
    game.view.focusPoint.magnet.active = false
    game.view.focusPoint.easing = 1
  }
  function lockGuide() {
    clearInput()
    game.inputs.filters.clear()
    game.inputs.filters.add('guided-preview')
    game.player.state = game.player.constructor.STATE_LOCKED
    game.physicalVehicle.deactivate()
    body.setLinvel({ x: 0, y: 0, z: 0 }, false)
    body.setAngvel({ x: 0, y: 0, z: 0 }, false)
  }
  function unlockDrive() {
    clearInput()
    game.inputs.filters.clear()
    game.inputs.filters.add('wandering')
    game.player.state = game.player.constructor.STATE_DEFAULT
    game.physicalVehicle.activate()
    trackCar()
  }
  function closeNativePanels() {
    game.menu?.close()
    game.modals?.close()
    game.world?.areas?.projects?.close()
    game.world?.areas?.lab?.close()
  }
  function groundAt(x, z) {
    const floorHandle = game.world?.floor?.physical?.body?.handle
    const ray = new game.RAPIER.Ray({ x, y: 18, z }, { x: 0, y: -1, z: 0 })
    const hit = game.physics.world.castRay(ray, 30, true, undefined, undefined, undefined, body,
      collider => floorHandle === undefined
        ? collider.collisionGroups() === game.physics.categories.floor
        : collider.parent()?.handle === floorHandle)
    return hit ? 18 - hit.timeOfImpact : 0
  }
  function obstructionAt(x, z, parking = false) {
    const ground = groundAt(x, z)
    if (ground < -.55) return true // Keep the guided route away from water.
    let blocked = false
    const floorHandles = new Set([
      game.world?.floor?.physical?.body?.handle,
      game.world?.floor?.bedRock?.physical?.body?.handle,
      game.world?.waterSurface?.ice?.physical?.body?.handle
    ])
    game.physics.world.intersectionsWithShape(
      // Sample the chassis, not a sphere which extends below the road. The old
      // sphere falsely blocked drivable paving, ice and short scenery bases.
      { x, y: ground + (parking ? .75 : .95), z }, identity,
      parking ? new game.RAPIER.Cuboid(1.95, .7, 1.95) : new game.RAPIER.Cuboid(.85, .3, .85),
      collider => { blocked = true; return false },
      undefined, undefined, undefined, body,
      collider => !collider.isSensor()
        && collider.isEnabled()
        && collider.parent()?.isEnabled() !== false
        && !floorHandles.has(collider.parent()?.handle)
        && collider.collisionGroups() !== game.physics.categories.floor
    )
    return blocked
  }
  function safeParkingAt(x,z) {
    // The real chassis is 2.6 x 1.7m and its bumper 3 x 1.8m. A square
    // enclosing its full turning footprint also clears wheel-height props.
    if(obstructionAt(x,z,true))return false
    const heights=[groundAt(x,z)]
    for(const dx of [-1.4,1.4])for(const dz of [-1.1,1.1])heights.push(groundAt(x+dx,z+dz))
    return Math.min(...heights)>-.55&&Math.max(...heights)-Math.min(...heights)<.2
  }
  function segmentClear(a, b) {
    const count = Math.max(1, Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.65))
    for (let i=1; i<=count; i++) {
      const t=i/count
      if (obstructionAt(THREE.MathUtils.lerp(a.x,b.x,t),THREE.MathUtils.lerp(a.z,b.z,t))) return false
    }
    return true
  }
  // A small A* grid queries the actual scene colliders, so the guided vehicle
  // does not cut through the large signs, trees, rocks or project scenery.
  function findRoute(from, target, exact = false) {
    if((exact||safeParkingAt(target.x,target.z))&&segmentClear(from,target))return[{x:from.x,z:from.z},{x:target.x,z:target.z}]
    const step=1, margin=11
    const minX=Math.min(from.x,target.x)-margin, minZ=Math.min(from.z,target.z)-margin
    const width=Math.ceil((Math.abs(from.x-target.x)+margin*2)/step)+1
    const height=Math.ceil((Math.abs(from.z-target.z)+margin*2)/step)+1
    const key=(x,z)=>z*width+x
    const toPoint=k=>({x:minX+(k%width)*step,z:minZ+Math.floor(k/width)*step})
    const toKey=p=>key(Math.round((p.x-minX)/step),Math.round((p.z-minZ)/step))
    const start=toKey(from), requestedEnd=toKey(target), blocked=new Map([[start,false]])
    const isBlocked=k=>{if(!blocked.has(k)){const p=toPoint(k);blocked.set(k,obstructionAt(p.x,p.z))}return blocked.get(k)}
    // Keep every nearby possible parking spot. The nearest empty point may be
    // on the other side of a fence, so a later reachable candidate can win.
    const candidates=[]
    for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++){
      const ex=requestedEnd%width+dx,ez=Math.floor(requestedEnd/width)+dz
      if(ex<0||ez<0||ex>=width||ez>=height)continue
      const k=key(ex,ez),p=toPoint(k);if(!isBlocked(k)&&safeParkingAt(p.x,p.z))candidates.push(k)
    }
    candidates.sort((a,b)=>{const pa=toPoint(a),pb=toPoint(b);return Math.hypot(pa.x-target.x,pa.z-target.z)-Math.hypot(pb.x-target.x,pb.z-target.z)})
    if(!candidates.length)return null
    let end=candidates[0]
    const cost=new Map([[start,0]]), previous=new Map(), open=new Set([start]), closed=new Set()
    const endPoint=toPoint(end)
    const heuristic=k=>{const p=toPoint(k);return Math.hypot(p.x-endPoint.x,p.z-endPoint.z)}
    let found=false
    for(let iteration=0;open.size&&iteration<4000;iteration++){
      let current=-1,best=Infinity
      for(const k of open){const f=cost.get(k)+heuristic(k);if(f<best){best=f;current=k}}
      if(current===end){found=true;break}
      open.delete(current);closed.add(current)
      const cx=current%width,cz=Math.floor(current/width)
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dz)continue
        const nx=cx+dx,nz=cz+dz
        if(nx<0||nz<0||nx>=width||nz>=height)continue
        const next=key(nx,nz)
        if(closed.has(next)||isBlocked(next))continue
        if(dx&&dz&&(isBlocked(key(cx+dx,cz))||isBlocked(key(cx,cz+dz))))continue
        const nextCost=cost.get(current)+Math.hypot(dx,dz)*step
        if(nextCost<(cost.get(next)??Infinity)){cost.set(next,nextCost);previous.set(next,current);open.add(next)}
      }
    }
    if(!found){end=candidates.find(k=>closed.has(k));if(end===undefined)return null}
    const raw=[]
    for(let k=end;k!==undefined;k=previous.get(k)){raw.unshift(toPoint(k));if(k===start)break}
    raw[0]={x:from.x,z:from.z}
    if(end===requestedEnd&&(exact||safeParkingAt(target.x,target.z))&&!obstructionAt(target.x,target.z))raw.push({x:target.x,z:target.z})
    const points=[raw[0]]
    for(let i=0;i<raw.length-1;){let next=i+1;for(let j=i+2;j<raw.length;j++){if(!segmentClear(raw[i],raw[j]))break;next=j}points.push(raw[next]);i=next}
    if(exact&&Math.hypot(points.at(-1).x-target.x,points.at(-1).z-target.z)>.15)return null
    return points
  }
  function cancelRestore() {
    restoreGeneration++
    clearTimeout(restoreTimer);clearTimeout(fadeTimer)
    restoreFade?.remove();restoreFade=null
    delete state.restoring
  }
  function restoreSavedStop(stop) {
    // A free drive may end across a river, behind a fence, or outside the local
    // navigation grid. Returning to the guide must still have a reliable exit.
    const generation=++restoreGeneration
    route=null;state.chapter=targetChapter=stop.chapter;state.moving=true;state.restoring=true
    delete state.routeNotice
    restoreFade=document.createElement('div')
    restoreFade.setAttribute('aria-hidden','true')
    restoreFade.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#eee3d2;opacity:0;transition:opacity 220ms ease;pointer-events:auto'
    document.body.append(restoreFade)
    void restoreFade.offsetWidth
    restoreFade.style.opacity='1'
    publish(true)
    restoreTimer=setTimeout(()=>{
      if(destroyed||generation!==restoreGeneration)return
      const position={...stop.destination}
      if(!Number.isFinite(position.y))position.y=groundAt(position.x,position.z)+rideHeight
      body.setTranslation(position,false)
      if(stop.quaternion)body.setRotation(stop.quaternion,false)
      body.setLinvel({x:0,y:0,z:0},false);body.setAngvel({x:0,y:0,z:0},false)
      game.physicalVehicle.position?.copy(position)
      game.player.position?.copy(position)
      // Any discontinuity is hidden by the fade, including the follow camera.
      const focus=game.view.focusPoint
      focus.trackedPosition.copy(position)
      for(const point of [focus.position,focus.smoothedPosition])if(point){point.x=position.x;point.z=position.z}
      delete state.restoring
      finishJourney()
      restoreFade.style.opacity='0'
      fadeTimer=setTimeout(()=>{restoreFade?.remove();restoreFade=null},260)
    },260)
  }
  function startJourney(index, destination = anchors[index], returnStop = null) {
    cancelRestore()
    clearTimeout(arrivalTimer)
    route=null
    state.moving=false
    cruisingSpeed=0
    clearInput(); closeNativePanels(); lockGuide(); trackCar()
    const start={...body.translation()}
    const points=findRoute(start,destination,!!returnStop)
    if(!points) {
      if(returnStop){restoreSavedStop(returnStop);return}
      state.moving=false
      state.routeNotice='前方有布景挡路，可以自由驾驶绕过，再返回导览。'
      publish(true)
      return
    }
    delete state.routeNotice
    targetChapter=index;state.chapter=index;state.moving=true;cruisingSpeed=0
    route={points,index:1,destination,arriving:false}
    publish(true)
  }
  function goTo(index) {
    const normalized=typeof index==='string'?['introduction','capabilities','products'].indexOf(index):index
    if(!Number.isInteger(normalized)||normalized<0||normalized>2)return false
    pendingChapter=normalized
    if(!state.ready)return true
    if(state.caseOpen)return false
    state.mode='guided'
    startJourney(normalized)
    return true
  }
  function setMode(mode) {
    if(!['guided','drive'].includes(mode)||state.caseOpen||destroyed)return false
    if(!state.ready){state.mode=mode;publish();return true}
    if(mode===state.mode)return true
    clearTimeout(arrivalTimer)
    if(mode==='drive') {
      // Save the guide's chapter stop, even if the user takes over mid-route.
      // A later return continuously drives back to that chapter's location.
      savedGuide={chapter:state.chapter,
        destination:{...(route?.points.at(-1)||body.translation())},
        quaternion:route?null:{...body.rotation()}}
      cancelRestore()
      route=null;state.moving=false;state.mode='drive'
      closeNativePanels();unlockDrive()
    } else {
      state.mode='guided'
      const back=savedGuide||{chapter:state.chapter,destination:anchors[state.chapter]}
      startJourney(back.chapter,back.destination,back)
    }
    publish(true)
    return true
  }
  function finishJourney() {
    route=null;cruisingSpeed=0
    body.setLinvel({x:0,y:0,z:0},false);body.setAngvel({x:0,y:0,z:0},false)
    savedGuide={chapter:targetChapter,destination:{...body.translation()},quaternion:{...body.rotation()}}
    if(targetChapter===2)projectStop={...savedGuide.destination}
    // Let the original following camera ease to a full stop before the UI opens.
    arrivalTimer=setTimeout(()=>{if(destroyed||state.mode!=='guided'||state.caseOpen)return;state.moving=false;publish(true);onArrival?.(getState())},650)
  }
  function tick() {
    if(destroyed||!state.ready)return
    const project=projectStop||anchors[2],p=body.translation()
    state.nearProject=Math.hypot(p.x-project.x,p.z-project.z)<4.5
    if(state.caseOpen){publish();return}
    if(state.mode==='guided') {
      game.player.state=game.player.constructor.STATE_LOCKED
      game.player.braking=1
      if(body.isEnabled())game.physicalVehicle.deactivate()
      if(route) {
        const dt=Math.min(game.ticker.delta,1/30)
        const dest=route.points[route.index]
        if(!dest){finishJourney();publish();return}
        const dx=dest.x-p.x,dz=dest.z-p.z,distance=Math.hypot(dx,dz)
        const final=route.index===route.points.length-1
        if(distance<.08){route.index++;if(route.index>=route.points.length)finishJourney();return}
        const desiredYaw=Math.atan2(-dz,dx)
        const currentYaw=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().copy(body.rotation()),'YXZ').y
        const angleDelta=Math.atan2(Math.sin(desiredYaw-currentYaw),Math.cos(desiredYaw-currentYaw))
        const desiredSpeed=(final?Math.min(4.2,Math.max(.38,distance*1.7)):4.2)*Math.max(.3,1-Math.abs(angleDelta)/Math.PI)
        cruisingSpeed=THREE.MathUtils.damp(cruisingSpeed,desiredSpeed,3.2,dt)
        const distanceStep=Math.min(distance,cruisingSpeed*dt)
        const x=p.x+dx/distance*distanceStep,z=p.z+dz/distance*distanceStep
        const y=THREE.MathUtils.damp(p.y,groundAt(x,z)+rideHeight,10,dt)
        rotation.setFromAxisAngle(up,currentYaw+angleDelta*Math.min(1,dt*5))
        body.setTranslation({x,y,z},false);body.setRotation(rotation,false)
        game.player.steering=THREE.MathUtils.clamp(angleDelta,-1,1)
        game.player.accelerating=cruisingSpeed>0?.25:0
      }
    }
    publish()
  }
  function afterPhysics() {
    if(state.mode!=='guided'||state.caseOpen)return
    // A disabled body has no Rapier suspension contacts. Keep the measured
    // resting suspension lengths while the real visual wheels roll along.
    game.physicalVehicle.wheels.items.forEach((wheel,i)=>{
      wheel.suspensionLength=wheelRest[i]
    })
  }
  function composeCamera() {
    if(!state.ready)return
    const view=game.view
    // Move the look-at point farther into the scenery while a chapter is open.
    // Player refreshes trackedPosition before this hook, so this never changes
    // the car position or accumulates an offset between frames.
    const desired=state.mode==='guided'&&!state.moving&&!state.caseOpen?3.8:0
    cameraLead=THREE.MathUtils.damp(cameraLead,desired,3,Math.min(game.ticker.delta,1/30))
    if(cameraLead<.001)return
    view.focusPoint.trackedPosition.x-=Math.sin(view.spherical.theta)*cameraLead
    view.focusPoint.trackedPosition.z-=Math.cos(view.spherical.theta)*cameraLead
  }
  function onCaseOpen() {
    // Content changes inside the existing dialog also emit portfolio:open.
    // Keep the original pre-dialog enabled state until the dialog actually closes.
    if(state.caseOpen&&caseSnapshot)return
    state.caseOpen=true
    if(state.ready){caseSnapshot=snapshot();clearInput();game.physicalVehicle.deactivate()}
    publish(true)
  }
  function onCaseClose() {
    if(!state.caseOpen)return
    state.caseOpen=false
    if(state.ready&&caseSnapshot) {
      body.setTranslation(caseSnapshot.position,false);body.setRotation(caseSnapshot.quaternion,false)
      clearInput()
      if(state.mode==='drive'&&caseSnapshot.enabled)game.physicalVehicle.activate()
      else game.physicalVehicle.deactivate()
      caseSnapshot=null
      if(state.mode==='guided'&&!route&&state.moving){state.moving=false;onArrival?.(getState())}
    }
    publish(true)
  }
  function guardKeys(event) {
    if(!state.ready||state.mode!=='guided'||state.caseOpen)return
    if(!movingKeys.has(event.code))return
    if(event.target instanceof HTMLElement&&event.target.closest('input,textarea,[contenteditable]'))return
    event.preventDefault();event.stopImmediatePropagation()
  }
  function tryReady() {
    const candidate=Game.getInstance()
    if(!candidate?.physicalVehicle||candidate.reveal?.step!==2)return
    game=candidate;body=game.physicalVehicle.chassis.physical.body
    // Wait for the initial four-unit respawn drop to settle onto the road.
    if(game.physicalVehicle.wheels.inContactCount<2||Math.abs(body.linvel().y)>.35)return
    clearInterval(readyTimer)
    originalEnabled=body.isEnabled()
    const landing=game.respawns.getByName('landing').position
    // The new product cards are the exhibit; keep this independent preview on
    // the connected arrival plaza instead of crossing to the native billboards.
    anchors=[{x:landing.x,z:landing.z},{x:landing.x+2,z:landing.z-4},{x:landing.x+8,z:landing.z}]
    const p=body.translation()
    rideHeight=THREE.MathUtils.clamp(p.y-groundAt(p.x,p.z),.8,1.5)
    wheelRest=game.physicalVehicle.wheels.items.map(w=>Number.isFinite(w.suspensionLength)&&w.suspensionLength<2?w.suspensionLength:.65)
    state.ready=true;state.caseOpen=!!window.portfolioUI?.getState().open
    game.ticker.events.on('tick',tick,1)
    game.ticker.events.on('tick',afterPhysics,5)
    game.ticker.events.on('tick',composeCamera,6)
    if(state.mode==='guided')lockGuide()
    savedGuide={chapter:0,destination:{...p},quaternion:{...body.rotation()}}
    publish(true);onReady?.(getState())
    if(pendingChapter!==0)goTo(pendingChapter)
    else onArrival?.(getState())
  }
  window.addEventListener('portfolio:open',onCaseOpen)
  window.addEventListener('portfolio:close',onCaseClose)
  window.addEventListener('keydown',guardKeys,true)
  window.addEventListener('keyup',guardKeys,true)
  readyTimer=setInterval(tryReady,150)
  const api={goTo,setMode,getState,destroy(){
    destroyed=true;clearInterval(readyTimer);clearTimeout(arrivalTimer);cancelRestore()
    window.removeEventListener('portfolio:open',onCaseOpen);window.removeEventListener('portfolio:close',onCaseClose)
    window.removeEventListener('keydown',guardKeys,true);window.removeEventListener('keyup',guardKeys,true)
    if(game){game.ticker.events.off('tick',tick);game.ticker.events.off('tick',afterPhysics);game.ticker.events.off('tick',composeCamera);clearInput();if(originalEnabled)unlockDrive()}
  }}
  return api
}
