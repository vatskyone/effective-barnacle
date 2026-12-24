# KESSA-ONE Guide

This is the full manual for KESSA-ONE. In the app itself, press the **HELP** key (**?**, or **-** on a computer) at any time to see what every key does on the screen you are on; **Shift + HELP** or the **guide** button under the device opens a short controls card. New to KESSA-ONE? Read [Start here](#start-here) first. The manual for the physical KS-1, with pictures of every screen, is in [`guide/`](guide/) (online, or as a PDF).

## Start here

- **The start screen.** While KESSA-ONE waits for its first key press, the screen plays a short start-up in an old-tube look: a cube of eight glass slices in the four knob colours turns, stops side-on, then spreads out so a slice lands between each letter of **KESSA-ONE**, with **KS-1 · THE OPEN-SOURCE SYNTHESIZER** underneath. Press any key to start; it does not hold you up.
- **The demo song.** The first time you open KESSA-ONE, it makes a demo song with its own sounds and puts it on the four tape tracks, in a project called **DEMO SONG**. Press **PLAY** to hear it: drums on track 1, bass on 2, pads on 3 and a lead on 4, in A minor at 108 BPM, with section markers for the INTRO, VERSE, CHORUS and OUTRO. Mute tracks in the mixer, jump between the sections (Shift + 3 in tape mode), play along on the keys (they are set to A minor), or try the live effects on it. **PROJECTS → DEMO SONG** (Shift + 7 in tape mode), or **SYSTEM → ABOUT → DEMO SONG**, makes it again in a new project. Your other projects are kept.
- **The guided tour.** On first launch a short tour starts too: eight steps at the bottom of the screen, each pointing at the key or knob to use (it blinks red and gets a red outline), and moving on once you use it. On a computer, each step also shows the keyboard key in brackets. **Shift + STOP** ends it; **SYSTEM → ABOUT → GUIDED TOUR** (Shift + 8 in tape mode) starts it again.

  | Step | What you do | What it shows |
  |---|---|---|
  | 1 | Press **PLAY** (Space) | The demo song plays from the tape |
  | 2 | Press **MIXER** (V) | The four tracks, one colour each |
  | 3 | Turn the **blue knob** | The four knobs change the four coloured values: here, track 1's level |
  | 4 | Press **SYNTH** (Z), then play a few keys | The keyboard, set to the song's key |
  | 5 | Press **T2** (N) | T1–T4 pick the page; 1–8 and Shift + 1–8 pick the sound |
  | 6 | Press **TAPE** (C) | T1–T4 pick the track, REC records on it |
  | 7 | Press **FX** (I), then hold **2** | The master effects, and a live beat repeat on the song |
  | 8 | Any key | Where to find help, and how to start your own song |
- **Tips.** The first few times you open a screen, a one-line tip shows at the bottom of the screen for a few seconds. Turn them off, or on again to see them all again, in **SYSTEM → DISPLAY → TIPS**.
- **The HELP key (?).** On any screen, tap **HELP** (the **-** key) to see what every key does there, in two columns: **KEYS** and **SHIFT +**, over the whole screen (the knob row too). It stays up until you press another key, which then does its job. Hold HELP instead to peek, and it closes when you let go. **Shift + HELP** opens the full controls card.
- **Start from a starter.** PROJECTS → NEW (Shift + 7 in tape mode) can open a **LO-FI BEAT**, a **HOUSE LOOP** or a **TRAP SKETCH** instead of an empty tape: the beat is already running, tap the low C for the chords, and play over them on the keys. See [Projects](#projects-shift--7).
- **Find a sound by what it is.** Shift + SYNTH, then **T2**: every BASS, KEYS, PAD, LEAD, PLUCK, PERC or FX sound from all the engines, each playing a short preview as you scroll. Star the ones you like. See [Sounds by type](#sounds-by-type-t2-in-the-menu).
- **No wrong notes.** In synth mode, **Shift + T4** locks the keys to the song's key; press it again and each key plays a whole chord that fits; once more for free play.
- **Undo anything.** **Shift + STOP** takes back the last change, anywhere (a knob, a pattern, a recording…); hold **STOP** and press **PLAY** to bring it back.

**Contents**

1. [The device at a glance](#1-the-device-at-a-glance)
2. [Keyboard map](#2-keyboard-map)
3. [Synth mode](#3-synth-mode)
4. [Drum mode](#4-drum-mode)
5. [Sampler](#5-sampler)
6. [Tape mode](#6-tape-mode)
7. [Mixer mode](#7-mixer-mode)
8. [Sequencers](#8-sequencers)
9. [FX rack](#9-fx-rack)
10. [Tempo, count-in, quantize and feel](#10-tempo-count-in-quantize-and-feel)
11. [MIDI](#11-midi)
12. [Looks: dark mode, OLED and line art](#12-looks-dark-mode-oled-and-line-art)
13. [Saving and exporting](#13-saving-and-exporting)
14. [Your first song in 10 steps](#14-your-first-song-in-10-steps)
15. [Troubleshooting](#15-troubleshooting)
16. [On the KESSA-ONE hardware](#16-on-the-web-1-hardware)

---

## 1. The device at a glance

- **Screen** (top left, set flush into the case with no frame, exactly as wide as T1–T4 below it): shows the current mode and an animated picture of the sound. It fills its whole tile with no title bar: the picture uses the whole height, and the knob row along the bottom edge shows the four knobs, each knob's name small (with its unit, for example DECAY · MS) over its value, large, in the knob's colour. When you change the sound, the page, the mode or a preset, or open a menu, a card in the middle of the screen names it for about a second: a light frame with round corners, the key's icon in a square on the left and the text beside it (where you are on its top line, the name below it, for example SYNTH A1 over CLUSTER). The tape screen leaves out the knob row to make room for the tape. It is always a black display, whichever finish you choose.
- **Four coloured knobs** (blue, green, yellow, red), each sitting in a ring with a short pointer near its edge: each changes the value of the same colour on the screen. Drag up or down or scroll over a knob to turn it. Double-click (double-tap on a phone) **pushes** the knob: it resets the value to its default (the value the loaded preset set, or the factory value), or does the knob's action, such as SAVE. The screen confirms it, for example CUTOFF RESET. See [Knob clicks and pushes](#knob-clicks-and-pushes).
- **Volume knob** (small white knob, top left): the master output level.
- **HELP key (?)** (below the volume knob, the **-** key): shows what every key does on the screen you are on. Shift + HELP opens the controls card.
- **FX key** (beside the volume knob, the **I** key): opens the master effects (see below).
- **TEMPO key** (beside HELP, under FX, the **`** key): opens the tempo screen, and blinks on every beat while the metronome is on. Shift + TEMPO opens KEY & CHORDS.
- **INPUT / SAMPLE key** (top right, the **.** key): opens the sampler on RECORD, to sample the input. Press it again to close.
- **ALBUM / USB key** (under INPUT, the **\\** key): opens your projects. Shift + ALBUM opens the USB stick (on the KS-1 device). Press it again to close.
- **Mode keys:** SYNTH, DRUM, TAPE and MIXER. SYNTH lights red while the synths & presets menu is open (Shift + SYNTH), DRUM while the drum machine is open (Shift + DRUM).
- **T1–T4:** pick the page inside a mode. Their names are drawn large and centred, in the screens' line font.
- **1–8:** sound slots. They choose a synth, or a kit in drum mode. With bank B selected, the slot light turns red. Each key has a small number, in the screens' line font, with its label under it. Keys 1–3 are the tape's loop keys, labelled in green: IN, OUT and a loop icon; keys 4–6 have red icons: a tape on key 4 (the sampler, Shift + 4), a reversed R on key 5 (resample: Shift + 5 in drum mode; in tape mode Shift + 5 opens MOTION) and a dot with three small dots on key 6. Keys 7 and 8 are labelled M1 and M2: in tape mode, Shift + 7 opens the projects and Shift + 8 the system menu. All eight numbers sit at the same height in their rings, labelled or not.
- **Transport:** REC (a red disc inside the key's ring, Shift + REC for advanced recording), PLAY and STOP, plus the ← → arrows: pitch bend in synth mode, tape winding in the other modes.
- **Musical keys:** the keyboard along the bottom, with white and black keys.
- **Lights on the right edge:** the output level meter. The red light at the top means you are near the maximum level.
- **Speaker grille** (top left corner, a round grille of dots): decoration only; the sound comes from your computer.
- **FX key:** its four dots show which master effects are on, in either bank; it lights red while FX bank B or the FX menu is on screen.

All the controls sit in one block, separated by thin black lines, so each key reads as its own button. Each key has a large ring with a bold icon or number. In the black keys' row, the outer key of each group widens out to the next white-key line, so the row has no gaps, while each round black cap stays centred over its note. The row sits on the same black plate as everything else, so the rounded corners of the black keys meet clean black lines with no light specks. The KESSA-ONE name and the "by Snow Bayles - 2026" engraving run up the right edge of the case.

Everything on the device can be clicked or tapped, and almost everything also has a computer-keyboard shortcut. The controls card opens from the **guide** button under the device, or with **Shift + HELP** (Shift + -). HELP on its own shows what the keys do on the current screen.

### Knob clicks and pushes

On the KESSA-ONE hardware the knobs click as they turn, and **each click is one step**: one item in a menu or list, one letter, one choice such as a key or a scale, one beat of the tape. Values such as levels move by the smallest step the screen shows, and speed up when you turn quickly. Pressing a knob **pushes** it. On a computer, double-click the knob to push it (double-tap on a phone).

A push does the action shown on that knob, or puts the value back where it was before you turned it:

| Where | Knob | Push |
|---|---|---|
| Save preset (Shift + T1) | Yellow: SAVE | Saves the preset |
| | Red: DELETE | Push twice to delete: the first push shows PUSH AGAIN, and the second must come within 3 seconds |
| Projects (Shift + 7) | Yellow: DO IT | Does the chosen action. DELETE takes two pushes |
| System menu (Shift + 8) | Yellow: SET · CONFIRM · OPEN | Steps the setting, runs the item, or opens it. The ERASE items, POWER OFF and INSTALL UPDATE take two pushes |
| Mixer bank B, T3 | Yellow: BOUNCE | Bounces the chosen tracks |
| Mixer bank B, T4 | Green: GO | Exports, or starts and stops a live mixdown |
| USB stick list | Yellow: LOAD | Loads the file |
| Everywhere else | Any knob | Resets the value to its default: the loaded preset's value, or the factory value |

Turning a knob all the way to YES still works everywhere. On the hardware, the screen's hints say PUSH YELLOW instead of TURN YELLOW.

## 2. Keyboard map

| Key | Action |
|---|---|
| **A W S E D F T G Y H U J K O L P ; '** | Musical keys (W E T Y U O P are the black keys) |
| **Shift + ← / →** | Octave down / up |
| **← / →** (synth mode) | Hold for pitch bend down / up (2 semitones) |
| **Z X C V** | Mode: SYNTH · DRUM · TAPE · MIXER |
| **Shift + V** | Mixer bank B (Shift + MIXER): sends, sidechain, bounce, export |
| **Shift + 1 – 8** (mixer mode) | Scenes: Shift + 5–8 store, Shift + 1–4 recall |
| **Shift + Z** | Synths & presets menu (Shift + SYNTH) |
| **Shift + `** | Key & chords (Shift + TEMPO): scale lock, chord mode, progressions, follow bass and melody |
| **Shift + B** (synth mode) | Save preset (Shift + T1) |
| **Shift + X** | Drum machine (Shift + DRUM) |
| **B N M ,** | T1 · T2 · T3 · T4 |
| **1 – 8** | Sound slot (synth bank A, or drum kit) |
| **Shift + 1 – 8** | Synth bank B (in synth mode) |
| **Shift + 4** | In drum mode: the sampler for the selected pad (EDIT · SLICE · RECORD · FROM TAPE on T1–T4). In tape mode: sends the piece you lifted or copied to the sampler |
| **B** again (T1 on the T1 page) | The sampler: for the synth slot, or for the selected pad in drum mode |
| **Shift + M** | Shift + T3: the SYNTH FX MENU on a synth, the DRUM FX MENU on a drum kit (pick the effect, turn it on or off) |
| **R** | REC |
| **Shift + R** | Advanced REC (Shift + REC) |
| **Shift + C** | Erase tape (Shift + TAPE): then hold B N M , together |
| **Shift + 7** (tape mode) | Projects |
| **Shift + 5** (tape mode) | MOTION: record knob moves along the tape (T1 LANES), or write a build (T2 BUILD) |
| **Shift + 6** (tape mode) | ENGINE CREATOR: build your own engine on the synth slot you are on (also T4 in the synths & presets menu) |
| **Shift + 8** (tape mode) | System menu |
| **Space** | PLAY (Shift + PLAY plays in reverse) |
| **Enter** | STOP (press twice to rewind) |
| **← →** | In synth mode: pitch bend. In the other modes: hold to wind the tape. In tape mode, Shift + ← → moves one bar, and STOP held + ← → goes to the start or the end of the recording |
| **Q** | CUT: a cut on the selected track at the tape head (Shift + Q: JOIN) |
| **Shift + ,** (synth mode) | No wrong notes (Shift + T4): SCALE LOCK → CHORDS → FREE PLAY |
| **Shift + 5** (drum mode) | RESAMPLE what you hear onto the selected pad |
| **Shift + pad keys** (drum mode) | Note repeat: the pads you hold play again and again on the beat |
| **Shift + ,** (drum mode) | NOTE REPEAT screen (Shift + T4): RATE · SWING · RAMP · MODE |
| **Shift + ,** (mixer mode) | SCENE MORPH (Shift + T4): FROM · TO · MORPH · GLIDE, one knob between two scenes |
| **Shift + 3** (tape mode) | SECTIONS: song markers. Then 1–6 set a marker or jump to it; T2 is SONG mode, T3 SONG ON |
| **1 – 8** (FX screen open) | Hold for live FX: REPEAT 1/4–1/32 · FREEZE · SWEEP DOWN · SWEEP UP · TAPE STOP |
| **1 – 8** (drum machine) | Pick the pattern; Shift + 1–8 copies the pattern there |
| **→** (drum machine) | Hold for a fill |
| **[ ]** | LIFT · DROP (Shift + LIFT lifts tracks 1–4; Shift + DROP drops right at the tape head) |
| **Shift + Enter** | Undo the last change, anywhere (Shift + STOP); again to go further back |
| **Enter held + Space** | Redo (hold STOP, press PLAY) |
| **Shift + B N M ,** (tape mode) | Tape edits: COPY · CROP · DOUBLE · ERASE |
| **=** | Sequencer screen (Shift + = clears it) |
| **I** | FX rack: bank A, again for bank B, once more to close |
| **Shift + I** | FX menu (Shift + FX): choose the effect in each of the 8 slots |
| **-** (or **/**) | HELP: what every key does on this screen (tap to keep it up, hold to peek) |
| **Shift + -** | The controls card (also the **guide** button under the device) |
| **`** | Tempo screen (the metronome is Shift + red knob there; T2 there is FEEL, to humanize the drums and sequencers) |
| **.** | INPUT / SAMPLE: the sampler, on RECORD |
| **\\** | ALBUM / USB: your projects (Shift: the USB stick) |

## 3. Synth mode

Press **SYNTH** (Z). The T keys choose the page:

| Page | Knobs |
|---|---|
| **T1 ENGINE** | The engine's own four parameters (listed below). Hold Shift for the **MACRO** (see below). Press T1 again for the **SAMPLER** (section 5) |
| **T2 ENVELOPE** | ATTACK · DECAY · SUSTAIN · RELEASE. Hold Shift for PLAY · GLIDE · DRIFT · VELOCITY (see below) |
| **T3 FX** | The sound's own effect. Press T3 again to turn it off or on; Shift + T3 opens the SYNTH FX MENU to pick one of the nine effects (see below). |
| **T4 LFO** | **LFO 1**: RATE · AMOUNT · DEST · SHAPE. Hold Shift for **LFO 2** (see below) |

Each slot remembers its own engine settings, envelope, effect, LFOs and macro.

### LFO 1 and LFO 2: T4

Each sound has two LFOs. The T4 knobs set **LFO 1**; hold **Shift** for **LFO 2**. The screen shows both, LFO 1 on top and LFO 2 underneath, with the one you are editing lit.

| Knob | Job |
|---|---|
| **Blue: RATE** | 0.05 to 19 Hz, or a length in time with the tempo: 4 bars to 1/16, with dotted and triplet lengths (see below) |
| **Green: AMOUNT** | How much it moves its target. At 0 the LFO is off |
| **Yellow: DEST** | **PITCH** (vibrato) · **AMP** (tremolo) · **PAN** · **TONE** (a filter sweep) · **FX MIX** (the sound's effect breathes in and out) · any of the **engine's four knobs**, shown by name (CUTOFF, DETUNE, VOWEL…) · or the **effect's own knobs**, with FX in front (FX TIME, FX CUTOFF…) |
| **Red: SHAPE** | SINE · TRI · SQR · SAW · **RANDOM** (a new random level on each step, like sample and hold) · **DRIFT** (a smooth random wander) |

PITCH, AMP, PAN, TONE and FX MIX move all the time. An engine knob is read as each note starts, so the LFO changes the notes one by one. That is great on sequences and arpeggios, where every note comes out a little different. Both LFOs can run at once, for example a slow DRIFT on TONE and a fast SINE on PITCH.

**In time with the tempo:** press **T4** again on this page and both LFOs count in beats instead of Hz; press it once more to go back. To change only one of them, push its RATE knob (on a computer: double-click it) (with Shift for LFO 2). In time, the waves start on the bars of the beat clock, so they stay with the tape, the drum machine and the sequencers when you play, stop, loop or change the tempo. The bars and beats run past behind the wave on the screen.

**On the effect's knobs:** the last places of DEST move the knobs of the effect on T3 while it sounds: sweep the FILTER with FX CUTOFF, or bend an ECHO with FX TIME. The knob itself stays where you left it, and the LFO moves around it. The names follow the effect you pick. ROOM's SIZE and DAMP, COIL's TENSION and DAMP and FILTER's TYPE can't move this way, so they are not in the list.

### The macro: Shift + knobs on T1

Hold **Shift** on the T1 page to turn the sound's **MACRO**: one knob that moves several things at once. Each engine has its own macro, chosen so that turning it up makes the sound bigger, brighter or wilder. On NEON it adds detune and opens the cutoff; on ACID it opens the filter and adds resonance and envelope.

| Knob | Job |
|---|---|
| **Blue: MACRO** | The macro itself, 0–100 |
| **Green: ENGINE** | How far, and which way, the macro moves the engine's knobs (−100 to +100) |
| **Yellow: TONE** | A low-pass that the macro opens (+) or closes (−) |
| **Red: FX** | How much effect the macro adds (+) or takes away (−) |

The screen shows the macro dial, named MACRO, and, for each engine knob, a wide bar: where it is (thin line) and where the macro takes it (white line), with the span in the knob's colour. The amounts are in the knob row. Engine knobs change on the next notes you play; TONE and FX change at once. The macro is saved with the sound and in your presets. Sample slots keep Shift + T1 for the sample's own settings.

### Effects

Every synth slot and drum kit has one effect, on the T3 page. There are 9 effects:

| Effect | Sound | Knobs |
|---|---|---|
| **ECHO** | Simple delay | TIME · REPEAT · TONE · MIX |
| **ROOM** | Room reverb | SIZE · DAMP · PRE · MIX |
| **CRUSH** | Bit crusher and drive | CRUSH · DRIVE · TONE · MIX |
| **SWIRL** | Phaser | RATE · DEPTH · FEEDBK · MIX |
| **BOUNCE** | Ping-pong delay that bounces left and right, with tape-style wobble | TIME · WOBBLE · FEEDBK · MIX |
| **COIL** | Spring reverb | TONE · TENSION · DAMP · MIX |
| **CUBE** | Box-shaped room reverb; SHAPE goes from natural to metallic | SIZE · SHAPE · FEEDBK · MIX |
| **RADIO** | Old radio or phone: narrow band, lower sample rate, crackle and dropouts | BAND · CRUSH · STATIC · MIX |
| **FILTER** | A filter you sweep. TYPE picks **LOW 12** or **LOW 24** (low-pass, 12 or 24 dB: the second is steeper), **HIGH 12** or **HIGH 24** (high-pass), **BAND** (only a band around the cutoff), **NOTCH** (all but a band), **PEAK** (a boost at the cutoff) or **COMB** (the sound with a short copy of itself, metallic). RESO makes the cutoff ring; MIX blends in the dry sound | TYPE · CUTOFF · RESO · MIX |

On a synth or a drum kit:

- **T3** opens the effect page. It changes nothing: the sound keeps its effect, on or off.
- **T3 again** turns the effect off, and once more back on. While it is off, a card says **FX OFF** over the effect page (with the effect's name above it); turn it back on and a card says **FX ON**, then fades. Presets, kits, and sounds saved before, have their effect on.
- **Shift + T3** (Shift + M) opens the **SYNTH FX MENU**, or on a drum kit the **DRUM FX MENU** (the T3 light turns red): the nine effects in three columns, the one in use boxed in blue, with a green dot while it is on. Turn the blue knob to pick one; it loads as you turn and the keys still play, so you can listen. The green knob (or T3) turns it off or on. Shift + T3 again, or any other T key, closes the menu.
- Every effect screen shows a picture of the effect and its four values, in the colours of their knobs. FILTER looks like the drum machine's FILTER page: a dial with the eight types on the left (the one in use boxed in red) and the filter's response on the right, with the cutoff marked by a dot and written in the top right corner.

**Vintage character.** Each effect is modelled on old gear of its kind. Some changes are clear and some are subtle; the knobs stay the same.

| Effect | Modelled on | What changes |
|---|---|---|
| **ECHO** | Tape echo | Wow and flutter on the repeats, which lose their lows and saturate softly as they go round |
| **ROOM** | Early digital room | A few early reflections, a tail that builds in, and a band-limited top |
| **CRUSH** | Early sampler | CRUSH also lowers the sample rate as it lowers the bits, so the sound aliases |
| **SWIRL** | Analog phaser | Sweeps in octaves, with saturation in the feedback |
| **BOUNCE** | Tape | A little flutter, and repeats that thin out |
| **COIL** | Spring tank | The tank's driver clips softly on loud hits |
| **CUBE** | Rack reverb | Slowly moving delay lines (no metallic ring) and a band-limited top |
| **RADIO** | Valve radio | The signal fades slowly in and out a little |

FILTER sounds the same with VINTAGE and CLEAN.

SYSTEM → SOUND → **FX CHARACTER** switches every effect, here and in the FX rack, between **VINTAGE** (the default) and **CLEAN**, the plain effects as they were before.

### Bank A: keys 1–8

On the screen and in the synths & presets menu, bank A slots are named **A1–A8** and bank B slots **B1–B8**.

| Key | Engine | Character | Knobs |
|---|---|---|---|
| 1 | **CLUSTER** | Detuned stack with a sub and a resonant filter | SPREAD · SUB · CUTOFF · RESO |
| 2 | **FM** | Bells, keys and metallic tones | RATIO · INDEX · STACK · DECAY |
| 3 | **STRINGS** | String machine: the 8' strings with a little 4' sparkle on top (more as TONE rises) over a 16' cello an octave down, a soft filter and body, a phaser in step with the clock, vibrato that waits, and a three-line ensemble that turns one oscillator into a section. Its screen is a pyramid of red strings on a square grid inside a cube; the strings get wavier with TONE, change shape with PHASER, thicker with CELLO and tremble with VIBRATO | TONE · PHASER · CELLO · VIBRATO |
| 4 | **PULSE** | 80s chorus poly: one steady pulse wave, from square to thin, its width swept by a single LFO for every voice (PWM at RATE), a square sub an octave down, a 24 dB filter that opens and closes with the envelope, and a stereo chorus | WIDTH · PWM · RATE · SUB |
| 5 | **ORGAN** | Drawbar organ | 16' · 8' · 4' · BRIGHT |
| 6 | **FOLD** | Wavefolder, from soft to gnarly | FOLD · BIAS · OCTAVE · TONE |
| 7 | **HERO** | Gritty mono lead: two drifting saws driven hard, then a resonant high-pass and low-pass in a row that bite and scream as BRIGHT rises, glide from the last note and vibrato that waits. Its screen is an arcade space shooter: the ship follows your pitch and every note fires | DETUNE · BRIGHT · GLIDE · VIBRATO |
| 8 | **STORM** | Pitched noise and resonance | RESO · COLOR · TONE · SWEEP |

### Bank B: Shift + 1–8 (red light)

| Keys | Engine | Character | Knobs |
|---|---|---|---|
| ⇧1 | **NEON** | Huge 7-voice supersaw, wide stereo, for synthwave leads and pads. Screen: a synthwave sunset over a scrolling grid, in the four flat knob colours | DETUNE · MIX · WIDTH · CUTOFF |
| ⇧2 | **LADDER** | Three-oscillator mono for fat basses and leads: two saws (one a few cents sharp) and a square an octave down, driven into a 24 dB ladder filter that CONTOUR sweeps down on every note. EMPHASIS raises the peak and thins the bass; near the top the filter whistles on its own. GLIDE slides from the previous note | CUTOFF · EMPHASIS · CONTOUR · GLIDE |
| ⇧3 | **ORBIT** | Sci-fi brass: two saws spread left and right (DETUNE pulls them apart) into a 24 dB filter that swells open over SWELL (up to 4 s) as far as BITE lets it, then settles and keeps breathing, with vibrato that waits. HPF trims the bottom | SWELL · BITE · DETUNE · HPF |
| ⇧4 | **VELVET** | Warm analog poly pad: drifting saws spread wide, a soft filter that swells open. Screen: a retro android whose LED visor lights up with your chord, between pumping speaker stacks | WARMTH · DETUNE · SWELL · SPREAD |
| ⇧5 | **BRASS** | Big classic poly: two drifting saws per voice that scoop into each note, into a 24 dB filter with its own envelope (SWELL is its attack, up to 1.5 s; BITE how far it opens; TONE where it rests), and the chorus on the output. Screen: a vintage polysynth in line art whose keys go down as you play, with a VU meter, voice lights, the filter envelope and envelope faders | BITE · SWELL · DETUNE · TONE |
| ⇧6 | **AURORA** | Drifting space: two saws a hair apart that wander away from each other (ENSEMBLE sets how far), an octave above (OCTAVE), a filter that breathes slowly (SPEED sets the pace, BRIGHT where it sits), a breath of air and a wide three-line chorus that shimmers at SPEED. Screen: rippling curtains over stars and hills, in the four flat knob colours | ENSEMBLE · OCTAVE · BRIGHT · SPEED |
| ⇧7 | **ACID** | Squelchy bassline; overlap notes to make them slide | CUTOFF · RESO · ENV MOD · DECAY |
| ⇧8 | **HOOVER** | 90s rave lead that dives into each note. Screen: three thick saw waves that bend up from a lower pitch at each note, pull apart with DETUNE and sway with CHORUS | DIVE · DETUNE · CHORUS · TONE |

### The vintage engines

Seven engines are modelled on the analog synths of the 70s and 80s: the big polys and monosynths, their modern recreations, and the brassy pads and drifting space sounds of 80s science-fiction film scores. Each has INIT and 8 presets.

| Engine | Modelled on | Presets |
|---|---|---|
| **STRINGS** (A3) | A string machine | SPACE STRINGS · VIOLINS · CELLOS · PHASE PAD · WARM ENSEMBLE · DISCO STRINGS · BOWED · FAR STRINGS |
| **PULSE** (A4) | An 80s chorus poly | SQUARE LEAD · PWM STRINGS · HOLLOW · CHIP · CHORUS PAD · PULSE KEYS · POLY BASS · GLASS |
| **HERO** (A7) | A gritty mono lead | POWER · SMOOTH · SCREAM · PORTA · GRIT · SOLO · SIREN · BUZZ |
| **LADDER** (B2) | A three-oscillator mono | PLUCK · LEAD · SUB · SQUELCH · FAT BASS · BIG LEAD · WHISTLE · RUBBER |
| **ORBIT** (B3) | Sci-fi brass | SOFT HORNS · STAB · WIDE · BRIGHT · SLOW RISE · DUSK HORNS · VAST · HAZE |
| **BRASS** (B5) | A big classic poly | FANFARE · MELLOW · SFORZANDO · SECTION · POLY PAD · PUNCH · SLOW SWEEP · WARM KEYS |
| **AURORA** (B6) | Drifting space | CHOIR · BRIGHT · SLOW · THIN · NEBULA · DEEP FIELD · WANDER · COLD AIR |

What makes them sound like old hardware, the **analog layer**:

- **Free-running oscillators:** each oscillator is already running when its note starts, at a random point of its cycle, so no two notes begin quite alike.
- **Drift:** each oscillator of a voice wanders slowly on its own, by a few cents.
- **Part tolerance:** for every note, each oscillator is tuned a little off and each filter's cutoff sits a few percent off, like the parts of a real circuit.
- **One ensemble per sound:** the chorus or ensemble is shared by all the voices of a sound, so a chord sways as one, as on the old polys. PULSE's PWM and the STRINGS phaser work the same way: one LFO for every voice, in step with the clock.

BRASS, ORBIT, LADDER, AURORA, HERO, CLUSTER, VELVET, FOLD, SYNC and RING get the full analog layer; STORM, STRINGS, HOOVER, NEON, ACID, PULSE, SPIRAL and CHAOS a little less (their originals had steadier oscillators); and BOOM, VOWEL and TALK a light touch. **DRIFT** on the play-mode page (Shift + T2) turns it up, to 4× at the top.

HERO and LADDER are modelled on monosynths: set PLAY to **MONO** or **LEGATO** (Shift + T2) to play them one note at a time, as the originals did. Their GLIDE knob slides from the last note in any play mode.

Presets you saved on these engines before they had 8 presets are kept: they still sit at the end of the list, after the new ones.

### Vintage character on every engine

The other 31 engines got the same treatment, each in the way of its own era. Every engine now has INIT and 8 presets.

- **The analog engines** (CLUSTER, NEON, VELVET, ACID, HOOVER, SYNC, RING, STORM, FOLD and BOOM) get the analog layer above, with free-running oscillators and part tolerance on their filters, and filters of their day:
  - NEON and SYNC have a 24 dB low-pass.
  - VELVET swells through a 24 dB filter into a shared ensemble, and NEON has a shared chorus.
  - CLUSTER's saws are driven softly into their filter, and ACID has a high-pass that keeps the low end tight.
  - RING is a diode ring: the product is softly clipped, with a little of the triangle leaking through.
  - FOLD ends in a **low-pass gate** that closes as each note dies away.
- **The digital engines** (FM, KINK, TABLE, PRISM, CHIP and BYTE) have **early digital grit**. They play through an output converter of the time: 8, 10 or 12 bits at a reduced sample rate, a little aliasing, and a soft output filter. TABLE and PRISM also have a shared chorus. GRAIN plays like an early sampler, at 12 bits.
- **The keys, acoustic and texture engines** play through **period gear**:
  - ORGAN: a rotary speaker (a horn and a drum spinning at their own speeds), and a key click at the start of each note.
  - TINE: an old amp.
  - FUZZ: a dark speaker cabinet.
  - TALK: an old vocoder's amp.
  - VOWEL: a tape-replay keyboard, with its wow.
  - BELLOWS: a microphone recorded to tape.
  - FELT, PLUCK, MALLET, BOW, REED, BOWL, SPIRAL and CHAOS: tape, with its warmth and a touch of wow.

| Engine | New presets |
|---|---|
| **CLUSTER** | WARM POLY · BRASS STAB · DRIFT PAD · ROOT BASS |
| **FM** | TINE PIANO · WOOD BASS · CRYSTAL · DIGI BRASS |
| **ORGAN** | ROTARY ROCK · GOSPEL · FLUTE STOP · DRAWBAR PAD |
| **FOLD** | WOOD TONE · LOW GATE · HARMONIC · BONGO |
| **STORM** | RAIN · BREATH · SNARE TONE · DRONE AIR |
| **NEON** | SUPERSAW · HOUSE STAB · WIDE PAD · SAW BASS |
| **VELVET** | STRING MACHINE · BRASS PAD · DUSK · POLY KEYS |
| **ACID** | ACID LINE · BUBBLE · SQUEAL LEAD · DRIVEN |
| **HOOVER** | RAVE STAB · HOLLOW LEAD · WARM MASS · RISER |
| **PLUCK** | STEEL · BANJO · ROOM GUITAR · PIZZ |
| **TINE** | SUITCASE · STAGE · BALLAD · REED KEYS |
| **BOOM** | ROUND · GRIT · SHORT · DOWNER |
| **MALLET** | WOODBLOCK · CELESTE · STEEL DRUM · TUBULAR |
| **GRAIN** | TAPE CHOIR · DUST CLOUD · OLD SAMPLER · SCATTER |
| **VOWEL** | TAPE CHOIR · LOW CHOIR · VOX LEAD · AIRY VOX |
| **CHIP** | 8-BIT LEAD · ARP MINOR · PULSE SOLO · NOISE BASS |
| **FELT** | NIGHT PIANO · TACK · WORN TAPE · LULLABY |
| **BOW** | SOLO VIOLA · DARK SECTION · SUL PONT · OLD RECORD |
| **REED** | OBOE · BREATHY · BAMBOO · BRIGHT REED |
| **PRISM** | ADDITIVE PAD · DIGI ORGAN · HARP TONE · HALO |
| **BYTE** | PULSE SOLO · STEP BASS · XOR NOISE · CHORD BLIPS |
| **SPIRAL** | SLOW RISE · DARK DESCENT · FAST CLIMB · WIDE SPIN |
| **CHAOS** | EDGE · UNSTABLE PAD · ROUGH BASS · STATIC |
| **TALK** | OLD VOCODER · CHOIR VOX · HIGH VOICE · RADIO VOICE |
| **BOWL** | FINGER CYMBAL · WARM RING · TAM TAM · SOFT STRIKE |
| **TABLE** | GLASS PAD · ORGAN SCAN · FOLD LEAD · DIGITAL MOTION |
| **SYNC** | CLASSIC SYNC · SYNC KEYS · SYNC PAD · GROWL BASS |
| **KINK** | DIGI PIANO · SQUARE LEAD · PULSE PAD · TWIN PLUCK |
| **RING** | METAL KEYS · SPACE BEEP · GAMELAN · FIFTH BASS |
| **FUZZ** | OLD AMP · SUSTAIN SOLO · TWANG · DOOM BASS |
| **BELLOWS** | MELODEON · BLUES HARP · HARMONIUM · STREET |

### Synths & presets menu: Shift + SYNTH

Hold **Shift** and press **SYNTH** (Shift + Z) to open a menu of every synth with its presets. The SYNTH key lights red while it is open.

- **Blue knob:** scroll through the 16 synth slots, bank A and bank B. The synth loads as soon as it is highlighted.
- **Green knob:** scroll through that synth's presets. Each one loads as you turn, so play the keys while you browse. **INIT** brings back the synth's default sound.
- Each synth has INIT plus 8 presets, for example E.PIANO, BELL, SLAP BASS, METAL, TINE PIANO, WOOD BASS, CRYSTAL and DIGI BRASS on FM.
- A preset sets the synth's four knobs, its envelope and its effect. You can tweak any of them afterwards; your changes are saved as usual.
- **Yellow knob: ENGINE.** Picks the engine that plays in the slot you are on, from the whole engine library (see below). The slot starts from that engine's own sound, and the list on the green knob shows that engine's presets. The left of the screen shows ENGINE 30/38, for example. While you turn it, the list swaps from your 16 slots to the numbered list of all 39 engines, so you can see where you are in the library; it switches back a couple of seconds after you stop.
- **Red knob: RANDOM.** Each step you turn it makes a new random sound for the slot, kept within musical limits (a gentle envelope, a light effect, now and then a little LFO). The card names it RANDOM #3, for example. Save one you like with Shift + T1.
- Your own presets appear at the end of each synth's list, marked with a dot. A preset you save belongs to the engine it was made with, so it is there in any slot that plays that engine.
- **T4** opens the [engine creator](#the-engine-creator-tape-mode-shift--6-or-t4-in-the-menu) on the slot you are on. Press **Shift + SYNTH** again, or T3, to close the menu.

#### Sounds by type: T2 in the menu

**T1** is the list by slot above; **T2** lists every sound by what it is, across all 39 engines, so you can look for "a bass" rather than a slot or an engine.

| Knob | Job |
|---|---|
| **Blue: TYPE** | **BASS · KEYS · PAD · LEAD · PLUCK · PERC · FX**, or **FAVOURITES** |
| **Green: SOUND** | Scrolls through every sound of that type, with its engine on the right. Each one loads as you turn, and plays a short preview that fits the type (a bass line, a chord, a riff), so you can hear it without playing |
| **Yellow: FAVOURITE** | Stars the sound (turn right, or push); turn left to take the star off. Starred sounds have a ★ and are listed under FAVOURITES. Favourites are kept for every project, like your saved presets |
| **Red: SLOT** | The slot the sound loads into |

Your own presets are listed under their engine's type.

### Saving your own presets: Shift + T1

In synth mode, hold **Shift** and press **T1** (Shift + B) to open **SAVE PRESET** for the synth you are on. It works from the synths & presets menu too. T1 lights red while it is open. The preset is saved on that synth, in its bank, with its four knobs, envelope, effect and LFO.

| Knob | Job |
|---|---|
| **Blue: LETTER** | Picks the letter at the cursor: A–Z, 0–9, - or a space |
| **Green: CURSOR** | Moves along the name (10 characters) |
| **Yellow: SAVE** | Push it, or turn it all the way right (from NO to YES), to save. A preset with the same name is overwritten |
| **Red: DELETE** | When the name matches one of your presets, push it twice (the first push shows PUSH AGAIN), or turn it all the way right, to delete that preset |

On a computer you can also type the name on the keyboard (Backspace and ← → work too). **Enter** saves and closes, **Esc** closes without saving. While the screen is open the letter keys type instead of playing. If the current sound is one of your presets, its name is already filled in, so you can overwrite or delete it straight away. Each synth holds up to 16 of your presets.

### Key & chords: Shift + TEMPO

**No wrong notes, in one press:** in synth mode, **Shift + T4** steps through **SCALE LOCK** (every key snaps to the project's key and scale) → **CHORDS** (each key also plays the chord that fits it in the key) → **FREE PLAY** (both off). It remembers the scale and chord type you used last. KEY & CHORDS below sets everything in detail.

Hold **Shift** and press **TEMPO** (Shift + `) to open **KEY & CHORDS**. The TEMPO key lights red. Pick a key and a scale and every note you play stays in it; turn on a chord type and every key plays a whole chord that fits. It works on all the synths, from the computer keyboard, the on-screen keys and MIDI, and in the sequencers. Drum mode is not affected.

| Knob | Job | Shift + knob | Job |
|---|---|---|---|
| **Blue: KEY** | The key, C to B | **VOICING** | CLOSE · INVERSION 1 · INVERSION 2 · OPEN (the middle note goes up an octave) · DROP (the root goes down an octave) |
| **Green: SCALE** | OFF · MAJOR · MINOR · DORIAN · MIXOLYDIAN · LYDIAN · PHRYGIAN · HARMONIC MINOR · MAJOR PENTA · MINOR PENTA · BLUES · WHOLE TONE | **STRUM** | Plays the chord's notes one after another, up to 120 ms apart, like a strummed guitar |
| **Yellow: KEYS** | **SNAP**: the keyboard stays a normal piano and a note outside the scale moves to the nearest scale note. **WHITE KEYS**: the white keys walk up the scale from the root, so you can play any scale on the white keys alone (the black keys repeat the white key on their left) | **ADD BASS** | Adds the chord's root an octave below |
| **Red: CHORD** | OFF · TRIAD · SEVENTH · NINTH (stacked from the scale, so each key gets the right chord for the key: in A minor, A plays Am, C plays C, B plays Bdim) · SUS2 · SUS4 · POWER · OCTAVES (fixed shapes on any note) | **KEY GUIDE** | Dots on the on-screen keys: grey on the scale notes, red on the root |

With SCALE set to OFF, the chord types still follow the key's major scale, and the keys play every note.

**The screen:** the key is shown large in blue, with the scale, the key mode and the chord type under it. On the right are the chord you played last, in big red letters, and its notes, and a two-octave keyboard where the notes that sound light up in blue and the scale notes have a dot (red on the root). Along the bottom is the chord on every step of the scale (I to VII), so you can see the chords that belong to the key; the one you just played is boxed.

**With the sequencers:** with ARP, holding one key arpeggiates its chord. In ENDLESS, Shift + a key adds the whole chord as one step. CHAIN and ENDLESS take the scale note when you transpose them, and PATTERN toggles the whole chord on a step.

**Pages:** T1–T4 pick the page of KEY & CHORDS: T1 KEY (above), T2 PROGRESSION, T3 FOLLOW BASS, T4 MELODY. Shift + TEMPO closes it.

#### T2: PROGRESSION

Makes a chord progression in your key and puts it into the **ENDLESS** sequencer, ready to play.

| Knob | Job |
|---|---|
| **Blue: STYLE** | POP (I–V–vi–IV) · DREAMY (I–iii–vi–IV) · SAD (vi–IV–I–V) · EPIC (i–VI–III–VII) · FIFTIES (I–vi–IV–V) · JAZZY (ii–V–I–vi) · CIRCLE (eight chords around the circle of fifths) · DICE (a new progression each time, from chords that lead well into each other) |
| **Green: CHORDS** | 4 or 8 |
| **Yellow: MAKE** | Push it, or turn it all the way to YES, to write the progression |
| **Red: EACH** | How long each chord lasts: 2 beats, 1 bar or 2 bars |

The chords are built from the scale of your key, with the CHORD type (TRIAD, SEVENTH or NINTH; triads otherwise) and the VOICING. The style names describe the steps in a major key; in a minor key the same steps give the minor version, so POP in A minor is Am – Em – F – Dm. The screen shows the chords as boxes with their names and steps, and lights the one that plays. Tap the **low C** to play the progression: HOLD is turned on, so it keeps going until you press STOP. Another key transposes it. Making a progression replaces what was in ENDLESS.

#### T3: FOLLOW BASS

Another synth slot plays a bass line under whatever you play: your chords on the keys, or the ENDLESS, PATTERN and ARP sequencers. It follows the lowest note that sounds, in time with the tempo.

| Knob | Job |
|---|---|
| **Blue: SLOT** | OFF, or the synth slot that plays the bass (A1–B8), with its own sound and envelope |
| **Green: STYLE** | **ROOT** (one long note per chord) · **PULSE** (every 8th) · **OFFBEAT** (between the beats) · **OCTAVES** (low and high) · **WALK** (root, fifth, octave, fifth on the beats) |
| **Yellow: OCTAVE** | −2, −1 or 0 octaves from the keyboard's low C |
| **Red: LEVEL** | How loud the bass plays |

The bass plays through the current sound's effect, and it records onto the tape together with what you play. Make a progression on T2, pick a bass slot on T3, tap the low C, and you have chords and a bass line from one key.

#### T4: MELODY

Writes a phrase in your key into the **PATTERN** sequencer and starts it. Push MAKE again for a new one; **Undo** brings back the pattern you had before.

| Knob | Job |
|---|---|
| **Blue: STYLE** | **HOOK** (a short motif that comes back, then a new ending) · **LEAD** (a flowing line, mostly steps) · **BASS** (roots and fifths, an octave lower) · **ARP** (broken chords) · **RIFF** (a short syncopated cell, repeated) |
| **Green: LENGTH** | 1, 2 or 4 bars (it sets the PATTERN rate to 1/16, 1/8 or 1/4, so the 16 steps fill that length) |
| **Yellow: MAKE** | Push it, or turn it all the way to YES, to write a melody |
| **Red: DENSITY** | SPARSE, MEDIUM or BUSY: how many of the 16 steps play. Strong beats are picked first |

With **Shift**: **RANGE** (1 or 2 octaves) · **OCTAVE** (LOW, MIDDLE or HIGH) · **ACCENT·SLIDE** (ON adds accents and slides, for an acid line) · **RUN** (the PATTERN sequencer's OFF, TAPE or ON).

Every note is in the key and scale (major when SCALE is OFF). The strong beats land on notes of the chord: the tonic chord, or the chords of a progression made on T2 (the melody follows them as if both start on bar 1), and the phrase ends on a chord note. The screen shows the phrase as a piano roll, the chord names on top, accents in white, slides in green and the step that plays in red. Writing a melody replaces what was in PATTERN; edit it there like any other pattern (SEQ, then T2).

### The engine library: 39 engines for 16 slots

Any engine can play in any slot. The 16 slots start with the engines in the tables above, and twenty-three more engines are in the library, the last one being CUSTOM, the engine you build yourself (see [The engine creator](#the-engine-creator-tape-mode-shift--6-or-t4-in-the-menu)). To put one in a slot, open the synths & presets menu (Shift + SYNTH) and turn the **yellow knob**: the list shows all 39 engines while you turn it.

| Engine | Sound | Knobs | Presets |
|---|---|---|---|
| **PLUCK** | Plucked string with a wooden body: guitar, harp, koto, muted plucks. The high notes ring shorter, like a real string | BRIGHT · DECAY · BODY · PICK (where the string is plucked) | NYLON · HARP · KOTO · MUTED |
| **TINE** | Electric piano: a warm body that barks when you dig in, a metallic tine on the attack, a natural decay and a tremolo that swings left and right | BARK · TINE · TREMOLO · TONE | CLASSIC · BARK · DREAMY · DUSTY |
| **BOOM** | Deep sub bass for hip-hop and trap: it drops into each note from above, glides from the last note while one is still held, and is driven so it is heard on small speakers. It plays one note at a time | PUNCH · DRIVE · GLIDE · TONE | CLASSIC · DISTORTED · LONG GLIDE · DEEP SUB |
| **MALLET** | Struck bars: marimba, vibraphone, glass and kalimba. MATERIAL moves from wood through metal to glass, HARDNESS is the mallet, TREMOLO is the vibraphone's motor | MATERIAL · HARDNESS · DECAY · TREMOLO | MARIMBA · VIBES · GLASS · KALIMBA |
| **GRAIN** | Granular: many tiny pieces of a sound played over each other, from clouds to frozen drones to stutters. It uses the sample loaded in the slot (load one while GRAIN is in the slot), or a built-in texture | POSITION · SIZE · DENSITY · SPRAY | CLOUD · FREEZE · SHIMMER · STUTTER |
| **VOWEL** | A small choir through formant filters that move from A to E, I, O and U: choir pads, talking leads, whispers | VOWEL · SIZE · BREATH · VIBRATO | CHOIR AAH · OOH PAD · ROBOT · WHISPER |
| **CHIP** | 8-bit: a pulse (12.5, 25 or 50 %), a stepped triangle or noise, with a fast built-in arpeggio (octave, major or minor) on one key and a pitch sweep on each note | WAVE · ARP · SPEED · SWEEP | SQUARE LEAD · ARP MAJOR · TRI BASS · ZAP |
| **FELT** | Soft piano, synthesized (no samples): stretched partials that fade at their own rates, a felt hammer, two strings beating, and an optional tape wobble for lo-fi keys | TONE · DECAY · FELT · WOBBLE | SOFT · UPRIGHT · LO-FI KEYS · MUSIC BOX |
| **BOW** | A single bowed string, played by a physical model of a bow that grips and slips on the string: a scratchy start, a note that grows while you hold it, and a short ring when the bow lifts. Bowing near the bridge sounds glassy, a light bow sounds airy | PRESSURE · POSITION (over the fingerboard → by the bridge) · BODY (bare string → wooden body) · VIBRATO | CELLO · FIDDLE · GLASS BOW · AIRY |
| **REED** | Blown pipes, also physical models: a flute (an air jet across an open pipe) and a clarinet (a reed on a closed pipe, hollow and woody), with breath noise and a chiff at the start of each note. PIPE blends from one to the other. Turning BREATH all the way up (OVER) overblows the note: an octave up while PIPE leans to the flute, a twelfth while it leans to the clarinet | BREATH · PIPE (FLUTE → CLARINET) · NOISE · VIBRATO | FLUTE · CLARINET · PAN PIPE · WOODY |
| **PRISM** | Additive: 32 sine partials. TILT goes from a pure tone to bright; STRETCH (PURE in the middle) bends the partials off the harmonic series into bells, glass and metal; ODD/EVEN keeps only the odd partials (hollow) or only the even ones (bright, octave-like); SHIMMER makes each partial fade in and out on its own and spreads them left and right. The high partials mellow over a few seconds, like a bell | TILT · STRETCH · ODD/EVEN · SHIMMER | BELLS · GLASS · HOLLOW · SPECTRAL |
| **BYTE** | Tiny formulas that play glitchy, rhythmic 8-bit loops on each key: tuned to the note, stepping in time with the tempo, starting again with each note. FORMULA picks one of eight (ARP · PULSE · GATE · STEPS · CHORD · FRACTAL · XOR · DUST), BITS crushes it from 8 bits down to 1, SHIFT (0–7) changes the pattern, RATE sets the step from 1/4 to 1/32 | FORMULA · BITS · SHIFT · RATE | ARP · GLITCH BASS · FRACTAL · DUST |
| **SPIRAL** | An endless glissando: eight octave layers of the note glide together, each fading in at the bottom and out at the top, so the sound keeps rising (or falling) and never gets higher. Great for builds and tension. With DIRECTION in the middle (STILL) it holds a soft, octave-less tone on the note | RATE (time per octave, 16 s → 0.5 s) · DIRECTION (DOWN · STILL · UP) · WIDTH (how many octaves sound) · TONE | RISING · FALLING · STILL · TENSION |
| **CHAOS** | A chaotic oscillator, timed to loop once per period of the note. Turning CHAOS up, the clean loop splits in two (an octave below joins in), then four, then never repeats: a rattle, then noise. SHAPE mixes in its spiky side, SPREAD sends part of it to the right | CHAOS · SHAPE · TONE · SPREAD | CLEAN · SUBHARMONIC · RATTLE · NOISE STORM |
| **TALK** | A vocoder: a voice shapes the synth. SOURCE picks the mic (your voice) or a tape track (vocode the drums with a chord, for example); TALK follows that sound in 16 bands and plays them on a buzzing carrier at the note you hold. NOISE adds hiss for S and T sounds, FORMANT makes the voice smaller or bigger, SMOOTH sets how quickly it follows. With the mic, use headphones so it does not hear itself | SOURCE (MIC · TRACK 1–4) · NOISE · FORMANT · SMOOTH | ROBOT · WHISPER · DEEP · DRUM TALK |
| **BOWL** | Singing bowls and gongs: six modes of a metal ring, each a pair of close tones that beat slowly. STRIKE hits it with a soft or hard mallet at each note; RUB circles the rim with a stick while you hold the key, so the bowl swells and sings; GONG turns it into a gong, denser and with a pitch that rises as the hit dies away | STRIKE · RUB · BEAT · GONG | SINGING BOWL · TEMPLE BELL · GONG · DEEP RUB |
| **TABLE** | Wavetables: eight sets of eight waves, and the sound moves smoothly from one wave to the next. SET picks ANALOG (sine, triangle, saw, square, then thinner pulses), SWEEP (a saw through a filter that opens), VOCAL (a voice singing from U to I), ORGAN (drawbar mixes), GLASS (a narrow band of harmonics that climbs), FM, FOLD (a sine folded back on itself) or DIGITAL (patterns like a sound chip's). POSITION is the wave in the set. MOTION in the middle (STILL) stays on it; to the left (ENV) each note starts on the last wave and glides back to POSITION in the time shown; to the right (LFO) it sways around POSITION at the rate shown. WARP squeezes the first half of each wave, for a brighter, more nasal sound | SET · POSITION · MOTION · WARP | MORPH PAD · VOX SWEEP · DIGI PLUCK · SWEEP BASS |
| **SYNC** | Hard sync: a second oscillator starts again at every cycle of the note, so its own pitch (SYNC, ×1 to ×8 the note) sounds as a bright peak that tears through the tone. SWEEP starts that pitch higher on each note (up to three octaves) and lets it fall, for the classic tearing lead. DETUNE adds a second pair a few cents apart, spread left and right. TONE is a low-pass that opens the top | SYNC · SWEEP · DETUNE · TONE | TEAR LEAD · SYNC BRASS · SCREAM · SYNC BASS |
| **KINK** | Phase distortion, the trick behind some 80s digital keyboards: a soft cosine wave whose phase is bent into a SAW, SQUARE, PULSE or TWIN (two peaks) shape. DEPTH is how far it bends, which sounds like a filter opening; DECAY lets the bend relax after each note, so the sound mellows like a filter closing (HOLD keeps it). RESO adds a resonant peak that sweeps down as the bend relaxes | SHAPE · DEPTH · DECAY · RESO | DIGI KEYS · RESO BASS · TWIN PAD · RESO PLUCK |
| **RING** | A ring modulator: a triangle at the note multiplied by a sine at RATIO × the note. Whole and half ratios make a tone with new harmonics; the others (×1.41, ×2.76, ×3.14…) ring like bells and metal. MIX goes from the plain triangle to only the ring. FINE adds up to 60 Hz that do not follow the note: slow beating near the middle, a robot voice further out (at RATIO FIXED, FINE alone sets the sine). DECAY is how long the ring lasts before only the triangle is left (HOLD keeps it) | RATIO (FIXED, ×0.5 to ×7) · MIX · FINE · DECAY | BELL · ROBOT · CLANG · SUB RING |
| **FUZZ** | An electric guitar: a plucked string read by a pickup, through a fuzz into an amp and speaker. PICKUP slides from the NECK (round, warm) to the BRIDGE (thin, biting); FUZZ goes from clean to a thick, squared-off fuzz; TONE opens the speaker's top. FEEDBACK lets the amp drive the string, as when you stand close to a loud amp: a little makes the note ring longer, a third of the way holds it for as long as you hold the key, and above about half the note blooms into its octave after a second | PICKUP · FUZZ · FEEDBACK · TONE | CLEAN · CRUNCH · FEEDBACK · FUZZ BASS |
| **BELLOWS** | Free reeds: accordion and harmonica. REGISTER picks the reeds that sound: HARMONICA (one breathy reed), CLARINET (one reed), BANDONEON (low and middle), OBOE (middle and high), ORGAN (low and high) or MASTER (all three). MUSETTE adds two reeds tuned a few beats a second sharp and flat (DRY up to 7 Hz), for the shimmering accordion sound; the beat is the same on every key. BELLOWS is how the air comes in: turned up, the note starts slower and swells, getting brighter and breathier as the pressure builds. SHAKE pulses the bellows, a tremolo | REGISTER · MUSETTE · BELLOWS · SHAKE | MUSETTE · HARMONICA · BANDONEON · REED ORGAN |

BOW and REED behave like the real instruments: at extreme settings (a very light bow right by the bridge, for example) a note can jump to its octave, as a real string or flute would. Move PRESSURE or BREATH a little to bring it back.

Changing a slot's engine replaces that slot's sound, so save it as a preset first (Shift + T1) if you want to keep it. Each project remembers which engine is in each slot.

### The engine creator: tape mode Shift + 6, or T4 in the menu

Build your own engine and play it like any other. In tape mode hold **Shift** and press **6** (key 6 lights red), or press **T4** in the synths & presets menu. The creator works on the synth slot you are on, and the keys play it while you build.

If the slot plays another engine, the screen says so: **push any knob** to put a new engine of your own on the slot (Shift + STOP undoes it). The slot then plays **CUSTOM**, the last engine in the library.

The screen shows the path the sound takes: the two oscillators A and B on the left (with SUB, NOISE and STACK under them), the SHAPE curve, the FILTER's response, and the output. Under it are the four settings on the slot's own knobs. **T1–T3** pick a page and light up its part of the path; hold **Shift** for four more settings on each page.

| Page | Knobs | Shift + knobs |
|---|---|---|
| **T1: SOURCE** | WAVE A · WAVE B (SINE, TRI, SAW, SQUARE, PULSE or NOISE) · TUNE B (−12 to +12 semitones) · MIX (A to B) | DETUNE (up to 50 cents between A and B) · SUB (a sine an octave down) · NOISE · STACK (×1, ×2 or ×3 copies of each oscillator, spread by DETUNE) |
| **T2: SHAPE** | FM (B moves A's pitch: bells, metal, growl) · RING (A times B) · DRIVE · FOLD (a wavefolder) | PITCH ENV (−24 to +24 semitones at the start of each note) · PITCH TIME · VIBRATO (it waits a moment, then grows) · OCTAVE (−2 to +2) |
| **T3: FILTER** | FILTER (LOW 12, LOW 24, HIGH or BAND) · CUTOFF · RESO · FILTER ENV (how far the filter opens, or closes, at each note) | ENV DECAY · KEY TRACK (higher notes, brighter) · AGE (how much the oscillators and the filter drift, like old analog) · LEVEL |
| **T4: KNOBS** | KNOB 1–4: which setting each of the slot's four knobs turns | START FROM (INIT, the factory designs and your own) · LOAD IT (push twice) · RANDOM (push twice: a new design inside musical limits) · SAVE (names it as a preset) |

A setting that sits on one of the slot's knobs shows **●** after its name. Turning it in the creator or on the synth's ENGINE page (T1) is the same thing, so the macro and the LFOs (aimed at that knob) move it too. Pushing a knob puts it back to the design's value.

The amplitude envelope, the effect, the LFOs and the play modes are the slot's usual ones (T2–T4 in synth mode). Your engine also follows DRIFT and velocity like the others.

**Saving and the presets.** CUSTOM has nine factory designs as presets: SQUARE BASS · FM BELL · RING METAL · FOLD LEAD · ZAP PERC · BIG STACK · HOLLOW PAD · ACID · WIND. SAVE on the T4 page (Shift), or Shift + T1 in synth mode, names your design and saves it as a preset of CUSTOM, with the envelope and effect. It then appears in the synths & presets menu and in SOUNDS BY TYPE, can go on any other slot, and is saved with the project.

**Shift + 6** again, or any mode key, closes the creator.

### Play modes, glide, drift and velocity: Shift + T2

On the ENVELOPE page (T2) of a synth, hold **Shift** and turn the knobs. The settings belong to the slot, so each sound keeps its own.

| Knob | Job |
|---|---|
| **Blue: PLAY** | **POLY** plays chords (the usual). **MONO** plays one note at a time, the last key you press. **LEGATO** keeps one voice sounding and glides from note to note while you hold keys, and back when you let go of the top one, like a classic mono lead. **UNISON** plays three voices per note, detuned and spread left and right, for a huge sound |
| **Green: GLIDE** | How long the pitch takes to slide between notes in MONO and LEGATO, from OFF to 800 ms |
| **Yellow: DRIFT** | A slow random pitch wander for each voice, so chords breathe like an old analog synth. On the vintage engines it also turns up the analog layer (drift and part tolerance), to 4× at the top (see [The vintage engines](#the-vintage-engines)) |
| **Red: VELOCITY** | How much your touch (MIDI or the sequencers' velocity) changes the level. At 0 every note is equally loud |

While Shift is held, the knob row shows these four settings. CHIP's arpeggio keeps its own pitch steps, so with CHIP, LEGATO plays like MONO.

Bank B is reached from synth mode only: press **SYNTH** (Z) first, then Shift + 1–8. In drum mode Shift + 4 opens the pad sample editor instead, and in the other modes Shift + 1–8 does nothing.

## 4. Drum mode

Press **DRUM** (X), then pick a kit with **1–8**: BOX · DEEP · TINY · DIRT · TAPE · CLICK · AIR · ROOM.

Every musical key plays a different drum sound, and the screen flashes the pad you hit.

| Page | Knobs |
|---|---|
| **T1** | TUNE · DECAY · TONE · DRIVE. Hold Shift for **MODEL** and **CHOKE** (see below). Press T1 again for the **SAMPLER** of the selected pad |
| **T2 MIX** | KICK · SNARE · HATS · PERC levels |
| **T3 FX** | The kit's effect. Press T3 again to turn it off or on; Shift + T3 opens the DRUM FX MENU to pick one of the nine effects (see [Effects](#effects)). |
| **T4 LFO** | Same as for synths: LFO 1, and LFO 2 with Shift |

### Kit models and choke

On the T1 page, hold **Shift** and turn the knobs:

- **Blue: MODEL** changes how the kit's twelve sounds are made, so each of the 8 kits can sound six ways. The kit's TUNE, DECAY, TONE, DRIVE and MIX still apply.
  - **CLASSIC:** the kit's own sounds.
  - **ANALOG:** a classic analog drum machine: a long boomy kick, a two-tone snare, a clap made of quick bursts, hats and cymbals from six metallic oscillators, and a cowbell.
  - **PUNCH:** tight and bright: a short kick with a click, a noisy snare, brighter hats and a ride on the BELL pad.
  - **DUSTY:** the analog sounds through an early sampler (12 bits at a low sample rate) and a dull filter, with a little hiss, for lo-fi beats.
  - **RHYTHM BOX:** a 70s preset rhythm unit: soft ringing tones for the kick, congas (the toms), claves (RIM) and cowbell, short noise for the snare, hats and maracas, all a little rounded, as if through an old amp.
  - **EARLY DIGITAL:** an early sampling drum machine: tight, bright sounds stored as companded 8-bit samples, so they have that grainy edge. Its hits stay identical, like the original samples.
- **Green: CHOKE** (on by default): the closed hat cuts off a ringing open hat, like on a real kit.

When it isn't CLASSIC, the model is written at the top right of the drum screen, and the card that names the kit shows it on its top line, for example **DRUM 1 · ANALOG** over **BOX**.

#### Vintage drums

The drums are modelled on the old drum machines:
- **Struck circuits:** the kick, toms, snare and rim ring from a struck resonant filter, as in the analog machines, not a plain sine sweep. The cowbell drops fast, then rings.
- **No two hits alike:** every hit is a little different in pitch, decay and level.
- **Accent:** louder hits drive a soft curve harder, so they thicken as well as get louder.
- **Drum bus:** all the drums saturate softly together, with a slightly rounder top.

These apply to every model except EARLY DIGITAL, whose samples never change. CLASSIC gets the full treatment. PUNCH stays tight and modern with the variation, accent and bus.

SYSTEM → SOUND → **DRUM CHARACTER** switches between **VINTAGE** (the default) and **CLEAN**: the plain drum sounds as they were before. The new RHYTHM BOX and EARLY DIGITAL models are in both. Kits saved before there were six models keep their model.

### Note repeat: hold Shift + pads

Hold **Shift** and hold one or more pads: each one plays again and again on the beat, at 1/16 to start with, for hat runs, snare rolls and build-ups. Let go of the pad, or of Shift, and it stops. The first hit is the press itself; the repeats then fall on the beat grid, so they stay in time with the tape, the drum machine and the sequencers (the tape's bars while it rolls). Hold several pads for a run on each, and they record onto the tape like anything else you play.

**Shift + T4** in drum mode opens the **NOTE REPEAT** screen (T4 lights while it is open). It shows the rate, one bar of repeats with each hit as tall as it plays, and the pads you hold. Keys play the pads there too.

| Knob | What it does |
|---|---|
| **Blue: RATE** | 1/4 · 1/4T · 1/8 · 1/8T · **1/16** · 1/16T · 1/32 · 1/32T (T is triplets: three in the time of two) |
| **Green: SWING** | 50% (straight) to 75%: every second repeat comes later, for a shuffle |
| **Yellow: RAMP** | **EVEN** in the middle. Turn right for **UP**: the repeats start soft and grow louder over a bar, for a build. Turn left for **DOWN**: they die away over a bar |
| **Red: MODE** | **OFF** · **HOLD SHIFT** (the default: pads repeat only while you hold Shift) · **ON** (every pad you hold repeats, no Shift needed) |

Note repeat also works in the drum machine on the VOICE and FILTER pages, with its pads. The settings are saved with the project.

### Pad samples

Each kit can have your own sample on any pad, so you could put kick.wav on KICK and keep the built-in sounds everywhere else.

1. In drum mode, pick a kit and hit the pad you want to replace. The screen rings the selected pad.
2. Click **load sample** (or drag an audio file onto the page), or **record sample** to record one from the microphone.
3. The sample now plays on that pad only, in that kit. A small square on the pad and the file name at the top of the screen show it.

The kit's TUNE changes its pitch and TONE how bright it is. How long it plays is set in the pad sample editor (Shift + 4), with START, END and the play mode. On the upper row of keys it plays higher, like the built-in sounds. **clear sample** puts the built-in sound back on the selected pad. Pad samples are saved, and **reset all** erases them.

#### Editing a pad sample: Shift + 4

Key 4 has a red tape icon. In drum mode, hold **Shift** and press **4** (or press T1 again on the T1 page) to open the **SAMPLER** for the selected pad. Its T1 EDIT page is the sample editor below; T2–T4 slice, record and take samples from the tape (see section 5). On EDIT it works as you would edit a sample in synth mode. Key 4 lights red while it is open, and the screen shows the sample's waveform with the part that plays in white. While the pad plays, a red line runs through the waveform, one for each hit that is still sounding. The play mode is shown in the top corner, fades are drawn as red ramps, and a green line under the waveform marks a loop.

| Knob | What it does | Shift + knob | What it does |
|---|---|---|---|
| **Blue: START** | Where the sample starts playing | **PLAY** | **ONE SHOT** plays the whole part from one hit · **GATE** plays only while the key is held · **LOOP** loops the part while the key is held |
| **Green: END** | Where it stops | **FADE IN** | Fades the start in, up to 2 s |
| **Yellow: TUNE** | Pitch, ±12 semitones | **FADE OUT** | Fades the end out, up to 2 s (ONE SHOT and GATE) |
| **Red: REVERSE** | Plays the sample backwards | **LEVEL** | The pad's volume |

The kit's TUNE, TONE and level still shape a sampled pad. Its length now comes from START, END and the play mode, so the kit's DECAY knob no longer cuts samples short. When a sequencer plays a GATE or LOOP pad, the pad stops at the end of each step.

Hit another pad to edit that pad's sample; pads without a sample show a reminder to load one. Loading a sample while the editor is open puts it on the selected pad. Press **Shift + 4** again, or T1 on the EDIT page, to close the sampler. The settings are saved with the pad, and loading a new sample on a pad resets them.

### Drum machine

Press **Shift + DRUM** (Shift + X) to open the drum machine. The DRUM light turns red. It has 12 pads (KICK to SHAKE), each built from **two synth voices and a filter**, plus a **16-step pattern**. Keys play the pads and select the one you edit. The left of the screen always shows the pad grid, the pad's name and a live waveform.

| Page | Knobs | Screen |
|---|---|---|
| **T1 VOICE 1** | TUNE · WAVE (sine, triangle, square, noise) · DECAY · BEND (pitch drop) | Both voices side by side, with a tune dial, wave shape and decay and pitch curves |
| **T2 VOICE 2** | Same, for the second voice | Same, with voice 2 highlighted |
| **T3 FILTER** | MODE (off, low, high, band, notch, peak, ring, crush) · CUTOFF · RESO · MIX (voice 1 ↔ voice 2) | Mode dial and the filter's response curve |
| **T4 STEPS** | PAD · LENGTH (1–16 steps, for this pattern) · PAD LEN (the selected pad's own length) · RUN: **OFF**, **TAPE** (the drums play only while the tape rolls forwards: PLAY or REC start them, on the right step for where the tape is, and STOP stops them; after a count-in the first hit lands on the first beat of the take; the screen says ON PLAY while they wait) or **ON** (they play all the time) | A 16-step grid for all 12 pads, with the playhead, and the 8 patterns on the left |

- On **STEPS**, the first 16 keys switch steps on and off for the selected pad. Hold Shift and press a key to pick a different pad.
- **Edit a step:** hold its key and turn the knobs. The knobs become **VELOCITY** (how loud), **CHANCE** (how often it plays, from never to always), **ROLL** (1 to 4 quick hits in the step, for hat rolls) and **NUDGE** (a little early or late). Letting go of a step you turned on and didn't change keeps it; tapping a step that was on turns it off.
- On the grid, a quiet step is dimmer, a step with less than 100% chance is drawn hollow and filled as far as its chance, a roll shows as thin lines inside the step, and a nudged step sits a little left or right.
- **Patterns:** hold **Shift** on STEPS and the knobs become **PATTERN** (1–8, the one you edit), **CHAIN**, **HITS** and **ROTATE**. Each pattern has its own steps and length. The boxes on the left show the 8 patterns: the one playing is red, the one you edit is outlined, and the ones with steps are grey. Choosing another pattern while it runs switches at the end of the current one.
- **CHAIN:** OFF, or 2 to 8 to play patterns 1 to that number in turn (a green line under them), for an intro, a verse and a fill.
- **HITS** spreads that many hits as evenly as possible over the pattern for the selected pad, a quick way to build rhythms (3 hits over 8 steps gives a classic syncopated rhythm). **ROTATE** moves the pad's steps one step later or earlier.
- The closed hat (HAT) cuts off a ringing open hat (OPEN).
- With DRUM CHARACTER on VINTAGE (SYSTEM → SOUND), each hit is a little different in pitch, decay and filter, and loud hits drive the filter harder, like an analog drum synth.
- The pattern follows the tempo and swing. It keeps playing after you close the drum machine, and it records onto the tape like anything else.
- **Patterns on the keys:** with the drum machine open, **1–8** pick the pattern to edit, and **Shift + 1–8** copies the pattern you are on to that number (handy for a variation or a fill).
- **Step locks:** hold a step, then press **T1**, **T2** or **T3**. The knobs become that page's knobs (VOICE 1, VOICE 2 or FILTER) for this step only. Turn one to lock its value on the step, for example a higher TUNE on one snare hit or another filter on one hat. Locked values show a dot, and the voice and filter pictures show the step's sound. Push a knob (double-click) to clear its lock. A step with locks has a red dot on the grid. Press **T4** while holding to go back to VELOCITY · CHANCE · ROLL · NUDGE.
- **Conditions:** while holding a step, hold **Shift** too and turn the blue knob. **COND** makes the step play only on some passes of the pattern: **1 OF 2** (the first of every two passes), **2 OF 2**, **1 OF 3** … **4 OF 4**, **FILL** (only during a fill), **NO FILL** (never during a fill) or **FIRST** (only the first pass after you start). Steps with a condition have a small mark in the corner, red for FILL ones.
- **Pad lengths:** **PAD LEN** (yellow knob on STEPS) gives the selected pad its own length, from 1 to 16 steps; push the knob to set it back to **ALL** (the pattern's length). A pad with its own length loops over just those steps while the others carry on, so a 12-step hat over a 16-step kick drifts against it and the groove keeps shifting, a bar at a time. The drift carries on from pass to pass and starts again when the pattern changes. On the grid, steps past a pad's length are dimmed, a thin line marks where it ends, and each pad shows its own playhead. **HITS** and **ROTATE** work within the pad's own length.
- **DICE & FILL:** press **T4** again on STEPS for the **DICE & FILL** page (T4 lights red):
  - **Blue: DICE** rolls a new pattern: kick on the one, snare on the backbeat, hats on the 8ths (16ths when it is busy), an open hat now and then, and tom fills marked FILL at the end. Turn it back to return to earlier rolls, and forward again to replay them; past the last one it rolls a new one. Push it to roll at once.
  - **Green: WHAT:** ALL PADS, or THIS PAD to roll only the selected pad.
  - **Yellow: DENSITY:** how busy the rolls are.
  - **Red: FILL:** OFF, or EVERY 2, 4 or 8 passes: the last pass of each group is a fill.
  - Hold **Shift** on this page for the drum machine's **LEVEL** (blue knob).
- **Fills by hand:** hold **→** while the drum machine is open. FILL steps play, NO FILL steps rest, and FILL lights up in red on the screen. Fills also work for the PATTERN sequencer's FILL steps.
- Press **Shift + DRUM** again to close it. Your pads and all 8 patterns, with their locks and conditions, are saved with the project.

## 5. Sampler

Any synth slot can hold a sample instead of its engine.

- **load sample:** pick an audio file. You can also drag an audio file onto the page.
- **browse samples:** pick a folder; its audio files (WAV, MP3, AIFF, FLAC, OGG, M4A) are listed on the screen. Turn the blue knob to scroll, and each one plays a short preview (up to 4 s) as you land on it; **HEAR** (green) plays it again; **LOAD** (yellow) puts it in the synth slot, or on the selected pad in drum mode. On the KESSA-ONE device, the USB stick's sample list works the same way (SYSTEM → STORAGE → LOAD SAMPLE FROM USB).
- **record sample:** record from the microphone, or from the line input when INPUT is set to LINE IN in advanced REC (Shift + REC, then Shift + red knob).
- **clear sample:** removes the sample and brings the slot's engine back.

The sample plays across the keys at different pitches. While it plays, a red line runs through the waveform, one for each note that sounds.

| Knob | Job | Shift + knob | Job |
|---|---|---|---|
| **Blue: START** | Where it starts | **PLAY** | **ONE SHOT** plays the whole part from one tap · **GATE** plays only while the key is held · **LOOP** loops the part while the key is held |
| **Green: END** | Where it ends | **FADE IN** | Fades the start in, up to 2 s |
| **Yellow: TUNE** | ±12 semitones | **FADE OUT** | Fades the end out, up to 2 s (ONE SHOT and GATE) |
| **Red: REVERSE** | Plays backwards | **LEVEL** | Volume |

The screen and knobs work exactly like the drum pad editor (Shift + 4 in drum mode): the slot and the sample's length at the top left, the play mode and a light that blinks on each note at the top right, fades as red ramps, a green line under the waveform for a loop, and the waveform flipped when REVERSE is on, so the part that plays always reads from left to right.

### The SAMPLER pages: T1 again

Press **T1** again on the T1 page to open the **SAMPLER**: in synth mode it works on the slot, in drum mode on the selected pad (Shift + 4 in drum mode opens it too). T1–T4 pick its page; T1 on the EDIT page closes it.

| Page | Knobs | What it does |
|---|---|---|
| **T1 EDIT** | START · END · TUNE · REVERSE; Shift: PLAY · FADE IN · FADE OUT · LEVEL | The sample editor described above |
| **T2 SLICE** | MODE · SLICES · SLICE · SENSE; Shift: BARS · FIT · KEEP PITCH | Cuts the sample (between START and END) into slices and puts them on the pads of the current kit, slice 1 on the lowest key. **EVEN** cuts 2 to 24 equal parts; **AT HITS** cuts where the sound jumps up, such as each hit of a drum loop, up to the SLICES number. **SENSE** sets how small a jump counts. The screen shows the cuts on the waveform. Push SLICE, or turn it to YES, to do it |
| **T3 RECORD** | SOURCE · LENGTH · REC · START | Resampling: records **MASTER** (everything you hear, effects and all) or the **INPUT** (the mic or line in, as set in advanced REC) into the slot or the pad. LENGTH: 1 BEAT, 2 BEATS, 1 BAR, 2 BARS or 4 BARS at the tempo (up to 10 s in a slot, 6 s on a pad). START: NOW, or on the NEXT BAR so the sample starts on the beat. Push REC to start; push it again to stop early |
| **T4 FROM TAPE** | FROM · TRACK · TAKE | Takes a piece of the tape into the sampler: the **LIFTED** piece (the last LIFT or COPY), the **LOOP** area or the **BAR** at the tape head, from one **TRACK** or ALL four mixed at their levels. Push TAKE |

**Fit to tempo:** hold **Shift** on the SLICE page. The part of the sample between START and END is fitted to a whole number of bars at the tempo, so a loop from anywhere plays in time with your song.

- **Blue: BARS:** **AUTO** picks the number of bars closest to the loop's length (1/4, 1/2, 1, 2, 4 or 8), or pick one yourself.
- **Green: FIT:** push it, or turn it to YES, to do it. The sample then lasts exactly that many bars, and START and END go back to the whole sample.
- **Yellow: KEEP PITCH:** **ON** stretches the time and keeps the pitch; the loop is stretched a 16th note at a time, so every hit on the grid lands on the new grid. **OFF** changes the speed like tape, so the pitch moves too.
- The screen shows the loop's length, what it will become, and the new bars and beats over the waveform.

**One-press resample:** in drum mode, **Shift + 5** (the key with the red reversed R) records what you hear onto the selected pad, for the LENGTH set on the RECORD page. While the tape, the drum machine or a sequencer plays, it starts on the next bar; otherwise straight away. Press it again to stop early.

**Straight from the tape:** in tape mode, **Shift + 4** sends the piece you just lifted (LIFT) or copied (Shift + T1) to the sampler: to the synth slot you are on, or to the selected pad when DRUM is the instrument.

A recorded or taken sample is set to full level and starts exactly where it was cut, so loops stay in time. Slices keep their levels relative to each other.

## 6. Tape mode

Press **TAPE** (C). The tape has **4 tracks**, **1 minute** long in a new project. Each project can have a longer tape: **PROJECTS → TAPE LENGTH** (Shift + 7 in tape mode), turn the red knob to **1, 2, 4 or 6 MIN** and push DO IT. KESSA-ONE saves the tape and opens the project again at the new length, with everything on it kept. Making it shorter cuts what is after the new end, so that takes two pushes. A long tape uses more memory (about 46 MB a minute), so on a phone shorter is safer.

- **T1–T4** pick the track to record on. The selected track's number is shown large in the top-left corner, in its colour.
- **REC** arms the tape and starts it. Whatever you play is recorded onto the selected track, on top of what is already there.
- **PLAY** plays the tape. **Shift + PLAY** plays it backwards.
- **STOP** stops it; press STOP twice to go back to the start.
- **← / →:** hold to wind the tape. While you hold, the play icon on the screen turns into a rewind or fast-forward icon.
- **Shift + ← / →:** one bar back or forward.
- **STOP + ← / →:** hold STOP and press ← to go to the start of what is recorded, → to go to its end.

**Knobs:** JOG (move the tape head) · LOOP (loop length in bars) · REC LVL · SPEED. With **Shift**: TAPE · WEAR · WOBBLE · HISS (see [Tape characters](#tape-characters-shift--knobs)).

**REC LVL** sets how loud what you play goes onto the tape, and also how loud you hear it while you play, so you hear what is recorded. It is the one level for what you play in synth and drum mode: turned down, the synth or drums get quieter. The mixer's MASTER page (T4) has the same REC LVL knob, so you can set it from there too. A track at its usual level plays back exactly as loud as you heard it while recording.

SPEED works like real tape: record at one speed and play back at another, and the pitch changes.

**The tape screen** comes in two views; pick one in **SYSTEM → DISPLAY → TAPE VIEW**:

- **TAPE FOCUS** (the default): two big reels that turn as the tape moves, with the tape pack growing on the right as it plays, and the tape running as a thin line from each reel's tape pack (in that pack ring's colour, over the dark part of the reel and under its white rim and spokes) over a small guide and a roller (a dot on the left, a slash on the right) to the middle of the head's top; the head is an open square with a thin white line going down from it, red only while recording. The reels also turn when you wind the tape with the blue JOG knob, forwards or backwards with it. Between the reels: the time in big numbers, the bar and beat as numbers under it (for example 3 · 2), and an icon for what the tape is doing: play, reverse (Shift + PLAY), pause, rewind and fast forward while you hold ← or →, or a red disc while it records (a red ring that blinks while it waits to start), with a green loop icon under it while the tape loops. In the top left corner, the selected track's number in a square, in its colour; under it the **FX** box (red while any master effect is on), and any recording settings that are on. On the right, two gauges with no numbers, as tall as the reels: **REC LVL** in yellow like its knob, with a thin meter beside it showing the level going onto the tape as you play (red when it clips), and the tape SPEED in red. Under the tape, each track is one thin line where it has audio: the track you record on in its colour, the others grey; with bar ticks, the loop as a green line with a dot at its start and end (dim while the loop is off, so you still see its IN and OUT), the section markers and the red head.
- **TRACK FOCUS**: along the top, few words and the same icons as TAPE FOCUS: on the left the selected track's number in a square, the play, reverse, pause, rewind or fast-forward icon (a red disc while it records) and the loop icon (green while the tape loops); in the middle the time with the bar and beat under it; on the right two small faders, REC LVL in yellow with the live level going onto the tape under it and the SPEED in red, and the FX box. Under them, a strip of the whole tape with the sections in their colours, the loop and the head, then four tall lanes: each shows its number, its mixer level and its audio around the head with bar lines. Only the track you record on is in its colour; the other three are grey. A red dot by the number marks the track recording, a green one a solo track, and a muted track fades.

With the loop on, holding Shift lights the tracks that have a recording inside the loop: their numbers show in coloured squares on the left, and their lines are coloured only inside the loop, the part the edits work on, while everything outside it turns grey (in TRACK FOCUS, each lit lane also gets a frame in its colour around the loop). Shift + T1–T4 then work on all of them. The name of a tape edit flashes when you use one. While you record, the tape turns red in both views: the time, the reels, the tape with its guides, rollers, the head and its line; it turns back to white when you stop.

The tape screen has no row of knob values along the bottom (only while you turn a knob with Shift held), so both views use the whole screen. The four knobs still work as usual (JOG, LOOP, REC LVL, SPEED); the time, the reels and the two gauges show where they are, and the loop shows on the tape as a green bracket.

### Tape characters: Shift + knobs

The tape can be more than one kind of tape. Hold **Shift** and turn the knobs; their names and values show along the bottom until you let go of Shift.

| Shift + knob | Job |
|---|---|
| **Blue: TAPE** | **CLEAN** (the tape as you recorded it) · **CASSETTE** (a worn cassette: a soft top, a push in the low end, hiss) · **REEL** (an old open reel: warm and thick, with a slow sway) · **WIRE** (a wire recorder: thin and nasal, with a fast flutter and crackles) |
| **Green: WEAR** | How dull and driven it sounds |
| **Yellow: WOBBLE** | How much the pitch sways |
| **Red: HISS** | How loud its noise is. You hear it only while the tape rolls |

Each kind has its own reels on the tape screen. The character colours the four tracks as they play back, never the notes you play live, and it doesn't change the recording: turn the blue knob back to CLEAN and the tape is as it was. The TAPE MIX export goes through it; the stems and BOUNCE stay clean. It is saved with the project.

### Advanced REC: Shift + REC

Hold **Shift** and press **REC** (Shift + R) to open **ADVANCED REC**. The REC light turns red. The screen shows the REC disc and the selected track on the left (READY, RECORDING, or blinking while it waits), and one panel per knob.

| Knob | Job | Shift + knob | Job |
|---|---|---|---|
| **Blue: SOURCE** | What is recorded: INSTRUMENT (what you play), MIC (or LINE IN, see INPUT), or BOTH. The panel shows the input level | **THRESHOLD** | How loud the input must get to start an ON SOUND recording (the white line on the level meter) |
| **Green: KEEP OLD** | What happens to what is already on the track where you record: 100% overdubs (the default), 0% replaces it, in between fades it a little more with each pass | **MONITOR** | How loud you hear the microphone or line in while you record |
| **Yellow: START** | KEY starts as soon as you press REC · ON SOUND rolls the tape and starts recording when the input passes the threshold · NEXT BAR rolls the tape and starts on the next bar line | **PUNCH** | LOOP AREA records only between the loop markers, even with LOOP off |
| **Red: AUTO STOP** | OFF, or stop recording after 1, 2, 4 or 8 bars; the tape keeps playing | **INPUT** | **MIC** or **LINE IN**: which input SOURCE records from. On the KESSA-ONE hardware, LINE IN is the IN jack; on a computer it picks your audio interface, or else the second input. The sampler's **record sample** uses it too, and the REC panel shows a jack instead of a microphone |

Press **REC** again while it waits to cancel, or **STOP**. The settings are saved, and any that are not the usual ones are listed in small text on the left of the tape screen, under the FX box, for example REPLACE, MIC or STOP 2 BAR. The microphone and line in need your permission and work on `localhost` or HTTPS. The count-in is on the tempo screen (green knob).

### Erasing the whole tape: Shift + TAPE

Hold **Shift** and press **TAPE** (Shift + C) to open **ERASE TAPE?**. The TAPE key lights red. To go ahead, **hold T1, T2, T3 and T4 down together** (on a computer, hold **B N M ,**). Each box lights in its track colour while its key is held and goes out again when you let go, so tapping the keys one by one does nothing. As soon as all four are held at once, the tape is wiped, with a progress bar. There is no undo. Until all four are held, **Shift + TAPE** again or any mode key cancels. Musical keys don't play while the prompt is open.

### System menu: Shift + 8

In tape mode, hold **Shift** and press **8** (labelled **M2**) to open the system menu. Key 8 lights red. It is laid out like the synths & presets menu: a picture of the section on the left, the sections in blue, the items and their values in green. A card says **MENU** when it opens (none for each section inside it), and its messages, such as **TIME RESET** after USE DEVICE TIME, come as cards too.

| Knob | Job |
|---|---|
| **Blue: SECTION** | BATTERY · TIME · TIMEZONE · STORAGE · DISPLAY · MIDI · CPU · ABOUT |
| **Green: ITEM** | The setting inside the section |
| **Yellow: SET / CONFIRM / OPEN** | Changes the setting. To confirm an action, turn it all the way to YES or push it; the ERASE items, POWER OFF and INSTALL UPDATE take two pushes |

| Section | Items |
|---|---|
| **BATTERY** | Level, charging or on battery, and time left, where the browser reports a battery. On the hardware: the real level and charging state from the charger, the cell voltage, and **POWER OFF**, which saves everything and then turns KESSA-ONE off |
| **TIME** | Hour, minute, 12 or 24 hour clock, date, and USE DEVICE TIME to go back to the real clock. On the hardware, these set the device's own clock |
| **TIMEZONE** | AUTO (this device) or a city from UTC−10 to UTC+12, with the local time. Summer time follows each city's own rules. On the hardware, this sets the device's timezone |
| **STORAGE** | Projects, space used, number of samples and user presets, ERASE SAMPLES, ERASE PRESETS, ERASE TAPE (opens the erase prompt) and ERASE EVERYTHING. On the hardware, also the USB stick: its name and free space, LOAD SAMPLE FROM USB (into the synth slot you were on), BACKUP TO USB (every project in one .web1 file) and EJECT USB |
| **DISPLAY** | Brightness (20–100%), screen sleep after 1, 5, 10 or 30 minutes (any key or knob wakes it), SYNTH SCREEN (PICTURE: each synth's animated picture, or PANEL: a vintage front panel; see [The screens](#the-screens)), TAPE VIEW (TAPE FOCUS or TRACK FOCUS), and TIPS (on or off; turning them on again shows them all again) |
| **MIDI** | CONNECT (the same as the connect midi button), CLOCK OUT, CLOCK IN, NOTES OUT and CHANNEL (see MIDI below) |
| **CPU** | AUDIO LOAD (how busy the sound engine is, with its peak), SCREEN (frames per second), VOICES (notes sounding, out of the limit), VOICE LIMIT and DROPOUTS (audio that came too late). Audio load and dropouts show where the browser reports them. With VOICE LIMIT on AUTO, KESSA-ONE plays fewer notes at once when the device struggles, and gives them back when it recovers. Or pick a fixed limit from 4 to 16 voices |
| **SOUND** | FX CHARACTER: **VINTAGE** (the default) or **CLEAN**. VINTAGE models every effect, the sound's own and the FX rack's, on old gear of its kind; CLEAN gives the plain effects. See [Effects](#effects) and [FX rack](#9-fx-rack). DRUM CHARACTER: **VINTAGE** (the default) or **CLEAN**, the same for the drum kits and the drum machine; see [Vintage drums](#vintage-drums) |
| **ABOUT** | Device, version, design, engines, GUIDED TOUR (starts the tour), DEMO SONG (makes the demo in a new project), tape size and MIDI status. On the hardware: CHECK FOR UPDATE, and INSTALL UPDATE, which fetches the new version and restarts KESSA-ONE |

The settings are saved. In the browser, battery and storage show what the browser can see. The items marked "on the hardware" appear when KESSA-ONE runs on the device (see [On the KESSA-ONE hardware](#16-on-the-web-1-hardware)).

**Looping:**

- **1** puts the **LOOP IN** at the tape head and **2** the **LOOP OUT**; a card shows the bar and beat of each.
- **3** turns the loop on or off, between IN and OUT. With no IN and OUT yet, it loops from the bar at the head, for the length set by the green knob.
- Turning the green LOOP knob moves OUT to that many bars after IN.
- While the loop is off, IN and OUT stay on the screen, dim.

**Editing:**

- **CUT** (the scissors key, `Q`) puts a cut on the selected track at the tape head, on the beat; it shows as a white mark on the track. The cuts split the track's recording into **takes**. A silence of a second or more ends a take too.
- **Shift + CUT** is **JOIN** (the grey word under the scissors): it takes away the cut nearest the tape head, so the two takes around it become one.
- **LIFT** (`[`) lifts the take under the tape head out of the selected track and keeps it in memory. With the loop on, it lifts the loop instead; on a track without cuts, it lifts the bar at the tape head.
- **DROP** (`]`) puts what you lifted at the tape head, on the nearest beat, and the tape moves to its end, so you can press DROP again to paste it again. Lift a take, move the tape head and drop it to move the take.
- **Shift + LIFT** (the grey **1–4** under the key) lifts the same part from all four tracks at once; DROP then puts each back onto its own track at the tape head.
- **Shift + DROP** (the grey dot under the key) drops right at the tape head, off the beat, for exact placing.
- **Shift + STOP** is **UNDO**: it puts back the track as it was before the last tape change (and undoes any other change too, see [Undo](#undo-shift--stop)). Hold **STOP** and press **PLAY** to **REDO**.

**More edits: Shift + T1–T4** work on the selected track, over the loop if LOOP is on, otherwise over the bar at the tape head. With the loop on, they work on every track lit while you hold Shift, the ones with a recording inside the loop: COPY copies them all, and DROP then pastes each back onto its own track at the tape head. One Shift + STOP undoes the edit on all of them. The name of the edit flashes on the screen when you use it.

Thin vertical lines on the tracks mark every bar (every fourth bar is brighter), with fainter lines for the beats, so you can see where to cut and loop. Cuts show as short white marks in a small gap on their track.

| Keys | Edit | What it does |
|---|---|---|
| **Shift + T1** | COPY | Copies the part without cutting it. Press **DROP** to paste it at the tape head. |
| **Shift + T2** | CROP | Keeps only that part of the track and erases everything else. |
| **Shift + T3** | DOUBLE | Pastes the part again right after itself, to repeat a bar or a loop. |
| **Shift + T4** | ERASE | Clears only that part of the track. |

### Sections: Shift + 3

Mark the parts of your song (intro, verse, chorus…) and jump or loop between them while it plays. In tape mode, hold **Shift** and press **3**, the key with the loop icon, to open **SECTIONS**.

- Press **1–6** to set a marker at the tape head, on the nearest bar line. Press a number that is already set to **jump** there: while the tape plays, the jump happens on the next bar line so it stays in time; when the tape is stopped, the head goes there at once.
- With **LOOP** on, pressing a marker's number loops that section, from its marker to the next one.
- The screen shows the whole tape as a song map: each section in its colour with its name, the recorded audio, the loop in green and the tape head in red. Under it, the six keys show which markers are set; the one waiting to jump blinks.

| Knob | Job |
|---|---|
| **Blue: MARKER** | The marker the other knobs change (1–6) |
| **Green: NAME** | INTRO · VERSE · CHORUS · BRIDGE · BREAK · OUTRO · BUILD · DROP · HOOK · SOLO · A · B · C · D |
| **Yellow: MOVE** | Moves the marker by a bar |
| **Red: CLEAR** | Push twice, or turn to YES, to remove the marker |

The markers also show as small flags with their names on the tape screen. They are saved with the project, and erasing the whole tape clears them. You can't jump while recording.

#### Song mode: T2 on SECTIONS

Build a whole song from parts, and let KESSA-ONE play it for you. On SECTIONS, **T1** is the markers above, **T2** is the **SONG** page and **T3** switches **SONG ON** or off.

- A song is a list of up to 16 **parts**, for example INTRO 4 bars → VERSE 8 → CHORUS 8 → BRIDGE 4 → CHORUS 8 → OUTRO 4. A new song starts with four parts to change.
- Each part says which **drum machine pattern** plays (or none), which **mixer scene** comes in (or KEEP the mix as it is), and whether the **chords** play: the progression in the ENDLESS sequencer (make one in KEY & CHORDS → PROGRESSION), with FOLLOW BASS if you set it.
- With **SONG ON**, **PLAY** runs the parts in order along the tape, from the tape's beginning: each part starts exactly on its bar, and the song stops at the end of the last part. **REC** records it onto the selected track, so you can lay down the whole arrangement and play over it on another track.
- With SONG ON, the parts are also written as the tape's section markers (the first six), so the tape screen and the markers page show the song.

| Knob | Job | Shift + knob | Job |
|---|---|---|---|
| **Blue: PART** | Picks a part; past the last one, **+ ADD** (push it to add a copy of the last part) | **NAME** | INTRO · VERSE · CHORUS · BRIDGE… (the section names) |
| **Green: BARS** | How long the part is, 1–32 bars | **CHORDS** | ON or OFF |
| **Yellow: DRUMS** | OFF, or the drum machine's PATTERN 1–8 | **MOVE** | Moves the part earlier or later in the song |
| **Red: SCENE** | KEEP, or mixer SCENE 1–4 (store scenes with Shift + 5–8 in mixer mode) | **DELETE** | Push twice to remove the part |

The screen shows the song as a row of blocks, as wide as their bars, with the part that plays lit and a red line that follows the tape. Above it: the number of parts, the bars and the song's length, in red if the song is longer than the tape.

### MOTION: Shift + 5

MOTION records your knob moves along the tape and plays them back on every pass, so a filter can open over an intro, a delay can swell into a chorus, or a live FX repeat can land on the same beat each time. In tape mode, hold **Shift** and press **5** to open it. Key 5 lights red. **T1** shows the LANES page and **T2** the BUILD page; **Shift + 5** again closes it.

**Recording a move (T1: LANES)**

1. Turn the **blue** knob to **REC** (or push it) to arm MOTION. A card with a red record icon says **MOTION · RECORDING**.
2. Press **PLAY** or **REC** so the tape rolls forward.
3. Close MOTION if you like, and turn any knob: an FX rack knob, an effect's ON switch, a mixer level, pan, EQ or send, or a synth or kit sound knob. Live FX you hold on 1–8 (FX screen open) are recorded too. Each knob gets its own **lane**, and **● MOTION** blinks while it writes.
4. Turn blue back to **OFF** when you are done. A card says **MOTION · SAVED**, and from then on the lanes play back whenever the tape plays.

Moving a knob that already has a lane, while armed, records over that part of the lane. With MOTION not armed, touching a knob that has a lane takes it over while you hold it, and the lane picks up again half a second after you let go.

| Knob | Job |
|---|---|
| **Blue: ARM** | OFF or REC |
| **Green: LANE** | Picks a lane. The list shows each lane's name and how many points it has; the graph shows the selected lane along the tape, with bar lines and the tape head in red |
| **Yellow: PLAY** | ON plays the lanes back; OFF leaves every knob where it is |
| **Red: CLEAR** | THIS LANE or ALL; push twice to remove them |

**Writing a build (T2: BUILD)**

BUILD writes the lanes for you: an intro, a rise into a drop, or a breakdown.

| Knob | Job |
|---|---|
| **Blue: LENGTH** | 2, 4, 8 or 16 bars |
| **Green: STYLE** | **RISE**: the filter opens, the reverb grows, and the gate starts chopping on the last quarter · **SWEEP UP**: the filter sweeps up with more delay · **BREAKDOWN**: the filter closes down · **FADE IN**: the four tracks fade in from silence |
| **Yellow: WHERE** | FROM HERE (from the bar at the tape head) or LOOP (over the loop, when LOOP is on) |
| **Red: WRITE** | Push twice to write it |

The screen draws the curves it will write, one per lane. RISE, SWEEP UP and BREAKDOWN use the FILTER, REVERB, GATE and DELAY you have in the FX rack and switch them on for the build; when the rack has no FILTER, the screen says to add one in the FX menu (Shift + FX). When the build ends, every knob goes back to where it was. **Shift + DROP** undoes a build or a CLEAR, and the lanes are saved with the project.

## 7. Mixer mode

Press **MIXER** (V). Each T page gives the four knobs a different job, and holding **Shift** while you turn a knob reaches a second set of settings on every page. While you hold Shift, the knob row shows the second set.

| Page | Knobs | Shift + knobs |
|---|---|---|
| **T1 LEVEL & PAN** | Track 1–4 level | Track 1–4 pan, left or right |
| **T2 MULTIBAND COMP** | LOW · MID · HIGH compression amount · MAKEUP gain | LOW X and HIGH X crossover frequencies · ATTACK · RELEASE |
| **T3 EQ** | Gain of the 4 bands: LOW · LO MID · HI MID · HIGH (±12 dB) | Slide each band's frequency |
| **T4 MASTER** | OUT · COMP · REC LVL (the level of what you play: the same as the tape's REC LVL knob) · LIMIT | CEILING · LIM REL (limiter release) · COMP SPD · WIDTH (0–200%) |

- **T1** shows four channel strips: a fader in a slot with a scale, a level meter for each track, and its pan underneath between L and R.
- **T2** splits the sound into three bands, drawn as three cushions in the colours of their knobs, each with a weight on a string. The sound fills the cushions; the more a band is compressed, the deeper its weight sinks in. MAKEUP lifts the whole floor. With Shift, two posts between the cushions mark the crossovers. With LOW, MID and HIGH at 0 the compressor is off and the sound passes untouched; a card says **MULTIBAND COMP · OFF** while you are on the page.
- **T3** draws the real EQ curve as a rope: a boosted band hangs from a balloon that lifts it, a cut one has a weight that pulls it down, both bigger the more you turn. Holding Shift shows arrows on the bands and the frequencies while you slide them.
- **Mute and solo:** in mixer mode, keys **1–4 mute** tracks 1–4 (their lights turn red) and keys **5–8 solo** them (their lights come on). A muted track, or one left out of a solo, is dimmed on the mixer and on the tape screen, and the mixer marks it **M** or **S**. Mute and solo also apply when you export the tape.
- **T4**: LIMIT pushes the mix into a limiter that never goes above the CEILING, so the mix gets louder without clipping. At 0 it is off. WIDTH narrows the stereo image (0% is mono) or widens it (up to 200%). The screen is a small boat at sea. OUT is how high the water stands and its waves are the sound you hear; COMP lowers the green anchor, REC LVL raises the yellow sail, LIMIT brings a red rock roof down to the CEILING, and WIDTH moves the two buoys apart.

### Scenes: Shift + 1–8 in mixer mode

A scene remembers the whole mix and the master FX: levels, pans, mutes and solos, sends, sidechain, EQ, compressors, master settings and the FX rack. In mixer mode, hold **Shift** and press **5–8** to store the mix in scene 1–4, and **Shift + 1–4** to bring a scene back. Mutes, solos and the FX on/off switches change at once, the knobs glide to their new places over one beat so the change sounds smooth, and the FX settings land at the end. A card says SCENE 2 or SCENE 2 STORED. Scenes are saved with the project.

### Scene morph: Shift + T4 in mixer mode

Morph moves the whole mix from one scene to another with a single knob, so you can turn a verse mix into a chorus mix, or a dry intro into a wide drop, as slowly or as fast as you like. In mixer mode, hold **Shift** and press **T4** (Shift + ,) to open **SCENE MORPH**. T4 lights while it is open.

| Knob | Job |
|---|---|
| **Blue: FROM** | The scene at 0% (SCENE 1–4) |
| **Green: TO** | The scene at 100% |
| **Yellow: MORPH** | Where the mix is between the two |
| **Red: GLIDE** | JUMP, or 1, 2, 4 or 8 bars. **Push** it and the morph travels to the other end in that time, in step with the tempo. The knob shows GLIDING… while it moves; turning MORPH stops it |

Everything a scene holds that has a value glides with the knob: levels, pans, sends, sidechain, EQ, compressors, master settings and the effects' knobs. What can only be on or off changes when MORPH passes 50%: mutes, solos, an effect switched on or off, and a slot that holds a different effect in each scene.

The screen shows the two scenes with the slider between them, the four track levels (the blue tick is where FROM has the level, the green tick where TO has it, the bar is where it is now), and a list of what the two scenes do differently. Store the scenes with **Shift + 5–8** as usual, also while the morph screen is open; until both are stored, the screen says which one is empty and the knob does nothing. Keys **1–4** and **5–8** still mute and solo, and **Shift + 1–4** still recalls a scene.

The morph only changes the mix when you move MORPH, FROM or TO (or glide), so you can still adjust any knob by hand afterwards. MOTION records the MORPH knob like any other (its lane is called MIX · MORPH), so a morph can play back on every pass of the tape. The settings are saved with the project, and Shift + DROP undoes a morph.

### Mixer bank B: Shift + MIXER

Hold **Shift** and press **MIXER** (Shift + V) for a second set of pages. The MIXER key lights red. Shift + MIXER again goes back.

| Page | Knobs | Shift + knobs |
|---|---|---|
| **T1 SENDS** | REVERB 1–4: how much of each track goes to a reverb | DELAY 1–4: how much goes to a delay of 3/16 note that follows the tempo |
| **T2 SIDECHAIN** | SOURCE · DEPTH · RELEASE · THRESHOLD | |
| **T3 BOUNCE** | ONTO (the track to mix onto) · LEVEL · BOUNCE (push, or turn to YES) | |
| **T4 EXPORT** | EXPORT (TAPE MIX · STEMS · LIVE MIXDOWN) · GO (push, or turn to YES) | |

- **Sends:** the reverb and delay come back into the master, before the FX rack. Each track's two bars show its sends; Shift switches the knobs between reverb and delay.
- **Sidechain:** pick a **SOURCE**, either a tape track (for example the drums on track 1) or **LIVE KICK** (the kick of the kits and the drum machine as you play), and every other tape track dips each time the source hits, then comes back: the classic pumping sound. **DEPTH** is how far they dip, **RELEASE** how fast they come back, **THRESHOLD** how loud the source has to be. The screen draws the shape of one dip, filled in, over a time scale, and shows each track dipping live; the source track is marked KEY. Live playing isn't ducked.
- **Bounce:** press keys **1–4** to choose the tracks to mix (they light up), pick the track to mix them **ONTO** and the **LEVEL**, then push **BOUNCE** (or turn it all the way to YES). The chosen tracks are mixed with their levels onto that track, added to what it already holds, so you can free tracks for more recording: clear the old ones afterwards with Shift + LIFT. **Shift + DROP** undoes a bounce.
- **Export:** **TAPE MIX** saves the whole tape as one stereo WAV with levels, pans, mutes, sends, a track sidechain and the master. **STEMS** saves each track that has audio as its own WAV, dry and all the same length, to finish the song in another app (the browser may ask once to allow several downloads). **LIVE MIXDOWN** records exactly what you hear, playing and knob moves included, until you turn GO again (up to 10 minutes); the EXPORT page shows a red dot and the time while it records.

## 8. Sequencers

Press **=** to open the sequencer screen, then choose a type with T1, T2, T3 or T4. T1 and T3 have a second one each: press **T1** again for **BUS** and **T3** again for **FROGS** (the key then lights red). **Shift + =** clears the sequence.

- **CHAIN (T1):**
  - Hold Shift and tap notes to add steps.
  - Then hold any key to play the steps, transposed to that key.
  - Knobs: RATE · GATE · DIR (FWD, REV, PING, RND) · LATCH.
  - Each note is a bead on a string, higher for higher notes; the one that sounds is big and red.
- **PATTERN (T2):**
  - A step grid. The blue knob picks a step; tap keys to switch notes on or off on that step.
  - The red knob, **RUN**, starts and stops the pattern: **OFF**, **TAPE** (it plays only while the tape rolls forwards, so PLAY or REC start it and STOP stops it; after a count-in its first step lands exactly on the first beat of the take) or **ON** (it plays all the time).
  - The pattern is locked to the bars: step 1 always falls on a bar's first beat (with a 16-step pattern at 1/16), wherever you start it, and it stays there when the tape loops or you jump around.
  - Knobs: STEP · RATE · LENGTH · RUN.
  - **Step settings:** hold **Shift** and the knobs set the selected step's **VELOCITY** · **CHANCE** · **ROLL** (1–4 quick repeats) · **COND** (the same conditions as the drum machine: 1 OF 2 … 4 OF 4, FILL, NO FILL, FIRST). Quiet steps are drawn dimmer, a line under a step shows its chance, and a corner mark shows a condition.
  - **Accent and slide:** turn **VELOCITY** past 100% for **ACCENT**: the step plays louder and the sound's brightness knob (CUTOFF, TONE, BRIGHT…) opens up for that step. Turn **ROLL** below 1× for **SLIDE**: the note of the step before is held and glides into this step's note instead of playing again; slide several steps in a row for a long glide. Accented steps have a red triangle under them, and a white line joins a slid step to the one before. Together they make the classic squelchy bassline on ACID or LADDER.
  - **Locks:** press **T2** again for **LOCKS**: the knobs become the sound's four engine knobs (CUTOFF, DETUNE…) for the selected step only. Turn one to lock it; push it (double-click) to clear it. Press T2 again to go back. Steps with locks have a red dot.
  - **←** and **→** pick the step (on both pages), so they don't bend the pitch while PATTERN is on screen.
- **ARP (T3):**
  - Hold a chord and it is played as an arpeggio.
  - Knobs: RATE · GATE · MODE (UP, DOWN, UPDN, RND) · RANGE (1–3 octaves).
  - The notes are a staircase, and a ball hops on the one that sounds. With no chord held, a grey staircase shows what MODE and RANGE will do.
- **ENDLESS (T4):** an endless step sequencer you write note by note, with chords, long notes and rests.
  - **Add notes:** hold **Shift** and press keys. Keys pressed together become one chord step. Keep Shift held until you have added all the notes you want.
  - **Long notes:** add a note with Shift, keep the key held and press **→**; each press makes that step one step longer.
  - **Rest:** **Shift + →** adds an empty step.
  - **Undo:** **Shift + ←** removes the last step.
  - **Play:** press any key and the sequence plays transposed to it; the low C on the keyboard plays it as written. With HOLD on it keeps playing after you let go.
  - The screen shows the number of steps, very large in the middle. While it plays, the number counts the steps as they sound (1, 2, 3…), in red. The knob row shows the rate, gate, octave and hold.
  - Knobs: RATE · GATE · OCTAVE (±2) · HOLD.

- **BUS (T1 again):** the notes you hold are the passengers of a bus, and every bump in the road makes them jump and sing.
  - Knobs: RATE · **BUMPS** (how many) · **ROAD** (how long the road is, 2–16 steps, before it starts again at the flag) · **WHO** (ALL together, IN TURN, or one at RANDOM). The bumps spread over the road as evenly as they can, so 3 bumps on 8 steps, or 5 on 16, make a rolling rhythm by themselves.
  - With **Shift**: GATE · **TURN** (moves the bumps along the road) · OCTAVE · **HOLD** (the bus drives on after you let go, until you play new notes or press STOP).
- **FROGS (T3 again):** the notes you hold are lily pads on a pond, low ones near and high ones far away, and frogs hop from pad to pad, playing the pad they land on.
  - Knobs: RATE · **FROGS** (1–3: the first hops on every step, the second on every third, the third on every fifth) · **JUMP** (how many pads away they can jump) · **NAP** (how often a frog stays asleep).
  - With **Shift**: GATE · **RANGE** (1–3 octaves of pads) · **SPLASH** (how often a frog misses its pad: that note sounds softly, an octave lower) · **HOLD**.

Both hold up to six notes. Sequencers follow the tempo, and they record onto the tape like anything else you play.

**Everything plays on one beat.** The drum machine, all the sequencers, the metronome and MIDI clock out share one beat clock. While the tape rolls forwards, that clock is the tape's own bars, including when it speeds up after PLAY, loops or changes speed; when the tape is stopped, the clock carries on by itself at the tempo. So a pattern started at any moment comes in on the beat with the drums, and what you record lines up with the bars on the tape. CHAIN, ARP, ENDLESS, BUS and FROGS start on the next step of that clock when you press a key. If the computer stalls for a moment, a step that would come late is skipped rather than shifting everything after it.

## 9. FX rack

Press **I** for the master rack: eight effect slots in a chain, on everything you hear. **Bank A** is slots **A1–A4**, **bank B** slots **B1–B4**, after bank A in the chain. Each slot can hold any of the 16 effects below; out of the box they hold:

**DRIVE → CHORUS → DELAY → REVERB** (bank A) **→ FILTER → GATE → FLANGER → LO-FI** (bank B)

- **FX** (I) opens bank A. Press **FX** again for bank B (the FX key lights red), and once more to close the rack.
- T1–T4 select a slot. Press the same T again to switch its effect on or off. Effects in both banks can be on at the same time.
- The knobs are the effect's four main values. Hold **Shift** for up to four more (the knob row shows them). Push a knob (double-click) to set it back to the preset's value.
- The four lights on the FX key show which effects are on, in either bank.

### The FX menu: Shift + FX

**Shift + FX** (Shift + I) opens the **FX MENU**, to choose which effect each slot holds (the FX key lights red). On the left are the eight slots in their chain, with a dot for each one that is on; on the right the effect in the slot you picked, its preset, what it is, and the effects before and after it in the list.

| Knob | What it does |
|---|---|
| **Blue: SLOT** | A1 to B4 (or press **1–8**) |
| **Green: EFFECT** | Goes through the 16 effects. The slot changes as you turn, so play or let the tape roll and listen |
| **Yellow: PRESET** | INIT (the effect's starting point) and three ready-made settings |
| **Red: ON** | Switches the slot on or off (push to toggle) |

Press **FX** to go to that slot on the FX screen and tweak it, or **Shift + FX** to close the menu. The effects in the slots, their presets and values are saved with the project, kept in the mixer's scenes, and included in the WAV export. Projects from before the menu open with the effects where they always were.

### The effects

| Effect | Knobs | Shift + knobs | Presets |
|---|---|---|---|
| **DRIVE** | DRIVE · TYPE (TAPE, TUBE, FUZZ) · TONE · MIX | LOW CUT · LOW (±12 dB) · PRESENCE (±12 dB) · OUTPUT | WARM TAPE · VALVE PUSH · FUZZ WALL |
| **CHORUS** | RATE · DEPTH · WIDTH · MIX | DELAY (2–31 ms) · TONE · FEEDBK · VIBRATO (only the moving voices, no dry sound) | ENSEMBLE · SLOW DETUNE · VIBRATO |
| **DELAY** | TIME (synced to tempo) · FEEDBK · AGE · MIX | STEREO (ping-pong width) · FREE TIME (SYNC, or 20 ms to 1.5 s, in place of TIME) · WOBBLE (the tape's wow and flutter) | SLAPBACK · DUB ECHO · DOTTED |
| **REVERB** | DECAY · TONE · SPRING (PLATE at zero) · MIX | PRE-DELAY (0–100 ms) · LOW CUT · WIDTH | SPRING TANK · BIG PLATE · SMALL ROOM |
| **FILTER** | FREQ (turn left for low-pass, right for high-pass, centre is open) · RESO · WOBBLE (sweeps with the beat) · MIX | RATE of the wobble (1 BAR to 1/16) · DRIVE | LOW SWEEP · HIGH LIFT · WOBBLE BASS |
| **GATE** | RATE (1/4 to 1/32, synced to tempo) · DEPTH · SMOOTH · MIX | — | TRANCE · SOFT PULSE · STUTTER |
| **FLANGER** | RATE · DEPTH · FEEDBK · MIX | MANUAL (where the sweep sits) · POLARITY (+ or −: a hollower sound) | JET · METALLIC · SUBTLE |
| **LO-FI** | CRUSH (12 down to 3 bits) · TONE · WOW · MIX | HISS | CASSETTE · 8-BIT · OLD RADIO |
| **PHASER** | RATE · DEPTH · FEEDBK · MIX | STAGES (4, 6, 8 or 12: more notches) · CENTRE (where it sweeps) | SLOW SWEEP · DEEP SPACE · FAST WARBLE |
| **TREMOLO** | RATE (1/2 to 1/16, or triplets, on the beat) · DEPTH · SHAPE (SINE to SQUARE) · PAN (TREMOLO, through to AUTO-PAN, which moves the sound left and right) | — | VALVE TREM · CHOP · AUTO-PAN |
| **COMP** | AMOUNT (threshold, 0 to −40 dB) · ATTACK · RELEASE · MIX (turn it down for parallel compression) | RATIO (1:1 to 20:1) · MAKEUP (±12 dB). The screen shows the gain reduction | GLUE · SMASH · PUMP |
| **EQ** | LOW · MID · HIGH (each ±12 dB) · MID FREQ | LOW FREQ · HIGH FREQ · MID WIDTH. The screen draws the curve | WARM · BRIGHT · TELEPHONE |
| **PITCH** | SHIFT (−12 to +12 semitones) · FINE (±50 cents) · FEEDBK (climbing or falling repeats) · MIX | WINDOW (smoother for pads when longer, tighter for drums when shorter) | OCTAVE DOWN · FIFTH · DOUBLER |
| **RING** | FREQ (20 Hz to 2 kHz) · WAVE (SINE to SQUARE) · WOBBLE (the carrier's pitch swaying) · MIX | RATE of the wobble | BELL · ROBOT · WOBBLE |
| **SHIMMER** | DECAY · SHINE (how much climbs an octave) · TONE · MIX | — | HALO · CATHEDRAL · SOFT GLOW |
| **VINYL** | CRACKLE · WARP (the record's wow) · AGE (a narrower, duller sound) · MIX | — | DUSTY · WARPED · OLD 78 |

Delay, reverb and shimmer tails ring out when you switch them off. An effect that is in a slot but off costs a little of the device's power; PHASER, PITCH and SHIMMER cost the most.

**Vintage character.** With FX CHARACTER on VINTAGE (SYSTEM → SOUND, the default), the rack sounds like old gear.
- **PHASER:** its stages are driven softly, in the feedback too, with a rounder top, like a transistor phaser. **TREMOLO:** the curve leans like a valve amp's bias tremolo. **COMP:** a softer knee, a slower attack and a gently saturating output. **EQ:** the soft saturation and rounder top of a console. **PITCH:** the darker output of an early digital pitch shifter. **RING:** a diode ring, the carrier leaking through a little, softly clipped. **SHIMMER:** darker, as the early digital units were. VINYL is vintage either way.
- **DRIVE:** TAPE gets the low-frequency head bump of a tape machine before the curve, and TUBE a little of it.
- **CHORUS** and **FLANGER:** bucket-brigade style; the delayed sound is darker and softly saturated (in the flanger's feedback too).
- **FILTER:** driven softly, with a 24 dB low-pass like an analog ladder.
- DELAY (tape wobble and saturation), REVERB (plate and spring), GATE and LO-FI already worked this way and are unchanged.

### Live FX: hold 1–8

With the FX screen open, hold the number keys for performance effects on everything you hear: the tape, your playing and the drums. Each one works while you hold its key and stops when you let go.

| Key | Effect |
|---|---|
| **1–4** | **REPEAT** 1/4 · 1/8 · 1/16 · 1/32: the beat you are on plays once, then repeats in time with the tempo |
| **5** | **FREEZE**: holds the sound as a steady texture |
| **6** | **SWEEP DOWN**: a resonant low-pass closes over two beats |
| **7** | **SWEEP UP**: a high-pass rises over two beats, for build-ups |
| **8** | **TAPE STOP**: everything slows down to a stop |

You can hold several at once, such as a sweep with a repeat. Of the repeats, FREEZE and TAPE STOP, the last one you pressed wins. The bottom of the screen shows the eight effects with the ones you hold lit, and a card in the middle names the effect while you hold it. Live FX are for performing: they are in LIVE MIXDOWN and in resampling (sampler RECORD, MASTER), but they are not recorded on the tape.

## 10. Tempo, count-in, quantize and feel

Press **TEMPO** (**`**) for the tempo screen.

| Knob | Normal | With Shift held |
|---|---|---|
| Blue | BPM (40–200) | SWING |
| Green | COUNT-IN (off, 1 bar, 2 bars) | BEATS per bar |
| Yellow | QUANTIZE (off, 1/4, 1/8, 1/16, 1/32) | SNAP on/off |
| Red | Metronome CLICK level | METRONOME on/off |

- **Metronome:** hold Shift and turn the red knob right to switch it on, left to switch it off (or push the knob). The TEMPO key blinks on every beat while it is on, and the beat dots on the tempo screen light up.
- **The screen:** a metronome on the left, its arm and weight swinging to the ends on each beat, a column of beat dots, and the tempo as one big number that fills most of the picture. The knob row names the values; there is no other text.
- **Count-in:** pressing REC from stop clicks you in: a card in the middle of the screen counts the beats down in big numbers, with only the red record icon beside them, and the tape starts on the downbeat. Press STOP or REC to cancel.
- **Quantize:** notes from the keys or MIDI snap to the grid, which follows the tape's bars. Notes that are only slightly late play straight away. Sequencers also start on the grid.
- **Snap:** loop, lift and drop line up with bars and beats.

### Feel: T2 on the tempo screen

Sequencers and the drum machine play exactly on the grid. **FEEL** gives them a human touch. On the tempo screen, press **T2** (T1 goes back to the tempo knobs).

| Knob | Job | Shift + knob | Job |
|---|---|---|---|
| **Blue: TIMING** | How far each hit moves off the grid, up to ±25 ms. It drifts slowly, like a player who rushes a little then drags, with a small jitter on top | **APPLY TO** | BOTH, DRUMS (the drum machine) or SYNTH (the step, pattern, arp and chain sequencers) |
| **Green: VELOCITY** | How much each hit's loudness varies, up to ±35% | **STEADY KICK** | ON keeps the kick close to the grid while the rest moves, like a drummer's foot |
| **Yellow: LAID BACK** | Plays the whole groove up to 20 ms behind the beat (LATE) or ahead of it (EARLY). In the middle it is ON THE BEAT | | |
| **Red: DYNAMICS** | Makes the first beat of the bar the strongest, the other beats a little softer, and the off-beats softer still | | |

The screen shows one bar of sixteenths as they would play: the thin lines are the grid, each hit is drawn where it lands, and its height is its velocity (the beats in blue). It is drawn again every second, so you can watch the variation. With every amount at zero (OFF, ON THE BEAT), nothing changes. The settings are saved with the project and can be undone. Note repeat stays exact, and what you play on the keys is not changed.

## 11. MIDI

Click **connect midi** to use any connected MIDI keyboard. Supported:

- Note velocity
- Pitch bend
- Mod wheel, which sets the LFO amount
- Sustain pedal

KESSA-ONE can also drive and follow other gear. In tape mode, open the system menu (Shift + 8) and pick **MIDI**:

| Item | What it does |
|---|---|
| **CONNECT** | Asks the browser for MIDI, like the connect midi button, and shows how many inputs and outputs it found |
| **CLOCK OUT** | Sends MIDI clock (24 ticks per beat) at KESSA-ONE's tempo, with START when the tape plays from the beginning and STOP when it stops, so drum machines and sequencers play in time. Playing from the middle of the tape sends the SONG POSITION and CONTINUE instead, so the other gear starts from the same bar |
| **CLOCK IN** | FOLLOW: KESSA-ONE takes its tempo from another device's clock (measured over 4 beats, and changed only when it really changes, so the bars don't wobble), and starts and stops the tape with it |
| **NOTES OUT** | SEQUENCERS sends the notes the sequencers play; EVERYTHING also sends what you play on the keys. Notes coming in over MIDI are never sent back out |
| **CHANNEL** | The MIDI channel for the notes KESSA-ONE sends (1–16) |
| **DRUMS OUT** | GM DRUMS: the drum machine's steps, and the drum keys in drum mode, go out as General MIDI drum notes (KICK 36, RIM 37, SNARE 38, CLAP 39, HAT 42, OPEN 46, TOMS 41 · 43 · 45, BELL 56, CYMBAL 49, SHAKER 70; a kit's HIGH pads use the other GM drums: 35, 40, 44, 48, 50…), so a drum machine or a DAW drum rack plays your beat. They follow NOTES OUT: the drum machine counts as a sequencer, the drum keys as EVERYTHING. OFF sends no drums |
| **DRUM CHANNEL** | The channel for the drums, 10 by default (the usual drum channel) |
| **KNOBS OUT** | CC 70–73: turning the four knobs sends their values as MIDI controllers 70, 71, 72 and 73 on CHANNEL, so a DAW can record your knob moves or map them to anything |

These settings are shared by every project. Web MIDI needs Chrome or Edge. Ableton Link isn't available: a web page can't reach the network the way Link needs, so use MIDI clock to play in time with other apps and gear.

## 12. Looks: dark mode, OLED and line art

The buttons under the device change how KESSA-ONE looks (on OS-1 they are in the controls card: Shift + ?):

- **dark mode:** a graphite case and keys, with the same black screen. The black lines between the keys stay black. Switch it off for the light aluminium case with the black screen.
- **oled:** adds a subtle glow (halation) to the screen, like light spreading on an OLED panel.
- **line art:** draws the whole device as flat outlines: thin lines for the keys, knob bases, keyboard and case edge, solid circles for the black keys, coloured knob caps and a black screen. Together with **dark mode** it becomes light lines on a dark-grey case, still with a black screen.

All three settings are remembered, and **reset all** does not change them.

### The screens

Every picture is drawn to fill the screen, from the top edge down to the four values. They share one line look: every word in one thin line type in capitals, lines with round ends in the four knob colours and white, helper lines and frames in dim violet, small labels in lavender, and any extra amount drawn as a labelled bar on a dark track, such as SUB, TONE, OCTAVE, SWELL, BRIGHT or DIVE. Round things stay round: reels, meters, knobs, the CUBE and the pictures of SPIRAL, CHAOS and BOWL grow evenly with the screen.

**Cards:** a card in the middle of the screen, a light frame with round corners holding the key's icon in a square on the left and the text beside it, names what just changed: the sound (a new engine, slot or preset), the page, the mode, or a menu you open. A section gets one card when you come in, not one for each page or setting inside it: **MENU** (Shift + 8 in tape mode), **FX RACK A** and **FX RACK B**, the **FX MENU**, **MIXER** and **MIXER B**, and the tape (when you come back to tape mode, not when you change tracks). Closing a menu or the help, back to the screen you were on, shows no card. A card fades in, stays about a second and fades out; the screen behind it goes dark, so the card stands out. The same card with its name in yellow warns you: a low battery (below 15%) and a message that something went wrong. A recording card has a red icon square with a light disc in it: **MOTION · RECORDING**, and the count-in, which shows only the beats counting down, in big numbers. Messages use it too: **UNDO · CUTOFF**, and every message of the menu, the projects and the save screen, such as **TIME RESET**, **SAVED** or **COPYING…** (one that is still working stays up until it is done). Some cards stay as long as they last: the count-in, with the beats left before the take starts, a live FX while you hold its key, **FX OFF** while a synth's effect is off on its FX page, and **MULTIBAND COMP · OFF** while the compressor is off on its page.

**Two kinds of synth screen:** SYSTEM → DISPLAY → **SYNTH SCREEN** picks **PICTURE** (the animated pictures below, the default) or **PANEL**. With PANEL, every synth, all 39 engines, shows a vintage front panel instead: the engine laid out in labelled sections like the front of an old synth (oscillators, filter, envelope, ensemble…), with small knobs, sliders and switches in the four knob colours that follow the four encoders, lights for the voices and the notes you hold, and live drawings that move with the sound, such as filter curves, envelopes, waves and meters. The four values along the bottom stay the same. Like the other system settings, it applies to every project.

- **Bank A (A1–A8):** CLUSTER (a cluster of blue sound waves that SPREAD pulls apart, green rings for the SUB, the yellow filter curve and a red light on its peak that flashes faster and brighter as RESO rises), FM (the modulator circling the carrier on a dashed orbit, beside the decay curve), PULSE (four cycles of the wave with its width in %, the chorus copy sliding behind it, the PWM rate in Hz and the SUB level), ORGAN (four tall drawbars in slots), FOLD (the folded wave with OCTAVE and TONE bars) and STORM each draw their sound large across the screen.
- **STRINGS (A3):** red string lines rising into a pyramid on a square blue grid, inside a cube with a green back wall, a yellow side wall, red, green and yellow axes and floating dots. TONE (blue) stretches the cube into a long box across the screen, and back to a cube as you turn it down, and makes the strings wavy; PHASER keeps changing the shape, CELLO makes the lines thicker and VIBRATO makes them tremble between each other.
- **PLUCK:** six strings over a round sound hole. Every note that sounds shakes the string nearest its pitch, so chords shake several strings; a note you let go of stops shaking quickly. The rings round the hole follow BODY, and a red mark shows where the strings are plucked.
- **TINE:** the tines and tone bars of an electric piano, one per key. A held note's tine rings and its hammer lights; two lights at the top swing from left to right with the tremolo.
- **BOOM:** a subwoofer that pushes out with each note, with the pitch drop drawn beside it and a dot that follows the last note.
- **MALLET:** a row of bars over resonator tubes, coloured by the material (wood red, metal blue, glass white). A note lights its bar while it is held, or for a moment after a quick tap, and a mallet comes down on it, and the little fans in the tubes spin with the tremolo.
- **GRAIN:** the sound being cut up (the slot's sample or the built-in texture), with the window POSITION and SPRAY pick from, and each grain as a dot that rises and fades as it plays.
- **VOWEL:** a little choir of three singers. Their mouths take the shape of the vowel (A wide open, E wide, I a thin smile, O round, U small and pursed) and open wider as the sound gets louder. SIZE makes them small or tall, BREATH puffs from their mouths and VIBRATO makes them sway. The vowel is shown big on the left, and the three formant peaks stand as coloured bars on the right.
- **CHIP:** the wave in big pixels on the left, and a pixel piano roll on the right: each step of the arpeggio adds a block at its note's height, newest on the right (root blue, third green, fifth yellow, octave red), and the newest block sparkles. Without an arpeggio, a held note draws a steady line of blocks; when nothing plays, a few pixels twinkle.
- **FELT:** inside a piano: a felt hammer strikes the strings when its note starts, the damper lifts while the key is held, and the strings ring down for a moment after you let go, and two little tape reels turn with WOBBLE.
- **BOW:** four strings from the nut to the bridge. Each note shakes the string nearest its pitch, drawn the way a bowed string really moves: a corner running back and forth inside its envelope (slowed down). The bow crosses the strings at POSITION and slides while notes are held; its blue hair thickens with PRESSURE, the edge of the wooden body round the bridge appears with BODY, and the red finger dot wobbles with VIBRATO.
- **REED:** a pipe with six finger holes that close for lower notes, and the standing wave of the note inside it: half a wave for the flute, a quarter wave for the clarinet. Breath puffs from the mouthpiece, which becomes a reed as PIPE turns to the clarinet while the end flares into a bell.
- **PRISM:** a white beam crosses into a large prism in the middle of the screen and fans out into 32 rays, one per partial, that fill the right half in the four knob colours. Each ray's brightness and thickness is that partial's level as the note plays, and their spacing follows STRETCH.
- **BYTE:** the formula's output as a grid of pixels, one row per bit, scrolling while a note plays; the rows BITS drops turn grey. The formula's name is large on the left, with SHIFT, BITS, RATE and the 16 steps (the one playing is red).
- **SPIRAL:** the eight layers as dots on a spiral, one turn per octave, the lowest in the middle. While a note plays they wind outwards (or inwards), the outermost fading as a new one appears in the middle, so the motion never ends. RISING, FALLING or STILL is written large on the left with the time per octave.
- **CHAOS:** the attractor itself, traced live: one clean loop, then two, four, and finally a shape that never closes. The regime (ONE LOOP, TWO LOOPS, FOUR LOOPS, CHAOS) is named top left.
- **TALK:** a skyline of 16 buildings, one per band, as tall as the voice in that band right now, with windows in the four knob colours. The source is written top left; when it is silent the screen says what to do (speak into the mic, or play the track).
- **BOWL:** a bowl seen from just above: rings cross it at each strike, a stick circles the rim while RUB plays, the rim glows and dims at the BEAT rate, and GONG hammers red rings into it.
- **TABLE:** the set's eight waves stacked from front to back. The wave playing now is drawn bright at its place in the stack, moving with MOTION and bent by WARP, with a green mark on the scale beside it. The set's name is on the left, with the frame, MOTION and WARP.
- **SYNC:** the synced wave as a scope shows it: the blue saw starts again at each green mark (a cycle of the note), so more teeth fit in as SYNC rises, and SWEEP crowds them at the start of each note. DETUNE's second pair is a faint white trace and TONE a red bar. The ratio sounding now is written large on the left.
- **KINK:** the bend itself in a small square on the left: a straight diagonal is a plain cosine, DEPTH pulls it into the SHAPE (green) and DECAY straightens it again while the note plays. On the right, two cycles of the wave it makes, with RESO's part in red.
- **RING:** a ring whose edge carries the two waves multiplied, turning at the FINE offset. On the right, the spectrum: the triangle's harmonics in green and the ring's new tones either side of them in blue, which fade as DECAY runs out. TONE or BELL says whether the ratio is a harmonic one.
- **FUZZ:** a guitar's strings (a held note's string shakes) with the blue pickup where PICKUP puts it, and a cable to an amp. The amp's four knobs follow the encoders, its little screen shows the wave squared off by FUZZ, the speaker pumps with the level, and with FEEDBACK up, rings travel from the speaker back to the strings while a note is held.
- **BELLOWS:** an accordion. The keyboard end lights up with the notes you hold, the bellows open and close with the air (BELLOWS swells them, SHAKE pulses them, with red marks), and the round switch on the right shows the register's reeds as dots: 16' low, 8' in the middle with MUSETTE's green dots beside it, 4' high. The HARMONICA register draws a harmonica instead, its holes lighting with the notes.
- **HERO (A7):** an arcade space shooter. A pixel ship follows your pitch and glides with GLIDE, every note fires a laser, and aliens burst into pixels with a running score. A second exhaust flame pulls away with DETUNE.
- **VELVET (B4):** a retro android in thin flat lines. Its LED visor lights up like an equaliser for your chord, its ear discs and the two speaker stacks pump with the level.
- **BRASS (B5):** a vintage polysynth in isometric line art. Its keys go down in red as you play, its four panel knobs follow the four encoders, and a raised display traces the filter envelope (it rises over SWELL, then settles), with a needle VU meter, lights for the voices playing and A·D·S·R faders beside it.
- **NEON (B1):** a synthwave sunset in flat colour bands: a striped sun over a perspective grid that scrolls faster as you play.
- **AURORA (B6):** flat aurora curtains rippling at the ensemble speed, over stars and layered hills. They drift apart and back as the oscillators wander and breathe with the slow filter, a breath of air rises off the hills, and DRIFT (in cents) and BREATH (in Hz) are written along the bottom.
- **HOOVER (B8):** three thick saw waves in blue, green and white swirling over each other. At each note they bend up from a lower pitch (DIVE, also shown as a labelled bar), DETUNE pulls them apart, CHORUS makes them sway and the red bar shows TONE.
- **LADDER (B2):** the live 24 dB filter curve with its contour, a dashed cutoff mark with its frequency in Hz, a dot that glides along the pitch, and the three oscillators' drift in cents along the top.
- **ORBIT (B3):** a ringed planet with one moon per held note; each moon leaves a short trail and wobbles as the oscillators drift. SWELL in seconds and HPF in Hz are drawn as bars, and the two oscillators are shown spread left and right.
- **ACID (B7):** the resonant peak, with its Q.
- **Drum machine:** the 24 pads in their colours, with the chosen pad ringed and its name lit; pads with a sample show a small square, and the kit's model (and CHOKE) sits top right. The MIX page has four faders in slots with a scale, and the STEPS page shows the 16-step grid with the beats marked, the chosen row outlined, the playing step in red, and the 8 patterns and chain on the left.
- **Sampler and pad sample editor:** both use the same screen: the waveform with flagged START (blue) and END (green) markers, the part that plays lightly shaded, shaded fade ramps, a green bracket for the loop, the play mode, and a red playhead for each note or hit that is still sounding. Slices are numbered tabs in the four colours; the record page has a REC button, a bar that fills as it records with a tick on each beat, and the tape-piece page labels the tracks T1–T4.
- **Effects (T3):** each effect draws its picture across the whole screen, with its values in the knob row (ROOM puts its four in the corners). CUBE is always a cube: SIZE makes it bigger or smaller, and SHAPE changes the path the reflection traces inside it.
- **Envelope (T2):** the four stages in their colours: the blue attack rises from the left end of the ground line, the green decay falls to the yellow sustain line, and the red release comes down to the ground line's right end. Each stage is lightly filled in its colour, and dots mark the corners the knobs move.
- **Tape:** two views, picked in SYSTEM → DISPLAY → TAPE VIEW, both using the whole screen with no knob values. **TAPE FOCUS** has two big reels that turn with the tape (and with the JOG knob), the tape running from the reels over guides, rollers and the top of the head (an open square with a white head line, red only while recording), the loop with a dot at each end, the time, bar and beat between them over a play, reverse, pause, rewind or fast-forward icon (a red disc while it records) (with a green loop icon under it while the tape loops), the track number in a square in the top left corner with a hollow FX box under it that turns red while effects are on, the record level (yellow, with a live meter) and speed (red) gauges on the right edge, as tall as the reels, and one thin line per track along the bottom (the selected track in its colour, the others grey). **TRACK FOCUS** has the track square, the play state and loop icons on the left, the time and bar in the middle and small record level and speed faders on the right, a strip of the whole tape with its sections, and four tall lanes with each track's audio and level (only the selected track in colour, the others grey). With the loop on, holding Shift lights the looped part of the tracks that have a recording inside it; the name of the edit you just used flashes on screen.
- **Mixer:** channel strips with faders on a scale, meters and L–R pans (T1), three cushions with weights for the compressor (T2), a rope with balloons and weights for the EQ (T3), and a boat at sea for the master (T4). Bank B shows the send bars, the filled sidechain dip, the bounce and the export choice.
- **Key & chords:** the key large in blue, the last chord in red, a keyboard showing the notes that sound, and the chord on each step of the scale.
- **Menus:** the synths & presets menu shows the slot number large on the left with two scrolling lists (the slot list swaps to the numbered list of all 39 engines while you turn the yellow knob); the ENDLESS sequencer shows its step count very large in the middle, and counts the steps while it plays, and the other sequencers each have a picture of their own (beads, a grid, a staircase, a bus, a frog pond).
- The NEON, AURORA, VELVET and BRASS screens use only the four knob colours, as flat lines and fills.

## 13. Saving and exporting

- Everything saves automatically in your browser: sounds, slot settings, sequences, the mixer, the FX rack, samples and the tape.
- Your work is kept as **projects** (Shift + 7 in tape mode), and you can save any of them, or all of them, to a **.web1 file** as a backup. See below.
- The first time you open KESSA-ONE, you are in the **DEMO SONG** project. Start your own song with **NEW** in PROJECTS; the demo stays in its own project, and **DEMO SONG** in PROJECTS makes it again whenever you like.
- **export tape as wav** downloads the full tape mix, including the master FX.
- **reset all** erases every saved sound, sequence, sample and the tape. You are asked to confirm first.
- The **system menu** (Shift + 8 in tape mode) can erase just the samples, just your presets, just the tape, or everything, and shows how much space is used.
- **Offline:** once you have opened KESSA-ONE, it opens again with no internet connection, and so does OS-1 from the home screen. When you are online, it loads the newest version.
- **USB stick (KESSA-ONE hardware):** with a stick plugged in, WAV exports, stems and .web1 files are saved into the KS-1 folder (a stick that already has a WEB-1 folder from before the rename keeps using it) on the stick instead of downloading. See [On the KESSA-ONE hardware](#16-on-the-web-1-hardware).

Your work lives in the browser you made it in. Clearing that site's data, or using a private window, starts fresh. Save a **.web1** backup of anything you want to keep, and export WAVs to use the audio elsewhere.

### Projects: Shift + 7

A project is one whole song: its tape, every sound and kit setting, the sequences, the drum machine, the mixer and FX, the key and chords, and the samples. In tape mode, hold **Shift** and press **7** (labelled **M1**) to open **PROJECTS**. Key 7 lights red. The card that shows when you press TAPE names the open project.

| Knob | Job |
|---|---|
| **Blue: PROJECT** | Picks a project. The open one has a ▸. The screen is two big lists, the projects and the actions |
| **Green: ACTION** | Picks what to do |
| **Yellow: DO IT** | Turn it all the way to YES, or push it, to do it. DELETE takes two pushes |
| **Red: START** | With NEW: **EMPTY**, or a starter: **LO-FI BEAT**, **HOUSE LOOP** or **TRAP SKETCH** |

| Action | What it does |
|---|---|
| **OPEN** | Opens the selected project. The one you were in is kept exactly as it was, and the page reloads with the new one |
| **NEW** | Starts a new project (and keeps the one you were in): empty, or from a starter picked with the red knob. A starter sets the tempo and swing, the key with scale lock on, a keys sound on A1 and a bass on A2, a drum machine beat (already running), a chord progression in ENDLESS (tap the low C to play it) and FOLLOW BASS on A2. LO-FI BEAT: 82 BPM in D minor, soft keys and a swung boom-bap beat. HOUSE LOOP: 124 BPM in A minor, stabs, an offbeat bass and four on the floor. TRAP SKETCH: 140 BPM in C minor, a bell, a gliding sub bass and rolling hats |
| **DUPLICATE** | Makes a copy of the selected project, for trying ideas without losing the original |
| **RENAME** | Opens the naming screen: blue picks a letter, green moves along, yellow renames (push it or turn it to YES, or type the name and press Enter) |
| **DELETE** | Deletes the selected project. You can't delete the one that is open: open another one first |
| **SAVE FILE** | Saves the selected project as a **.web1** file |
| **BACKUP ALL** | Saves every project in one **.web1** file |
| **DEMO SONG** | Makes the demo song in a new project (the one you were in is kept) |
| **LOAD FILE** | Adds the projects from a **.web1** file. Nothing is overwritten: a name that is already taken gets a letter, for example PROJECT 1B. On the hardware, it lists the .web1 files on the USB stick |

Your saved presets and the system settings (time, display) are shared by every project. The **save project** and **load project** buttons under the device save the open project and load a file in one click. A .web1 file keeps the audio at 16 bits and is compressed, so a short song is small; four full tracks of 60 seconds come to at most about 23 MB. Files made on a device with another sample rate are converted when you open them. **reset all** now erases every project.

### Undo: Shift + STOP

Hold **Shift** and press **STOP** (Shift + Enter) to undo the last change, wherever you made it:

- **Sounds and settings:** a knob turn, a preset or engine change, a step or pattern edit, a mixer or FX move, the tempo, a scene. Each knob turn or edit is one step; touching another knob starts a new one.
- **The tape:** a recording (so a take in REPLACE mode can be taken back), LIFT, DROP, Shift + LIFT, CROP, DOUBLE or ERASE.

Press it again to go further back, up to 64 steps. Hold **STOP** and press **PLAY** (Enter held + Space) to **REDO**: it steps forward again. A card says what changed, for example **UNDO · CUTOFF** or **REDO · TAPE**.

The tape keeps only its last change, so an older tape edit can't be undone once you make a new one. Erasing the whole tape (Shift + TAPE) can't be undone. Switching slot, kit, octave or mode, the system settings and your saved presets aren't part of undo.

## 14. Your first song in 10 steps

**Before you start:** if you are in the DEMO SONG project (the card that shows when you press TAPE names the project), start a new one so you record on an empty tape: in tape mode press **Shift + 7**, turn the green knob to **NEW** and push the yellow knob (or turn it to YES). The demo stays in its own project. Turn the red knob to a starter (LO-FI BEAT, HOUSE LOOP or TRAP SKETCH) if you want drums, bass and chords ready to play over; the steps below start from an empty tape.

1. Press **TEMPO** (**`**) and set the BPM with the blue knob. Turn the green knob to **1 BAR** count-in, then press TEMPO again to close the screen.
2. Press **X** for drums and pick a kit with **1**. Press **C** for tape and **B** to select track 1.
3. Press **R**. After the count-in, play a beat on the keys for a few bars, then press **Enter**.
4. Press **Enter** twice to rewind, then press **3** in tape mode to loop the first bars.
5. Press **N** to select track 2. Press **Z** for synth, then **Shift + 7** for ACID and play a bassline while recording with **R**. Overlap notes to make them slide.
6. Press **C** and select track 3 with **M**. Press **Z**, then **Shift + 6** for AURORA and record some long chords. If you shaped a sound you like, press **Shift + B** to save it as a preset, type a name and press **Enter**.
7. Press **C** and select track 4 with **,**. Press **Z**, then **Shift + 1** for NEON and record a lead.
8. Press **V** for the mixer and balance the four tracks with the knobs.
9. Press **I**, then switch on DELAY (T3) and REVERB (T4) for space.
10. Click **export tape as wav** to download your song.

**A shortcut for chords and bass:** in step 6, open KEY & CHORDS (Shift + `), press T2 and push MAKE for a progression, then press T3 and pick a slot for the bass. Tap the low C while recording, and the chords and a bass line go onto the track in one take.

**A shortcut for the beat:** in step 3, instead of playing the beat by hand, open the drum machine (**Shift + X**), press **T4** (**,**) for STEPS, tap in a pattern with the keys and turn the red knob (RUN) to **TAPE**. Press **R**: after the count-in the pattern starts exactly on the first beat of the take, and it stops when you press **Enter**. Then turn RUN back to **OFF**, or the drums play again on top of the recorded ones every time the tape rolls. The PATTERN sequencer's RUN (press **=**, then **T2** (**N**)) has the same TAPE setting for a bassline or a riff.

## 15. Troubleshooting

| Problem | Fix |
|---|---|
| A track is silent on playback | It may be muted (key 1–4 lit red in mixer mode) or left out of a solo (keys 5–8). The mixer marks it M or S. |
| The song stops by itself | SONG ON is set and the song's last part has ended (the screen says SONG END). Add parts on SECTIONS → SONG, or press T3 there for SONG OFF. |
| The tape is too short for my song | PROJECTS → TAPE LENGTH: 2, 4 or 6 minutes. |
| My hand-set markers changed | With SONG ON, the song's parts are written as the section markers. Switch SONG OFF to set them by hand. |
| All my tracks keep dipping | The sidechain is on: Shift + MIXER, T2, set SOURCE to OFF. |
| I recorded over something by mistake | Press **Shift + STOP** straight away to undo the take. |
| The PATTERN sequencer or the drum machine is off the beat when I record | Set its **RUN** knob to **TAPE** (PATTERN: red knob; drum machine: red knob on T4 STEPS) and record with a count-in (press TEMPO, green knob: COUNT-IN): it starts with the tape, on the first beat of the take. With RUN ON it keeps playing in time with the bars too. |
| The synths menu only lists 16 synths | That list is your 16 slots. Turn the **yellow knob** (ENGINE) and the list shows all 39 engines; the one you stop on plays in the slot you are on. If the screen never says ENGINE …/38, reload the page to get the latest version. |
| I want my work on another computer | Open PROJECTS (Shift + 7 in tape mode), choose **BACKUP ALL**, and load the file there with **load project**. |
| A key plays a different note, or a whole chord | KEY & CHORDS is on. Open it with Shift + TEMPO and set SCALE and CHORD to OFF. |
| No sound | Click the device or press a key first, since browsers need a click before audio can play. Check the volume knob and the MIXER levels. |
| TALK makes no sound | TALK only plays while its SOURCE makes sound. With MIC, allow the microphone when the browser asks and speak; with TRACK 1–4, play the tape where that track has audio. The screen says which it is waiting for. |
| A BOW or REED note jumps up an octave | At extreme settings (a very light bow right by the bridge, or BREATH at OVER) the note can jump to its octave, as a real string or flute does. Move PRESSURE, POSITION or BREATH back a little. |
| Keys don't play | Click the page so it has keyboard focus, and make sure no text field is selected. |
| Recording is silent | Check REC LVL (tape mode: the yellow gauge, and its live meter should move when you play) and that the right track is selected. With count-in on, recording starts after the clicks. |
| The screen goes black after a while | SCREEN SLEEP is on in the system menu (Shift + 8 in tape mode, DISPLAY). Any key or knob wakes it. |
| The screen looks dim | Turn BRIGHTNESS up in the system menu (DISPLAY). |
| REC blinks but nothing records | ADVANCED REC (Shift + REC) is set to start ON SOUND or on the NEXT BAR. Play louder or lower the THRESHOLD, wait for the bar, or set START back to KEY. |
| Recording wipes what was already on the track | KEEP OLD in ADVANCED REC is below 100%. Turn it back up to overdub. |
| Recording stops by itself | AUTO STOP is on in ADVANCED REC. Set it to OFF. |
| Microphone or MIDI doesn't work | Serve the page from `localhost` or HTTPS, and use Chrome or Edge for MIDI. |
| The letter keys type instead of playing notes | The SAVE PRESET screen is open. Press **Esc** to close it, or **Enter** to save. |
| Crackles | Close other heavy tabs. Very big chords on NEON or HOOVER use the most CPU. The system menu's CPU section shows the audio load and dropouts. |
| Fewer notes sound than I play | The device is busy, so the AUTO voice limit is holding back. Close other tabs, or set VOICE LIMIT in the system menu (CPU). |
| A bass plays along by itself | FOLLOW BASS is on. Open KEY & CHORDS (Shift + `), press T3 and set SLOT to OFF. |
| Pressing T1 opened the sampler | Pressing T1 on the T1 page opens the SAMPLER. Press T1 on its EDIT page to go back. |
| Some steps only play now and then | They have a CHANCE below 100% or a condition (1 OF 2, FILL…). Hold the step, turn CHANCE up, or hold Shift and set COND to ALWAYS. |
| ← and → don't bend the pitch | The PATTERN sequencer is on screen: there the arrows pick the step. Close the sequencer screen to bend. |
| My recording plays on top of the demo song | You are in the DEMO SONG project, where all four tracks are already used. Start a new project: Shift + 7 in tape mode, then NEW. |
| The tour is waiting and won't go on | Each step waits for the key or knob it points at (it blinks red). Use it, or press Shift + STOP to end the tour (during the tour, Shift + STOP ends it rather than undoing). |
| A tip covers the bottom of the screen | Tips go away after a few seconds, and each one only shows once. SYSTEM → DISPLAY → TIPS turns them off. |
| I want a fresh start | Click **reset all**. |

## 16. On the KESSA-ONE hardware

KESSA-ONE is also designed as a physical instrument: a Raspberry Pi Compute Module 5 runs this same app on a 4.3" screen, with real keys, clicking knobs, a speaker and a battery. The [build guide](https://vatskyone.github.io/effective-barnacle/web1-3d.html) has the 3D model, the parts, the wiring and the software setup. Everything in this guide works the same on the device, with these extras:

- **It starts in your last project.** Switch it on and KESSA-ONE opens where you left off, with the sound ready and no click needed. The very first time, it makes the demo song and starts the guided tour, whose steps light up the keys to press.
- **The knobs click.** One click is one step, and pressing a knob pushes it (see [Knob clicks and pushes](#knob-clicks-and-pushes)).
- **Battery.** When the charge drops below 15%, a card with its name in yellow warns you. SYSTEM → BATTERY shows the level, the charging state and the cell voltage.
- **Turning off.** Choose SYSTEM → BATTERY → **POWER OFF** and push the yellow knob twice: KESSA-ONE saves everything, shows SAVED, and shuts down. Then slide the switch to OFF. The switch on its own cuts the power at once, so use POWER OFF first.
- **Clock and timezone.** TIME and TIMEZONE in the system menu set the device's own clock.
- **USB stick.** WAV exports, stems, SAVE FILE and BACKUP ALL go to the KS-1 folder on the stick when one is in. PROJECTS → LOAD FILE lists the .web1 files on it, and SYSTEM → STORAGE → LOAD SAMPLE FROM USB loads a sample (WAV, MP3, AIFF or FLAC) into the synth slot you were on. Choose STORAGE → EJECT USB before you pull it out.
- **Line in.** The IN jack records like the microphone: set INPUT to LINE IN in advanced REC (Shift + REC, then Shift + red knob).
- **Updates.** SYSTEM → ABOUT → CHECK FOR UPDATE, then INSTALL UPDATE (two pushes, needs Wi-Fi). KESSA-ONE restarts with the new version and keeps your work.
- **The CPU section** of the system menu shows how hard the device is working, and the AUTO voice limit keeps the sound clean when it is busy.
