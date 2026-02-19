package com.ai.aistudy.chatbot.application;

import reactor.core.publisher.Flux;

public interface ChatbotService {
    String chat(String question);
//    Flux<String> chat(String question); // Flux<String> 반환: 비동기 스트리밍(Non-Blocking)
    /**
     * [Flux]
     * Flux는 Project Reactor에서 제공하는 Reactive Stream 타입.
     * 1. 0 ~ N개의 데이터 발행 가능
     * 2. 비동기
     * 3. Backpressure 지원
     * 4. Non-blocking
     * Spring WebFlux의 핵심 타입이기도 함.
     *
     * [비동기 스트리밍 특징]
     * 1. 응답이 생성되는 즉시 토큰 단위로 스트리밍
     * 2. WebFlux 기반 Reactive 타입
     * 3. 논블로킹
     * 4. 대용량/실시간 처리에 적합
     */
}
