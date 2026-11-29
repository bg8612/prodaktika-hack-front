# Hero foreground stars

These transparent PNGs are renders of the original source model, not recreated illustrations.

- Model: https://cdn.itmo.ru/edita/3d/models/simple/shapes/10.glb
- Source settings: the saved ITMO.STARS HTML, `other3d` block `block1152242049`.
- Renderer: Three.js 0.186.0, orthographic camera, ACES filmic tone mapping, white environment, ambient and directional intensity 10.
- Yellow: `#ffc85c`; blue: `#3c86fe`.
- Euler XYZ rotations, degrees:
  - yellow-left: `-16.04281826366305, 24.36844788241226, -16.615776058793873`
  - blue-right: `10.313240312354818, -32.65859432245693, -16.329297161228464`
  - yellow-top: `44.79488534391605, -22.241176686390272, -11.120588343195136`

`scripts/render-star-assets.cjs` exports these assets using the original model and official Three.js modules staged in `dist/original-chunks`. The application only uses the PNGs through LeCodes `UIImage`; it does not depend on Three.js or React.

Placement measurements come from the supplied 1363 × 696 reference crop, normalized by 1.25 and anchored to the existing hero title. The source 3D layer is desktop-only, so the foreground stars appear at the existing desktop breakpoint (1200 px). Existing blurred background stars remain in the background image.
