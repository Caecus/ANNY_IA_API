import http from 'http';
import app from './app';
import { config } from './common/config';
import { initWS } from './ws/gatewat';

const server = http.createServer(app);
initWS(server);

server.listen(config.port, () => {
    console.log(`HTTP+WS on :${config.port}`);
});
