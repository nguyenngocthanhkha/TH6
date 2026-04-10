const EventEmitter = require('events');
class AppEmitter extends EventEmitter {
    logStatus(message) {
        this.emit('log', `[${new Date().toLocaleString()}] ${message}`);
    }
}
module.exports = new AppEmitter();