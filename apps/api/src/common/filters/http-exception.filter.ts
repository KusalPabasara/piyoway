import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse() as { message?: string | string[]; error?: string };
      response.status(status).json({
        success: false,
        error: {
          code: this.mapHttpStatusToCode(status),
          message: Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message || payload?.error || "Request failed",
          details: { path: request.url }
        }
      });
      return;
    }

    // Handle Prisma validation errors (e.g. missing required fields)
    if (exception instanceof Prisma.PrismaClientValidationError) {
      const msg = this.extractPrismaValidationMessage(exception.message);
      this.logger.error(`Prisma validation error on ${request.method} ${request.url}: ${msg}`);
      response.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: msg,
          details: { path: request.url }
        }
      });
      return;
    }

    // Handle Prisma known request errors (e.g. unique constraint, foreign key)
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const { code, meta } = exception;
      let msg = "Database error";
      let status = HttpStatus.BAD_REQUEST;

      if (code === "P2002") {
        const target = (meta?.target as string[])?.join(", ") || "field";
        msg = `A record with this ${target} already exists`;
        status = HttpStatus.CONFLICT;
      } else if (code === "P2003") {
        msg = `Related record not found for ${meta?.field_name || "field"}`;
      } else if (code === "P2025") {
        msg = "Record not found";
        status = HttpStatus.NOT_FOUND;
      }

      this.logger.error(`Prisma error ${code} on ${request.method} ${request.url}: ${msg}`);
      response.status(status).json({
        success: false,
        error: {
          code: code === "P2025" ? "NOT_FOUND" : code === "P2002" ? "CONFLICT" : "VALIDATION_ERROR",
          message: msg,
          details: { path: request.url, prismaCode: code }
        }
      });
      return;
    }

    // Fallback: unexpected errors
    const errMsg = exception instanceof Error ? exception.message : "Unexpected server error";
    this.logger.error(`Unhandled exception on ${request.method} ${request.url}: ${errMsg}`, exception instanceof Error ? exception.stack : undefined);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: errMsg,
        details: { path: request.url }
      }
    });
  }

  private mapHttpStatusToCode(status: number): string {
    switch (status) {
      case 400:
        return "VALIDATION_ERROR";
      case 401:
        return "UNAUTHORIZED";
      case 403:
        return "FORBIDDEN";
      case 404:
        return "NOT_FOUND";
      case 409:
        return "CONFLICT";
      case 429:
        return "RATE_LIMITED";
      default:
        return "INTERNAL_ERROR";
    }
  }

  private extractPrismaValidationMessage(raw: string): string {
    // Prisma validation errors have a verbose format. Extract the useful part.
    const lines = raw.split("\n").filter(l => l.trim());
    const useful = lines.find(l => l.includes("Argument") || l.includes("Missing") || l.includes("Unknown") || l.includes("Invalid"));
    return useful?.trim() || "Invalid data provided";
  }
}
