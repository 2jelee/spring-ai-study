(() => {
    const ENDPOINT = "/chatbot"; // ChatbotController @RequestMapping("/chatbot")

    const chat = document.getElementById("chat");
    const form = document.getElementById("chatForm");
    const input = document.getElementById("input");
    const btnSend = document.getElementById("btnSend");
    const btnClear = document.getElementById("btnClear");

    let streaming = false;
    let abortController = null;

    function smoothScrollToBottom() {
        // scroll-behavior:smooth 도 있지만, 메시지 추가 직후 안정적으로 bottom에 붙이기 위해 보조 호출
        chat.scrollTo({ top: chat.scrollHeight, behavior: "smooth" });
    }

    function createRow(role) {
        const row = document.createElement("div");
        row.className = `row ${role}`;
        return row;
    }

    function createBubble(text) {
        const bubble = document.createElement("div");
        bubble.className = "bubble";
        bubble.textContent = text ?? "";
        return bubble;
    }

    function appendMessage(role, text) {
        // 첫 힌트 제거
        const hint = chat.querySelector(".hint");
        if (hint) hint.remove();

        const row = createRow(role);
        const bubble = createBubble(text);
        row.appendChild(bubble);
        chat.appendChild(row);
        smoothScrollToBottom();
        return bubble; // 스트리밍 누적을 위해 bubble 반환
    }

    function appendTyping() {
        const row = createRow("bot");
        const wrap = document.createElement("div");
        wrap.className = "typing";
        wrap.setAttribute("aria-label", "답변을 기다리는 중");

        const d1 = document.createElement("span");
        const d2 = document.createElement("span");
        const d3 = document.createElement("span");
        d1.className = "dot";
        d2.className = "dot";
        d3.className = "dot";

        wrap.appendChild(d1);
        wrap.appendChild(d2);
        wrap.appendChild(d3);

        row.appendChild(wrap);
        chat.appendChild(row);
        smoothScrollToBottom();
        return row; // 나중에 제거하기 위해 row 반환
    }

    function setBusy(isBusy) {
        streaming = isBusy;
        btnSend.disabled = isBusy;
        input.disabled = isBusy;
        if (!isBusy) input.focus();
    }

    function safeJsonParseLine(line) {
        // 서버가 Flux<String>을 NDJSON으로 내보내면 각 줄이 JSON 문자열(따옴표 포함) 형태가 됩니다.
        // 예: "안녕"  -> JSON.parse 가능
        // 혹시 따옴표 없이 오는 케이스 방어로 fallback도 둡니다.
        const trimmed = line.trim();
        if (!trimmed) return null;

        try {
            return JSON.parse(trimmed);
        } catch {
            return trimmed; // fallback
        }
    }

    async function streamChat(questionText) {
        setBusy(true);
        abortController = new AbortController();

        // 유저 메시지 출력
        appendMessage("user", questionText);

        // 봇 메시지(스트리밍 누적 대상) 준비 + 타이핑(대기) 아이콘
        const typingRow = appendTyping();
        const botBubble = appendMessage("bot", ""); // 여기로 토큰을 누적

        // 타이핑 아이콘은 실제 스트리밍 데이터가 오기 시작하면 제거
        let typingRemoved = false;

        try {
            const res = await fetch(ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/x-ndjson"
                },
                // @RequestBody String question 이므로 JSON 객체가 아니라 JSON "문자열" 그대로 보내야 함.
                // 즉, body: "\"안녕\"" 형태가 되어야 해서 JSON.stringify(questionText) 사용
                body: JSON.stringify(questionText),
                signal: abortController.signal
            });

            if (!res.ok) {
                throw new Error(`HTTP ${res.status} ${res.statusText}`);
            }

            if (!res.body) {
                throw new Error("ReadableStream을 사용할 수 없습니다(브라우저/환경 확인).");
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder("utf-8");

            let buffer = "";
            let receivedAny = false;

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                receivedAny = true;

                if (!typingRemoved) {
                    typingRow.remove();
                    typingRemoved = true;
                }

                buffer += decoder.decode(value, { stream: true });

                // NDJSON: 라인 단위로 잘라 처리
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? ""; // 마지막은 미완성 라인일 수 있어 버퍼로 유지

                for (const line of lines) {
                    const token = safeJsonParseLine(line);
                    if (token == null) continue;

                    // 토큰이 문자열로 오는 걸 전제로 누적
                    botBubble.textContent += String(token);
                    smoothScrollToBottom();
                }
            }

            // 마지막 버퍼 처리(개행 없이 끝났을 가능성)
            const last = safeJsonParseLine(buffer);
            if (last != null) {
                if (!typingRemoved) {
                    typingRow.remove();
                    typingRemoved = true;
                }
                botBubble.textContent += String(last);
                smoothScrollToBottom();
            }

            // 아무 데이터도 못 받았는데 정상 종료인 경우
            if (!receivedAny && !typingRemoved) {
                typingRow.remove();
                typingRemoved = true;
                botBubble.textContent = "(응답이 비어있습니다)";
            }
        } catch (err) {
            if (!typingRemoved) typingRow.remove();
            botBubble.textContent =
                err?.name === "AbortError"
                    ? "요청이 취소되었습니다."
                    : `오류가 발생했습니다: ${err?.message ?? err}`;
        } finally {
            abortController = null;
            setBusy(false);
            smoothScrollToBottom();
        }
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (streaming) return;

        const text = (input.value || "").trim();
        if (!text) return;

        input.value = "";
        streamChat(text);
    });

    btnClear.addEventListener("click", () => {
        if (streaming) {
            // 스트리밍 중이면 먼저 취소
            try { abortController?.abort(); } catch {}
        }
        chat.innerHTML = `
      <div class="hint">
        <div class="hint-title">무엇이든 물어보세요</div>
        <div class="hint-desc">메시지를 보내면 응답이 스트리밍으로 한 줄씩 도착합니다.</div>
      </div>
    `;
        input.value = "";
        input.focus();
    });

    // UX: 페이지 로드 시 포커스
    window.addEventListener("load", () => input.focus());
})();
