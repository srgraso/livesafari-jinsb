// LiveSafari for jinsb - the Safari icon becomes a compass. Unofficial rewrite in JavaScript of the idea of
// LiveSafari (Skitty) / LiveSafariReborn (shalamand3r). It carries no artwork: everything comes from the
// icon that is already on this iPhone. Four cut-outs of its picture lie on top of it:
//   1. mirrored left to right: the two quarters of the dial that hold the needle (and its shadow) are covered with the
//      two clean ones. The dial is symmetric, so there is no seam.
//   2, 3. the middle, upper and lower half: a narrow clean strip of the dial, from the left and from the right of it,
//      stretched sideways. The colour of the dial changes only from top to bottom, so nothing of the shadow is left.
//   4. the needle itself, which turns. The dial and its marks stay where they are.
const SAFARI = "com.apple.mobilesafari", MAX_FACES = 4, REST = 45;
let on = true, awake = false, faces = [], lastAngle = null, resting = false;

// A failure in one step is logged once and does not stop the rest. Many of them in a short time mean that something is
// wrong with SpringBoard or with another tweak: then this tweak takes its things away and rests, and in the end stops.
const told = {};
let faults = [], restUntil = 0, rests = 0;
function attempt(what, fn, otherwise) {
  try { return fn(); }
  catch (e) {
    if (!told[what]) { told[what] = true; log(what + ":", String(e)); }
    const t = Date.now(); faults = faults.filter(x => t - x < 10000); faults.push(t);
    if (faults.length >= 12 && t > restUntil) retreat(t);
    return otherwise;
  }
}
function retreat(t) {
  faults = []; restUntil = ++rests > 3 ? Infinity : t + 30000 * rests;
  log(rests > 3 ? "too many errors: stopped. Turn the tweak off and on to try again" : "too many errors: resting for " + 30 * rests + " s");
  awake = false;
  for (const s of sensors) try { s.stop(); } catch (e) {}
  for (const f of faces) try { if (f.key !== null) detach(f); } catch (e) {}
}
const ready = () => on && Date.now() >= restUntil;
const can = (obj, selector) => !!obj && obj.respondsToSelector_(selector);

// ---------------- finding the icon ----------------
function isSafari(icon) {
  if (!icon) return false;
  if (can(icon, "leafIdentifier")) return icon.leafIdentifier() === SAFARI;
  return can(icon, "applicationBundleID") && icon.applicationBundleID() === SAFARI;
}
function imageView(iconView) {
  for (const name of ["_iconImageView", "iconImageView", "currentImageView"])
    if (can(iconView, name)) { const v = iconView.call(name); if (v) return v; }
  const base = cls("SBIconImageView"); if (!base) return null;
  let level = iconView.subviews();
  for (let depth = 0; depth < 4 && level.length; depth++) {
    const next = [];
    for (const v of level) { if (v.isKindOfClass_(base)) return v; next.push(...v.subviews()); }
    level = next;
  }
  return null;
}

// Has another tweak given the icon a different picture? That one is no compass that could be taken apart, so it is left
// alone. Known by what it looks like, not by the name of a tweak: an override image of the icon view, or a plain image
// view laid over the whole icon (SpringBoard uses classes of its own there).
function themed(iconView, image) {
  if (pref("aside") === false) return false;
  if (can(iconView, "overrideImage") && iconView.overrideImage()) return true;
  const plain = cls("UIImageView"), w = image.bounds()[2];
  for (const v of image.subviews()) if (v.isMemberOfClass_(plain) && !v.isHidden() && v.bounds()[2] >= 0.7 * w) return true;
  return false;
}
let aside = [];                                         // Safari icons with a theme on them: { iconView, image }
function checkAside() {
  aside = aside.filter(a => attempt("aside", () => {
    if (!isSafari(a.iconView.icon())) return false;
    if (themed(a.iconView, a.image)) return true;
    later(a.iconView); return false;
  }, false));
}
// Put the compass on anew, a moment later: by then the old one is off the screen and not in the new picture.
function later(iconView) { after(0.45, () => { if (ready()) consider(iconView); }); }
function redo(face) { const v = face.iconView; detach(face); later(v); }

// ---------------- the dial ----------------
const resetDial = f => { f.image0 = null; f.size = 0; };
// A view with the picture of the icon: its image, else a snapshot of what is on screen, else the system's icon image.
function picture(image) {
  const view = img => cls("UIImageView").alloc().initWithImage_(img);
  if (can(image, "contentsImage")) { const img = image.contentsImage(); if (img) return { from: "contentsImage", id: img.hash(), make: () => view(img) }; }
  if (can(image, "snapshotViewAfterScreenUpdates:")) {
    // Drawn anew first: the last picture on screen may still show a compass, ours or that of the version before.
    const take = () => image.snapshotViewAfterScreenUpdates_(true) || image.snapshotViewAfterScreenUpdates_(false);
    const first = take(); let used = false;
    if (first) return { from: "snapshot", id: "snapshot", make: () => { if (used) return take(); used = true; return first; } };
  }
  const kind = cls("UIImage");
  if (can(kind, "_applicationIconImageForBundleIdentifier:format:scale:")) {
    const img = kind.call("_applicationIconImageForBundleIdentifier:format:scale:", SAFARI, 2, device.scale || 3);
    if (img) return { from: "system icon", id: "system", make: () => view(img) };
  }
  return null;
}
// The outline of the iOS 27 needle around (x, y): a round hub and two round tips with straight sides between them.
// `length` is the distance from the middle to the end of a tip; one tip is `angle` degrees from the top.
function needlePath(x, y, length, hub, tip, angle) {
  const path = cls("UIBezierPath").bezierPath(), far = length - tip, side = Math.acos((hub - tip) / far), points = [];
  const arc = (cx, cy, r, from, to) => { for (let i = 0; i <= 5; i++) { const a = from + (to - from) * i / 5; points.push([cx + r * Math.sin(a), cy - r * Math.cos(a)]); } };
  arc(0, -far, tip, -side, side); arc(0, 0, hub, side, Math.PI - side);
  arc(0, far, tip, Math.PI - side, Math.PI + side); arc(0, 0, hub, Math.PI + side, 2 * Math.PI - side);
  const t = angle * Math.PI / 180;
  points.forEach(([u, v], i) => {
    const q = [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)];
    i ? path.addLineToPoint_(q) : path.moveToPoint_(q);
  });
  path.closePath();
  return path;
}
// Pieces of a disc: [x, y, from, to] with the angles in degrees from the top.
function piePath(radius, pieces, height = radius) {        // (`height`: the vertical radius)
  const path = cls("UIBezierPath").bezierPath();
  for (const [x, y, from, to] of pieces) {
    path.moveToPoint_([x, y]);
    for (let i = 0; i <= 18; i++) { const a = (from + (to - from) * i / 18) * Math.PI / 180; path.addLineToPoint_([x + radius * Math.sin(a), y - height * Math.cos(a)]); }
    path.closePath();
  }
  return path;
}
function cut(view, path) {
  const mask = cls("CAShapeLayer").layer(); mask.setContentsScale_(device.scale || 3); mask.setPath_(path.CGPath());
  path.description();                                   // `path` lives until the layer holds its own copy
  view.layer().setMask_(mask);
}
function draw(face, w, h) {
  const kept = face.image0 === "snapshot" && face.parts.length;          // a new one would show the turned needle
  const pic = kept ? { from: "snapshot", id: "snapshot" } : picture(face.image); if (!pic) return false;
  if (pic.id === face.image0 && face.size === w) return true;
  const host = face.host, old = face.parts, parts = kept ? old : [pic.make(), pic.make(), pic.make(), pic.make()], [mirror, upper, lower, needle] = parts;
  const x = w / 2, y = h / 2, hub = percent("nhub", 5.7) * w, length = percent("nreach", 37) * w, away = 0.2 * w, middle = 0.2 * w, stretch = 8;
  host.setFrame_([0, 0, w, h]);
  if (!kept) {
    mirror.setFrame_([0, 0, w, h]); upper.setFrame_([0, 0, w, h]); lower.setFrame_([0, 0, w, h]);
    upper.setCenter_([x + away * stretch, y]); lower.setCenter_([x - away * stretch, y]);       // the strip lands in the middle
    for (const v of [upper, lower]) v.layer().setValue_forKeyPath_(stretch, "transform.scale.x"); needle.setFrame_([0, 0, w, h]);
    mirror.layer().setValue_forKeyPath_(-1, "transform.scale.x");
  }
  cut(mirror, piePath(0.385 * w, [[x, y, -90, 0], [x, y, 90, 180]]));       // (it is mirrored: these are the clean quarters)
  cut(upper, piePath(middle / stretch, [[x - away, y, -90, 90]], middle)); cut(lower, piePath(middle / stretch, [[x + away, y, 90, 270]], middle));
  cut(needle, needlePath(x, y, length, hub, 0.012 * w, REST));
  if (!kept) {
    face.layer = needle.layer(); face.layer.setValue_forKeyPath_(face.angle * Math.PI / 180, "transform.rotation.z"); face.t0 = 0;
    for (const v of parts) host.addSubview_(v);
    for (const v of old) v.removeFromSuperview();       // after the new ones are there
  }
  face.parts = parts; face.image0 = pic.id; face.size = w;
  if (!told[pic.from]) { told[pic.from] = true; log("icon picture from", pic.from, "size", w); }
  return true;
}
const percent = (key, normal) => (Number(pref(key)) || normal) / 100;
const current = () => resting || lastAngle === null ? REST : lastAngle;
// The needle of the icon points to the upper right (REST) by itself, so at REST the icon looks as it always does.
// The needle hangs on a critically damped spring that Core Animation runs at the full frame rate. A new heading takes
// over at the position and the speed the needle has at that moment, so it never stops between two readings.
const RESPONSE = { Smooth: 10, Normal: 18, Fast: 28 };
const stiffness = () => RESPONSE[pref("response")] || RESPONSE.Normal;
function motionOf(face) {                               // where the needle is now, and its speed (degrees, per second)
  if (!face.t0) return [face.angle, 0];
  const t = (Date.now() - face.t0) / 1000, w = face.w, a = face.from - face.angle, b = face.speed + w * a, e = Math.exp(-w * t);
  return t > 2 ? [face.angle, 0] : [face.angle + (a + b * t) * e, (b - w * (a + b * t)) * e];
}
function turn(face, degrees, now) {
  let d = (degrees - REST - face.angle) % 360; if (d > 180) d -= 360; if (d < -180) d += 360;      // the short way round
  if (!d && !now) return;
  const target = face.angle + d, layer = face.layer;
  if (now) { layer.removeAllAnimations(); face.t0 = 0; }
  else {
    let [from, speed] = motionOf(face); const w = stiffness();
    if (Math.abs(target - from) < 0.3) from = target - (d > 0 ? 0.3 : -0.3);       // the speed below is a share of this distance
    if (!face.move) { face.move = cls("CASpringAnimation").animationWithKeyPath_("transform.rotation.z"); face.move.setMass_(1); face.move.setDuration_(2); }
    if (face.w !== w) { face.move.setStiffness_(w * w); face.move.setDamping_(2 * w); face.w = w; }
    face.move.setFromValue_(from * Math.PI / 180); face.move.setToValue_(target * Math.PI / 180);
    face.move.setInitialVelocity_(speed / (target - from));
    layer.addAnimation_forKey_(face.move, "livesafari");               // one message replaces the old one: no frame in between
    face.t0 = Date.now(); face.from = from; face.speed = speed;
  }
  face.angle = target;
  if (now) settle(face); else if (!face.unsettled) face.unsettled = Date.now();
}
// The layer's own angle shows only when the animation is over or was removed, so it need not follow every reading.
function settle(face) {
  face.unsettled = 0;
  face.layer.setValue_forKeyPath_(face.angle * Math.PI / 180, "transform.rotation.z");
}

// ---------------- placing the compass on an icon ----------------
function place(face) {
  const b = face.image.bounds(); return b[2] > 0 && b[3] > 0 && draw(face, b[2], b[3]);
}
// Is the icon within the window, or on another page, in a closed App Library, scrolled away?
function onScreen(f) {
  const win = f.image.window(); if (!win) return false;
  const r = f.image.convertRect_toView_(f.image.bounds(), null), b = win.bounds();
  return r[0] + r[2] > 0 && r[0] < b[2] && r[1] + r[3] > 0 && r[1] < b[3];
}
// Safari can be in several places: a page or the dock, the App Library, a folder. While no compass is on the screen,
// look whether another Safari icon is, at first soon and then less and less often. (No needle can be seen to stutter then.)
let seekAt = 0, seeks = 0;
function follow() {
  let any = false, attached = false;
  for (const f of faces) {
    if (f.key === null) continue;
    attached = true;
    const s = attempt("on screen", () => onScreen(f), true);
    if (s && !f.seen) attempt("turn", () => turn(f, current()));
    f.seen = s; any = any || s;
  }
  if (any || !attached) { seeks = 0; seekAt = 0; return; }
  const t = Date.now(); if (t < seekAt) return;
  seekAt = t + Math.min(30000, 1000 * 2 ** seeks++);
  scan();
}
const styleOf = image => can(image, "traitCollection") ? image.traitCollection().userInterfaceStyle() : null;
const editingOf = v => can(v, "isEditing") ? !!v.isEditing() : false;
function attach(iconView) {
  const key = iconView.hash(); if (faces.some(f => f.key === key)) return;
  let face = faces.find(f => f.key === null);
  if (!face && faces.length >= MAX_FACES) { face = faces.find(f => !f.seen); if (!face) return; detach(face); }
  const image = imageView(iconView); if (!image) { log("no image view in", iconView); return; }
  if (themed(iconView, image)) {
    if (!aside.some(a => a.iconView.hash() === key)) { aside.push({ iconView, image }); log("another tweak has changed the Safari icon: no compass on it"); }
    return;
  }
  // The picture must never show a compass of our own: take away what is there, and wait until it is off the screen.
  const imageKey = image.hash(), other = faces.find(f => f.key !== null && f.imageKey === imageKey);
  if (other) detach(other);                             // SpringBoard has given this image view to another icon view
  for (let stray = image.viewWithTag_(HOST_TAG), n = 0; stray && n < 4; stray = image.viewWithTag_(HOST_TAG), n++) { stray.removeFromSuperview(); cleared[imageKey] = Date.now(); }
  // jinsb starts a new version in the same moment in which it stops the old one, with jinsb itself on the screen. So wait
  // until the Home Screen has been seen for a moment: then it has been drawn without the old compass.
  if (Date.now() - Math.max(cleared[imageKey] || 0, visibleSince) < (cleared[imageKey] > visibleSince ? 400 : 700)) { later(iconView); return; }
  if (!face) {
    const host = cls("UIView").alloc().initWithFrame_([0, 0, 1, 1]);
    host.setTag_(HOST_TAG); host.setUserInteractionEnabled_(false); host.setClipsToBounds_(true);
    whenGone(host, "removeFromSuperview", 0);           // SpringBoard's own icon is back if the app goes away
    face = { host, key: null, iconView: null, image: null, parts: [], image0: null, size: 0, layer: null, angle: 0, move: null, w: 0, t0: 0, from: 0, speed: 0, unsettled: 0, style: null, editing: false, lost: 0, seen: true, imageKey: 0 };
    faces.push(face);
  }
  face.image = image; face.imageKey = imageKey; resetDial(face);
  if (!place(face)) { face.image = null; log("no picture of the icon in", image); return; }
  image.addSubview_(face.host); turn(face, current(), true);     // a face used before still has its old angle
  face.key = key; face.iconView = iconView; face.style = styleOf(image); face.editing = editingOf(iconView); face.lost = 0; face.seen = onScreen(face);
  log("compass on the Safari icon");
}
const HOST_TAG = 0x4C5346, cleared = {};                // image views that have had a compass, and when it was taken off
function detach(face) {
  if (face.imageKey) cleared[face.imageKey] = Date.now();
  face.key = null; face.iconView = null; face.image = null;
  face.host.removeFromSuperview();
}
function consider(v) { attempt("icon", () => { if (isSafari(v.icon())) attach(v); }); }
function scan() {
  const all = views("SBIconView"); all.forEach(consider);
  if (all.length < 64 || faces.some(f => f.key !== null)) return;
  // views() has a limit (64 in older versions of jinsb): with more icons than that, go through the pages one by one
  const kind = cls("SBIconView");
  for (const list of views("SBIconListView")) for (const v of list.subviews()) if (v.isKindOfClass_(kind)) consider(v);
}
// No hook on purpose. A hook makes SpringBoard's main thread stop and wait for an answer through its exception port, and
// other tools that work in SpringBoard from outside (Larp, lara-f2, Cyanide) put a port of their own in that place: the
// next hooked call then has nobody to answer it and SpringBoard hangs or crashes. So the icons are looked at instead.
// Icon views are used again for other icons (pages, App Library): such a view must lose its compass soon.
function check() {
  for (const f of faces) if (f.key !== null) attempt("check", () => { if (!isSafari(f.iconView.icon())) { detach(f); wait = 0; misses = 0; } });
}

// ---------------- the heading ----------------
function sensorClass(name, framework) {
  let c = cls(name);
  if (!c) {
    const bundle = cls("NSBundle").bundleWithPath_("/System/Library/Frameworks/" + framework + ".framework");
    if (bundle) bundle.load();
    c = cls(name);
  }
  return c;
}
const compass = {                                       // the way the original does it, but read instead of delivered
  name: "CoreLocation", object: null,
  start() {
    if (!this.object) {
      this.object = sensorClass("CLLocationManager", "CoreLocation").alloc().init();
      whenGone(this.object, "stopUpdatingHeading", 0);
    }
    this.object.setHeadingFilter_(-1);                  // every change, not only whole degrees
    this.object.startUpdatingHeading();
  },
  stop() { if (this.object) this.object.stopUpdatingHeading(); },
  read() { return this.object.valueForKeyPath_("heading.magneticHeading"); },
  valid() { return this.object.valueForKeyPath_("heading.headingAccuracy") >= 0; },      // negative: not to be trusted
};
const motion = {                                        // in case the first one gives nothing without a delegate
  name: "CoreMotion", object: null,
  start() {
    if (!this.object) {
      this.object = sensorClass("CMMotionManager", "CoreMotion").alloc().init();
      whenGone(this.object, "stopDeviceMotionUpdates", 0);
    }
    this.object.setDeviceMotionUpdateInterval_(1 / 60);
    this.object.startDeviceMotionUpdatesUsingReferenceFrame_(4);        // x axis = magnetic north
  },
  stop() { if (this.object) this.object.stopDeviceMotionUpdates(); },
  read() { return this.object.valueForKeyPath_("deviceMotion.heading"); },
  valid() { return true; },
};
// Both start together and the first one that gives a heading is used at once. CoreMotion also uses the gyroscope and is
// smoother: it takes over as soon as it agrees with the other one.
const sensors = [compass, motion];
let chosen = null, trial = 0, agreed = 0, lastMove = 0, turnNo = 0, silent = 0, visible = true, hidden = 0, checked = 0, trusted = true;
function wake() {
  if (awake) return;
  awake = true; silent = 0; checked = 0;
  trial = 0;
  for (const s of chosen ? [chosen] : sensors) attempt(s.name + " start", () => s.start());
}
function sleep() {
  if (!awake) return;
  awake = false;
  for (const s of chosen && !trial ? [chosen] : sensors) attempt(s.name + " stop", () => s.stop());
}
const good = h => typeof h === "number" && isFinite(h) && h >= 0;
const read = s => s.object ? attempt(s.name + " read", () => s.read(), null) : null;
function choose() {
  for (const s of sensors) {
    const h = read(s); if (!good(h) || !attempt("accuracy", () => s.valid(), true)) continue;
    chosen = s; log("heading from", s.name + ":", h);
    if (s === motion) attempt(compass.name + " stop", () => compass.stop());
    else { trial = Date.now(); agreed = 0; }
    return h;
  }
  return null;
}

function compare(h) {                                   // CoreLocation is in use: is CoreMotion ready, and does it agree?
  const m = read(motion); let end = Date.now() - trial > 5000;
  if (good(m)) { const d = Math.abs(m - h) % 360; agreed = Math.min(d, 360 - d) < 20 ? agreed + 1 : 0; }
  if (agreed >= 5) { end = true; chosen = motion; log("heading from", motion.name + ":", m); }
  if (!end) return;
  const other = chosen === motion ? compass : motion; trial = 0;
  attempt(other.name + " stop", () => other.stop());
}
function tick() {
  if (!ready() || !awake || !visible) return;
  const t = Date.now(); if (t < notBefore) return;
  try { read1(t); }
  finally { notBefore = Date.now() + 7 * (Date.now() - t); }        // never more than an eighth of the time: SpringBoard and the other tweaks need it, too
}
let notBefore = 0;
function read1(t) {
  for (const f of faces) if (f.key !== null && f.unsettled && (t - f.unsettled > 1000 || t - lastMove > 200)) attempt("settle", () => settle(f));
  if (t - lastMove > 1500 && turnNo++ % 4) return;      // the iPhone lies still: read less often
  const h = chosen ? read(chosen) : choose();
  if (!good(h)) { silent++; return; }
  if (trial) compare(h);
  const angle = -h;
  if (lastAngle !== null) { const d = Math.abs(angle - lastAngle) % 360; if (Math.min(d, 360 - d) < 0.4) { silent = 0; return; } }
  if (Date.now() - checked > 1000) { checked = Date.now(); trusted = attempt("accuracy", () => chosen.valid(), true); }
  if (!trusted) return;
  silent = 0;
  lastAngle = angle; lastMove = t;
  for (const f of faces) if (f.key !== null && f.seen) attempt("turn", () => turn(f, angle));
}

// ---------------- once a second: is the compass in place, can it be seen? ----------------
const app = cls("UIApplication").sharedApplication();
const frontWay = ["sb_frontmostApplication", "_accessibilityFrontMostApplication"].filter(x => can(app, x));
function inApp() {                                      // is an app on the screen? (SpringBoard itself is none)
  for (const way of frontWay) {
    const a = app.call(way); if (!a) continue;
    const id = can(a, "bundleIdentifier") ? a.bundleIdentifier() : "?";
    if (id && id !== "com.apple.springboard") return true;
  }
  return false;
}
let visibleSince = Date.now();
const lockClass = cls("SBLockScreenManager"), lock = can(lockClass, "sharedInstance") ? lockClass.sharedInstance() : null;
const hasLock = can(lock, "isUILocked");
let beats = 0, wait = 0, misses = 0;                               // seconds until the next search, searches without a result
const saving = () => !!pref("lowpower") && cls("NSProcessInfo").processInfo().isLowPowerModeEnabled();
function rest(yes) {                                    // paused to save power: the needle goes to its usual place
  if (resting === yes) return;
  resting = yes;
  for (const f of faces) if (f.key !== null) attempt("turn", () => { turn(f, current()); if (f.unsettled) settle(f); });
}
function seen() {
  if (inApp()) { dark = false; return false; }
  return !locked();
}
let dark = false;
const locked = () => dark = !!(hasLock && lock.isUILocked());
let restyle = false;                                    // back on the home screen: the icons may look different now
function look() {
  if (!ready()) return;
  const now = attempt("visibility", seen, true);
  if (now && !visible) visibleSince = Date.now();
  visible = now;
}
function watch() {
  if (!ready()) return;
  for (const f of faces) if (f.key !== null && f.unsettled) attempt("settle", () => settle(f));       // (an animation lasts two seconds)
  look();
  if (!visible) {                                       // the sensor stays on a little longer: coming back is instant then
    if (++hidden > 20 || attempt("lock", locked, false)) sleep();
    return;
  }
  if (hidden) { hidden = 0; restyle = true; wait = 0; misses = 0; }
  check(); checkAside();
  beats++;
  let shown = false;
  for (const f of faces) {
    if (f.key === null) continue;
    attempt("watch", () => {
      if (!f.image.window() && f.iconView.window()) { const v = f.iconView; detach(f); attach(v); if (f.key === null) return; }     // the icon has a new image view
      if (!f.host.superview()) {                        // taken off by SpringBoard (whenGone) or by another tweak
        if (++f.lost > 5) { log("the compass is taken off again and again: another tweak uses this icon"); detach(f); wait = 60; return; }
        f.image.addSubview_(f.host); awake = false;
      }
      if (f.image.window()) {
        shown = true;
        // Another look (light, dark, tinted, after editing), another size, a theme: start again with the new picture.
        const editing = editingOf(f.iconView), ended = f.editing && !editing; f.editing = editing;
        const w = f.image.bounds()[2];
        if (themed(f.iconView, f.image) || ended || Math.abs(w - f.size) > 0.5 || ((restyle || beats % 3 === 0) && styleOf(f.image) !== f.style)) { redo(f); wait = Math.max(wait, 1); }
      }
    });
  }
  restyle = false;
  if (shown) { wait = 0; misses = 0; }
  else if (wait > 0) wait--;
  else {                                                // looking through all views is slow: only while there is none, and less and less often
    scan(); shown = faces.some(f => f.key !== null);
    wait = shown ? 0 : Math.min(60, 5 * 2 ** misses++);
  }
  if (!shown) { sleep(); return; }
  const save = attempt("low power", saving, false); rest(save);
  if (save) { sleep(); return; }
  wake();
  if (chosen && silent > rate()) {                  // it has gone quiet: try both again
    log("no heading from", chosen.name); sleep(); chosen = null; wake();
  }
}

// ---------------- start, settings, switch ----------------
const shape = () => pref("nhub") + "/" + pref("nreach") + "/" + pref("aside");
const rate = () => Math.min(60, Math.max(10, Number(pref("reads")) || 30));
let stopTick = null, usedRate = 0, usedShape = shape();
function setRate() {
  if (usedRate === rate()) return;
  if (stopTick) stopTick();
  usedRate = rate(); stopTick = every(1 / usedRate, tick);
}
setRate();
log("front app is known by", frontWay.join(", ") || "nothing", "- in an app now:", String(attempt("front", inApp, "?")));
attempt("start", watch);
every(1, () => { if (awake || visible) watch(); });
let quarter = 0;
every(0.25, () => {
  if (!ready() || (!awake && ++quarter % (dark ? 4 : 2))) return;       // asleep (in an app for a while, or locked): less often is enough
  const before = visible; look();
  if (visible && !before) attempt("watch", watch);      // back on the home screen: at once
  else if (visible) { check(); follow(); }
});
onPrefs(() => { setRate(); if (shape() === usedShape) return; usedShape = shape();
  for (const f of faces) if (f.key !== null) attempt("shape", () => redo(f));
});
onSwitch(state => {
  on = state;
  wait = 0; misses = 0; faults = []; rests = 0; restUntil = 0; aside = [];
  if (on) { attempt("start", watch); }
  else { sleep(); for (const f of faces) attempt("remove", () => detach(f)); }
});
