// ELEE 4710  /  Vacuum deck  /  edit in millimeters
// Concept geometry for review only.
$fn=96;
deck = 150;
port = 38;
thickness = 3;
difference(){
 cylinder(d=deck,h=thickness);
 translate([24,0,-1]) cylinder(d=port,h=thickness+2);
 for(x=[-42,42],y=[-34,34])
   translate([x,y,-1]) cylinder(d=3.4,h=thickness+2);
}
