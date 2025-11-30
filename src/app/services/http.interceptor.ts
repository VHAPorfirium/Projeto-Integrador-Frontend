import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, delay, mergeMap, of, throwError, timeout, retryWhen, scan } from 'rxjs';
import { environment } from '../../environments/environment';

const isRetriable = (req: HttpRequest<unknown>, error: HttpErrorResponse): boolean => {
  if (req.method !== 'GET') return false;
  if (error.status === 0) return true;
  if (error.status >= 500) return true;
  return false;
};

export const httpTimeoutRetryInterceptor: HttpInterceptorFn = (req, next) => {
  const toMs = environment.httpTimeoutMs ?? 10000;
  const maxRetries = 2;

  return next(req).pipe(
    timeout(toMs),
    retryWhen(errors =>
      errors.pipe(
        scan((acc, error) => {
          if (acc >= maxRetries || !(error instanceof HttpErrorResponse) || !isRetriable(req, error)) {
            throw error;
          }
          return acc + 1;
        }, 0),
        mergeMap(retryCount => of(retryCount).pipe(delay(300 * Math.pow(2, retryCount))))
      )
    ),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const friendly =
          error.status === 0
            ? 'Falha de conexão. Verifique sua internet.'
            : error.status >= 500
            ? 'Serviço indisponível. Tente novamente em instantes.'
            : error.status === 408
            ? 'Tempo de resposta excedido.'
            : null;
        if (friendly) {
          const msg = error.error && typeof error.error === 'string' ? error.error : friendly;
          const adjusted = new HttpErrorResponse({
            error: msg,
            headers: error.headers,
            status: error.status,
            statusText: error.statusText,
            url: error.url ?? undefined
          });
          return throwError(() => adjusted);
        }
      }
      return throwError(() => error);
    })
  );
};


