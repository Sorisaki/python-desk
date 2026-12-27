# Tools for building the game

For whoever builds, lights, scores, checks or measures **The Silent Giant** (`games/silent-giant`), a Windows game in Unreal Engine 5.9 and Blender. It does not have to run in a browser. Search for your need; you don't have to read the whole page:

`grep -niE 'cloth|sway|decal' research/agent-tools.md`, or in PowerShell `Select-String -Path research\agent-tools.md -Pattern 'cloth|sway|decal'`.

"Tried" means it ran on the owner's PC on Dec 24, 2026. Everything else is a candidate, and the row says what is unknown.

## The rule: get the tool

The best version of the game decides the tools, not the shortest list. If software, a plugin, a package or a skill would make the work better or faster, get it and use it. Before you say that something can't be done well, look for the tool that does it.

- **Look in this order:** what the game has, what Unreal and Blender already contain (below, mostly unused), what is free, what is paid.
- **Free, from the publisher, no account:** install it yourself. Pin the version, check the licence, and add a row to the [log](#log).
- **Ask the owner first** when it costs money, needs an account or sign-in, needs administrator rights, runs in the background, or has a licence that would limit selling or sharing the game. Say what it adds that nothing here can.
- **Building your own** is right for a small script that joins two tools. A tailored version of a whole program needs a talk with the owner first: what it saves, how long it takes, and why nothing existing will do.
- **Try it on a real job within the hour.** Keep it if the result is better, and otherwise write down why not, so nobody tries it again.
- **What ships is stricter than what helps us work.** A GPL tool may make a sound or a mesh, but its code can't be linked into the game. Record the licence of every sample, model and texture that goes in.
- **Large things stay out of Git.** They live in `C:\UE\Kit\<tool>` on the owner's PC, and a script in the game's folder fetches them again.
- **Leave permission prompts and safety checks alone.** Downloads are untrusted: a new empty folder for each, and never run a program from a fork.

## What the game already has

All inside the game's folder; its `README.md` has the details. Only the lead runs the engine, one run at a time.

For graphics, use [The view in play](game-levels.md#the-view-in-play) to choose the comparison. Check the dated inventory below against the current project, runtime overrides and the lead's capture before proposing a switch. For sound, pair the measurements with [listening in play](game-music.md#reviewing).

| Need | Use |
| --- | --- |
| Is the physics right? | `bash Tests/all.sh`: the rules in plain C++, without the engine |
| Does it play? | `Tools\run.ps1 -Play -Parts <place>` |
| What does it look like? | `Tools\run.ps1 -Tour` for every place, `-Studio` with `Tools/studio.py` for any view |
| Is it fast enough? | `Tools/speed.py`; `-Tour -Extra '-SgProfile -csvGpuStats'` with `Tools/profile.py` |
| How does it sound? | `Tools\run.ps1 -Listen`, then `Tests/hear.py` |
| Models, textures, sounds | Scripts in `Art/` and `Audio/` |

## Tools to add

| Need | Tool | State |
| --- | --- | --- |
| What went wrong in this log? | `ue_log_digest.py` in `Engine/Extras/AgentTools`; `--baseline` shows only what is new | **Tried.** On its first log it found shadow pages running out, which nobody had noticed. Run it after every tour, play-through and package |
| Did this change alter the picture? | `look/compare.py` in the same folder, or [FLIP](https://github.com/NVlabs/flip) 1.7 (BSD-3) | Self-test passes, FLIP installs. The first needs a few runs of one build, to learn how much pictures differ by chance |
| Unattended runs that hang or show a dialog | `-AgentMode`, `-ExitTimeout`, `-NoProgressTimeout`, `-HangTimeout`; `Extras/AgentTools/Skills/unreal-headless-run` | Not yet in `run.ps1`. The skill also warns about `Start-Process -Wait` and about two runs sharing one Zen data folder. `run.ps1` does both, so far without trouble |
| A build fails, or one file needs a quick compile check | `unreal-build-diagnosis` in `Extras/AgentTools/Skills` | Not tried |
| A crash, or several editors open at once | `ue_crash_triage.py`, `ue_instances.py` in `Extras/AgentTools` | Not tried |
| A smaller download | `unreal-trim` in `Extras/AgentTools/Skills` | For release time |
| Which code is slow? | `ue_trace_top.py`, or Epic's Insights and Perf toolsets for MCP | Script starts; toolsets are experimental |
| Editor work by hand: Niagara, MetaSounds, PCG graphs | Epic's [Unreal MCP](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor), plugin `ModelContextProtocol`, with `Plugins/Experimental/Toolsets`, and the installed `unreal-mcp` skill | Ships with the engine, not switched on. Use it for assets that have no good script route, and keep scripts for the rest |
| Real instruments | [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) (CC0, `SFZ` branch) played by [sfizz](https://github.com/sfztools/sfizz) 1.2.3 (BSD-2) from MIDI | **Tried.** The shore music, same score, with recorded strings, horn and harp: in tune within 12 cents, rendered in under a minute |
| Instruments from beyond the orchestra | [VCSL](https://github.com/sgossner/VCSL) (CC0): thumb pianos, balafon, đàn tranh, frame drum, darbuka, didgeridoo, slit drum and many more, for the same sfizz. More recordings, and how to choose: [Instruments of the world](game-library/instruments.md) | **Tried.** Balafon, đàn tranh, thumb pianos, chimes and others play in the game's sketches and pieces. Many recordings start late or sit off pitch, so measure both and correct them once, in the instrument list. The whole set is about 6 GB; our part is 1.6 GB |
| Mixing and effects | [pedalboard](https://github.com/spotify/pedalboard) 0.9.26 (GPL-3, tool only): filters, compression, reverb, limiting, impulse responses | **Tried** for effects. Its Limiter also raises the level, so measure loudness after it |
| Rich synthetic sound | [Surge XT](https://surge-synth-team.org/surge-xt/) 1.3.4, played from Python by [DawDreamer](https://github.com/DBraun/DawDreamer) (both GPL-3, tools only) | **Tried.** A MIDI note renders without a window. pedalboard could not load the same plugin |
| Is this mix sound? | [librosa](https://librosa.org/) (ISC) for strikes and pitch, [pyloudnorm](https://github.com/csteinmetz1/pyloudnorm) (MIT) for loudness; the game's `Audio/review.py` puts them under the headings of the [review sheet](game-music.md#reviewing) | **Tried.** It found a whistle, crowded low mids and late strikes. It takes a strike for a click unless it is told where the strikes are |
| What would this sound like round the head? | MIT's [KEMAR recordings](https://sound.media.mit.edu/resources/KEMAR.html) (free, credit the authors), in the game's `Audio/around.py` | **Tried** for listening tests on headphones. In the game Steam Audio does it live. Read [when it is worth it](game-music.md#round-the-listener) first |
| Is our orbit right? | [REBOUND](https://rebound.hanno-rein.de/) 5.2.5 (GPL-3, tool only) | **Tried.** After 100 orbits at eccentricity 0.6 its orbit had drifted by about 1e-15, so it can judge ours |
| Other physics by an independent route | SciPy, already in the game's Python environment | In use |
| Real and generated frames, measured from outside | [PresentMon](https://github.com/GameTechDev/PresentMon) 2.6.1 (MIT) | **Tried without administrator rights:** it started but wrote no file. Ask the owner to run it, or to grant the right |
| One frame, pass by pass | [Radeon GPU Profiler](https://gpuopen.com/rgp/) 2.7.1, which lists the RX 9000 series, or [RenderDoc](https://renderdoc.org/builds) 1.47 (MIT) | Not tried |
| AMD's own upscaling and frame generation | [FSR for Unreal](https://gpuopen.com/learn/ue-fsr/) 4.1.2 | Supports 5.3 to 5.8. Look again when 5.9 is listed, or ask the owner whether porting it is worth the time |

## Unreal: what we leave unused

Counted in the game's source on Dec 24, 2026. The game uses Lumen, MegaLights, Nanite tessellation, virtual shadow maps, TSR, volumetric fog, single-layer water and Steam Audio. **It uses none of what follows.** Before you write a shader or an actor for one of these effects, try the engine's own feature. The status is the one in the plugin file or on Epic's page.

| When you want | Reach for | Status and care |
| --- | --- | --- |
| Spray, sparks, spores, embers, silt that follows the flow | Niagara, which can read a velocity field we compute | Enabled and never used |
| Liquid or smoke that really moves, close up | Niagara Fluids, or simulate once and play it back as a sparse volume | Beta. Heavy: one hero effect per place |
| Plants that bend to current, wind and the player | Dynamic Wind; 5.9 adds forces per plant | Experimental |
| Mist lying in a hollow, a glowing pocket of haze | Local fog volumes | In the engine |
| A cloud, plume or nebula with a shape | Heterogeneous volumes with sparse volume textures; volumetric clouds for skies | In the engine. Measure |
| Wet lines, salt crust, soot, moss, cracks, carvings | Mesh and deferred decals | In the engine. The cheapest detail there is |
| Rocks and props that sit in the ground | Runtime virtual textures, to blend the ground's colour and height into the prop | In the engine |
| Layered matter: wet over stone, wax, skin, pearl, thin films | [Substrate](https://dev.epicgames.com/documentation/unreal-engine/substrate-materials-in-unreal-engine) | Beta. It changes every material, so test on a copy and measure |
| Clean reflections in mirrors and still water | Lumen [hit lighting for reflections](https://dev.epicgames.com/documentation/unreal-engine/lumen-technical-details-in-unreal-engine), front-layer translucency | Costs time per frame. Measure it, and look for a hitch if it is switched while playing |
| Creatures that move like animals | Skeletal meshes with Control Rig, driven by our own equations | In the engine |
| Cloth, weed, ropes, soft bodies | Chaos Cloth; Chaos Flesh | Cloth in the engine, Flesh experimental |
| Growth and scatter that follow rules (shade, damp, slope) | PCG; Procedural Vegetation Editor | PCG in the engine, the editor experimental |
| Sound that answers the physics as it runs | MetaSounds with parameters from the simulation | In the engine |
| Each cave with its own echo, music that ducks and swells | Submix effects, convolution reverb, Audio Modulation, Quartz for timing | In the engine |
| A grade for each place, focus in Contemplate | Post-process colour grading, depth of field, lens effects | In the engine |
| Films and stills of the game | Sequencer with Movie Render Graph; the path tracer as the reference for true light | In the engine |

**Changes in 5.9 that touch us**, from the [release notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes): `r.Shadow.Virtual.ProjectionResolutionScale` and `AsyncProjection` can make virtual shadow maps cheaper, which here means the shore: most cave lights are traced by MegaLights. Custom HLSL nodes have a Preamble for shared helpers. `r.Lumen.HardwareRayTracing` is now the only switch for Lumen's ray tracing. `r.MegaLights.MinSampleWeight` became `r.LightCulling.MinSampleWeight`. Walking over triangle meshes no longer catches on inner edges. Official UE 5.9 performance references for VSM caching and SMRT penumbra clamping (`r.Shadow.Virtual.SMRT.MaxRayAngleFromLight`), Hardware Ray Tracing Inline CPU savings and instance compaction (`r.RayTracing.Scene.CompactInstances`), Lumen Surface Cache vs Hit Lighting on Single Layer Water, and batching `UInstancedStaticMeshComponent` updates are indexed in [Visual design](game-library/visual-design.md) (`node tools/game-library.mjs craft speed`).

## Blender 5.3: what we leave unused

Our 2,165 lines of model scripts build shapes from raw vertices and a few mesh operators. They use no modifiers, no geometry nodes, no baking and no simulation. Everything below runs without a window, and the node names were read from the installed 5.3.1.

| When you want | Reach for |
| --- | --- |
| Shapes that melt together: flowstone, bone, roots, coral | Geometry nodes on SDF grids (`MeshToSDFGrid`, `SDFGridBoolean`, `SDFGridFillet`, `GridToMesh`), or the voxel remesher |
| Wear, dirt and moss where they belong | Bake ambient occlusion, curvature and thickness with Cycles into textures the material reads |
| Fine carving without the triangles | Model it dense, then bake normals and displacement onto the light mesh; Nanite takes the displacement |
| Fluid, smoke or wax frozen at its best moment | The fluid modifier, or our own flow with `GridAdvect` and `GridSolvePoisson`, exported as a mesh or a volume |
| Hanging, folded and tangled things | The cloth and soft body modifiers, or `XPBDSolver` in a simulation zone |
| Feathers, fur, grass, sea-fans | Curves with the hair node assets |
| Clean edges on machines | Bevel and weighted-normal modifiers in place of hand-made bevels |
| Motion for creatures | Armatures, exported with their animation |

## Large helpers from outside

Not needed yet. Raise them with the owner when a scene calls for one: Houdini for erosion and large simulations, a dedicated real-time smoke and fire tool, a paid orchestral library, a motion or texture library. First show what the free route reached and where it stops.

## Security

- An MCP server runs with this account's rights. Epic's own runs inside the editor, so give each editor its own port and close it after use.
- Third-party Unreal and Blender MCP servers can run any code. Epic's server and our Blender scripts already cover the need.
- A downloaded `.uasset`, `.blend` or plugin can hold code. Open Blender files with auto-run scripts off, and read a plugin's source before you build it.

## Log

Add a row when another agent will rely on the tool.

| Date | Tool and version | Source | For what | Where it is and how to remove it |
| --- | --- | --- | --- | --- |
| 2026-12-24 | `tools/game-library.mjs` (built) | This repository | Index, checks, idea cards and offline texts for the reference library | `tools/game-library.mjs` and its Checks step; remove both |
| 2026-12-24 | sfizz 1.2.3 and VSCO 2 CE (`SFZ` branch) | GitHub `sfztools/sfizz`, `sgossner/VSCO-2-CE` | Real instruments for the score | `C:\UE\Kit\sfizz`, `C:\UE\Kit\vsco` (2 GB); delete the folders |
| 2026-12-24 | Surge XT 1.3.4 | GitHub `surge-synthesizer/releases-xt` | Synthetic sounds for the score | `C:\UE\Kit\surge`; delete the folder |
| 2026-12-24 | VCSL (part) | GitHub `sgossner/VCSL` | Instruments from beyond the orchestra | `C:\UE\Kit\vcsl` (1.6 GB); delete the folder |
| 2026-12-24 | KEMAR head recordings | MIT Media Lab | 3D listening tests; not shipped | `C:\UE\Kit\hrtf`; delete the folder |
| 2026-12-24 | librosa 1.0.1, pyloudnorm 0.2.0, DawDreamer 0.9.0, pedalboard 0.9.26 | PyPI | Making and measuring the score | `C:\UE\Kit\audio\env`; delete the folder |
| 2026-12-24 | PresentMon 2.6.1 | GitHub `GameTechDev/PresentMon` | Frame rates measured from outside | `C:\UE\Kit\presentmon`; delete the folder |
