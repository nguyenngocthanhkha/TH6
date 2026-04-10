const { Duplex } = require('stream');

class EchoDuplex extends Duplex {
    constructor(options) {
        super(options);
        this.dataBuffer = [];
    }

    _read(size) {
        // Đẩy dữ liệu từ buffer ra nếu có
        while (this.dataBuffer.length > 0) {
            const chunk = this.dataBuffer.shift();
            if (!this.push(chunk)) break;
        }
    }

    _write(chunk, encoding, callback) {
        this.dataBuffer.push(chunk);
        this.push(chunk); // Vừa nhận vừa đẩy ra luôn (Echo)
        callback();
    }
}

module.exports = EchoDuplex;