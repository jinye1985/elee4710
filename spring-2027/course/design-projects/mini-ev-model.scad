// ELEE 4710  /  Chassis plate  /  edit in millimeters
// Concept geometry for review only.
$fn=96;
length = 130;
width = 75;
thickness = 3;
hole_diameter = 3.4;
difference(){
 translate([-length/2,-width/2,0]) cube([length,width,thickness]);
 for(x=[-50,-25,25,50], y=[-25,25])
    translate([x,y,-1]) cylinder(d=hole_diameter,h=thickness+2);
 for(y=[-14,14])
    translate([-16,y-2,-1]) cube([32,4,thickness+2]);
}
