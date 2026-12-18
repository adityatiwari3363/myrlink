import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  Controller,
  Get,
  Post,
  Patch,
  Headers,
  Param,
  Body,
  Query,
  Module,
  Inject,
  HttpException,
  Catch,
  type ArgumentsHost,
  type ExceptionFilter,
} from "@nestjs/common";
import type { Response } from "express";
import { Platform } from "./platform.js";

if (
  !process.env.OIDC_ISSUER ||
  !process.env.PLATFORM_DATABASE_URL ||
  !process.env.OIDC_CLIENT_SECRET
)
  throw new Error("Missing private platform configuration");
@Catch()
class SafeErrors implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const status =
      error instanceof HttpException
        ? error.getStatus()
        : error &&
            typeof error === "object" &&
            "status" in error &&
            error.status === 413
          ? 413
          : 503;
    if (status === 429)
      host
        .switchToHttp()
        .getResponse<Response>()
        .setHeader("Retry-After", "60");
    if (status === 503)
      console.warn(
        JSON.stringify({
          event: "platform_unavailable",
          code:
            error &&
            typeof error === "object" &&
            "code" in error &&
            typeof error.code === "string" &&
            /^[A-Z0-9_]{1,70}$/.test(error.code)
              ? error.code
              : "UNAVAILABLE",
        }),
      );
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(status)
      .json({
        message:
          status === 401
            ? "Authentication required"
            : status === 404
              ? "Not found"
              : status === 400
                ? "Check your details"
                : status === 429
                  ? "Please try again later"
                  : "Service temporarily unavailable",
      });
  }
}
@Controller("v1")
class Api {
  constructor(@Inject(Platform) private readonly platform: Platform) {}
  @Get("health/live") live() {
    return { status: "ok" };
  }
  @Get("health/ready") async ready() {
    await this.platform.pool.query("SELECT 1");
    const r = await fetch(
      `${process.env.OIDC_ISSUER}/.well-known/openid-configuration`,
      { signal: AbortSignal.timeout(3000) },
    );
    if (!r.ok) throw new HttpException("Not ready", 503);
    return { status: "ready" };
  }
  @Get("auth/me") me(@Headers("authorization") auth?: string) {
    return this.platform.me(auth);
  }
  @Post("onboarding/company") onboard(
    @Headers("authorization") auth: string | undefined,
    @Body() body: unknown,
  ) {
    return this.platform.onboard(auth, body);
  }
  @Get("tenants/:id") company(
    @Headers("authorization") auth: string | undefined,
    @Param("id") id: string,
  ) {
    return this.platform.company(auth, id);
  }
  @Patch("tenants/:id") update(
    @Headers("authorization") auth: string | undefined,
    @Param("id") id: string,
    @Body() body: unknown,
  ) {
    return this.platform.update(auth, id, body);
  }
  @Get("tenants/:id/audit-logs") audit(
    @Headers("authorization") auth: string | undefined,
    @Param("id") id: string,
    @Query("limit") limit?: string,
  ) {
    return this.platform.audit(auth, id, limit);
  }
}
@Module({ controllers: [Api], providers: [Platform] })
class AppModule {}
const app = await NestFactory.create(AppModule, {
  logger: ["error", "warn"],
  bodyParser: false,
});
const express = await import("express");
app.use(express.json({ limit: "12kb", strict: true }));
app.use((_req: unknown, res: Response, next: () => void) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});
app.useGlobalFilters(new SafeErrors());
app.enableShutdownHooks();
await app.listen(
  Number(process.env.PLATFORM_PORT ?? 4100),
  process.env.PLATFORM_HOST ?? "127.0.0.1",
);
console.log("Platform API listening on configured private interface.");
