// ELEE 4710  /  Controller adapter  /  edit in millimeters
// Concept geometry for review only.
$fn=96;
length = 70;
width = 45;
thickness = 3;
footprint = [40,25];
difference(){
 translate([-length/2,-width/2,0]) cube([length,width,thickness]);
 for(x=[-29,29],y=[-17,17])
   translate([x,y,-1]) cylinder(d=3.4,h=thickness+2);
 for(x=[-1,1],y=[-1,1])
   translate([x*footprint[0]/2,y*footprint[1]/2,-1])
      cylinder(d=2.8,h=thickness+2);
}
