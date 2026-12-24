// Antes de pintar: el tema guardado, para que la pantalla no parpadee.
try { document.documentElement.dataset.tema = localStorage.getItem('tlacua-tema') || 'auto'; } catch { document.documentElement.dataset.tema = 'auto'; }
