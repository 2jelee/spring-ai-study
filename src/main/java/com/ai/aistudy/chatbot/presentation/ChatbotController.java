package com.ai.aistudy.chatbot.presentation;

import com.ai.aistudy.chatbot.application.ChatbotService;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.awt.*;

@Controller
@RequestMapping("/chatbot")
public class ChatbotController {
    private final ChatbotService service;

    public ChatbotController(ChatbotService service) {
        this.service = service;
    }

    @GetMapping
    public String index(){
        return "chatbot/index";
    }

    @ResponseBody // 문자열로 반환
    @PostMapping(
            consumes = MediaType.APPLICATION_JSON_VALUE,
//            produces = MediaType.TEXT_PLAIN_VALUE
            produces = MediaType.APPLICATION_NDJSON_VALUE
            // Newline Delimited JSON   ex. { ____ } 비동기식 한줄한줄 쌓이며 나오는 방식
    )
    public Flux<String> chat(@RequestBody String question){
        return service.chat(question);
    }
}
