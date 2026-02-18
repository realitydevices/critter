// assets.js — Image preloader with convention-based paths
// Ingredients: img/ingredients/{id}.png
// Recipes: img/recipes/{id}.png
// Falls back gracefully — game works with color squares if images are missing
window.CK = window.CK || {};

CK.Assets = {
  images: {},

  load() {
    const promises = [];

    for (const id of Object.keys(CK.INGREDIENTS)) {
      promises.push(this._loadImage('ing_' + id, 'img/ingredients/' + id + '.png'));
    }
    for (const id of Object.keys(CK.RECIPES)) {
      promises.push(this._loadImage('recipe_' + id, 'img/recipes/' + id + '.png'));
    }
    for (const id of Object.keys(CK.STATIONS)) {
      promises.push(this._loadImage('station_' + id, 'img/stations/' + id + '.png'));
    }
    for (const id of ['register', 'dump', 'upgrade']) {
      promises.push(this._loadImage('station_' + id, 'img/stations/' + id + '.png'));
    }

    return Promise.all(promises);
  },

  _loadImage(key, path) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => { this.images[key] = img; resolve(); };
      img.onerror = () => resolve(); // missing image is fine
      img.src = path;
    });
  },

  getIngredient(id) {
    return this.images['ing_' + id] || null;
  },

  getRecipe(id) {
    return this.images['recipe_' + id] || null;
  },

  getStation(id) {
    return this.images['station_' + id] || null;
  },
};
