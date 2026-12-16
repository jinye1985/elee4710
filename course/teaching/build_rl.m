function [t,X,file]=build_rl(C)
% ELEE 4710 Lab 1B. Standard Simulink signal blocks, no electrical blockset.
% Run [t,X,file]=build_rl(0) in MATLAB. Pass C in F to add ideal shunt current.
% This equation model is a separate comparator for the manual electrical model.
% Writes one new SLX to the current writable folder. Retain the returned file.
if nargin==0, C=0; end
validateattributes(C,{'numeric'},{'scalar','nonnegative','finite','real'})
w=2*pi*60; phi=pi/6; L=.02; R=25; A=50*sqrt(2);
[~,id]=fileparts(tempname);
name=['ParallelRL_' id(end-7:end)];
file=fullfile(pwd,[name '.slx']);
assert(~isfile(file) && ~bdIsLoaded(name),'Name collision. Run again.')
load_system('simulink');
new_system(name);
guard=onCleanup(@()close_system(name,0));
txt=@(x) num2str(x,17);
set_param(name,'Solver','ode4','FixedStep',txt(1/60/240), ...
    'StopTime',txt(4/60),'SaveTime','off','SaveOutput','off');
% A*cos(wt+phi) is A*sin(wt+phi+pi/2).
add_block('simulink/Sources/Sine Wave',[name '/V'],'Amplitude',txt(A), ...
    'Frequency',txt(w),'Phase',txt(phi+pi/2),'Position',[20 80 60 110]);
add_block('simulink/Math Operations/Gain',[name '/IR'],'Gain',txt(1/R),'Position',[195 115 245 145]);
add_block('simulink/Math Operations/Gain',[name '/InvL'],'Gain',txt(1/L),'Position',[100 175 150 205]);
add_block('simulink/Continuous/Integrator',[name '/IL'], ...
    'InitialCondition',txt(A*sin(phi)/(w*L)),'Position',[195 175 245 205]);
% For this fixed sinusoidal voltage only, iC = -w*C*A*sin(wt+phi).
add_block('simulink/Sources/Sine Wave',[name '/IC'],'Amplitude',txt(-w*C*A), ...
    'Frequency',txt(w),'Phase',txt(phi),'Position',[195 270 245 300]);
add_block('simulink/Math Operations/Sum',[name '/SourceCurrent'], ...
    'Inputs','+++','IconShape','rectangular','Position',[325 205 350 280]);
add_block('simulink/Signal Routing/Mux',[name '/Signals'],'Inputs','4','Position',[440 48 445 200]);
add_block('simulink/Sinks/To Workspace',[name '/Log'],'VariableName','records', ...
    'SaveFormat','Timeseries','Position',[510 100 610 140]);
lines={'V/1','IR/1'; 'V/1','InvL/1'; 'InvL/1','IL/1'; 'IR/1','SourceCurrent/1'; ...
    'IL/1','SourceCurrent/2'; 'IC/1','SourceCurrent/3'; 'V/1','Signals/1'; ...
    'IR/1','Signals/2'; 'IL/1','Signals/3'; 'SourceCurrent/1','Signals/4'; 'Signals/1','Log/1'};
for k=1:size(lines,1)
    add_line(name,lines{k,1},lines{k,2},'autorouting','on')
end
save_system(name,file)
s=sim(name,'ReturnWorkspaceOutputs','on');
r=s.get('records');
t=r.Time(:); X=reshape(r.Data,[],4);
% Drop the repeated endpoint before Fourier analysis.
t=t(1:end-1); X=X(1:end-1,:);
end