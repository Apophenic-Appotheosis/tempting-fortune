# Tempting Fortune for Android

One screen that shows the finished game page (`assets/index.html`) full screen. It is offline: the app has no internet permission.

Build (needs JDK 17 or newer and the Android SDK, with `ANDROID_HOME` set):

```
./gradlew assembleDebug
```

The app lands in `app/build/outputs/apk/debug/app-debug.apk`. It packs `../bachelors-abiit/tempting-fortune-alpha.html`; use `-PgamePage=/path/to/page.html` for another page.

- **New version:** raise `versionCode` in `app/build.gradle`.
- **Signing:** a phone only installs an update over the old app, keeping the save, when both were signed with the same key. Debug builds use `~/.android/debug.keystore`. Keys never go in this repo.
- **Saves** belong to the page address in `MainActivity.java`. Changing it loses every save.
- **Back** closes the open menu or goes up one screen, using the game's own Escape key. On the opening screen it leaves the app.
- **Edge swipes:** the lower two thirds of both edges belong to the game, so pulling the lever or dragging a card doesn't trigger the phone's "back". The top third still does.
- **Icon:** the game's own coin, whole.

`phone-test/play.mjs` plays the installed app by touch on a connected phone or emulator, with the network off. GitHub runs it on every pull request that changes the app or its page. **On your own phone it turns on airplane mode and locks rotation**, so use an emulator.
