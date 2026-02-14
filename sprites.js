// sprites.js — Pixel art drawing functions using canvas primitives
window.CK = window.CK || {};

CK.Sprites = {
  // Draw a single tile background
  tile(ctx, x, y, type, data) {
    const T = CK.TILE;
    const px = x * T, py = y * T;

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
        // bin
        const ing = data && data.ingredient;
        const ingData = ing && CK.INGREDIENTS[ing];
        ctx.fillStyle = ingData ? ingData.color : '#AAA';
        ctx.fillRect(px + 4, py + 4, T - 8, T - 8);
        ctx.strokeStyle = '#7B6B5F';
        ctx.strokeRect(px + 4, py + 4, T - 8, T - 8);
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

    // Carrying indicator — stacked items on head
    if (carrying && carrying.length > 0) {
      const baseY = by - 13;
      const show = Math.min(carrying.length, 8);
      for (let i = 0; i < show; i++) {
        const ingData = CK.INGREDIENTS[carrying[i]];
        const color = ingData ? ingData.color : '#CCC';
        const iy = baseY - i * 3;
        ctx.fillStyle = color;
        ctx.fillRect(cx - 4, iy, 8, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(cx - 4, iy, 8, 1);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.strokeRect(cx - 4, iy, 8, 3);
      }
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

  // Thought bubble showing recipe ingredients and what's missing
  thoughtBubble(ctx, px, py, recipeName, ingredients, missingSet) {
    const T = CK.TILE;
    const cx = px + T / 2;
    const ingCount = ingredients ? ingredients.length : 0;
    const bubbleW = Math.max(20, ingCount * 9 + 6);
    const bubbleH = 22;
    const bubbleX = cx - bubbleW / 2;
    const bubbleY = py - 30;

    // Bubble background
    ctx.fillStyle = '#FFF';
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 4);
    ctx.fill();
    ctx.stroke();

    // Tail
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.moveTo(cx - 3, bubbleY + bubbleH);
    ctx.lineTo(cx, bubbleY + bubbleH + 5);
    ctx.lineTo(cx + 3, bubbleY + bubbleH);
    ctx.fill();
    ctx.strokeStyle = '#999';
    ctx.beginPath();
    ctx.moveTo(cx - 3, bubbleY + bubbleH);
    ctx.lineTo(cx, bubbleY + bubbleH + 5);
    ctx.lineTo(cx + 3, bubbleY + bubbleH);
    ctx.stroke();

    // Ingredient icons inside bubble
    if (ingredients) {
      const startX = cx - (ingCount * 9) / 2 + 1;
      for (let i = 0; i < ingCount; i++) {
        const ing = ingredients[i];
        const ingData = CK.INGREDIENTS[ing];
        if (!ingData) continue;
        const ix = startX + i * 9;
        const iy = bubbleY + 3;
        const isMissing = missingSet && missingSet.has(ing);

        // Ingredient square
        ctx.fillStyle = ingData.color;
        ctx.fillRect(ix, iy, 7, 7);
        ctx.strokeStyle = isMissing ? '#FF0000' : '#4CAF50';
        ctx.lineWidth = 1;
        ctx.strokeRect(ix, iy, 7, 7);

        // Red X over missing ingredients
        if (isMissing) {
          ctx.strokeStyle = '#FF0000';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ix + 1, iy + 1);
          ctx.lineTo(ix + 6, iy + 6);
          ctx.moveTo(ix + 6, iy + 1);
          ctx.lineTo(ix + 1, iy + 6);
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        // Ingredient initial below
        ctx.fillStyle = '#666';
        ctx.font = '5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ingData.name[0], ix + 3.5, iy + 15);
      }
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

  // Draw ingredient icon (small)
  ingredientIcon(ctx, x, y, ingredientId, size) {
    size = size || 10;
    const ing = CK.INGREDIENTS[ingredientId];
    if (!ing) return;
    ctx.fillStyle = ing.color;
    ctx.fillRect(x, y, size, size);
    // Top highlight
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(x, y, size, Math.max(1, size / 3));
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.strokeRect(x, y, size, size);
  },

  // Draw coin stack at register — vertical stack of gold discs
  coins(ctx, px, py, count) {
    if (count <= 0) return;
    const T = CK.TILE;
    const cx = px + T / 2;
    const baseY = py + T - 6;
    const show = Math.min(count, 15);
    for (let i = 0; i < show; i++) {
      const y = baseY - i * 2;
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
      ctx.fillText(count > 99 ? '99+' : count, cx, py + T + 7);
    }
  },

  // Station stock display — a stack per ingredient type, side by side
  stationStock(ctx, px, py, stock) {
    const entries = Object.entries(stock).filter(([, c]) => c > 0);
    if (entries.length === 0) return;
    const T = CK.TILE;
    const startX = px + T + 3;
    entries.forEach(([ingId, count], i) => {
      const ing = CK.INGREDIENTS[ingId];
      if (!ing) return;
      const sx = startX + i * 12;
      const baseY = py + T - 4;
      this.itemStack(ctx, sx, baseY, ing.color, count, 12);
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
