// LiveSafari for RepoTweaks / QuickLoader (Larp, lara-f2, Cyanide). Version 0.1, beta.
// The Safari icon becomes a compass: only the needle turns. Unofficial, original idea by Skitty (LiveSafari).
// It carries no artwork: everything on screen is cut out of the icon that is already on this iPhone.
// For jinsb there is a version of its own; do not run both at the same time.
//
// @param: slider | ls_rate | Readings per second | 10 | 4-20
// @param: switch | ls_lowpower | Pause in Low Power Mode | true
(function () {
"use strict";
var SAFARI = "com.apple.mobilesafari";
var MASKS = {"quarters": "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAQAAABpN6lAAAAFF0lEQVR42u2dz2sdVRTHP/fOJGJrf0TsE4XGjaDB11DUjSCtikgrhVK7cVMXboOuusmq/QfcKC4Kojt3pYtCAgriQmoXJVSJxBC6SKRKEhsa6w/Mm5nbxcy8vEAzM2/eTObNmft9BBJ4IbmffM+595575wSsrKysrKysrKysrJooVflv4KAwGOh+NAzATmk0YAj2CkXVAEY5zSj/s0zA79zH34EiIJAMQGF4kjWc6Ov7rPEbv7LAbX7mQfQeZy8wVJd/xljHo0OA2fG6y3UucqzrBmfogrUwABtRxBsCfDw6PTh8bjJNuyddigbQ+wrw6ESfd5jhLDqC0BAApuuJGMMcU+yXBSEdwLYbfAyGJS6g5ARDVgBxPgi9cIOTUnzQH4AQgofBcIUxwG0egBBCgOEOpwBd71DIByCcFwyGy3UPhfwADD4+hlladQ6FQQDEPlhksr4IBgUQIljlRF0RDA7A4GHY4kw9ERQBIJwVaoqgGAAxgtfzIdACVpQag8tV2nj9j0cCANAEtLjGkf5HJAMAOHg8z9cEdVodFpUDeifFS3VKhkUDCOhgeLu/5bGUEAiBagxfchCTPQwkAQCNz1E+IajHuIoOge214WvZw0CWA2Ksn6GznizJA6DxeYX3CYa/UlBOCIRL42X2obKkQnkOCNeF43yAyeIBiQDCU8cpRnqOWhsGQBPQ5h1M+qpQJgAAw8eQfq4sFYADvMUL6UsiuQ7wcTmXPkIt+vbTeVRaIpQLwMFwnAlM8hjlAgiD4N20MWrhVwDfSJsJJAPQwKs8QZC0JJbtgICnaSePUjKA0PwvJ18GlA0A4KWmToNxGpxIToPyAYwzklQdkg/gKQ4lVYmlAzAc4JmkNCg/CerkMboV3iZX0d/IlPhsgI/DOD+hd0uEbmpZocySBXQYyVa8zCkXogu2uRwwmvzNBUToIe7h9XOUlcMB/+UD4OJxmq/wS6uvGxSbvMkmqlSn/QN4+RzwOGMlpyiXe9GzIRXJTWFnSnZAnAPKzjU5AATACqrUq+lqxyNzle2Zk3ZTQh9XygLAAH/woGR7DjUAxSZ/VmnPqkNA0WGlyQA0sNBkAAC/NDcJhn/5Oek7Rp1SUpxnNft9G3kO0PzNrSyHzFJzgAa+l50GdWpdfQZP1hO7/QFQLHA7/ZBZ7jToYLgqOQh0hsOla5KDIB2AZpHvQGoQ6Ezv+FRiA4usADwU3zC/e2FZOgBw6PC59LoAKYWrfSwTRH0cinoFGDYYq7aZj85UVNT8y3STPRCesN3CFOqB2jggvm/zkcQFke7jiOlHvsDZ/YxFfirUHGSlwFRYqxAIq8R/8SFq71rdDZ9c4FK3iYkIB/QbBi7wbUEIagggnA6PsBQ9oNioHLC9PV7nHGtS9gY6x/VTl3nO46EkIMhT8/dw+YH3pCDIPx+cYWugXFDLJLgTwQlWB5gRag4gRDDJYm4EtQcQImgx221u1jgAcZuCyz1N7hoGINwkwSnuRE1QGwcgDoUxrkQtLPzmAYhD4SQ3omDwmwYg7AIOigssdRugBk0CsO2D/Uwx1+3u5Ce0TRYHYBuC5iwzPc2xvUe2zxYJIA4GgDbT3Ozmg4AOHbyuJ8QCiCHEG61jXOQ6dx/R+ctjvWoAqvTyiR9VEA8wyXEmeJGjtDhMXG1usVHlkYvaoypS77Vrh8M8i+Y5HmOLWbaa8V9mVNTqcMhuoKuKfqbqPi0g9vaRlZWVlZWVlZWVldUw6yE1FDwdJaNeAQAAAABJRU5ErkJggg==", "upper": "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAQAAABpN6lAAAACTUlEQVR42u3Zy0ojQRTG8X/1JYJ5gXGjyIwwLgXFB5m9S0Hic/gY+hB5CDdB0JWgIO5mN6uR0Jc6s0invU5wMtXa3Xy/2gSaTnVVnzp1UgEREREREREREREREREREREREekz9ym9RriqZ6ufwTB8/yc8Jll4PSHuawQ4Isrq8ybf2eQL30iAglt+csc1d/U0eaxvb35mnxMumGJvtCkXnLD/4o4eiAAYMmJSD7Ykf9HK+tqEEcMnd3ZcAjiOuKnSXE6JfzMCPCV5de2GI1x1d6f3mBjY4xzDKJ685UWtpMAwztkD4k/aqYIM3wHHTLFnIf6+ScgxphzX39PBle9IOa3evS3RZnedkuK6lw0cjpQxVq/qZZonxxiTdi0KHDEDxhjZ0oOftwxjzKBbuSABzoIMfz4FZ13aEWJgFGz48ykYdaU4ioAdMor/WPuvc0FBxk43SqOImMnSmX/RjjAhbv8EJMAhRh50+FZ942HbM4HDsco9/h/LnveVRp57VkNviFHg9GccsI5vIFQjPOscYG1OhY6EK3zg9f+YBzxXJO2tB2JgFwuY/V/vBsZu2O0wCny69APqc5/wyqoH194UeIk1kAAfE6Fx2dbfBQ7Y+MthV8g2ZSNkDERBF9M2Kw0fbXtW2A753FHQCPgKjU/ArBcXsnILZ60K0+YYxlro0jXUo8EWjrTRCEiBraq3FkbAA78oGq3WCxIe2vvP0JDBB+w3Gb+RdkbARxUophcnIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiLyzB+U8cumhZkOzwAAAABJRU5ErkJggg==", "lower": "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAQAAABpN6lAAAACTklEQVR42u3ZP04bQRTH8e941y7sKl1apBRpkUAcI2dIg4TMOTgCJT5DZIkr0FgUNAQ5CEFDLhDJ7J+ZFDibEK1DAm/MLPl93NAwO/vm7XvPXhAREREREREREREREREREREREREREREREREREREREXkFXMKrrRZ0cIme2YjBGvZc8C3FAGTUTPhARR7x5ityPvGRjNpmQdvNDnmzhgwYWi6Wm+bSnLCGDJhbZq7tZm9xuKi9wOG4tVywZ9qaLk1XXLXfS8tGaLddD5xzFz0Ad5wvr5ZcBjhuuLDcXGuQL7jBpZgBkBE4jh6AYwJZmkNVBmwR8IRIH09ga3mlROfKnDM8VZTbr/Cckdt2mZ5xDlQcRmyDjkOqdM//vksPucZTm59/jeeaYeQ5w2Sw2iVQmgegJLBrPrpF6dQZM4JxHagIzMgiTxlmVWWTgsqwG3gqCjajz5mG7XBMoDALQEFgnHL7a6sEE7MQFAQmXXj6f+0GGQOmJiEoCEwZkKVd/dsaYp8pgfIZtcBTEpjST735tRdDR5+jpoY/rfIHjujjulH82rIA9lkQKP9xNKopCSzYb9ahmyHIgG1Olida/+XN35/9CdvQtWe/vSM49pg3T3W9oip46qZizNnDdavyP/aFa8SY2YMUf/j5mR0zxowifFV78eEIYIcDTlm0ZsCCUw7Y+e0/OvVm6M9X6jUvMzZ4zwZveUcOVHzhK1d85qq5ef9a3/9ljzzV+brHXfdiM4Jrfkz/8VeI+GuiiIiIiIiIiIiIiIiIiIiIiIj8p74DvXN1r/IyNJMAAAAASUVORK5CYII=", "needle": "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAQAAABpN6lAAAADkElEQVR42u2cvy40URjGf7MzsaESIrQSES5AohBXIJJNJHqNCIU7oBASF6CzOo1EoZHQSkQoFBqN0Cj8SdB8srvjfMU5u441M1t7z/tTqN85z3OeZ+bMLCiKoiiKoiiKoiiKoiiKoiiKoiiK8ieIwh4+Akqhjh8D0Bvq+AnQzwEvbBCFpoKIGJjkFoPhi96w9gK72gt8YviH4ZA4JAXEQJkdDIY6hnv6Qlr/BBjmHEODlAZ1JsLJAev8GZ7c2tcxLLqLEkzorWEwNNz41XDGT4ABDjGkpO4SXNJFHIL7m6F359bdXoRXRsJwvx1xic/W+Pb/bMsW4qVfZtet+/f462G4PwFGXeh9ufEbGE6BRLr7bb+v8OxJ36rggQH57b899Ixr/XVqTMl3vw29ox/Sb7p/Wbr7f4eeP/6e9PH90Gv8GD/FcE03JcmbX1boNd2f8iG9+mSFni//iuTNr5QZev74W5Ldnx16JpTqkwBDHGdKX3z1saE3nRF6QVQfu6Yr1HLGF159YqCHqgu5vPGFVp+IBBjjCkM9w/nCq48905vjLVf6oqtPBERs5oSe+OpTImKQMwxpjvRFV5+ImJgLDLXc4a0uTmRWnwTY7jB+yhePDEmsPgkwX7DxNatPKrP6lIBx3gu9by/OqlT3d3NTuPPb8fdlVp8E2O8g/waGG7olHnglwGpH96e8My6x+sTAFGlu6f2W/7xE+ZeIGOIx95bH/tUwbMvc/BLgpMPmV8NwQSzV/VuF7rfKOGNQYvWJgUrh+FYXm+4WSWD1GeGjoPrUMbwx17pFFne+2831r0MOv/QarhiT+sQ3AfZy5W9VUaVH6gPPBFgufNhZY8V7NCqy+tRyqk8dwx3TIPUtrxIRAzxkuv+LBoZjhuQeddnqc5p7zGVY8w7EhLp/K/eQ85lK6zAUqe7Pqj5W+ueMyn7HI6/62L1gl7Ls8fOqTwPDJ0tyQ6+4+tjQm5QbekXVxzr/iAH5r7ZmVZ8gQi+/+vihJ/693vbqE0jo+e5f99wfSOj57p9t+5whiNDzq8+r+5YnoND7PvDq4tK5316EwxBCz3d/1a17QKHnj7/ofcb4xEwo0m+6f4K6+4jVcM5wONK3z/D7uG/t/juUw5G+Xf+YQ/cB+ycLoYSev/69rvXfhhN67e1/gxcO6A/J+e30hhR62TkQhf5LPoqiKIqiKIqiKIqiKIqiKIqiKIqi/AX+A3mnO9iRJOedAAAAAElFTkSuQmCC"};
var RATE = Math.min(20, Math.max(4, typeof ls_rate === "number" ? ls_rate : 10));
var SAVE = typeof ls_lowpower === "undefined" ? true : !!ls_lowpower;
function say(t) { log("LiveSafari: " + t); }

// ---------------- calls ----------------
// The host apps pass whole numbers and pointers only. Decimals and rectangles travel through a small buffer in
// SpringBoard and an NSInvocation, which also runs the call on SpringBoard's real main thread and brings its result back.
var no = function (p) { return !p || /^(0x)?0*$/.test(String(p)); };
function m(o, sel, a, b, c, d) { return no(o) ? "0x0" : r_msg2(o, sel, a || 0, b || 0, c || 0, d || 0); }
function yes(r) { return parseInt(String(r).slice(-2).replace("x", ""), 16) > 0; }       // a BOOL is the low byte only
var strings = {}, classes = {};
function S(t) { if (!strings[t]) { strings[t] = r_nsstr(t); if (no(strings[t])) { delete strings[t]; throw new Error("no string"); } } return strings[t]; }
function K(n) { if (!classes[n]) { var c = r_class(n); if (no(c)) throw new Error("class " + n + " is missing"); classes[n] = c; } return classes[n]; }
function make(n) { var o = m(m(K(n), "alloc"), "init"); if (no(o)) throw new Error("cannot make a " + n); return o; }
function can(o, sel) { return !no(o) && !!r_responds(o, sel); }
var data = m(m(K("NSMutableData"), "alloc"), "initWithLength:", 256), buf = m(data, "mutableBytes");
if (no(buf)) throw new Error("no connection to SpringBoard: start the tweaks first");
function at(i) { var t = String(buf).replace(/^0x/, "").padStart(16, "0"), lo = parseInt(t.slice(8), 16) + i * 8, hi = parseInt(t.slice(0, 8), 16);
  if (lo > 0xffffffff) { lo -= 0x100000000; hi++; } return "0x" + hi.toString(16) + lo.toString(16).padStart(8, "0"); }
var TYPE_Q = m(S("Q"), "UTF8String"), TYPE_D = m(S("d"), "UTF8String");
function put(i, value) { var n = m(m(K("NSNumber"), "alloc"), "initWithUnsignedLongLong:", value); m(n, "getValue:", at(i)); m(n, "release"); }
function take(i) { var n = m(m(K("NSNumber"), "alloc"), "initWithBytes:objCType:", at(i), TYPE_Q), v = m(n, "unsignedLongLongValue"); m(n, "release"); return v; }
var view = new DataView(new ArrayBuffer(8));
function bits(d) { view.setFloat64(0, d); return "0x" + view.getUint32(0).toString(16) + view.getUint32(4).toString(16).padStart(8, "0"); }
var numbers = {};
function num(d) { var k = String(d); if (!numbers[k]) { put(0, bits(d)); numbers[k] = m(m(K("NSNumber"), "alloc"), "initWithBytes:objCType:", at(0), TYPE_D); } return numbers[k]; }
// One call on the main thread. args: a pointer or whole number, or an array of decimals (a double, a CGRect ...).
// want = "object": the result comes back retained, the caller releases it.
function main(o, sel, args, want) {
  if (no(o)) return "0x0";
  var s = r_sel(sel), sig = m(o, "methodSignatureForSelector:", s); if (no(sig)) throw new Error("no method " + sel);
  var inv = m(m(K("NSInvocation"), "invocationWithMethodSignature:", sig), "retain");
  m(inv, "setTarget:", o); m(inv, "setSelector:", s);
  (args || []).forEach(function (a, i) {
    if (Array.isArray(a)) a.forEach(function (d, j) { put(j, bits(d)); }); else put(0, a);
    m(inv, "setArgument:atIndex:", at(0), i + 2);
  });
  m(inv, "retainArguments");                            // from here on it also keeps what the method returns
  m(inv, "performSelectorOnMainThread:withObject:waitUntilDone:", r_sel("invoke"), 0, 1);
  var r = "0x0";
  if (want) { put(0, 0); m(inv, "getReturnValue:", at(0)); r = take(0); if (want === "object" && !no(r)) m(r, "retain"); }
  m(inv, "release");
  return r;
}
function fire(o, sel) { m(o, "performSelectorOnMainThread:withObject:waitUntilDone:", r_sel(sel), 0, 1); }
function set(o, keyPath, value) { main(o, "setValue:forKeyPath:", [typeof value === "number" ? num(value) : value, S(keyPath)]); }

// ---------------- finding the icon ----------------
function findIconView() {
  var controller = m(K("SBIconController"), "sharedInstance"), manager = can(controller, "iconManager") ? m(controller, "iconManager") : controller, model = "0x0";
  [[manager, "iconModel"], [controller, "model"], [controller, "iconModel"]].forEach(function (p) { if (no(model) && can(p[0], p[1])) model = m(p[0], p[1]); });
  if (!can(model, "applicationIconForBundleIdentifier:")) throw new Error("the icon model was not found");
  var icon = main(model, "applicationIconForBundleIdentifier:", [S(SAFARI)], "object"); if (no(icon)) return null;
  var lists = [];
  if (can(manager, "dockListView")) lists.push(main(manager, "dockListView", [], "object"));
  var root = "0x0"; ["rootFolderController", "_rootFolderController"].forEach(function (s) { if (no(root) && can(manager, s)) root = main(manager, s, [], "object"); });
  var folder = can(root, "rootFolderView") ? main(root, "rootFolderView", [], "object") : root;
  if (can(folder, "iconListViews")) {
    var all = main(folder, "iconListViews", [], "object"), n = Math.min(20, parseInt(m(all, "count"), 16) || 0);
    for (var i = 0; i < n; i++) lists.push(m(m(all, "objectAtIndex:", i), "retain"));
    m(all, "release");
  }
  for (var k = 0; k < lists.length; k++) {
    var names = ["displayedIconViewForIcon:", "iconViewForIcon:", "_iconViewForIcon:"];
    for (var j = 0; j < names.length; j++) if (can(lists[k], names[j])) {
      var v = main(lists[k], names[j], [icon], "object");
      if (!no(v)) return { view: v, icon: icon };
      break;
    }
  }
  return null;
}
function findImageView(iconView) {
  var names = ["_iconImageView", "iconImageView", "currentImageView"];
  for (var i = 0; i < names.length; i++) if (can(iconView, names[i])) { var v = main(iconView, names[i], [], "object"); if (!no(v)) return v; }
  var base = K("SBIconImageView"), level = [iconView];
  for (var depth = 0; depth < 4 && level.length; depth++) {
    var next = [];
    for (var j = 0; j < level.length; j++) {
      var subs = main(level[j], "subviews", [], "object"), n = Math.min(12, parseInt(m(subs, "count"), 16) || 0);
      for (var k = 0; k < n; k++) { var s = m(m(subs, "objectAtIndex:", k), "retain"); if (yes(m(s, "isKindOfClass:", base))) return s; next.push(s); }
      m(subs, "release");
    }
    level = next;
  }
  return "0x0";
}

// ---------------- drawing ----------------
var face = null;
function layer(w) { var l = make("CALayer"); main(l, "setFrame:", [[0, 0, w, w]]); return l; }
function picture(image, fresh, w) {                     // the look of the icon as a layer of its own
  var o;
  if (can(image, "contentsImage")) {
    var img = main(image, "contentsImage", [], "object"), cg = no(img) ? "0x0" : m(img, "CGImage");
    if (!no(cg)) { o = make("CALayer"); main(o, "setContents:", [cg]); main(o, "setFrame:", [[0, 0, w, w]]); return o; }
  }
  o = main(image, "snapshotViewAfterScreenUpdates:", [fresh ? 1 : 0], "object");
  if (no(o)) o = main(image, "snapshotViewAfterScreenUpdates:", [1], "object");
  if (no(o)) throw new Error("no picture of the icon");
  main(o, "setFrame:", [[0, 0, w, w]]);                 // (the view stays retained: its layer is used)
  return m(o, "layer");
}
function masked(name, w) {
  var l = layer(w), k = layer(w), d = m(m(K("NSData"), "alloc"), "initWithBase64EncodedString:options:", S(MASKS[name]), 0);
  var img = m(m(K("UIImage"), "imageWithData:", d), "retain"), cg = m(img, "CGImage"); if (no(cg)) throw new Error("mask " + name);
  main(k, "setContents:", [cg]); main(l, "setMask:", [k]);
  return l;
}
function build(found) {
  var image = findImageView(found.view); if (no(image)) throw new Error("no image view");
  var root = m(image, "layer"), w = parseInt(m(m(root, "valueForKeyPath:", S("bounds.size.width")), "integerValue"), 16);
  if (!(w > 20 && w < 300)) throw new Error("size " + w);
  var old = main(root, "valueForKey:", [S("livesafari")], "object"), had = !no(old);
  if (had) main(old, "removeFromSuperlayer");           // from an earlier run
  var host = layer(w), quarters = masked("quarters", w), upper = masked("upper", w), lower = masked("lower", w), needle = masked("needle", w);
  var a = picture(image, had, w), b = picture(image, had, w), c = picture(image, had, w), n = picture(image, had, w);
  set(a, "transform.scale.x", -1);                      // the clean quarters of the dial, mirrored over the needle
  [[b, 1], [c, -1]].forEach(function (p) { set(p[0], "position.x", w / 2 + p[1] * 0.2 * w * 8); set(p[0], "transform.scale.x", 8); });   // a clean strip, stretched over the middle
  [[quarters, a], [upper, b], [lower, c], [needle, n]].forEach(function (p) { main(p[0], "addSublayer:", [p[1]]); });
  var move = main(K("CABasicAnimation"), "animation", [], "object"), linear = m(K("CAMediaTimingFunction"), "functionWithName:", S("linear"));
  set(move, "duration", 0.3); main(move, "setTimingFunction:", [linear]);          // each change starts where the needle is seen
  main(needle, "setActions:", [m(K("NSDictionary"), "dictionaryWithObject:forKey:", move, S("transform"))]);
  [quarters, upper, lower, needle].forEach(function (l) { main(host, "addSublayer:", [l]); });
  main(root, "addSublayer:", [host]); main(root, "setValue:forKey:", [host, S("livesafari")]);
  face = { view: found.view, icon: found.icon, image: image, root: root, host: host, needle: needle, shown: 45 };
  say("compass ready, size " + w);
}
function remove() {
  if (!face) return;
  main(face.host, "removeFromSuperlayer"); main(face.root, "setValue:forKey:", [0, S("livesafari")]); face = null;
}
function turn(degrees) {                                // where the red tip points, clockwise from the top; 45 = the icon as it is
  if (!face || face.shown === degrees) return;
  var a = degrees - 45; while (a > 180) a -= 360; while (a <= -180) a += 360;
  m(face.needle, "setValue:forKeyPath:", num(a * Math.PI / 180), S("transform.rotation.z"));
  m(K("CATransaction"), "flush");
  face.shown = degrees;
}

// ---------------- running ----------------
var app = m(K("UIApplication"), "sharedApplication"), lock = m(K("SBLockScreenManager"), "sharedInstance"), info = m(K("NSProcessInfo"), "processInfo");
var hasFront = can(app, "_accessibilityFrontMostApplication"), hasLock = can(lock, "isUILocked");
var compass = null, awake = false, visible = true, hidden = 0, beats = 0, wait = 0, still = 0, turnNo = 0, failures = 0, heard = false;
function wake() {
  if (awake) return;
  if (!compass) { compass = m(K("CLLocationManager"), "alloc"); fire(compass, "init"); }          // it reports to the thread that makes it
  fire(compass, "startUpdatingHeading"); awake = true;
}
function sleep() { if (awake) { fire(compass, "stopUpdatingHeading"); awake = false; } }
function guard(what, fn) {
  try { fn(); failures = 0; }
  catch (e) { say(what + ": " + e.message); if (++failures === 5) { say("stopped after five errors"); clearInterval(t1); clearInterval(t2); } }
}
function tick() {
  if (!awake || !visible || !face) return;
  if (still > RATE && turnNo++ % 4) return;             // the iPhone lies still: read less often
  var h = m(compass, "valueForKeyPath:", S("heading.magneticHeading")); if (no(h)) return;
  var deg = parseInt(m(h, "integerValue"), 16); if (!(deg >= 0 && deg <= 360)) return;
  if (!heard) { heard = true; say("heading " + deg); }
  var to = (360 - deg) % 360;
  if (to === face.shown) { still++; return; }
  still = 0; turn(to);
}
function watch() {
  beats++;
  visible = !(hasFront && !no(m(app, "_accessibilityFrontMostApplication"))) && !(hasLock && yes(m(lock, "isUILocked")));
  if (!visible) { if (++hidden > 20) sleep(); return; }
  hidden = 0;
  if (face && (m(face.view, "icon") !== face.icon || no(m(face.image, "window")))) { remove(); wait = 0; }
  if (!face) {
    if (wait-- > 0) return;
    wait = 15;
    var found = findIconView(); if (!found) { if (beats < 3) say("the Safari icon is not on the Home Screen"); return; }
    build(found);
  }
  if (SAVE && yes(m(info, "isLowPowerModeEnabled"))) { sleep(); turn(45); return; }
  wake();
}
var t1 = 0, t2 = 0;
guard("start", watch);
t1 = setInterval(function () { guard("watch", watch); }, 1000);
t2 = setInterval(function () { guard("tick", tick); }, Math.round(1000 / RATE));
})();
