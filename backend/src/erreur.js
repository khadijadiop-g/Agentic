export class ErreurMetier extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}