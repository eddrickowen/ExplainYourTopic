# YouTube Explainer Studio — Full-Environment 3D Cutaway & Hybrid Engine

A complete, agent-executable repository for generating **YouTube-grade animated explainer videos** in code using `Three.js` + `SVG` + `GSAP` + `Playwright` + `FFmpeg`.

## Install Skills & Quick Start for AI Agents

If you are an AI coding agent (Gemini, Claude Code, Cursor, Codex, etc.) given this repository URL, follow these 3 steps in order:

### 1. Install the Skills from `skills/`
Import or copy both self-contained skill folders (each includes a valid `SKILL.md` with YAML frontmatter):
- **`skills/full-3d-cutaway/`** — Style 3 Universal Full-Environment 3D Cutaway foundation skill (recommended default).
- **`skills/explainer-3d-diorama/`** — Floating 3D diorama miniature skill (`assets/template/` + `assets/sample/` included).

For local CLI agents (e.g., Claude Code / Cursor):
```bash
mkdir -p ~/.claude/skills
cp -r skills/full-3d-cutaway ~/.claude/skills/
cp -r skills/explainer-3d-diorama ~/.claude/skills/
```
For platforms with a built-in Skills Manager (e.g., Gemini), import `skills/full-3d-cutaway/SKILL.md` and `skills/explainer-3d-diorama/` directly.

### 2. Bootstrap the Portable Engine
```bash
chmod +x setup.sh
./setup.sh
```
This installs Node dependencies in `engine/`, installs Playwright Chromium, and checks for `ffmpeg` and `python3`.

### 3. Produce Any New Video (Phase 0 → Phase 5)
1. Copy the verified reference template:
   ```bash
   mkdir -p projects
   cp -r templates/style3-full-3d-cutaway projects/<topic>
   ```
2. Strictly follow **`guides/full-3d-cutaway-explainer-guide-v1.md`** from **Phase 0** (Logic, Scale, Habitat & Flush-Contact Audit) through **Phase 5** (Multi-Timestamp `--stills` QA Gate & Self-Correction).
3. Run the Phase 5 QA still gate before any full render:
   ```bash
   node engine/render.js projects/<topic> --scale 0.6667 --stills 2.20,9.55,14.50,14.85,16.90
   ```
4. Once all 6 QA checks pass, run the full 24 fps render + FFmpeg cinema finishing pass (see commands below).

---

## Repository Structure

```text
youtube-explainer-studio/
├── skills/                                    # Direct-import AI agent skills (valid SKILL.md YAML frontmatter)
│   ├── full-3d-cutaway/
│   │   └── SKILL.md                           # Style 3 Universal Foundation Skill
│   └── explainer-3d-diorama/
│       ├── SKILL.md                           # 3D Diorama Miniature Skill
│       └── assets/                            # Starter template & sample diorama scenes
├── guides/                                    # Agent-executable production specs (Phase 0 -> Phase 5)
│   ├── full-3d-cutaway-explainer-guide-v1.md  # Style 3: Universal Full-Environment 3D Cutaway (Recommended)
│   ├── hybrid-3d-into-2d-guide-v1.md          # Style 2: Cel-Shaded 3D-into-2D Hybrid
│   └── kurzgesagt-multilayer-guide-v3-beta.md # Style 1: Multi-Layer 2D Vector Cutaway
├── engine/                                    # Portable frame-by-frame renderer, audio mixer & QA tools
│   ├── render.js                              # Headless Chromium frame-by-frame WebGL + SVG renderer
│   ├── make.sh                                # End-to-end build helper
│   ├── lib/explainer.js                       # Deterministic seekable timeline & word-sync runtime
│   ├── audio/sound.py                         # Procedural music + SFX + -15 LUFS loudness mixer
│   ├── audio/tts.py                           # Voiceover synthesis & word-timestamp alignment
│   └── qa/analyze_video.py                    # Frame/motion/loudness QA analyzer
├── templates/                                 # Verified working reference scenes (copy to start any new video)
│   ├── style3-full-3d-cutaway/                # Full-environment 3D cutaway + 3D Scanner Drone + flush soil bed
│   ├── style2-hybrid-3d-2d/                   # Cel-shaded 3D-into-2D hybrid reference
│   └── style1-ortho-2d/                       # Pure 2D orthographic cutaway reference
├── README.md
├── .gitignore
└── setup.sh                                   # One-command dependency setup
```

## Render Commands

### Verify Template with Phase 5 Still QA Gate
```bash
node engine/render.js templates/style3-full-3d-cutaway --scale 0.6667 --stills 2.20,9.55,14.50,14.85,16.90
```

### Render Full 24 fps Video + Cinema Finishing Pass
```bash
node engine/render.js templates/style3-full-3d-cutaway --scale 0.6667 --fps 24 --workers 3 --crf 16 --out raw.mp4

VF="split[base][hi];[hi]lutyuv=y='if(gt(val,188),(val-188)*3.0,0)':u=128:v=128,gblur=sigma=14[bloom];\
[base][bloom]blend=all_mode=screen:all_opacity=0.22,\
colorbalance=rs=-0.02:gs=-0.01:bs=0.05:rm=0.01:gm=0.00:bm=0.02:rh=0.00:gh=0.01:bh=0.02,\
eq=contrast=1.06:saturation=1.12:brightness=0.01,noise=alls=4:allf=t+u"

ffmpeg -y -i raw.mp4 -vf "$VF" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart final.mp4
```

## Choosing a Production Style

| Style | Guide | Template | Best For |
|---|---|---|---|
| **Style 3: Full 3D Cutaway** *(Recommended)* | `guides/full-3d-cutaway-explainer-guide-v1.md` | `templates/style3-full-3d-cutaway/` | Edge-to-edge 5-layer 3D worlds, 1-take camera, 3D Scanner Drone, engineering/science/nature cutaways |
| **Style 2: Hybrid 3D-into-2D** | `guides/hybrid-3d-into-2d-guide-v1.md` | `templates/style2-hybrid-3d-2d/` | Cel-shaded 3D hero geometry blended with bold 2D graphic overlays |
| **Style 1: Multi-Layer 2D** | `guides/kurzgesagt-multilayer-guide-v3-beta.md` | `templates/style1-ortho-2d/` | Crisp orthographic flat-vector SVG cutaways and infographics |
