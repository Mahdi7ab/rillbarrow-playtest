// Canvas convention: px = ox + a*x + c*y, py = oy + b*x + d*y.
var FarmCamera = (() => {
  // Positive yaw (radians) rotates world +x toward +y before projection.
  function axes(half, yaw = 0) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const sum = cos + sin, diff = cos - sin;
    return {a: half * diff, b: half / 2 * sum, c: -half * sum, d: half / 2 * diff};
  }

  function inverse(px, py, ox, oy, m) {
    const dx = px - ox, dy = py - oy;
    const det = m.a * m.d - m.b * m.c;
    if (det === 0) throw new RangeError('Cannot invert a singular camera matrix');
    return [(m.d * dx - m.c * dy) / det, (m.a * dy - m.b * dx) / det];
  }

  const homeYaw = Math.PI / 10;
  // Fit the turned square, with space above the ground for tall edge models.
  function fit(width,height,size,yaw) {
    const m=axes(1,yaw);
    const spanX=size*(Math.abs(m.a)+Math.abs(m.c));
    const spanY=size*(Math.abs(m.b)+Math.abs(m.d));
    return Math.max(1,Math.min((width-18)/(spanX+1.6),(height-14)/(spanY+3)));
  }
  // Tighten the default frame on phone-sized touch viewports without changing
  // the user zoom level. Fade the effect out toward tablet-sized canvases.
  function compactView(width,height,coarsePointer) {
    return coarsePointer ? Math.max(0,Math.min(1,(720-Math.min(width,height))/240)) : 0;
  }
  function framingScale(compact) {
    return 1+compact*.18;
  }
  function panLimits(width,height,size,m,compact) {
    // Leave space to bring cropped edges into view, with a little room for HUD and roofs.
    const slack=Math.min(width,height)*.16;
    function limit(view,span) {
      const standard=view*.48;
      const edge=Math.max(0,(span-view)/2);
      if(!compact)return edge>standard?edge+slack:standard;
      const target=edge+slack;
      return Math.max(edge,standard+(target-standard)*compact);
    }
    return {x:limit(width,size*(Math.abs(m.a)+Math.abs(m.c))),
      y:limit(height,size*(Math.abs(m.b)+Math.abs(m.d)))};
  }
  // Zoom around a screen point, optionally translating it with a moving pinch centroid.
  function zoomAnchor(camera,zoom,originX,originY,from,to=from){
    const ratio=zoom/camera.zoom;
    return {x:camera.x+(to.x-from.x)+(1-ratio)*(from.x-originX),
      y:camera.y+(to.y-from.y)+(1-ratio)*(from.y-originY)};
  }

  // null means the key is not a map arrow; a boundary arrow is still consumed.
  function stepPlot(plot,size,key){
    switch(key){
      case 'ArrowLeft':return plot%size>0?plot-1:plot;
      case 'ArrowRight':return plot%size<size-1?plot+1:plot;
      case 'ArrowUp':return plot>=size?plot-size:plot;
      case 'ArrowDown':return plot<size*(size-1)?plot+size:plot;
      default:return null;
    }
  }
  return {axes, inverse, homeYaw, fit, compactView, framingScale, panLimits, zoomAnchor, stepPlot};
})();

if (typeof module !== 'undefined' && module.exports) module.exports = FarmCamera;
