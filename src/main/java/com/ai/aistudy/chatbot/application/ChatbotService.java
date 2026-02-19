package com.ai.aistudy.chatbot.application;

import reactor.core.publisher.Flux;

public interface ChatbotService {
//    String chat(String question);
    Flux<String> chat(String question);
}
