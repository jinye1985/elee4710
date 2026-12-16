function out=ac_fit(t,X,f)
% Fit each column to DC + A cos(wt) + B sin(wt). Column order: v, iR, iL, iSource.
% Use an integer number of cycles, preferably without a duplicated endpoint.
% Supply absolute time in seconds relative to the cosine reference.
t=t(:); w=2*pi*f;
assert(f>0 && isfinite(f) && size(X,1)==numel(t) && size(X,2)==4)
assert(numel(t)>3 && all(diff(t)>0) && all(isfinite(X(:))))
D=[ones(size(t)) cos(w*t) sin(w*t)];
assert(rank(D)==3,'Use more independent phase samples')
k=D\X;
z=(k(2,:)-1i*k(3,:))/sqrt(2);
S=z(1)*conj(z(4));
out=struct('dc',k(1,:),'fundamental',z,'mag',abs(z), ...
    'angle_deg',rad2deg(angle(z)),'fitRMSwithDC',hypot(abs(z),k(1,:)), ...
    'P1_W',real(S),'Q1_var',imag(S),'displacementPF',real(S)/abs(S), ...
    'peakResidual',max(abs(X-D*k),[],1));
% fitRMSwithDC excludes residuals and harmonics. The unweighted fit accepts
% uneven sampling, but dense segments have more weight if the data are noisy.
end