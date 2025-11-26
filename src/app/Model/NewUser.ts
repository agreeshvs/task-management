export class NewUser{
    constructor( 
        public email: string,
        public name: string,
        public phone: string,
        public id?: string
    ){
        
    }
}