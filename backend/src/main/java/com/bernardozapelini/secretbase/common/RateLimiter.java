package com.bernardozapelini.secretbase.common;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limite simples de tentativas por chave (ex.: "login:203.0.113.7") em janelas fixas de tempo.
 * Protege login, cadastro e troca de senha contra força bruta. Fica em memória: basta para
 * uma única instância do back-end (o deploy com Docker Compose).
 */
@Component
public class RateLimiter {

    private static final int MAX_TRACKED_KEYS = 50_000;

    private final int maxAttempts;
    private final long windowMillis;
    private final Clock clock;
    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    @Autowired
    public RateLimiter(@Value("${app.auth.rate-limit.max-attempts:10}") int maxAttempts,
                       @Value("${app.auth.rate-limit.window-seconds:60}") long windowSeconds) {
        this(maxAttempts, windowSeconds, Clock.systemUTC());
    }

    RateLimiter(int maxAttempts, long windowSeconds, Clock clock) {
        this.maxAttempts = maxAttempts;
        this.windowMillis = windowSeconds * 1000;
        this.clock = clock;
    }

    /** Conta uma tentativa; passa do limite → 429 Too Many Requests. */
    public void check(String key) {
        long now = clock.millis();
        if (windows.size() > MAX_TRACKED_KEYS) {
            windows.values().removeIf(w -> now - w.start >= windowMillis);
        }
        Window window = windows.compute(key, (k, w) ->
                w == null || now - w.start >= windowMillis ? new Window(now, 1) : new Window(w.start, w.count + 1));
        if (window.count > maxAttempts) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Muitas tentativas. Aguarde um pouco e tente de novo.");
        }
    }

    private record Window(long start, int count) {}
}
