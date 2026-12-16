// ELEE 4710  /  Three-blade rotor study  /  edit in millimeters
// Concept geometry for review only.
$fn=96;
// Static display study only. No rotating assembly or shaft interface.
radius = 100;
hub = 16;
root_chord = 22;
tip_chord = 12;
thickness = 2;
tip_x = sqrt(radius*radius - tip_chord*tip_chord/4);
linear_extrude(height=thickness) union(){
 circle(r=hub);
 for(a=[0,120,240]) rotate([0,0,a])
    polygon([[hub/2,-root_chord/2],[tip_x,-tip_chord/2],
             [tip_x,tip_chord/2],[hub/2,root_chord/2]]);
}
