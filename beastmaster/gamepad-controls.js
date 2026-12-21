// Browser Gamepad API input for the standard controller layout.
const GamepadControls = (() => {
  const state = { left: false, right: false, up: false, down: false, jumpHeld: false };
  let previous = [], padIndex = null, jumpAt = -Infinity, lastNav = '', nextNavAt = 0;
  let callbacks = null;

  function clear() {
    Object.keys(state).forEach(key => { state[key] = false; });
    jumpAt = -Infinity;
  }

  function visible(element) {
    return !!(element && element.getClientRects().length && !element.disabled);
  }

  function currentMenu() {
    const menus = Array.from(document.querySelectorAll('.ui-overlay:not(.hidden)'));
    return menus[menus.length - 1] || null;
  }

  function focusMenu(menu, direction) {
    const items = Array.from(menu.querySelectorAll('button, input:not([type="hidden"])')).filter(visible);
    if (!items.length) return;
    const current = items.includes(document.activeElement) ? document.activeElement : null;
    if (!current) {
      (items.find(el => el.classList.contains('selected')) || items[0]).focus();
      return;
    }
    const origin = current.getBoundingClientRect();
    const ox = origin.x + origin.width / 2, oy = origin.y + origin.height / 2;
    let best = null, bestScore = Infinity;
    items.forEach(item => {
      if (item === current) return;
      const r = item.getBoundingClientRect();
      const dx = r.x + r.width / 2 - ox, dy = r.y + r.height / 2 - oy;
      const forward = direction === 'right' ? dx : direction === 'left' ? -dx :
        direction === 'down' ? dy : -dy;
      const sideways = direction === 'left' || direction === 'right' ? Math.abs(dy) : Math.abs(dx);
      const score = forward + sideways * 3;
      if (forward > 4 && score < bestScore) { best = item; bestScore = score; }
    });
    if (best) best.focus();
  }

  function setStatus(text) {
    const status = document.getElementById('controller-status');
    if (status && status.textContent !== text) status.textContent = text;
  }

  function poll(now) {
    let pads = [];
    let unavailable = false;
    try { pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []; }
    catch (error) { unavailable = true; }
    const pad = pads.find(p => p.index === padIndex) || pads[0];
    if (!pad || document.hidden) {
      clear();
      previous = [];
      padIndex = null;
      lastNav = '';
      setStatus(!window.isSecureContext ? 'Open the game over HTTPS to use a controller.' :
        unavailable || !navigator.getGamepads ? 'Controller input is unavailable in this browser.' :
          'Connect a controller and press A to activate it.');
      requestAnimationFrame(poll);
      return;
    }
    if (pad.index !== padIndex) { previous = []; padIndex = pad.index; clear(); }
    setStatus('Controller connected.');
    const buttons = Array.from(pad.buttons, b => typeof b === 'number' ? b > 0.5 : b.pressed || b.value > 0.5);
    const held = n => !!buttons[n];
    const pressed = n => !!buttons[n] && !previous[n];
    const x = pad.axes[0] || 0, y = pad.axes[1] || 0, deadZone = 0.35;
    state.left = held(14) || x < -deadZone;
    state.right = held(15) || x > deadZone;
    state.up = held(12) || y < -deadZone;
    state.down = held(13) || y > deadZone;
    state.jumpHeld = held(0) || held(2);
    const playing = callbacks.isPlaying();
    if (playing && (pressed(0) || pressed(2))) jumpAt = now;
    if (pressed(9)) {
      jumpAt = -Infinity;
      callbacks.start();
    }
    const menu = currentMenu();
    if (menu) {
      jumpAt = -Infinity;
      const direction = state.left ? 'left' : state.right ? 'right' : state.up ? 'up' : state.down ? 'down' : '';
      if (direction && (direction !== lastNav || now >= nextNavAt)) {
        focusMenu(menu, direction);
        nextNavAt = now + (direction === lastNav ? 160 : 350);
      }
      lastNav = direction;
      if (pressed(0)) {
        const focused = menu.contains(document.activeElement) ? document.activeElement : null;
        if (focused && visible(focused)) focused.click();
        else focusMenu(menu, 'right');
      }
      if (pressed(1)) callbacks.back(menu.id);
    } else {
      lastNav = '';
    }
    previous = buttons;
    requestAnimationFrame(poll);
  }

  function start(options) {
    if (callbacks) return;
    callbacks = options;
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
    requestAnimationFrame(poll);
  }
  function consumeJump() {
    const fresh = performance.now() - jumpAt < 160;
    jumpAt = -Infinity;
    return fresh;
  }
  return { state, start, clear, consumeJump };
})();
