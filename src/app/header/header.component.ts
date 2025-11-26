import { Component, inject } from '@angular/core';
import { AuthService } from '../Services/auth.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { CounterService } from '../Services/counter.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  authService: AuthService = inject(AuthService);
  isUserLoggedIn: boolean;
  private userSub: Subscription;
  router: Router = inject(Router);
  counterService: CounterService = inject(CounterService);

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.counterService.increment('header');
    this.userSub = this.authService.user.subscribe( user =>{
      this.isUserLoggedIn =  user  ? true : false;
    });
  }

  ngOnDestroy(): void {
    //Called once, before the instance is destroyed.
    //Add 'implements OnDestroy' to the class.
    this.userSub.unsubscribe();
  }

  logout(){
    this.authService.logout();
  }
}
