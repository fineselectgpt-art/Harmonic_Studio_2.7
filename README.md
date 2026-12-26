# Harmonic Studio Offline v2.7 — Standalone Workstation & Groove Sequencer

**Standalone learning workstation — December 2026**

## What's new in v2.7

This release builds on the v2.6.1 fixed-layout workstation by adding standalone PWA support, first-run onboarding, a progression and groove sequencer with local loop persistence, and expanded Web Audio timbres. Study and preference storage keys remain compatible on the same browser origin; back up important study data before moving the file path.

- **Welcome & Quick-Start Modal (`?`):** First-load onboarding modal accessible anytime from the header `?` button (next to the theme toggle), featuring a one-click **Try Lovers Rock Demo** (FM Electric Piano patch, 25% room reverb, and 84 BPM Lovers Rock groove).
- **Progression & Groove Sequencer:** New 4–8 bar loop tool under **Live MIDI → Progression** with built-in starter progressions (Lovers Rock, Roots Reggae, Neo-Soul, Boom-Bap), selectable groove feels, tempo control (55–150 BPM), sample-accurate Web Audio groove clock with percussion, auto voice-leading, Instructor target/key-outline syncing, and Standard MIDI File (`.mid`) export.
- **Custom Loop Persistence:** Save, name, reload, and delete custom chord progressions (`#prog-save-name`, `#prog-save`, `#prog-delete`) stored locally in your profile.
- **Expanded Audio Engine:** Selectable synth patches (**Classic Educational Synth**, **FM Electric Piano / Tine**, **Warm Neo-Soul Pad**) and procedural stereo room reverb (0–60%).
- **Standalone PWA Support:** Added `manifest.json` and `sw.js` for installable, offline-capable use across desktop and mobile browsers.
- **v2.7 Bug Fixes:**
  - Removed duplicate/nested `initializeProgression()` definitions in `source/live.js` and properly wired `initializeProgression();` and `initializeWelcomeModal();` at startup so the `?` button and Welcome modal respond reliably.
  - Restored the `#prog-save-name`, `#prog-save`, and `#prog-delete` controls in `source/sections.html` under `#tool-progression`.
  - Fixed a stray syntax typo (`ffunction setFocus`) in `source/live.js`.

## v2.6.1 layout-only correction (retained)

The two screen recordings showed the controller panel shifting upward when the note cards disappeared and downward when notes were held. This maintenance release reserves the active-note strip, range-warning row, harmony tiles, and record status space so that MIDI events change contents rather than the outer geometry. Long harmony names and held-note lists scroll inside their fixed areas; full text remains available on desktop hover and in the focusable scroll areas. The keyboard remains in the same location unless the user changes view, range, display size, or opens/closes tools; the note range can still follow played pitches if enabled.

### Check the correction

1. Open Live MIDI, then Controller; connect FLkey 49 as before.
2. Press and release one key repeatedly. The Controller connection panel should stay at the same vertical position, even when the note count becomes zero.
3. Play several chords with changing names and rapidly release them. The complete keyboard and its toolbar should stay fixed.
4. Hold a large chord and try an out-of-range note with Follow played notes turned off; only the reserved scrollable areas should update.
5. Try landscape and Focus mode on Android. Intentional resizing, fullscreen changes, and system browser toolbar movement are separate from the fixed live HUD.

The automated checks verify HTML/CSS declarations and simulated state changes; they do not measure real browser bounding boxes or actual MIDI hardware.

This release preserves the v2.5 learning curriculum and MIDI tools while extending the audio and performance interaction paths. No installer, native Go component, AI service or online account has been added.

## Start here

Extract this ZIP, then open `index.html` in current desktop Edge or Chrome. No installer, account, CDN, or internet connection is required for the application's visual exercises and browser-synth audio. Set sound volume low, then click a chord audition, a keyboard key, or **Try Lovers Rock Demo** to unlock browser audio.

For a 12.7-inch Android tablet, copy the extracted folder to local storage and open `index.html` with a browser, not a document-preview app. Landscape is recommended. Touch multiple keys simultaneously, slide within the keyboard to roll between notes, or select notes in Construct and audition together. Start with 25 or 37 keys on a phone, 49 on a tablet and 49–88 on a wide desktop. Focus mode preserves keyboard space and Fullscreen uses the browser API when permitted. Some Android file managers/browser policies do not open local HTML as an active webpage; external MIDI is also dependent on browser, Android USB host support, permission and the connector. If file opening or Web MIDI fails, use the desktop release or an optional local server.

## What v2.6 changes (retained)

- **Performance audio:** reusable, lazily allocated oscillator voices; fast attack and smooth release; master headroom and soft saturation; optional compression; performance/balanced/custom settings. A 32-voice limit includes release tails; oldest/released voices may be faded out if the limit is reached. Extra idle voices are retired. These changes are designed to reduce pops and graph churn, not guarantee zero crackle or measured latency.
- **Rolls:** independent pointer capture and coordinate-based sliding per finger, including re-entry after leaving a key. Pointer cancellation releases notes. Hardware MIDI still uses immediate note-on/off processing; visual updates are coalesced separately. Native OS edge gestures and browser background throttling are outside the application’s control.
- **Stable harmony:** default 75 ms settled-note-set window. Bass, velocity and physical highlights follow actual active notes on the next display update. Until the set settles, the last chord is marked as being analyzed; a stable unmatched collection remains “No exact match.” Raw mode shows immediate frame-level recognition. This does not infer chords from non-overlapping arpeggios.
- **Flexible keyboard:** exact 25/37/49/61/76/88-note ranges, Fit all or Large / scroll, octave controls, optional follow, and learning from the lowest/highest physical note. Select electric blue, cyan or amber fill; purple indicates sustain and amber outline indicates a target. A wider fit layout can make keys too narrow for reliable touch input on a phone.
- **Workspace:** controller, instructor, recordings, audio, keyboard, diagnostics and progression are expandable tools below the keyboard. A compact challenge appears during an attempt. Focus mode is an in-page fallback for browser fullscreen.
- **Diagnostics:** current audio-context state, browser-reported base/output latency when exposed, sample rate, voice count, peak/steals and MIDI event counter. These figures are not an end-to-end latency or underrun measurement.

## Features retained and extended

| Area                 | Function                                                                                                                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Construct            | v2.1 chord constructor, formula/degrees, inversions, compact/stacked voicings, note naming, suggested hand fingering, simultaneous pointer/PC keyboard input and select-note mode                                                |
| Scales               | Scale construction and diatonic harmony                                                                                                                                                                                          |
| MIDI Lab             | Input selection, channel filter, FLkey 49/MPC Live III/Akai MPK/Launchkey/Arturia/digital piano/generic profiles; exact selectable note ranges; exact pitch-class chord candidates, bass and sustained notes; learned 16-pad map |
| Progression & Groove | 4–8 bar loop sequencer with starter grooves, auto voice-leading, Instructor target sync, local save/delete for custom loops, and `.mid` export                                                                                   |
| Instructor challenge | Use a constructor chord, hide notes, require inversion bass or exact octave, check captured simultaneous grip; response time, note-on spread, velocity range                                                                     |
| Learn                | Eight reggae/lovers rock lessons plus starter paths for dancehall, boom-bap, southern trap/trap soul, R&B/neo-soul and gospel                                                                                                    |
| Voice leading        | Compare two isolated chords, inversions and common tones; find a nearby compact voicing by semitone movement                                                                                                                     |
| Practice             | Visual chord naming, chord building by screen or connected MIDI, blind chord quality and interval identification                                                                                                                 |
| Study                | Save chords, play your own audio recordings, analyze your own MIDI files, export study notes, attempt history CSV, backup/restore profile JSON                                                                                   |
| MIDI recording       | Capture incoming live MIDI channel events, export standard format-0 MIDI with timing, velocity, sustain and note release                                                                                                         |

There are no prerecorded songs, sample packs, backing tracks or song reconstructions. Chord patterns are untimed general music theory. The built-in instrument is a basic Web Audio educational synth, not a high-quality piano or sample library. The app does not create a VST or host third-party plugins.

## FLkey 49 (recommended primary controller)

Open **Live MIDI → Controller**, connect and choose the standard FLkey MIDI port (not DAW control). Select channel 1 as in your v2.5 setup. Close the panel for maximum space. Choose 49 and Fit all, and use Learn keyboard range if the on-screen range does not match your current hardware octave.

1. Connect the FLkey to the computer by USB. Use normal keyboard mode; disable hardware chord/scale assist for unaided skill assessment.
2. Open MIDI Lab → choose FLkey 49 → Connect MIDI. Approve the browser permission.
3. Choose the musical MIDI input, not the dedicated DAW-control input. Port names vary by driver and firmware.
4. Start with channel 1 (default profile setting), or select All channels if necessary. Adjust to your actual keyboard channel.
5. Play C–E–G together and verify recognition. Release notes; test sustain if available.
6. In Construct choose Cmaj7. Send the chord to MIDI Lab, start an attempt and play C–E–G–B. Release, then check the grip. Enable inversion bass or exact octave as desired.
7. Switch to Learn and study seventh chords, then inversions; compare two chords using Voice Leading. Use blind listening without the keyboard labels.
8. To record your own ideas, return to MIDI Lab, release keys and pedal, press Record, play, Stop, Export .mid.

The app reads MIDI note events; it does not know which fingers you use, control FLkey LEDs, or reproduce DAW integration. The 49-key Fit view retains all 49 MIDI note positions even at range boundaries. Learn keyboard range or use octave buttons to align the displayed range with your FLkey; hardware octave buttons can shift the transmitted MIDI notes, and Follow played notes can shift the display. Actual pitch names are based on MIDI note numbers (middle C = C4, note 60); DAWs can display different octave names for the same numeric pitch.

## MPC Live III (secondary controller)

In standalone mode, configure a MIDI track/program to send notes to the computer using the appropriate USB/direct MIDI connection and output port. Exact mode and port names can differ by MPC firmware. Verify that the computer exposes a usable MIDI input.
Select MPC Live III in MIDI Lab and the correct port/channel. Learn Pad Assignments, press physical pads in numeric order (bottom row 1–4, continue upward), and verify each note. The monitor follows the learned note mapping; no proprietary MPC control-surface commands are used.
The MPC is excellent for performance timing, pad-based note/chord tests and collecting ideas. Use the FLkey for visual keyboard layout, finger placement, inversions and muscle memory.

## Browser MIDI & optional localhost

If Web MIDI permission is unavailable in file mode, or to test the Service Worker/PWA features, try a current Chromium-based desktop browser and a loopback server. If Python is already installed, open a terminal in the extracted folder and run:

    python3 -m http.server 8080 --bind 127.0.0.1

On Windows, `py -m http.server 8080 --bind 127.0.0.1` is an alternative. Then browse to `http://127.0.0.1:8080/`. The server remains on your computer; it needs no internet. Stop with Ctrl+C. Python is **optional**, not required to use the HTML itself. On Android a compatible local server is optional but is not supplied. Device compatibility cannot be guaranteed. Browser storage is tied to its origin/profile; export a backup before changing file location, browser or server address.

> **Service Worker caching tip:** Because `sw.js` caches `index.html` for offline use, after rebuilding during development open DevTools → **Application → Service Workers**, check **Bypass for network** (or click **Unregister**), and press `Cmd + Shift + R` (`Ctrl + Shift + R` on Windows). When releasing a new version, bump the cache name in `sw.js` (e.g., `harmonic-studio-v2.7.1`) so existing installs pull the updated build automatically.

## DAW workflow

Use Harmonic Studio as the practice/analysis workspace, then the DAW for actual production, instrument selection, arranging, sound design, recording audio, mixing and mastering. Record your performance or progression and export the `.mid` file. Import MIDI in FL Studio, Fender Studio Pro, or LUNA (using the DAW's supported MIDI import method) and assign a virtual instrument. This is an ordinary Standard MIDI File, not a DAW-native project, and contains no sound. Tempo metadata is fixed at 120 BPM/480 PPQN for live performance recordings while relative performance timing is preserved; check tempo-map/import settings if a DAW aligns MIDI to an existing project. For concurrent DAW/browser use, turn Local sound off to avoid doubling; Windows drivers may restrict simultaneous access to a MIDI input. If needed close one app before opening the other. This version does not transmit live MIDI to the DAW.

## Learning profile and data

Everything is processed locally. No external dependencies, analytics collection or network connection. Autosave is browser `localStorage` (where permitted), separate from v2.5/v2/v2.1; earlier study data can be read when available under the same origin. Export your v2.5 study profile and import it into v2.7 if the new file path has different browser storage. Workspace preferences are saved separately where `localStorage` works. The app does not alter old version files. File-mode storage is browser-dependent. Back up regularly using Study → Export profile JSON. Profile restore replaces the current profile only after confirmation. Up to 2,000 scored attempts and 1,000 saved chords are retained on migration/restore. Saved custom progressions persist locally in your profile. Recordings remain in memory until exported. A profile backup includes no audio/MIDI recording contents.

## Interpretation limits

- Exact pitch-class matches return multiple plausible chord names for ambiguous sets. Omitted tones, passing notes, and sustained harmony may prevent a match. Inversion checks use lowest-pitch class; exact-pitch mode also checks register.
- The latest largest simultaneous grip is scored; release all notes before beginning the next attempt. Timing/velocity are practice indicators, not clinical measures of dexterity, and browser MIDI latency is variable.
- Finger labels are general suggestions, not a sensor reading or a required fixed shape. Wide or dense voicings may need both hands. Prioritize a relaxed hand, stop if painful, and avoid an inflexible grip.
- MIDI import accepts format 0/1 PPQN, maximum 8 MB and 100,000 events; notes are grouped by nearby onsets (45 ms) per track/channel. It is not full transcription, audio recognition, rhythm or song-key detection.
- Recording is capped at 60,000 events plus closing events; export before refreshing. Local monitoring uses browser audio. MIDI import analysis does not audition files.
- Ear questions use the basic synth. The hearing tests do not measure hearing health; they assess exercise choices.

## On-device acceptance checklist

Use **Performance** audio mode first (5 ms attack / 45 ms release, compressor off). These envelope values are not measured latency. Adjust volume to avoid overload, and try wired audio rather than Bluetooth if testing responsiveness. If crackles remain, compare Balanced mode (10 ms attack / 100 ms release, compression on), then turn compression off and adjust attack/release separately. Do not change several settings at once.

- Windows 11 + FLkey 49: connect standard MIDI input, channel 1. Learn the current range using the two endpoint keys. Confirm all 49 keys appear with Fit all. Test single notes, very short staccato chords, fast alternating triads, rolled chords, sustained chords and sustain pedal release. All notes off should clear held and sustained notes. Try another Windows virtual desktop; background operation depends on the browser and OS.
- Recognition: hold a triad until the name settles, add a passing note briefly, release, and play a different chord. Lowest note should track the actual sounding bass. Compare windows of 0, 40, 75 and 120 ms. Rapid changes can intentionally retain the last settled chord under “Analyzing.” A genuine unmatched stable collection should still show No exact match.
- Welcome & Progression: verify `?` opens the Welcome modal, **Try Lovers Rock Demo** launches the 84 BPM FM Electric Piano groove, and custom loops can be saved, reloaded, and deleted across a browser refresh.
- Galaxy S24 Ultra and Lenovo 12.7-inch tablet: open extracted HTML locally in a compatible browser; landscape recommended. In Live MIDI, use 25/37 keys first, try finger slides, a held note plus a moving second finger, and two independently moving fingers. Check that leaving the key area or canceling input never leaves a hanging note. Avoid swiping system gesture areas. Test Focus and Fullscreen separately. Large/scroll uses the dedicated arrow buttons to move the visible keyboard.
- For clicks, note the preset, volume, sample rate, voice peak/steals, audio device and exact gesture. Compare both versions on the same device and audio route, offline and online. A local app is not inherently faster on Wi-Fi than cellular; incidental device load may differ.
- Record a short original practice take using the FLkey. Stop and export MIDI. Reimport into Study → MIDI analysis, and try import into your DAW. Audio export (WAV/MP3), built-in additional instruments, native plugins and MIDI output/routing remain future work.

## Developer notes

The delivered `index.html` embeds every asset — no package manager, native compilation, or build tool is required for normal use. The `source/` folder is the maintainable split of the UI, styles and modules. To rebuild after modifying them, run `python3 source/build.py` (Python 3, standard library only). The build creates `index.html` and `compiled.js`; the latter is a syntax-check convenience. To run regression checks, use `node source/test.js` (Node 18+). The test uses a lightweight mocked DOM, not a full browser or physical controller.

**Validation scope:** build and JavaScript syntax, initialization and UI wiring under a mocked DOM, 23,058 chord/voicing combinations, simulated MIDI data and recording, MIDI import/export round-trip, lesson and scoring workflows, delayed harmony, exact keyboard ranges, per-finger roll/cancellation state, progression voice-leading/groove export/UI tool, multi-timbre patches and reverb guard, progression ear training and weak-spot drilling, and an instrumented fake Web Audio API for envelope and pool behavior. See `TEST_RESULTS.txt`. Physical FLkey/MPC access, actual browser rendering, audio output quality, measured latency, Android gestures, true fullscreen and DAW compatibility require on-device validation.
