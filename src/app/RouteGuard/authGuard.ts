import { inject } from "@angular/core";
import { ActivatedRouteSnapshot, Router, RouterState, UrlTree } from "@angular/router";
import { AuthService } from "../Services/auth.service";
import { map, Observable, take } from "rxjs";

export const canActivate = (
    router: ActivatedRouteSnapshot,
     state: RouterState
    ): boolean | UrlTree | Promise<boolean | UrlTree> | Observable<boolean | UrlTree> => {
        const authService =  inject(AuthService);
        const route = inject(Router)
        return authService.user.pipe(take(1),map( (user) => {
            // return user ? true : false;
            const loggedIn = user ? true : false;
            if( loggedIn ){
                return true;
            }
            else{
                return route.createUrlTree(['/login']);
            }
        }));
}