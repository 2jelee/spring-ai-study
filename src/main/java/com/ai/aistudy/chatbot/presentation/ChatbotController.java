package com.ai.aistudy.chatbot.presentation;

import com.ai.aistudy.chatbot.application.ChatbotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

import java.awt.*;

@Controller
@RequestMapping("/chatbot")
public class ChatbotController {
//    private final ChatbotService service;

    // 생성자 주입
//    public ChatbotController(ChatbotService service) {
//        this.service = service;
//    }
    // 생성자 주입 -> 필드 주입 방식으로 변경
    /**
     * [의존성 주입, DI - 3가지]
     * 1. 생성자 주입 - <필수 의존성> (가장 권장!!)
     * 2. 필드 주입 => @Autowired private ~ (권장 X)
     * 3. Setter 주입 <선택적 의존성>
     * (* @RequiredArgsConstructor (Lombok 기반 생성자 주입))
     * (* final 필드 사용 => 의존성 주입방식 X, 생성자 주입을 더 안전하게 만드는 설계 선택)
     */

    /**
     * [프롬프트 3대 요소]
     * 1. 상황 (Context) - 역할부여, 배경지식, 지시사항
     * 2. 내용 (Task) - 사용자의 질의
     * 3. 형식 (Format) - 응답 스키마
     */
    @Autowired
    private ChatbotService service;

    @GetMapping
    public String index(){
        return "chatbot/index";
    }

    @ResponseBody // 문자열로 반환
    @PostMapping(
            consumes = MediaType.APPLICATION_JSON_VALUE,
//            produces = MediaType.TEXT_PLAIN_VALUE
            produces = MediaType.APPLICATION_NDJSON_VALUE
            // APPLICATION_NDJSON_VALUE : application/x - ndjson
            /**
             * 일반 JSON 배열
             * [
             *   { "message": "hello" },
             *   { "message": "world" }
             * ]
             * - 전체가 완성되어야 파싱 가능
             * - 스트리밍에 불리
             *
             * NDJSON
             * { "message": "hello" }
             * { "message": "world" }
             * - 각 줄이 독립적인 JSON
             * - 한 줄씩 바로 파싱 가능
             * - 스트리밍에 최적
            */
            // Newline Delimited JSON   ex. { ____ } 비동기식 한줄한줄 쌓이며 나오는 방식

    )
//    public Flux<String> chat(@RequestBody String question){
    public String chat(@RequestBody String question){
        return service.chat(question);
    }
}
