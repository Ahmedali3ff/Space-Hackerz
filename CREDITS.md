# Asset credits

| File | What | Source | Licence |
| --- | --- | --- | --- |
| public/assets/real/astronaut.glb | Astronaut 3D model (static mesh, ~745 KB) | NASA 3D Resources, "Astronaut" by DigitalSpace Corporation. Page: https://science.nasa.gov/3d-resources/astronaut/ . Repo: https://github.com/nasa/NASA-3D-Resources | NASA 3D Resources describes its assets as free and without copyright; NASA should be acknowledged as the source. NASA media guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/ . No NASA endorsement is implied. |
| public/assets/real/earth-2k.jpg | Earth day map 2048x1024 (~450 KB) | Solar System Scope textures, via Wikimedia Commons: https://commons.wikimedia.org/wiki/File:Solarsystemscope_texture_2k_earth_daymap.jpg . Site: https://www.solarsystemscope.com/textures/ | Creative Commons Attribution 4.0 (CC BY 4.0). Credit: Solar System Scope. Unmodified. |

Everything else in the game (terrain, planet fallbacks, other models) is generated in code.

Usage in the game
- astronaut.glb: lazy loaded on Medium and High quality for the Engineer and Scientist crew. Low quality, a failed load, or loading in progress shows the code-built astronaut instead. Draco decoder files (three.js, MIT) are in public/assets/real/draco/.
- earth-2k.jpg: Earth in the moon sky on Medium and High. Low quality or a failed load uses the code-generated Earth.
- The model is a single static pose (no rig), so the real astronauts bob and sway but do not swing their arms.
