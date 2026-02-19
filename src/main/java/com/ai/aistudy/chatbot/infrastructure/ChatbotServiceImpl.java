package com.ai.aistudy.chatbot.infrastructure;

import com.ai.aistudy.chatbot.application.ChatbotService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Service
@Slf4j
public class ChatbotServiceImpl implements ChatbotService {

    private final ChatModel chatModel;

    // 생성자 매개변수로 주입받
    public ChatbotServiceImpl(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @Override
    public Flux<String> chat(String question) {

//        return chatModel.call(question);
        return chatModel.stream(question);
    }
}
