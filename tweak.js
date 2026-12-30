// LiveSafari for jinsb - the Safari icon becomes a compass. Unofficial rewrite in JavaScript of the idea of
// LiveSafari (Skitty) / LiveSafariReborn (shalamand3r). It carries no artwork: everything comes from the
// icon that is already on this iPhone. Three cut-outs of its picture lie on top of it:
//   1. mirrored left to right, cut to the shape of the needle: clean dial where the needle was (the dial is symmetric)
//   2. a small round piece from beside the middle: covers the middle, where the needle and its mirror image cross
//   3. the needle itself, which turns. The dial and its marks stay where they are.
const SAFARI = "com.apple.mobilesafari", MAX_FACES = 3, REST = 45;
let on = true, awake = false, faces = [], pending = [], lastAngle = null, resting = false;

// A failure in one step is logged once and does not stop the rest.
const told = {};
function attempt(what, fn, otherwise) {
  try { return fn(); }
  catch (e) { if (!told[what]) { told[what] = true; log(what + ":", String(e)); } return otherwise; }
}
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

// ---------------- the dial ----------------
const resetDial = f => { f.image0 = null; f.size = 0; };
// A view with the picture of the icon: its image, else a snapshot of what is on screen, else the system's icon image.
function picture(image) {
  const view = img => cls("UIImageView").alloc().initWithImage_(img);
  if (can(image, "contentsImage")) { const img = image.contentsImage(); if (img) return { from: "contentsImage", id: img.hash(), make: () => view(img) }; }
  if (can(image, "snapshotViewAfterScreenUpdates:")) { const v = image.snapshotViewAfterScreenUpdates_(false); if (v) return { from: "snapshot", id: "snapshot", make: () => image.snapshotViewAfterScreenUpdates_(false) }; }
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
function cut(view, path) {
  const mask = cls("CAShapeLayer").layer(); mask.setContentsScale_(device.scale || 3); mask.setPath_(path.CGPath());
  path.description();                                   // `path` lives until the layer holds its own copy
  view.layer().setMask_(mask);
}
function draw(face, w, h) {
  const kept = face.image0 === "snapshot" && face.parts.length;          // a new one would show the turned needle
  const pic = kept ? { from: "snapshot", id: "snapshot" } : picture(face.image); if (!pic) return false;
  if (pic.id === face.image0 && face.size === w) return true;
  const host = face.host, old = face.parts, parts = kept ? old : [pic.make(), pic.make(), pic.make()], [mirror, middle, needle] = parts;
  const x = w / 2, y = h / 2, hub = percent("nhub", 5.7) * w, length = percent("nreach", 37) * w, shift = 0.203 * w, round = hub + 0.038 * w;
  host.setFrame_([0, 0, w, h]);
  if (!kept) {
    mirror.setFrame_([0, 0, w, h]); middle.setFrame_([-shift, 0, w, h]); needle.setFrame_([0, 0, w, h]);
    mirror.layer().setValue_forKeyPath_(-1, "transform.scale.x");
  }
  cut(mirror, needlePath(x, y, length + 0.014 * w, hub + 0.014 * w, 0.022 * w, -REST));           // (mirrored as well)
  cut(middle, cls("UIBezierPath").bezierPathWithOvalInRect_([x + shift - round, y - round, 2 * round, 2 * round]));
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
const RESPONSE = { Smooth: 7, Normal: 11, Fast: 18 };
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
  layer.setValue_forKeyPath_(target * Math.PI / 180, "transform.rotation.z");
}

// ---------------- placing the compass on an icon ----------------
function place(face) {
  const b = face.image.bounds(); return b[2] > 0 && b[3] > 0 && draw(face, b[2], b[3]);
}
function attach(iconView) {
  const key = iconView.hash(); if (faces.some(f => f.key === key)) return;
  let face = faces.find(f => f.key === null);
  if (!face && faces.length >= MAX_FACES) return;
  const image = imageView(iconView); if (!image) { log("no image view in", iconView); return; }
  if (!face) {
    const host = cls("UIView").alloc().initWithFrame_([0, 0, 1, 1]);
    host.setUserInteractionEnabled_(false); host.setClipsToBounds_(true);
    whenGone(host, "removeFromSuperview", 0);           // SpringBoard's own icon is back if the app goes away
    face = { host, key: null, iconView: null, image: null, parts: [], image0: null, size: 0, layer: null, angle: 0, move: null, w: 0, t0: 0, from: 0, speed: 0, style: null };
    faces.push(face);
  }
  face.image = image; resetDial(face);
  if (!place(face)) { face.image = null; log("no picture of the icon in", image); return; }
  image.addSubview_(face.host); turn(face, current(), true);     // a face used before still has its old angle
  face.key = key; face.iconView = iconView;
  log("compass on the Safari icon");
}
function detach(face) {
  face.key = null; face.iconView = null; face.image = null;
  face.host.removeFromSuperview();
}
function consider(v) { attempt("icon", () => { if (isSafari(v.icon())) attach(v); }); }
function scan() {
  const all = views("SBIconView"); all.forEach(consider);
  if (all.length < 64 || faces.some(f => f.key !== null)) return;
  // views() stops at 64: with more icons than that, go through the pages one by one
  const kind = cls("SBIconView");
  for (const list of views("SBIconListView")) for (const v of list.subviews()) if (v.isKindOfClass_(kind)) consider(v);
}
function flush() { const list = pending; pending = []; list.forEach(consider); }
// Icon views are used again for other icons (pages, App Library).
hook("SBIconView", "setIcon:", (self, orig, icon) => {
  orig();
  if (!on) return;
  if (attempt("setIcon", () => isSafari(icon), false)) {
    pending.push(self);
    if (pending.length === 1) after(0.1, flush);        // (watch does it too: a timer is dropped while the tweak is off)
  } else if (faces.some(f => f.key !== null)) {
    const key = self.hash(), face = faces.find(f => f.key === key);
    if (face) detach(face);
  }
});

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
    this.object.setDeviceMotionUpdateInterval_(0.03);
    this.object.startDeviceMotionUpdatesUsingReferenceFrame_(4);        // x axis = magnetic north
  },
  stop() { if (this.object) this.object.stopDeviceMotionUpdates(); },
  read() { return this.object.valueForKeyPath_("deviceMotion.heading"); },
  valid() { return true; },
};
const sensors = [compass, motion];
let sensor = 0, silent = 0, works = false, visible = true, hidden = 0, checked = 0, trusted = true;

function wake() { if (awake) return; awake = true; silent = 0; checked = 0; attempt(sensors[sensor].name + " start", () => sensors[sensor].start()); }
function sleep() { if (!awake) return; awake = false; attempt(sensors[sensor].name + " stop", () => sensors[sensor].stop()); }

function tick() {
  if (!on || !awake || !visible) return;
  const h = attempt(sensors[sensor].name + " read", () => sensors[sensor].read(), null);
  if (typeof h !== "number" || !isFinite(h) || h < 0) { silent++; return; }
  const angle = -h;
  if (lastAngle !== null) { const d = Math.abs(angle - lastAngle) % 360; if (Math.min(d, 360 - d) < 0.5) { silent = 0; return; } }
  if (Date.now() - checked > 1000) { checked = Date.now(); trusted = attempt("accuracy", () => sensors[sensor].valid(), true); }
  if (!trusted) return;
  silent = 0;
  if (!works) { works = true; log("heading from", sensors[sensor].name + ":", h); }
  lastAngle = angle;
  for (const f of faces) if (f.key !== null) attempt("turn", () => turn(f, angle));
}

// ---------------- once a second: is the compass in place, can it be seen? ----------------
const app = cls("UIApplication").sharedApplication();
const hasFront = can(app, "_accessibilityFrontMostApplication");
const lockClass = cls("SBLockScreenManager"), lock = can(lockClass, "sharedInstance") ? lockClass.sharedInstance() : null;
const hasLock = can(lock, "isUILocked");
let beats = 0, wait = 0, misses = 0;                               // seconds until the next search, searches without a result
const saving = () => !!pref("lowpower") && cls("NSProcessInfo").processInfo().isLowPowerModeEnabled();
function rest(yes) {                                    // paused to save power: the needle goes to its usual place
  if (resting === yes) return;
  resting = yes;
  for (const f of faces) if (f.key !== null) attempt("turn", () => turn(f, current()));
}
function seen() {
  if (hasFront && app._accessibilityFrontMostApplication()) return false;
  return !locked();
}
const locked = () => hasLock && lock.isUILocked();
let restyle = false;                                    // back on the home screen: the icons may look different now
function look() { if (on) visible = attempt("visibility", seen, true); }
function watch() {
  if (!on) return;
  look();
  if (!visible) {                                       // the sensor stays on a little longer: coming back is instant then
    if (++hidden > 20 || attempt("lock", locked, false)) sleep();
    return;
  }
  if (hidden) { hidden = 0; restyle = true; }
  if (pending.length) flush();
  beats++;
  let shown = false;
  for (const f of faces) {
    if (f.key === null) continue;
    attempt("watch", () => {
      if (!isSafari(f.iconView.icon())) { detach(f); return; }
      if (f.key === null) return;                       // the hook has taken it off in the meantime
      if (!f.image.window() && f.iconView.window()) { const v = f.iconView; detach(f); attach(v); if (f.key === null) return; }     // the icon has a new image view
      if (!f.host.superview()) { f.image.addSubview_(f.host); awake = false; }   // SpringBoard had taken it off by itself (whenGone)
      if (f.image.window()) {
        shown = true;
        // light, dark or tinted icons: the picture changes. Asking for it can be slow, so only when there is a reason.
        const style = beats % 3 || !can(f.image, "traitCollection") ? f.style : f.image.traitCollection().userInterfaceStyle();
        if (restyle || style !== f.style) { f.style = style; place(f); }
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
  if (silent > 5 * rate()) {                  // five seconds without a value: the other sensor
    log("no heading from", sensors[sensor].name); sleep(); sensor = 1 - sensor; works = false; wake();
  }
}

// ---------------- start, settings, switch ----------------
const shape = () => pref("nhub") + "/" + pref("nreach");
const rate = () => Math.min(30, Math.max(5, Number(pref("hz")) || 15));
let stopTick = null, usedRate = 0, usedShape = shape();
function setRate() {
  if (usedRate === rate()) return;
  if (stopTick) stopTick();
  usedRate = rate(); stopTick = every(1 / usedRate, tick);
}
setRate();
attempt("start", watch);
every(1, watch);
every(0.25, () => { if (awake) look(); });
onPrefs(() => { setRate(); if (shape() === usedShape) return; usedShape = shape();
  for (const f of faces) if (f.key !== null) attempt("shape", () => { f.size = 0; place(f); });
});
onSwitch(state => {
  on = state;
  pending = []; wait = 0; misses = 0;
  if (on) { attempt("start", watch); }
  else { sleep(); for (const f of faces) attempt("remove", () => detach(f)); }
});
