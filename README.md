# G1256: Eclipse Bolometer

**Genre:** Platformer  
**Difficulty:** Easy  
**Engine:** Single-screen 2D HTML5 Canvas + JavaScript

## How to Play

Aim your bolometer beam across dark observatory balconies to map hidden heat sources:

- **Move & Jump:** `A` / `D` or `Left` / `Right` to move, `W` / `Up` / `Space` to jump
- **Aim Beam:** Move your mouse to aim the blue bolometer cone at pink heat sources
- **Crumbling Tiles:** Cracked orange tiles fall **2 seconds** after you step on them (and respawn after 4s)
- **Solar Penumbras:** Stay out of sweeping orange penumbra beams or you lose 1 shield heart
- **Restart:** Press `R` or click **Restart**

## The 6 Observatory Domes

1. **West Balcony:** Tutorial dome with 2 heat sources and 1 crumbling bridge.
2. **Solar Sweep:** 3 heat sources and a sweeping solar penumbra.
3. **Umbra Arch:** High balconies with crumbling bridges.
4. **Twin Mirrors:** Two crossing solar penumbras and 4 heat sources.
5. **Dark Zenith:** Steep vertical climb with fast crumbling steps.
6. **Total Eclipse:** Final dome with 5 heat sources and twin sweeping penumbras.

## Run Locally

Open `index.html` in any modern web browser, or serve the folder locally:

```bash
npx serve .
```

## Verify Tests

```bash
node tests/verify.mjs
```
