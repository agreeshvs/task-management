import { Component, inject } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AuthService } from '../Services/auth.service';
import { AuthResponse } from '../Model/AuthResposne';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { CounterService } from '../Services/counter.service';
import { UserResponse } from '../Model/UserResponse';
import { NewUser } from '../Model/NewUser';
import { CookieService } from 'ngx-cookie-service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {

  isLoginMode: boolean = true;
  email: string = '';
  password: string = '';
  authService: AuthService = inject(AuthService);
  errorMessage: string | null = null ;
  isLoading: boolean = false;
  authObs: Observable<AuthResponse> | null = null;
  router: Router = inject(Router);
  counterService: CounterService = inject(CounterService);
  createUserObs:Observable<UserResponse>| null = null;

  constructor(private cookieService: CookieService) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.counterService.increment('login');
  }
  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
  }

  onSubmit(loginForm: NgForm){
    console.log('loginForm:', loginForm.form.value);
    const email = loginForm.form.value.email;
    const password = loginForm.form.value.password;
    const name = loginForm.form.value?.name;
    const phone = loginForm.form.value?.phone;
    this.isLoading = true;
    if(this.isLoginMode){
        // Login logic here
      this.authObs = this.authService.login(email, password);
      console.log(this.authService.user);
    } else {
      this.authObs = this.authService.signup(email, password);
    }
    this.authObs.subscribe({
        next: (response) => {
          console.log('Signup successful:', response);
          this.isLoading = false;
          // Now user is definitely stored in localStorage
          if (!this.isLoginMode) {
            const localUser = JSON.parse(localStorage.getItem('user'));
            const user: NewUser = {
              email,
              name,
              phone,
              id: localUser.id
            };
            this.authService.createUser(user);
            this.isLoginMode = false;
          }else{
            this.authService.fetchUserData(response.localId).subscribe( {next: data => {
              const encoded = btoa(JSON.stringify(data));
              this.cookieService.set('userToken', encoded, {
                expires: 2,          // 7 days
                path: '/',
                sameSite: 'Lax',
                secure: true         // only for https
              });
              this.router.navigate(['/dashboard/overview']);
            }});
          }
          
        },
        error: (errorMsg) => {
          this.setErrorMessage(errorMsg);
          this.isLoading = false;
        }
    });
    loginForm.reset();
  }

  setErrorMessage(error){
    this.errorMessage = error;
    setTimeout(() => {
      this.errorMessage= null;
    }, 3000);
  }
}
