import { autoOutline, drawRect, fillPolygon } from './dsl'
import { flattenRamps, luminance, validateStyleContract } from './palette'
import type { StyleContract } from './types'

export interface GameStylePreset { id: string; name: string; styleContract: StyleContract }

function preset(id: string, name: string, perspective: StyleContract['perspective'], outlineRule: StyleContract['outlineRule'],
  lightDirection: StyleContract['lightDirection'], shadingStyle: StyleContract['shadingStyle'], baseTileSize: StyleContract['baseTileSize'],
  promptNotes: string, ramps: Record<string, string[]>): GameStylePreset {
  return { id, name, styleContract: {
    perspective, outlineRule, lightDirection, shadingStyle, baseTileSize, promptNotes,
    ramps: Object.entries(ramps).map(([name, colors]) => ({ id: `${id}-${name.toLowerCase().replace(/\s+/g, '-')}`, name, colors })),
  } }
}

/** Original curated palettes describing visual constraints, without copied game assets. */
export const STYLE_PRESETS: GameStylePreset[] = [
  preset('dark-medieval', 'Dark Medieval 32px', 'top-down-3/4', 'colored-sel-out', 'top-left', 'cel', 32,
    'Build a broad-shouldered, readable 32px silhouette with a narrow waist and clear weapon gap. Keep stone and cloth low in saturation; reserve the brightest bone and ember for focal details. Shade each material with three clustered tones, hue-shifting shadows toward violet. Use the darkest local ramp on the shadow contour and broken lighter edges on the lit side. Work in 1px steps with 2–4px material clusters; avoid isolated noise and smooth gradients.',
    { Iron: ['#171923', '#343a48', '#657080', '#b3bdc8'], Leather: ['#241a22', '#50332e', '#8d5c43', '#c59564'], Moss: ['#182620', '#384c36', '#748052', '#b4ba7b'], Ember: ['#482032', '#9c3d3c', '#e88747', '#ffe0a0'] }),
  preset('cozy-farming', 'Cozy Farming RPG 16px', 'top-down-3/4', 'colored-sel-out', 'top-left', 'cel', 16,
    'Use round 16px silhouettes, oversized hats and hands, and one-pixel gaps between tools and bodies. Maintain warm midtones and soft local contrast; make characters one value step clearer than the ground. Use two or three shades per material with warm highlights and cool green shadows. Outline with the darkest material color rather than black. Favor 2px clusters and a few intentional 1px eyes; no texture dithering at this density.',
    { Soil: ['#4b3037', '#825044', '#b97b56', '#edbb7f'], Meadow: ['#284c43', '#4c8053', '#88b85b', '#d8df89'], Cloth: ['#40466d', '#6c78a9', '#a8b7d2', '#e1e4df'], Petal: ['#7e4266', '#bf6d87', '#efabb0', '#ffe0ca'] }),
  preset('cyberpunk-neon', 'Cyberpunk Neon 32px', 'side-scroller', 'colored-sel-out', 'top-right', 'cel', 32,
    'Cut angular 32px silhouettes with a visible coat hem, boots, and distinct equipment. Keep at least two thirds of the sprite dark navy; isolate cyan and magenta emissive accents for strong value contrast. Use hard two-band cel shading and a thin top-right rim light; emissive pixels are solid clusters with no bloom. Preserve local dark outlines. Limit circuitry to 1px lines separated by 2px dark areas; avoid checkerboard texture.',
    { Night: ['#090c1c', '#1a2040', '#363f63', '#69758d'], Cyan: ['#123849', '#157d91', '#25d4de', '#b3ffef'], Magenta: ['#351332', '#8f236b', '#e657b5', '#ffd0e7'], Chrome: ['#252b43', '#58627a', '#9aa8ba', '#edf5ff'] }),
  preset('game-boy', 'Game Boy Classic 16px', 'top-down', 'none', 'top-left', 'flat', 16,
    'Use exactly four green LCD values and a compact 16px silhouette with readable negative space. Separate foreground from terrain by at least two values. Represent materials through flat value blocks, with the darkest green for eyes and key contour breaks; never introduce black, alpha shading, or extra hues. Use 1px stair steps and 2px body masses. Dither only in broad background areas, never across the face.',
    { Shadow: ['#0f380f', '#306230'], Light: ['#8bac0f', '#9bbc0f'] }),
  preset('nes-retro', 'NES 8-Bit Retro 16px', 'side-scroller', 'black', 'top', 'flat', 16,
    'Design a strong 16px side-view silhouette with a large head, single-pixel limb separations, and an unmistakable facing direction. Use a black contour and at most three nontransparent colors per local character region. Favor flat saturated red, blue, or tan blocks; highlights should be sparse top-edge pixels with no intermediate smoothing. Keep all details on the native 1px grid and avoid gradients, subpixel antialiasing, and high-frequency texture.',
    { Ink: ['#000000'], Brick: ['#881400', '#d82800', '#f87858'], Blue: ['#0000bc', '#0078f8', '#3cbcfc'], Sand: ['#503000', '#c08440', '#fce0a8'] }),
  preset('snes-jrpg', 'SNES 16-Bit JRPG 32px', 'top-down-3/4', 'colored-sel-out', 'top-left', 'cel', 32,
    'Use 32px heroic proportions with an enlarged head and strong hair, cape, and weapon silhouettes. Distinguish walkable ground from actors through value contrast before hue. Apply three or four clustered shades per material with cool shadows and warm top-left highlights; reserve tiny specular pixels for metal. Use colored selective contours and orderly 1-2-3 pixel stair steps. Texture in 2–4px groups, leaving faces clean and readable.',
    { Royal: ['#241c46', '#514074', '#8a6eac', '#cfb8e0'], Gold: ['#604029', '#aa7337', '#e0b34f', '#fff0a0'], Forest: ['#173c38', '#397054', '#77aa68', '#bedb8e'], Skin: ['#70434b', '#b56e68', '#eaa58b', '#ffe0b6'] }),
  preset('gothic-metroidvania', 'Gothic Metroidvania 64px', 'side-scroller', 'colored-sel-out', 'top-left', 'soft', 64,
    'At 64px use a tall, elegant side-view silhouette with separated cape ribbons, boots, and weapon. Keep architectural shadows nearly black while the playable body remains legible at a distance. Build soft shading from four to six discrete clustered tones, never blur; top-left silver highlights define hard edges. Use local darkest outlines in occluded areas. Place 1px ornament only inside larger 4–8px forms and keep contour stair rhythms deliberate.',
    { Slate: ['#10121e', '#292b40', '#494e67', '#7d869c', '#c2cbd7'], Wine: ['#261322', '#59233c', '#963a58', '#cd7982', '#edb5b1'], Moon: ['#223243', '#405b75', '#789cba', '#c8e2ed'], Candle: ['#53382d', '#ad7844', '#e7ba72', '#fff0c7'] }),
  preset('isometric-tactics', 'Isometric Tactics 64px', 'isometric', 'colored-sel-out', 'top-left', 'cel', 64,
    'Construct 64px units and diamond tiles with consistent 2:1 isometric ground edges. Keep heads, weapons, and feet distinct in silhouette and place the contact point at the tile center. Separate top, left, and right planes by clear value bands; the top-left planes are lightest. Use three or four shades per material and dark local outlines at overlaps. Match 2px horizontal runs to 1px rises; avoid perspective drift and fine texture on unit faces.',
    { Steel: ['#253344', '#506479', '#8ca5b8', '#d8e3e4'], Banner: ['#44223d', '#8e3d55', '#cb6c72', '#f2b4a1'], Grass: ['#243b32', '#4b6943', '#8ba262', '#d3d695'], Earth: ['#4a3631', '#81634d', '#b79b6e', '#e5cf9e'] }),
  preset('action-adventure', 'Top-Down Action Adventure 16px', 'top-down-3/4', 'colored-sel-out', 'top-left', 'cel', 16,
    'Make a compact 16px adventurer with a triangular cap, broad tunic, and an open one-pixel weapon gap. Use bright readable actors against quieter terrain and keep the face at least one value above the tunic. Shade in two or three hard clusters, lit from top-left, with colored shadow contours. Use 2px masses for hair and clothing and single pixels only for eyes or blade glints; no smooth ramps or noisy surface marks.',
    { Tunic: ['#184536', '#3f8246', '#86bc55', '#d7e98b'], Skin: ['#75423b', '#c27a51', '#efb77b', '#ffe8b0'], Blade: ['#2c3a59', '#667e9e', '#adc7d5', '#f1faf0'], Earth: ['#4a352c', '#90673d', '#c8a15c', '#ead28a'] }),
  preset('roguelike-dungeon', 'Roguelike Dungeon Crawler 32px', 'top-down', 'black', 'top', 'cel', 32,
    'Use chunky 32px overhead silhouettes with large heads, readable equipment, and a dark gap between limbs. Reserve high contrast and warm accents for threats and loot against cool dungeon stone. Keep one-pixel black outer contours and two-band top-lit shading; show material through cluster shape instead of noise. Use 2–4px feature blocks and isolated 1px glints only at focal points. Maintain a consistent footprint across animation frames.',
    { Ink: ['#000000'], Stone: ['#232336', '#45465b', '#7a7d8e', '#b5bbc0'], Rust: ['#4a232b', '#984437', '#d98245', '#f4c66c'], Spectral: ['#183e42', '#29736c', '#65bca4', '#b8f1c4'] }),
  preset('space-shooter', 'Sci-Fi Space Shooter 32px', 'top-down', 'colored-sel-out', 'top', 'cel', 32,
    'Build a symmetric 32px ship silhouette around a narrow nose, broad wing tips, and visible engine notches. Separate the hull from deep-space backgrounds with light upper planes and a few high-contrast navigation lights. Use crisp three-band metal shading from overhead; cockpit and exhaust occupy dedicated blue and orange ramps. Outline with the darkest hull color. Keep panel lines to 1px and hull plates to 3–6px clusters; avoid random stars inside the sprite.',
    { Hull: ['#1a233b', '#455570', '#879caf', '#d7e7ef'], Engine: ['#56223d', '#b64745', '#f58a4a', '#ffe4a1'], Cockpit: ['#122e60', '#205b9f', '#41a9d1', '#b5f7ef'], Signal: ['#3b214b', '#853d92', '#d680c1', '#ffcdf1'] }),
  preset('chibi-anime', 'Chibi Anime Platformer 32px', 'side-scroller', 'colored-sel-out', 'top-left', 'cel', 32,
    'Use a 32px chibi silhouette with a head nearly half the height, large hair tufts, short legs, and clear hand poses. Keep the face bright and simplify clothing into two contrasting masses. Apply hard two- or three-tone anime shading from top-left; use a single compact hair shine instead of gradients. Outline in deep local purple rather than black. Draw eyes as 1–2px marks and hair locks as 2–4px wedges, with no antialiasing.',
    { Hair: ['#37234d', '#73528e', '#b887c8', '#efd0eb'], Uniform: ['#203b66', '#3972a4', '#73b7d2', '#c7eef0'], Skin: ['#a35f69', '#dc9291', '#f8c1ad', '#ffe7c9'], Ribbon: ['#702d52', '#c34d77', '#f68ea5', '#ffd3d8'] }),
  preset('wasteland', 'Post-Apocalyptic Wasteland 32px', 'top-down-3/4', 'colored-sel-out', 'top-left', 'cel', 32,
    'Give 32px scavengers a hunched silhouette, asymmetric pack, and recognizable tool shapes. Use dusty ochres, gray greens, and rust; reserve clean bright accents for salvage and hazards. Shade worn surfaces in three hard value clusters under top-left light, keeping the outer local contour dark. Texture damage as a few 2–3px chips inside broad forms. Keep 1px scratches sparse and never let noise destroy the silhouette or face contrast.',
    { Dust: ['#3b322e', '#73604a', '#ac946c', '#dcc89b'], Olive: ['#252f29', '#4b5943', '#818e65', '#b8bf8f'], Rust: ['#492c2d', '#864939', '#c0784b', '#e4ad70'], Scrap: ['#252d37', '#52606b', '#8c9c9f', '#c9d2c6'] }),
  preset('steampunk', 'Steampunk Victorian 32px', 'side-scroller', 'colored-sel-out', 'top-left', 'cel', 32,
    'Use a 32px silhouette defined by top hats, coat tails, goggles, and one oversized mechanism. Contrast warm brass fittings against dark teal cloth; keep the face unobstructed. Shade metal with four clustered values and tiny top-left specular accents, while fabric uses two broad bands. Outline with each material’s darkest tone. Suggest gears with 2px teeth and 1px holes only when readable; do not pack every surface with rivets.',
    { Brass: ['#4c302c', '#8e6135', '#c89a4d', '#f3d791'], Teal: ['#162f36', '#2d5860', '#5a9290', '#aad0bb'], Velvet: ['#302036', '#60394f', '#9f6877', '#d4a2a1'], Steam: ['#374652', '#6d8590', '#a9c2c5', '#e4ede2'] }),
  preset('nordic-frost', 'Nordic Viking Frost 32px', 'top-down-3/4', 'colored-sel-out', 'top-right', 'cel', 32,
    'Build sturdy 32px silhouettes with fur shoulders, round shields, and broad axe heads. Keep warm skin and leather readable against blue-white snow; reserve pure light values for frost edges. Apply three-tone top-right lighting, blue shadows, and restrained icy rim highlights. Use dark local outlines where forms overlap. Make fur in 2–3px tufts and metal edges in deliberate 1px runs; avoid white noise and identical values between feet and ground.',
    { Ice: ['#233b5a', '#52769a', '#8ebdd1', '#dcf2ee'], Fur: ['#352f39', '#6c6163', '#a5978c', '#daceb5'], Leather: ['#4b2b30', '#895043', '#c4885e', '#edc58d'], Rune: ['#26335e', '#4b62a3', '#849fe0', '#c5ddff'] }),
  preset('arabian-nights', 'Desert Arabian Nights 32px', 'top-down-3/4', 'colored-sel-out', 'top-right', 'cel', 32,
    'Use flowing 32px silhouettes with arched sleeves, layered robes, and distinct curved weapons. Separate jewel-toned figures from warm sand through value and hue contrast. Shade with three broad top-right-lit clusters; gold receives single-pixel glints while fabric stays matte. Preserve dark indigo or brown selective contours. Represent embroidery in 2px motifs with open spacing, and keep dunes and folds as clean stair-step bands rather than dithering.',
    { Sand: ['#704039', '#b7784c', '#e3b66e', '#ffe2a0'], Indigo: ['#241c50', '#493781', '#8065b7', '#c3a6e2'], Turquoise: ['#17494d', '#2c8581', '#63bdb0', '#b7ebcb'], Gold: ['#67402b', '#b48336', '#ebc557', '#fff1a4'] }),
  preset('pirate', 'Pirate Archipelago 32px', 'top-down-3/4', 'colored-sel-out', 'top-left', 'cel', 32,
    'At 32px emphasize tricorn hats, curved swords, coat tails, and a wide stance. Contrast warm wood and red cloth with quieter turquoise sea; protect the light face from hat shadows. Use three clustered tones under top-left sunlight, with tiny metal glints and broad matte sail highlights. Draw selective dark local outlines and 2–4px wood planks. Keep ropes to clean 1px paths and omit tiny details that interrupt the silhouette.',
    { Wood: ['#482b30', '#89503b', '#c58a52', '#e8c289'], Sea: ['#123b53', '#23748a', '#4eb5b5', '#a3e2d0'], Coat: ['#4e2339', '#94394c', '#d86c6b', '#f2ae96'], Sail: ['#59564c', '#95977e', '#d0d0a8', '#faf0cd'] }),
  preset('eldritch', 'Eldritch Horror 32px', 'top-down-3/4', 'colored-sel-out', 'left', 'soft', 32,
    'Use unsettling 32px silhouettes with uneven tentacle lengths and clear negative spaces between appendages. Keep most values near black; reserve sickly green or lavender light for eyes and focal organs. Build soft left-lit volume using four discrete hue-shifted clusters with no blur, and keep shadow-side contours in the darkest local tone. Use 2–4px organic masses and sparse 1px wet highlights; avoid random speckling and unreadable dark-on-dark edges.',
    { Abyss: ['#0d1320', '#242b3d', '#434d61', '#798295'], Ichor: ['#172b29', '#36594b', '#72936a', '#bed09a'], Flesh: ['#302039', '#64435f', '#9c718b', '#d2afb8'], Eye: ['#49352f', '#9c774a', '#d7bd79', '#f6edbf'] }),
  preset('one-bit', '1-Bit Minimalist Indie 16px', 'side-scroller', 'none', 'top', 'flat', 16,
    'Use only the two supplied ink and paper values, plus transparency, on a strict 16px grid. Express identity through silhouette and at least one-pixel negative spaces; no gray, alpha shading, or extra colors. Keep interior features minimal and high contrast. Lighting is implied by top-facing cutouts rather than intermediate shades. Use deliberate 1px contour steps and 2px solid masses; avoid checkerboard dithering, gradients, and isolated decorative noise.',
    { Ink: ['#10151c'], Paper: ['#f1f3df'] }),
  preset('mountain-platformer', 'Modern Indie Mountain Platformer 32px', 'side-scroller', 'colored-sel-out', 'top-left', 'cel', 32,
    'Use a nimble 32px side-view silhouette with a compact torso, clear running limbs, and a bold flowing hair or scarf mass. Keep warm actor accents distinct from cool mountain scenery using value contrast. Shade with two or three crisp top-left-lit clusters and selective purple-blue shadow contours. Build rock planes in broad 4–6px shapes; reserve 1px marks for eyes and snow sparkle. Avoid gradients and preserve consistent pixel density across character and terrain.',
    { Alpine: ['#25345e', '#496997', '#7fa9c8', '#cce4e9'], Hair: ['#612d4b', '#b34b5b', '#e67d70', '#ffc2a0'], Jacket: ['#203e56', '#347c91', '#69b9bd', '#b4e5d4'], Rock: ['#3a304f', '#695778', '#a48ca3', '#d6bfce'] }),
  preset('fantasy-rts', 'High-Fantasy RTS 128px', 'isometric', 'colored-sel-out', 'top-left', 'soft', 128,
    'Design 128px RTS units with exaggerated faction silhouettes: large shoulder plates, banners, and weapons readable at quarter scale. Keep team-color cloth and the face at higher contrast than terrain. Respect 2:1 isometric ground axes and a shared foot pivot. Shade curved armor using five discrete top-left-lit clusters, with broad plane separation and compact gold speculars. Use 4–12px construction masses, 2px ornaments, and 1px edge accents only; never add antialiasing or photographic texture.',
    { Armor: ['#18243a', '#354966', '#637e9a', '#9db7ca', '#e0edf1'], Team: ['#371d4c', '#6e377c', '#a85aab', '#d993d2', '#f7ceea'], Gold: ['#56362e', '#906034', '#c59242', '#e9c267', '#fff0b0'], Earth: ['#24382d', '#4d6540', '#80965c', '#b4c17e', '#e1dfa6'] }),
]

/** A 16x16 character standing on a tile; all bytes reference this contract. */
export function generateStylePreviewPixels(styleContract: StyleContract): Uint8Array {
  validateStyleContract(styleContract)
  const palette = flattenRamps(styleContract.ramps)
  const materialRamps = styleContract.ramps.filter(ramp => ramp.colors.length > 1)
  const bodyRamp = materialRamps[0] ?? styleContract.ramps[0]
  const groundRamp = materialRamps.at(-1) ?? styleContract.ramps.at(-1)!
  const indicesFor = (id: string) => {
    const indices: number[] = []
    for (let i = 1; i <= 255; i++) if (palette.getRampForIndex(i)?.ramp.id === id) indices.push(i)
    return indices.sort((a, b) => palette.getRampForIndex(a)!.colorOffset - palette.getRampForIndex(b)!.colorOffset)
  }
  const bodyIndices = indicesFor(bodyRamp.id); const groundIndices = indicesFor(groundRamp.id)
  let ground: Uint8Array = new Uint8Array(256); let body: Uint8Array = new Uint8Array(256)
  if (styleContract.perspective === 'isometric') {
    ground = fillPolygon(ground, 16, 16, [{ x: 1, y: 13 }, { x: 8, y: 10 }, { x: 15, y: 13 }, { x: 8, y: 16 }], groundIndices.at(-1)!)
  } else ground = drawRect(ground, 16, 16, { x: 2, y: 13, w: 12, h: 2 }, groundIndices.at(-1)!, true)
  const side = styleContract.perspective === 'side-scroller'
  body = drawRect(body, 16, 16, { x: side ? 7 : 6, y: 3, w: 4, h: 4 }, bodyIndices.at(-1)!, true)
  body = drawRect(body, 16, 16, { x: 6, y: 7, w: 4, h: 4 }, bodyIndices.at(-1)!, true)
  body = drawRect(body, 16, 16, { x: 5, y: 8, w: 1, h: 3 }, bodyIndices.at(-1)!, true)
  body = drawRect(body, 16, 16, { x: 10, y: 8, w: 1, h: side ? 2 : 3 }, bodyIndices.at(-1)!, true)
  body = drawRect(body, 16, 16, { x: 6, y: 11, w: 1, h: 2 }, bodyIndices.at(-1)!, true)
  body = drawRect(body, 16, 16, { x: 9, y: 11, w: 1, h: 2 }, bodyIndices.at(-1)!, true)
  const light: Record<StyleContract['lightDirection'], readonly [number, number]> = {
    'top-left': [-1, -1], top: [0, -1], 'top-right': [1, -1], left: [-1, 0], right: [1, 0],
  }
  const [lx, ly] = light[styleContract.lightDirection]
  const shade = (buffer: Uint8Array, indices: number[], centerX: number, centerY: number, scaleX: number, scaleY: number) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!buffer[y * 16 + x]) continue
      const dot = ((x - centerX) / scaleX * lx + (y - centerY) / scaleY * ly) / Math.max(1, Math.abs(lx) + Math.abs(ly))
      const level = Math.max(0, Math.min(1, 0.5 + dot * 0.5))
      const stepped = styleContract.shadingStyle === 'flat' ? 0.65 : styleContract.shadingStyle === 'cel' ? (level > 0.6 ? 1 : level > 0.3 ? 0.55 : 0.15) : level
      // Keep the darkest tone available for contours when a ramp has >2 colors.
      const minimum = indices.length > 2 ? 1 : 0
      buffer[y * 16 + x] = indices[minimum + Math.round(stepped * (indices.length - 1 - minimum))]
    }
  }
  shade(ground, groundIndices, 7.5, 13, 6, 2)
  shade(body, bodyIndices, 7.5, 7, 3, 5)
  if (styleContract.outlineRule !== 'none') {
    let black = 1
    for (let i = 1; i <= 255; i++) {
      if (palette.colors[i] && (palette.colors[black] === null || luminance(palette.rgba[i]) < luminance(palette.rgba[black]))) black = i
    }
    const options = { mode: styleContract.outlineRule, colorIndex: black, palette }
    ground = autoOutline(ground, 16, 16, options)
    body = autoOutline(body, 16, 16, options)
  }
  for (let i = 0; i < 256; i++) if (body[i]) ground[i] = body[i]
  return ground
}
