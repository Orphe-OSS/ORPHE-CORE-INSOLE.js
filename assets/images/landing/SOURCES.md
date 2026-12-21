# Landing image sources

Every input comes from an ORPHE repository; no image was downloaded from elsewhere. Source prefixes:

- `ORPHE-CORE.js/`: Orphe-OSS/ORPHE-CORE.js at 395d5b3 (the ORPHE-CORE.js landing page, #167).
- `site/`: this repository, branch `feat/site-renewal` (ORPHE photos and manual figures).
- `EXAMPLE/`: Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE, branch `fix/devtest-gallery`.

The workshop video stills on the page are not stored here: they load from YouTube (`i.ytimg.com`), as on the ORPHE-CORE.js landing page.
 Raster resizing uses Pillow LANCZOS; JPEG quality 84. Small original example GIFs are preserved byte-for-byte.

| Local file | Repository / source | Bytes | Processing |
|---|---|---:|---|
| `orphe-core-3-front.jpg` | `ORPHE-CORE.js/images/product/orphe-core-3-front.jpg` | 17385 | Resized once from original, max 800px wide |
| `shoelace-mount-on-shoe.webp` | `ORPHE-CORE.js/images/shoelace-mount-on-shoe.webp` | 192666 | Resized once from original, max 1000px wide |
| `led_blinking.still.jpg` | `ORPHE-CORE.js/images/led_blinking.gif` | 19001 | Reduced-motion first frame |
| `led_blinking.gif` | `ORPHE-CORE.js/images/led_blinking.gif` | 881135 | 300px wide, 64-color animated GIF from original |
| `ws-tmu2025.jpg` | `ORPHE-CORE.js/examples/_thumbnails/ws-tmu2025.png` | 66926 | Resized once from original, max 800px wide |
| `insole-pair.jpg` | `site/assets/images/site/photo/insole-pair.jpg` | 54047 | Resized once from original, max 1000px wide |
| `pressure-placement-insl1-1.jpg` | `site/assets/images/manual/pressure-placement-insl1-1.jpg` | 64868 | Resized once from original, max 1000px wide |
| `screen-sample-data.jpg` | `site/assets/images/site/home/screen-sample-data.jpg` | 89768 | Resized once from original, max 1000px wide |
| `examples/game-super-hurdle.jpg` | `EXAMPLE/_thumbnails/super-hurdle.png` | 89153 | Resized once from original, max 800px wide |
| `examples/game-super-start.jpg` | `EXAMPLE/_thumbnails/super-start.png` | 80233 | Resized once from original, max 800px wide |
| `examples/game-super-relay.jpg` | `EXAMPLE/_thumbnails/super-relay.png` | 80139 | Resized once from original, max 800px wide |
| `examples/game-super-jump.jpg` | `EXAMPLE/_thumbnails/super-jump.png` | 85369 | Resized once from original, max 800px wide |
| `examples/game-hurdle.jpg` | `EXAMPLE/_thumbnails/hurdle-110m.png` | 41077 | Resized once from original, max 800px wide |
| `examples/game-super-pingpong.jpg` | `EXAMPLE/_thumbnails/super-pingpong.png` | 58824 | Resized once from original, max 800px wide |
| `examples/udon.jpg` | `EXAMPLE/_thumbnails/udon.png` | 47738 | Resized once from original, max 800px wide |
| `examples/game-ddr.jpg` | `EXAMPLE/_thumbnails/ddr.png` | 15923 | Resized once from original, max 800px wide |
| `examples/game-boxing.jpg` | `EXAMPLE/_thumbnails/boxing.png` | 25279 | Resized once from original, max 800px wide |
| `examples/game-pingpong.jpg` | `EXAMPLE/_thumbnails/pingpong.png` | 29218 | Resized once from original, max 800px wide |
| `examples/moveyourfeet.jpg` | `EXAMPLE/_thumbnails/move-your-feet.png` | 25704 | Resized once from original, max 800px wide |
| `examples/drum_test.jpg` | `EXAMPLE/_thumbnails/drum.png` | 27304 | Resized once from original, max 800px wide |
| `examples/terminal.jpg` | `EXAMPLE/_thumbnails/insole-terminal.jpg` | 15895 | Resized once from original, max 800px wide |
| `examples/sensor-dashboard.still.jpg` | `EXAMPLE/SENSOR-DASHBOARD/data-viewer.gif` | 52556 | Reduced-motion first frame |
| `examples/sensor-dashboard.gif` | `EXAMPLE/SENSOR-DASHBOARD/data-viewer.gif` | 1401802 | Copied unchanged |
| `examples/visualize.jpg` | `EXAMPLE/_thumbnails/visualize.png` | 17898 | Resized once from original, max 800px wide |
| `examples/foot-angle.jpg` | `EXAMPLE/_thumbnails/foot-angle.png` | 28931 | Resized once from original, max 800px wide |
| `examples/pronation.jpg` | `EXAMPLE/_thumbnails/pronation.png` | 44089 | Resized once from original, max 800px wide |
| `examples/airwalker.jpg` | `EXAMPLE/_thumbnails/airwalker.png` | 26080 | Resized once from original, max 800px wide |
| `examples/pose.jpg` | `EXAMPLE/_thumbnails/pose.png` | 30627 | Resized once from original, max 800px wide |
| `examples/oh1.jpg` | `EXAMPLE/_thumbnails/oh1.png` | 26621 | Resized once from original, max 800px wide |
| `examples/sensor-calibration.jpg` | `EXAMPLE/_thumbnails/sensor-calibration.png` | 49272 | Resized once from original, max 800px wide |
| `examples/showcase.jpg` | `EXAMPLE/_thumbnails/insole-showcase.jpg` | 22858 | Resized once from original, max 800px wide |
| `examples/gait-report.svg` | `EXAMPLE/_thumbnails/insole-gait-report.svg` | 6040 | Copied unchanged |
| `examples/balance-sway.jpg` | `EXAMPLE/_thumbnails/insole-balance-sway.jpg` | 40081 | Resized once from original, max 800px wide |
| `examples/balance-tuner.jpg` | `EXAMPLE/_thumbnails/insole-balance-tuner.jpg` | 27281 | Resized once from original, max 800px wide |
| `examples/music-shoe.jpg` | `EXAMPLE/_thumbnails/insole-music-shoe.jpg` | 29572 | Resized once from original, max 800px wide |
| `examples/hula-motion-sonifier.jpg` | `EXAMPLE/_thumbnails/insole-hula-motion-sonifier.jpg` | 36436 | Resized once from original, max 800px wide |
| `examples/light.still.jpg` | `EXAMPLE/LIGHT/teaser.gif` | 70528 | Reduced-motion first frame |
| `examples/light.gif` | `EXAMPLE/LIGHT/teaser.gif` | 1973464 | Copied unchanged |
| `examples/motion-basics.jpg` | `EXAMPLE/_thumbnails/motion-basics.png` | 44066 | Resized once from original, max 800px wide |
| `examples/coretoolkit-starter.jpg` | `EXAMPLE/_thumbnails/coretoolkit-starter.png` | 28137 | Resized once from original, max 800px wide |
| `examples/calibrated-pressure.svg` | `EXAMPLE/_thumbnails/insole-calibrated-pressure.svg` | 2684 | Copied unchanged |
| `examples/step-analysis.svg` | `EXAMPLE/_thumbnails/insole-step-analysis.svg` | 3989 | Copied unchanged |
| `examples/gesture-demo.jpg` | `EXAMPLE/_thumbnails/gesture-demo.png` | 14247 | Resized once from original, max 800px wide |

`favicon.svg`: authored wrapper around the first two ORPHE logo paths already embedded in the reference generator.
