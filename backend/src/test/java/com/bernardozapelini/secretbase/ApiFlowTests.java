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
