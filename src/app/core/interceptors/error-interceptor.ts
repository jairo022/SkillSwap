import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TokenService } from '../services/token';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private tokenService: TokenService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An error occurred';
        
        // Get error message from response
        if (error.error && error.error.error) {
          errorMessage = error.error.error;
        }

        // Handle 401 Unauthorized
        if (error.status === 401) {
          this.tokenService.removeToken();
          this.router.navigate(['/login']);
          errorMessage = 'Your session has expired. Please login again.';
        }

        // Log error for debugging
        console.error('API Error:', {
          status: error.status,
          message: errorMessage,
          url: error.url
        });

        // You can add a toast/notification service here to show errors
        
        return throwError(() => error);
      })
    );
  }
}