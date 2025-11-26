import { HttpEvent, HttpEventType, HttpHandler, HttpInterceptor, HttpParams, HttpRequest } from "@angular/common/http";
import { exhaustMap, Observable, take, tap } from "rxjs";
import { AuthService } from "./auth.service";
import { inject } from "@angular/core";

// It is interceptor service so we don't need to provide it in root or module
/* @Injectable(
    {
    providedIn: 'root'
    }
) */
export class AuthInterceptorService implements HttpInterceptor {

    authService: AuthService = inject(AuthService);
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // console.log('Request is on its way');
        /* const modifiedReq = req.clone({
            headers:req.headers.append('Auth','xyz')
        });
        return next.handle(modifiedReq).pipe(tap( (event) =>{            
            if( event.type === HttpEventType.Response){
               console.log('Response received');
                console.log('Resposne Data :: ',event.body);
            }
        })); */

        // Adding tokens using interceptor
        return this.authService.user.pipe(take(1),exhaustMap( user => {

            if( !user ){
                return next.handle(req);
            }
            // Merge existing params (req.params) with auth param
            let updatedParams = req.params.set('auth', user.token);
            const modifiedReq = req.clone({
                params: updatedParams
            })
            return next.handle(modifiedReq);
        }))
        
    }
    
}