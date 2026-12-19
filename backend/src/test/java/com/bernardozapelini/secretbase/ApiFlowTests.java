package com.bernardozapelini.secretbase;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Fluxo completo da API: cadastro, login, quadros, colunas, cartões e isolamento entre usuários. */
@SpringBootTest
@AutoConfigureMockMvc
class ApiFlowTests {

    @Autowired
    private MockMvc mvc;

    private ResultActions send(MockHttpServletRequestBuilder request, String token, String json) throws Exception {
        if (token != null) request.header("Authorization", "Bearer " + token);
        if (json != null) request.contentType(MediaType.APPLICATION_JSON).content(json);
        return mvc.perform(request);
    }

    private static String body(ResultActions result) throws Exception {
        return result.andReturn().getResponse().getContentAsString();
    }

    private String register(String email) throws Exception {
        String json = "{\"name\":\"Ana\",\"email\":\"" + email + "\",\"password\":\"12345678\"}";
        return JsonPath.read(body(send(post("/auth/register"), null, json).andExpect(status().isCreated())), "$.token");
    }

    @Test
    void authRules() throws Exception {
        String email = "Auth-" + UUID.randomUUID() + "@Email.com";
        register(email);

        // E-mail repetido (o e-mail é comparado sem diferenciar maiúsculas).
        send(post("/auth/register"), null, "{\"name\":\"X\",\"email\":\"" + email.toLowerCase() + "\",\"password\":\"12345678\"}")
                .andExpect(status().isConflict());
        // Senha curta.
        send(post("/auth/register"), null, "{\"name\":\"X\",\"email\":\"x-" + UUID.randomUUID() + "@a.com\",\"password\":\"123\"}")
                .andExpect(status().isBadRequest());

        send(post("/auth/login"), null, "{\"email\":\"" + email + "\",\"password\":\"errada123\"}")
                .andExpect(status().isUnauthorized());
        String token = JsonPath.read(body(send(post("/auth/login"), null,
                "{\"email\":\"" + email + "\",\"password\":\"12345678\"}").andExpect(status().isOk())), "$.token");

        // O navegador do front-end (localhost:3000) pode chamar a API.
        mvc.perform(options("/Board").header("Origin", "http://localhost:3000").header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));

        send(get("/Board"), null, null).andExpect(status().isUnauthorized());
        send(get("/Board"), "token-invalido", null).andExpect(status().isUnauthorized());

        send(get("/User/me"), token, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is(email.toLowerCase())))
                .andExpect(jsonPath("$.password").doesNotExist());
        send(put("/User/me"), token, "{\"name\":\"Ana Lima\",\"email\":\"" + email + "\",\"role\":\"Dev\",\"bio\":\"Oi\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Ana Lima")))
                .andExpect(jsonPath("$.role", is("Dev")));
    }

    @Test
    void errorsCarryTheirMessage() throws Exception {
        String email = "dup-" + UUID.randomUUID() + "@email.com";
        register(email);
        send(post("/auth/register"), null, "{\"name\":\"X\",\"email\":\"" + email + "\",\"password\":\"12345678\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail", is("E-mail já cadastrado")));
    }

    @Test
    void healthIsPublic() throws Exception {
        send(get("/actuator/health"), null, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("UP")));
    }

    @Test
    void passwordOver72BytesIsRejected() throws Exception {
        // 40 caracteres, mas 80 bytes em UTF-8: passa no @Size e o BCrypt recusaria com 500.
        String password = "é".repeat(40);
        send(post("/auth/register"), null,
                "{\"name\":\"X\",\"email\":\"long-" + UUID.randomUUID() + "@a.com\",\"password\":\"" + password + "\"}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void accountFlow() throws Exception {
        String email = "conta-" + UUID.randomUUID() + "@email.com";
        String oldToken = register(email);
        send(post("/Board"), oldToken, "{\"title\":\"Meu\",\"columns\":[\"A\"]}").andExpect(status().isCreated());

        send(put("/User/me/password"), oldToken, "{\"currentPassword\":\"errada123\",\"newPassword\":\"novasenha1\"}")
                .andExpect(status().isForbidden());
        String newToken = JsonPath.read(body(send(put("/User/me/password"), oldToken,
                "{\"currentPassword\":\"12345678\",\"newPassword\":\"novasenha1\"}").andExpect(status().isOk())), "$.token");

        // Trocar a senha encerra as outras sessões.
        send(get("/User/me"), oldToken, null).andExpect(status().isUnauthorized());
        send(get("/User/me"), newToken, null).andExpect(status().isOk());
        send(post("/auth/login"), null, "{\"email\":\"" + email + "\",\"password\":\"12345678\"}")
                .andExpect(status().isUnauthorized());
        send(post("/auth/login"), null, "{\"email\":\"" + email + "\",\"password\":\"novasenha1\"}")
                .andExpect(status().isOk());

        send(delete("/User/me"), newToken, "{\"password\":\"errada123\"}").andExpect(status().isForbidden());
        send(delete("/User/me"), newToken, "{\"password\":\"novasenha1\"}").andExpect(status().isNoContent());
        send(get("/User/me"), newToken, null).andExpect(status().isUnauthorized());
        send(post("/auth/login"), null, "{\"email\":\"" + email + "\",\"password\":\"novasenha1\"}")
                .andExpect(status().isUnauthorized());
        // O e-mail fica livre de novo.
        register(email);
    }

    @Test
    void positionsStayContiguous() throws Exception {
        String token = register("pos-" + UUID.randomUUID() + "@email.com");
        String board = body(send(post("/Board"), token, "{\"title\":\"P\",\"columns\":[\"A\",\"B\",\"C\"]}"));
        int boardId = JsonPath.read(board, "$.id");
        int a = JsonPath.read(board, "$.columns[0].id");
        int c = JsonPath.read(board, "$.columns[2].id");

        int[] cards = new int[3];
        for (int i = 0; i < 3; i++) {
            cards[i] = JsonPath.read(body(send(post("/Card"), token, "{\"columnId\":" + a + ",\"title\":\"T" + i + "\"}")), "$.id");
        }
        // Apagar o primeiro cartão renumera os outros; o próximo entra no fim sem repetir posição.
        send(delete("/Card/" + cards[0]), token, null).andExpect(status().isNoContent());
        send(post("/Card"), token, "{\"columnId\":" + a + ",\"title\":\"T3\"}").andExpect(jsonPath("$.position", is(2)));
        send(get("/BoardColumn/" + a), token, null)
                .andExpect(jsonPath("$.cards[*].title", is(java.util.List.of("T1", "T2", "T3"))))
                .andExpect(jsonPath("$.cards[*].position", is(java.util.List.of(0, 1, 2))));

        // Reordenar colunas: C vai para o começo.
        send(put("/BoardColumn/" + c + "/move"), token, "{\"position\":0}").andExpect(status().isOk());
        send(get("/Board/" + boardId), token, null)
                .andExpect(jsonPath("$.columns[*].title", is(java.util.List.of("C", "A", "B"))))
                .andExpect(jsonPath("$.columns[*].position", is(java.util.List.of(0, 1, 2))));

        // Apagar uma coluna renumera as restantes.
        send(delete("/BoardColumn/" + c), token, null).andExpect(status().isNoContent());
        send(get("/Board/" + boardId), token, null)
                .andExpect(jsonPath("$.columns[*].title", is(java.util.List.of("A", "B"))))
                .andExpect(jsonPath("$.columns[*].position", is(java.util.List.of(0, 1))));
    }

    @Test
    void boardFlow() throws Exception {
        String ana = register("ana-" + UUID.randomUUID() + "@email.com");
        String bia = register("bia-" + UUID.randomUUID() + "@email.com");

        String board = body(send(post("/Board"), ana,
                "{\"title\":\"App\",\"description\":\"v1\",\"color\":\"#0e7490\",\"columns\":[\"A fazer\",\"Feito\"]}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.color", is("#0E7490")))
                .andExpect(jsonPath("$.columns", hasSize(2))));
        int boardId = JsonPath.read(board, "$.id");
        int todo = JsonPath.read(board, "$.columns[0].id");
        int done = JsonPath.read(board, "$.columns[1].id");

        int[] cards = new int[3];
        for (int i = 0; i < 3; i++) {
            cards[i] = JsonPath.read(body(send(post("/Card"), ana,
                    "{\"columnId\":" + todo + ",\"title\":\"Tarefa " + i + "\",\"tag\":\"Design\"}")
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.position", is(i)))), "$.id");
        }

        // Arrasta a "Tarefa 2" para o topo de "Feito" e a "Tarefa 0" para o fim de "A fazer".
        send(put("/Card/" + cards[2] + "/move"), ana, "{\"columnId\":" + done + ",\"position\":0}").andExpect(status().isOk());
        send(put("/Card/" + cards[0] + "/move"), ana, "{\"columnId\":" + todo + ",\"position\":99}").andExpect(status().isOk());

        send(get("/Board/" + boardId), ana, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.columns[0].cards[*].title", is(java.util.List.of("Tarefa 1", "Tarefa 0"))))
                .andExpect(jsonPath("$.columns[0].cards[*].position", is(java.util.List.of(0, 1))))
                .andExpect(jsonPath("$.columns[1].cards[0].title", is("Tarefa 2")));

        send(put("/Card/" + cards[1]), ana, "{\"title\":\"Editada\",\"description\":\"Desc\",\"tag\":\"\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description", is("Desc")));
        send(put("/BoardColumn/" + done), ana, "{\"title\":\"Concluído\"}")
                .andExpect(jsonPath("$.title", is("Concluído")));
        send(post("/BoardColumn"), ana, "{\"boardId\":" + boardId + ",\"title\":\"Revisão\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.position", is(2)));

        // Outra pessoa não vê nem mexe no quadro da Ana.
        send(get("/Board"), bia, null).andExpect(jsonPath("$", hasSize(0)));
        send(get("/Board/" + boardId), bia, null).andExpect(status().isNotFound());
        send(put("/Card/" + cards[1] + "/move"), bia, "{\"columnId\":" + done + ",\"position\":0}").andExpect(status().isNotFound());
        send(delete("/BoardColumn/" + todo), bia, null).andExpect(status().isNotFound());
        send(post("/Card"), bia, "{\"columnId\":" + todo + ",\"title\":\"Invasão\"}").andExpect(status().isNotFound());

        // Apagar coluna leva os cartões junto; apagar o quadro leva tudo.
        send(delete("/BoardColumn/" + done), ana, null).andExpect(status().isNoContent());
        send(get("/Card/" + cards[2]), ana, null).andExpect(status().isNotFound());
        send(delete("/Board/" + boardId), ana, null).andExpect(status().isNoContent());
        send(get("/Board/" + boardId), ana, null).andExpect(status().isNotFound());
        send(get("/Card/" + cards[1]), ana, null).andExpect(status().isNotFound());
    }
}
