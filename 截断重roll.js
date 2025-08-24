// ==UserScript==
// @name         自动重试直到特定关键词出现
// @version      1.1
// @description  当AI的回复没有包含指定的关键词时，自动重新生成。包含最大重试次数以防止无限循环。
// @author       前端AI
// @match        */*
// @grant        none
// ==/UserScript==

(function () {
    // --- 在这里配置你的参数 ---
    const KEYWORD = "【完成输出】"; // 你要检测的关键词
    const MAX_RETRIES = 3; // 最大重试次数
    const ENABLE_SYSTEM_MESSAGE = true; // 是否在聊天框里显示提示信息
    // -------------------------

    let retryCount = 0; // 当前重试次数计数器
    let isManualRegen = false; // 标记是否为用户手动点击的“重新生成”

    // 监听用户发送新消息的事件，重置计数器
    SillyTavern.addEventListener('user-message-sent', () => {
        console.log('[Auto-Regen] New user message sent. Resetting retry counter.');
        retryCount = 0;
        isManualRegen = false;
    });

    // 监听重新生成按钮的点击事件
    // 因为脚本的重新生成也会触发 onMessageUpdate，我们需要区分是脚本触发的还是用户手动触发的
    document.addEventListener('click', (event) => {
        // 通过检查点击目标的特定属性来判断是否是重新生成按钮
        if (event.target.closest('#regenerate_button_container, .regenerate-button-wrapper')) {
            console.log('[Auto-Regen] Manual regeneration detected. Resetting retry counter.');
            retryCount = 0;
            isManualRegen = true;
        }
    });

    // 核心逻辑：监听AI消息更新
    SillyTavern.addEventListener('onMessageUpdate', (data) => {
        // 我们只在消息的最后一块(is_last_chunk)到达时才进行判断
        if (!data.is_last_chunk) {
            return;
        }

        const messageText = data.message;
        console.log('[Auto-Regen] AI message finished. Checking for keyword...');

        // 如果消息包含了关键词，或者这是用户手动触发的重试，那么就一切正常，重置计数器并结束
        if (messageText.includes(KEYWORD) || isManualRegen) {
            if(messageText.includes(KEYWORD)) console.log(`[Auto-Regen] Keyword "${KEYWORD}" found. Process complete.`);
            if(isManualRegen) console.log(`[Auto-Regen] Manual regeneration finished. Process complete.`);
            retryCount = 0;
            isManualRegen = false; // 重置手动标记
            return;
        }

        // 如果没找到关键词，并且重试次数还没到上限
        if (retryCount < MAX_RETRIES) {
            retryCount++;
            const message = `[自动重试] AI回复未包含 "${KEYWORD}"。正在进行第 ${retryCount} / ${MAX_RETRIES} 次重试...`;
            console.log(message);

            if (ENABLE_SYSTEM_MESSAGE) {
                SillyTavern.addSystemMessage('info', message);
            }

            // 延迟一小段时间再调用，给UI一点反应时间，体验更好
            setTimeout(() => {
                SillyTavern.regenerateLastMessage();
            }, 500); // 500毫秒延迟

        } else {
            // 达到最大重试次数了，停止重试并给出提示
            const message = `[自动重试] 已达到最大重试次数 (${MAX_RETRIES}次)，仍未检测到关键词 "${KEYWORD}"。请手动处理或修改提示。`;
            console.log(message);

            if (ENABLE_SYSTEM_MESSAGE) {
                SillyTavern.addSystemMessage('error', message);
            }
            retryCount = 0; // 重置计数器，以便下次用户发送消息时能重新开始
        }
    });

    console.log('[Auto-Regen] Script loaded successfully.');
})();
