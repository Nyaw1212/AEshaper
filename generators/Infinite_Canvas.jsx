#target aftereffects
(function(){
var titles=["PDL TRANSFERS","COUNTER-CONTRABAND","ZERO-TOLERANCE POLICY"], photos=[], holds=[], data=[];
for(var i=0;i<3;i++){
 var f=File.openDialog("Select photo for "+titles[i]+" (Cancel for placeholder)");
 photos.push(f);
 var h=prompt("Hold seconds for "+titles[i],"8");
 if(h===null)return;
 h=Number(h);if(!isFinite(h)||h<3||h>120){alert("Use 3-120 seconds.");return;}holds.push(h);
}
var raw=prompt("Verified cumulative transfer totals, comma separated (blank for symbolic transfer animation)","");
if(raw===null)return;
if(raw.replace(/\s/g,"")!==""){
 var a=raw.split(",");
 for(var i=0;i<a.length;i++){var v=Number(a[i]);if(!isFinite(v)||v<0||v!==Math.floor(v)||(i&&v<data[i-1])){alert("Use nonnegative cumulative whole numbers in chronological order.");return;}data.push(v);}
 if(data.length<2||data.length>12||data[data.length-1]===0){alert("Use 2-12 totals with positive final total.");return;}
}
var audio=File.openDialog("Optional narration audio (Cancel to skip)");
var W=2880,H=1080, transit=2, starts=[0,holds[0]+transit,holds[0]+holds[1]+2*transit], dur=starts[2]+holds[2];
var centers=[[0,0],[3400,-700],[6800,500]], white=[.94,.94,.94], muted=[.55,.55,.55], red=[.9,.25,.25];
app.beginUndoGroup("Infinite Canvas");
try{
if(!app.project)app.newProject();
var c=app.project.items.addComp("NBP Infinite Canvas Prototype",W,H,1,dur,30);
c.bgColor=[.065,.065,.065];c.motionBlur=true;c.shutterAngle=90;
c.layers.addSolid(c.bgColor,"Background",W,H,1,dur);
var world=c.layers.addNull();world.name="WORLD_CTRL";
var wt=world.property("ADBE Transform Group");
wt.property("ADBE Anchor Point").setValue([0,0]);
wt.property("ADBE Position").setValue([0,0]);
function parent(l,x,y){l.parent=world;l.property("ADBE Transform Group").property("ADBE Position").setValue([x,y]);l.motionBlur=true;return l;}
function txt(s,x,y,size,col){var l=c.layers.addText(s),p=l.property("ADBE Text Properties").property("ADBE Text Document"),d=p.value;d.fontSize=size;d.fillColor=col;d.justification=ParagraphJustification.CENTER_JUSTIFY;try{d.font="Montserrat-Bold";}catch(e){}p.setValue(d);return parent(l,x,y);}
function fade(l,t){var p=l.property("ADBE Transform Group").property("ADBE Opacity");p.setValueAtTime(t,0);p.setValueAtTime(t+.65,100);}
function line(name,pts,col,width,t,span,closed){
 var l=c.layers.addShape();l.name=name;parent(l,0,0);
 var root=l.property("ADBE Root Vectors Group"),g=root.addProperty("ADBE Vector Group"),v=g.property("ADBE Vectors Group");
 var p=v.addProperty("ADBE Vector Shape - Group"),s=new Shape();s.vertices=pts;s.closed=!!closed;p.property("ADBE Vector Shape").setValue(s);
 var st=v.addProperty("ADBE Vector Graphic - Stroke");st.property("ADBE Vector Stroke Color").setValue(col);st.property("ADBE Vector Stroke Width").setValue(width);
 if(span>0){var tr=v.addProperty("ADBE Vector Filter - Trim"),e=tr.property("ADBE Vector Trim End");e.setValueAtTime(t,0);e.setValueAtTime(t+span,100);}
 return l;
}
function circle(name,x,y,r,col,width,t,span){var p=[];for(var k=0;k<64;k++){var a=k*Math.PI/32;p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}return line(name,p,col,width,t,span,true);}
function rect(name,x,y,w,h,col,width,t,span){return line(name,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,width,t,span,true);}
function photo(i,x,y,t){if(photos[i]){var item=app.project.importFile(new ImportOptions(photos[i])),l=c.layers.add(item);parent(l,x,y);var sc=Math.min(1180/item.width,650/item.height)*100;l.property("ADBE Transform Group").property("ADBE Scale").setValue([sc,sc]);fade(l,t);}else{rect("Photo placeholder",x-590,y-325,1180,650,muted,3,t,.6);fade(txt("PHOTO "+(i+1),x,y,50,muted),t);}}
function camera(t,x,y,z){wt.property("ADBE Scale").setValueAtTime(t,[z*100,z*100]);wt.property("ADBE Position").setValueAtTime(t,[W/2-x*z,H/2-y*z]);}
function smooth(u){return u*u*(3-2*u);}
var dot=c.layers.addShape();dot.name="Traveling dot";parent(dot,0,0);
var dg=dot.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
dg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([24,24]);
dg.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(white);
var dp=dot.property("ADBE Transform Group").property("ADBE Position");
for(var i=0;i<3;i++){
 var x=centers[i][0],y=centers[i][1],t=starts[i],end=t+holds[i];
 camera(t,x,y,1);camera(end,x,y,1);
 dp.setValueAtTime(t,[x,y+420]);dp.setValueAtTime(end,[x,y+420]);
 fade(txt(titles[i],x,y-390,85,white),t);
 photo(i,x+650,y+20,t+holds[i]*.35);
 if(i<2){
 var nx=centers[i+1][0],ny=centers[i+1][1];
 line("Travel route "+i,[[x,y+420],[nx,ny+420]],muted,4,end,transit,false);
 for(var k=1;k<=60;k++){var u=k/60,e=smooth(u),xx=x+(nx-x)*e,yy=y+(ny-y)*e;camera(end+transit*u,xx,yy,1-.25*Math.sin(Math.PI*u));dp.setValueAtTime(end+transit*u,[xx,yy+420]);}
 }
 if(i===0){
 if(data.length){
 var max=data[data.length-1],p=[[-1200+x,y+280],[-1200+x,y-230]],base=y+280;
 line("Graph axes",[[x-1200,y-230],[x-1200,base],[x-100,base]],muted,3,t,.6,false);
 var pts=[];
 for(var k=0;k<data.length;k++){var xx=x-1150+k*1000/(data.length-1),yy=base-460*data[k]/max;pts.push([xx,yy]);fade(txt(String(data[k]),xx,yy-25,32,white),t+.7+k*(holds[i]*.4/data.length));}
 line("Verified cumulative totals",pts,white,7,t+.6,holds[i]*.45,false);
 fade(txt("CUMULATIVE PDL TRANSFERS",x-650,y+350,35,muted),t+.6);
 }else{
 line("Symbolic transfer arrow",[[x-1100,y+180],[x-850,y+180],[x-850,y-30],[x-300,y-30],[x-420,y-150],[x-300,y-30],[x-420,y+90]],white,8,t+.4,holds[i]*.45,false);
 fade(txt("DECONGESTION INITIATIVES",x-700,y+300,42,white),t+.7);
 }
 }else if(i===1){
 rect("Prohibited item outline",x-750,y-160,200,330,white,6,t,.8);
 circle("Prohibition ring",x-650,y+5,240,red,13,t+.7,1.2);
 line("Prohibition slash",[[x-820,y-165],[x-480,y+175]],red,13,t+1.8,.7,false);
 }else{
 circle("Zero outline",x-650,y-15,230,white,9,t,.9);
 fade(txt("0",x-650,y+100,330,white),t+.7);
 fade(txt("PDL  /  PERSONNEL",x-650,y+310,48,white),t+1.3);
 }
}
dot.moveToBeginning();
if(audio){var ai=app.project.importFile(new ImportOptions(audio));if(ai.hasAudio){var al=c.layers.add(ai);al.outPoint=Math.min(dur,ai.duration);al.moveToEnd();}else alert("Selected audio has no audio track.");}
c.openInViewer();
}catch(e){alert(e.toString()+" at line "+e.line);}finally{app.endUndoGroup();}
})();