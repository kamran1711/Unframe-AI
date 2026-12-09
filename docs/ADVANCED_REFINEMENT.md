# Advanced Post-Processing: OpenCV Color Correction & Texture Refinement

**DeclutterList AI** incorporates two specialized post-processing stages immediately following neural inpainting (LaMa). These stages bridge the gap between deep learning generative inpainting and physical listing photo realism.

---

## 1. Complete Architecture Pipeline

```
Original Room Photograph
        │
        ▼
Grounding DINO Tiny (Zero-Shot Clutter Detection)
        │
        ▼
SAM 2 / GrabCut (Pixel-Level Segmentation Mask)
        │
        ▼
OpenCV Mask Processing (Shadow Absorption & Dilation)
        │
        ▼
Stage 1: LaMa Neural Inpainting (Context-Aware Background Reconstruction)
        │
        ▼
Stage 2: OpenCV LAB Color Correction (Localized Illumination Calibration)
        │
        ▼
Stage 3: Advanced Texture Refinement (Surface-Aware Grain & Continuity)
        │
        ▼
Final Listing-Ready Reconstructed Image (100% Architectural Preservation)
```

---

## 2. Module 1: OpenCV LAB Color Correction (`backend/services/color_correction.py`)

### Problem Addressed
Neural inpainters evaluate local context but can exhibit slight exposure, luminance, or color warmth shifts relative to the surrounding real floor or wall. When a cardboard box is removed from a hardwood floor, the filled area can appear slightly brighter, darker, or discolored.

### Mathematical & Algorithmic Formulation
1. **LAB Color Space Transformation:**
   $$\text{BGR} \xrightarrow{\text{cv2.cvtColor}} \text{CIE L*a*b*}$$
   * **L\* (Lightness):** Decoupled from color information (0 to 100 / 0 to 255 in OpenCV).
   * **a\* (Green–Red axis):** Color opponent channel.
   * **b\* (Blue–Yellow axis):** Color opponent channel.
   This prevents brightness adjustments from corrupting color hue.

2. **Surrounding Reference Ring:**
   For each connected clutter component $C_k$, an elliptical morphological dilation generates a reference boundary ring $R_k$ (width 15–40 px depending on object area):
   $$R_k = \left(\text{Dilate}(C_k, K) \setminus C_k\right)$$
   All masked pixels are strictly excluded from the reference ring statistics.

3. **Controlled Reinhard Statistical Alignment:**
   Computes mean $\mu_{\text{bg}}$ and standard deviation $\sigma_{\text{bg}}$ from the real surrounding background ring, and $\mu_{\text{inp}}, \sigma_{\text{inp}}$ from the reconstructed patch:
   $$I_{\text{target}} = (I_{\text{inp}} - \mu_{\text{inp}}) \times \text{clamp}\left(\frac{\sigma_{\text{bg}}}{\sigma_{\text{inp}} + \epsilon}, 0.65, 1.45\right) + \mu_{\text{bg}}$$
   The clamping ensures contrast is neither flattened nor artificially blown out.

4. **Strength Interpolation:**
   $$I_{\text{corrected}} = (1 - s) \cdot I_{\text{inp}} + s \cdot I_{\text{target}}, \quad s \in [0.0, 1.0]$$
   Default: $s = 0.30$ (conservative, natural alignment).

5. **Boundary Distance-Transform Feathering:**
   Euclidean distance transform ($\text{cv2.distanceTransform}$) provides a seamless 6-pixel transition zone along the component perimeter, eliminating hard seams.

6. **Strict Conservation:**
   $$\text{Output}[M == 0] = \text{Original}[M == 0]$$
   Guarantees 0.0 deviation on any unmasked pixel.

---

## 3. Module 2: Advanced Texture Refinement (`backend/services/texture_refinement.py`)

### Problem Addressed
Neural inpainting can output smooth, "plastic" fills that lack the high-frequency physical textures of the room (e.g. wood plank grain, tile grout lines, wall plaster texture, or camera sensor grain).

### Features & Algorithms

#### A. Texture & Gradient Analysis
Extracts four quantitative texture descriptors from the surrounding background:
* **Grayscale Variance:** Measure of surface roughness / energy: $\sigma^2 = \frac{1}{N}\sum(I - \mu)^2$.
* **Sobel Gradients ($G_x, G_y$):** Measures horizontal and vertical directional forces.
* **Directional Dominance Ratio:** $\frac{\max(\overline{|G_x|}, \overline{|G_y|})}{\min(\overline{|G_x|}, \overline{|G_y|}) + \epsilon}$.
* **Canny Edge Density:** Ratio of strong structural edge pixels across the region.

#### B. Surface Categories
| Category | Classification Trigger | Refinement Strategy |
|---|---|---|
| `wooden_floor` | $\text{DirRatio} > 1.75$ and $\text{GradMag} > 12$ | Directional anisotropic high-pass filter along the wood grain axis. Prevents broken floor lines. |
| `tiles` | $\text{EdgeDensity} > 0.07$, orthogonal lines | Contrast preservation of grid boundaries and tile transitions using `cv2.detailEnhance`. |
| `wall` | $\text{Variance} < 80$ and $\text{GradMag} < 10$ | Micro-plaster noise synthesis matching optical camera PSF to prevent smooth plastic appearance. |
| `fabric` | $\text{Variance} > 200$, isotropic | Laplacian micro-weave texture injection for carpet, rugs, and upholstery. |
| `general` | Default / balanced surfaces | Multi-band unsharp frequency enhancement. |

#### C. Conservative Safety Fallback Rule
If the variance of the refined patch exceeds $4 \times \sigma^2_{\text{bg}}$ or if candidate patch similarity is low, the engine automatically **retains the previous stage result**, preventing degradation.

---

## 4. Quality Control Metrics & Intermediate Outputs

Every inpainting execution records quantitative quality metrics:
* **CIE $\Delta E$ Before vs After:**
  $$\Delta E = \sqrt{(\Delta L^*)^2 + (\Delta a^*)^2 + (\Delta b^*)^2}$$
  Quantifies boundary color match improvement as a percentage.
* **Texture Consistency Ratio:** Ratio of reconstructed surface variance to real background variance ($1.0\times$ represents perfect continuity).
* **Detected Surface Category:** The automatically classified surface or user override.
* **Stage Timing Breakdown:** High-resolution execution seconds for LaMa, Color Correction, and Texture Refinement.

### Intermediate Storage Artifacts
Intermediate artifacts are saved for inspection:
* `outputs/original_<id>.png`: Original photo
* `outputs/mask_<id>.png`: Refined binary mask
* `outputs/lama_output_<id>.png`: Stage 1 neural inpaint
* `outputs/color_corrected_<id>.png`: Stage 2 LAB color-corrected
* `outputs/texture_refined_<id>.png`: Stage 3 surface-refined
* `outputs/cleaned_<id>.png`: Final listing photo

---

## 5. Frontend Controls

The React editor includes an **Advanced Refinement** collapsible panel in `DetectionPanel.jsx`:
* **OpenCV LAB Color Correction Toggle** + Strength Slider ($0.0$ to $1.0$).
* **Surface Texture Refinement Toggle** + Strength Slider ($0.0$ to $1.0$).
* **Surface Category Selector:** `Automatic`, `Wooden Floor`, `Tiled Floor`, `Painted Wall`, `Fabric & Upholstery`, `General Surface`.

In `Result.jsx`, users can click the **Inspect Pipeline Stage** selector to view:
* `Final Output`
* `Texture Refined`
* `Color Corrected`
* `LaMa Base`
* `Original Photo`
alongside live Quality Metric cards for $\Delta E$ illumination alignment and surface consistency.
