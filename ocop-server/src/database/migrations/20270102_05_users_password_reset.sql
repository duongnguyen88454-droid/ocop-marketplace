BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.users
    ADD COLUMN reset_otp_hash VARCHAR(64),
    ADD COLUMN reset_otp_expires_at TIMESTAMPTZ,
    ADD COLUMN reset_token_hash VARCHAR(64),
    ADD COLUMN reset_token_expires_at TIMESTAMPTZ,
    ADD CONSTRAINT chk_users_password_reset CHECK (
        (reset_otp_hash IS NULL) = (reset_otp_expires_at IS NULL)
        AND (reset_token_hash IS NULL) = (reset_token_expires_at IS NULL)
        AND (reset_otp_hash IS NULL OR reset_token_hash IS NULL)
    );

CREATE UNIQUE INDEX uq_users_reset_token_hash
    ON public.users (reset_token_hash)
    WHERE reset_token_hash IS NOT NULL;

COMMIT;
