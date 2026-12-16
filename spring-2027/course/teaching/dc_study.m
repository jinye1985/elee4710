function s=dc_study(mode,Ia,Va,flux)
% ELEE 4710 Lab 3B. Run dc_study or dc_study('generator',60,100,1).
% Magnitudes in SI. Motor current enters, generator current leaves.
% flux is relative to the separate motor or generator calibration.
% Keep field current, shaft load and rotational loss accounting independent.
if nargin<1, mode='motor'; end
if nargin<2, Ia=6; end
if nargin<3, Va=100; end
if nargin<4, flux=1; end
validateattributes([Ia Va flux],{'numeric'},{'real','numel',3,'finite','positive'})
Ra=.1; wm0=1000*2*pi/60;
switch mode
    case 'motor', sg=-1;
    case 'generator', sg=1;
    otherwise, error('Choose motor or generator')
end
E0=100+sg*6*Ra;
K=flux*E0/wm0;
E=Va+sg*Ia*Ra;
assert(E>0,'Use the positive speed range')
w=E/K;
s=struct('emf_V',E,'K_SI',K,'speed_rpm',w*60/(2*pi), ...
    'torqueMagnitude_Nm',K*Ia,'copper_W',Ia^2*Ra, ...
    'conversionMagnitude_W',E*Ia,'terminalArmature_W',Va*Ia);
end