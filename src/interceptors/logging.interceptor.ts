import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap, catchError, throwError } from 'rxjs';

/**
 * Interceptor transversal (AOP) que registra en consola la entrada,
 * salida, duración y errores de cada operación del servidor.
 *
 * Se aplica a controladores REST y resolvers GraphQL para cumplir
 * con el requisito de logging del servidor.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('AOP');

  /**
   * Envuelve la ejecución del handler y registra su ciclo de vida.
   * @param context Contexto de ejecución de NestJS.
   * @param next Manejador que ejecuta la siguiente capa de la cadena.
   * @returns Observable con la respuesta del handler.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const type = context.getType();
    const className = context.getClass().name;
    const handler = context.getHandler().name;
    const start = Date.now();

    this.logger.log(`[${type}] ${className}.${handler} -> entrada`);

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - start;
        this.logger.log(`[${type}] ${className}.${handler} <- salida (${ms}ms)`);
      }),
      catchError((error) => {
        const ms = Date.now() - start;
        this.logger.error(
          `[${type}] ${className}.${handler} !! error (${ms}ms): ${error.message}`,
        );
        return throwError(() => error);
      }),
    );
  }
}