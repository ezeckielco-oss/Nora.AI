import { registerRootComponent } from 'expo';

// #region agent log
fetch('http://127.0.0.1:7394/ingest/a2f38c72-d4eb-463a-ad38-6800945825ec',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'5a7e3b'},body:JSON.stringify({sessionId:'5a7e3b',runId:'entry-check',hypothesisId:'H5',location:'index.js:3',message:'index.js evaluated before App import',data:{status:'entry-start'},timestamp:Date.now()})}).catch(()=>{});
// #endregion

const App = require('./App').default;

// #region agent log
fetch('http://127.0.0.1:7394/ingest/a2f38c72-d4eb-463a-ad38-6800945825ec',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'5a7e3b'},body:JSON.stringify({sessionId:'5a7e3b',runId:'entry-check',hypothesisId:'H6',location:'index.js:8',message:'App module required successfully',data:{status:'app-required'},timestamp:Date.now()})}).catch(()=>{});
// #endregion

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
