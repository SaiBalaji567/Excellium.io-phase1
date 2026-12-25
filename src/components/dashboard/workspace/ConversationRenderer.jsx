import { useConversation } from "../../../context/ConversationContext";
import TypingText from "./TypingText";

function ConversationRenderer() {
    const { messages = [] } = useConversation();
    const safeMessages = Array.isArray(messages) ? messages : [];

    return (
        <div className="space-y-8">

            {safeMessages.map((block) => {

                switch (block.type) {

                    case "intro":

                        return (
                            <TypingText
                                key={block.id}
                                text={block.text}
                                speed={18}
                                className="leading-8 text-[var(--text-secondary)]"
                            />
                        );

                    case "heading":

                        return (
                            <h3
                                key={block.id}
                                className="text-xl font-semibold text-[var(--text-primary)]"
                            >
                                {block.text}
                            </h3>
                        );

                    case "list": {

                        const listItems = Array.isArray(block.items)
                            ? block.items
                            : String(block.text || "")
                                  .split("\n")
                                  .map((line) => line.trim())
                                  .filter(Boolean);

                        if (!listItems.length) return null;

                        return (
                            <div
                                key={block.id}
                                className="
                                    inline-block
                                    max-w-full
                                    rounded-2xl
                                    border
                                    border-[var(--border)]
                                    bg-[var(--bg-primary)]
                                    p-6
                                    animate-[fadeIn_.35s]
                                "
                            >
                                <div className="space-y-4">

                                    {listItems.map((item, index) => (

                                        <p
                                            key={index}
                                            className="leading-8 text-[var(--text-secondary)]"
                                        >
                                            {item}
                                        </p>

                                    ))}

                                </div>

                            </div>
                        );

                    }

                    case "verification":

                        return (
                            <div
                                key={block.id}
                                className="
                                    inline-block
                                    max-w-full
                                    rounded-2xl
                                    border
                                    border-[var(--green-tint-20)]
                                    bg-[var(--green-tint-soft)]
                                    p-6
                                    animate-[fadeIn_.35s]
                                "
                            >
                                <h3 className="mb-4 text-lg font-semibold text-[var(--green-ink)]">

                                    Verification Required

                                </h3>

                                <TypingText
                                    text={block.text}
                                    speed={15}
                                    className="whitespace-pre-line leading-8 text-[var(--text-secondary)]"
                                />

                            </div>
                        );

                    case "user":

                        return (
                            <div
                                key={block.id}
                                className="flex justify-end"
                            >
                                <div
                                    className="
                                        inline-block
                                        max-w-[92%]
                                        rounded-2xl
                                        bg-[var(--green)]
                                        px-4
                                        py-3
                                        text-sm
                                        text-black
                                        animate-[fadeIn_.35s]
                                        sm:max-w-[80%]
                                        sm:px-6
                                        sm:py-4
                                        sm:text-base
                                    "
                                >
                                    {block.text}
                                </div>
                            </div>
                        );

                    case "assistant":

                        return (
                            <div
                                key={block.id}
                                className="flex justify-start"
                            >
                                <div
                                    className="
                                        inline-block
                                        max-w-[95%]
                                        rounded-2xl
                                        border
                                        border-[var(--border)]
                                        bg-[var(--bg-primary)]
                                        px-4
                                        py-4
                                        animate-[fadeIn_.35s]
                                        sm:max-w-[85%]
                                        sm:px-6
                                        sm:py-5
                                    "
                                >
                                    <TypingText
                                        text={block.text}
                                        speed={15}
                                        className="whitespace-pre-line text-sm leading-7 text-[var(--text-secondary)] sm:text-base sm:leading-8"
                                    />
                                </div>
                            </div>
                        );

                    case "clarification":

                        return (
                            <div
                                key={block.id}
                                className="flex justify-start"
                            >
                                <div
                                    className="
                                        w-full
                                        max-w-3xl
                                        rounded-2xl
                                        border
                                        border-[var(--green-tint-25)]
                                        bg-[var(--green-tint-soft)]
                                        p-8
                                        animate-[fadeIn_.35s]
                                    "
                                >
                                    <div className="mb-6">

                                        <h3 className="text-2xl font-semibold text-[var(--green-ink)]">

                                            ❓ {block.title}

                                        </h3>

                                        <p className="mt-2 text-sm text-[var(--text-muted)]">

                                            {block.questionNumber}

                                        </p>

                                    </div>

                                    <p className="text-xl leading-10 text-[var(--text-primary)]">

                                        {block.question}

                                    </p>

                                    <p className="mt-8 text-[var(--text-secondary)]">

                                        {block.helper}

                                    </p>

                                </div>
                            </div>
                        );

                    default:
                        return null;

                }

            })}

        </div>
    );
}

export default ConversationRenderer;