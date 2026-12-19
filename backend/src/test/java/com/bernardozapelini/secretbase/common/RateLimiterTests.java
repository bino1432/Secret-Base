package com.bernardozapelini.secretbase.common;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class RateLimiterTests {

    /** Relógio que o teste controla. */
    private static final class FakeClock extends Clock {
        final AtomicLong millis = new AtomicLong(1_000_000);

        @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(java.time.ZoneId zone) { return this; }
        @Override public Instant instant() { return Instant.ofEpochMilli(millis.get()); }
    }

    @Test
    void blocksAfterLimitAndResetsAfterWindow() {
        FakeClock clock = new FakeClock();
        RateLimiter limiter = new RateLimiter(3, 60, clock);

        for (int i = 0; i < 3; i++) assertDoesNotThrow(() -> limiter.check("login:1.2.3.4"));
        ResponseStatusException blocked = assertThrows(ResponseStatusException.class, () -> limiter.check("login:1.2.3.4"));
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blocked.getStatusCode());

        // Outra chave (outro IP) não é afetada.
        assertDoesNotThrow(() -> limiter.check("login:5.6.7.8"));

        // Passada a janela, libera de novo.
        clock.millis.addAndGet(60_000);
        assertDoesNotThrow(() -> limiter.check("login:1.2.3.4"));
    }
}
