function a = ac_study(Vrms,phase_deg,f,R,L,C,draw)
% ELEE 4710 Lab 1, Part B. Scalar SI inputs. Set C=0 to disconnect.
% Run in MATLAB with ac_study or ac_study(50,30,60,25,.020,0,true).
% Extend this file with your own parameter sweeps and independent checks.
if nargin==0
    Vrms=50; phase_deg=30; f=60; R=25; L=.020; C=0;
end
if nargin<6 || isempty(C), C=0; end
if nargin<7, draw=true; end
validateattributes([Vrms f R L],{'numeric'},{'numel',4,'positive','finite','real'})
validateattributes(C,{'numeric'},{'scalar','real','finite','nonnegative'})
validateattributes(phase_deg,{'numeric'},{'scalar','real','finite'})
w=2*pi*f;
V=Vrms*exp(1i*deg2rad(phase_deg));
Y=[1/R,1/(1i*w*L),1i*w*C];
I=V*Y;
I(4)=sum(I);
S=V*conj(I(4));
a=struct('V',V,'Z_ohm',1/sum(Y),'I_A',I,'I_rms_A',abs(I), ...
    'angle_deg',rad2deg(angle(I)),'P_W',real(S),'Q_var',imag(S), ...
    'VA',abs(S),'pf',real(S)/abs(S));
if ~draw, return; end
t=(0:400)'/(200*f);
x=sqrt(2)*real(exp(1i*w*t)*[V I]);
figure('Name','Parallel circuit')
subplot(3,1,1); plot(t,x(:,1)); grid on; ylabel('V'); xlabel('Time (s)')
subplot(3,1,2); plot(t,x(:,2:5)); grid on; ylabel('A'); xlabel('Time (s)')
legend('R','L','C','Total','Location','eastoutside')
subplot(3,1,3); hold on
for k=1:4
    quiver(0,0,real(I(k)),imag(I(k)),0,'LineWidth',1.3);
end
grid on; axis equal; xlabel('Real (A RMS)'); ylabel('Imaginary (A RMS)')
legend('R','L','C','Total','Location','eastoutside')
end