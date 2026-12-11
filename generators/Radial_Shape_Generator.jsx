(function () {
    var comp = app.project && app.project.activeItem;
    if (!(comp instanceof CompItem)) { alert('Open a composition first.'); return; }
    var w = new Window('dialog', 'Radial Shape Generator');
    w.alignChildren = 'fill';
    function field(label, value) {
        var g = w.add('group'); g.add('statictext', undefined, label);
        var e = g.add('edittext', undefined, value); e.characters = 8; return e;
    }
    var nField = field('Number of segments', '6');
    var outerField = field('Outer diameter (px)', '860');
    var innerField = field('Center diameter (px)', '320');
    var gapField = field('Angular gap (degrees)', '3');
    var ringField = field('Gap around center (px)', '5');
    var buttons = w.add('group'); buttons.alignment = 'right';
    buttons.add('button', undefined, 'Cancel', {name:'cancel'});
    buttons.add('button', undefined, 'Generate', {name:'ok'});
    if (w.show() !== 1) return;
    var n = Number(nField.text), outer = Number(outerField.text), inner = Number(innerField.text), gap = Number(gapField.text), ring = Number(ringField.text);
    if (!isFinite(n) || n !== Math.floor(n) || n < 2 || n > 60 || !isFinite(outer) || !isFinite(inner) || !isFinite(gap) || !isFinite(ring) || inner <= 0 || ring < 0 || outer <= inner + 2*ring || gap < 0 || gap >= 360/n) { alert('Invalid dimensions, segment count or gap.'); return; }
    var cx = comp.width/2, cy = comp.height/2;
    var created = [];
    function layer(name) {
        var l = comp.layers.addShape(); created.push(l); l.name = name;
        l.property('ADBE Transform Group').property('ADBE Anchor Point').setValue([0,0]);
        l.property('ADBE Transform Group').property('ADBE Position').setValue([cx,cy]);
        return l;
    }
    function root(l) { return l.property('ADBE Root Vectors Group'); }
    function fill(l, color) {
        var f = root(l).addProperty('ADBE Vector Graphic - Fill');
        f.property('ADBE Vector Fill Color').setValue(color);
    }
    // Exact annular sector using cubic Bezier arcs, subdivided to <=90 degrees.
    function sector(r1,r2,a,b) {
        var v=[], ins=[], outs=[];
        function point(r,t) { return [r*Math.cos(t),r*Math.sin(t)]; }
        function add(p) { v.push(p); ins.push([0,0]); outs.push([0,0]); }
        function arc(r,start,end) {
            var steps=Math.ceil(Math.abs(end-start)/(Math.PI/2)), d=(end-start)/steps;
            add(point(r,start));
            for(var j=0;j<steps;j++) {
                var t=start+j*d, u=t+d, k=4/3*Math.tan(d/4)*r;
                outs[v.length-1]=[-k*Math.sin(t),k*Math.cos(t)];
                add(point(r,u)); ins[v.length-1]=[k*Math.sin(u),-k*Math.cos(u)];
            }
        }
        arc(r2,a,b); arc(r1,b,a);
        var s=new Shape(); s.vertices=v; s.inTangents=ins; s.outTangents=outs; s.closed=true; return s;
    }
    app.beginUndoGroup('Generate radial shapes');
    try {
        for(var i=n-1;i>=0;i--) {
            var l=layer('RADIAL_SEGMENT_'+('0'+(i+1)).slice(-2));
            var a=(-90+i*360/n+gap/2)*Math.PI/180;
            var b=(-90+(i+1)*360/n-gap/2)*Math.PI/180;
            var p=root(l).addProperty('ADBE Vector Shape - Group');
            p.property('ADBE Vector Shape').setValue(sector(inner/2+ring,outer/2,a,b));
            var shade=0.55+0.12*(i%3); fill(l,[shade,shade,shade]);
        }
        var center=layer('RADIAL_CENTER');
        var e=root(center).addProperty('ADBE Vector Shape - Ellipse');
        e.property('ADBE Vector Ellipse Size').setValue([inner,inner]);
        fill(center,[1,1,1]);
    } catch(err) {
        for(var k=created.length-1;k>=0;k--) { try { created[k].remove(); } catch(ignore) {} }
        alert('Generation failed: '+err.toString());
    } finally { app.endUndoGroup(); }
})();
