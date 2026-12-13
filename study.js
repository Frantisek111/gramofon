// Plan coordinates are millimetres from the upper left of the 440 × 350 deck.
// Flip the CAD Y axis so a positive SVG rotation moves the arm clockwise.
const spindle = [172, 175], pivot = [361, 98];
const dx = spindle[0]-pivot[0], dy = spindle[1]-pivot[1];
const distance = Math.hypot(dx, dy);
const alignment = [107, 64];
export const armLength = Math.sqrt(distance**2 + alignment[0]*alignment[1]);
const degrees = 180/Math.PI;
const offset = Math.asin((alignment[0]+alignment[1])/(2*armLength))*degrees;
const outer = 119, inner = 58;

// Intersect the stylus arc with the groove. The other intersection is
// on the far side of the spindle and outside the arm's normal sweep.
function position(radius) {
  const angle = Math.atan2(dy, dx) -
    Math.acos((armLength**2 + distance**2 - radius**2)/(2*armLength*distance));
  return {
    angle: angle*degrees,
    x: pivot[0]+armLength*Math.cos(angle),
    y: pivot[1]+armLength*Math.sin(angle)
  };
}

function circle(group, x, y, r) {
  const item = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  for (const [k,v] of Object.entries({cx:x,cy:y,r})) item.setAttribute(k, v);
  group.append(item);
}

export function setupStudy() {
  const find = id => document.getElementById(id);
  const input = find('radius'), plan = find('plan'), needle = find('needle');
  const stops = document.querySelectorAll('[data-null]');
  const grip = document.querySelector('.handle');
  const start = position(outer), end = position(inner);
  find('arc').setAttribute('d', 'M'+start.x+' '+start.y+'A' + armLength + ' ' + armLength + ' 0 0 1 '+end.x+' '+end.y);
  find('cartridge').setAttribute('transform', 'translate(' + armLength + ' 0) rotate('+offset+')');
  for (const r of alignment) {
    const {x,y} = position(r);
    circle(find('nulls'), x, y, 3.25);
  }
  // These lines indicate the playing band, not the pitch of a real groove.
  for (let r=inner+2; r<outer; r+=2) circle(find('grooves'), 0, 0, r);
  let format;
  function draw() {
    const radius = outer-input.valueAsNumber;
    const {x,y,angle} = position(radius);
    find('played').setAttribute('r', radius);
    find('wand').setAttribute('transform', 'translate('+pivot+') rotate('+angle+')');
    find('ruler').setAttribute('d', 'M'+spindle+'L'+x+' '+y);
    needle.setAttribute('transform', 'translate('+x+' '+y+')');
    // A real HTML hit area keeps touch scrolling everywhere except the
    // 48 px grip. SVG groups cannot reliably prevent the page from panning.
    const box = plan.viewBox.baseVal;
    grip.style.left = (x-box.x)*100/box.width+'%';
    grip.style.top = (y-box.y)*100/box.height+'%';
    const label = format.format(radius)+' mm';
    find('distance').value = label;
    input.setAttribute('aria-valuetext', label);
    for (const stop of stops) stop.setAttribute('aria-pressed', Number(stop.dataset.null) === radius);
  }
  for (const stop of stops) stop.addEventListener('click', () => {
    input.valueAsNumber = outer-Number(stop.dataset.null);
    draw();
  });
  input.addEventListener('input', draw);

  // The thumb is deliberately larger than the diamond. Retain the distance
  // from the original contact point so grabbing the edge does not jump.
  function cursorRadius(event) {
    const cursor = new DOMPoint(event.clientX, event.clientY).matrixTransform(plan.getScreenCTM().inverse());
    return Math.hypot(cursor.x-spindle[0], cursor.y-spindle[1]);
  }
  let grab;
  grip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || grab) return;
    grip.setPointerCapture(event.pointerId);
    grab = {id:event.pointerId, delta:cursorRadius(event)+input.valueAsNumber};
    input.focus({preventScroll:true});
  });
  grip.addEventListener('pointermove', event => {
    if (grab?.id !== event.pointerId) return;
    // The range input clamps and quantises to half a millimetre.
    input.value = grab.delta-cursorRadius(event);
    draw();
  });
  grip.addEventListener('lostpointercapture', () => { grab = null; });
  return code => {
    format = new Intl.NumberFormat(code, {maximumFractionDigits:1});
    draw();
  };
}
