// Loaded into the dev server (NODE_OPTIONS) so its "Network:" line shows 192.168.1.20, never the cloud machine's own address.
const os = require('os');
const real = os.networkInterfaces.bind(os);
os.networkInterfaces = () => {
  const r = real();
  for (const k of Object.keys(r)) {
    r[k] = r[k].filter(a => a.internal || a.family === 'IPv4' || a.family === 4)
      .map(a => a.internal ? a : { ...a, address: '192.168.1.20', cidr: '192.168.1.20/24' });
  }
  return r;
};
