#target aftereffects
(function(){
var folder=Folder.selectDialog("Select extracted Bilibid_Photos folder");
if(!folder)return;
var names=["2026.jpg","1970.jpg","1940.jpg","1905.jpg","1890.jpg","old-bilibid.jpg"];
var years=["2026","1970","1940","1905","1890",""];
var captions=["NEW BILIBID PRISON","POSTWAR ERA","COMMONWEALTH PERIOD","BUREAU OF PRISONS","SPANISH COLONIAL MANILA","SPANISH COLONIAL PERIOD"];
var files=[], ids=[];
for(var i=0;i<names.length;i++){var f=new File(folder.fsName+"/"+names[i]);if(f.exists){files.push(f);ids.push(i);}}
if(ids[0]!==0 || ids[ids.length-1]!==5){alert("Required: 2026.jpg and old-bilibid.jpg");return;}
app.beginUndoGroup("Bilibid Rewind");
try{
if(!app.project)app.newProject();
var c=app.project.items.addComp("Bilibid Rewind",2880,1080,1,12,30);
c.bgColor=[0.07,0.05,0.04];c.motionBlur=true;c.shutterAngle=270;
c.layers.addSolid([0.07,0.05,0.04],"Background",2880,1080,1,12);
var end=8.5, count=files.length, step=1900;
function travel(t){var u=Math.min(1,Math.max(0,(t-0.5)/(end-0.5)));return (count-1)*step*(1-Math.pow(1-u,2.5));}
function txt(s,size,y,col){var l=c.layers.addText(s);var p=l.property("Source Text"),d=p.value;d.fontSize=size;d.fillColor=col;d.justification=ParagraphJustification.CENTER_JUSTIFY;try{d.font="Montserrat-Bold";}catch(e){}p.setValue(d);l.property("Position").setValue([1440,y]);return l;}
for(var j=0;j<count;j++){
var item=app.project.importFile(new ImportOptions(files[j]));
var l=c.layers.add(item);l.name=names[ids[j]];l.motionBlur=true;
var sc=Math.min(1750/item.width,710/item.height)*100;
l.property("Scale").setValue([sc,sc]);
var pos=l.property("Position");
for(var k=0;k<=255;k++){var time=k/30;pos.setValueAtTime(time,[1440+j*step-travel(time),420]);}
pos.setValueAtTime(12,[1440+j*step-travel(12),420]);
}
var year=txt("",84,850,[0.89,0.78,0.62]);
var sub=txt("",46,960,[0.92,0.85,0.74]);
var yp=year.property("Source Text"),sp=sub.property("Source Text");
for(var frame=0;frame<=255;frame++){
var time=frame/30, idx=Math.min(count-1,Math.round(travel(time)/step)), id=ids[idx];
var yd=yp.value;yd.text=years[id];yp.setValueAtTime(time,yd);
var sd=sp.value;sd.text=captions[id];sp.setValueAtTime(time,sd);
}
var ruler=c.layers.addShape();ruler.name="Timeline ruler";var root=ruler.property("ADBE Root Vectors Group");
for(var n=0;n<75;n++){var g=root.addProperty("ADBE Vector Group");var v=g.property("ADBE Vectors Group");var path=v.addProperty("ADBE Vector Shape - Group");var shape=new Shape();shape.vertices=[[n*40-1480,0],[n*40-1480,n%5===0?25:12]];shape.closed=false;path.property("ADBE Vector Shape").setValue(shape);var stroke=v.addProperty("ADBE Vector Graphic - Stroke");stroke.property("ADBE Vector Stroke Color").setValue([0.65,0.53,0.38]);stroke.property("ADBE Vector Stroke Width").setValue(2);}
ruler.property("Position").setValue([1440,885]);
c.openInViewer();
}catch(e){alert(e.toString());}finally{app.endUndoGroup();}
})();