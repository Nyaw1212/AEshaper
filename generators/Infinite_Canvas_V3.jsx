#target aftereffects
(function(){
var root=Folder.selectDialog("Select Segment_06");if(!root)return;
var W=1920,H=1080,fps=30,white=[.94,.94,.94],muted=[.55,.55,.55],red=[.9,.25,.25];
var titles=["INSTITUTIONAL REFORMS","PDL TRANSFERS","COUNTER-CONTRABAND","GREYHOUND OPERATIONS"];
var files=[],photos=[],starts=[],holds=[],dur=0,centers=[[0,0],[3400,-700],[6800,500],[10200,-400]];
for(var i=0;i<4;i++){
 var folder=new Folder(root.fsName+"/"+i), f=new File(folder.fsName+"/"+i+"N.mp3");
 if(!f.exists){alert("Missing narration: "+f.fsName);return;}files.push(f);
 var a=folder.getFiles(function(v){return v instanceof File && /^\d+PA?\.(jpg|jpeg|png)$/i.test(v.name);});
 a.sort(function(a,b){return parseInt(a.name,10)-parseInt(b.name,10);});photos.push(a);
}
app.beginUndoGroup("Infinite Canvas V3");
try{
if(!app.project)app.newProject();
var audio=[];
for(var i=0;i<4;i++){var item=app.project.importFile(new ImportOptions(files[i]));if(!item.hasAudio||item.duration<=0)throw Error("Invalid narration "+i);audio.push(item);starts.push(dur);var h=Math.ceil(item.duration*fps)/fps;holds.push(h);dur+=h;}
var c=app.project.items.addComp("NBP Segment 06 V3 - Scenes 0-3",W,H,1,dur,fps);
c.bgColor=[.065,.065,.065];c.motionBlur=true;c.shutterAngle=180;
c.layers.addSolid(c.bgColor,"Background",W,H,1,dur);
var world=c.layers.addNull();world.name="WORLD_CTRL";
var wt=world.property("ADBE Transform Group");wt.property("ADBE Anchor Point").setValue([0,0]);wt.property("ADBE Position").setValue([0,0]);
function parent(l,x,y){l.parent=world;l.property("ADBE Transform Group").property("ADBE Position").setValue([x,y]);l.motionBlur=true;return l;}
function txt(s,x,y,size,col){var l=c.layers.addText(s),p=l.property("ADBE Text Properties").property("ADBE Text Document"),d=p.value;d.fontSize=size;d.fillColor=col;d.justification=ParagraphJustification.CENTER_JUSTIFY;try{d.font="Montserrat-Bold";}catch(e){}p.setValue(d);return parent(l,x,y);}
function fade(l,t){var p=l.property("ADBE Transform Group").property("ADBE Opacity");p.setValueAtTime(0,0);p.setValueAtTime(t,0);p.setValueAtTime(t+.65,100);}
var drawing=false, drawEnd=0, lastPoint=null;
function line(name,pts,col,width,t,span,closed){
 var l=c.layers.addShape();l.name=name;parent(l,0,0);
 var root=l.property("ADBE Root Vectors Group"),g=root.addProperty("ADBE Vector Group"),v=g.property("ADBE Vectors Group");
 var p=v.addProperty("ADBE Vector Shape - Group"),s=new Shape();s.vertices=pts;s.closed=!!closed;p.property("ADBE Vector Shape").setValue(s);
 var st=v.addProperty("ADBE Vector Graphic - Stroke");st.property("ADBE Vector Stroke Color").setValue(col);st.property("ADBE Vector Stroke Width").setValue(width);
 if(span>0){var tr=v.addProperty("ADBE Vector Filter - Trim"),e=tr.property("ADBE Vector Trim End");e.setValueAtTime(t,0);e.setValueAtTime(t+span,100);}
 if(drawing && span>0){
 var path=pts.slice(0);if(closed)path.push(pts[0]);
 var lengths=[0],total=0;for(var j=1;j<path.length;j++){var dx=path[j][0]-path[j-1][0],dy=path[j][1]-path[j-1][1];total+=Math.sqrt(dx*dx+dy*dy);lengths.push(total);}
 if(total>0){
 var begin=Math.max(t,drawEnd+.08),finish=begin+span;
 var trim=l.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim").property("ADBE Vector Trim End");
 while(trim.numKeys)trim.removeKey(1);trim.setValueAtTime(begin,0);trim.setValueAtTime(finish,100);
 if(lastPoint)dp.setValueAtTime(Math.max(0,begin-.08),lastPoint);
 for(var j=0;j<path.length;j++){var kt=begin+span*lengths[j]/total;dp.setValueAtTime(kt,path[j]);var ki=dp.nearestKeyIndex(kt);dp.setInterpolationTypeAtKey(ki,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);try{dp.setSpatialAutoBezierAtKey(ki,false);dp.setSpatialContinuousAtKey(ki,false);dp.setSpatialTangentsAtKey(ki,[0,0],[0,0]);}catch(ignore){}}
 drawEnd=finish;lastPoint=path[path.length-1];
 }}
 return l;
}
function circle(name,x,y,r,col,width,t,span){var p=[];for(var k=0;k<64;k++){var a=k*Math.PI/32;p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}return line(name,p,col,width,t,span,true);}
function rect(name,x,y,w,h,col,width,t,span){return line(name,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,width,t,span,true);}

function camera(t,x,y,z){wt.property("ADBE Scale").setValueAtTime(t,[z*100,z*100]);wt.property("ADBE Position").setValueAtTime(t,[W/2-x*z,H/2-y*z]);}
function smooth(u){return u*u*(3-2*u);}
var dot=c.layers.addShape();dot.name="Traveling dot";parent(dot,0,0);
var dg=dot.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
dg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([24,24]);
dg.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(white);
var dp=dot.property("ADBE Transform Group").property("ADBE Position");

function particle(name,x,y,radius){
 var l=c.layers.addShape();l.name=name;parent(l,x,y);
 var v=l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
 v.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([radius*2,radius*2]);
 v.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(white);return l;
}
function travel(l,a,b,t,d,arc){
 var p=l.property("ADBE Transform Group").property("ADBE Position");
 for(var k=0;k<=24;k++){var u=k/24,e=smooth(u);p.setValueAtTime(t+d*u,[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e-arc*Math.sin(Math.PI*u)]);}
}
function pulse(l,t,d){var p=l.property("ADBE Transform Group").property("ADBE Scale");p.setValueAtTime(t,[100,100]);p.setValueAtTime(t+d*.35,[115,115]);p.setValueAtTime(t+d*.7,[94,94]);p.setValueAtTime(t+d,[100,100]);}
function opacity(l,t,v){l.property("ADBE Transform Group").property("ADBE Opacity").setValueAtTime(t,v);}
for(var i=0;i<4;i++){
 var x=centers[i][0],y=centers[i][1],t=starts[i],end=t+holds[i],tr=i<3?Math.min(1.6,holds[i]*.25):0,stop=end-tr,span=Math.max(.01,stop-t),draw=Math.min(.55,span*.12);
 var al=c.layers.add(audio[i]);al.startTime=t;al.inPoint=t;al.outPoint=t+audio[i].duration;al.moveToEnd();
 camera(t,x,y,1);camera(stop,x,y,1);dp.setValueAtTime(t,[x,y+420]);dp.setValueAtTime(stop,[x,y+420]);
 var title=txt(titles[i],x,y-390,68,white);fade(title,t);
 var sx=photos[i].length?x-450:x,sy=y;
 drawing=true;drawEnd=t;lastPoint=[x,y+420];
 if(i===0){
 drawing=false;
 var labels=["DISCIPLINE","MANAGEMENT","SECURITY"];
 for(var j=0;j<3;j++){var px=x+(j-1)*520,at=t+span*(.12+j*.06),d=span*.24;
 var p=particle("Reform particle "+j,x,y+420,12);p.inPoint=at;p.outPoint=end;travel(p,[x,y+420],[px,y],at,d,130);
 var ring=circle("Reform orbit "+j,px,y,115,white,5,at+d,span*.12);ring.inPoint=at+d;
 var lab=txt(labels[j],px,y+195,34,white);fade(lab,at+d);
 pulse(p,at+d,span*.12);travel(p,[px,y],[x,y+420],t+span*.72,span*.23,100);opacity(p,t+span*.95,100);opacity(p,t+span*.95+Math.min(1/fps,span*.02),0);p.outPoint=t+span*.95+Math.min(1/fps,span*.02);}
 dp.setValueAtTime(t+span*.15,[x,y+420]);opacity(dot,0,100);opacity(dot,t+span*.12,100);opacity(dot,t+span*.18,0);opacity(dot,t+span*.95,0);opacity(dot,t+span*.95+Math.min(1/fps,span*.02),100);lastPoint=null;drawEnd=t+span*.95;
 }
 if(i===1){
 drawing=false;
 rect("Origin facility",sx-340,sy-130,240,260,white,5,t,draw);
 rect("Destination facility",sx+100,sy-130,240,260,white,5,t,draw);
 for(var j=0;j<6;j++){var ax=sx-290+(j%2)*90,ay=sy-75+Math.floor(j/2)*75,bx=ax+440,at=t+span*(.18+j*.045);
 var p=particle("Symbolic transfer particle "+j,ax,ay,9);p.inPoint=t;p.outPoint=end;travel(p,[ax,ay],[bx,ay],at,span*.28,100+j*8);pulse(p,at+span*.28,span*.1);}
 fade(txt("DECONGESTION INITIATIVES",sx,sy+230,34,white),t+span*.25);
 }
 if(i===2){
 drawing=false;
 var at=t+span*.12, hit=t+span*.29, emerge=t+span*.32, finish=t+span*.58;
 travel(dot,[x,y+420],[sx,sy],at,hit-at,150);
 var ds=dot.property("ADBE Transform Group").property("ADBE Scale");
 ds.setValueAtTime(at,[100,100]);ds.setValueAtTime(hit,[155,55]);ds.setValueAtTime(emerge,[65,155]);ds.setValueAtTime(finish,[100,100]);
 opacity(dot,hit,100);opacity(dot,emerge,0);
 var symbol=[rect("Item outline",-80,-140,160,280,white,6,0,0),circle("Prohibition ring",0,0,225,red,13,0,0),line("Prohibition slash",[[-160,-160],[160,160]],red,13,0,0,false)];
 for(var j=0;j<symbol.length;j++){var l=symbol[j],p=l.property("ADBE Transform Group");p.property("ADBE Position").setValue([sx,sy]);l.inPoint=emerge;var sc=p.property("ADBE Scale");sc.setValueAtTime(emerge,[3,3]);sc.setValueAtTime(emerge+(finish-emerge)*.55,[112,112]);sc.setValueAtTime(emerge+(finish-emerge)*.8,[94,94]);sc.setValueAtTime(finish,[100,100]);}
 dp.setValueAtTime(finish,[sx+225,sy]);opacity(dot,finish,0);opacity(dot,finish+span*.04,100);
 travel(dot,[sx+225,sy],[x,y+420],finish+span*.04,span*.22,100);
 drawEnd=t+span*.9;lastPoint=[x,y+420];
 }
 if(i===3){
 drawing=false;
 for(var j=0;j<12;j++){var gx=sx-300+(j%4)*150,gy=sy-210+Math.floor(j/4)*150;rect("Inspection cell "+j,gx,gy,115,115,muted,3,t+span*.05,draw);}
 var lens=c.layers.addShape();lens.name="Moving inspection lens";parent(lens,sx-200,sy-100);
 var v=lens.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
 v.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([190,190]);
 var st=v.addProperty("ADBE Vector Graphic - Stroke");st.property("ADBE Vector Stroke Color").setValue(white);st.property("ADBE Vector Stroke Width").setValue(9);
 var handle=lens.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
 var sh=new Shape();sh.vertices=[[67,67],[150,150]];sh.closed=false;handle.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh);
 var hs=handle.addProperty("ADBE Vector Graphic - Stroke");hs.property("ADBE Vector Stroke Color").setValue(white);hs.property("ADBE Vector Stroke Width").setValue(15);
 lens.inPoint=t+span*.15;fade(lens,t+span*.15);
 travel(lens,[sx-200,sy-100],[sx+200,sy-100],t+span*.15,span*.25,40);
 travel(lens,[sx+200,sy-100],[sx-150,sy+120],t+span*.4,span*.28,45);
 pulse(lens,t+span*.68,span*.15);
 fade(txt("AUTHORIZED SECURITY INSPECTIONS",sx,sy+340,28,muted),t+span*.3);
 }
 drawing=false;
 var bounce=Math.min(.32,Math.max(0,(stop-drawEnd)*.65));
 if(bounce>.04 && lastPoint){dp.setValueAtTime(drawEnd+bounce*.35,[lastPoint[0]+55,lastPoint[1]-85]);dp.setValueAtTime(drawEnd+bounce*.7,[lastPoint[0]+100,lastPoint[1]+15]);dp.setValueAtTime(drawEnd+bounce,[x,y+420]);}
 var n=photos[i].length;
 for(var j=0;j<n;j++){
 var item=app.project.importFile(new ImportOptions(photos[i][j])),l=c.layers.add(item);parent(l,x+450,y+20);
 var sc=Math.min(850/item.width,620/item.height)*100;l.property("ADBE Transform Group").property("ADBE Scale").setValue([sc,sc]);
 var a=t+span*.40+j*span*.60/n,b=t+span*.40+(j+1)*span*.60/n, f=Math.min(.35,(b-a)*.25);
 l.inPoint=a;l.outPoint=j===n-1?end:b;opacity(l,a,0);opacity(l,a+f,100);if(j<n-1){opacity(l,b-f,100);opacity(l,b,0);}
 }
 if(i<3){var nx=centers[i+1][0],ny=centers[i+1][1];var route=[],arc=i===0?420:(i===1?0:-380);
 for(var q=0;q<=60;q++){var u=q/60;route.push([x+(nx-x)*u,y+420+(ny-y)*u+arc*Math.sin(Math.PI*u)*(i===2?Math.cos(Math.PI*u):1)]);}
 var trail=line("Travel route "+i,route,white,4,stop,tr,false);
 var trim=trail.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim");
 var head=trim.property("ADBE Vector Trim End"),tail=trim.property("ADBE Vector Trim Start");
 var lengths=[0],total=0;for(var q=1;q<route.length;q++){var dx=route[q][0]-route[q-1][0],dy=route[q][1]-route[q-1][1];total+=Math.sqrt(dx*dx+dy*dy);lengths.push(total);}
 function fraction(u){var f=Math.max(0,Math.min(60,u*60)),j=Math.floor(f);return 100*(lengths[j]+(j<60?(lengths[j+1]-lengths[j])*(f-j):0))/total;}
 var lag=Math.min(.12,tr*.15),count=Math.max(2,Math.ceil((tr+lag)*fps));
 for(var q=0;q<=count;q++){var dt=(tr+lag)*q/count;head.setValueAtTime(stop+dt,fraction(smooth(Math.min(1,dt/tr))));tail.setValueAtTime(stop+dt,fraction(smooth(Math.max(0,Math.min(1,(dt-lag)/tr)))));}
 trail.enabled=false;
 for(var seg=0;seg<12;seg++){
 var weight=(seg+1)/12, piece=line("Comet gradient "+i+" / "+seg,route,white,1+3*weight,stop,tr,false);
 var tm=piece.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property("ADBE Vector Filter - Trim"), pe=tm.property("ADBE Vector Trim End"),ps=tm.property("ADBE Vector Trim Start");
 for(var q=0;q<=count;q++){var dt=(tr+lag)*q/count, hi=fraction(smooth(Math.min(1,dt/tr))),lo=fraction(smooth(Math.max(0,Math.min(1,(dt-lag)/tr))));ps.setValueAtTime(stop+dt,lo+(hi-lo)*seg/12);pe.setValueAtTime(stop+dt,lo+(hi-lo)*(seg+1)/12);}
 piece.property("ADBE Transform Group").property("ADBE Opacity").setValue(100*weight*weight);
 piece.inPoint=stop;piece.outPoint=Math.min(dur,end+lag);
 }
 var steps=Math.max(2,Math.ceil(tr*fps));for(var k=1;k<=steps;k++){var u=k/steps,e=smooth(u),xx=x+(nx-x)*e,yy=y+(ny-y)*e+arc*Math.sin(Math.PI*e)*(i===2?Math.cos(Math.PI*e):1);camera(stop+tr*u,xx,yy,1-.25*Math.sin(Math.PI*u));dp.setValueAtTime(stop+tr*u,[xx,yy+420]);}}
}
dot.moveToBeginning();c.openInViewer();
}catch(e){alert(e.toString()+" at line "+e.line);}finally{app.endUndoGroup();}
})();