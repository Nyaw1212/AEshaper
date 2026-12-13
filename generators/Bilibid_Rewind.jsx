#target aftereffects
(function(){
var folder=Folder.selectDialog("Select intro manila folder (1.jpeg to 15.jpeg)");
if(!folder)return;
var audioFile=File.openDialog("Select voiceover audio (Cancel to skip)");
var duration=9, factor=1;
var selection=prompt("Photo numbers in rewind order (comma separated):","1,3,5,6,9,12,15");
if(selection===null)return;
var parts=selection.split(","), ids=[], files=[],missing=[];
for(var q=0;q<parts.length;q++){
 var i=Number(parts[q]);
 if(i<1||i>15||i!==Math.floor(i)||(q>0&&i<=ids[q-1])){alert("Use ascending unique photo numbers from 1 to 15.");return;}
 ids.push(i);
 var f=new File(folder.fsName+"/"+i+".jpeg");
 if(!f.exists)f=new File(folder.fsName+"/"+i+".jpg");
 if(f.exists)files.push(f);else missing.push(i);
}
if(ids.length<2||ids[0]!==1||ids[ids.length-1]!==15){alert("Include photo 1 first and photo 15 last.");return;}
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
c.bgColor=[0.07,0.05,0.04];c.motionBlur=true;c.shutterAngle=60;
c.layers.addSolid(c.bgColor,"Background",2880,1080,1,duration);
var step=1900, count=files.length;
var holdInput=prompt("Final photo hold in seconds:",String(Math.min(3,duration*0.3)));
if(holdInput===null)return;
var finalHold=Number(holdInput);
if(!isFinite(finalHold)||finalHold<=0||finalHold>=duration){alert("Final hold must be greater than zero and shorter than composition.");return;}
var arrival=duration-finalHold, segments=[], cursor=0, totalWeight=0;
for(var n=0;n<count-1;n++)totalWeight+=1+n*0.16;
for(var n=0;n<count-1;n++){
 var span=arrival*(1+n*0.16)/totalWeight;
 var hold=span*(n===0?0.78:0.60);
 segments.push({start:cursor,move:cursor+hold,end:cursor+span});
 cursor+=span;
}
function travel(t){
 for(var n=0;n<segments.length;n++){
 var seg=segments[n];
 if(t<=seg.move)return n*step;
 if(t<seg.end){var u=(t-seg.move)/(seg.end-seg.move);return (n+u*u*(3-2*u))*step;}
 }
 return (count-1)*step;
}
function txt(s,size,y,col){
 var l=c.layers.addText(s),p=l.property("Source Text"),d=p.value;
 d.fontSize=size;d.fillColor=col;d.justification=ParagraphJustification.CENTER_JUSTIFY;
 try{d.font="Montserrat-Bold";}catch(e){}
 p.setValue(d);l.property("Position").setValue([1440,y]);return l;
}
function fade(l,a,b){var p=l.property("Opacity");p.setValueAtTime(a*factor,0);p.setValueAtTime(b*factor,100);}
for(var j=0;j<count;j++){
 var item=app.project.importFile(new ImportOptions(files[j]));
 var l=c.layers.add(item);l.name=ids[j]+". "+files[j].name;l.motionBlur=true;
 var sc=Math.min(1750/item.width,710/item.height)*100;
 l.property("Scale").setValue([sc,sc]);
 var pos=l.property("Position");
 for(var k=0;k<=Math.ceil(arrival*30);k++){var t=k/30;pos.setValueAtTime(t,[1440+j*step-travel(t),420]);}
 pos.setValueAtTime(duration,[1440+j*step-travel(duration),420]);
}
// Suggested labels; edit in AE to match verified dates of source photos.
var labels={1:"PRESENT DAY",2:"MODERN MANILA",3:"MODERN MANILA",4:"POSTWAR ERA",5:"POSTWAR ERA",6:"WORLD WAR II",7:"COMMONWEALTH PERIOD",8:"COMMONWEALTH PERIOD",9:"AMERICAN COLONIAL PERIOD",10:"AMERICAN COLONIAL PERIOD",11:"AMERICAN COLONIAL PERIOD",12:"AMERICAN COLONIAL PERIOD",13:"SPANISH COLONIAL PERIOD",14:"SPANISH COLONIAL PERIOD",15:"SPANISH COLONIAL PERIOD"};
for(var j=0;j<count;j++){
 var label=txt(labels[ids[j]],60,960,[0.92,0.85,0.74]);
 label.name="Era - "+ids[j]+" - "+labels[ids[j]];
 label.inPoint=j===0?0:segments[j-1].move+(segments[j-1].end-segments[j-1].move)/2;
 label.outPoint=j===count-1?duration:segments[j].move+(segments[j].end-segments[j].move)/2;
}
var year=txt("1892",84,850,[0.89,0.78,0.62]);year.name="1892 (optional)";year.inPoint=arrival;year.enabled=false;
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