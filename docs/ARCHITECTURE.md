# Architecture notes

Browser (React) -> FastAPI JSON API -> service layer -> future data providers / database / ML pipeline.

Keep provider-specific market-data logic out of route handlers. Keep model training separate from request-time inference. Add database migrations and secrets management before any production deployment.
