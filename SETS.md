# SETS.md — *The Bridge That Walks Away*

One complete set sheet per physical location (modeled to `realistic-environments-template.md`).

## Set 1: London Paddington Basin & Grand Union Canal (`S1`, `S2`, `S3`, `S4`, `S6`, `S7`)
- **Story Role:** Dense, lived-in London canal basin contrasting 19th-century Victorian red-brick industrial heritage against sleek 21st-century steel-and-glass architecture — showcasing **Heatherwick Studio's Rolling Bridge** spanning a `9.2 m` canal inlet.
- **Five Dressing Layers:**
  1. **Foreground:** Weathered Yorkstone/granite cobblestone plaza with radial fan pattern, recessed cast-iron drainage grates, wrought-iron railings with spear finials, cast-iron mooring bollards wrapped in coiled hemp rope, timber slatted benches, outdoor bistro tables with teacups & striped umbrella, oak cargo barrels, terracotta flower planters, vintage red London **K6 telephone booth**, hydraulic control kiosk.
  2. **Midground Hero:**
     - **The Rolling Bridge** (`12 m × 1.4 m`, 8 articulated triangular S355 steel Warren-truss segments, individual hardwood deck planks, 14 extending chrome hydraulic rams, stainless pivot pins, collapsing upper two-part links, tension-cable handrails, concrete abutment pads).
     - **2 Detailed British Narrowboats** (*ROSE & CROWN* racing green moving boat; *OXFORD BELLE* burgundy moored boat) with painted coach stripes, brass portholes, wooden pigeon-box skylights, rooftop flower planters, brass stove chimney puffing smoke, tiller arms, bow headlamps.
     - **3D Canal Swan Mascot** with arched neck, wing feathers, orange beak, leaving tiny water V-ripples.
  3. **Architectural Walls / Buildings (360° Enclosure — ZERO plain boxes!):**
     - **North-West Victorian Red-Brick Warehouse (`"GRAND UNION WHARF · 1884"`):** 4 storeys, chamfered stone plinth, recessed arched multi-pane cast-iron windows (warm glowing interior panes), stone keystones & sills, timber cargo loading doors on each floor, projecting iron cathead pulley hoist with hanging rope & hook, copper/iron downpipes with hopper heads, dentil brick cornice, pitched Welsh slate roof with ridge caps, dormer skylight windows, multi-pot terracotta chimneys, glowing wall coach lanterns.
     - **North-East Red-Brick Corner Pub & Café (`"THE IRON OCTAGON"`):** 3 storeys, shopfront bay windows, scalloped burgundy-cream striped canvas awning on wrought-iron scroll brackets, gold-lettered fascia board, sash windows with white mullions & overflowing flower boxes, slate mansard roof, parapet coping.
     - **Back-Left Modern Paddington Glass Office Tower:** 9-storey stepped curtain-wall tower with aluminum vertical mullions & horizontal floor-slab spandrels, varied sky/warm interior office glazing, double-height colonnade lobby with warm golden light, sky-garden terrace planters, rooftop mechanical penthouse, HVAC chillers, comms mast & red aviation beacon.
     - **Far-Side Warehouse & Opposite Quay Buildings:** Yellow London stock-brick wharf warehouse, arched railway train-shed roof silhouette, distant brick chimney stacks & harbor crane silhouette receding into atmospheric haze.
  4. **Animated Water:** Reflective canal basin with multi-octave vertex ripples, subtle dark emerald-slate tint (`#1A3D44`), stone ashlar quay walls with wet dark mossy tide band, hanging black rubber fender tires, submerged vertical canal ladders, boat wake foam V-lines.
  5. **Nature & Moving Air:** Multi-cluster branching **London Plane trees** (irregular textured canopies + bark trunks + wrought-iron tree grates!), drifting layered cumulus clouds, soft chimney smoke curls, hydraulic steam mist burst on activation, swaying lantern warmth at golden hour.

- **Lighting Moods:**
  - `S1` (Crisp Morning): Side-lit `#FFF2D8` sun, `#8C98FF` / `#6A588C` violet hemi fill, elongated 3D character shadows across cobbles.
  - `S2–S3` (London Daylight): Clear cool-warm daylight, balanced contrast so red brick, brass trim, and racing-green narrowboat pop cleanly.
  - `S4B` (Afternoon Lift): Slightly warmer side-sun sweeping along the steel trusses and gleaming chrome pistons.
  - `S6` (Archival): Vintage B&W high-contrast film conversion inside `#EDEBD6` museum cream border.
  - `S7` (Golden-Hour Sunset Finale): Low backlit `#FFAD5C` sun disc, `#4A3364` violet-amber sky gradient, **all Victorian streetlamps, coach lanterns, pub windows, phone booth & narrowboat headlamp glowing brightly** with bloom halos!

## Set 2: Glossy Checkered Workshop Analogy Cutaway (`S5A`)
- **Story Role:** Instant everyday physical proof — pushing hydraulic fluid from a syringe extends the top edge of a hinged wooden caterpillar, forcing the flat strip to curl upward into an octagon.
- **Signature Feature:** **Real planar mirror reflection** on `workshopFloor` (`LightPost floors={['workshopFloor']}`), glossy cream/slate checkerboard tile (`#EDE5D5` / `#475261`, `roughness 0.18`).
- **Dressing:** Subway-tile backsplash wall, timber wainscoting, heavy oak workbench with vise & tiny wrench/blueprint props, warm brass industrial dome pendant lamp overhead (`pointLight` + glowing bulb), **giant clear-glass & brass hydraulic syringe** with glowing golden oil plunger pushing fluid through a curved translucent tube into an **8-segment hinged hardwood caterpillar toy** that curls in real time!

## Set 3: Blueprint Cyan X-Ray Studio (`S5B`)
- **Story Role:** Technical cutaway revealing all **14 concealed chrome hydraulic rams** hidden inside the balustrade stanchions and the exact triangle-opening force vectors.
- **Dressing:** Deep blueprint navy `#081726`, glowing `#56C2D7` cyan drafting grid floor, translucent wireframe **8-segment Rolling Bridge mid-curl**, gleaming **chrome extending pistons**, luminous **golden `#F6C84C` pressurized hydraulic hoses**, **#63D584 emerald UP curl arrows** vs **#F95D4D coral tension bars**.

## Effect Sheet (Physical Events)
| Event | Time | Layers |
|---|---|---|
| Chimney smoke puffs | Continuous | Wispy rising spheres drifting downwind from narrowboat brass flue & warehouse chimneys |
| Canal ripples & swan wake | Continuous | Sinusoidal water vertex wave + dual V-foam trails behind narrowboat & swan |
| Hydraulic lever pull | `24.2–25.0s` | `ENGINEER` wind-up + pull (`act()`) + brass lever rotation + glowing indicator flip (red→green) |
| Hydraulic hiss & steam flash | `26.5–27.0s` | `#FDEDD6 → #F6E6D0 → #E6D9C2` 15-frame steam-flash wipe + `+16 dB` hydraulic hiss |
| 8-Segment Octagon Curl | `26.8–32.2s` | Smooth cubic ease kinematics (`curl 0.0 → 1.0`), 14 chrome pistons extending, top links folding |
| Workshop Syringe Pump | `34.2–39.2s` | Plunger compresses → golden fluid pulses down tube → wooden caterpillar curls `0 → 1` |
| Narrowboat Grand Passage | `51.0–58.0s` | *ROSE & CROWN* + swan glide smoothly through open canal gap under curled octagon! |
