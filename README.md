# AEshaper

Lightweight, native Adobe After Effects shape generators written in ExtendScript (JSX).

## First tool: Radial Shape Generator

`generators/Radial_Shape_Generator.jsx` generates a center circle and configurable annular segments in the **active composition**.

- Segment count: 2–60 (default 6)
- Outer diameter: 860 px
- Center diameter: 320 px
- Angular gap: 3°
- Gap around center: 5 px
- Independent, named native shape layers ready for use as alpha track mattes
- No images, animation, external dependencies, or background processes

### Run in After Effects 2024

1. Open After Effects and select a composition (try an empty 1920 × 1080 test comp).
2. Choose **File → Scripts → Run Script File...**
3. Select `generators/Radial_Shape_Generator.jsx`.
4. Enter the shape dimensions and click **Generate**.

The output is immediately editable in AE. A single undo group covers the generated layers.

### Development workflow

Clone the repository:

```powershell
git clone https://github.com/Nyaw1212/AEshaper.git
cd AEshaper
```

Open it in VS Code. Git tracks scripts and docs; After Effects project (`.aep`) files and media should normally stay outside this repository.

For execution directly from VS Code, use the **Adobe ExtendScript Debugger** extension with an After Effects launch configuration. Test the script manually in After Effects first.

### Roadmap

- [x] Radial shapes generator
- [ ] Native dockable ScriptUI panel with generator buttons
- [ ] Additional timeline and matte shape generators
- [ ] VS Code debugger configuration

> Status: Initial script has been statically reviewed but **not yet tested in an actual AE 2024 session**. Use a test composition before running it in a production project.

## Design goals

- Small RAM/CPU footprint; no external runtime or background server
- Native layers and editable paths
- No alterations to existing timeline layers except new layer creation
- Easy versioning with GitHub
