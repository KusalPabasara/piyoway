import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable, tap } from "rxjs";
import { CACHE_CONTROL_KEY } from "../decorators/cache-control.decorator";

@Injectable()
export class CacheHeadersInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) { }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      tap(() => {
        const cacheControl = this.reflector.getAllAndOverride<string | undefined>(
          CACHE_CONTROL_KEY,
          [context.getHandler(), context.getClass()],
        );

        if (cacheControl) {
          const res = context.switchToHttp().getResponse();
          // Skip if headers were already sent (e.g., after a redirect)
          if (!res.headersSent) {
            res.setHeader("Cache-Control", cacheControl);
          }
        }
      }),
    );
  }
}
