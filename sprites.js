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

    // Carrying indicator (small colored stack on head)
    if (carrying && carrying.length > 0) {
      const stackY = by - 15;
      for (let i = 0; i < Math.min(carrying.length, 4); i++) {
        const ingData = CK.INGREDIENTS[carrying[i]];
        ctx.fillStyle = ingData ? ingData.color : '#CCC';
        ctx.fillRect(cx - 4 + i * 3, stackY - i * 3, 5, 4);
        ctx.strokeStyle = '#555';
        ctx.strokeRect(cx - 4 + i * 3, stackY - i * 3, 5, 4);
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

  // Thought bubble showing desired recipe
  thoughtBubble(ctx, px, py, recipeName) {
    const T = CK.TILE;
    const cx = px + T / 2;
    const bubbleY = py - 22;

    // Bubble
    ctx.fillStyle = '#FFF';
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 1;

    // Main bubble
    ctx.beginPath();
    ctx.arc(cx, bubbleY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tail dots
    ctx.beginPath();
    ctx.arc(cx - 2, bubbleY + 14, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Recipe text
    if (recipeName) {
      ctx.fillStyle = '#333';
      ctx.font = '5px monospace';
      ctx.textAlign = 'center';
      const short = recipeName.length > 8 ? recipeName.slice(0, 7) + '.' : recipeName;
      ctx.fillText(short, cx, bubbleY + 2);
    }
  },

  // Draw ingredient icon (small)
  ingredientIcon(ctx, x, y, ingredientId, size) {
    size = size || 10;
    const ing = CK.INGREDIENTS[ingredientId];
    if (!ing) return;
    ctx.fillStyle = ing.color;
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = '#666';
    ctx.strokeRect(x, y, size, size);
  },

  // Draw coin(s) at register
  coins(ctx, px, py, count) {
    const T = CK.TILE;
    if (count <= 0) return;
    const numCoins = Math.min(count, 8);
    for (let i = 0; i < numCoins; i++) {
      const ox = (i % 3) * 6 + 5;
      const oy = Math.floor(i / 3) * 6 + 4;
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(px + ox, py + oy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#DAA520';
      ctx.beginPath();
      ctx.arc(px + ox, py + oy, 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  },

  // Station stock display (small icons near station)
  stationStock(ctx, px, py, stock) {
    // stock is {ingredientId: count, ...}
    let i = 0;
    for (const [ingId, count] of Object.entries(stock)) {
      if (count <= 0) continue;
      const ox = px + CK.TILE + 2;
      const oy = py + i * 8;
      this.ingredientIcon(ctx, ox, oy, ingId, 6);
      ctx.fillStyle = '#333';
      ctx.font = '6px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('x' + count, ox + 8, oy + 6);
      i++;
    }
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
