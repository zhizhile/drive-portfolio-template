# Third-party notices

The 3D world is derived from [Bruno Simon's folio-2025](https://github.com/brunosimon/folio-2025). Copyright (c) 2025 Bruno Simon. The complete MIT notice is retained in [license.md](license.md) and shipped with the website in `licenses/Bruno-Simon-MIT.md`. The author and source links remain visible in the portfolio interface.

## Included music and omitted effects

Kounine's `Sudo.mp3`, `Boy.mp3`, and `Baguira.mp3` remain in `static/sounds/musics/`, together with the upstream CC0 1.0 Universal dedication. [Upstream music license](https://github.com/brunosimon/folio-2025/blob/main/static/sounds/musics/license.md).

Other upstream audio effects were omitted because the supplied files did not carry separate redistribution permission. Their original filenames include stock-library identifiers such as `GENHD1-01372`, `BW.49824`, and the named Mountain Audio recordings. [EXCLUDED_AUDIO.md](EXCLUDED_AUDIO.md) records the exact omitted filenames. The game retains its event callbacks without loading those files; the CC0 music playlist is unaffected.

## Fonts

Pally is provided by [Fontshare](https://www.fontshare.com/fonts/pally) under its [font license terms](https://www.fontshare.com/licenses). Pally font binaries are not included in this repository. The original regular, medium, and bold appearance is loaded from Fontshare's official CDN, using URLs returned by [its CSS endpoint](https://api.fontshare.com/v2/css?f[]=pally@400,500,700&display=swap). The font faces use `font-display: swap`; rendering does not wait for this service.

Amatic SC and Nunito remain loaded from the existing Google Fonts stylesheet. Helvetiker glyph data retained in the landing-area source includes its original MAGENTA font permission and copyright notice.

## JavaScript and decoder libraries

The exact dependency versions are locked in `package-lock.json`. Included license copies are in `static/licenses/` and are copied to the published `licenses/` directory.

| Library | Version | License |
| --- | --- | --- |
| Three.js | 0.187.0 | MIT |
| Rapier 3D | 0.19.3 | Apache-2.0 |
| Howler.js | 2.2.4 | MIT |
| GSAP | 3.15.1 | [GSAP Standard No Charge License](https://gsap.com/community/standard-license/), not MIT |
| camera-controls | 3.1.2 | MIT |
| msgpack-lite | 0.2.2 | MIT |
| normalize-wheel | 1.0.1 | BSD-3-Clause |
| stats-gl | 4.2.3 | MIT |
| tweakpane | 4.0.5 | MIT |
| @tweakpane/plugin-camerakit | 0.3.0 | MIT |
| @tweakpane/plugin-essentials | 0.2.1 | MIT |
| emoji-regex | 11.0.0 | MIT |
| uuid | 14.0.3 | MIT |
| Draco decoder | upstream bundled runtime | [Apache-2.0](https://github.com/google/draco/blob/main/LICENSE) |
| Basis Universal transcoder | upstream bundled runtime | [Apache-2.0](https://github.com/BinomialLLC/basis_universal/blob/master/LICENSE) |

