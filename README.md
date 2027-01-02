# LiveSafari for jinsb

A modified version of **LiveSafari**, rewritten to work with [jinsb](https://github.com/34306/jinsb). It turns the Safari icon on your Home Screen into a real compass: only the needle moves, and its red tip points to magnetic north.

> This is an unofficial port. It is not made or supported by the authors of LiveSafari, LiveSafariReborn or jinsb.

## Requirements

- iOS 27.0 to 27.2.1 (the versions jinsb supports)
- [jinsb](https://github.com/34306/jinsb) installed and working

A jailbreak is not needed. This is not a `.deb`, so it does not work in Sileo or Zebra.

## Install

1. Open jinsb, go to **Sources** and tap **+**.
2. Add this address:

   ```
   https://raw.githubusercontent.com/srgraso/livesafari-jinsb/main/repo.json
   ```

3. Open the source and install **LiveSafari**.
4. Tap **Inject**, then go back to the Home Screen and leave jinsb open in the background.

The compass goes away after a respring or restart: open jinsb and inject again to bring it back. Recent versions of jinsb keep it running even when the app is closed; with older ones, leave jinsb open in the background.

## Update

1. Pull down in **Sources** and tap **Update**.
2. Close jinsb completely, open it and tap **Inject**. Until then the old version keeps running.
3. Go back to the Home Screen. The compass appears after about a second or two.

## Settings

| Setting | What it does |
|---|---|
| Needle | How the needle follows you: Smooth, Normal or Fast |
| Readings per second | How often the compass is read |
| Needle width, Needle length | Adjust the cut-out if the needle does not fit your icon |
| Leave themed icons alone | Shows no compass on a Safari icon that a theme has changed |
| Pause in Low Power Mode | Stops the compass and returns the needle to its usual place |

## Use with other tweaks

LiveSafari is made to run next to other jinsb tweaks, from any source:

- It uses no hooks and changes only the Safari icon.
- If a theme gives Safari another picture, LiveSafari leaves that icon alone and comes back when the theme is gone. Turn off **Leave themed icons alone** if the Safari icon of your theme is a compass like the original.
- It follows changes of icon size, shape, dark mode and layout.
- It never uses more than about a quarter of the time of the connection that all tweaks share.
- If many errors happen in a row, it removes the compass and rests. After several times it stops by itself.

It cannot prevent conflicts between two other tweaks.

## What is different from the original

- Written in JavaScript for jinsb instead of a Substrate tweak.
- Includes no Apple artwork. It uses the Safari icon already on your iPhone.
- The needle shape is fitted to the iOS 27 icon.
- Pauses while an app is open or the iPhone is locked.
- Works on the Home Screen, in the dock, in folders and in the App Library. The tiny icons inside a closed folder or group stay still.

## Known limits

- Confirmed on an iPhone 14 with iOS 27.2.1. It has not been confirmed on other devices yet; reports are welcome.
- jinsb uses a kernel exploit, and some users have reported freezes and restarts. Make a backup first and use it at your own risk.
- Since version 1.1 LiveSafari uses no hooks, because Larp and other tools based on lara-f2 take over the exception port that jinsb hooks need. Other jinsb tweaks that use hooks can still make SpringBoard crash next to those tools.
- If the needle points the wrong way, move the iPhone in a figure eight to calibrate it.

## Files

- `repo.json`: the source that jinsb reads, with the tweak inside
- `tweak.js`: the same code, easy to read

## Credits

- [Skitty](https://github.com/Skittyblock/LiveSafari) for the original LiveSafari
- [shalamand3r](https://github.com/shalamand3r/LiveSafariReborn) for LiveSafariReborn
- [34306](https://github.com/34306/jinsb) for jinsb

Safari and its icon belong to Apple Inc.
