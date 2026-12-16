function s=transformer_study(m,pfSign,oc,sc)
% ELEE 4710 Lab 2B. Run transformer_study or transformer_study(4,-.8).
% m = sending step-up and receiving step-down factor.
% Positive pfSign denotes lagging, negative leading. Single-phase RMS.
% oc and sc are independent Task 2 primary [V A W] data.
if nargin<1, m=1; end
if nargin<2, pfSign=.8; end
if nargin<3, oc=[230 .45 30]; end
if nargin<4, sc=[19.1 8.7 42.3]; end
validateattributes(m,{'numeric'},{'positive','real','finite','scalar'})
assert(isscalar(pfSign) && abs(pfSign)>0 && abs(pfSign)<=1)
for v={oc,sc}
    d=v{1};
    assert(numel(d)==3 && all(isfinite(d)) && all(d>0) && d(1)*d(2)>=d(3))
end
Rc=oc(1)^2/oc(3); Xm=oc(1)/sqrt(oc(2)^2-(oc(3)/oc(1))^2);
Req=sc(3)/sc(2)^2; Xeq=sqrt((sc(1)/sc(2))^2-Req^2);
% Approximate regulation using first-order series voltage drop.
Ir=100/230;
drop=Ir*(Req*abs(pfSign)+Xeq*sign(pfSign)*sqrt(1-pfSign^2));
zLine=60*exp(1i*deg2rad(53.1));
zLoad=500*exp(1i*deg2rad(36.87));
I=13200*m/(zLine+m^2*zLoad);
Vload=m*I*zLoad;
Pin=real(13200*m*conj(I));
Ploss=abs(I)^2*real(zLine);
Pload=abs(m*I)^2*real(zLoad);
s=struct('Rc',Rc,'Xm',Xm,'Req',Req,'Xeq',Xeq, ...
    'ratedCopper_W',Ir^2*Req,'approxReg_pct',100*drop/(230-drop), ...
    'lineCurrent_A',I,'load_V',Vload,'lineLoss_W',Ploss, ...
    'input_W',Pin,'load_W',Pload,'eta_pct',100*Pload/Pin);
end