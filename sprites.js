// sprites.js — Pixel art drawing functions using canvas primitives
window.CK = window.CK || {};

CK.Sprites = {
  // Draw a single tile background
  tile(ctx, x, y, type, data, camera) {
    camera = camera || {x: 0, y: 0};
    const T = CK.TILE;
    const px = x * T - camera.x, py = y * T - camera.y;

    switch (type) {
      case CK.T.WALL:
        ctx.fillStyle = '#6B5B4F';
        ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#5A4A3E';
        ctx.fillRect(px, py, T, 2);
        ctx.fillRect(px, py + T - 2, T, 2);
        break;

      case CK.T.FLOOR:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        ctx.strokeStyle = '#D4C2A5';
        ctx.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
        break;

      case CK.T.PATH:
        ctx.fillStyle = '#F0E0C0';
        ctx.fillRect(px, py, T, T);
        // pulsing dot markers
        ctx.fillStyle = '#FFD700';
        ctx.globalAlpha = 0.3 + 0.2 * Math.sin(Date.now() / 500);
        ctx.beginPath();
        ctx.arc(px + T / 2, py + T / 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        break;

      case CK.T.PANTRY:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        // bin border
        ctx.strokeStyle = '#7B6B5F';
        ctx.strokeRect(px + 4, py + 4, T - 8, T - 8);
        // ingredient icon
        const ing = data && data.ingredient;
        const ingData = ing && CK.INGREDIENTS[ing];
        if (ing) {
          this.ingredientIcon(ctx, px + 4, py + 4, ing, T - 8);
        }
        // label
        if (ingData) {
          ctx.fillStyle = '#333';
          ctx.font = '7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(ingData.name.slice(0, 4), px + T / 2, py + T - 2);
        }
        break;

      case CK.T.STATION: {
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        const sid = data && data.station;
        const sdata = sid && CK.STATIONS[sid];
        ctx.fillStyle = sdata ? sdata.color : '#999';
        ctx.fillRect(px + 2, py + 2, T - 4, T - 4);
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 2, py + 2, T - 4, T - 4);
        // station label
        if (sdata) {
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 6px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(sdata.name.split(' ')[0], px + T / 2, py + T / 2 + 2);
        }
        break;
      }

      case CK.T.SERVE:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#C19A6B';
        ctx.fillRect(px + 2, py + 2, T - 4, T - 4);
        ctx.fillStyle = '#FFF';
        ctx.font = '7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SERV', px + T / 2, py + T / 2 + 3);
        break;

      case CK.T.REGISTER:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#DAA520';
        ctx.fillRect(px + 4, py + 6, T - 8, T - 12);
        ctx.fillStyle = '#FFF';
        ctx.font = '6px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('$$$', px + T / 2, py + T / 2 + 3);
        break;

      case CK.T.UPGRADE:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#4A90D9';
        ctx.fillRect(px + 4, py + 4, T - 8, T - 8);
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('UP', px + T / 2, py + T / 2 + 3);
        break;

      case CK.T.DOOR:
        ctx.fillStyle = '#D5C4A7';
        ctx.fillRect(px, py, T, T);
        break;

      case CK.T.DUMP:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#999';
        ctx.fillRect(px + 6, py + 6, T - 12, T - 12);
        ctx.fillStyle = '#FFF';
        ctx.font = '6px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BIN', px + T / 2, py + T / 2 + 3);
        break;

      default:
        ctx.fillStyle = '#E8D5B7';
        ctx.fillRect(px, py, T, T);
    }
  },

  // Draw an animal character
  animal(ctx, px, py, bodyColor, earColor, dir, frame, carrying) {
    const T = CK.TILE;
    const cx = px + T / 2, cy = py + T / 2;

    // Body bounce
    const bounce = Math.sin(frame * 0.15) * 1.5;
    const by = cy + bounce;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(cx, py + T - 4, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(cx, by, 10, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = earColor;
    ctx.beginPath();
    ctx.arc(cx - 7, by - 9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 7, by - 9, 4, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#333';
    let eyeOffX = 0;
    if (dir === 'left') eyeOffX = -2;
    if (dir === 'right') eyeOffX = 2;
    ctx.beginPath();
    ctx.arc(cx - 3 + eyeOffX, by - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 3 + eyeOffX, by - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.fillStyle = '#333';
    ctx.fillRect(cx - 1 + eyeOffX, by + 2, 2, 1);

    // Carrying indicator — stacked items on head with bulk icons for 10+
    if (carrying && carrying.length > 0) {
      const baseY = by - 20;
      this.renderItemStack(ctx, carrying, cx, baseY, 24, 10);
    }
  },

  // Draw a worker at their station
  worker(ctx, px, py, charData, state, progress, frame) {
    // Draw the animal
    this.animal(ctx, px, py, charData.bodyColor, charData.earColor, 'down', frame, null);

    // Cooking progress bar
    if (state === 'COOKING' && progress > 0) {
      const T = CK.TILE;
      const barW = T - 8;
      const barH = 4;
      const bx = px + 4, by = py - 6;
      ctx.fillStyle = '#333';
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = '#4CAF50';
      ctx.fillRect(bx, by, barW * progress, barH);
    }

    // State indicator
    if (state === 'IDLE') {
      ctx.fillStyle = '#AAA';
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('zzz', px + CK.TILE / 2, py - 4);
    }
  },

  // Draw a customer
  customer(ctx, px, py, recipe, happy, frame) {
    const T = CK.TILE;
    const cx = px + T / 2, cy = py + T / 2;

    // Simple person shape
    const bounce = Math.sin(frame * 0.1) * 1;
    const by = cy + bounce;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(cx, py + T - 3, 7, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body (different colors per customer)
    const colors = ['#7986CB', '#4DB6AC', '#FFB74D', '#E57373', '#81C784', '#BA68C8'];
    const colorIdx = Math.abs(hashStr(recipe || 'default')) % colors.length;
    ctx.fillStyle = colors[colorIdx];
    ctx.beginPath();
    ctx.arc(cx, by, 8, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#FFDAB9';
    ctx.beginPath();
    ctx.arc(cx, by - 6, 5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(cx - 2, by - 7, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 2, by - 7, 1, 0, Math.PI * 2);
    ctx.fill();

    if (happy) {
      // Happy emote
      ctx.fillStyle = '#FFD700';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', cx, py - 8);
    }
  },

  // Customer thought bubble — shows only the dish they want
  customerThoughtBubble(ctx, px, py, recipeId) {
    const T = CK.TILE;
    const cx = px + T / 2;
    const bubbleW = 52;
    const bubbleH = 52;
    const bubbleX = cx - bubbleW / 2;
    const bubbleY = py - 62;

    // Bubble background
    ctx.fillStyle = '#FFF';
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 8);
    ctx.fill();
    ctx.stroke();

    // Tail
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.moveTo(cx - 6, bubbleY + bubbleH);
    ctx.lineTo(cx, bubbleY + bubbleH + 8);
    ctx.lineTo(cx + 6, bubbleY + bubbleH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Recipe icon - centered, same size as worker bubble recipe
    this.recipeIcon(ctx, bubbleX + 10, bubbleY + 10, recipeId, 32);
  },

  // Worker thought bubble — shows recipe being made + ingredient breakdown with have/need state
  workerThoughtBubble(ctx, px, py, recipeId, ingredients, stock) {
    const T = CK.TILE;
    const cx = px + T / 2;
    const ingCount = ingredients ? ingredients.length : 0;

    // Calculate needed ingredients count
    const needed = {};
    for (const ing of ingredients) {
      needed[ing] = (needed[ing] || 0) + 1;
    }

    // Bubble dimensions - wider to fit recipe icon + equals + ingredients (larger sizes)
    const uniqueIngs = Object.keys(needed);
    const bubbleW = Math.max(100, 40 + uniqueIngs.length * 28);
    const bubbleH = 52;
    const bubbleX = cx - bubbleW / 2;
    const bubbleY = py - 62;

    // Bubble background
    ctx.fillStyle = '#FFF';
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 8);
    ctx.fill();
    ctx.stroke();

    // Tail
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.moveTo(cx - 6, bubbleY + bubbleH);
    ctx.lineTo(cx, bubbleY + bubbleH + 8);
    ctx.lineTo(cx + 6, bubbleY + bubbleH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#666';
    ctx.stroke();

    // Layout: [Recipe Icon] = [Ing1] + [Ing2] + ...
    let xPos = bubbleX + 8;
    const yPos = bubbleY + 10;

    // Recipe icon (larger)
    this.recipeIcon(ctx, xPos, yPos, recipeId, 32);
    xPos += 36;

    // Equals sign
    ctx.fillStyle = '#666';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('=', xPos, yPos + 16);
    xPos += 16;

    // Ingredient icons with state indicators
    for (let i = 0; i < uniqueIngs.length; i++) {
      const ing = uniqueIngs[i];
      const hasCount = stock[ing] || 0;
      const needCount = needed[ing];
      const hasEnough = hasCount >= needCount;

      const ix = xPos;
      const iy = yPos;

      // Draw ingredient icon (larger)
      this.ingredientIcon(ctx, ix, iy, ing, 24);

      // State border - green if have enough, red if missing (no overlay symbols)
      ctx.strokeStyle = hasEnough ? '#4CAF50' : '#FF3333';
      ctx.lineWidth = 3;
      ctx.strokeRect(ix - 2, iy - 2, 28, 28);

      xPos += 28;

      // Plus sign between ingredients
      if (i < uniqueIngs.length - 1) {
        ctx.fillStyle = '#999';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('+', xPos, yPos + 12);
        xPos += 12;
      }
    }

    ctx.lineWidth = 1;
  },

  // Old thought bubble (kept for backward compatibility if needed)
  thoughtBubble(ctx, px, py, recipeName, ingredients, missingSet) {
    // Fallback to customer bubble style
    const recipe = Object.values(CK.RECIPES).find(r => r.name === recipeName);
    if (recipe) {
      const recipeId = Object.keys(CK.RECIPES).find(id => CK.RECIPES[id] === recipe);
      this.customerThoughtBubble(ctx, px, py, recipeId);
    }
  },

  // Draw a visual stack of items — small rounded rects stacked vertically
  // Each item is drawn as a little colored block, stacked from bottom up
  itemStack(ctx, cx, baseY, color, count, maxShow) {
    maxShow = maxShow || 12;
    const show = Math.min(count, maxShow);
    const blockW = 8, blockH = 3, gap = 1;
    for (let i = 0; i < show; i++) {
      const y = baseY - i * (blockH + gap);
      // Slight alternating offset for visual interest
      const xOff = (i % 2) * 1;
      ctx.fillStyle = color;
      ctx.fillRect(cx - blockW / 2 + xOff, y, blockW, blockH);
      // Top highlight
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(cx - blockW / 2 + xOff, y, blockW, 1);
      // Border
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.strokeRect(cx - blockW / 2 + xOff, y, blockW, blockH);
    }
    // Count label if more than 0
    if (count > 0) {
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(count, cx, baseY + 9);
    }
  },

  // Draw ingredient icon (small) — uses image if available, color square fallback
  ingredientIcon(ctx, x, y, ingredientId, size) {
    size = size || 10;
    const img = CK.Assets.getIngredient(ingredientId);
    if (img) {
      ctx.drawImage(img, x, y, size, size);
      return;
    }
    // Fallback: color square
    const ing = CK.INGREDIENTS[ingredientId];
    if (!ing) return;
    ctx.fillStyle = ing.color;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(x, y, size, Math.max(1, size / 3));
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.strokeRect(x, y, size, size);
  },

  // Draw a "bulk" (10x) item icon — crate with item on it
  bulkItemIcon(ctx, x, y, ingredientId, size) {
    size = size || 10;
    // Draw crate/box background
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(x, y, size, size);
    // Wood grain lines
    ctx.strokeStyle = '#6B5345';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.33);
    ctx.lineTo(x + size, y + size * 0.33);
    ctx.moveTo(x, y + size * 0.66);
    ctx.lineTo(x + size, y + size * 0.66);
    ctx.stroke();
    // Border
    ctx.strokeStyle = '#5A4335';
    ctx.strokeRect(x, y, size, size);
    // Item icon on top (smaller)
    const iconSize = Math.floor(size * 0.5);
    const iconX = x + Math.floor((size - iconSize) / 2);
    const iconY = y + Math.floor((size - iconSize) / 2);
    this.ingredientIcon(ctx, iconX, iconY, ingredientId, iconSize);
  },

  // Render stacked items with bulk icons for 10+
  // items: array of item IDs or {id, count} objects
  // cx, baseY: center x and base y position
  // size: icon size, offsetY: vertical offset per item
  renderItemStack(ctx, items, cx, baseY, size, offsetY) {
    size = size || 8;
    offsetY = offsetY || 3;

    // Group items by type and count them
    const counts = {};
    if (Array.isArray(items)) {
      items.forEach(id => counts[id] = (counts[id] || 0) + 1);
    } else {
      // Assume items is already {id: count} object
      Object.assign(counts, items);
    }

    // Build render queue: for each type, add bulk icons then individual icons
    const renderQueue = [];
    for (const [itemId, count] of Object.entries(counts)) {
      const bulkCount = Math.floor(count / 10);
      const individualCount = count % 10;

      // Add bulk icons (10x crates)
      for (let i = 0; i < bulkCount; i++) {
        renderQueue.push({ type: 'bulk', id: itemId });
      }
      // Add individual icons
      for (let i = 0; i < individualCount; i++) {
        renderQueue.push({ type: 'item', id: itemId });
      }
    }

    // Render from bottom to top with offset
    renderQueue.forEach((item, i) => {
      const y = baseY - i * offsetY;
      const x = cx - size / 2;
      if (item.type === 'bulk') {
        this.bulkItemIcon(ctx, x, y, item.id, size);
      } else {
        this.ingredientIcon(ctx, x, y, item.id, size);
      }
    });
  },

  // Draw recipe/dish icon — uses image if available, colored circle fallback
  recipeIcon(ctx, x, y, recipeId, size) {
    size = size || 24;
    const img = CK.Assets.getRecipe(recipeId);
    if (img) {
      ctx.drawImage(img, x, y, size, size);
      return;
    }
    // Fallback: colored circle with first letter
    const recipe = CK.RECIPES[recipeId];
    if (!recipe) return;

    // Color based on recipe type
    const colors = {
      rice_ball: '#F5DEB3', toast: '#DAA520', salad: '#90EE90',
      grilled_cheese: '#FFD700', omelette: '#FFF8DC', egg_sandwich: '#DEB887',
      grilled_chicken: '#CD853F', avocado_toast: '#9ACD32', sushi_roll: '#FFB6C1',
      chicken_sandwich: '#F0E68C', california_roll: '#FF69B4', chicken_salad: '#98FB98',
      fish_stew: '#87CEEB', chocolate_cake: '#8B4513', deluxe_sushi: '#FF1493'
    };

    ctx.fillStyle = colors[recipeId] || '#DDA0DD';
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // First letter of recipe name
    ctx.fillStyle = '#333';
    ctx.font = `bold ${Math.floor(size * 0.4)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(recipe.name[0], x + size/2, y + size/2 + 1);
  },

  // Draw coin stack at register — vertical stack of gold discs
  coins(ctx, px, py, count) {
    if (count <= 0) return;
    const T = CK.TILE;
    const cx = px + T / 2;
    const baseY = py + T - 6;
    // Show up to 100 coins with tighter spacing for tall stacks
    const show = Math.min(count, 100);
    const spacing = show > 50 ? 1.5 : 2;
    for (let i = 0; i < show; i++) {
      const y = baseY - i * spacing;
      // Coin disc
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.ellipse(cx, y, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Highlight
      ctx.fillStyle = '#FFF8B0';
      ctx.beginPath();
      ctx.ellipse(cx, y - 0.5, 3, 1, 0, 0, Math.PI * 2);
      ctx.fill();
      // Edge
      ctx.strokeStyle = '#B8860B';
      ctx.beginPath();
      ctx.ellipse(cx, y, 5, 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Amount label
    if (count > 0) {
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(count, cx, py + T + 7);
    }
  },

  // Station stock display — separate vertical stacks per ingredient type
  stationStock(ctx, px, py, stock) {
    const entries = Object.entries(stock).filter(([, c]) => c > 0);
    if (entries.length === 0) return;
    const T = CK.TILE;
    const baseY = py + T - 4;
    const stackSpacing = 28; // Horizontal space between ingredient stacks

    // Render each ingredient as a separate vertical stack
    entries.forEach(([ingId, count], i) => {
      const cx = px + T + 6 + i * stackSpacing;
      // Convert count to array of items for renderItemStack
      const items = Array(count).fill(ingId);
      this.renderItemStack(ctx, items, cx, baseY, 20, 8);
    });
  },

  // Floating text effect
  floatingText(ctx, x, y, text, color, alpha) {
    ctx.fillStyle = color || '#FFD700';
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    ctx.globalAlpha = 1;
  },

  // Needs indicator (red ! above worker when missing ingredients)
  needsIndicator(ctx, px, py, missingIngredient) {
    const T = CK.TILE;
    ctx.fillStyle = '#FF4444';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', px + T / 2, py - 8);
    if (missingIngredient) {
      const ing = CK.INGREDIENTS[missingIngredient];
      if (ing) {
        this.ingredientIcon(ctx, px + T / 2 + 4, py - 16, missingIngredient, 8);
      }
    }
  },
};

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return h;
}
