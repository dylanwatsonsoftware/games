# Charlie's Beastmaster Game — design reference

## Creative origin

The initial prompt and hand-drawn image are the human creative inputs to
this game. Preserve their original wording, spelling, and drawing when they
are available. Use them as the reference for future changes.

### Original source material

- [Original prompt and family additions](original-prompt.txt) preserves the
  text supplied by the user, including its spelling and punctuation.
- [Original drawing](original-drawing.png) is the image supplied by the user.
  The file is copied unchanged from the supplied attachment.

The prompt and drawing are the creative anchor. Keep these files unchanged.
Put any transcription, interpretation or later artwork in separate files
with clear provenance. The drawing is an example of what the aesthetic
*could* look like, as the prompt says. Preserve its course sequence and
visual cues as references for the Classic Arena.

### Reading the original drawing

The drawing shows a side-on course above water, a character, jump arcs,
a CHRAMP, a climbing section, a SINKING TOOB, a treadmill and a BRIG.
The warning about the water and the character portraits are part of its
visual language. This description is an interpretation. Refer to the image
for the original marks and spelling.

### Jungle vine drawing

[Jungle vine drawing](jungle-vines-original.jpg) is the additional drawing
supplied by the user. Preserve the image unchanged. The accompanying idea
calls for swinging across vines without falling, climbing up and down, and
grabbing the next vine. Vines have different lengths. Gripping too high
reduces the swing and can leave the next vine out of reach.

### Underwater concept

The underwater level is the hardest new biome. The player swims underwater,
visits air stations for free refills, and regains normal speed with more air.
Triangles continue to award points.

- Place visible air stations along a swim route with enough air to reach the
  next station at low speed. Give a clear low air warning.
- Let a refill restore air and normal swim speed. Show the air meter and
  next station direction. Make a missed refill recoverable where possible.
- Teach vine grip height in a safe jungle section. Lower grips have a larger
  swing arc. Let players climb and descend, release, and grab the next vine.
  Show the next reachable grip and leave safe recovery platforms.
- Underwater can combine learned navigation and timing skills. Tune air
  use and station spacing with playtesting, especially on touch controls.

The [concept preview](../biome-preview.html) illustrates these ideas.

## Existing visual language

The current reference implementation is `../index.html`, especially
`generatePixelTextures`, `createStadiumBackdrop`, `createWaterHazard` and
the Round 1 branch of `buildCourse`. Preserve its pixel art, dark industrial
stadium, bright warning colours, water hazard, chunky platforms, character
silhouettes and readable course signs. Round 1 stays the Classic Arena.
Keep its layout, scenery, obstacle names and introductory pacing intact
unless the creator explicitly requests a change.

Future biomes can change scenery and materials while retaining the same
pixel scale, recognizable silhouettes, and clear hazard and landing cues.
Introduce new rules after Round 1.

## Creator spelling and names

Treat these strings as intentional game vocabulary. Preserve their spelling
in signs, menus, documentation and new content. Capitalization may follow
the existing screen or sign style.

| In-game name | Meaning |
| --- | --- |
| CHRAMP | Spring launch pad |
| MEGA CHRAMP! | Larger launch pad |
| JUMP / CLIME | Climbing section and touch control label |
| SINKING TOOB | Sinking drum obstacle |
| JUMP / BRIG | Bridge section |
| TREADMILL | Moving belt |
| SWINGING HAMMER! | Swinging obstacle |
| BOUNCE PAD! | Bounce obstacle |
| LASER GATE! | Timed gate |
| MOVING FERRY! | Moving platform |
| THRUSTER | Speed points pickup |

This list reflects strings in the current implementation. Add new names
with the creator's input. Avoid automatic spelling correction of these
strings. Accessible descriptions can explain the mechanic in ordinary
language while the visible name stays intact.

## Proposed progression

Round 1 remains unchanged. Later rounds can introduce jungle, ice, volcanic
and sky scenery in the same visual language. Teach each new mechanic on
a safe deck before combining it with familiar obstacles.

### Triangle-assisted jumps

The original prompt specifies triangles worth 5 points on touch. The current triangles are collectible points. A triangle that grants an
extra jump would be a **new mechanic** requiring explicit visual and
physics behavior. Proposed design

1. Keep ordinary collectible triangles unchanged.
2. Introduce a clearly marked jump triangle that grants one airborne jump
   when collected. Show a brief glow and a jump-charge indicator.
3. Allow the player to press jump again while airborne to spend the charge.
   Require a fresh press, and support the existing touch jump control.
4. Teach it over a short gap with a safe landing and an optional route.
   Later, place the jump triangle over a wider gap so the extra jump is
   needed. Make it reachable from the takeoff deck without spending a charge.
5. Reset the charge on landing or a wipeout. Avoid chaining charges until
   the mechanic has been playtested.

An alternative is a triangle that bounces the player on contact. That
would change the timing and controls, so choose and playtest one behavior
before building required gaps.

### Difficulty targets

| Stage | Proposed change |
| --- | --- |
| Round 1 | Preserve the original Classic Arena. |
| Round 2 | Introduce one optional jump triangle over a safe gap. |
| Rounds 3–4 | Require one extra jump on a clearly marked crossing, then vary its height. |
| Rounds 5–6 | Widen selected gaps modestly and add a moving landing deck. |
| Rounds 7–10 | Combine familiar mechanics in short sections separated by safe decks. |
| Rounds 11–12 | Introduce Underwater as the hardest new biome. Teach air stations and speed recovery before adding longer swims. |
| Round 13+ | Vary seeded section order and triangle placement within tested reach limits. Mix familiar biome rules gradually. |

### Underwater scoring

Air stations are free. The original scoring still awards 5 points per
triangle, plus points for two Mega Thrusters and time. Air has no cost.

### Implementation

Course rules live in the `BeastmasterBiomes` section of `../index.html`. Round 1 keeps its Classic Arena
course. Rounds 3–12 introduce Jungle, Snow, Lava, Sky and Underwater in pairs.
Round 13 onward cycles through these biomes. Every fourth later round can
feature a climbing challenge, sprint or obstacle finale, with Underwater
taking precedence for its swimming rules.

The difficulty and timing values are initial tuning choices, pending playtesting. Measure the player's
horizontal reach and jump arc at normal speed and with the extra jump.
Place the triangle inside the first arc and the landing inside the second,
with a margin for input latency and mobile controls. Increase gap width
or tighten timing one at a time. Cap required gaps at a comfortably
repeatable distance. Keep a safe retry route and avoid requiring a
triangle that has already been collected after a failed attempt.
