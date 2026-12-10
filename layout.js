(function(){
'use strict';

var storageKey = 'kuechenpilot.layout.v1';

window.initMorningLayout = function(board, defaults){
  var cards = new Map(defaults.flat().map(function(card){
    return [card.getAttribute('aria-labelledby'), card];
  }));
  defaults = defaults.map(function(column){
    return column.map(function(card){ return card.getAttribute('aria-labelledby'); });
  });
  var columns = defaults.map(function(){
    var column = document.createElement('div');
    column.className = 'morning-row stack';
    board.append(column);
    return column;
  });
  var toolbar = document.createElement('div');
  toolbar.className = 'layout-tools';
  toolbar.innerHTML = '<div><button type="button" class="k-button" aria-pressed="false">Layout bearbeiten</button> <button type="button" class="k-button" hidden>Standardlayout</button></div><p class="k-note" role="status"></p>';
  board.before(toolbar);
  var edit = toolbar.querySelector('button');
  var reset = toolbar.querySelector('button[hidden]');
  var message = toolbar.querySelector('[role="status"]');
  var hint = 'Halte „Ziehen“ gedrückt und verschiebe die Kachel. Du kannst auch die Pfeiltasten an der Kachel antippen.';
  var scroller = board.closest('main');
  var editing = false;
  var drag = null;

  function apply(layout){
    layout.forEach(function(ids, index){
      ids.forEach(function(id){ columns[index].append(cards.get(id)); });
    });
  }

  function order(){
    return columns.map(function(column){
      return Array.from(column.children, function(card){ return card.getAttribute('aria-labelledby'); });
    });
  }

  function restore(){
    try {
      var layout = JSON.parse(localStorage.getItem(storageKey));
      if(Array.isArray(layout) && layout.length === columns.length && layout.every(Array.isArray)){
        var ids = layout.flat();
        if(ids.length === cards.size && new Set(ids).size === cards.size && ids.every(function(id){ return cards.has(id); })){
          return layout;
        }
      }
    } catch (error) {
      // The default dashboard is available if local storage cannot be read.
    }
    return defaults;
  }

  function save(clear){
    try {
      if(clear) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(order()));
      message.textContent = clear ? 'Standardlayout wiederhergestellt.' : hint;
    } catch (error) {
      message.textContent = 'Das Layout konnte auf diesem Gerät nicht gespeichert werden.';
    }
  }

  function setEditing(active){
    finishDrag(false);
    editing = active;
    board.classList.toggle('editing', active);
    toolbar.classList.toggle('editing', active);
    edit.setAttribute('aria-pressed', String(active));
    edit.textContent = active ? 'Fertig' : 'Layout bearbeiten';
    reset.hidden = !active;
    if(active) message.textContent = hint;
    else if(message.textContent === hint) message.textContent = '';
  }

  function markTarget(column, before){
    if(drag.target) drag.target.marker.classList.remove(drag.target.markerClass);
    drag.target = null;
    if(!column) return;

    var last = column.lastElementChild;
    if(last === drag.card) last = last.previousElementSibling;
    var marker = before || last || column;
    var markerClass = before ? 'drop-before' : last ? 'drop-after' : 'drop-empty';
    marker.classList.add(markerClass);
    drag.target = {column:column, before:before, marker:marker, markerClass:markerClass};
  }

  function findTarget(){
    var bounds = board.getBoundingClientRect();
    var viewport = scroller.getBoundingClientRect();
    var top = Math.max(bounds.top, viewport.top, toolbar.getBoundingClientRect().bottom);
    var x = drag.x, y = drag.y;
    var column = null;
    if(y >= top && y <= Math.min(bounds.bottom, viewport.bottom)){
      column = columns.find(function(candidate){
        var rect = candidate.getBoundingClientRect();
        return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      });
    }
    var before = column && Array.from(column.children).find(function(candidate){
      if(candidate === drag.card) return false;
      var rect = candidate.getBoundingClientRect();
      return y < rect.top + rect.height / 2;
    });
    if(column ? !drag.target || drag.target.column !== column || drag.target.before !== before : drag.target){
      markTarget(column, before);
    }
  }

  function dragFrame(){
    var bounds = scroller.getBoundingClientRect();
    if(drag.x >= bounds.left && drag.x <= bounds.right){
      if(drag.y < bounds.top + 52) scroller.scrollTop -= 12;
      if(drag.y > bounds.bottom - 52) scroller.scrollTop += 12;
    }
    findTarget();
    drag.frame = requestAnimationFrame(dragFrame);
  }

  function moveCard(card, column, before){
    if(card.parentNode === column && card.nextElementSibling === before) return;
    var focused = card.contains(document.activeElement) ? document.activeElement : null;
    column.insertBefore(card, before);
    if(focused) focused.focus({preventScroll:true});
    save(false);
  }

  function finishDrag(commit){
    if(!drag) return;
    var current = drag;
    cancelAnimationFrame(current.frame);
    var target = current.target;
    markTarget(null);
    drag = null;
    if(board.hasPointerCapture(current.id)) board.releasePointerCapture(current.id);
    current.card.classList.remove('moving');
    current.preview.remove();
    if(commit && target) moveCard(current.card, target.column, target.before || null);
  }

  cards.forEach(function(card, id){
    var title = document.getElementById(id).textContent.trim();
    var tools = document.createElement('div');
    tools.className = 'move-tools';
    tools.innerHTML = '<button type="button">⠿ Ziehen</button><button type="button">↑</button><button type="button">↓</button><button type="button">⇄</button>';
    var handle = tools.children[0], up = tools.children[1], down = tools.children[2], swap = tools.children[3];
    handle.setAttribute('aria-label', title + ' ziehen');
    up.setAttribute('aria-label', title + ' nach oben');
    down.setAttribute('aria-label', title + ' nach unten');
    swap.setAttribute('aria-label', title + ' in die andere Spalte');
    card.prepend(tools);

    handle.addEventListener('pointerdown', function(event){
      if(drag || !editing || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      board.setPointerCapture(event.pointerId);
      var preview = document.createElement('div');
      preview.className = 'layout-preview';
      preview.setAttribute('aria-hidden', 'true');
      preview.textContent = title;
      document.body.append(preview);
      drag = {id:event.pointerId, card:card, preview:preview, x:event.clientX, y:event.clientY};
      card.classList.add('moving');
      updatePointer(event);
      findTarget();
      drag.frame = requestAnimationFrame(dragFrame);
    });

    up.addEventListener('click', function(){
      if(!drag && card.previousElementSibling) moveCard(card, card.parentNode, card.previousElementSibling);
    });
    down.addEventListener('click', function(){
      if(!drag && card.nextElementSibling) moveCard(card, card.parentNode, card.nextElementSibling.nextElementSibling);
    });
    swap.addEventListener('click', function(){
      if(!drag) moveCard(card, columns.find(function(column){ return column !== card.parentNode; }), null);
    });
  });

  function updatePointer(event){
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.preview.style.left = drag.x + 'px';
    drag.preview.style.top = drag.y + 'px';
  }

  board.addEventListener('pointermove', function(event){
    if(drag && event.pointerId === drag.id) updatePointer(event);
  });
  board.addEventListener('pointerup', function(event){
    if(!drag || event.pointerId !== drag.id) return;
    updatePointer(event);
    findTarget();
    finishDrag(true);
  });
  ['pointercancel', 'lostpointercapture'].forEach(function(type){
    board.addEventListener(type, function(event){
      if(drag && event.pointerId === drag.id) finishDrag(false);
    });
  });
  window.addEventListener('hashchange', function(){ if(editing) setEditing(false); });
  window.addEventListener('resize', function(){ finishDrag(false); });
  toolbar.addEventListener('keydown', function(event){
    if(editing && event.key === 'Escape') setEditing(false);
  });
  board.addEventListener('keydown', function(event){
    if(editing && event.key === 'Escape'){
      setEditing(false);
      edit.focus();
    }
  });
  edit.addEventListener('click', function(){ setEditing(!editing); });
  reset.addEventListener('click', function(){
    finishDrag(false);
    apply(defaults);
    save(true);
  });
  apply(restore());
};
})();
