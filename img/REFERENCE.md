# Asset Reference

## Sizes
- **Ingredients**: 32×32 px PNG (displayed at various sizes, typically 12-24px)
- **Recipes**: 48×48 px PNG (displayed at 24-36px)

Note: With TILE=48 and camera viewport, everything is nicely scaled for visibility.

## Style
- Pixel art (crisp edges, no anti-aliasing)
- Transparent background
- Cozy, pastel color palette
- Simple, readable shapes

## Naming Convention
Files must match the IDs in `data.js`:

### Ingredients
- rice.png, bread.png, lettuce.png, cheese.png
- fish.png, chicken.png, tomato.png, egg.png
- nori.png, avocado.png, chocolate.png, cream.png

### Recipes
- rice_ball.png, toast.png, salad.png, grilled_cheese.png
- omelette.png, egg_sandwich.png, grilled_chicken.png
- avocado_toast.png, sushi_roll.png, chicken_sandwich.png
- california_roll.png, chicken_salad.png, fish_stew.png
- chocolate_cake.png, deluxe_sushi.png

## Notes
- Images are optional — game falls back to colored shapes
- Loaded automatically on game start via assets.js
