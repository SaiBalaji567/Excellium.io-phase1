import { useEffect, useRef, useState } from "react";

function TypingText({
    text,
    speed = 15,
    onComplete,
    className = "",
}) {

    const [displayed, setDisplayed] = useState("");
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {

        let index = 0;

        const interval = setInterval(() => {

            index++;

            setDisplayed(text.slice(0, index));

            if (index >= text.length) {

                clearInterval(interval);

                onCompleteRef.current?.();

            }

        }, speed);

        return () => clearInterval(interval);

    }, [text, speed]);

    return (

        <p className={className}>

            {displayed}

        </p>

    );

}

export default TypingText;