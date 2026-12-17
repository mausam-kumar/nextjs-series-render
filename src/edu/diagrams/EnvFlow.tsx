/**
 * DG13 ENVFLOW: environment variables. A server-only key stays inside the locked server box (blue);
 * a NEXT_PUBLIC_ value is inlined into the browser code that reads it (green, frozen at build);
 * a secret read by a client component leaks into the prerendered HTML (red path).
 */
import React from 'react';
import {C, MONO} from '../../theme';
import {Arrow, At, Box, DiagramFrame, FrameProps, RoleIcon, RoleTag, StepProps, useGrow} from './core';
import {ICON, RED} from './tokens';

export type EnvFlowProps = StepProps & FrameProps & {
  steps?: Partial<Record<'server' | 'secret' | 'public' | 'leak', number>>;
  secret?: [string, string];
  pub?: [string, string];
  secretUser?: string;
  publicTarget?: string;
  zeroFiles?: string;
  leakFile?: string;
};

export const EnvFlow: React.FC<EnvFlowProps> = (props) => {
  const g = useGrow(props);
  const S = {server: 1, secret: 2, public: 3, leak: 4, ...props.steps};
  const {secret = ['SECRET_KEY', 'sk_test_FAKE'], pub = ['NEXT_PUBLIC_SITE_NAME', 'Event Desk'], secretUser = 'KeyStatus',
    publicTarget = 'browser code (1 chunk here)', zeroFiles = '0 browser files contain it', leakFile = '.next/server/app/events.html'} = props;
  return (
    <DiagramFrame {...props}>
      {/* server, locked */}
      <Box x={0} y={50} w={1060} h={520} p={g.p(S.server)} role="server" fillO={0.06} center={false} tag={{role: 'server'}} tagPos="tl-out">
        <div style={{position: 'absolute', right: 20, top: 16, opacity: 0.9}}><RoleIcon d={ICON.lock} size={44} color={C.blue} /></div>
      </Box>
      <Box x={40} y={110} w={620} h={60} p={g.p(S.server, 10)} color={C.dim} fillO={0} center={false} style={{border: 'none'}}>
        <span style={{fontFamily: MONO, fontSize: 32, color: C.dim}}>.env.local</span>
      </Box>
      <Box x={40} y={180} w={620} h={84} p={g.p(S.secret)} role="server" fillO={0.16} center={false}>
        <div style={{position: 'absolute', left: 20, top: 20, fontFamily: MONO, fontSize: 32}}>{secret[0]}=<span style={{color: C.dim}}>{secret[1]}</span></div>
      </Box>
      <Box x={40} y={340} w={620} h={84} p={g.p(S.public)} role="client" fillO={0.16} center={false}>
        <div style={{position: 'absolute', left: 20, top: 20, fontFamily: MONO, fontSize: 32, whiteSpace: 'nowrap'}}>{pub[0]}</div>
      </Box>

      {/* secret stays on the server */}
      <Arrow x1={666} y1={222} x2={744} y2={222} p={g.p(S.secret, 10, 12)} role="server" width={4} />
      <Box x={750} y={180} w={270} h={84} p={g.p(S.secret, 18)} role="server" fillO={0.22}><span style={{fontSize: 34, fontWeight: 650}}>{secretUser}</span></Box>
      <At x={750} y={278} p={g.p(S.secret, 30)}><RoleTag role="server" text="stops here" /></At>
      <At x={40} y={460} p={g.p(S.secret, 40)}><RoleTag role="preserved" text={zeroFiles} /></At>

      {/* browser */}
      <Box x={1260} y={50} w={420} h={520} p={g.p(S.public)} role="client" fillO={0.06} center={false} tag={{role: 'client', text: 'browser'}} tagPos="tl-out" />
      <Arrow x1={666} y1={382} x2={1250} y2={382} p={g.p(S.public, 10, 22)} role="client" width={5} label="inlined" labelDy={14} />
      <Box x={1290} y={300} w={360} h={130} p={g.p(S.public, 26)} role="client" fillO={0.2}>
        <span style={{fontSize: 32, fontWeight: 650, padding: '0 10px'}}>{publicTarget}</span>
      </Box>
      <At x={1290} y={450} p={g.p(S.public, 40)}>
        <span style={{fontSize: 32, fontWeight: 700, color: C.amber, border: `3px solid ${C.amber}`, borderRadius: 10, padding: '4px 14px', display: 'inline-block', transform: 'rotate(-3deg)'}}>
          frozen at build
        </span>
      </At>

      {/* leak path */}
      <Arrow x1={38} y1={240} x2={70} y2={644} p={g.p(S.leak, 0, 20)} color={RED} width={5} bend={70} />
      <Box x={0} y={650} w={300} h={90} p={g.p(S.leak, 14)} color={RED} fillO={0.12}><span style={{fontSize: 32}}>client component</span></Box>
      <Arrow x1={306} y1={695} x2={414} y2={695} p={g.p(S.leak, 24, 10)} color={RED} width={5} />
      <Box x={420} y={650} w={300} h={90} p={g.p(S.leak, 30)} color={RED} fillO={0.12}><span style={{fontSize: 32}}>server render</span></Box>
      <Arrow x1={726} y1={695} x2={834} y2={695} p={g.p(S.leak, 38, 10)} color={RED} width={5} />
      <Box x={840} y={630} w={840} h={130} p={g.p(S.leak, 44)} color={RED} fillO={0.12} center={false}>
        <div style={{position: 'absolute', left: 20, top: 12, fontFamily: MONO, fontSize: 32}}>{leakFile}</div>
        <div style={{position: 'absolute', left: 20, top: 66, fontFamily: MONO, fontSize: 32}}>
          … <span style={{padding: '0 8px', borderRadius: 30, border: `3px solid ${RED}`}}>{secret[1]}</span> …
        </div>
      </Box>
      <At x={840} y={780} p={g.p(S.leak, 56)}><RoleTag role="error" text="leaked into the HTML" /></At>
    </DiagramFrame>
  );
};
