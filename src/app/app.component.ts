import { Component, inject } from '@angular/core';
import { AuthService } from './Services/auth.service';
import { ThemeService } from './Services/theme.service';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'task-management';
  authService: AuthService = inject(AuthService);

  constructor(private themeService: ThemeService) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.authService.autoLogin();
    this.themeService.loadTheme();
  }
}
