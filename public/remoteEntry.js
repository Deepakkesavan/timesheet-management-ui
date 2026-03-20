;(function (global) {
  const bootstrap = () => import('/src/bootstrap.tsx');

  const remote = {
    './Module': {
      get: () => bootstrap().then(m => ({ mount: m.mount })),
      format: 'esm',
      from: 'vite'
    }
  };

  // Required by Angular loadRemoteModule
  global.__remote_scope__ = global.__remote_scope__ || {};
  global.__remote_scope__.reactRemote = remote;
  window.reactRemote = remote;
})(window);
