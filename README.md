# Gregg’s IGCSE CS Playground

An English-language collection of interactive demonstrations for the Cambridge IGCSE Computer Science 0478 syllabus (2026–2028).

**Live site:** [https://nic98.github.io/Gregg-s-playground/](https://nic98.github.io/Gregg-s-playground/)

Topic 1.2, _Text, sound and images_, contains eight teacher-led studios:

- **Quality Lab**: four fixed-before/adjustable-after comparisons for sample resolution, sample rate, image resolution and colour depth. Play either sound or A → B at identical gain and duration; compare same-sized pixel images. One slider changes one variable, with raw-data sizes and the multiplier below. **See file-size impact** carries both exact byte counts to File Size Lab through the hash query. Explanations are folded into Teacher notes.
- **File Size Lab**: race two files at equal bandwidth, change a shared deadline to see the required bandwidth, or fill equal-capacity storage. Opens independently with 2 MB and 8 MB examples. Very short or long transfers use a labelled shared scaled clock; displayed theoretical times remain real. No actual network transfer takes place. Decimal MB/Mbps are used, and larger files require more bandwidth only when the transfer time must stay the same.

- **How an image becomes binary**: reveal Pixels, Resolution, Colour codes and Sequence in four stages. Change width and height independently, compare 1–3 bits per pixel, and scan a small bitmap from left to right, top to bottom. Select a pixel or its sequence code to trace the connection. The default `4 × 4 × 2` example stores 32 raw bits (4 bytes). Same-colour pixels share a code. The palette is an indexed-colour teaching model; real formats can store RGB values and include compression and file structures.

- **How sound becomes binary**: a projector-friendly four-stage demo with fixed 8 Hz sampling and 4 bits per sample. Step through Capture, Sample, Quantise and Encode, auto-play the stages, and select a sample to trace its measurement into a binary code. The default example is `7.8 → 8 → 1000`. Capture hides all ticks and grids, Sample introduces time guides, and Quantise adds the 16 amplitude levels.

- **UTF-16 Keyboard**: type hex code units using a large keypad or physical keyboard, preview Chinese characters, and press Enter to compose a message. Includes 27 lookup entries and five practice phrases. Start with `8F93 → 输`, then try `4F60 597D 4E16 754C → 你好世界`. Surrogate pairs such as `D83D DE00 → 😀` are an explicit extension; the lab never claims all characters use only 16 bits. This is an in-page teaching keyboard, not an installed system input method.

- **Binary Post Office**: enter a message, trace a character through its code to a binary sequence, flip individual bits and inspect the received text. ASCII and Unicode are the syllabus focus. Windows-1252, UTF-8 and UTF-16LE make the real encoding choices explicit; UTF implementation details are extension material. ASCII shows 7-bit codes separately from typical 8-bit file storage.
- **Sound Sampling Studio**: inspect regular samples, quantised amplitude levels and binary codes. Compare reference/digital playback, select a sample with arrow keys, or record a three-second clip locally. Blind Listening hides randomised A/B settings until the teacher reveals them. Rate, sample resolution and equal-size trials use the same source, duration, fixed gain and speed. No scoring or persistence.
- **Pixel Bead Simulator**: uses a Mona Lisa bead image to help learners explore:

- one bead as one pixel;
- image resolution as pixel dimensions and total pixel count;
- colour depth as bits used to represent each pixel’s colour;
- the way resolution and colour depth affect fidelity; and
- theoretical raw image size: `width × height × bits per pixel`.

The size shown in the lab is raw, uncompressed pixel data. Real PNG and JPEG files also include file structures and may use compression, metadata, palettes and transparency.

Topic 1.1, _Number systems_, contains two additional live studios:

- **Hexadecimal in action**: trigger fictional device errors and consult a codebook; mix `#RRGGBB` web colours using editable hex values and RGB sliders; select six-byte MAC addresses; inspect the eight groups of a 128-bit IPv6 address. Every example has a selectable hex-digit-to-four-bit inspector. IPv4 is explicitly distinguished as dotted denary. No device scanning or network requests are made.
- **Why hexadecimal?**: switch a 32-bit value between binary and hex, find a one-bit transcription error, fit more 16-bit values on a fixed character display, and compare hex-to-binary lookup with denary division by two. Display savings are not described as data compression. The examples preserve leading zeros and make prefixes, spaces and separator exclusions explicit.

All error codes and MAC addresses are fictional. IPv6 uses the `2001:db8::/32` documentation range and the IPv4 example uses TEST-NET-1. RGB examples use six-digit colour notation without alpha. Shortened IPv6 notation is a contextual extension, not a separate required conversion exercise.

Topic 1.3, _Data storage and compression_, now includes **Memory Size Lab**:

- **Unit ladder**: choose IEC or denary, then unpack each unit from b/B through EiB/EB. One byte is always 8 bits; subsequent steps use 1,024 or 1,000. The 1,024-cell board leaves 24 spaces empty for denary units.
- **b ≠ B**: flip the eight bits in one byte. Its unsigned value changes, but the storage size remains 8 b = 1 B.
- **Same storage**: enter 0–1,024 whole units and compare decimal and IEC labels for the exact same capacity. Presets include 1 TB, 1 TiB, 1 EiB and 8 bits. BigInt preserves exact counts above JavaScript's safe-integer range; ≈ identifies rounded ratios. PiB/EiB and PB/EB are marked as extensions in the folded teacher notes.

## Transmission Lab

Topic 2.1, _Types and methods of data transmission_, includes **Transmission Lab**:

- **Mix & send**: combine serial/parallel with simplex/half-duplex/full-duplex. Send either editable byte or both; pause, step or replay the shared teaching clock.
- **Serial vs parallel**: compare the same byte at the same per-lane rate. Enable illustrative timing skew and crosstalk, or click a trade-off to replay its evidence. Skew preserves lane identity; the explicit interference example flips b3.
- **Direction modes**: three synchronised serial links show no reply, waiting for a reply, and simultaneous replies. Everyday analogies describe direction only.

Sending slots exclude protocol overhead and real propagation delay. Distance and faults are deterministic teaching illustrations, not physical cable limits or measured error probabilities. Logical duplex paths do not specify a universal physical-wire arrangement. No new dependencies or test suites were added for this lab.

## Packet Switching Lab

Topic 2.1 also includes **Packet Switching Lab**, an eight-step guided email journey: split, add headers, add a trailer, send, route, check, request again and reassemble. Follow four numbered packets over a four-router network, compare arrival order with reconstructed order, and inspect each header, payload and checksum.

Use **Next step** to animate one stage, **Play all** for the whole journey, or pause, go back and replay. Three deterministic scenarios show clean delivery, a missing packet, and a damaged packet (the default). Only packet 3 fails on its first attempt; only that packet is retransmitted. The restored message preserves every original space.

This is a simplified syllabus packet model, not an implementation of IP or TCP. End systems split/check/reassemble; routers forward packets along available routes. The trailer contains an ASCII byte-sum checksum modulo 256, not CRC. Retransmission illustrates a reliable-delivery mechanism associated with Topic 2.2; packet switching alone does not guarantee it. Timings and timeout are illustrative. No new dependencies or test suites were added.

## Storage Lab

Topic 3.3, _Data storage_, has three entry points into one lab. Write and read `1010` on a magnetic hard disk, a floating-gate SSD and a recordable optical disc. Select a track and sector, cut power to the flash cells, or follow the laser and reflection sensor. The animations illustrate mechanisms, so their durations cannot be used to compare device speeds.

Use **Next step** to stop after each action or **Play all** for a complete write and read. The SSD sequence includes a power cycle. Changing tabs pauses the previous device and keeps its progress until you leave the lab or reload the page.

## Run locally

Requirements: Node.js 22.13 or later and npm.

```bash
npm ci
npm run dev
```

Vite prints the local address. The project is configured with the GitHub Pages base path `/Gregg-s-playground/`.

## Quality checks

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

The unit suite covers image-size maths, binary codes, crop boundaries, area averaging, deterministic palette generation, OKLab colour matching, high-DPI canvas rendering and drag grouping. The browser suite covers routes, default metrics, guided presets, 8×8 and 64×64 boards, the 256-colour palette, inspecting, painting, undo/redo, restore/reset, keyboard use, mobile navigation and image-load failure.

## Routes

The site uses hash routing so every activity works on static GitHub Pages hosting.

- `#/` — full syllabus catalogue
- `#/topics/1-data-representation/1-1-number-systems` — Topic 1.1
- `#/topics/1-data-representation/1-1-number-systems/hexadecimal-in-action` — Hexadecimal in action
- `#/topics/1-data-representation/1-1-number-systems/why-hexadecimal` — Why hexadecimal?
- `#/topics/1-data-representation/1-2-text-sound-images` — Topic 1.2
- `#/topics/1-data-representation/1-3-data-storage-compression` — Topic 1.3
- `#/topics/1-data-representation/1-3-data-storage-compression/memory-size-lab` — Memory Size Lab
- `#/topics/1-data-representation/1-2-text-sound-images/quality-lab` — Quality Lab
- `#/topics/1-data-representation/1-2-text-sound-images/file-size-lab` — File Size Lab
- `#/topics/1-data-representation/1-2-text-sound-images/how-image-becomes-binary` — How an image becomes binary
- `#/topics/1-data-representation/1-2-text-sound-images/pixel-bead-simulator` — Pixel Bead Simulator
- `#/topics/1-data-representation/1-2-text-sound-images/binary-post-office` — Binary Post Office
- `#/topics/1-data-representation/1-2-text-sound-images/sound-sampling-studio` — Sound Sampling Studio
- `#/topics/1-data-representation/1-2-text-sound-images/how-sound-becomes-binary` — How sound becomes binary
- `#/topics/1-data-representation/1-2-text-sound-images/utf16-keyboard` — UTF-16 Keyboard
- `#/topics/2-data-transmission/2-1-types-and-methods` — Topic 2.1
- `#/topics/2-data-transmission/2-1-types-and-methods/transmission-lab` — Transmission Lab
- `#/topics/2-data-transmission/2-1-types-and-methods/packet-switching-lab` — Packet Switching Lab
- `#/topics/3-hardware/3-3-data-storage` — Topic 3.3
- `#/topics/3-hardware/3-3-data-storage/storage-lab?device=hdd` — Hard disk drive
- `#/topics/3-hardware/3-3-data-storage/storage-lab?device=ssd` — Solid-state drive
- `#/topics/3-hardware/3-3-data-storage/storage-lab?device=optical` — Optical disc

## Teaching sound with a blind comparison

1. Use a comfortable speaker volume. Open **Blind listening**, choose **Sample rate**, play A and B, and ask learners to describe the missing high-frequency detail. Reveal the settings afterwards.
2. Choose **Sample resolution**. The fading notes make the error from 4-bit quantisation audible; 16-bit audio stays cleaner. This is deliberately a strong contrast, not a promise that all bit depths can be distinguished by ear.
3. Choose **Same size** to compare `16,000 × 4` with `8,000 × 8`: both use 64,000 bits per second. Discuss the trade-off instead of choosing a universal winner.
4. Return to Explore and connect what learners heard to sample spacing, amplitude levels and the binary sequence. For mono audio: `sample rate × seconds × bits per sample` gives theoretical raw bits.

Built-in signals are deterministic 48 kHz synthetic clips. Lower-rate versions use a windowed-sinc low-pass filter before sampling; quantisation uses unsigned endpoint-uniform levels with dithering disabled. Playback uses Web Audio at the represented rate, not slowed-down playback. Browser microphone input has already been digitised by hardware, so reprocessing it is an ADC teaching model, not access to an analogue signal. Microphone access requires localhost or HTTPS and explicit permission. Tracks are released on completion, cancellation or navigation. Unsupported/denied microphones leave the built-in examples usable. Blind trials deliberately use the curated built-in sources so the contrast is repeatable.

## Add a future demonstration

1. Add or update the topic/subsection in `src/data/syllabus.ts`, including its status and route.
2. Add the new page in `src/pages/`.
3. Register the route in `src/App.tsx`.
4. For Topic 1.2, add a `studioDemos` registry entry; for Topic 1.1, add a `numberDemos` entry. Their launch cards and focus-shell routing use the registry automatically. For other subsections, add a launch card and include its registry in `allDemos`. Pass the appropriate section identifier to `StudioLayout` for its back link and teaching reference.
5. Add unit or browser coverage for its important teaching interactions.

Shared curriculum navigation and status badges read from the typed syllabus registry, so the catalogue stays consistent as more demonstrations become live.

## Typography licences

The interface self-hosts Bricolage Grotesque Variable and Manrope Variable;
no font CDN is used. Both fonts are distributed under the SIL Open Font
License 1.1. See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and
[`LICENSES/OFL-1.1.txt`](LICENSES/OFL-1.1.txt).

## Image processing used by the simulator

The reference image remains intact on screen. Colour analysis uses the inner crop `(13, 13, 400, 400)` so the white frame does not distort the palette. Transparent pixels are composited onto a fixed background. Every settings change resamples the original crop with area averaging; the result is never generated from an earlier low-resolution board.

Palettes are deterministic, cached per colour depth, independent of output resolution and matched in OKLab colour space without dithering. `baseIndices` and editable `workingIndices` are the board’s source of truth; Canvas is only the renderer.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy-pages.yml` checks formatting, lints, builds and audits every push to `main`, then publishes `dist/` using the official GitHub Pages actions. Unit, browser and screenshot tests do not run on ordinary pushes. To run them deliberately, use **Actions → Deploy to GitHub Pages → Run workflow** and enable **run_tests**; it defaults to off. No special commit-message marker is needed. In the repository settings, choose **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Pull requests run linting, unit tests, a production build and Chromium browser tests before merge.
