#target aftereffects
(function(){
var folder=Folder.selectDialog("Select intro manila folder (1.jpeg to 15.jpeg)");
if(!folder)return;
var audioFile=File.openDialog("Select voiceover audio (Cancel to skip)");
var duration=9, factor=1;
var files=[],missing=[];
for(var i=1;i<=15;i++){
 var f=new File(folder.fsName+"/"+i+".jpeg");
 if(!f.exists)f=new File(folder.fsName+"/"+i+".jpg");
 if(f.exists)files.push(f);else missing.push(i);
}
if(missing.length){alert("Missing numbered photos: "+missing.join(", "));return;}
app.beginUndoGroup("Bilibid Rewind");
try{
if(!app.project)app.newProject();
var audioItem=null;
if(audioFile){
 audioItem=app.project.importFile(new ImportOptions(audioFile));
 if(!audioItem.hasAudio){alert("Selected file has no audio.");return;}
}
var defaultDuration=audioItem?String(Math.ceil(audioItem.duration*30)/30):"9";
var input=prompt("Composition duration in seconds (audio duration suggested if selected):",defaultDuration);
if(input===null)return;
duration=Number(input);
if(!isFinite(duration)||duration<1||duration>600){alert("Enter a duration between 1 and 600 seconds.");return;}
duration=Math.round(duration*30)/30;
factor=duration/12;
var c=app.project.items.addComp("Bilibid Rewind",2880,1080,1,duration,30);
c.bgColor=[0.07,0.05,0.04];c.motionBlur=true;c.shutterAngle=180;
c.layers.addSolid(c.bgColor,"Background",2880,1080,1,duration);
var step=1900;
// Center-crossing times: fast middle sequence, progressively slower ending.
var times=[1.5,1.85,2.2,2.55,2.9,3.25,3.6,3.95,4.4,4.9,5.45,6.1,6.85,7.65,8.5];
function travel(t){
 t=t/factor;
 if(t<=times[0])return 0;
 if(t>=times[14])return 14*step;
 for(var n=0;n<14;n++)if(t<=times[n+1]){
 var u=(t-times[n])/(times[n+1]-times[n]);
 if(n===0)u=u*u*(2-u);
 if(n===13)u=1-Math.pow(1-u,2);
 return (n+u)*step;
 }
 return 14*step;
}
function txt(s,size,y,col){
 var l=c.layers.addText(s),p=l.property("Source Text"),d=p.value;
 d.fontSize=size;d.fillColor=col;d.justification=ParagraphJustification.CENTER_JUSTIFY;
 try{d.font="Montserrat-Bold";}catch(e){}
 p.setValue(d);l.property("Position").setValue([1440,y]);return l;
}
function fade(l,a,b){var p=l.property("Opacity");p.setValueAtTime(a*factor,0);p.setValueAtTime(b*factor,100);}
for(var j=0;j<15;j++){
 var item=app.project.importFile(new ImportOptions(files[j]));
 var l=c.layers.add(item);l.name=(j+1)+". "+files[j].name;l.motionBlur=true;
 var sc=Math.min(1750/item.width,710/item.height)*100;
 l.property("Scale").setValue([sc,sc]);
 var pos=l.property("Position");
 for(var k=0;k<=Math.ceil(255*factor);k++){var t=k/30;pos.setValueAtTime(t,[1440+j*step-travel(t),420]);}
 pos.setValueAtTime(duration,[1440+j*step-travel(duration),420]);
}
var opening=txt("NEW BILIBID PRISON",46,960,[0.92,0.85,0.74]);
opening.property("Opacity").setValueAtTime(1.2*factor,100);
opening.property("Opacity").setValueAtTime(1.5*factor,0);
var year=txt("1892",84,850,[0.89,0.78,0.62]);year.name="1892 (optional)";fade(year,8.5,9.1);year.enabled=false;
var sub=txt("SPANISH COLONIAL PERIOD",60,960,[0.92,0.85,0.74]);fade(sub,8.5,9.2);
var ruler=c.layers.addShape();ruler.name="Timeline ruler";var root=ruler.property("ADBE Root Vectors Group");
for(var n=0;n<75;n++){
 var g=root.addProperty("ADBE Vector Group"),v=g.property("ADBE Vectors Group");
 var path=v.addProperty("ADBE Vector Shape - Group"),shape=new Shape();
 shape.vertices=[[n*40-1480,0],[n*40-1480,n%5===0?25:12]];shape.closed=false;
 path.property("ADBE Vector Shape").setValue(shape);
 var stroke=v.addProperty("ADBE Vector Graphic - Stroke");
 stroke.property("ADBE Vector Stroke Color").setValue([0.65,0.53,0.38]);
 stroke.property("ADBE Vector Stroke Width").setValue(2);
}
ruler.property("Position").setValue([1440,885]);
if(audioItem){
 var audioLayer=c.layers.add(audioItem);
 audioLayer.name="Voiceover - "+audioItem.name;
 audioLayer.startTime=0;
 audioLayer.inPoint=0;
 audioLayer.outPoint=Math.min(duration,audioItem.duration);
 audioLayer.moveToEnd();
}
c.openInViewer();
}catch(e){alert(e.toString());}finally{app.endUndoGroup();}
})();