import { createServer } from 'vite';
createServer().then(server => server.listen()).then(() => console.log('started')).catch(e => console.error('error:', e));
