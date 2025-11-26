import { HttpClient, HttpErrorResponse, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { AuthResponse } from "../Model/AuthResposne";
import { BehaviorSubject, catchError, Subject, tap, throwError, map } from "rxjs";
import { User } from "../Model/User";
import { Router } from "@angular/router";
import { environment } from "src/environments/environment.development";
import { LoggingService } from "./logging.service";
import { UserResponse } from "../Model/UserResponse";
import { NewUser } from "../Model/NewUser";

@Injectable(
    /* {
        providedIn: 'root' // This is the best approach to provide the service
    } */
)
export class AuthService{
    http: HttpClient = inject(HttpClient);
    user = new BehaviorSubject<User | null>(null);
    router: Router = inject(Router);
    private tokenExpireTimer: any;
    firebaseAPIKEY = environment.firebaseAPIKEY;
    errorSubject = new Subject<HttpErrorResponse>();
    loggingService: LoggingService = inject(LoggingService);
    signup(email: string, password: string ){
        const data = {
            email: email,
            password: password,
            returnSecureToken: true
        };
        return this.http.post<AuthResponse>(
            `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=`+this.firebaseAPIKEY,data
        ).pipe(
            catchError( this.handleError), tap( res =>{
                this.handleCreateUser(res);
            })
        );
    }

    createUser(user: NewUser){
        this.http.post(environment.firebaseURL+'/users.json',user)
        .pipe( catchError( this.handleError), tap( res =>{
                console.log("res - createuser",res);
            }))
        .subscribe({error: (err)=>{
            console.error('Error creating task:', err);
            this.errorSubject.next(err);
        }})
    }

    login( email: string, password: string ){
        const data = {
            email: email,
            password: password,
            returnSecureToken: true
        }
        return this.http.post<AuthResponse>(
            'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+this.firebaseAPIKEY, data
        ).pipe(
            catchError(this.handleError),tap( res =>{
                this.handleCreateUser(res);
            })
        );
            
    }

    private handleCreateUser(res: any){
        const expiresInTimeStamp = new Date().getTime()+ +res.expiresIn * 1000;
        const _expiresIn = new Date(expiresInTimeStamp);
        const user = new User(
            res.email,
            res.localId,
            res.idToken,
            _expiresIn
        );
        this.user.next(user);
        localStorage.setItem('user',JSON.stringify(user));
        this.autoLogout(res.expiresIn * 1000);
    }
    handleError(err){
        let errorMessage = 'An unknown error occurred!';
        if( !err.error || !err.error.error ){                    
            return throwError(errorMessage);
        }
        switch (err.error.error.message) {
            case 'EMAIL_EXISTS':
                errorMessage = 'User Exists Already!';
                break;
            case 'OPERATION_NOT_ALLOWED':
                errorMessage = 'Password sign-in is disabled for this project.';
                break;
            case 'TOO_MANY_ATTEMPTS_TRY_LATER':
                errorMessage = 'We have blocked all requests from this device due to unusual activity. Try again later.';
                break;
            case 'EMAIL_NOT_FOUND':
                errorMessage = 'Email does not exist.';
                break;
            case 'INVALID_PASSWORD':
                errorMessage = 'The password is invalid.';
                break;
            case 'USER_DISABLED':
                errorMessage = 'The user account has been disabled by an administrator.';
                break;
            case 'INVALID_LOGIN_CREDENTIALS':
                errorMessage = 'The Email or Password is incorrect.';
                break;
        }
        return throwError(errorMessage);
    }

    logout(){
        this.user.next(null);
        this.router.navigate(['/login']);
        // localStorage.clear();
        localStorage.removeItem('user');
        if( this.tokenExpireTimer ){
            clearTimeout(this.tokenExpireTimer); // Clear the timer.
        }

        this.tokenExpireTimer = null;
    }

    autoLogin(){
        const user = JSON.parse(localStorage.getItem('user'));
        if( !user){
            return;
        }
        const loggedUser = new User(user.email,user.id,user._token, user._expiresIn);
        if( loggedUser.token){
            this.user.next(loggedUser);
            const timer = new Date(user._expiresIn).getTime() - new Date().getTime();
            this.autoLogout(timer);
        }

    }

    autoLogout(expireTime: number){
        this.tokenExpireTimer = setTimeout(() => {
            this.logout();
        }, expireTime);
    }

    fetchUserData(id){
        console.log(environment.firebaseURL)
        let params = new HttpParams()
                .set('orderBy', '"id"') 
                .set('equalTo', `"${id}"`);
        return this.http.get<NewUser>(environment.firebaseURL+'/users.json',{params})
        .pipe( map((response) => {
                let user = {};
                Object.keys(response).forEach( item => {
                    user = {...response[item]}
                })
                return user;
            }
        ))
    }

}